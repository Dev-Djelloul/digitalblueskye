/*
 * Entrée de l'agent dans le worker IA, réservée à l'administrateur connecté.
 * L'identité (RAG_OWNER_ID) et le droit (RAG_ADMIN) sont posés par le worker,
 * jamais par le corps de la requête.
 */
import { runAgent } from './agentLoop.js';
import { createAgentTools } from './agentTools.js';
import { createOpenRouterModel } from './agentModel.js';

const MAX_OBJECTIVE_CHARS = 2000;
const MAX_MEMORY_CHARS = 4000;

const refuse = (status, error) => ({ status, body: { ok: false, error } });

export async function handleAgentRequest(body, env, { apiKey, searchDocuments, fetchImpl } = {}) {
  if (!env.RAG_ADMIN) return refuse(403, 'admin_required');
  if (!env.RAG_OWNER_ID) return refuse(401, 'auth_required');
  const objective = String(body?.objective || '').trim().slice(0, MAX_OBJECTIVE_CHARS);
  const projectId = String(body?.projectId || '').trim();
  if (!objective || !projectId) return refuse(400, 'objective_and_project_required');
  if (!apiKey) return refuse(503, 'model_unavailable');

  const tools = createAgentTools({
    env,
    projectId,
    projectMemory: String(body?.projectMemory || '').slice(0, MAX_MEMORY_CHARS),
    searchDocuments
  });
  const result = await runAgent({ objective, tools, callModel: createOpenRouterModel({ apiKey, fetchImpl }) });
  return { status: 200, body: { ok: ['done', 'truncated'].includes(result.status), ...result } };
}
