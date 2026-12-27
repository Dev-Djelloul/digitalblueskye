/*
 * Les trois outils en lecture seule de l'agent.
 *
 * Le projet et l'utilisateur sont fixés par le serveur à la création des
 * outils : le modèle ne choisit que les mots de sa recherche.
 */
import { queryRag } from './ragPipeline.js';

const QUERY_PARAMETERS = {
  type: 'object',
  properties: { query: { type: 'string', description: 'Les mots à chercher' } },
  required: ['query']
};

export function createAgentTools({ env, projectId, projectMemory = '', searchWeb, searchDocuments = queryRag }) {
  const tools = [
    {
      name: 'search_documents',
      description: 'Cherche des passages dans les documents du projet.',
      parameters: QUERY_PARAMETERS,
      async run({ query }) {
        const found = await searchDocuments(env, { query, projectId, includeGlobalLibrary: false, maxPassages: 6 });
        if (!found?.ok) throw new Error(found?.error || 'recherche_documentaire_indisponible');
        return found.selected.map((item) => ({ title: [item.documentName, item.locator].filter(Boolean).join(' › '), text: item.text }));
      }
    },
    {
      name: 'read_project_memory',
      description: 'Lit le contexte et les décisions enregistrés pour le projet.',
      parameters: { type: 'object', properties: {} },
      async run() {
        const memory = String(projectMemory).trim();
        return memory ? [{ title: 'Mémoire projet', text: memory }] : [];
      }
    }
  ];

  if (searchWeb) {
    tools.push({
      name: 'search_web',
      description: 'Cherche sur le web une information absente des documents.',
      parameters: QUERY_PARAMETERS,
      maxCalls: 2,
      async run({ query }) {
        const found = await searchWeb(query, env);
        if (found?.error) throw new Error(found.error);
        return (found?.results || []).slice(0, 5).map((item) => ({
          title: item.title || item.link || item.url,
          url: item.link || item.url || '',
          text: item.snippet || item.content || ''
        }));
      }
    });
  }

  return tools;
}
