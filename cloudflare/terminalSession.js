/*
 * La logique du terminal, sans dépendance à Cloudflare pour rester testable :
 * démarrage du conteneur, commandes, trafic sortant et plafond mensuel.
 */
export const IDLE_MS = 2 * 60 * 1000;
export const MONTHLY_SECONDS = 20 * 3600;
const COMMAND_SECONDS = 180;
const MAX_COMMAND = 2000;
const MAX_OUTPUT = 100000;
const MAX_REQUESTS = 3000;
const CA = '/etc/cloudflare/certs/cloudflare-containers-ca.crt';
const BUNDLE = '/etc/ssl/certs/ca-certificates.crt';
// Services connus pour recevoir des données volées, et l’API du site elle-même.
// Fait confiance au certificat du Worker qui relaie le web.
// Vérifié à chaque commande : installer des paquets peut réécrire la liste des certificats.
const TRUST = `{ for i in $(seq 50); do [ -s ${CA} ] && break; sleep 0.1; done; grep -qF "$(sed -n 2p ${CA})" ${BUNDLE} || cat ${CA} >>${BUNDLE}; } >/dev/null 2>&1`;
const BLOCKED = ['pastebin.com', 'transfer.sh', 'webhook.site', 'requestbin.com', 'pipedream.net', 'ngrok.io', 'ngrok-free.app', 'api.digitalblueskye.com'];

export const isBlocked = (host) => BLOCKED.some((name) => host === name || host.endsWith(`.${name}`));

export function createTerminal({ container, store, intercept, now = Date.now }) {
  const month = () => new Date(now()).toISOString().slice(0, 7);
  const usage = () => {
    const saved = store.get('usage');
    return saved?.month === month() ? saved : { month: month(), seconds: 0, last: 0 };
  };
  const online = () => store.get('online') !== false;
  // Commandes en cours : tant qu'il y en a, tout le temps écoulé compte.
  let active = 0;
  // Temps allumé depuis le dernier relevé ; au repos, il s'arrête à la mise en veille.
  const pending = () => {
    const { last } = usage();
    if (!last || !(container.running || active)) return 0;
    return active ? now() - last : Math.min(now() - last, IDLE_MS);
  };
  const state = () => ({
    running: Boolean(container.running),
    online: online(),
    seconds: Math.round(usage().seconds + pending() / 1000),
    // Secondes pendant lesquelles la machine reste allumée sans nouvelle commande.
    awake: container.running && usage().last ? Math.max(0, Math.round((IDLE_MS - (now() - usage().last)) / 1000)) : 0,
    limit: MONTHLY_SECONDS,
    hosts: store.get('hosts') || []
  });

  function count() {
    const current = usage();
    store.put('usage', { month: current.month, seconds: current.seconds + pending() / 1000, last: now() });
  }

  async function start() {
    const fresh = !container.running;
    if (fresh) {
      store.put('hosts', []);
      store.put('requests', 0);
      container.start({
        // Notre image (terminal/Dockerfile).
        image: container.images.sandbox,
        // La taille « basic » : 1/4 de processeur, 1 Gio de mémoire, 4 Go de disque.
        instance: { vcpu: 0.25, memoryMib: 1024, diskMb: 4000 },
        entrypoint: ['sleep', 'infinity'],
        env: { NODE_EXTRA_CA_CERTS: CA, REQUESTS_CA_BUNDLE: BUNDLE, SSL_CERT_FILE: BUNDLE },
        // Aucune sortie directe : seul le web passe, par le Worker qui le note.
        enableInternet: false
      });
    }
    await intercept();
    await container.setInactivityTimeout(IDLE_MS);
  }

  return {
    state,
    async run(command, tab) {
      // Chaque onglet garde son propre dossier courant.
      const cwd = `/tmp/.sky_cwd_${Number.isInteger(tab) && tab > 0 && tab < 100 ? tab : 1}`;
      const text = String(command || '').trim();
      if (!text || text.length > MAX_COMMAND) return { ok: false, error: 'INVALID_COMMAND' };
      if (usage().seconds >= MONTHLY_SECONDS) return { ok: false, error: 'MONTHLY_LIMIT' };
      count();
      active += 1;
      let output;
      try {
        await start();
        // Le dossier courant est retrouvé d’une commande à la suivante.
        const script = `exec 2>&1\n${TRUST}\ncd "$(cat ${cwd} 2>/dev/null || echo /root)"\ntrap 'pwd > ${cwd}' EXIT\n${text}`;
        const process = await container.exec(['timeout', '--kill-after=5', String(COMMAND_SECONDS), 'bash', '-c', script]);
        output = await process.output();
      } finally {
        count();
        active -= 1;
      }
      const decoded = new TextDecoder().decode(output.stdout);
      return { ok: true, output: decoded.slice(-MAX_OUTPUT), truncated: decoded.length > MAX_OUTPUT, exitCode: output.exitCode, ...state() };
    },
    // Appelé par le Worker sortant pour chaque requête web du conteneur.
    allow(host) {
      const requests = (store.get('requests') || 0) + 1;
      store.put('requests', requests);
      const allowed = online() && requests <= MAX_REQUESTS && !isBlocked(host);
      const hosts = store.get('hosts') || [];
      if (!hosts.some((item) => item.host === host && item.allowed === allowed)) {
        store.put('hosts', [...hosts, { host, allowed }].slice(-100));
      }
      return allowed;
    },
    setOnline(value) {
      store.put('online', Boolean(value));
      return state();
    },
    async destroy() {
      if (container.running) {
        count();
        await container.destroy();
      }
      return state();
    }
  };
}
