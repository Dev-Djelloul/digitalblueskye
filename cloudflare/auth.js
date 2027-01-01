/**
 * Authentification serveur OAuth pour Digital Blue Skye (Worker digitalblueskye-api).
 *
 * Fournit :
 *   - GET  /auth/providers        -> fournisseurs actives
 *   - GET  /auth/login/:provider  -> redirection OAuth (state + PKCE)
 *   - GET  /auth/callback/:provider -> echange code, cree session, pose cookie
 *   - GET  /auth/me               -> etat de session (source de verite)
 *   - GET  /auth/preferences      -> preferences utilisateur depuis D1
 *   - PATCH /auth/preferences     -> sauvegarde preferences utilisateur en D1
 *   - POST /auth/logout           -> revoque la session + supprime le cookie
 *   - PATCH /auth/profile         -> maj displayName (compat preference legacy)
 *   - GET  /auth/usage            -> quotas et derniere activite IA (ai_usage_events)
 *   - GET  /auth/sessions         -> historique des sessions actives/revoquees
 *   - POST /auth/sessions/revoke  -> revoque une session precise (autre que la courante)
 *   - POST /auth/sessions/revoke-others -> revoque toutes les sessions sauf la courante
 *   - POST /ai/chat               -> proxy IA protege (session + rate limit + log)
 *
 * SECURITE :
 *   - Les client_secret ne vivent que cote Worker (secrets Wrangler), jamais au front.
 *   - La session est un cookie HttpOnly ; seul le SHA-256 du token est stocke en D1.
 *   - Le front ne peut PAS prouver son identite : /auth/me est la seule verite.
 *   - Aucun access_token OAuth n'est persiste en D1 dans cette version.
 *
 * Ce module est autonome : worker-api.js n'a qu'a router vers handleAuthRoutes()
 * et handleAiChat(). Toute la config vient de env (voir docs/CHATBOT_AUTH_SECURITY.md).
 */

import { handleScheduleRequest, runDueSchedules } from './scheduledMissions.js';
import { reserveSpend, spendMessage } from './spendGuard.js';
import { ANSWER_LANGUAGES } from './answerLanguages.js';
import { cleanBio, cleanMemoryContent, looksSecret, MAX_MEMORIES_PER_USER, MAX_PROMPT_MEMORIES, sentMemories } from './userMemories.js';
import { cleanCompanionNotes } from './promptPreferences.js';

import { CALENDAR_LIST_SCOPE, CALENDAR_SCOPE, CALENDAR_WRITE_SCOPE, calendarAccessTokens, calendarAccountOf, listCalendars, removeCalendarLink, saveCalendarLink, selectCalendars, removeWriteLink, saveWriteLink, writeAccessToken, writeAccounts } from './googleCalendar.js';
import { checkEvent, createCalendarEvent } from './calendarEvents.js';
import { MAIL_DRAFT_SCOPE, MAIL_SCOPE, checkDraft, createMailDraft, draftAccessToken, draftAccounts, mailAccessTokens, mailAccountOf, mailAccounts, removeDraftLink, removeMailLink, saveDraftLink, saveMailLink } from './googleMail.js';
const SESSION_COOKIE = 'dbs_session';
const OAUTH_COOKIE = 'dbs_oauth';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

// ---------------------------------------------------------------------------
// Fournisseurs OAuth (metadonnees ; les secrets viennent de env).
// ---------------------------------------------------------------------------
const PROVIDERS = {
  google: {
    scopes: 'openid email profile',
    usesPkce: true,
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
    idEnv: 'GOOGLE_CLIENT_ID',
    secretEnv: 'GOOGLE_CLIENT_SECRET'
  },
  github: {
    scopes: 'read:user user:email',
    usesPkce: false,
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    emailsUrl: 'https://api.github.com/user/emails',
    idEnv: 'GITHUB_CLIENT_ID',
    secretEnv: 'GITHUB_CLIENT_SECRET'
  }
};

// Connexion par email (magic link) : disponible pour tous les utilisateurs,
// pas seulement OAuth. Un token a usage unique est envoye par email (aucun
// mot de passe stocke ni transmis).
const EMAIL_TOKEN_TTL_MS = 20 * 60 * 1000; // 20 minutes

const USER_PREFERENCE_DEFAULTS = Object.freeze({
  projectStyle: 'digital_project_manager',
  favoriteFormat: 'auto',
  detailLevel: 'balanced',
  preferredLanguage: 'fr',
  tone: 'standard',
  theme: 'system',
  companion: 'skye',
  aiVoice: 'auto',
  voiceAuto: true,
  readResponsesAloud: false,
  voiceLanguage: 'auto',
  showMicrophone: true,
  chatDensity: 'comfortable',
  showSuggestions: true,
  showSourcesWhenAvailable: true
});

const USER_PREFERENCE_OPTIONS = Object.freeze({
  projectStyle: ['general', 'digital_project_manager', 'technical', 'product_strategy', 'marketing_content', 'watch_benchmark', 'portfolio_career'],
  favoriteFormat: ['auto', 'text', 'table', 'checklist', 'action_plan', 'roadmap', 'synthesis', 'html_deliverable'],
  detailLevel: ['concise', 'balanced', 'detailed', 'expert'],
  preferredLanguage: [...ANSWER_LANGUAGES.keys()],
  tone: ['standard', 'pedagogical', 'direct', 'expert', 'creative', 'strategic'],
  theme: ['system', 'light', 'dark'],
  companion: ['skye', 'pilot', 'builder', 'scout', 'muse', 'guardian'],
  voiceLanguage: ['auto', 'fr', 'en'],
  chatDensity: ['comfortable', 'compact']
});

const USER_PREFERENCE_BOOLEAN_KEYS = ['voiceAuto', 'readResponsesAloud', 'showMicrophone', 'showSuggestions', 'showSourcesWhenAvailable'];

const USER_PREFERENCE_COLUMNS = Object.freeze({
  projectStyle: 'project_style',
  favoriteFormat: 'favorite_format',
  detailLevel: 'detail_level',
  preferredLanguage: 'preferred_language',
  tone: 'tone',
  theme: 'theme',
  companion: 'companion',
  aiVoice: 'ai_voice',
  voiceAuto: 'voice_auto',
  readResponsesAloud: 'read_responses_aloud',
  voiceLanguage: 'voice_language',
  showMicrophone: 'show_microphone',
  chatDensity: 'chat_density',
  showSuggestions: 'show_suggestions',
  showSourcesWhenAvailable: 'show_sources_when_available'
});

function sanitizeUserPreferences(input = {}, base = USER_PREFERENCE_DEFAULTS) {
  const source = input && typeof input === 'object' ? input : {};
  const clean = { ...USER_PREFERENCE_DEFAULTS, ...(base && typeof base === 'object' ? base : {}) };
  Object.keys(USER_PREFERENCE_OPTIONS).forEach((key) => {
    const value = String(source[key] || '').trim();
    if (USER_PREFERENCE_OPTIONS[key].includes(value)) clean[key] = value;
  });
  const aiVoice = String(source.aiVoice || '').trim();
  if (aiVoice && aiVoice.length <= 160) clean.aiVoice = aiVoice;
  USER_PREFERENCE_BOOLEAN_KEYS.forEach((key) => {
    if (typeof source[key] === 'boolean') clean[key] = source[key];
    else if (source[key] === 1 || source[key] === '1') clean[key] = true;
    else if (source[key] === 0 || source[key] === '0') clean[key] = false;
  });
  return clean;
}

function d1Boolean(value) {
  return value === true || value === 1 || value === '1';
}

function preferencesFromRow(row = {}) {
  return sanitizeUserPreferences({
    projectStyle: row.project_style,
    favoriteFormat: row.favorite_format,
    detailLevel: row.detail_level,
    preferredLanguage: row.preferred_language,
    tone: row.tone,
    theme: row.theme,
    companion: row.companion,
    aiVoice: row.ai_voice,
    voiceAuto: row.voice_auto === null || row.voice_auto === undefined ? undefined : d1Boolean(row.voice_auto),
    readResponsesAloud: row.read_responses_aloud === null || row.read_responses_aloud === undefined ? undefined : d1Boolean(row.read_responses_aloud),
    voiceLanguage: row.voice_language,
    showMicrophone: row.show_microphone === null || row.show_microphone === undefined ? undefined : d1Boolean(row.show_microphone),
    chatDensity: row.chat_density,
    showSuggestions: row.show_suggestions === null || row.show_suggestions === undefined ? undefined : d1Boolean(row.show_suggestions),
    showSourcesWhenAvailable: row.show_sources_when_available === null || row.show_sources_when_available === undefined ? undefined : d1Boolean(row.show_sources_when_available)
  });
}

function providerConfigured(env, provider) {
  const meta = PROVIDERS[provider];
  if (!meta) return false;
  return isSet(env[meta.idEnv]) && isSet(env[meta.secretEnv]);
}

function isSet(value) {
  return String(value || '').trim().length > 0;
}

function nowIso() {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Crypto helpers (Web Crypto, disponible dans les Workers).
// ---------------------------------------------------------------------------
const encoder = new TextEncoder();

function toHex(buffer) {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

function randomToken(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr.buffer);
}

async function sha256Hex(input) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return toHex(digest);
}

function base64UrlEncode(str) {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return toHex(sig).replace(/=+$/, '');
}

// PKCE : code_challenge = base64url(SHA-256(code_verifier)).
async function pkceChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(verifier));
  const bytes = new Uint8Array(digest);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Signature d'une charge utile (state OAuth) : payload.signature en base64url.
async function signPayload(secret, obj) {
  const json = JSON.stringify(obj);
  const body = base64UrlEncode(json);
  const sig = await hmacSign(secret, body);
  return `${body}.${sig}`;
}

async function verifyPayload(secret, token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = await hmacSign(secret, body);
  if (sig !== expected) return null;
  try {
    return JSON.parse(base64UrlDecode(body));
  } catch (error) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Cookies / CORS.
// ---------------------------------------------------------------------------
function parseCookies(request) {
  const header = request.headers.get('Cookie') || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const name = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (name) out[name] = decodeURIComponent(value);
  });
  return out;
}

function isLocalRequest(request) {
  const origin = request.headers.get('Origin') || '';
  const host = (() => { try { return new URL(request.url).hostname; } catch (_) { return ''; } })();
  return /localhost|127\.0\.0\.1/.test(origin) || /localhost|127\.0\.0\.1/.test(host);
}

// Cookie de session cross-site (front Netlify -> Worker API) : SameSite=None
// exige Secure. En local (http), on retombe sur Lax sans Secure. Surchargable
// via AUTH_COOKIE_SAMESITE (Lax quand un domaine API custom same-site existe).
function buildCookie(name, value, request, env, maxAgeSec) {
  const local = isLocalRequest(request);
  const sameSite = String(env.AUTH_COOKIE_SAMESITE || (local ? 'Lax' : 'None'));
  const secure = !local; // Secure obligatoire pour SameSite=None et en prod
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'Path=/',
    `SameSite=${sameSite}`
  ];
  if (secure) parts.push('Secure');
  if (typeof maxAgeSec === 'number') parts.push(`Max-Age=${maxAgeSec}`);
  return parts.join('; ');
}

function clearCookie(name, request, env) {
  return buildCookie(name, '', request, env, 0);
}

function allowedOrigins(env) {
  const list = [];
  const push = (v) => String(v || '').split(',').forEach((o) => {
    const t = o.trim().replace(/\/+$/, '');
    if (t) list.push(t.toLowerCase());
  });
  push(env.FRONTEND_ORIGIN);
  push(env.ALLOWED_ORIGIN);
  push(env.PREVIEW_ALLOWED_ORIGIN);
  return list;
}

