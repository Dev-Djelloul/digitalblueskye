/*
 * Worker du terminal, séparé de l’API et sans adresse publique : l’API l’appelle après
 * avoir reconnu le compte. Une séance (conteneur) par compte.
 */
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
import { createTerminal } from './terminalSession.js';

export class Terminal extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.terminal = createTerminal({
      container: ctx.container,
      store: ctx.storage.kv,
      intercept: async () => {
        const outbound = ctx.exports.Outbound({ props: { session: ctx.id.toString() } });
        await ctx.container.interceptAllOutboundHttp(outbound);
        await ctx.container.interceptOutboundHttps('*', outbound);
      }
    });
  }

  state() { return this.terminal.state(); }
  run(command, tab) { return this.terminal.run(command, tab); }
  allow(host) { return this.terminal.allow(host); }
  setOnline(value) { return this.terminal.setOnline(value); }
  destroy() { return this.terminal.destroy(); }
}

export class Outbound extends WorkerEntrypoint {
  async fetch(request) {
    const namespace = this.ctx.exports.Terminal;
    const session = namespace.get(namespace.idFromString(this.ctx.props.session));
    if (!(await session.allow(new URL(request.url).hostname))) {
      return new Response('Adresse bloquée par le terminal.\n', { status: 520 });
    }
    return fetch(request, { redirect: 'manual' });
  }
}

export default {
  async fetch(request, env, ctx) {
    const { owner, action, command, online, tab } = await request.json().catch(() => ({}));
    if (!owner) return Response.json({ ok: false, error: 'INVALID' }, { status: 400 });
    const session = ctx.exports.Terminal.getByName(String(owner));
    try {
      if (action === 'run') return Response.json(await session.run(command, tab));
      if (action === 'online') return Response.json({ ok: true, ...(await session.setOnline(online)) });
      if (action === 'destroy') return Response.json({ ok: true, ...(await session.destroy()) });
      return Response.json({ ok: true, ...(await session.state()) });
    } catch (error) {
      console.error('terminal', error);
      return Response.json({ ok: false, error: 'TERMINAL_FAILED' }, { status: 502 });
    }
  }
};
