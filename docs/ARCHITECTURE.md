# Architecture Cloudflare — Digital Blue Skye

## Workers actifs

| Worker | Fichier | Déploiement | Rôle |
| --- | --- | --- | --- |
| `digitalblueskye-api` | `cloudflare/worker-api.js` | `cloudflare/wrangler.api.toml` | Routes métier : commentaires (`article_comments`), contact, consentements, export, back-office admin (`/admin/*`), proxy santé vers le worker IA. Binding D1 `env.DB`. |
| `digitalblueskye-ai` | `cloudflare/worker-openrouter.js` | `cloudflare/wrangler.ai.toml` | Appels OpenRouter (LLM) et Tavily (recherche web) pour l'assistant IA. Appelé par `worker-api.js` via le binding de service `AI_WORKER`. |

`worker-api.js` et `worker-openrouter.js` communiquent via le binding `[[services]]` défini dans `wrangler.api.toml` (`binding = "AI_WORKER"`, `service = "digitalblueskye-ai"`).

## Fichiers retirés

`cloudflare/worker1.js` (prototype) et `cloudflare/worker2.js` (version monolithique avant la scission en deux Workers) n'étaient référencés par aucune configuration Wrangler. Ils ont été retirés le 2026-12-28 ; l'historique git les conserve (dernière version : commit `81e3ede`).

## Base de données D1

Binding `env.DB` (database `digitalblueskye`), schéma défini dans `cloudflare/d1/schema.sql` :

- `article_comments` — commentaires du blog (réponses via `parent_id`, statuts `approved`/`pending`/`hidden`)
- `contact_messages` — formulaire de contact
- `consent_logs` — historique des consentements RGPD
- `ai_assistant_events` — télémétrie de l'assistant IA
- `tavily_search_dedupe` — cache de déduplication des recherches web Tavily

## Pile PHP/MySQL legacy

Deux générations distinctes de backend PHP coexistent dans le dépôt. **Aucune des deux n'est exécutée en production** dans l'architecture actuelle (Netlify statique + Cloudflare Workers + D1) : Netlify ne fait tourner aucun runtime PHP, donc ces fichiers ne répondent à aucune requête sur le site live.

### Génération A — racine du projet