function resolveOrigin(request, env) {
  const origin = String(request.headers.get('Origin') || '').trim().replace(/\/+$/, '');
  if (!origin) return '';
  const low = origin.toLowerCase();
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(low)) return origin;
  if (allowedOrigins(env).includes(low)) return origin;
  return '';
}

function authCorsHeaders(request, env, contentType = 'application/json; charset=utf-8') {
  const origin = resolveOrigin(request, env);
  const headers = {
    'Content-Type': contentType,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin'
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
  }
  return headers;
}

function authJson(request, env, body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...authCorsHeaders(request, env), ...extraHeaders }
  });
}

function authRedirect(location, extraHeaders = {}) {
  return new Response(null, { status: 302, headers: { Location: location, ...extraHeaders } });
}

function frontendBase(env) {
  return String(env.FRONTEND_ORIGIN || '').trim().replace(/\/+$/, '') || 'https://digitalblueskye.netlify.app';
}

function authBase(env, request) {
  const configured = String(env.AUTH_BASE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  try { return new URL(request.url).origin; } catch (_) { return ''; }
}

// ---------------------------------------------------------------------------
// D1 : creation paresseuse des tables (idempotente) + CRUD session/utilisateur.
// La migration SQL de reference vit dans cloudflare/d1/auth-schema.sql ; ce
// bloc garantit que le Worker fonctionne meme si la migration n'a pas encore
// ete appliquee manuellement.
// ---------------------------------------------------------------------------
let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady || !env.DB) return;
  const stmts = [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, display_name TEXT,
      avatar_url TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_login_at TEXT)`,
    `CREATE TABLE IF NOT EXISTS user_identities (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, provider TEXT NOT NULL,
      provider_user_id TEXT NOT NULL, email TEXT, created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL, UNIQUE(provider, provider_user_id))`,
    `CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, session_hash TEXT NOT NULL,
      created_at TEXT NOT NULL, expires_at TEXT NOT NULL, revoked_at TEXT,
      user_agent TEXT, ip_hash TEXT)`,
    `CREATE TABLE IF NOT EXISTS user_preferences (
      user_id TEXT PRIMARY KEY,
      project_style TEXT DEFAULT 'digital_project_manager',
      favorite_format TEXT DEFAULT 'auto',
      detail_level TEXT DEFAULT 'balanced',
      preferred_language TEXT DEFAULT 'fr',
      tone TEXT DEFAULT 'standard',
      theme TEXT DEFAULT 'system',
      companion TEXT DEFAULT 'skye',
      ai_voice TEXT DEFAULT 'auto',
      voice_auto INTEGER DEFAULT 1,
      read_responses_aloud INTEGER DEFAULT 0,
      voice_language TEXT DEFAULT 'auto',
      show_microphone INTEGER DEFAULT 1,
      chat_density TEXT DEFAULT 'comfortable',
      show_suggestions INTEGER DEFAULT 1,
      show_sources_when_available INTEGER DEFAULT 1,
      updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS email_login_tokens (
      id TEXT PRIMARY KEY, email TEXT NOT NULL, token_hash TEXT NOT NULL,
      created_at TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT)`,
    `CREATE INDEX IF NOT EXISTS idx_email_login_tokens_hash ON email_login_tokens(token_hash)`,
    `CREATE TABLE IF NOT EXISTS ai_usage_events (
      id TEXT PRIMARY KEY, user_id TEXT, session_id TEXT, ip_hash TEXT, model TEXT,
      prompt_chars INTEGER, response_chars INTEGER, created_at TEXT NOT NULL,
      status TEXT, error_code TEXT)`,
    `CREATE TABLE IF NOT EXISTS ai_rate_limits (
      rate_key TEXT PRIMARY KEY, window_start TEXT NOT NULL, count INTEGER NOT NULL,
      updated_at TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, project_id TEXT,
      title TEXT, custom_title INTEGER DEFAULT 0, summary TEXT,
      history TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
      deleted_at TEXT)`,
    // Projets IA (sources/RAG/memoire) : memoire et reglages RAG synchronises
    // tels quels ; icon_image peut porter une image encodee en data URL
    // (jusqu'a ~2 Mo, voir maxProjectIconDataUrlLength cote client).
    `CREATE TABLE IF NOT EXISTS ai_projects (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT, description TEXT,
      icon TEXT, icon_image TEXT, color TEXT, memory TEXT,
      rag_scope TEXT, rag_project_ids TEXT, rag_enabled INTEGER DEFAULT 1,
      rag_max_passages INTEGER DEFAULT 5, rag_use_global_library INTEGER DEFAULT 0,
      rag_citations INTEGER DEFAULT 1, tasks TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
      deleted_at TEXT)`,
    // Sources (documents de bibliotheque/projet) : synchronise le texte extrait
    // et les chunks (utilises pour le RAG). Le fichier original (voir IndexedDB
    // knowledgeLibraryDbName cote client) est synchronise EN PLUS, mais
    // seulement si sa taille en data URL reste sous originalDataUrlMaxLength
    // (voir handleDocumentsPush) - au-dela, telecharger depuis un autre
    // appareil que celui d'import retombe sur le texte extrait (comportement
    // precedent). ragIndex n'est pas transmis : il est deterministe et
    // reconstruit localement depuis chunks (buildKnowledgeRagIndex) a la
    // reception, evite de dupliquer des donnees derivables sur le reseau.
    `CREATE TABLE IF NOT EXISTS ai_documents (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, project_ids TEXT,
      name TEXT, type TEXT, kind TEXT, mime_type TEXT, size INTEGER,
      imported_at TEXT NOT NULL, text_length INTEGER, has_original_file INTEGER,
      preview_text TEXT, chunks TEXT, original_data_url TEXT,
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
      deleted_at TEXT)`,
    `CREATE INDEX IF NOT EXISTS idx_user_sessions_hash ON user_sessions(session_hash)`,
    `CREATE INDEX IF NOT EXISTS idx_user_identities_user ON user_identities(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ai_projects_user ON ai_projects(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_ai_documents_user ON ai_documents(user_id)`,
    // Souvenirs valides par l'utilisateur ; project_id NULL = tous les projets.
    `CREATE TABLE IF NOT EXISTS ai_memories (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, project_id TEXT,
      content TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS idx_ai_memories_user ON ai_memories(user_id)`,
    `CREATE TABLE IF NOT EXISTS ai_companions (user_id TEXT NOT NULL, companion TEXT NOT NULL, notes TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY (user_id, companion))`,
    `CREATE TABLE IF NOT EXISTS ai_companion_log (user_id TEXT NOT NULL, companion TEXT NOT NULL, line TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (user_id, companion, line))`,
    `CREATE TABLE IF NOT EXISTS ai_bios (user_id TEXT PRIMARY KEY, content TEXT NOT NULL, auto INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL)`,
    // Comptes administrateurs (jeton prouve une fois) : eux seuls ont les actions sur les sites.
    `CREATE TABLE IF NOT EXISTS agent_owners (user_id TEXT PRIMARY KEY, created_at TEXT NOT NULL)`
  ];
  for (const sql of stmts) {
    try { await env.DB.prepare(sql).run(); } catch (error) { /* best-effort */ }
  }
  const preferenceColumns = [
    ['project_style', "TEXT DEFAULT 'digital_project_manager'"],
    ['favorite_format', "TEXT DEFAULT 'auto'"],
    ['detail_level', "TEXT DEFAULT 'balanced'"],
    ['preferred_language', "TEXT DEFAULT 'fr'"],
    ['companion', "TEXT DEFAULT 'skye'"],
    ['ai_voice', "TEXT DEFAULT 'auto'"],
    ['voice_auto', 'INTEGER DEFAULT 1'],
    ['read_responses_aloud', 'INTEGER DEFAULT 0'],
    ['voice_language', "TEXT DEFAULT 'auto'"],
    ['show_microphone', 'INTEGER DEFAULT 1'],
    ['chat_density', "TEXT DEFAULT 'comfortable'"],
    ['show_suggestions', 'INTEGER DEFAULT 1'],
    ['show_sources_when_available', 'INTEGER DEFAULT 1']
  ];
  for (const [column, definition] of preferenceColumns) {
    try { await env.DB.prepare(`ALTER TABLE user_preferences ADD COLUMN ${column} ${definition}`).run(); } catch (error) { /* column already exists */ }
  }
  // Migration idempotente pour les bases deja deployees avant l'ajout de la
  // synchro du fichier original (colonne absente du CREATE TABLE historique).
  try { await env.DB.prepare('ALTER TABLE ai_documents ADD COLUMN original_data_url TEXT').run(); } catch (error) { /* column already exists */ }
  try { await env.DB.prepare('ALTER TABLE ai_projects ADD COLUMN tasks TEXT').run(); } catch (error) { /* column already exists */ }
  schemaReady = true;
}

async function hashIp(request) {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || '';
  if (!ip) return null;
  return (await sha256Hex(ip)).slice(0, 32);
}

async function upsertUserAndIdentity(env, profile) {
  const email = String(profile.email || '').trim().toLowerCase();
  const now = nowIso();

  // Identite existante ?
  const identity = await env.DB
    .prepare('SELECT user_id FROM user_identities WHERE provider = ? AND provider_user_id = ?')
    .bind(profile.provider, String(profile.providerUserId))
    .first();

  let userId = identity?.user_id || null;

  if (!userId && email) {
    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing?.id) userId = existing.id;
  }

  if (!userId) {
    userId = `usr_${randomToken(12)}`;
    await env.DB
      .prepare('INSERT INTO users (id, email, display_name, avatar_url, created_at, updated_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(userId, email, profile.displayName || '', profile.avatarUrl || '', now, now, now)
      .run();
    await env.DB
      .prepare(`INSERT OR IGNORE INTO user_preferences (
        user_id, project_style, favorite_format, detail_level, preferred_language, tone, theme,
        companion, ai_voice, voice_auto, read_responses_aloud, voice_language,
        show_microphone, chat_density, show_suggestions, show_sources_when_available, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(
        userId,
        USER_PREFERENCE_DEFAULTS.projectStyle,
        USER_PREFERENCE_DEFAULTS.favoriteFormat,
        USER_PREFERENCE_DEFAULTS.detailLevel,
        USER_PREFERENCE_DEFAULTS.preferredLanguage,
        USER_PREFERENCE_DEFAULTS.tone,
        USER_PREFERENCE_DEFAULTS.theme,
        USER_PREFERENCE_DEFAULTS.companion,
        USER_PREFERENCE_DEFAULTS.aiVoice,
        USER_PREFERENCE_DEFAULTS.voiceAuto ? 1 : 0,
        USER_PREFERENCE_DEFAULTS.readResponsesAloud ? 1 : 0,
        USER_PREFERENCE_DEFAULTS.voiceLanguage,
        USER_PREFERENCE_DEFAULTS.showMicrophone ? 1 : 0,
        USER_PREFERENCE_DEFAULTS.chatDensity,
        USER_PREFERENCE_DEFAULTS.showSuggestions ? 1 : 0,
        USER_PREFERENCE_DEFAULTS.showSourcesWhenAvailable ? 1 : 0,
        now
      )
      .run();
  } else {
    await env.DB
      .prepare('UPDATE users SET display_name = COALESCE(NULLIF(display_name, \'\'), ?), avatar_url = COALESCE(NULLIF(?, \'\'), avatar_url), updated_at = ?, last_login_at = ? WHERE id = ?')
      .bind(profile.displayName || '', profile.avatarUrl || '', now, now, userId)
      .run();
  }

  await env.DB
    .prepare('INSERT INTO user_identities (id, user_id, provider, provider_user_id, email, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(provider, provider_user_id) DO UPDATE SET email = excluded.email, updated_at = excluded.updated_at')
    .bind(`idn_${randomToken(10)}`, userId, profile.provider, String(profile.providerUserId), email, now, now)
    .run();

  return userId;
}

async function createSession(env, request, userId) {
  const token = randomToken(32);
  const sessionHash = await sha256Hex(token);
  const id = `ses_${randomToken(12)}`;
  const now = Date.now();
  await env.DB
    .prepare('INSERT INTO user_sessions (id, user_id, session_hash, created_at, expires_at, revoked_at, user_agent, ip_hash) VALUES (?, ?, ?, ?, ?, NULL, ?, ?)')
    .bind(
      id,
      userId,
      sessionHash,
      new Date(now).toISOString(),
      new Date(now + SESSION_TTL_MS).toISOString(),
      String(request.headers.get('User-Agent') || '').slice(0, 255),
      await hashIp(request)
    )
    .run();
  return { token, id };
}

async function getSessionUser(env, request) {
  if (!env.DB) return null;
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const sessionHash = await sha256Hex(token);
  const row = await env.DB
    .prepare(`SELECT s.id AS session_id, s.expires_at, s.revoked_at, u.id, u.email, u.display_name, u.avatar_url,
                     p.project_style, p.favorite_format, p.detail_level, p.preferred_language,
                     p.tone, p.theme, p.companion, p.ai_voice, p.voice_auto, p.read_responses_aloud,
                     p.voice_language, p.show_microphone, p.chat_density, p.show_suggestions,
                     p.show_sources_when_available,
                     (SELECT provider FROM user_identities WHERE user_id = u.id ORDER BY updated_at DESC LIMIT 1) AS provider
              FROM user_sessions s JOIN users u ON u.id = s.user_id
              LEFT JOIN user_preferences p ON p.user_id = u.id
              WHERE s.session_hash = ?`)
    .bind(sessionHash)
    .first();
  if (!row) return null;
  if (row.revoked_at) return null;
  if (Date.parse(row.expires_at) <= Date.now()) return null;
  return {
    sessionId: row.session_id,
    id: row.id,
    email: row.email,
    displayName: row.display_name || '',
    avatarUrl: row.avatar_url || '',
    provider: row.provider || '',
    preference: preferencesFromRow(row)
  };
}

async function isAgentOwner(env, userId) {
  try {
    return Boolean(await env.DB.prepare('SELECT user_id FROM agent_owners WHERE user_id = ?').bind(userId).first());
  } catch (_) {
    return false;
  }
}

async function revokeSession(env, request) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token || !env.DB) return;
  const sessionHash = await sha256Hex(token);
  await env.DB
    .prepare('UPDATE user_sessions SET revoked_at = ? WHERE session_hash = ? AND revoked_at IS NULL')
    .bind(nowIso(), sessionHash)
    .run();
}

async function readUserPreferences(env, userId) {
  const row = await env.DB.prepare('SELECT * FROM user_preferences WHERE user_id = ?').bind(userId).first();
  return row ? preferencesFromRow(row) : { ...USER_PREFERENCE_DEFAULTS };
}

async function writeUserPreferences(env, userId, preferences) {
  const now = nowIso();
  const clean = sanitizeUserPreferences(preferences);
  await env.DB.prepare(`INSERT INTO user_preferences (
    user_id, project_style, favorite_format, detail_level, preferred_language, tone, theme,
    companion, ai_voice, voice_auto, read_responses_aloud, voice_language,
    show_microphone, chat_density, show_suggestions, show_sources_when_available, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET
    project_style = excluded.project_style,
    favorite_format = excluded.favorite_format,
    detail_level = excluded.detail_level,
    preferred_language = excluded.preferred_language,
    tone = excluded.tone,
    theme = excluded.theme,
    companion = excluded.companion,
    ai_voice = excluded.ai_voice,
    voice_auto = excluded.voice_auto,
    read_responses_aloud = excluded.read_responses_aloud,
    voice_language = excluded.voice_language,
    show_microphone = excluded.show_microphone,
    chat_density = excluded.chat_density,
    show_suggestions = excluded.show_suggestions,
    show_sources_when_available = excluded.show_sources_when_available,
    updated_at = excluded.updated_at`)
    .bind(
      userId,
      clean.projectStyle,
      clean.favoriteFormat,
      clean.detailLevel,
      clean.preferredLanguage,
      clean.tone,
      clean.theme,
      clean.companion,
      clean.aiVoice,
      clean.voiceAuto ? 1 : 0,
      clean.readResponsesAloud ? 1 : 0,
      clean.voiceLanguage,
      clean.showMicrophone ? 1 : 0,
      clean.chatDensity,
      clean.showSuggestions ? 1 : 0,
      clean.showSourcesWhenAvailable ? 1 : 0,
      now
    )
    .run();
  return { ...clean, updatedAt: now };
}

// ---------------------------------------------------------------------------
// OAuth : login (redirection) + callback (echange + session).
// ---------------------------------------------------------------------------
async function handleLogin(request, env, provider) {
  if (!PROVIDERS[provider]) return authJson(request, env, { ok: false, error: 'unknown_provider' }, 404);
  if (!providerConfigured(env, provider)) {
    return authJson(request, env, { ok: false, error: 'provider_not_configured', message: `Le fournisseur ${provider} n'est pas encore configuré côté serveur.` }, 503);
  }
  if (!isSet(env.AUTH_SESSION_SECRET)) {
    return authJson(request, env, { ok: false, error: 'auth_not_configured', message: 'AUTH_SESSION_SECRET manquant.' }, 503);
  }

  const meta = PROVIDERS[provider];
  const state = randomToken(16);
  const codeVerifier = meta.usesPkce ? randomToken(32) : '';
  const redirectUri = `${authBase(env, request)}/auth/callback/${provider}`;

  const params = new URLSearchParams({
    client_id: env[meta.idEnv],
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: meta.scopes,
    state
  });
  if (provider === 'google') params.set('access_type', 'online');
  if (meta.usesPkce) {
    params.set('code_challenge', await pkceChallenge(codeVerifier));
    params.set('code_challenge_method', 'S256');
  }

  const cookiePayload = await signPayload(env.AUTH_SESSION_SECRET, { provider, state, codeVerifier, ts: Date.now() });
  const setCookie = buildCookie(OAUTH_COOKIE, cookiePayload, request, env, Math.floor(OAUTH_STATE_TTL_MS / 1000));

  return authRedirect(`${meta.authorizeUrl}?${params.toString()}`, { 'Set-Cookie': setCookie });
}

async function handleCallback(request, env, provider, url) {
  const fail = (reason) => authRedirect(`${frontendBase(env)}/chat.html?auth=error&reason=${encodeURIComponent(reason)}`, {
    'Set-Cookie': clearCookie(OAUTH_COOKIE, request, env)
  });

  if (!PROVIDERS[provider]) return fail('unknown_provider');
  if (!providerConfigured(env, provider) || !isSet(env.AUTH_SESSION_SECRET)) return fail('not_configured');

  const code = url.searchParams.get('code');
  const stateParam = url.searchParams.get('state');
  if (!code || !stateParam) return fail('missing_code');

  const cookieToken = parseCookies(request)[OAUTH_COOKIE];
  const payload = await verifyPayload(env.AUTH_SESSION_SECRET, cookieToken);
  if (!payload || payload.provider !== provider) return fail('bad_state');
  if (payload.state !== stateParam) return fail('state_mismatch');
  if (Date.now() - Number(payload.ts || 0) > OAUTH_STATE_TTL_MS) return fail('state_expired');

  const meta = PROVIDERS[provider];
  const redirectUri = `${authBase(env, request)}/auth/callback/${provider}`;

  let tokens;
  try {
    tokens = await exchangeCode(env, meta, provider, code, redirectUri, payload.codeVerifier);
  } catch (error) {
    return fail('token_exchange_failed');
  }
  // Retour de la liaison d'agenda : elle ne crée pas de session.
  if (payload.purpose === 'calendar') return finishCalendarLink(request, env, payload, tokens);
  const accessToken = tokens.access_token;
  if (!accessToken) return fail('no_access_token');

  let profile;
  try {
    profile = await fetchProfile(meta, provider, accessToken);
  } catch (error) {
    return fail('profile_fetch_failed');
  }
  if (!profile?.email) return fail('no_email');

  await ensureSchema(env);
  const userId = await upsertUserAndIdentity(env, profile);
  const { token } = await createSession(env, request, userId);

  const headers = new Headers();
  headers.append('Set-Cookie', buildCookie(SESSION_COOKIE, token, request, env, Math.floor(SESSION_TTL_MS / 1000)));
  headers.append('Set-Cookie', clearCookie(OAUTH_COOKIE, request, env));
  headers.set('Location', `${frontendBase(env)}/chat.html?auth=success`);
  return new Response(null, { status: 302, headers });
}

async function exchangeCode(env, meta, provider, code, redirectUri, codeVerifier) {
  const body = new URLSearchParams({
    client_id: env[meta.idEnv],
    client_secret: env[meta.secretEnv],
    code,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code'
  });
  if (meta.usesPkce && codeVerifier) body.set('code_verifier', codeVerifier);

  const response = await fetch(meta.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: body.toString()
  });
  return response.json().catch(() => ({}));
}

