/*
 * Navigateur de l'agent, lot 3 : proposer des actions, puis les exécuter après
 * accord (docs/NAVIGATEUR_AGENT.md).
 *
 * Le modèle ne fait que proposer. La proposition est signée par le serveur ;
 * l'exécution, sans modèle, revérifie tout avant d'agir et n'a lieu qu'une fois.
 */
import { publicUrl, urlsIn } from './agentBrowser.js';

export const MAX_ACTIONS = 5;
const APPROVAL_MS = 5 * 60000;
const MAX_VALUE_CHARS = 200;
const TEXT_TYPES = new Set(['text', 'search', 'email', 'tel', 'url', 'number', 'textarea', 'select-one']);
const SENSITIVE_FIELD = /passw|mot de passe|\bmdp\b|secret|token|api.?key|\bcc-|card|\bcarte\b|cvv|cvc|iban|\bbic\b|paiement|payment/i;
const FORBIDDEN_CLICK = /(^|[^\p{L}])(payer|acheter|commander|supprimer|connexion|se connecter|s.inscrire|pay|buy|order|checkout|delete|remove|sign ?in|sign ?up|log ?in|subscribe)($|[^\p{L}])/iu;

// Exécuté dans la page : en texte, pour que l'empaquetage du worker ne le modifie pas.
export const COLLECT_SCRIPT = `(() => {
  const clean = (value) => String(value || '').replace(/\\s+/g, ' ').trim().slice(0, 80);
  const nodes = [...document.querySelectorAll('input, textarea, select, button, a[href], [role="button"]')]
    .filter((el) => el.type !== 'hidden' && !el.disabled && el.getClientRects().length)
    .slice(0, 40);
  const elements = nodes.map((el, index) => {
    el.dataset.dbsId = String(index + 1);
    const tag = el.tagName.toLowerCase();
    const type = tag === 'textarea' ? 'textarea' : String(el.type || '').toLowerCase();
    const pressable = tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button'
      || (tag === 'input' && ['submit', 'button', 'reset', 'image', 'checkbox', 'radio'].includes(type));
    const kind = tag === 'a' ? 'link' : pressable ? 'button' : tag === 'select' ? 'select' : 'field';
    const label = clean((el.labels && el.labels[0] && el.labels[0].innerText) || el.getAttribute('aria-label')
      || (pressable ? el.innerText || el.value : '') || el.placeholder || el.title || el.name);
    return {
      n: index + 1, kind, type, label,
      name: clean([el.name, el.id, el.getAttribute('autocomplete')].filter(Boolean).join(' ')),
      href: tag === 'a' ? el.href : '',
      options: tag === 'select' ? [...el.options].slice(0, 20).map((option) => ({ value: option.value, label: clean(option.text) })) : []
    };
  });
  return { elements, hasPassword: Boolean(document.querySelector('input[type="password"]')) };
})()`;

const failure = (code, message) => Object.assign(new Error(message), { agentError: code });
const fold = (value) => String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
const fingerprint = (element) => [element.kind, element.type, element.name, element.label, element.href].join('|');

export function actionSites(env) {
  return String(env?.AGENT_ACTION_SITES || '').split(',').map((site) => site.trim().toLowerCase()).filter(Boolean);
}

function allowedPage(raw, sites) {
  const url = publicUrl(raw);
  return url && sites.includes(new URL(url).hostname) ? url : '';
}

// La valeur doit figurer mot pour mot dans ce que l'utilisateur a écrit.
function saidByUser(value, userText) {
  const escaped = fold(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'u').test(fold(userText));
}