- `contact-submit.php`, `export-csv.php`
- `config/contact-db.php`, `config/export-token.php` (connexion DB minimale via variables d'env, pas de secret en dur)
- `db/contact_messages.sql` — schéma de table, orphelin (non référencé par aucun autre fichier)

C'est la version la plus ancienne, antérieure au backend `backend/` plus développé.

### Génération B — `backend/`

- `backend/ai-assistant.php`, `backend/comments.php`, `backend/consent.php`, `backend/db.php`, `backend/config.php`
- `backend/schema.sql` + `backend/migrations/*.sql`
- `backend/README.md` documente explicitement une cible **InfinityFree (hébergement mutualisé PHP) + XAMPP en local**, voir aussi `backend/README-LEGACY.md`

### Précision importante : routes "compatibles" servies par le Worker, pas par PHP

Certains chemins `.php` restent utilisés par le front-end (`pages/contact.html`, `scripts/comments.js`, `scripts/translator.js`, `scripts/theme-switcher.js`, `scripts/loader.js`) :

- `/contact-submit.php`
- `/backend/comments.php`
- `/backend/consent.php`
- `/export-csv.php`

Ces noms de route sont conservés par compatibilité, mais les requêtes sont en réalité envoyées à `https://api.digitalblueskye.com` (domaine API canonique ; ou à `window.DBS_API_BASE`), où **`cloudflare/worker-api.js` implémente lui-même ces routes** (voir son routeur, ex. `if (pathname === "/contact-submit.php") return await handleContactSubmit(...)`). Les fichiers PHP réels ne sont donc jamais appelés par le site en production. L'ancienne URL `https://digitalblueskye-api.djelloulabid75.workers.dev` reste active comme fallback technique (`workers_dev = true`) le temps de la transition.

**Exception à surveiller** : `export-csv.html` construit son URL d'export en chemin relatif (`/export-csv.php?...`) sans passer par la base URL du Worker, contrairement aux autres fichiers front cités ci-dessus. Sur le domaine Netlify réel, ce chemin n'existe pas (pas de runtime PHP, pas de redirection `_redirects`/ `netlify.toml` trouvée) — l'export semble donc potentiellement cassé en production. Ce point n'est pas corrigé ici ; à traiter dans une étape fonctionnelle séparée.

### Statut

| Élément | Statut |
| --- | --- |
| Génération A (racine + `config/` + `db/`) | Legacy, non exécutée en prod, bandeau `@deprecated` ajouté sur les fichiers PHP principaux |
| Génération B (`backend/`) | Legacy, non exécutée en prod, bandeau `@deprecated` ajouté sur les fichiers PHP principaux, voir `backend/README-LEGACY.md` |
| Routes compatibles (`/contact-submit.php`, `/backend/*.php`, `/export-csv.php`) | Actives, mais servies par `cloudflare/worker-api.js` |
| `export-csv.html` | Référence un chemin potentiellement cassé en prod — à traiter séparément |

## Dépendances CDN de l'assistant IA (SRI)

`scripts/ai-assistant.js` charge dynamiquement plusieurs librairies tierces versionnées (export PDF, OCR, import PDF/DOCX/XLSX, export ZIP). Une constante `SRI_HASHES` centralise les hash SHA-384 (`integrity` + `crossOrigin="anonymous"`) appliqués à ces scripts au moment de leur injection dans le DOM : html2pdf.js, jsPDF, Tesseract.js, pdf.js (script principal), mammoth.js, SheetJS/xlsx, JSZip.

Deux exceptions volontaires, sans SRI :

- **`apis.google.com/js/api.js`** (Google Picker) — exclu car cette URL peut servir un contenu dynamique côté Google, incompatible avec un hash figé.
- **`pdf.worker.min.js`** — exclu car il n'est jamais chargé via une balise `<script>` : sa seule utilisation est une assignation de chaîne à `pdfjsLib.GlobalWorkerOptions.workerSrc`, c'est pdf.js qui instancie ensuite un `Worker` en interne à partir de cette URL.

## Quota Tavily — fallback de code vs quota réel

`1000` (constante `TAVILY_DEFAULT_QUOTA` dans `cloudflare/worker-openrouter.js` et `cloudflare/worker-api.js`) est un **fallback de code**, pas un quota vérifié auprès de Tavily. Il n'est utilisé que si ni `TAVILY_MONTHLY_QUOTA` ni `TAVILY_CREDIT_QUOTA` ne sont configurés en variable/secret Wrangler — ce qui est le cas par défaut tant que vous n'avez pas exécuté `wrangler secret put TAVILY_MONTHLY_QUOTA` (ou l'équivalent `[vars]`) sur `digitalblueskye-ai`/`digitalblueskye-api`.

Les payloads de santé exposent désormais un champ `quota_source` (`"env_configured"` ou `"fallback_default"`), affiché dans `admin/index.html` ("Quota estimé utilisé : X / 1000 (valeur par défaut non configurée)" quand le fallback est actif) — pour un suivi fiable du quota réel, configurez `TAVILY_MONTHLY_QUOTA` ou `TAVILY_CREDIT_QUOTA`.

## Studio et observabilité

Digital Blue Skye Studio lit les métriques IA et système depuis
`https://api.digitalblueskye.com/admin/health`, en lecture seule et avec un
token admin fourni côté navigateur. Le token n'est jamais codé en dur dans le
dépôt et les secrets Worker (`ADMIN_TOKEN`, `OPENROUTER_API_KEY`,
`TAVILY_API_KEY`) ne sont jamais affichés : l'interface ne montre que des états
configuré/non configuré, des compteurs, des latences et des diagnostics.

`/admin/health` indique aussi, sous `prompt_flags`, lesquels des interrupteurs qui changent la consigne du modèle sont allumés (orchestrateur de consigne, planificateurs de capacités, de sources, d'exécution et d'outils) : vrai ou faux, jamais une valeur secrète.

Vingt jetons faux en une heure bloquent l'adresse jusqu'à l'heure suivante (429), sur `/admin/*`, l'export CSV et l'agent. Les cellules d'un export CSV qui commenceraient une formule sont précédées d'une apostrophe.

Habillage : `admin/studio-ciel.css` (ambiances Ciel, Aurore, Calme) et `admin/studio-ciel.js`. Les codes techniques des journaux sont traduits par `admin/studio-lisible.js` ; tout nouvel événement doit y recevoir une phrase (un test le vérifie).

Si une donnée n'est pas présente dans `/admin/health`, le Studio affiche un état
explicite comme `Non mesuré`, `Indisponible` ou `À brancher` plutôt qu'une
métrique simulée.

## Accès aux réglages

L'assistant ne porte plus de panneau de réglages éditables fourre-tout. Son
entrée `Accès réglages` sert uniquement de navigation vers les bonnes sources de
vérité : `profile.html` pour les préférences personnelles, l'espace Projet pour
le RAG et les sources du projet actif, et Digital Blue Skye Studio pour Tavily,
les modèles, le RAG global, les documents, les quotas et les diagnostics.
