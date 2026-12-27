-- Attribue chaque document indexé avant le cloisonnement au compte qui l'a
-- synchronisé (ai_documents). Les documents introuvables restent sans
-- propriétaire, donc invisibles. À lancer une fois, juste avant le déploiement.
-- npx wrangler d1 execute digitalblueskye --remote --file=cloudflare/d1/rag-owner.sql -c cloudflare/wrangler.api.toml
ALTER TABLE rag_chunks ADD COLUMN owner_id TEXT;
UPDATE rag_chunks
SET owner_id = (SELECT user_id FROM ai_documents WHERE ai_documents.id = rag_chunks.document_id)
WHERE owner_id IS NULL;