export function checkActions(actions, page, { url, userText }) {
  if (page.hasPassword) throw failure('page_avec_mot_de_passe', 'cette page demande un mot de passe : aucune action');
  if (!Array.isArray(actions) || !actions.length || actions.length > MAX_ACTIONS) {
    throw failure('actions_invalides', `entre 1 et ${MAX_ACTIONS} actions`);
  }
  return actions.map((action, index) => {
    const element = page.elements.find((item) => item.n === Number(action?.element));
    if (!element) throw failure('element_inconnu', `aucun élément ${action?.element} sur la page`);
    const base = { type: action.type, element: element.n, label: element.label, fingerprint: fingerprint(element) };
    if (action.type === 'click') {
      if (index !== actions.length - 1) throw failure('clic_pas_en_dernier', 'un seul clic, à la fin de la liste');
      if (element.kind !== 'button' && element.kind !== 'link') throw failure('element_non_cliquable', `l’élément ${element.n} n’est ni un bouton ni un lien`);
      if (FORBIDDEN_CLICK.test(element.label)) throw failure('clic_interdit', `« ${element.label} » : paiement, connexion et suppression sont exclus`);
      if (element.href && new URL(element.href).hostname !== new URL(url).hostname) throw failure('clic_interdit', 'ce lien mène vers un autre site');
      return base;
    }
    if (action.type !== 'fill') throw failure('actions_invalides', 'seuls fill et click existent');
    if ((element.kind !== 'field' && element.kind !== 'select') || !TEXT_TYPES.has(element.type || 'text')) {
      throw failure('champ_interdit', `l’élément ${element.n} ne se remplit pas`);
    }
    if (SENSITIVE_FIELD.test(`${element.label} ${element.name}`)) throw failure('champ_interdit', 'champ sensible : jamais rempli');
    const value = String(action.value || '').trim();
    if (!value || value.length > MAX_VALUE_CHARS || !saidByUser(value, userText)) {
      throw failure('valeur_non_fournie', 'la valeur doit être écrite telle quelle dans la demande de l’utilisateur');
    }
    if (element.kind !== 'select') return { ...base, value };
    const option = element.options.find((item) => fold(item.label) === fold(value) || fold(item.value) === fold(value));
    if (!option) throw failure('choix_inconnu', `ce choix n’existe pas : ${element.options.map((item) => item.label).join(', ')}`);
    return { ...base, value, option: option.value };
  });
}

async function sign(secret, text) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (text) => new TextDecoder().decode(Uint8Array.from(atob(text), (char) => char.charCodeAt(0)));
const approvalSecret = (env) => String(env?.ADMIN_TOKEN || env?.KNOWLEDGE_ADMIN_TOKEN || '');

export async function createApproval(env, payload, now = Date.now) {
  const data = toBase64(JSON.stringify({ ...payload, id: crypto.randomUUID(), user: env.RAG_OWNER_ID, expires: now() + APPROVAL_MS }));
  return `${data}.${await sign(approvalSecret(env), `approval:${data}`)}`;
}

async function readApproval(env, token, now) {
  const [data, signature] = String(token || '').split('.');
  if (!data || !signature || !approvalSecret(env) || signature !== await sign(approvalSecret(env), `approval:${data}`)) return null;
  const payload = JSON.parse(fromBase64(data));
  return payload.user === env.RAG_OWNER_ID && payload.expires > now() ? payload : null;
}

// Une approbation ne sert qu'une fois, même envoyée deux fois de suite.
async function claim(env, id, now) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS agent_approvals (id TEXT PRIMARY KEY, used_at INTEGER NOT NULL)').run();
  const result = await env.DB.prepare('INSERT OR IGNORE INTO agent_approvals (id, used_at) VALUES (?, ?)').bind(id, now()).run();
  return result?.meta?.changes === 1;
}

const launchBrowser = async (binding) => (await import('@cloudflare/puppeteer')).default.launch(binding);

// Page ouverte avec tout autre nom de domaine bloqué : rien ne peut partir ailleurs par une requête.
async function withPage(env, url, launch, work) {
  const browser = await launch(env.BROWSER);
  try {
    const page = await browser.newPage();
    const host = new URL(url).hostname;
    await page.setViewport({ width: 1024, height: 640 });
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      let target;
      try { target = new URL(request.url()); } catch (_) { target = null; }
      const allowed = target && (target.protocol === 'data:' || target.protocol === 'blob:'
        || (target.protocol === 'https:' && target.hostname === host));
      if (allowed) request.continue(); else request.abort();
    });
    await page.goto(url, { waitUntil: 'load', timeout: 20000 });
    if (new URL(page.url()).hostname !== host) throw failure('adresse_refusee', 'la page a changé de site');
    return await work(page);
  } finally {
    await browser.close();
  }
}

async function capture(page) {
  const shot = await page.screenshot({ type: 'jpeg', quality: 50, encoding: 'base64' });
  return shot && shot.length <= 400000 ? `data:image/jpeg;base64,${shot}` : '';
}

