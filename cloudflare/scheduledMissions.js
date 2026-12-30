/*
 * Missions planifiées : l'agent les joue seul, en lecture seule, à l'heure de Paris.
 * Le résultat est gardé en base et, sur demande, envoyé à l'adresse du compte.
 */
import { dayKey, parisParts } from './localDay.js';
import { reserveSpend, spendMessage } from './spendGuard.js';

export const MAX_SCHEDULES_PER_USER = 5;
const MAX_RUNS_PER_TICK = 5;
const KEPT_RUNS = 20;

export async function ensureScheduleTables(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS scheduled_missions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, objective TEXT NOT NULL, project_id TEXT,
      frequency TEXT NOT NULL, hour INTEGER NOT NULL, weekday INTEGER, run_date TEXT,
      search_web INTEGER NOT NULL DEFAULT 0, send_email INTEGER NOT NULL DEFAULT 1,
      enabled INTEGER NOT NULL DEFAULT 1, last_day TEXT, created_at TEXT NOT NULL)`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS scheduled_runs (
      id TEXT PRIMARY KEY, mission_id TEXT NOT NULL, user_id TEXT NOT NULL,
      status TEXT NOT NULL, answer TEXT, cost_usd REAL, created_at TEXT NOT NULL)`
  ).run();
}

export function readSchedule(body) {
  const objective = String(body?.objective || '').trim().slice(0, 2000);
  const frequency = ['once', 'daily', 'weekly'].includes(body?.frequency) ? body.frequency : '';
  const hour = Number(body?.hour);
  if (!objective || !frequency || !Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  const weekday = Number(body?.weekday);
  if (frequency === 'weekly' && !(Number.isInteger(weekday) && weekday >= 0 && weekday <= 6)) return null;
  const runDate = String(body?.date || '');
  if (frequency === 'once' && !/^\d{4}-\d\d-\d\d$/.test(runDate)) return null;
  return {
    objective, frequency, hour,
    weekday: frequency === 'weekly' ? weekday : null,
    runDate: frequency === 'once' ? runDate : null,
    projectId: String(body?.projectId || '').slice(0, 100) || null,
    searchWeb: body?.searchWeb === true,
    sendEmail: body?.sendEmail !== false
  };
}

export function isDue(row, now = new Date()) {
  const { day, hour, weekday } = parisParts(now);
  if (!row.enabled || row.last_day === day || hour < row.hour) return false;
  if (row.frequency === 'weekly') return row.weekday === weekday;
  if (row.frequency === 'once') return row.run_date === day;
  return true;
}

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function sendResult(env, email, objective, answer) {
  if (!env.EMAIL || !email) return;
  const title = objective.replace(/\s+/g, ' ').slice(0, 80);
  try {
    await env.EMAIL.send({
      to: email,
      from: { email: String(env.EMAIL_FROM_ADDRESS || '').trim() || 'connexion@digitalblueskye.com', name: 'Digital Blue Skye AI' },
      subject: `Ta mission : ${title}`,
      text: `${answer}\n\nGérer tes missions planifiées : https://digitalblueskye.com/profile.html#missions`,
      html: `<div style="white-space:pre-wrap;font-family:sans-serif">${escapeHtml(answer)}</div><p><a href="https://digitalblueskye.com/profile.html#missions">Gérer tes missions planifiées</a></p>`
    });
  } catch (error) {
    console.warn('schedule_email_failed', String(error?.message || error));
  }
}

// `context(userId, projectId)` rend ce que le relais de l'agent joindrait à une mission.
export async function runSchedule(env, row, { context, now = new Date() }) {
  const user = await env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(row.user_id).first();
  if (!user) return null;
  const extra = await context(row.user_id, row.project_id);
  const spend = await reserveSpend(env, { userId: row.user_id, kind: 'mission', owner: extra.owner, now });
  let status = 'error';
  let answer = '';
  let costUsd = 0;
  if (!spend.ok) {
    status = spend.error;
    answer = spendMessage(spend.error);
  } else {
    try {
      const response = await env.AI_WORKER.fetch(new Request('https://ai-worker/', {
        method: 'POST',
        // Jamais le jeton administrateur : en arrière-plan, aucune action.
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'agent', background: true, objective: row.objective, projectId: row.project_id || '',
          projectMemory: extra.projectMemory, searchWeb: row.search_web === 1, language: 'fr',
          user: { userId: row.user_id, email: user.email, verified: true },
          calendarTokens: extra.calendarTokens, mailTokens: extra.mailTokens,
          userMemories: extra.userMemories, userBio: extra.userBio
        })
      }));
      const result = await response.json();
      answer = String(result?.answer || '').slice(0, 20000);
      status = response.ok && answer ? 'done' : 'error';
      costUsd = Number(result?.usage?.costUsd) || 0;
      await spend.settle(result?.usage?.costUsd);
    } catch (error) {
      console.warn('schedule_run_failed', String(error?.message || error));
    }
  }
  const run = { id: crypto.randomUUID(), status, answer, costUsd, createdAt: now.toISOString() };
  await env.DB.prepare('INSERT INTO scheduled_runs (id, mission_id, user_id, status, answer, cost_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(run.id, row.id, row.user_id, status, answer, costUsd, run.createdAt).run();
  await env.DB.prepare(`DELETE FROM scheduled_runs WHERE mission_id = ? AND id NOT IN (SELECT id FROM scheduled_runs WHERE mission_id = ? ORDER BY created_at DESC LIMIT ${KEPT_RUNS})`)
    .bind(row.id, row.id).run();
  if (row.send_email === 1 && answer) await sendResult(env, user.email, row.objective, answer);
  return run;
}

