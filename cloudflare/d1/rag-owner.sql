-- Attribue les documents indexés avant le cloisonnement à un compte.
-- À lancer une seule fois, juste avant le déploiement, après avoir remplacé l'adresse.
-- npx wrangler d1 execute digitalblueskye --remote --file=cloudflare/d1/rag-owner.sql -c cloudflare/wrangler.api.toml
ALTER TABLE rag_chunks ADD COLUMN owner_id TEXT;
UPDATE rag_chunks
SET owner_id = (SELECT id FROM users WHERE email = 'ADRESSE_DU_PROPRIETAIRE')
WHERE owner_id IS NULL;
