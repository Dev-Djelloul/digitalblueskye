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
      enabled INTEGER NOT NULL DEFAULT 1, last_day TEXT, created_at TEXT NOT NULL, team INTEGER NOT NULL DEFAULT 0)`
  ).run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS scheduled_runs (
      id TEXT PRIMARY KEY, mission_id TEXT NOT NULL, user_id TEXT NOT NULL,
      status TEXT NOT NULL, answer TEXT, cost_usd REAL, created_at TEXT NOT NULL, model TEXT, sources TEXT)`
  ).run();
  // Base créée avant l'ajout de la colonne : l'erreur « déjà présente » est attendue.
  await env.DB.prepare('ALTER TABLE scheduled_missions ADD COLUMN team INTEGER NOT NULL DEFAULT 0').run().catch(() => {});
  await env.DB.prepare('ALTER TABLE scheduled_runs ADD COLUMN model TEXT').run().catch(() => {});
  await env.DB.prepare('ALTER TABLE scheduled_runs ADD COLUMN sources TEXT').run().catch(() => {});
}

export const modelName = (id) => String(id || '').split('/').pop().replace(/[-:]\d{6,8}$/, '').split('-')
  .map((word) => (word === 'gpt' ? 'GPT' : word.charAt(0).toUpperCase() + word.slice(1))).join(' ');

