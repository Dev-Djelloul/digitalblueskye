/*
 * Entrée de l'agent dans le worker IA, pour un compte connecté. Les actions sur les
 * sites sont réservées à l'administrateur.
 * L'identité (RAG_OWNER_ID) et le droit (RAG_ADMIN) sont posés par le worker,
 * jamais par le corps de la requête.
 */
import { buildCompanionPromptBlock, buildPreferencesPromptBlock } from './promptPreferences.js';
import { readPageImage } from './sourceImages.js';
import { executeApproval } from './agentActions.js';
import { runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';
import { MISSION_MODEL, createOpenRouterModel } from './agentModel.js';
import { runTeam } from './agentTeam.js';
import { accountsRead, chooseMission } from './agentRouter.js';
import { buildMemoriesBlock, memoryRules } from './userMemories.js';

const MAX_OBJECTIVE_CHARS = 2000;
// Les notes du projet sont gardées jusqu’à 10 000 caractères : l’agent les lit toutes.
const MAX_MEMORY_CHARS = 10000;
const MAX_ATTACHED_CHARS = 12000;

function readClarification(value) {
  const question = String(value?.question || '').trim().slice(0, 300);
  const answer = String(value?.answer || '').trim().slice(0, 1000);
  return question && answer ? { question, answer } : null;
}

// Les derniers échanges, pour que la mission comprenne les suites (« et pour la durée ? »).
function readHistory(value) {
  const past = [];
  let room = 12000;
  for (const message of (Array.isArray(value) ? value.slice(-8) : []).reverse()) {
    // Les numéros de sources d'une réponse passée désignent d'autres passages cette fois : ils sont retirés.
    const text = String(message?.content || '').replace(message?.role === 'assistant' ? /[ \t]*\[[SM]?\d{1,3}\]/g : /$^/, '');
    const content = text.trim().slice(0, Math.min(5000, room));
    if (!content || !['user', 'assistant'].includes(message.role)) continue;
    past.unshift({ role: message.role, content });
    room -= content.length;
  }
  while (past[0]?.role === 'assistant') past.shift();
  return past;
}

const refuse = (status, error) => ({ status, body: { ok: false, error } });

// Les mêmes événements que la recherche du mode Discussion, lus par le Studio. Sans
// session : une mission n'ajoute pas de conversation à la liste.
export function searchEvents({ query, projectId, selected }) {
  const documents = new Map(selected.map((item) => [item.documentId || item.documentName, item]));
  const base = { projectId, source: 'agent' };
  return [
    { event_type: 'rag_query', event_value: query, meta: base },
    { event_type: selected.length ? 'rag_match' : 'rag_no_match', event_value: query, meta: base },
    ...[...documents.values()].map((item) => ({
      event_type: 'rag_context_used', event_value: item.documentName,
      meta: { ...base, documentId: item.documentId, documentName: item.documentName }
    }))
  ];
}

export async function handleAgentRequest(body, env, { apiKey, searchDocuments, searchWeb, fetchImpl, logEvent } = {}) {
  if (!env.RAG_OWNER_ID) return refuse(401, 'auth_required');
  // Accord de l'utilisateur sur une liste proposée : exécution sans modèle.
  if (body?.approval) {
    return env.RAG_ADMIN ? { status: 200, body: await executeApproval(env, body.approval) } : refuse(403, 'admin_required');
  }
  const objective = String(body?.objective || '').trim().slice(0, MAX_OBJECTIVE_CHARS);
  const projectId = String(body?.projectId || '').trim();
  if (!objective) return refuse(400, 'objective_required');
  if (!apiKey) return refuse(503, 'model_unavailable');

  if (body?.route === true) {
    try {
      const callModel = createOpenRouterModel({ apiKey, fetchImpl, maxTokens: 8, timeoutMs: 4000 });
      const mission = await chooseMission({ objective, hasProject: Boolean(projectId), hasFile: body?.hasFile === true, previous: body?.previous, callModel });
      return mission === null ? refuse(502, 'route_unclear') : { status: 200, body: { ok: true, mission } };
    } catch (_) {
      return refuse(502, 'route_unavailable');
    }
  }

  const clarification = readClarification(body?.clarification);
  const images = readImages(body?.images);

  // En arrière-plan, personne ne peut répondre ni cliquer : lecture seule.
  const background = body?.background === true;
  // Chaque agent d'une équipe reçoit ses propres outils : quotas et cartes ne se partagent pas.
  const makeTools = () => createAgentTools({
    env: env.RAG_ADMIN ? env : { ...env, AGENT_ACTION_SITES: '' },
    projectId,
    attachedText: String(body?.attachedText || '').trim().slice(0, MAX_ATTACHED_CHARS),
    // Ce que l'utilisateur a écrit lui-même peut partir dans une requête web.
    objective: clarification ? `${objective}\n${clarification.answer}` : objective,
    projectMemory: [buildMemoriesBlock(body?.userMemories, 'fr', body?.userBio), String(body?.projectMemory || '').slice(0, MAX_MEMORY_CHARS)]
      .filter(Boolean).join('\n\n'),
    searchDocuments,
    documents: body?.documents || {},
    // Jetons d'une heure posés par le Worker API pour ce compte, jamais par le navigateur.
    calendarTokens: Array.isArray(body?.calendarTokens) ? body.calendarTokens : [],
    mailTokens: Array.isArray(body?.mailTokens) ? body.mailTokens : [],
    onSearch: logEvent && ((search) => searchEvents(search).forEach(logEvent)),
    // Le web est un choix de l'utilisateur, mission par mission.
    searchWeb: body?.searchWeb === true ? searchWeb : undefined,
    pageImage: (url) => readPageImage(url),
    browser: body?.searchWeb === true ? env.BROWSER : undefined
  });
  const readOnly = (all) => (background ? all.filter((tool) => !['create_tasks', 'create_file', 'propose_event', 'propose_document_edit', 'propose_mail_draft'].includes(tool.name)) : all);
  const tools = readOnly(makeTools());
  const language = body?.language === 'en' ? 'en' : 'fr';
  const style = `${buildCompanionPromptBlock(body?.preferences?.companion, language, body?.companionNotes)}${buildPreferencesPromptBlock(body?.preferences, language)}\n${memoryRules(language)}`.trim();
  const summary = String(body?.conversationSummary || '').replace(/\s+/g, ' ').trim().slice(0, 1800);
  const run = async (hooks) => {
    const callModel = createOpenRouterModel({ apiKey, fetchImpl, model: env.AGENT_MODEL || MISSION_MODEL, maxTokens: 8000, timeoutMs: 90000 });
    const about = buildMemoriesBlock([], language, body?.userBio);
    // Équipe : en arrière-plan seulement, sur demande, car elle coûte plusieurs missions.
    const result = background && body?.team === true
      ? await runTeam({ objective, about: [about, style].filter(Boolean).join('\n'), callModel, runMember: (task, limits) => runAgent({ about, objective: task, style, tools: readOnly(makeTools()), callModel, limits }) })
      : await runAgent({ about, objective, clarification, followsAccounts: accountsRead(body?.previous).length > 0, canAsk: !background, history: readHistory(body?.history), images, style, summary, tools, callModel, ...hooks });
    return { ok: ['done', 'truncated', 'question', 'approval'].includes(result.status), ...result };
  };
  if (body?.stream) return { status: 200, stream: streamRun(run) };
  return { status: 200, body: await run() };
}

// Images jointes au message : intégrées seulement, jamais une adresse à aller chercher.
export function readImages(images) {
  return (Array.isArray(images) ? images : [])
    .filter((url) => typeof url === 'string' && url.length <= 6_000_000 && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url))
    .slice(0, 4);
}

// Flux SSE : une ligne par étape, puis le résultat. Fermer le flux arrête l'agent.
function streamRun(run) {
  const encoder = new TextEncoder();
  const controller = new AbortController();
  return new ReadableStream({
    async start(stream) {
      const send = (event) => {
        if (!controller.signal.aborted) stream.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };
      try {
        const result = await run({
          signal: controller.signal,
          onStart: (step) => send({ type: 'step_start', ...step }),
          onDelta: (text) => send({ type: 'delta', text }),
          onStep: (step) => send({ ...step, type: 'step', kind: step.type })
        });
        send({ type: 'result', ...result });
      } catch (_) {
        send({ type: 'result', ok: false, status: 'error', answer: '' });
      }
      if (!controller.signal.aborted) stream.close();
    },
    cancel() { controller.abort(); }
  });
}