export function createActionTools({ env, allowedUrls, userText, launch = launchBrowser, now = Date.now }) {
  const sites = actionSites(env);
  if (!sites.length || !env.BROWSER || !env.DB || !approvalSecret(env)) return [];
  const inspected = new Map();
  const list = sites.join(', ');
  // La page que l'utilisateur a désignée lui-même : le code l'inspecte sans attendre le modèle.
  const wanted = urlsIn(userText).map((url) => allowedPage(url, sites)).find(Boolean) || '';
  return [
    {
      name: 'inspect_page',
      target: wanted,
      description: `Liste les champs et boutons numérotés d’une page, avant de proposer des actions. Seuls ces sites sont permis : ${list}. L’adresse doit avoir été écrite par l’utilisateur ou trouvée dans une page déjà lue.`,
      parameters: { type: 'object', properties: { url: { type: 'string', description: 'Adresse https exacte' } }, required: ['url'] },
      maxCalls: 2,
      maxResultChars: 6000,
      async run({ url }) {
        const target = allowedPage(url, sites);
        if (!target || !allowedUrls.has(target)) throw failure('adresse_non_fournie', `adresse non fournie, ou site hors de la liste : ${list}`);
        return withPage(env, target, launch, async (page) => {
          const state = await page.evaluate(COLLECT_SCRIPT);
          inspected.set(target, state);
          const lines = state.elements.map(({ n, kind, type, label, options }) =>
            `${n}. ${kind}${type ? ` (${type})` : ''} : ${label}${options.length ? ` [${options.map((option) => option.label).join(' | ')}]` : ''}`);
          return [{
            // Réponse fixe : le modèle ne doit jamais demander un mot de passe.
            refusal: state.hasPassword
              ? `La page ${target} demande un mot de passe : je n’agis pas dessus. Connecte-toi toi-même sur le site, et n’écris jamais ton mot de passe dans cette conversation.`
              : '',
            title: (await page.title()) || new URL(target).hostname,
            url: target,
            text: `${state.hasPassword ? 'Cette page demande un mot de passe : aucune action possible.\n' : ''}${lines.join('\n') || 'Aucun champ ni bouton.'}`,
            page: { preview: await capture(page) }
          }];
        });
      }
    },
    {
      name: 'propose_actions',
      description: `Propose à l’utilisateur au plus ${MAX_ACTIONS} actions sur une page déjà inspectée. Rien n’est exécuté sans son accord. Les valeurs saisies sont copiées de sa demande. Un seul clic, en dernier.`,
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          actions: {
            type: 'array',
            items: {
              type: 'object',
              properties: { type: { type: 'string', enum: ['fill', 'click'] }, element: { type: 'integer' }, value: { type: 'string' } },
              required: ['type', 'element']
            }
          }
        },
        required: ['url', 'actions']
      },
      final: true,
      async run({ url, actions }) {
        const target = allowedPage(url, sites);
        const state = inspected.get(target);
        if (!state) throw failure('page_non_inspectee', 'inspecte d’abord cette page avec inspect_page');
        const checked = checkActions(actions, state, { url: target, userText });
        const token = await createApproval(env, { url: target, actions: checked }, now);
        return { url: target, token, actions: checked.map(({ type, label, value }) => ({ type, label, ...(value ? { value } : {}) })) };
      }
    }
  ];
}

export async function executeApproval(env, token, { launch = launchBrowser, now = Date.now } = {}) {
  const approval = await readApproval(env, token, now);
  if (!approval) return { ok: false, status: 'approval_invalid', done: 0 };
  if (!env.BROWSER || !env.DB || !allowedPage(approval.url, actionSites(env))) return { ok: false, status: 'site_refused', done: 0 };
  if (!await claim(env, approval.id, now)) return { ok: false, status: 'already_used', done: 0 };
  let done = 0;
  try {
    return await withPage(env, approval.url, launch, async (page) => {
      const state = await page.evaluate(COLLECT_SCRIPT);
      const unchanged = !state.hasPassword && approval.actions.every((action) => {
        const element = state.elements.find((item) => item.n === action.element);
        return element && fingerprint(element) === action.fingerprint;
      });
      if (!unchanged) return { ok: false, status: 'page_changed', done: 0, url: approval.url, preview: await capture(page) };
      for (const action of approval.actions) {
        const handle = await page.$(`[data-dbs-id="${action.element}"]`);
        if (action.type === 'click') {
          await Promise.all([page.waitForNavigation({ timeout: 5000 }).catch(() => null), handle.click()]);
        } else if (action.option !== undefined) {
          await handle.select(action.option);
        } else {
          await handle.evaluate((field) => { field.value = ''; });
          await handle.type(action.value);
        }
        done += 1;
      }
      return {
        ok: true,
        status: 'executed',
        done,
        url: page.url(),
        title: await page.title(),
        text: String(await page.evaluate('document.body.innerText.slice(0, 3000)')),
        preview: await capture(page)
      };
    });
  } catch (error) {
    return { ok: false, status: error?.agentError || 'failed', done };
  }
}