// ---------------------------------------------------------------------------
// Agenda Google (lecture seule) : accord demande a part, sur le meme retour OAuth.
// ---------------------------------------------------------------------------
async function handleCalendar(request, env, pathname) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const available = providerConfigured(env, 'google') && isSet(env.AUTH_SESSION_SECRET);

  if (pathname === '/auth/calendar' && request.method === 'GET') {
    const mailed = await mailAccounts(env, user.id);
    const writable = await writeAccounts(env, user.id);
    const drafting = await draftAccounts(env, user.id);
    const accounts = await Promise.all((await calendarAccessTokens(env, user.id)).map(async ({ account, token, hidden }) => {
      const list = await listCalendars(token).catch(() => null);
      const calendars = (list || [{ id: 'primary', primary: true }])
        .map(({ id, name = '', primary }) => ({ id, name, primary, selected: !(hidden || []).includes(id) }));
      return { account, limited: !list, calendars, mail: mailed.includes(account), write: writable.includes(account), draft: drafting.includes(account) };
    }));
    return authJson(request, env, { ok: true, available, accounts });
  }
  if (pathname === '/auth/calendar/connect' && request.method === 'GET') {
    if (!available) return authJson(request, env, { ok: false, error: 'provider_not_configured' }, 503);
    const state = randomToken(16);
    const codeVerifier = randomToken(32);
    // Les mails et l'écriture se demandent à part, pour un compte déjà relié.
    const query = new URL(request.url).searchParams;
    const mail = String(query.get('mail') || '').slice(0, 200);
    const write = String(query.get('write') || '').slice(0, 200);
    const draft = String(query.get('draft') || '').slice(0, 200);
    const extra = mail || write || draft;
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: `${authBase(env, request)}/auth/callback/google`,
      response_type: 'code',
      scope: mail ? MAIL_SCOPE : write ? CALENDAR_WRITE_SCOPE : draft ? MAIL_DRAFT_SCOPE : `${CALENDAR_SCOPE} ${CALENDAR_LIST_SCOPE}`,
      state,
      access_type: 'offline',
      // Le choix du compte permet d'en relier plusieurs, l'un après l'autre.
      prompt: extra ? 'consent' : 'consent select_account',
      ...(extra ? { login_hint: extra } : {}),
      code_challenge: await pkceChallenge(codeVerifier),
      code_challenge_method: 'S256'
    });
    const cookie = await signPayload(env.AUTH_SESSION_SECRET, { provider: 'google', purpose: 'calendar', mail, write, draft, userId: user.id, state, codeVerifier, ts: Date.now() });
    return authRedirect(`${PROVIDERS.google.authorizeUrl}?${params.toString()}`, {
      'Set-Cookie': buildCookie(OAUTH_COOKIE, cookie, request, env, Math.floor(OAUTH_STATE_TTL_MS / 1000))
    });
  }
  // Le type JSON impose une verification d'origine au navigateur.
  if (pathname === '/auth/calendar/disconnect' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    await removeMailLink(env, user.id, String(body?.account || ''));
    await removeWriteLink(env, user.id, String(body?.account || ''));
    await removeDraftLink(env, user.id, String(body?.account || ''));
    await removeCalendarLink(env, user.id, String(body?.account || ''));
    return authJson(request, env, { ok: true });
  }
  if (pathname === '/auth/calendar/mail-off' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    await removeMailLink(env, user.id, String(body?.account || ''));
    return authJson(request, env, { ok: true });
  }
  if (pathname === '/auth/calendar/write-off' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    await removeWriteLink(env, user.id, String(body?.account || ''));
    return authJson(request, env, { ok: true });
  }
  if (pathname === '/auth/calendar/draft-off' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    await removeDraftLink(env, user.id, String(body?.account || ''));
    return authJson(request, env, { ok: true });
  }
  // Un brouillon, jamais un envoi : la personne le relit et l'envoie depuis Gmail.
  if (pathname === '/auth/calendar/draft' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    const draft = checkDraft(body?.draft);
    if (!draft) return authJson(request, env, { ok: false, error: 'invalid_draft' }, 400);
    const token = await draftAccessToken(env, user.id, String(body?.account || ''));
    if (!token) return authJson(request, env, { ok: false, error: 'draft_not_allowed' }, 403);
    const result = await createMailDraft(token, draft);
    return authJson(request, env, result, result.ok ? 200 : 502);
  }
  // Le clic de la personne vaut accord ; le rendez-vous est revérifié ici.
  if (pathname === '/auth/calendar/event' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    const event = checkEvent(body?.event);
    if (!event) return authJson(request, env, { ok: false, error: 'invalid_event' }, 400);
    const token = await writeAccessToken(env, user.id, String(body?.account || ''));
    if (!token) return authJson(request, env, { ok: false, error: 'write_not_allowed' }, 403);
    const result = await createCalendarEvent(token, event);
    return authJson(request, env, result, result.ok ? 200 : 502);
  }
  if (pathname === '/auth/calendar/select' && request.method === 'POST' && (request.headers.get('Content-Type') || '').includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id) => typeof id === 'string' && id.length <= 300).slice(0, 30) : [];
    if (!ids.length || !body.account) return authJson(request, env, { ok: false, error: 'invalid_request' }, 400);
    await selectCalendars(env, user.id, String(body.account).slice(0, 200), ids, body.selected === true);
    return authJson(request, env, { ok: true });
  }
  return authJson(request, env, { ok: false, error: 'not_found' }, 404);
}

