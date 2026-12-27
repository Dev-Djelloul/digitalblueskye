-- Réactions libres (emojis, symboles, animés) sous les commentaires. Sans effet si déjà appliquée.
-- wrangler d1 execute digitalblueskye --remote --file=cloudflare/d1/comment-emoji-reactions.sql -c cloudflare/wrangler.api.toml
CREATE TABLE IF NOT EXISTS comment_emoji_reactions (
  comment_id INTEGER NOT NULL,
  emoji TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (comment_id, emoji)
);
