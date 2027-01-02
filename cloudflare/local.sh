#!/bin/zsh
# Le vrai assistant sur ton ordinateur : site, API et agent. Rien n'est déployé.
#   zsh cloudflare/local.sh
# Tes clés restent en mémoire le temps du lancement. Par défaut, le modèle est simulé.
cd "$(dirname "$0")/.." || exit 1

# Un lancement précédent garde le port et l'ancien code : il est remplacé.
if lsof -nP -iTCP:8787 -sTCP:LISTEN >/dev/null; then
  echo "Un serveur local tourne déjà : je l'arrête."
  pkill -f "wrangler.*dev.*--port 8787"
  for i in {1..20}; do lsof -nP -iTCP:8787 -sTCP:LISTEN >/dev/null || break; sleep 0.5; done
  if lsof -nP -iTCP:8787 -sTCP:LISTEN >/dev/null; then
    echo "Le port 8787 reste occupé. Ferme le programme qui l'utilise, puis relance."
    exit 1
  fi
fi

# Simulé par défaut : aucune clé demandée pour OpenRouter ni Tavily, aucune dépense.
read "paid?Utiliser les vrais modèles, qui consomment des crédits ? (o/N) : "
if [[ $paid == [oO]* ]]; then
  unset SIMULATE_AI
  read -s "OPENROUTER_API_KEY?Clé OpenRouter : "; echo
  read -s "TAVILY_API_KEY?Clé Tavily pour le web (Entrée pour passer) : "; echo
else
  export SIMULATE_AI=1
  OPENROUTER_API_KEY=sk-or-simule TAVILY_API_KEY=tvly-simule
  echo "  Mode simulé : réponses factices, OpenRouter et Tavily ne sont pas appelés."
fi
read -s "KLIPY_APP_KEY?Clé KLIPY pour les GIF (Entrée pour passer) : "; echo
read "GOOGLE_CLIENT_ID?ID client Google pour l'agenda (Entrée pour passer) : "
if [[ -n $GOOGLE_CLIENT_ID ]]; then
  read -s "GOOGLE_CLIENT_SECRET?Secret client Google : "; echo
  export GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET
fi

# Secret des sessions locales, propre à cet ordinateur et hors du dépôt.
secret="$HOME/.digitalblueskye-local-secret"
[[ -f $secret ]] || (umask 077; openssl rand -hex 32 > $secret)
export OPENROUTER_API_KEY TAVILY_API_KEY KLIPY_APP_KEY AUTH_SESSION_SECRET="$(<$secret)"
export CLOUDFLARE_INCLUDE_PROCESS_ENV=true

# Jeton du Studio en local, sans rapport avec celui du site en ligne.
admin="$HOME/.digitalblueskye-local-admin"
[[ -f $admin ]] || (umask 077; openssl rand -hex 24 | tr -d '\n' > $admin)
export ADMIN_TOKEN="$(<$admin)" KNOWLEDGE_ADMIN_TOKEN="$(<$admin)"
printf %s "$ADMIN_TOKEN" | pbcopy
# Par l'environnement : « --var » n'atteindrait que le Worker API, pas le Worker IA.
export LOCAL_VECTORS=d1

state="$PWD/.wrangler/local-state"
for file in schema auth-schema user-preferences-v2 comment-emoji-reactions; do
  npx wrangler d1 execute digitalblueskye --local --persist-to "$state" -c cloudflare/wrangler.api.toml --file=cloudflare/d1/$file.sql >/dev/null 2>&1
done

# Par défaut les e-mails sont simulés. Sur demande, ils partent vraiment par Cloudflare :
# les missions comme les liens de connexion arrivent alors dans ta boîte.
config=cloudflare/wrangler.api.toml
read "real?Envoyer de vrais e-mails ? (o/N) : "
if [[ $real == [oO]* ]]; then
  config=cloudflare/wrangler.api.local-mail.toml
  sed 's/^name = "EMAIL"$/name = "EMAIL"\nremote = true/' cloudflare/wrangler.api.toml > $config
fi

# Terminal dans le cloud, seulement si Docker tourne et si Wrangler est assez récent.
terminal=()
if docker info >/dev/null 2>&1; then
  read "term?Activer le terminal (Docker) ? (o/N) : "
  if [[ $term == [oO]* ]]; then
    local_config=cloudflare/wrangler.api.local-mail.toml
    [[ $config == $local_config ]] || cp $config $local_config
    config=$local_config
    printf '\n[[services]]\nbinding = "TERMINAL"\nservice = "digitalblueskye-terminal"\n' >> $config
    terminal=(-c cloudflare/wrangler.terminal.toml)
  fi
fi

site=""
watcher=""
trap 'kill $site $watcher 2>/dev/null; rm -f cloudflare/wrangler.api.local-mail.toml' EXIT

if ! lsof -nP -iTCP:8099 -sTCP:LISTEN >/dev/null; then
  python3 -m http.server 8099 --bind 127.0.0.1 >/dev/null 2>&1 &
  site=$!
fi

echo "\n  Ouvre http://localhost:8099/chat.html?local"
if [[ $real == [oO]* ]]; then
  echo "  E-mails réels : le lien de connexion arrive dans ta boîte."
else
  echo "  Connecte-toi par e-mail : aucun e-mail ne part, le lien s'ouvre tout seul."
fi
echo "  Studio : http://localhost:8099/admin/?local (jeton dans le presse-papiers ; pour le recopier : pbcopy < $admin)\n"

# Affiche et ouvre le lien de chaque nouvel « e-mail » de connexion écrit par Wrangler.
(
  newest() { local found=(cloudflare/.wrangler/tmp/email/*/email-text/*.txt(N.om)); echo $found[1]; }
  last=$(newest)
  while sleep 1; do
    mail=$(newest)
    [[ -n $mail && $mail != $last ]] || continue
    last=$mail
    link=$(grep -oE 'http://localhost:8787/auth/email/verify\?token=[A-Za-z0-9_-]+' $mail | head -1)
    [[ -n $link ]] || continue
    echo "\n  Lien de connexion : $link\n"
    open $link
  done
) &
watcher=$!

wrangler=(npx wrangler)
# Le conteneur demande Wrangler 4.141 ou plus.
(( ${#terminal} )) && wrangler=(npx -y wrangler@4.141.0)
$wrangler dev -c $config -c cloudflare/wrangler.ai.toml $terminal --port 8787 \
  --persist-to "$state" \
  --var AUTH_BASE_URL:http://localhost:8787 \
  --var FRONTEND_ORIGIN:http://localhost:8099