async function finishCalendarLink(request, env, payload, tokens) {
  const back = (result) => authRedirect(`${frontendBase(env)}/profile.html?agenda=${result}#connections`, {
    'Set-Cookie': clearCookie(OAUTH_COOKIE, request, env)
  });
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user || user.id !== payload.userId) return back('erreur');
  const granted = String(tokens?.scope || '').split(' ');
  const needed = payload.mail ? MAIL_SCOPE : payload.write ? CALENDAR_WRITE_SCOPE : payload.draft ? MAIL_DRAFT_SCOPE : CALENDAR_SCOPE;
  if (!tokens?.refresh_token || !granted.includes(needed)) return back('erreur');
  if (payload.write) {
    // Le compte choisi chez Google doit être celui dont la case a été cochée.
    const chosen = await calendarAccountOf(tokens.access_token).catch(() => '');
    if (chosen.toLowerCase() !== payload.write.toLowerCase()) return back('erreur');
    await saveWriteLink(env, user.id, payload.write, tokens.refresh_token);
    return back('ok');
  }
  if (payload.draft) {
    const mailbox = await mailAccountOf(tokens.access_token).catch(() => '');
    if (mailbox.toLowerCase() !== payload.draft.toLowerCase()) return back('erreur');
    await saveDraftLink(env, user.id, payload.draft, tokens.refresh_token);
    return back('ok');
  }
  if (payload.mail) {
    // Le compte choisi chez Google doit être celui dont la case a été cochée.
    const mailbox = await mailAccountOf(tokens.access_token).catch(() => '');
    if (mailbox.toLowerCase() !== payload.mail.toLowerCase()) return back('erreur');
    await saveMailLink(env, user.id, payload.mail, tokens.refresh_token);
    return back('ok');
  }
  const account = await calendarAccountOf(tokens.access_token).catch(() => '');
  if (!account || !await saveCalendarLink(env, user.id, account, tokens.refresh_token)) return back('erreur');
  return back('ok');
}

async function fetchProfile(meta, provider, accessToken) {
  const authHeaders = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/json',
    'User-Agent': 'digitalblueskye-auth'
  };
  const res = await fetch(meta.userInfoUrl, { headers: authHeaders });
  const info = await res.json().catch(() => ({}));

  if (provider === 'google') {
    return {
      provider,
      providerUserId: info.sub,
      email: String(info.email || '').toLowerCase(),
      displayName: info.name || '',
      avatarUrl: info.picture || ''
    };
  }
  if (provider === 'github') {
    let email = info.email;
    if (!email && meta.emailsUrl) {
      const emailsRes = await fetch(meta.emailsUrl, { headers: authHeaders });
      const emails = await emailsRes.json().catch(() => []);
      const primary = Array.isArray(emails) ? emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) : null;
      email = primary?.email || '';
    }
    return {
      provider,
      providerUserId: info.id,
      email: String(email || '').toLowerCase(),
      displayName: info.name || info.login || '',
      avatarUrl: info.avatar_url || ''
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// /auth/me, /auth/logout, /auth/profile.
// ---------------------------------------------------------------------------
async function handleMe(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: true, authenticated: false });
  return authJson(request, env, {
    ok: true,
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      provider: user.provider,
      preference: user.preference
    }
  });
}

async function handleLogout(request, env) {
  await revokeSession(env, request);
  return authJson(request, env, { ok: true }, 200, { 'Set-Cookie': clearCookie(SESSION_COOKIE, request, env) });
}

async function handleProfilePatch(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }

  const now = nowIso();
  if (typeof body.displayName === 'string') {
    await env.DB.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?')
      .bind(body.displayName.trim().slice(0, 120), now, user.id).run();
  }
  if (body?.preference && typeof body.preference === 'object') {
    await writeUserPreferences(env, user.id, sanitizeUserPreferences(body.preference, user.preference));
  }

  const fresh = await getSessionUser(env, request);
  return authJson(request, env, { ok: true, user: fresh && { id: fresh.id, email: fresh.email, displayName: fresh.displayName, avatarUrl: fresh.avatarUrl, provider: fresh.provider, preference: fresh.preference } });
}

async function handlePreferencesGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const preferences = await readUserPreferences(env, user.id);
  return authJson(request, env, { ok: true, preferences });
}

async function handlePreferencesPatch(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const patch = body?.preferences && typeof body.preferences === 'object' ? body.preferences : body;
  const next = sanitizeUserPreferences(patch, user.preference);
  const preferences = await writeUserPreferences(env, user.id, next);
  return authJson(request, env, { ok: true, preferences });
}

// ---------------------------------------------------------------------------
// Utilisation IA (GET /auth/usage) : quotas + derniere activite, lus depuis
// ai_rate_limits (fenetre horaire courante) et ai_usage_events (historique).
// ---------------------------------------------------------------------------
async function handleUsageGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  const limit = Number(env.AI_RATE_LIMIT_USER || 200);
  const windowStart = new Date(Math.floor(Date.now() / 3600000) * 3600000).toISOString();
  const rateRow = await env.DB.prepare('SELECT window_start, count FROM ai_rate_limits WHERE rate_key = ?').bind(`user:${user.id}`).first();
  const messagesThisHour = rateRow && rateRow.window_start === windowStart ? rateRow.count : 0;

  const lastEvent = await env.DB.prepare('SELECT created_at, model, status FROM ai_usage_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').bind(user.id).first();
  const last24h = await env.DB.prepare('SELECT COUNT(*) AS count FROM ai_usage_events WHERE user_id = ? AND created_at >= ?')
    .bind(user.id, new Date(Date.now() - 24 * 3600000).toISOString()).first();

  return authJson(request, env, {
    ok: true,
    usage: {
      limit,
      messagesThisHour,
      remaining: Math.max(0, limit - messagesThisHour),
      messagesLast24h: last24h?.count || 0,
      lastActivityAt: lastEvent?.created_at || null,
      lastModel: lastEvent?.model || null,
      lastStatus: lastEvent?.status || null
    }
  });
}

// ---------------------------------------------------------------------------
// Historique de connexion (GET /auth/sessions) + revocation (POST). Ne
// retourne jamais le token de session lui-meme (seul son hash est stocke),
// seulement des metadonnees suffisantes pour que l'utilisateur reconnaisse
// et puisse revoquer un appareil.
// ---------------------------------------------------------------------------
async function handleSessionsGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  const userRow = await env.DB.prepare('SELECT created_at, last_login_at FROM users WHERE id = ?').bind(user.id).first();
  const sessionsResult = await env.DB.prepare(
    'SELECT id, created_at, expires_at, revoked_at, user_agent FROM user_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20'
  ).bind(user.id).all();

  const sessions = (sessionsResult?.results || []).map((row) => ({
    id: row.id,
    current: row.id === user.sessionId,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    active: !row.revoked_at && Date.parse(row.expires_at) > Date.now(),
    userAgent: row.user_agent || ''
  }));

  return authJson(request, env, {
    ok: true,
    provider: user.provider,
    accountCreatedAt: userRow?.created_at || null,
    lastLoginAt: userRow?.last_login_at || null,
    sessions
  });
}

async function handleSessionRevoke(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const targetId = String(body.sessionId || '').trim();
  if (!targetId || targetId === user.sessionId) {
    return authJson(request, env, { ok: false, error: 'invalid_session' }, 400);
  }
  await env.DB.prepare('UPDATE user_sessions SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL')
    .bind(nowIso(), targetId, user.id).run();
  return authJson(request, env, { ok: true });
}

async function handleSessionsRevokeOthers(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  await env.DB.prepare('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL')
    .bind(nowIso(), user.id, user.sessionId).run();
  return authJson(request, env, { ok: true });
}

// ---------------------------------------------------------------------------
// Synchronisation des conversations du chatbot IA entre appareils
// (GET /ai/conversations, POST /ai/conversations/push). Meme garde d'auth que
// les routes de session ci-dessus. Strategie dernier-ecrit-gagne par
// conversation (comparaison sur updated_at), suffisante pour un usage
// personnel multi-appareils. Voir scripts/ai-assistant.js pour le client.
// ---------------------------------------------------------------------------
function conversationRowToJson(row) {
  let history = [];
  try { history = JSON.parse(row.history || '[]'); } catch (_) { history = []; }
  return {
    id: row.id,
    projectId: row.project_id || null,
    title: row.title || '',
    customTitle: Boolean(row.custom_title),
    summary: row.summary || '',
    createdAt: Date.parse(row.created_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
    history
  };
}

export async function handleConversationsGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  const result = await env.DB.prepare(
    'SELECT id, project_id, title, custom_title, summary, history, created_at, updated_at FROM ai_conversations WHERE user_id = ? AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 20'
  ).bind(user.id).all();

  const sessions = (result?.results || []).map(conversationRowToJson);
  return authJson(request, env, { ok: true, sessions });
}