export async function runDueSchedules(env, { context, now = new Date() }) {
  await ensureScheduleTables(env);
  const today = dayKey(now);
  const rows = (await env.DB.prepare('SELECT * FROM scheduled_missions WHERE enabled = 1 AND (last_day IS NULL OR last_day != ?) ORDER BY hour').bind(today).all())?.results || [];
  let ran = 0;
  for (const row of rows) {
    if (ran >= MAX_RUNS_PER_TICK) break;
    if (!isDue(row, now)) continue;
    // La journée est prise avant de jouer : deux passages ne la jouent pas deux fois.
    const claimed = await env.DB.prepare('UPDATE scheduled_missions SET last_day = ?, enabled = ? WHERE id = ? AND (last_day IS NULL OR last_day != ?)')
      .bind(today, row.frequency === 'once' ? 0 : 1, row.id, today).run();
    if (claimed?.meta?.changes === 0) continue;
    ran += 1;
    await runSchedule(env, row, { context, now });
  }
  return ran;
}

// Routes /ai/schedules, pour le seul compte connecté. Renvoie { status, body }.
export async function handleScheduleRequest(env, { userId, method, action, body, context, now = new Date() }) {
  await ensureScheduleTables(env);
  const fail = (status, error) => ({ status, body: { ok: false, error } });
  const id = String(body?.id || '');
  const own = () => env.DB.prepare('SELECT * FROM scheduled_missions WHERE id = ? AND user_id = ?').bind(id, userId).first();

  if (method === 'GET' && !action) {
    const missions = (await env.DB.prepare('SELECT * FROM scheduled_missions WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all())?.results || [];
    const runs = (await env.DB.prepare('SELECT id, mission_id, status, answer, cost_usd, created_at FROM scheduled_runs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').bind(userId).all())?.results || [];
    return { status: 200, body: { ok: true, missions, runs, max: MAX_SCHEDULES_PER_USER } };
  }
  if (method !== 'POST') return fail(405, 'method_not_allowed');

  if (action === 'delete') {
    await env.DB.prepare('DELETE FROM scheduled_runs WHERE mission_id = ? AND user_id = ?').bind(id, userId).run();
    await env.DB.prepare('DELETE FROM scheduled_missions WHERE id = ? AND user_id = ?').bind(id, userId).run();
    return { status: 200, body: { ok: true } };
  }
  if (action === 'toggle') {
    await env.DB.prepare('UPDATE scheduled_missions SET enabled = ? WHERE id = ? AND user_id = ?').bind(body?.enabled === true ? 1 : 0, id, userId).run();
    return { status: 200, body: { ok: true } };
  }
  if (action === 'run') {
    const row = await own();
    if (!row) return fail(404, 'not_found');
    const run = await runSchedule(env, row, { context, now });
    return { status: 200, body: { ok: true, run } };
  }
  if (action) return fail(404, 'not_found');

  const schedule = readSchedule(body);
  if (!schedule) return fail(400, 'invalid_schedule');
  const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM scheduled_missions WHERE user_id = ?').bind(userId).first();
  if (Number(count?.total || 0) >= MAX_SCHEDULES_PER_USER) return fail(400, 'too_many_schedules');
  const newId = crypto.randomUUID();
  // Une heure déjà passée aujourd'hui ne se rattrape pas : la première fois est la prochaine.
  const passed = parisParts(now).hour >= schedule.hour && schedule.frequency !== 'once' ? dayKey(now) : null;
  await env.DB.prepare('INSERT INTO scheduled_missions (id, user_id, objective, project_id, frequency, hour, weekday, run_date, search_web, send_email, enabled, last_day, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)')
    .bind(newId, userId, schedule.objective, schedule.projectId, schedule.frequency, schedule.hour, schedule.weekday, schedule.runDate, schedule.searchWeb ? 1 : 0, schedule.sendEmail ? 1 : 0, passed, now.toISOString()).run();
  return { status: 200, body: { ok: true, id: newId } };
}