// Les seules sources citées dans la réponse, avec leur numéro : la légende des petits chiffres.
export function citedSources(answer, sources) {
  const cited = new Set([...String(answer).matchAll(/\[S(\d+)\]/g)].map((match) => Number(match[1])));
  return (Array.isArray(sources) ? sources : [])
    .map((source) => ({ n: Number(String(source?.id || '').slice(1)), title: String(source?.title || '').slice(0, 200), url: /^https?:\/\//i.test(source?.url || '') ? String(source.url).slice(0, 500) : '', excerpt: String(source?.excerpt || '').slice(0, 300) }))
    .filter((source) => cited.has(source.n))
    .sort((a, b) => a.n - b.n);
}

// Objet court : la première partie de la demande, coupée entre deux mots.
export function mailSubject(objective) {
  const first = String(objective || '').replace(/\s+/g, ' ').trim().split(/\s*[:.?!;]\s/)[0].replace(/[\s.:?!;,]+$/, '');
  const short = first.length <= 60 ? first : `${first.slice(0, 60).replace(/\s+\S*$/, '')}…`;
  return `Ta mission : ${short}`;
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
    team: body?.team === true,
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

// Markdown simple vers HTML d'e-mail : styles en ligne, texte toujours échappé.
export function emailHtml(objective, answer, link, model, costUsd, sources = []) {
  const inline = (text) => escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?:\[S\d+\])+/g, (marks) => `<sup style="color:#8a45e8">${marks.match(/\d+/g).join(',')}</sup>`);
  const body = [];
  let list = '';
  const close = () => { if (list) body.push(`</${list}>`); list = ''; };
  let table = false;
  const endTable = () => { if (table) body.push('</table>'); table = false; };
  for (const line of String(answer).split('\n')) {
    if (/^\s*\|.*\|\s*$/.test(line)) {
      if (/^[\s|:-]+$/.test(line)) continue;
      close();
      const tag = table ? 'td' : 'th';
      if (!table) body.push('<table style="border-collapse:collapse;width:100%;margin:0 0 18px;font-size:13px">');
      table = true;
      body.push(`<tr>${line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => `<${tag} style="border:1px solid #e6e2f5;padding:8px;text-align:left;vertical-align:top">${inline(cell.trim())}</${tag}>`).join('')}</tr>`);
      continue;
    }
    if (line.trim()) endTable();
    const entry = line.match(/^(\s*)(?:(\d+)\.|[-*•])\s+(.*)$/);
    if (entry) {
      const [, indent, number, text] = entry;
      if (indent && list) {
        body.push(`<div style="margin:0 0 10px 20px">◦ ${inline(text)}</div>`);
        continue;
      }
      const tag = number ? 'ol' : 'ul';
      if (list !== tag) {
        close();
        list = tag;
        body.push(`<${tag}${number ? ` start="${number}"` : ''} style="margin:0 0 18px;padding-left:24px">`);
      }
      body.push(`<li style="margin:0 0 14px">${inline(text)}</li>`);
    } else if (line.trim()) {
      close();
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      body.push(heading
        ? `<h3 style="margin:22px 0 12px;font-size:17px">${inline(heading[1])}</h3>`
        : `<p style="margin:0 0 18px">${inline(line.trim())}</p>`);
    }
  }
  close();
  endTable();
  if (sources.length) {
    body.push('<div style="margin:24px 0 0;padding-top:14px;border-top:1px solid #e6e2f5;font-size:13px;color:#55516f"><strong>Sources</strong>');
    for (const source of sources) {
      const title = escapeHtml(source.title);
      body.push(`<div style="margin-top:6px"><sup style="color:#8a45e8">${source.n}</sup> ${source.url ? `<a href="${escapeHtml(source.url)}" style="color:#4b63e6">${title}</a>` : title}</div>`);
    }
    body.push('</div>');
  }
  return `<div style="background:#f4f2fb;padding:24px 12px;font-family:'Google Sans',Helvetica,Arial,sans-serif;color:#1f1d36">
<div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
<div style="background:#6b4de6;background-image:linear-gradient(95deg,#4b63e6,#8a45e8,#c83fb6);color:#ffffff;-webkit-text-fill-color:#ffffff;padding:22px 28px">
<div style="font-size:13px;opacity:0.85">Digital Blue Skye AI · Mission planifiée</div>
<div style="font-size:19px;font-weight:bold;margin-top:6px;line-height:1.4">${escapeHtml(objective)}</div>
</div>
<div style="padding:26px 28px;font-size:15px;line-height:1.7">${body.join('')}
<p style="margin:28px 0 0"><a href="${link}" style="display:inline-block;background:#6b4de6;color:#ffffff;text-decoration:none;border-radius:10px;padding:11px 20px">Gérer mes missions planifiées</a></p>${model ? `
<p style="margin:20px 0 0;font-size:12px;color:#77738f">Réponse générée par ${escapeHtml(modelName(model))}${costUsd > 0 ? ` · ${costUsd.toFixed(3).replace('.', ',')} $` : ''}</p>` : ''}
</div></div></div>`;
}

async function sendResult(env, email, objective, answer, model, costUsd, sources) {
  if (!env.EMAIL || !email) return;
  try {
    await env.EMAIL.send({
      to: email,
      from: { email: String(env.EMAIL_FROM_ADDRESS || '').trim() || 'connexion@digitalblueskye.com', name: 'Digital Blue Skye AI' },
      subject: mailSubject(objective),
      text: `${answer.replace(/\*\*/g, '')}\n\nGérer tes missions planifiées : https://digitalblueskye.com/profile.html#missions`,
      html: emailHtml(objective, answer, 'https://digitalblueskye.com/profile.html#missions', model, costUsd, sources)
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
  let model = '';
  let sources = [];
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
          projectMemory: extra.projectMemory, searchWeb: row.search_web === 1, team: row.team === 1, language: 'fr',
          user: { userId: row.user_id, email: user.email, verified: true },
          calendarTokens: extra.calendarTokens, mailTokens: extra.mailTokens,
          userMemories: extra.userMemories, userBio: extra.userBio,
          preferences: { companion: extra.companion }, companionNotes: extra.companionNotes
        })
      }));
      const result = await response.json();
      answer = String(result?.answer || '').slice(0, 20000);
      if (answer && result?.team) answer += `\n\nTravail d’équipe : ${result.team} agents et un rédacteur.`;
      status = response.ok && answer ? 'done' : 'error';
      costUsd = Number(result?.usage?.costUsd) || 0;
      model = String(result?.model || '').slice(0, 100);
      sources = citedSources(answer, result?.sources);
      await spend.settle(result?.usage?.costUsd);
    } catch (error) {
      console.warn('schedule_run_failed', String(error?.message || error));
    }
  }
  const run = { id: crypto.randomUUID(), status, answer, costUsd, model, sources: JSON.stringify(sources), createdAt: now.toISOString() };
  await env.DB.prepare('INSERT INTO scheduled_runs (id, mission_id, user_id, status, answer, cost_usd, created_at, model, sources) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(run.id, row.id, row.user_id, status, answer, costUsd, run.createdAt, model, run.sources).run();
  await env.DB.prepare(`DELETE FROM scheduled_runs WHERE mission_id = ? AND id NOT IN (SELECT id FROM scheduled_runs WHERE mission_id = ? ORDER BY created_at DESC LIMIT ${KEPT_RUNS})`)
    .bind(row.id, row.id).run();
  if (row.send_email === 1 && answer) await sendResult(env, user.email, row.objective, answer, model, costUsd, sources);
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
    const runs = (await env.DB.prepare('SELECT id, mission_id, status, answer, cost_usd, created_at, model, sources FROM scheduled_runs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').bind(userId).all())?.results || [];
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
  await env.DB.prepare('INSERT INTO scheduled_missions (id, user_id, objective, project_id, frequency, hour, weekday, run_date, search_web, send_email, enabled, last_day, created_at, team) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)')
    .bind(newId, userId, schedule.objective, schedule.projectId, schedule.frequency, schedule.hour, schedule.weekday, schedule.runDate, schedule.searchWeb ? 1 : 0, schedule.sendEmail ? 1 : 0, passed, now.toISOString(), schedule.team ? 1 : 0).run();
  return { status: 200, body: { ok: true, id: newId } };
}