export async function handleConversationsPush(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const sessions = Array.isArray(body.sessions) ? body.sessions.slice(0, 20) : [];
  const deletedIds = Array.isArray(body.deletedIds) ? body.deletedIds.filter((id) => typeof id === 'string').slice(0, 20) : [];
  const now = nowIso();

  for (const session of sessions) {
    const id = String(session?.id || '').trim();
    if (!id) continue;
    const updatedAtIso = Number.isFinite(Number(session?.updatedAt)) ? new Date(Number(session.updatedAt)).toISOString() : now;
    const createdAtIso = Number.isFinite(Number(session?.createdAt)) ? new Date(Number(session.createdAt)).toISOString() : now;
    await env.DB.prepare(
      `INSERT INTO ai_conversations (id, user_id, project_id, title, custom_title, summary, history, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(id) DO UPDATE SET
         project_id = excluded.project_id, title = excluded.title, custom_title = excluded.custom_title,
         summary = excluded.summary, history = excluded.history, updated_at = excluded.updated_at, deleted_at = NULL
       WHERE excluded.updated_at > ai_conversations.updated_at AND ai_conversations.user_id = ?`
    ).bind(
      id, user.id,
      session.projectId || null,
      String(session.title || '').slice(0, 120),
      session.customTitle ? 1 : 0,
      String(session.summary || '').slice(0, 4000),
      JSON.stringify(Array.isArray(session.history) ? session.history : []),
      createdAtIso, updatedAtIso, user.id
    ).run();
  }

  for (const id of deletedIds) {
    await env.DB.prepare('UPDATE ai_conversations SET deleted_at = ? WHERE id = ? AND user_id = ?')
      .bind(now, id, user.id).run();
  }

  return authJson(request, env, { ok: true });
}

// ---------------------------------------------------------------------------
// Synchronisation des projets IA (sources/RAG/memoire) et de leurs documents
// entre appareils. Meme garde/strategie que ai_conversations ci-dessus.
// ---------------------------------------------------------------------------
function projectRowToJson(row) {
  return {
    id: row.id,
    name: row.name || '',
    description: row.description || '',
    icon: row.icon || '',
    iconImage: row.icon_image || '',
    color: row.color || '#79e6ff',
    memory: row.memory || '',
    ragScope: row.rag_scope || 'project',
    ragProjectIds: (() => { try { return JSON.parse(row.rag_project_ids || '[]'); } catch (_) { return []; } })(),
    ragEnabled: Boolean(row.rag_enabled),
    ragMaxPassages: Number(row.rag_max_passages) || 5,
    ragUseGlobalLibrary: Boolean(row.rag_use_global_library),
    ragCitations: Boolean(row.rag_citations),
    tasks: (() => { try { return JSON.parse(row.tasks) || undefined; } catch (_) { return undefined; } })(),
    createdAt: Date.parse(row.created_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now()
  };
}

export async function handleProjectsGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  const result = await env.DB.prepare(
    `SELECT id, name, description, icon, icon_image, color, memory, rag_scope, rag_project_ids,
            rag_enabled, rag_max_passages, rag_use_global_library, rag_citations, tasks, created_at, updated_at
     FROM ai_projects WHERE user_id = ? AND deleted_at IS NULL ORDER BY updated_at DESC`
  ).bind(user.id).all();

  return authJson(request, env, { ok: true, projects: (result?.results || []).map(projectRowToJson) });
}

export async function handleProjectsPush(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const projects = Array.isArray(body.projects) ? body.projects.slice(0, 100) : [];
  const deletedIds = Array.isArray(body.deletedIds) ? body.deletedIds.filter((id) => typeof id === 'string').slice(0, 50) : [];
  const now = nowIso();

  for (const project of projects) {
    const id = String(project?.id || '').trim();
    if (!id) continue;
    const updatedAtIso = Number.isFinite(Number(project?.updatedAt)) ? new Date(Number(project.updatedAt)).toISOString() : now;
    const createdAtIso = Number.isFinite(Number(project?.createdAt)) ? new Date(Number(project.createdAt)).toISOString() : now;
    await env.DB.prepare(
      `INSERT INTO ai_projects (id, user_id, name, description, icon, icon_image, color, memory,
         rag_scope, rag_project_ids, rag_enabled, rag_max_passages, rag_use_global_library, rag_citations, tasks,
         created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name, description = excluded.description, icon = excluded.icon,
         icon_image = excluded.icon_image, color = excluded.color, memory = excluded.memory,
         rag_scope = excluded.rag_scope, rag_project_ids = excluded.rag_project_ids,
         rag_enabled = excluded.rag_enabled, rag_max_passages = excluded.rag_max_passages,
         rag_use_global_library = excluded.rag_use_global_library, rag_citations = excluded.rag_citations,
         tasks = COALESCE(excluded.tasks, ai_projects.tasks),
         updated_at = excluded.updated_at, deleted_at = NULL
       WHERE excluded.updated_at > ai_projects.updated_at AND ai_projects.user_id = ?`
    ).bind(
      id, user.id,
      String(project.name || '').slice(0, 80),
      String(project.description || '').slice(0, 5000),
      String(project.icon || '').slice(0, 16),
      String(project.iconImage || '').slice(0, 2000000),
      String(project.color || '#79e6ff').slice(0, 7),
      String(project.memory || '').slice(0, 10000),
      String(project.ragScope || 'project').slice(0, 20),
      JSON.stringify(Array.isArray(project.ragProjectIds) ? project.ragProjectIds.slice(0, 12) : []),
      project.ragEnabled === false ? 0 : 1,
      [3, 5, 8].includes(Number(project.ragMaxPassages)) ? Number(project.ragMaxPassages) : 5,
      project.ragUseGlobalLibrary ? 1 : 0,
      project.ragCitations === false ? 0 : 1,
      // Une page restée ouverte sur l'ancienne version n'envoie pas de tâches : on garde celles en base.
      Array.isArray(project.tasks) ? JSON.stringify(project.tasks.slice(0, 100)) : null,
      createdAtIso, updatedAtIso, user.id
    ).run();
  }

  for (const id of deletedIds) {
    await env.DB.prepare('UPDATE ai_projects SET deleted_at = ? WHERE id = ? AND user_id = ?')
      .bind(now, id, user.id).run();
  }

  return authJson(request, env, { ok: true });
}

// Meme plafond que maxStoredMediaDataUrlLength cote client (ai-assistant.js) :
// au-dela, le fichier original n'est pas synchronise et le telechargement
// depuis un autre appareil que celui d'import retombe sur le texte extrait.
const ORIGINAL_DATA_URL_MAX_LENGTH = 1500000;

function documentRowToJson(row) {
  let chunks = [];
  let projectIds = [];
  try { chunks = JSON.parse(row.chunks || '[]'); } catch (_) { chunks = []; }
  try { projectIds = JSON.parse(row.project_ids || '[]'); } catch (_) { projectIds = []; }
  const originalDataUrl = row.original_data_url || '';
  return {
    id: row.id,
    projectIds,
    projectId: projectIds[0] || null,
    name: row.name || '',
    type: row.type || '',
    kind: row.kind || 'document',
    mimeType: row.mime_type || '',
    size: Number(row.size) || 0,
    importedAt: Date.parse(row.imported_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
    textLength: Number(row.text_length) || 0,
    hasOriginalFile: Boolean(originalDataUrl),
    originalDataUrl,
    previewText: row.preview_text || '',
    chunks
  };
}

export async function handleDocumentsGet(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  const result = await env.DB.prepare(
    `SELECT id, project_ids, name, type, kind, mime_type, size, imported_at, updated_at,
            text_length, preview_text, chunks, original_data_url
     FROM ai_documents WHERE user_id = ? AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 200`
  ).bind(user.id).all();

  return authJson(request, env, { ok: true, documents: (result?.results || []).map(documentRowToJson) });
}

export async function handleDocumentsPush(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const documents = Array.isArray(body.documents) ? body.documents.slice(0, 200) : [];
  const deletedIds = Array.isArray(body.deletedIds) ? body.deletedIds.filter((id) => typeof id === 'string').slice(0, 200) : [];
  const now = nowIso();

  for (const doc of documents) {
    const id = String(doc?.id || '').trim();
    if (!id) continue;
    const updatedAtIso = Number.isFinite(Number(doc?.updatedAt)) ? new Date(Number(doc.updatedAt)).toISOString() : now;
    const importedAtIso = Number.isFinite(Number(doc?.importedAt)) ? new Date(Number(doc.importedAt)).toISOString() : now;
    // Chaine vide (pas NULL) quand absent : permet au COALESCE cote SQL de
    // distinguer "cet appareil n'a pas l'original" (ne pas ecraser une
    // version deja stockee par un autre appareil) de "l'original est fourni".
    const rawOriginal = String(doc.originalDataUrl || '');
    const originalDataUrl = rawOriginal.startsWith('data:') && rawOriginal.length <= ORIGINAL_DATA_URL_MAX_LENGTH
      ? rawOriginal
      : '';
    await env.DB.prepare(
      `INSERT INTO ai_documents (id, user_id, project_ids, name, type, kind, mime_type, size,
         imported_at, text_length, has_original_file, preview_text, chunks, original_data_url,
         created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(id) DO UPDATE SET
         project_ids = excluded.project_ids, name = excluded.name, type = excluded.type, kind = excluded.kind,
         mime_type = excluded.mime_type, size = excluded.size, text_length = excluded.text_length,
         preview_text = excluded.preview_text, chunks = excluded.chunks,
         original_data_url = CASE WHEN excluded.original_data_url != '' THEN excluded.original_data_url ELSE ai_documents.original_data_url END,
         updated_at = excluded.updated_at, deleted_at = NULL
       WHERE excluded.updated_at > ai_documents.updated_at AND ai_documents.user_id = ?`
    ).bind(
      id, user.id,
      JSON.stringify(Array.isArray(doc.projectIds) ? doc.projectIds.slice(0, 12) : []),
      String(doc.name || 'document').slice(0, 160),
      String(doc.type || 'Document').slice(0, 48),
      String(doc.kind || 'document').slice(0, 32),
      String(doc.mimeType || '').slice(0, 96),
      Number(doc.size) || 0,
      importedAtIso,
      Number(doc.textLength) || 0,
      String(doc.previewText || '').slice(0, 360),
      JSON.stringify(Array.isArray(doc.chunks) ? doc.chunks.slice(0, 140) : []),
      originalDataUrl,
      importedAtIso, updatedAtIso, user.id
    ).run();
  }

  for (const id of deletedIds) {
    await env.DB.prepare('UPDATE ai_documents SET deleted_at = ? WHERE id = ? AND user_id = ?')
      .bind(now, id, user.id).run();
  }

  return authJson(request, env, { ok: true });
}

// ---------------------------------------------------------------------------
// Connexion par email (magic link) : POST /auth/email/request cree un token
// a usage unique et envoie le lien par email (Cloudflare Email Sending) ;
// GET /auth/email/verify le consomme et cree une session, comme un callback
// OAuth classique.
// ---------------------------------------------------------------------------
async function sendMagicLinkEmail(env, email, verifyUrl) {
  // Le binding EMAIL (send_email) doit etre configure sur le Worker et le
  // domaine d'envoi onboarde via `wrangler email sending enable`. Tant que ce
  // n'est pas fait, on echoue silencieusement (fail-open) : la demande ne
  // doit jamais planter, seulement l'email ne partira pas.
  if (!env.EMAIL) return false;
  const fromAddress = String(env.EMAIL_FROM_ADDRESS || '').trim() || 'connexion@digitalblueskye.com';
  try {
    await env.EMAIL.send({
      to: email,
      from: { email: fromAddress, name: 'Digital Blue Skye AI' },
      subject: 'Ton lien de connexion Digital Blue Skye AI',
      html: `<p>Clique sur ce lien pour te connecter à Digital Blue Skye AI (valable 20 minutes) :</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet email.</p>`,
      text: `Clique sur ce lien pour te connecter à Digital Blue Skye AI (valable 20 minutes) : ${verifyUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez simplement cet email.`
    });
    return true;
  } catch (error) {
    return false;
  }
}

async function handleEmailLoginRequest(request, env) {
  await ensureSchema(env);
  if (!isSet(env.AUTH_SESSION_SECRET) || !env.DB) {
    return authJson(request, env, { ok: false, error: 'auth_not_configured' }, 503);
  }

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return authJson(request, env, { ok: false, error: 'invalid_email' }, 400);
  }

  // Reponse volontairement identique (ok:true) dans tous les cas plausibles
  // ci-dessous, pour ne jamais reveler si une adresse est deja inscrite ou
  // si elle est rate-limitee.
  const rate = await checkRateLimit(env, `email-login:${email}`, Number(env.EMAIL_LOGIN_RATE_LIMIT || 5));
  if (!rate.allowed) return authJson(request, env, { ok: true });

  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  await env.DB
    .prepare('INSERT INTO email_login_tokens (id, email, token_hash, created_at, expires_at, used_at) VALUES (?, ?, ?, ?, ?, NULL)')
    .bind(`elt_${randomToken(10)}`, email, tokenHash, new Date(now).toISOString(), new Date(now + EMAIL_TOKEN_TTL_MS).toISOString())
    .run();

  const verifyUrl = `${authBase(env, request)}/auth/email/verify?token=${token}`;
  await sendMagicLinkEmail(env, email, verifyUrl);

  return authJson(request, env, { ok: true });
}

