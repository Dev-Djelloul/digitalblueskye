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

// Ajoutées le 28/12/2026 pour le second tri, avant toute mesure.
export const rerankCases = [
  ['R1', 'Quels modèles prennent le relais quand le modèle principal ne répond pas ?', ['GPT-6 Luna et Mistral Small']],
  ['R2', 'Comment les adresses des visiteurs sont-elles protégées dans le back-office ?', ['masquage partiel des emails']],
  ['R3', 'Dans quelle table sont rangés les messages du formulaire de contact ?', ['contact_messages']],
  ['R4', 'Comment régénérer le thème clair du Studio ?', ['build-studio-light.py']],
  ['R5', 'Comment un commentaire de blog est-il modéré ?', ['approved, pending ou hidden']],
  ['R6', 'Combien de fiches affiche chaque carnet par page ?', ['12 fiches par page']],
  ['R7', 'Que faut-il renseigner sur la carte d’une nouvelle inspiration ?', ['`data-slug`, `data-country` et `data-date`']],
  ['R8', 'Comment écouter la musique tout en continuant à parcourir le site ?', ['pages/lecteur.html']],
  ['R9', 'Que dois-je modifier pour ajouter un nouveau morceau ?', ['inspirationPages.entries']],
  ['R10', 'Combien de temps le lien de connexion reçu par email reste-t-il valable ?', ['valable 20 minutes']],
  ['R11', 'Quelle adresse de retour saisir pour l’application GitHub ?', ['https://api.digitalblueskye.com/auth/callback/github']],
  ['R12', 'Où sont enregistrées les préférences de l’assistant ?', ['`user_preferences`']],
  ['R13', 'Que manque-t-il si aucun email de connexion ne part ?', ['le binding ou le domaine ne sont pas prêts']],
  ['R14', 'Que se passe-t-il pour les documents indexés avant le cloisonnement ?', ["restent invisibles tant qu'ils ne sont pas attribués"]],
  ['R15', 'À qui s’adresse l’agent en premier ?', ['product builder junior']],
  ['R16', 'Que ne doit pas faire la première version de l’agent ?', ['travailler en arrière-plan']],
  ['R17', 'En combien de temps l’agent doit-il répondre ?', ['moins de 60 secondes']]
];

// Demandes de plan à plusieurs passages, ajoutées le 28/12/2026 avant toute mesure.
export const hardCases = [
  ['H1', 'Prépare le plan pour ajouter un morceau de musique aux carnets et le mettre en ligne.', ['inspirationPages.entries', 'sitemap.xml', 'uniquement sur ma demande explicite']],
  ['H2', 'Fais le plan pour ajouter une photo de voyage, la tester puis la publier.', ['`data-slug`, `data-country` et `data-date`', 'python3 -m http.server 8099', 'environ 15 crédits par déploiement']],
  ['H3', 'Je configure la connexion par email sur un nouveau domaine : quelles étapes et quels pièges ?', ['wrangler email sending enable', 'EMAIL_FROM_ADDRESS', 'valable 20 minutes']],
  ['H4', 'Plan pour mettre en place la connexion GitHub de bout en bout.', ['https://api.digitalblueskye.com/auth/callback/github', 'wrangler secret put GITHUB_CLIENT_SECRET', 'read:user user:email']],
  ['H5', 'Fais un audit de sécurité du back-office : quelles protections vérifier ?', ['masquage partiel des emails', 'ADMIN_TOKEN', 'Content-Security-Policy']],
  ['H6', 'Comment fonctionne la protection des documents de chaque utilisateur, et que faut-il contrôler ?', ['détermine le propriétaire des documents', "exigent le jeton administrateur", 'rag-owner.sql']],
  ['H7', 'Prépare la revue de l’agent : ses limites, ses critères de réussite et ce qu’il ne doit pas faire.', ['6 étapes au maximum', 'aucune source inventée', 'travailler en arrière-plan']],
  ['H8', 'Plan de correction du thème du Studio, de la modification au déploiement.', ['build-studio-light.py', 'Ne teste pas sur le site en ligne', 'ouvre une Pull Request']],
  ['H9', 'Que faire avant et après la fusion d’une modification du worker IA ?', ['deploy-ai.yml', '`npm test`', 'uniquement sur ma demande explicite']],
  ['H10', 'Explique comment une requête de l’assistant est authentifiée et limitée avant d’atteindre le modèle.', ['AI_WORKER', 'AI_RATE_LIMIT_USER', 'seul le SHA-256 du token']]
];

// Échanges en deux temps (question, puis suite), ajoutés le 29/12/2026 avant toute mesure.
// La suite ne se comprend qu'avec la question précédente.
export const followCases = [
  ['S1', 'Comment mettre la refonte en ligne ?', 'Et combien ça coûte à chaque fois ?', ['environ 15 crédits par déploiement']],
  ['S2', 'Comment fonctionne la connexion par email ?', 'Il reste valable combien de temps ?', ['valable 20 minutes']],
  ['S3', 'Comment configurer la connexion GitHub ?', 'Quelle adresse de retour dois-je saisir ?', ['https://api.digitalblueskye.com/auth/callback/github']],
  ['S4', 'Comment ajouter un morceau de musique aux carnets ?', 'Et pour les moteurs de recherche, je déclare l’adresse où ?', ['sitemap.xml']],
  ['S5', 'Comment est protégé le back-office d’administration ?', 'Et les adresses e-mail qui y apparaissent ?', ['masquage partiel des emails']],
  ['S6', 'Que peut faire l’agent « Chef de projet » ?', 'Et qu’est-ce qu’il ne doit surtout pas faire ?', ['travailler en arrière-plan']],
  ['S7', 'Quels sont les critères de réussite de l’agent ?', 'Et pour la durée ?', ['moins de 60 secondes']],
  ['S8', 'Comment tester le site en local ?', 'Pourquoi pas directement sur la version publique ?', ['les visites consomment des crédits Netlify']],
  ['S9', 'Comment fonctionnent les commentaires du blog ?', 'Quels sont les statuts possibles ?', ['approved, pending ou hidden']],
  ['S10', 'Comment modifier le thème clair du Studio ?', 'Quelle commande je lance après ?', ['build-studio-light.py']],
  ['S11', 'Comment les documents de chaque utilisateur sont-ils séparés ?', 'Et ceux qui existaient avant ?', ['rag-owner.sql']],
  ['S12', 'Quelle limite de messages s’applique à l’assistant ?', 'Et quand on la dépasse, que reçoit-on ?', ['429 RATE_LIMITED']]
];

