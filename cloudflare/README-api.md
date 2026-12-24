# Cloudflare API Worker (consent/comments/contact/export)

Ce Worker remplace les endpoints PHP suivants et expose un back-office admin protege:
- `POST /backend/consent.php`
- `GET|POST /backend/comments.php`
- `POST /contact-submit.php`
- `GET /export-csv.php`
- `GET|POST /admin/*`

## 1) Pre-requis
- Cloudflare account
- `wrangler` installe
- Une base D1 creee

## 2) Configurer Wrangler
1. Ouvrir `cloudflare/wrangler.api.toml`.
2. Remplacer `database_id`.
3. Ajuster `ALLOWED_ORIGIN` (ton domaine final).
4. Ajouter le secret export:
   - `wrangler secret put EXPORT_TOKEN -c cloudflare/wrangler.api.toml`
5. Ajouter le secret admin:
   - `wrangler secret put ADMIN_TOKEN -c cloudflare/wrangler.api.toml`

## 3) Initialiser la base D1
- `wrangler d1 execute digitalblueskye --file=cloudflare/d1/schema.sql -c cloudflare/wrangler.api.toml`

Reset total des donnees (optionnel):
- `wrangler d1 execute digitalblueskye --file=cloudflare/d1/reset.sql -c cloudflare/wrangler.api.toml`

### Reactions libres sous les commentaires
Les neuf reactions d'origine restent dans `article_comments` ; les autres emojis, symboles et emojis animes vont dans `comment_emoji_reactions` (30 differents au plus par commentaire, aucun texte libre). A appliquer une fois sur la base de production :
- `wrangler d1 execute digitalblueskye --remote --file=cloudflare/d1/comment-emoji-reactions.sql -c cloudflare/wrangler.api.toml`

Sans cette table, l'API garde les neuf reactions : la migration et le deploiement peuvent se faire dans n'importe quel ordre.

### GIF KLIPY
1. Creer une cle d'application web sur https://partner.klipy.com (cle de test : 100 requetes par heure, puis demander l'acces production).
2. `wrangler secret put KLIPY_APP_KEY -c cloudflare/wrangler.api.toml`, puis coller la cle a l'invite.

`GET /gifs/config` transmet la cle a la page : les conditions de KLIPY interdisent de relayer les recherches par un serveur sans accord ecrit, la cle est donc visible dans le navigateur mais absente du depot. Sans le secret, l'onglet GIF reste cache.

## 4) Deployer
- `wrangler deploy -c cloudflare/wrangler.api.toml`

## 5) Routes
Sur Cloudflare, router ton domaine vers le Worker:
- `https://api.tondomaine.com/backend/consent.php`
- `https://api.tondomaine.com/backend/comments.php`
- `https://api.tondomaine.com/contact-submit.php`
- `https://api.tondomaine.com/export-csv.php`
- `https://api.tondomaine.com/admin/summary`
- `https://api.tondomaine.com/admin/comments`
- `https://api.tondomaine.com/admin/contact-messages`
- `https://api.tondomaine.com/admin/consent-logs`
- `https://api.tondomaine.com/admin/ai-events`
- `https://api.tondomaine.com/admin/export`

## 6) Integration front
Deux options:
1. Rewrites/proxy pour garder les URLs relatives existantes (`/backend/...`).
2. Basculer les appels front vers `https://api.tondomaine.com/...`.

Le Worker garde les formats de reponses attendus par ton front actuel.

### Deploy Preview Netlify (PR #1)

Le Deploy Preview de la PR #1 utilise les Workers de la branche `dev`, sans
modifier les URLs de production. Pour les nouveaux builds de version de l'API,
configurer la commande de version Cloudflare sur :

```sh
npm run version:api-preview
```

Cette commande ajoute `PREVIEW_ALLOWED_ORIGIN` uniquement a la version de
previsualisation. La commande de deploiement de production reste
`npm run deploy:api` et n'ajoute pas cette origine. Le site ne route vers ces
Workers que sur `deploy-preview-1--digitalblueskye.netlify.app`.

Pour l'option 2, tu peux definir:
```html
<script>
  window.DBS_API_BASE = "https://api.tondomaine.com";
</script>
```
avant les scripts front.

Si `window.DBS_API_BASE` n'est pas defini, le front inferera automatiquement:
- `https://api.<domaine>` quand le site tourne sur `https://www.<domaine>`
