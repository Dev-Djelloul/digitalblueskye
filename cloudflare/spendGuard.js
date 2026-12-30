/*
 * Garde-fous de dépense : un quota par compte et par jour, et un plafond commun à
 * tous les comptes. Les jours sont ceux de Paris.
 */
import { dayKey } from './localDay.js';

// Coût compté à l'avance, remplacé par le coût réel à la fin d'une mission.
const MISSION_RESERVE_USD = 0.05;
// Le coût d'un message de discussion n'est pas connu ici : estimation haute pour Haiku.
const CHAT_ESTIMATE_USD = 0.01;

const setting = (value, fallback) => (Number.isFinite(Number(value)) && value !== undefined && value !== '' ? Number(value) : fallback);

async function ensureTable(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS ai_spend (day TEXT NOT NULL, user_id TEXT NOT NULL, kind TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, cost_usd REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, user_id, kind))'
  ).run();
}

// `kind` : 'mission' ou 'chat'. Renvoie l'erreur à afficher, ou de quoi solder la dépense.
export async function reserveSpend(env, { userId, kind, owner = false, now = new Date() }) {
  if (!env.DB) return { ok: true, settle: async () => {} };
  const day = dayKey(now);
  const estimate = kind === 'mission' ? MISSION_RESERVE_USD : CHAT_ESTIMATE_USD;
  try {
    await ensureTable(env);
    const total = await env.DB.prepare('SELECT SUM(cost_usd) AS cost FROM ai_spend WHERE day = ?').bind(day).first();
    if (Number(total?.cost || 0) + estimate > setting(env.AI_DAILY_BUDGET_USD, 5)) return { ok: false, error: 'DAILY_BUDGET' };
    const limit = kind === 'mission'
      ? setting(owner ? env.AI_MISSIONS_PER_DAY_OWNER : env.AI_MISSIONS_PER_DAY, owner ? 100 : 20)
      : setting(env.AI_MESSAGES_PER_DAY, 200);
    const used = await env.DB.prepare('SELECT count FROM ai_spend WHERE day = ? AND user_id = ? AND kind = ?').bind(day, userId, kind).first();
    if (Number(used?.count || 0) >= limit) return { ok: false, error: 'DAILY_QUOTA' };
    await env.DB.prepare(
      'INSERT INTO ai_spend (day, user_id, kind, count, cost_usd) VALUES (?, ?, ?, 1, ?) ON CONFLICT(day, user_id, kind) DO UPDATE SET count = count + 1, cost_usd = cost_usd + excluded.cost_usd'
    ).bind(day, userId, kind, estimate).run();
  } catch (error) {
    // Base indisponible : on refuse, plutôt que de dépenser sans compter.
    console.warn('spend_guard_failed', String(error?.message || error));
    return { ok: false, error: 'DAILY_BUDGET' };
  }
  return {
    ok: true,
    async settle(costUsd) {
      if (!Number.isFinite(costUsd)) return;
      try {
        await env.DB.prepare('UPDATE ai_spend SET cost_usd = cost_usd + ? WHERE day = ? AND user_id = ? AND kind = ?')
          .bind(costUsd - estimate, day, userId, kind).run();
      } catch (_) { /* l'estimation reste comptée */ }
    }
  };
}

export const spendMessage = (error) => (error === 'DAILY_QUOTA'
  ? 'Tu as atteint ta limite d’aujourd’hui. Elle se réinitialise à minuit.'
  : 'L’assistant a atteint sa limite de dépense du jour. Réessaie demain.');
