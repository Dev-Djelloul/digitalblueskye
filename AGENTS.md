# Instructions pour les agents IA

## Général
- Réponds en français, de façon concise et directe.
- Changements minimaux et ciblés, sans commentaires superflus.
- Vérifie (build, lint, tests existants) avant de conclure ; mets à jour le README si besoin.
- Propose des améliorations utiles à la fin, sans les implémenter sans mon accord.

## Git
- Un commit clair en français par modification logique, puis push.
- Regroupe les modifications en un minimum de commits/pushs.
- Fusion dans `master` uniquement sur ma demande explicite.

## Déploiement
- Site : hébergé sur Netlify, qui publie la racine du dépôt (pas de dossier `dist`).
- API et IA : Cloudflare Workers (`digitalblueskye-api` et `digitalblueskye-ai`), déployés automatiquement à chaque push sur `master`. Production = `master`, uniquement sur ma demande explicite.
- Netlify (crédits payants, environ 15 crédits par déploiement de production) : jamais de déploiement de production sans mon accord explicite. Ne pousse jamais sur la branche de production : pousse sur une branche et ouvre une Pull Request pour utiliser Deploy Preview. Vérifie en local (build, tests) avant tout push.

## Tests en local
- Après toute modification du site, demande-moi d'abord de la tester en local (`python3 -m http.server 8099` à la racine, puis http://localhost:8099) avant de proposer une fusion.
- Ne teste pas sur le site en ligne : les visites consomment des crédits Netlify.

## Sécurité
- Jamais de secrets (clés API) dans le code, le dépôt ou les commits. Cloudflare : `wrangler secret put <NOM> -c cloudflare/wrangler.api.toml` (ou `wrangler.ai.toml`).
- Demande avant toute action destructrice (suppression, force push).

## Coûts
- En cas de doute sur la consommation de crédits (déploiement, crédits IA), demande-moi avant d'agir.
- Ne demande pas de revue Copilot (code review) sans mon accord.