async function handleEmailLoginVerify(request, env, url) {
  const fail = (reason) => authRedirect(`${frontendBase(env)}/chat.html?auth=error&reason=${encodeURIComponent(reason)}`);
  await ensureSchema(env);
  if (!env.DB) return fail('not_configured');

  const token = url.searchParams.get('token');
  if (!token) return fail('missing_token');

  const tokenHash = await sha256Hex(token);
  const row = await env.DB
    .prepare('SELECT id, email, expires_at, used_at FROM email_login_tokens WHERE token_hash = ?')
    .bind(tokenHash)
    .first();
  if (!row) return fail('invalid_token');
  if (row.used_at) return fail('token_used');
  if (Date.parse(row.expires_at) <= Date.now()) return fail('token_expired');

  await env.DB.prepare('UPDATE email_login_tokens SET used_at = ? WHERE id = ?').bind(nowIso(), row.id).run();

  const userId = await upsertUserAndIdentity(env, {
    provider: 'email',
    providerUserId: row.email,
    email: row.email,
    displayName: '',
    avatarUrl: ''
  });
  const { token: sessionToken } = await createSession(env, request, userId);

  const headers = new Headers();
  headers.append('Set-Cookie', buildCookie(SESSION_COOKIE, sessionToken, request, env, Math.floor(SESSION_TTL_MS / 1000)));
  headers.set('Location', `${frontendBase(env)}/chat.html?auth=success`);
  return new Response(null, { status: 302, headers });
}

// ---------------------------------------------------------------------------
// Rate limiting fixe par fenetre horaire (D1). Best-effort : toute erreur D1
// laisse passer la requete (fail-open) pour ne pas bloquer le service.
// ---------------------------------------------------------------------------
async function checkRateLimit(env, key, limit) {
  if (!env.DB || limit <= 0) return { allowed: true };
  const windowStart = new Date(Math.floor(Date.now() / 3600000) * 3600000).toISOString();
  try {
    const row = await env.DB.prepare('SELECT window_start, count FROM ai_rate_limits WHERE rate_key = ?').bind(key).first();
    if (!row || row.window_start !== windowStart) {
      await env.DB.prepare('INSERT INTO ai_rate_limits (rate_key, window_start, count, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(rate_key) DO UPDATE SET window_start = excluded.window_start, count = 1, updated_at = excluded.updated_at')
        .bind(key, windowStart, nowIso()).run();
      return { allowed: true };
    }
    if (row.count >= limit) return { allowed: false };
    await env.DB.prepare('UPDATE ai_rate_limits SET count = count + 1, updated_at = ? WHERE rate_key = ?')
      .bind(nowIso(), key).run();
    return { allowed: true };
  } catch (error) {
    return { allowed: true };
  }
}

const SECRET_FAILURES_PER_HOUR = 20;

// Jeton partage (admin, export) : seuls les jetons faux sont comptes, par
// adresse. Au-dela de la limite, l'adresse attend l'heure suivante, meme avec
// le bon jeton, sinon les essais continueraient a renseigner l'attaquant.
export async function checkSecretToken(env, request, provided, expected) {
  if (!provided) return 'denied';
  const key = `secret-fail:${request.headers.get('CF-Connecting-IP') || 'unknown'}`;
  const windowStart = new Date(Math.floor(Date.now() / 3600000) * 3600000).toISOString();
  try {
    await ensureSchema(env);
    const row = await env.DB.prepare('SELECT window_start, count FROM ai_rate_limits WHERE rate_key = ?').bind(key).first();
    if (row?.window_start === windowStart && row.count >= SECRET_FAILURES_PER_HOUR) return 'locked';
  } catch (error) { /* sans base, le jeton reste exige */ }
  if (expected && provided === expected) return 'ok';
  await checkRateLimit(env, key, SECRET_FAILURES_PER_HOUR);
  return 'denied';
}

async function logUsage(env, fields) {
  if (!env.DB) return;
  const id = `aue_${randomToken(10)}`;
  try {
    await env.DB.prepare('INSERT INTO ai_usage_events (id, user_id, session_id, ip_hash, model, prompt_chars, response_chars, created_at, status, error_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, fields.userId || null, fields.sessionId || null, fields.ipHash || null, fields.model || null, fields.promptChars || 0, fields.responseChars || 0, nowIso(), fields.status || 'ok', fields.errorCode || null)
      .run();
  } catch (error) { /* best-effort */ }
  return id;
}

// Le modèle cité dans une réponse, `fournisseur/nom`.
export const findModel = (text) => [...String(text || '').matchAll(/"(?:resolved_model|model)"\s*:\s*"([\w.-]+\/[\w.:-]+)"/g)].at(-1)?.[1] || '';

// Un flux n'est pas mis en tampon : le modèle y est relevé au passage, puis inscrit à la fin.
// Le coût d'une mission est dans le `usage` de son résultat ; les étapes ont aussi un `costUsd`.
export const findCost = (text) => {
  const found = [...String(text || '').matchAll(/"usage"\s*:\s*\{[^{}]*"costUsd"\s*:\s*([\d.e+-]+)/g)].at(-1);
  return found ? Number(found[1]) : NaN;
};

export function watchModel(body, save, spend) {
  const decoder = new TextDecoder();
  let tail = '';
  let model = '';
  let cost = NaN;
  return body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      controller.enqueue(chunk);
      tail = (tail + decoder.decode(chunk, { stream: true })).slice(-4000);
      model = findModel(tail) || model;
      const seen = findCost(tail);
      if (Number.isFinite(seen)) cost = seen;
    },
    async flush() {
      if (model) await save(model);
      // Sans résultat final, l'estimation réservée reste comptée.
      if (spend) await spend(cost);
    }
  }));
}

const saveModel = (env, id) => async (model) => {
  try {
    await env.DB.prepare('UPDATE ai_usage_events SET model = ? WHERE id = ?').bind(model, id).run();
  } catch (error) { /* best-effort */ }
};

// ---------------------------------------------------------------------------
// Proxy IA protege : POST /ai/chat. Verifie la session, applique le rate limit,
// journalise, puis relaie vers AI_WORKER via service binding. Le userId est
// injecte cote serveur ; payload.user recu du front est ignore.
// ---------------------------------------------------------------------------
// Signaler un export ne coûte aucun appel au modèle : il a son propre compteur
// et n'entame pas le quota de messages.
export function aiQuota(payload, userId, env) {
  return payload?.mode === 'event' && payload.event_type === 'chat_exported'
    ? { key: `export:${userId}`, limit: 100 }
    : { key: `user:${userId}`, limit: Number(env.AI_RATE_LIMIT_USER || 200) };
}

export async function handleAiChat(request, env) {
  if (request.method !== 'POST') {
    return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);
  }
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  const ipHash = await hashIp(request);

  if (!user) {
    // Rate limit des tentatives anonymes pour limiter l'abus avant login.
    const anon = await checkRateLimit(env, `ip:${ipHash || 'unknown'}`, Number(env.AI_RATE_LIMIT_IP || 10));
    if (!anon.allowed) {
      return authJson(request, env, { ok: false, error: 'RATE_LIMITED', message: 'Limite temporaire atteinte. Réessaie plus tard.' }, 429);
    }
    return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED', message: 'Connexion requise pour utiliser l’assistant IA.' }, 401);
  }

  let payload = {};
  try { payload = await request.json(); } catch (_) { payload = {}; }
  // Une mission passe par /ai/agent, qui la compte comme telle.
  if (payload?.mode === 'agent') return authJson(request, env, { ok: false, error: 'invalid_mode' }, 400);
  const quota = aiQuota(payload, user.id, env);
  const userLimit = await checkRateLimit(env, quota.key, quota.limit);
  if (!userLimit.allowed) {
    return authJson(request, env, { ok: false, error: 'RATE_LIMITED', message: 'Limite temporaire atteinte. Réessaie plus tard.' }, 429);
  }
  if (payload?.mode !== 'event') {
    const spend = await reserveSpend(env, { userId: user.id, kind: 'chat' });
    if (!spend.ok) return authJson(request, env, { ok: false, error: 'RATE_LIMITED', reason: spend.error, message: spendMessage(spend.error) }, 429);
  }

  if (!env.AI_WORKER) {
    return authJson(request, env, { ok: false, error: 'ai_unavailable', message: 'Service IA indisponible.' }, 502);
  }

  // On ne fait jamais confiance au user envoye par le front : on le remplace
  // par l'identite verifiee cote serveur.
  payload.user = { userId: user.id, email: user.email, verified: true };
  // Lus en base pour ce compte : le navigateur ne peut pas en glisser.
  payload.userMemories = await loadUserMemories(env, user.id, payload.projectId);
  payload.userBio = await loadUserBio(env, user.id);
  payload.companionNotes = await loadCompanionNotes(env, user.id, payload.preferences?.companion);

  const promptChars = JSON.stringify(payload.messages || payload.message || '').length;

  let aiResponse;
  try {
    aiResponse = await env.AI_WORKER.fetch(new Request('https://ai-worker/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }));
  } catch (error) {
    await logUsage(env, { userId: user.id, sessionId: user.sessionId, ipHash, status: 'error', errorCode: 'ai_fetch_failed', promptChars });
    return authJson(request, env, { ok: false, error: 'ai_fetch_failed', message: 'Service IA indisponible.' }, 502);
  }

  // Reponse streamee (SSE) : relayer le corps SANS le mettre en tampon —
  // un await text() ici annulerait tout le benefice du streaming. La
  // longueur de reponse n'est pas connue a ce stade : loggee a 0 avec un
  // statut dedie 'ok_stream' pour rester distinguable dans ai_usage.
  const upstreamContentType = aiResponse.headers.get('Content-Type') || '';
  if (aiResponse.ok && upstreamContentType.includes('text/event-stream') && aiResponse.body) {
    const usageId = await logUsage(env, {
      userId: user.id,
      sessionId: user.sessionId,
      ipHash,
      model: null,
      promptChars,
      responseChars: 0,
      status: 'ok_stream',
      errorCode: null
    });
    return new Response(watchModel(aiResponse.body, saveModel(env, usageId)), {
      status: aiResponse.status,
      headers: {
        ...authCorsHeaders(request, env),
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no'
      }
    });
  }

  const text = await aiResponse.text();
  await logUsage(env, {
    userId: user.id,
    sessionId: user.sessionId,
    ipHash,
    model: (() => { try { return JSON.parse(text)?.resolved_model || JSON.parse(text)?.model || null; } catch (_) { return null; } })(),
    promptChars,
    responseChars: text.length,
    status: aiResponse.ok ? 'ok' : 'error',
    errorCode: aiResponse.ok ? null : `http_${aiResponse.status}`
  });

  return new Response(text, {
    status: aiResponse.status,
    headers: { ...authCorsHeaders(request, env), 'Content-Type': aiResponse.headers.get('Content-Type') || 'application/json; charset=utf-8' }
  });
}

// ---------------------------------------------------------------------------
// Agent chef de projet : POST /ai/agent, ouvert a tout compte connecte, sur ses
// seuls documents. Les actions sur les sites restent reservees aux comptes
// reconnus avec le jeton ADMIN_TOKEN.
// ---------------------------------------------------------------------------
// Terminal dans le cloud : réservé au compte propriétaire, et seulement si son Worker est relié.
export async function handleAiTerminal(request, env) {
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);
  // Le type JSON impose un contrôle d’origine au navigateur : un autre site ne peut rien lancer.
  if (!String(request.headers.get('Content-Type') || '').startsWith('application/json')) {
    return authJson(request, env, { ok: false, error: 'INVALID' }, 415);
  }
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  if (!env.TERMINAL || !(await isAgentOwner(env, user.id))) return authJson(request, env, { ok: false, error: 'UNAVAILABLE' }, 403);
  let payload = {};
  try { payload = await request.json(); } catch (_) { payload = {}; }
  const limit = await checkRateLimit(env, `terminal:${user.id}`, 300);
  if (!limit.allowed) return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
  const reply = await env.TERMINAL.fetch('https://terminal/', {
    method: 'POST',
    body: JSON.stringify({ owner: user.id, action: payload?.action, command: payload?.command, tab: payload?.tab, online: payload?.online === true })
  });
  return authJson(request, env, await reply.json(), reply.status);
}