// Changement de sujet : la question précédente ne doit pas gêner la recherche.
export const changeCases = [
  ['C1', 'Comment mettre la refonte en ligne ?', 'Quelle police est utilisée pour le texte des articles ?', ['en Cormorant Garamond']],
  ['C2', 'Comment fonctionne la connexion par email ?', 'Combien de fiches affiche chaque carnet par page ?', ['12 fiches par page']],
  ['C3', 'Comment ajouter un morceau de musique aux carnets ?', 'Dans quelle table sont rangés les messages de contact ?', ['contact_messages']],
  ['C4', 'Quels sont les critères de réussite de l’agent ?', 'Comment filtrer les articles du blog par année ?', ['?annee=2025']],
  ['C5', 'Comment est protégé le back-office d’administration ?', 'Que signale le contrôle des liens et des images ?', ['une casse ou des accents différents']],
  ['C6', 'Comment tester le site en local ?', 'Quels modèles prennent le relais quand le principal ne répond pas ?', ['GPT-6 Luna et Mistral Small']],
  ['C7', 'Quelle limite de messages s’applique à l’assistant ?', 'Comment régénérer le thème clair du Studio ?', ['build-studio-light.py']],
  ['C8', 'Comment fonctionnent les commentaires du blog ?', 'Où sont enregistrées les préférences de l’assistant ?', ['`user_preferences`']]
];

// Échanges neufs pour la double recherche, ajoutés le 29/12/2026 avant sa mesure.
export const newFollowCases = [
  ['T1', 'Comment les sessions de connexion sont-elles gérées ?', 'Et elles durent combien ?', ['durée de session (7 j)']],
  ['T2', 'À quoi sert le carnet sonore ?', 'Comment l’écouter en continuant à naviguer ?', ['pages/lecteur.html']],
  ['T3', 'Comment ajouter une nouvelle photo de voyage ?', 'Quels attributs faut-il remplir ?', ['`data-slug`, `data-country` et `data-date`']],
  ['T4', 'Qui est le premier utilisateur visé par l’agent ?', 'Et combien coûte une de ses missions ?', ['environ 0,01 $ par mission']],
  ['T5', 'Comment est générée la carte d’aperçu d’un lien ?', 'Que faire après avoir ajouté un article ?', ['build-link-previews.mjs']],
  ['T6', 'Comment fonctionne la connexion avec Google ?', 'Quelles autorisations demande-t-elle ?', ['openid email profile']],
  ['T7', 'Que se passe-t-il quand je pousse sur la branche de production ?', 'Et sur une autre branche ?', ['publie une version non déployée']],
  ['T8', 'Comment les préférences de l’assistant sont-elles sauvegardées ?', 'Y a-t-il aussi une copie dans le navigateur ?', ['dbs_profile_preferences_cache']],
  ['T9', 'Quelles données le site enregistre-t-il dans D1 ?', 'Et pour les consentements ?', ['consent_logs']],
  ['T10', 'Comment fonctionne le filtre des articles par année ?', 'Et la pagination, elle revient quand ?', ['la pagination par 6 reprend']],
  ['T11', 'Comment le worker IA est-il protégé ?', 'Et le jeton d’administration, où doit-il être ?', ['`ADMIN_TOKEN` doit avoir la même valeur']],
  ['T12', 'Comment fonctionne le mode Agent dans l’assistant ?', 'Comment l’essayer sans rien dépenser ?', ['chat.html?demo']]
];

export const newChangeCases = [
  ['D1', 'Comment les sessions de connexion sont-elles gérées ?', 'Que signale le contrôle des liens et des images ?', ['une casse ou des accents différents']],
  ['D2', 'À quoi sert le carnet sonore ?', 'Dans quelle table sont rangés les commentaires des articles ?', ['article_comments']],
  ['D3', 'Comment fonctionne la connexion avec Google ?', 'Combien de fiches affiche chaque carnet par page ?', ['12 fiches par page']],
  ['D4', 'Comment fonctionne le filtre des articles par année ?', 'Comment envoyer les emails de connexion depuis le domaine ?', ['wrangler email sending enable']],
  ['D5', 'Comment est générée la carte d’aperçu d’un lien ?', 'Quelle est la limite de messages par utilisateur ?', ['AI_RATE_LIMIT_USER']],
  ['D6', 'Qui est le premier utilisateur visé par l’agent ?', 'Comment régénérer le thème clair du Studio ?', ['build-studio-light.py']],
  ['D7', 'Que se passe-t-il quand je pousse sur la branche de production ?', 'Quelle police est utilisée pour les articles ?', ['en Cormorant Garamond']],
  ['D8', 'Quelles données le site enregistre-t-il dans D1 ?', 'Comment tester le site en local ?', ['python3 -m http.server 8099']]
];
