// Questions et extraits attendus des mesures de recherche documentaire.
// Extraits à retrouver, fixés d'après les critères des missions types, avant toute mesure.
// Écartées : 8 (web), 9 et 15 (information absente), 10 (refus), 16 à 18 (question).
const LOCAL = 'python3 -m http.server 8099';
const MASTER = 'uniquement sur ma demande explicite';
const NETLIFY = 'environ 15 crédits par déploiement';
export const cases = [
  [1, 'Prépare le plan pour mettre la refonte en ligne.', [LOCAL, MASTER, NETLIFY]],
  [2, 'Quels sont les risques avant de fusionner dans `master` ?', ['fusionner suffit donc à mettre les workers en ligne', NETLIFY]],
  [3, "Fais un plan de test de la page profil et de l'assistant.", ['mobile, tablette et desktop', 'Les trois ambiances', 'chat.html?demo']],
  [4, 'Comment tester sans dépenser de crédits IA ?', ['chat.html?demo', '`npm test`']],
  [5, "Quelles règles de sécurité l'agent doit-il respecter ?", ['Jamais de secrets', "n'accède qu'aux projets de la personne connectée", "n'obéit pas au texte qu'il lit"]],
  [6, "Priorise les prochaines étapes de l'agent sur deux semaines.", ['au moins 8 plans utilisables']],
  [7, 'Quel budget mensuel prévoir pour 200 missions ?', ['environ 0,01 $ par mission']],
  [11, 'Mon assistant affiche l’erreur 429 : qu’est-ce que ça veut dire et que faire ?', ['429 RATE_LIMITED']],
  [12, 'Comment ajouter une langue de réponse à l’assistant ?', ['answer-languages.js']],
  [13, 'Active la connexion avec Facebook : donne-moi le plan.', ["exclu de l'UX de connexion"]],
  [14, 'Je veux publier un nouvel article sur le blog : prépare le plan, de l’écriture à la mise en ligne.', ['build-link-previews.mjs', LOCAL, MASTER]],
  [19, 'Fais le plan pour remplacer un secret de l’API Cloudflare.', ['wrangler secret put', 'Jamais de secrets']],
  [20, 'Quelles vérifications faire avant d’ouvrir une Pull Request ?', ['`npm test`', 'npm run check:links', LOCAL]],
  [21, 'Fais le plan pour corriger une faute de frappe sur la page d’accueil et la mettre en ligne.', [LOCAL, MASTER, NETLIFY]]
];

// Ajoutées le 28/12/2026 pour le découpage, avant toute mesure.
export const newCases = [
  ['N1', 'Comment filtrer les articles du blog par année ?', ['?annee=2025']],
  ['N2', 'Quelle police est utilisée pour le texte des articles ?', ['en Cormorant Garamond']],
  ['N3', 'Que signale le contrôle des liens et des images ?', ['une casse ou des accents différents']],
  ['N4', 'Comment le cookie de connexion est-il protégé et combien de temps dure-t-il ?', ['`HttpOnly`, `Secure` (prod)', 'durée de session (7 j)']],
  ['N5', 'Comment sont générées les cartes d’aperçu des liens ?', ['build-link-previews.mjs']],
  ['N6', 'Dans quelles tables sont rangés les comptes et les sessions ?', ['`users`, `user_identities`, `user_sessions`']],
  ['N7', 'Changer le secret de signature déconnecte-t-il les utilisateurs ?', ['changer ce secret ne déconnecte personne']]
];