export async function handleAiAgent(request, env) {
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);

  let owner = await isAgentOwner(env, user.id);
  const header = request.headers.get('Authorization') || '';
  const provided = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!owner && provided) {
    const access = await checkSecretToken(env, request, provided, env.ADMIN_TOKEN);
    if (access === 'locked') return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
    if (access === 'ok') {
      await env.DB.prepare('INSERT OR IGNORE INTO agent_owners (user_id, created_at) VALUES (?, ?)').bind(user.id, nowIso()).run();
      owner = true;
    }
  }

  let payload = {};
  try { payload = await request.json(); } catch (_) { payload = {}; }
  // Simple reconnaissance du compte, sans mission.
  if (payload?.enroll === true) return authJson(request, env, { ok: true, agent: owner });

  // Le tri d'une demande a sa propre limite : il accompagne presque chaque message.
  const userLimit = payload?.route === true
    ? await checkRateLimit(env, `agent-route:${user.id}`, Number(env.AI_RATE_LIMIT_AGENT_ROUTE || 400))
    // Une mission compte comme un message : un seul quota, celui affiché dans « Utilisation ».
    : await checkRateLimit(env, `user:${user.id}`, Number(env.AI_RATE_LIMIT_USER || 200));
  if (!userLimit.allowed) return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
  if (!env.AI_WORKER) return authJson(request, env, { ok: false, error: 'ai_unavailable' }, 502);
  // Le tri et l'exécution d'un accord ne sont pas des missions.
  const spend = payload?.route === true || payload?.approval ? null : await reserveSpend(env, { userId: user.id, kind: 'mission', owner });
  if (spend && !spend.ok) return authJson(request, env, { ok: false, error: 'RATE_LIMITED', reason: spend.error, message: spendMessage(spend.error) }, 429);
  const body = JSON.stringify({
    mode: 'agent',
    objective: payload?.objective,
    projectId: payload?.projectId,
    projectMemory: payload?.projectMemory,
    attachedText: payload?.attachedText,
    images: Array.isArray(payload?.images) ? payload.images.slice(0, 4) : undefined,
    history: payload?.history,
    route: payload?.route === true,
    hasFile: payload?.hasFile === true,
    // Préférences du profil : le worker IA n'en retient que les valeurs connues.
    preferences: payload?.preferences && typeof payload.preferences === 'object' ? payload.preferences : undefined,
    language: payload?.language === 'en' ? 'en' : 'fr',
    // Réglages de recherche du projet ; une valeur inconnue est ignorée par l'agent.
    documents: payload?.documents && typeof payload.documents === 'object' ? payload.documents : undefined,
    conversationSummary: typeof payload?.conversationSummary === 'string' ? payload.conversationSummary.slice(0, 1800) : undefined,
    previous: Array.isArray(payload?.previous) ? payload.previous.slice(0, 12).map(String) : undefined,
    searchWeb: payload?.searchWeb === true,
    clarification: payload?.clarification,
    approval: typeof payload?.approval === 'string' ? payload.approval : undefined,
    stream: payload?.stream === true,
    user: { userId: user.id, email: user.email, verified: true },
    // Pose par le serveur seul ; le tri d'une demande n'a pas besoin de l'agenda.
    calendarTokens: payload?.route === true ? undefined : await calendarAccessTokens(env, user.id),
    mailTokens: payload?.route === true ? undefined : await mailAccessTokens(env, user.id),
    userMemories: payload?.route === true ? [] : await loadUserMemories(env, user.id, payload?.projectId),
    userBio: payload?.route === true ? '' : await loadUserBio(env, user.id),
    companionNotes: payload?.route === true ? '' : await loadCompanionNotes(env, user.id, payload?.preferences?.companion)
  });

  let aiResponse;
  try {
    aiResponse = await env.AI_WORKER.fetch(new Request('https://ai-worker/', {
      method: 'POST',
      // Le jeton n'accompagne que les comptes reconnus : il ouvre les actions.
      headers: { 'Content-Type': 'application/json', ...(owner ? { Authorization: `Bearer ${env.ADMIN_TOKEN}` } : {}) },
      body
    }));
  } catch (error) {
    return authJson(request, env, { ok: false, error: 'ai_fetch_failed' }, 502);
  }
  // Le flux d'etapes est relaye sans tampon ; fermer la connexion arrete l'agent.
  // Le tri d'une demande n'est pas un message : seules les missions sont journalisées.
  const usageId = payload?.route === true || payload?.approval ? '' : await logUsage(env, {
    userId: user.id, sessionId: user.sessionId, promptChars: String(payload?.objective || '').length,
    status: aiResponse.ok ? 'ok' : 'error', errorCode: aiResponse.ok ? null : `http_${aiResponse.status}`
  });
  if ((aiResponse.headers.get('Content-Type') || '').includes('text/event-stream')) {
    return new Response(usageId ? watchModel(aiResponse.body, saveModel(env, usageId), spend?.settle) : aiResponse.body, {
      status: aiResponse.status,
      headers: { ...authCorsHeaders(request, env, 'text/event-stream; charset=utf-8'), 'Cache-Control': 'no-cache' }
    });
  }
  const answered = await aiResponse.text();
  if (usageId && findModel(answered)) await saveModel(env, usageId)(findModel(answered));
  await spend?.settle(findCost(answered));
  return new Response(answered, {
    status: aiResponse.status,
    headers: authCorsHeaders(request, env)
  });
}

// ---------------------------------------------------------------------------
// Missions planifiees : /ai/schedules, et le declencheur horaire du Worker.
// ---------------------------------------------------------------------------
// Une mission suit le compagnon actif du compte.
async function companionContext(env, userId) {
  const companion = (await readUserPreferences(env, userId).catch(() => null))?.companion || 'skye';
  return { companion, companionNotes: await loadCompanionNotes(env, userId, companion) };
}

async function scheduleContext(env, userId, projectId) {
  const project = projectId
    ? await env.DB.prepare('SELECT memory FROM ai_projects WHERE id = ? AND user_id = ? AND deleted_at IS NULL').bind(projectId, userId).first()
    : null;
  return {
    owner: await isAgentOwner(env, userId),
    projectMemory: String(project?.memory || ''),
    calendarTokens: await calendarAccessTokens(env, userId),
    mailTokens: await mailAccessTokens(env, userId),
    userMemories: await loadUserMemories(env, userId, projectId),
    userBio: await loadUserBio(env, userId),
    ...await companionContext(env, userId)
  };
}

export async function handleSchedules(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  let body = {};
  if (request.method === 'POST') { try { body = await request.json(); } catch (_) { body = {}; } }
  const action = new URL(request.url).pathname.split('/')[3] || '';
  // « Lancer maintenant » coûte une mission : même limite horaire qu'un message.
  if (action === 'run' && !(await checkRateLimit(env, `user:${user.id}`, Number(env.AI_RATE_LIMIT_USER || 200))).allowed) {
    return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
  }
  const answer = await handleScheduleRequest(env, {
    userId: user.id, method: request.method, action, body,
    context: (userId, projectId) => scheduleContext(env, userId, projectId)
  });
  return authJson(request, env, answer.body, answer.status);
}

export async function runScheduledMissions(env) {
  if (!env.DB || !env.AI_WORKER) return 0;
  await ensureSchema(env);
  return runDueSchedules(env, { context: (userId, projectId) => scheduleContext(env, userId, projectId) });
}

// ---------------------------------------------------------------------------
// Memoire persistante : GET /ai/memories, POST /ai/memories (ajout ou
// modification), POST /ai/memories/delete (suppression reelle de la ligne).
// ---------------------------------------------------------------------------
async function loadUserMemories(env, userId, projectId) {
  try {
    const result = await env.DB.prepare(
      `SELECT content FROM ai_memories WHERE user_id = ? AND (project_id IS NULL OR project_id = ?)
       ORDER BY updated_at DESC LIMIT ${MAX_PROMPT_MEMORIES}`
    ).bind(userId, String(projectId || '')).all();
    return (result?.results || []).map((row) => row.content);
  } catch (_) {
    return [];
  }
}

async function loadUserBio(env, userId) {
  try {
    const row = await env.DB.prepare('SELECT content FROM ai_bios WHERE user_id = ?').bind(userId).first();
    return String(row?.content || '');
  } catch (_) {
    return '';
  }
}

async function loadCompanionNotes(env, userId, companion) {
  try {
    const row = await env.DB.prepare('SELECT notes FROM ai_companions WHERE user_id = ? AND companion = ?')
      .bind(userId, String(companion || 'skye')).first();
    return String(row?.notes || '');
  } catch (_) {
    return '';
  }
}

// Date chaque consigne ajoutée, et oublie celles qui sont retirées.
async function logCompanionLines(env, userId, companion, before, after) {
  const lines = (text) => [...new Set(String(text || '').split('\n').map((line) => line.trim()).filter(Boolean))];
  const old = lines(before);
  const next = lines(after);
  for (const line of next.filter((item) => !old.includes(item)).slice(0, 20)) {
    await env.DB.prepare('INSERT OR IGNORE INTO ai_companion_log (user_id, companion, line, created_at) VALUES (?, ?, ?, ?)').bind(userId, companion, line, nowIso()).run();
  }
  for (const line of old.filter((item) => !next.includes(item))) {
    await env.DB.prepare('DELETE FROM ai_companion_log WHERE user_id = ? AND companion = ? AND line = ?').bind(userId, companion, line).run();
  }
}

