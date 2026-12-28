// Recherche par sens de l'assistant en ligne, reproduite sur l'ordinateur pour les essais.
// Rien n'est déployé, ni D1 ni l'index Vectorize en ligne ne sont touchés.
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { indexDocumentChunks } from './ragPipeline.js';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

// Les documents des missions types (docs/AGENT_MISSIONS_TYPES.md).
const files = ['README.md', 'AGENTS.md', 'docs/AGENT_CHEF_DE_PROJET.md', 'docs/CHATBOT_AUTH_SECURITY.md'];
export const loadDocuments = () => Promise.all(files.map(async (name) => ({ name, text: await read(name) })));

// Pour la recherche par mots : un passage par section.
export const splitSections = (documents) => documents.flatMap(({ name, text }) => text.split(/\n(?=#{1,3} )/).map((part) => ({
  documentName: name, locator: part.split('\n')[0].replace(/^#+\s*/, '').slice(0, 60), text: part
})));

const cosine = (a, b) => {
  let dot = 0; let normA = 0; let normB = 0;
  for (let i = 0; i < a.length; i += 1) { dot += a[i] * b[i]; normA += a[i] ** 2; normB += b[i] ** 2; }
  return dot / Math.sqrt(normA * normB);
};

// Factice : présence de mots hachés. Ne dit rien de la qualité de la vraie recherche.
const fakeAI = {
  async run(_model, { text, contexts }) {
    if (contexts) return { response: contexts.map((_, id) => ({ id, score: -id })) };
    return { data: text.map((item) => {
      const vector = new Array(256).fill(0.01);
      for (const word of item.toLowerCase().match(/\p{L}{3,}/gu) || []) vector[[...word].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 256, 7)] += 1;
      return vector;
    }) };
  }
};

// Le découpage est lu dans ai-assistant.js, pour rester celui du site.
export async function readChunker(source) {
  const client = source || await read('scripts/ai-assistant.js');
  const constants = client.match(/^ {2}const (?:maxKnowledgeCharsPerDocument|maxKnowledgeChunksPerDocument|knowledgeChunkSize|knowledgeChunkOverlap) = \d+;$/gm) || [];
  // splitKnowledgeSection n'existe pas dans l'ancien découpage (chunkCompare.mjs).
  const functions = ['normalizeKnowledgeText', 'chunkKnowledgeText', 'splitKnowledgeSection'].map((name) => client.match(new RegExp(`^ {2}function ${name}\\([\\s\\S]*?^ {2}\\}$`, 'm'))?.[0] || '');
  if (constants.length !== 4 || !functions[0] || !functions[1]) throw new Error('Découpage introuvable dans scripts/ai-assistant.js.');
  return new Function(`${[...constants, ...functions].join('\n')}\nreturn chunkKnowledgeText;`)();
}

/** real : vecteurs de Cloudflare Workers AI (compte connecté dans Wrangler) ; sinon vecteurs factices, hors ligne. */
export async function openSenseSearch(documents, { real, client, context = true }) {
  const chunkText = await readChunker(client);
  // Vraie chaîne du worker (ragPipeline.js) ; seuls D1 et Vectorize sont remplacés, en mémoire.
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(await read('cloudflare/d1/schema.sql'));
  const DB = {
    prepare(sql) {
      let binds = [];
      return {
        bind(...values) { binds = values; return this; },
        async all() { return { results: sqlite.prepare(sql).all(...binds) }; },
        async first() { return sqlite.prepare(sql).get(...binds) ?? null; },
        async run() { return sqlite.prepare(sql).run(...binds); }
      };
    }
  };
  const vectors = new Map();
  const VECTOR_INDEX = {
    async upsert(items) { for (const item of items) vectors.set(item.id, item); },
    async query(vector, { topK, filter }) {
      const matches = [...vectors.values()]
        .filter((item) => Object.entries(filter || {}).every(([key, value]) => item.metadata[key] === value))
        .map((item) => ({ id: item.id, score: cosine(vector, item.values), metadata: item.metadata }))
        .sort((a, b) => b.score - a.score);
      return { matches: matches.slice(0, topK) };
    }
  };

  const config = await read('cloudflare/wrangler.ai.toml');
  const setting = (name) => config.match(new RegExp(`^${name} = "([^"]+)"`, 'm'))?.[1];
  let worker;
  if (real) {
    // Préversion entièrement distante : la liaison AI depuis l'ordinateur tombait en panne.
    const { unstable_startWorker } = await import('wrangler');
    worker = await unstable_startWorker({
      config: new URL('./searchCompare.toml', import.meta.url).pathname,
      dev: { remote: true, server: { port: 0 }, inspector: false, logLevel: 'error' }
    });
  }
  const dispose = async () => { await worker?.dispose(); };
  const AI = !worker ? fakeAI : {
    async run(model, input) {
      for (let attempt = 1; ; attempt += 1) {
        const response = await worker.fetch('http://banc/', { method: 'POST', body: JSON.stringify({ model, input }) });
        const output = await response.json().catch(() => ({ error: `réponse ${response.status}` }));
        if (response.ok) return output;
        if (attempt >= 4) throw new Error(output.error);
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
      }
    }
  };
  // context : false retire la ligne « Document : … » pour mesurer l'ancien vecteur.
  const env = {
    DB, VECTOR_INDEX, AI: context ? AI : { run: (model, { text }) => AI.run(model, { text: text.map((item) => item.replace(/^Document : .*\n/, '')) }) }, RAG_OWNER_ID: 'banc-essai',
    EMBEDDING_MODEL: setting('EMBEDDING_MODEL'), RAG_SIMILARITY_THRESHOLD: setting('RAG_SIMILARITY_THRESHOLD')
  };
  const passages = [];
  try {
    for (const { name, text } of documents) {
      const chunks = chunkText(text).map((chunk, index) => ({ index, text: chunk, locator: `extrait ${index + 1}` }));
      const result = await indexDocumentChunks(env, { documentId: name, projectId: 'refonte', documentName: name, chunks });
      if (!result.ok || result.skipped) throw new Error(`Indexation de ${name} incomplète : ${result.detail || result.error || `${result.skipped} passage(s) sans vecteur`}`);
      passages.push(...chunks.map((chunk) => ({ ...chunk, documentName: name })));
    }
  } catch (error) {
    await dispose();
    throw error;
  }
  return { env, passages, dispose };
}
