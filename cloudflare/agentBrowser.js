/*
 * Navigateur de l'agent, lot 1 : lire une page publique (docs/NAVIGATEUR_AGENT.md).
 *
 * L'agent n'ouvre que les adresses écrites par l'utilisateur ou trouvées dans
 * une recherche ou une page déjà lue : le contenu d'un document ne peut pas
 * sortir par une adresse. Seule exception, voulue par l'utilisateur : sur les
 * documentations officielles ci-dessous, il peut écrire l'adresse d'une page,
 * sans paramètres et courte.
 */
const MAX_URL_CHARS = 500;
// Noms exacts : ni sous-domaine, ni autre site. Ne l'allonger qu'avec l'accord de l'utilisateur.
export const TRUSTED_SITES = ['developers.cloudflare.com', 'docs.netlify.com'];
const MAX_WRITTEN_PATH_CHARS = 120;
export const MAX_PAGE_CHARS = 6000;
const MAX_PREVIEW_CHARS = 400000;
const PRIVATE_SUFFIXES = /\.(local|localhost|internal|lan|home|arpa|test|invalid)$/;
// Sous-requêtes refusées au navigateur : sans chiffrement, ou vers une adresse IP ou locale.
const BLOCKED_REQUESTS = ['^http:', '^https?://(localhost|[0-9]{1,3}(\\.[0-9]{1,3}){3}|\\[)'];

// Adresse normalisée, ou chaîne vide si elle n'est pas une page publique en https.
export function publicUrl(raw) {
  let url;
  try { url = new URL(String(raw || '').trim()); } catch (_) { return ''; }
  const host = url.hostname.replace(/\.$/, '');
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
  if (!host.includes('.') || host.startsWith('[') || /^[0-9.]+$/.test(host) || PRIVATE_SUFFIXES.test(host)) return '';
  url.hash = '';
  return url.href.length > MAX_URL_CHARS ? '' : url.href;
}

export function urlsIn(text) {
  return (String(text || '').match(/https?:\/\/[^\s<>"'«»`]+/g) || [])
    .map((found) => publicUrl(found.replace(/[.,;:!?)\]]+$/, '')))
    .filter(Boolean);
}

function withOtherSlash(address) {
  const url = new URL(address);
  url.pathname = url.pathname.endsWith('/') ? url.pathname.slice(0, -1) || '/' : `${url.pathname}/`;
  return url.href;
}

function trustedPage(address) {
  const url = new URL(address);
  return TRUSTED_SITES.includes(url.hostname) && !url.href.includes('?') && url.pathname.length <= MAX_WRITTEN_PATH_CHARS;
}

const failure = (code, message) => Object.assign(new Error(message), { agentError: code });
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Texte et capture en une seule lecture ; la capture est montrée à l'utilisateur, jamais au modèle.
async function readSnapshot(browser, url, wait) {
  const ask = () => browser.quickAction('snapshot', {
    url,
    formats: ['markdown', 'screenshot'],
    screenshotOptions: { type: 'jpeg', quality: 50 },
    viewport: { width: 1024, height: 640 },
    rejectRequestPattern: BLOCKED_REQUESTS,
    gotoOptions: { timeout: 20000 }
  });
  let response = await ask();
  // L'offre gratuite accepte une lecture toutes les dix secondes.
  if (response?.status === 429) {
    await wait(10000);
    response = await ask();
  }
  if (typeof response?.json !== 'function') return response;
  if (!response.ok) throw failure('page_illisible', `lecture refusée (${response.status})`);
  return response.json();
}

export function createOpenPageTool({ browser, allowedUrls, wait = pause }) {
  return {
    name: 'open_page',
    description: `Ouvre une page web publique et lit son texte. L’adresse doit avoir été écrite par l’utilisateur ou trouvée dans une recherche ou une page déjà lue. Seule exception : sur ${TRUSTED_SITES.join(' et ')}, tu peux écrire l’adresse d’une page, sans paramètres.`,
    parameters: { type: 'object', properties: { url: { type: 'string', description: 'Adresse https exacte' } }, required: ['url'] },
    maxCalls: 3,
    maxResultChars: MAX_PAGE_CHARS,
    async run({ url }) {
      const target = publicUrl(url);
      if (!target) throw failure('adresse_refusee', 'seules les pages publiques en https sont ouvertes');
      // La recherche et le modèle n'écrivent pas toujours la barre finale de la même façon.
      const allowed = [target, withOtherSlash(target)].find((candidate) => allowedUrls.has(candidate))
        || (trustedPage(target) ? target : '');
      if (!allowed) {
        // La liste aide le modèle à reprendre une adresse exacte ; elle n'en autorise aucune nouvelle.
        const known = [...allowedUrls].slice(0, 8).join(' , ');
        throw failure('adresse_non_fournie', `cette adresse ne vient ni de l’utilisateur, ni d’une recherche, ni d’une page lue.${known ? ` Adresses autorisées : ${known}` : ''}`);
      }
      const data = await readSnapshot(browser, allowed, wait);
      const markdown = data?.result?.markdown;
      const shot = String(data?.result?.screenshot || '');
      if (data?.success === false || typeof markdown !== 'string') throw failure('page_illisible', 'aucun texte reçu');
      const status = Number(data.meta?.status) || 200;
      if (status >= 400) throw failure('page_introuvable', `le site répond ${status}`);
      const finalUrl = data.meta?.finalUrl ? publicUrl(data.meta.finalUrl) : allowed;
      if (!finalUrl) throw failure('adresse_refusee', 'la page redirige vers une adresse non publique');
      // L'en-tête technique de la page n'est pas du contenu.
      const content = markdown.replace(/^\s*---\n[\s\S]*?\n---\s*\n/, '');
      // Les liens relatifs deviennent complets ; seuls ceux du texte transmis peuvent être suivis.
      const text = content.replace(/\]\((?!https?:|mailto:|tel:|#)([^)\s]+)/g, (match, path) => {
        try { return `](${new URL(path, finalUrl).href}`; } catch (_) { return match; }
      }).slice(0, MAX_PAGE_CHARS);
      for (const link of urlsIn(text)) allowedUrls.add(link);
      const title = String(data.meta?.title || markdown.match(/^title:\s*(.+)$/m)?.[1] || new URL(finalUrl).hostname).slice(0, 200);
      const preview = shot && shot.length <= MAX_PREVIEW_CHARS ? `data:image/jpeg;base64,${shot}` : '';
      return [{ title, url: finalUrl, text: `Consulté le ${new Date().toISOString().slice(0, 10)}.\n${text}`, page: { preview } }];
    }
  };
}