// GET / POST /ai/companions : les consignes personnelles de chaque compagnon.
export async function handleCompanions(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  if (request.method === 'GET') {
    const rows = (await env.DB.prepare('SELECT companion, notes FROM ai_companions WHERE user_id = ?').bind(user.id).all())?.results || [];
    const log = (await env.DB.prepare('SELECT companion, line, created_at FROM ai_companion_log WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(user.id).all())?.results || [];
    return authJson(request, env, { ok: true, notes: Object.fromEntries(rows.map((row) => [row.companion, row.notes])), log: log.map((row) => ({ companion: row.companion, line: row.line, createdAt: row.created_at })) });
  }
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const companion = String(body?.companion || '');
  if (!USER_PREFERENCE_OPTIONS.companion.includes(companion)) return authJson(request, env, { ok: false, error: 'unknown_companion' }, 400);
  const notes = cleanCompanionNotes(body?.notes);
  if (looksSecret(notes)) return authJson(request, env, { ok: false, error: 'secret_refused' }, 400);
  await logCompanionLines(env, user.id, companion, await loadCompanionNotes(env, user.id, companion), notes);
  if (notes) {
    await env.DB.prepare('INSERT INTO ai_companions (user_id, companion, notes, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, companion) DO UPDATE SET notes = excluded.notes, updated_at = excluded.updated_at')
      .bind(user.id, companion, notes, nowIso()).run();
  } else {
    await env.DB.prepare('DELETE FROM ai_companions WHERE user_id = ? AND companion = ?').bind(user.id, companion).run();
  }
  return authJson(request, env, { ok: true, notes });
}

// GET / POST /ai/memories/bio : la bio de la personne, écrite ou validée par elle.
export async function handleBio(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const row = await env.DB.prepare('SELECT content, auto FROM ai_bios WHERE user_id = ?').bind(user.id).first();
  if (request.method === 'GET') return authJson(request, env, { ok: true, bio: row?.content || '', auto: row ? row.auto === 1 : true });
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const bio = cleanBio(body?.bio);
  if (looksSecret(bio)) return authJson(request, env, { ok: false, error: 'secret_refused' }, 400);
  // Une mise à jour automatique ne remplace jamais une bio écrite à la main.
  const automatic = body?.auto === true;
  if (automatic && row && row.auto !== 1) return authJson(request, env, { ok: true, bio: row.content, auto: false });
  if (bio) {
    await env.DB.prepare('INSERT INTO ai_bios (user_id, content, auto, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET content = excluded.content, auto = excluded.auto, updated_at = excluded.updated_at')
      .bind(user.id, bio, automatic ? 1 : 0, nowIso()).run();
  } else if (!automatic) {
    await env.DB.prepare('DELETE FROM ai_bios WHERE user_id = ?').bind(user.id).run();
  }
  return authJson(request, env, { ok: true, bio });
}

export async function handleMemories(request, env) {
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const remove = new URL(request.url).pathname.endsWith('/delete');

  if (request.method === 'GET' && !remove) {
    const result = await env.DB.prepare(
      'SELECT id, project_id, content, created_at, updated_at FROM ai_memories WHERE user_id = ? ORDER BY updated_at DESC'
    ).bind(user.id).all();
    const memories = (result?.results || []).map((row) => ({
      id: row.id, projectId: row.project_id || null, content: row.content, createdAt: row.created_at, updatedAt: row.updated_at
    }));
    return authJson(request, env, { ok: true, memories });
  }
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const id = String(body?.id || '').trim();

  if (remove) {
    await env.DB.prepare('DELETE FROM ai_memories WHERE id = ? AND user_id = ?').bind(id, user.id).run();
    return authJson(request, env, { ok: true });
  }

  const content = cleanMemoryContent(body?.content);
  if (!content) return authJson(request, env, { ok: false, error: 'content_required' }, 400);
  if (looksSecret(content)) return authJson(request, env, { ok: false, error: 'secret_refused' }, 400);
  const projectId = String(body?.projectId || '').trim().slice(0, 100) || null;
  const now = nowIso();

  if (id) {
    await env.DB.prepare('UPDATE ai_memories SET content = ?, project_id = ?, updated_at = ? WHERE id = ? AND user_id = ?')
      .bind(content, projectId, now, id, user.id).run();
    return authJson(request, env, { ok: true, id });
  }
  const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM ai_memories WHERE user_id = ?').bind(user.id).first();
  if (Number(count?.total || 0) >= MAX_MEMORIES_PER_USER) return authJson(request, env, { ok: false, error: 'memory_full' }, 400);
  const newId = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO ai_memories (id, user_id, project_id, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(newId, user.id, projectId, content, now, now).run();
  return authJson(request, env, { ok: true, id: newId });
}

// POST /ai/companions/suggest : une consigne tirée d'un 👍 ou d'un 👎. Rien n'est enregistré ici.
export async function handleCompanionSuggestion(request, env) {
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const limit = await checkRateLimit(env, `companion:${user.id}`, Number(env.AI_RATE_LIMIT_MEMORY || 200));
  if (!limit.allowed) return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
  if (!env.AI_WORKER) return authJson(request, env, { ok: false, error: 'ai_unavailable' }, 502);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  const companion = USER_PREFERENCE_OPTIONS.companion.includes(body?.companion) ? body.companion : 'skye';
  let data = null;
  try {
    const response = await env.AI_WORKER.fetch(new Request('https://ai-worker/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'companion', rating: body?.rating, reason: body?.reason, answer: body?.answer,
        notes: await loadCompanionNotes(env, user.id, companion),
        user: { userId: user.id, email: user.email, verified: true }
      })
    }));
    data = await response.json();
  } catch (_) {
    data = null;
  }
  if (!data?.ok) return authJson(request, env, { ok: false, error: data?.error || 'suggestion_failed' }, 502);
  return authJson(request, env, { ok: true, companion, suggestion: data.suggestion || '' });
}

// POST /ai/memories/propose : demande au worker IA des souvenirs a valider.
export async function handleMemoryProposal(request, env) {
  if (request.method !== 'POST') return authJson(request, env, { ok: false, error: 'method_not_allowed' }, 405);
  await ensureSchema(env);
  const user = await getSessionUser(env, request);
  if (!user) return authJson(request, env, { ok: false, error: 'AUTH_REQUIRED' }, 401);
  const limit = await checkRateLimit(env, `memory:${user.id}`, Number(env.AI_RATE_LIMIT_MEMORY || 200));
  if (!limit.allowed) return authJson(request, env, { ok: false, error: 'RATE_LIMITED' }, 429);
  if (!env.AI_WORKER) return authJson(request, env, { ok: false, error: 'ai_unavailable' }, 502);

  let body = {};
  try { body = await request.json(); } catch (_) { body = {}; }
  // bio : rédiger à partir des souvenirs valables partout et de ceux des projets.
  const drafting = body?.bio === true;
  const rows = (await env.DB.prepare(drafting
    ? `SELECT id, project_id, content FROM ai_memories WHERE user_id = ? ORDER BY updated_at DESC LIMIT ${MAX_PROMPT_MEMORIES}`
    : `SELECT id, project_id, content FROM ai_memories WHERE user_id = ? AND (project_id IS NULL OR project_id = ?)
       ORDER BY updated_at DESC LIMIT ${MAX_PROMPT_MEMORIES}`
  ).bind(...(drafting ? [user.id] : [user.id, String(body?.projectId || '')])).all())?.results || [];
  const sent = sentMemories(rows);
  const companion = USER_PREFERENCE_OPTIONS.companion.includes(body?.companion) ? body.companion : 'skye';

  let data;
  try {
    const response = await env.AI_WORKER.fetch(new Request('https://ai-worker/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'memory',
        message: body?.message,
        batch: body?.batch === true,
        bio: drafting,
        existing: sent.map((row) => row.content),
        notes: drafting ? '' : await loadCompanionNotes(env, user.id, companion),
        user: { userId: user.id, email: user.email, verified: true }
      })
    }));
    data = await response.json();
  } catch (_) {
    data = null;
  }
  if (!data?.ok) return authJson(request, env, { ok: false, error: 'proposal_failed' }, 502);
  if (drafting) return authJson(request, env, { ok: true, bio: data.bio || '' });
  const proposals = (data.proposals || []).map((proposal) => {
    const old = sent[proposal.replaces];
    return {
      content: proposal.content,
      replaces: old ? { id: old.id, content: old.content, ...(old.project_id ? { projectId: old.project_id } : {}) } : null,
      ...(proposal.general ? { general: true } : {})
    };
  });
  const forget = (data.forget || []).map((index) => sent[index]).filter(Boolean).map((row) => ({ id: row.id, content: row.content }));
  return authJson(request, env, { ok: true, proposals, forget, instruction: data.instruction || '', companion });
}

// ---------------------------------------------------------------------------
// Routeur principal. Retourne une Response ou null si le chemin n'est pas gere.
// ---------------------------------------------------------------------------
export async function handleAuthRoutes(request, env, url) {
  const { pathname } = url;
  if (!pathname.startsWith('/auth/')) return null;

  if (pathname === '/auth/calendar' || pathname.startsWith('/auth/calendar/')) return handleCalendar(request, env, pathname);

  if (pathname === '/auth/providers') {
    return authJson(request, env, {
      ok: true,
      providers: {
        google: providerConfigured(env, 'google'),
        github: providerConfigured(env, 'github'),
        email: Boolean(env.EMAIL) && isSet(env.EMAIL_FROM_ADDRESS)
      }
    });
  }

  const loginMatch = pathname.match(/^\/auth\/login\/([a-z]+)$/);
  if (loginMatch && request.method === 'GET') return handleLogin(request, env, loginMatch[1]);

  const cbMatch = pathname.match(/^\/auth\/callback\/([a-z]+)$/);
  if (cbMatch && request.method === 'GET') return handleCallback(request, env, cbMatch[1], url);

  if (pathname === '/auth/email/request' && request.method === 'POST') return handleEmailLoginRequest(request, env);
  if (pathname === '/auth/email/verify' && request.method === 'GET') return handleEmailLoginVerify(request, env, url);

  if (pathname === '/auth/me' && request.method === 'GET') return handleMe(request, env);
  if (pathname === '/auth/logout' && request.method === 'POST') return handleLogout(request, env);
  if (pathname === '/auth/preferences' && request.method === 'GET') return handlePreferencesGet(request, env);
  if (pathname === '/auth/preferences' && request.method === 'PATCH') return handlePreferencesPatch(request, env);
  if (pathname === '/auth/profile' && request.method === 'PATCH') return handleProfilePatch(request, env);
  if (pathname === '/auth/usage' && request.method === 'GET') return handleUsageGet(request, env);
  if (pathname === '/auth/sessions' && request.method === 'GET') return handleSessionsGet(request, env);
  if (pathname === '/auth/sessions/revoke' && request.method === 'POST') return handleSessionRevoke(request, env);
  if (pathname === '/auth/sessions/revoke-others' && request.method === 'POST') return handleSessionsRevokeOthers(request, env);

  return authJson(request, env, { ok: false, error: 'not_found' }, 404);
}

// Reponse OPTIONS dediee (credentials) pour les routes auth/ai.
export function authOptionsResponse(request, env) {
  return new Response(null, { status: 204, headers: authCorsHeaders(request, env) });
}

const SYNC_AI_PATHS = new Set([
  '/ai/chat', '/ai/agent', '/ai/terminal',
  '/ai/conversations', '/ai/conversations/push',
  '/ai/projects', '/ai/projects/push',
  '/ai/documents', '/ai/documents/push',
  '/ai/memories', '/ai/memories/delete', '/ai/memories/propose', '/ai/memories/bio', '/ai/companions', '/ai/companions/suggest',
  '/ai/schedules', '/ai/schedules/delete', '/ai/schedules/toggle', '/ai/schedules/run'
]);

export function isAuthOrAiPath(pathname) {
  return pathname.startsWith('/auth/') || SYNC_AI_PATHS.has(pathname);
}
