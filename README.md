 🌐 Digital Blue Skye – Personal Digital Ecosystem

Bienvenue sur DigitalBlueSkye, mon site web personnel, portfolio professionnel et laboratoire digital.

Ce projet présente mon parcours, mes réalisations, mes articles et mes expérimentations autour du web, de l’intelligence artificielle, de la gestion de projet digital, de l’UX, du contenu et des technologies modernes.

DigitalBlueSkye n’est plus seulement un portfolio statique : c’est un écosystème évolutif qui combine front-end, blog, assistant IA, backend serverless, base de données Cloudflare D1 et back-office d’administration.

⸻

👨‍💻 À propos de moi

Je m’appelle Djelloul ABID.

Passionné par le web, le digital, l’intelligence artificielle et la création de projets utiles, j’ai conçu et développé DigitalBlueSkye avec l’aide de l’IA, tout en consolidant progressivement mes compétences techniques et méthodologiques.

Mon parcours m’a amené à explorer plusieurs dimensions du numérique :

* intégration web ;
* développement front-end ;
* design d’interface ;
* WordPress et CMS ;
* UX/UI ;
* gestion de projet digital ;
* méthodes agiles ;
* stratégie éditoriale ;
* automatisation et intelligence artificielle ;
* architecture serverless.

Je poursuis actuellement une formation de Chef de projet digital, avec l’objectif de renforcer ma capacité à piloter des projets numériques complets, de la phase de cadrage jusqu’à la livraison.

⸻

🚀 Vision du projet

DigitalBlueSkye est pensé comme un espace hybride :

* un portfolio professionnel pour présenter mes projets ;
* un blog digital pour publier des articles, analyses et réflexions ;
* un laboratoire IA pour expérimenter un assistant intelligent intégré au site ;
* un socle technique évolutif avec backend, base de données et back-office ;
* un support de progression dans mon parcours vers le métier de Chef de projet digital.

Ce site me permet de documenter mon évolution, de tester des idées, de produire du contenu, d’expérimenter des fonctionnalités et de construire progressivement un véritable environnement digital personnel.

⸻

💼 Projets et contenus présentés

Le site regroupe plusieurs types de contenus et réalisations :

* 🎨 Sites vitrines réalisés en HTML5, CSS3 et JavaScript ;
* ⚙️ Interfaces web dynamiques et composants interactifs ;
* 📱 Pages responsive optimisées pour mobile, tablette et desktop ;
* 🔧 Intégrations à partir de maquettes Figma ;
* 🧭 Projets réalisés dans le cadre de ma formation Chef de projet digital ;
* 📝 Articles de blog sur les tendances digitales, l’IA, le RGPD, l’UX, la transformation numérique et les sujets émergents ;
* 🤖 Assistant IA intégré au site ;
* 🛠️ Back-office d’administration pour gérer les données du site.

⸻

🤖 Assistant IA intégré

DigitalBlueSkye intègre une fenêtre de chatbot IA connectée à un backend Cloudflare Worker.

L’architecture permet de faire transiter les requêtes de l’utilisateur par un Worker serverless avant d’interroger un fournisseur de modèle IA, notamment via OpenRouter.

Modèles utilisés via OpenRouter : Claude Haiku 5.5 en principal, puis GPT-6 Luna et Gemini 3.5 Flash-Lite en repli. La réflexion des deux premiers est coupée pour garder des réponses rapides et peu coûteuses (`samplingParams` dans `cloudflare/modelRouter.js`).

L’objectif est d’expérimenter progressivement un assistant capable de :

* répondre aux visiteurs ;
* accompagner la navigation ;
* présenter les projets ;
* fournir des informations contextuelles ;
* évoluer vers un agent IA plus structuré.

Le système prévoit également une logique de journalisation technique afin de mieux comprendre les erreurs éventuelles, notamment les échecs d’appel à OpenRouter.

⸻

🗄️ Backend et base de données

Le site utilise une architecture serverless basée sur Cloudflare Workers et Cloudflare D1.

Architecture générale :

Site Netlify
→ Scripts front-end
→ Cloudflare Worker digitalblueskye-api
→ Binding D1 env.DB
→ Cloudflare D1 digitalblueskye

La base de données Cloudflare D1 permet de stocker plusieurs types de données :

Table	Fonction
article_comments	Commentaires des articles de blog
contact_messages	Messages envoyés via le formulaire de contact
consent_logs	Historique des consentements utilisateurs
ai_assistant_events	Événements et logs liés à l’assistant IA

⸻

💬 Système de commentaires

Le blog dispose d’un système de commentaires relié à Cloudflare D1.

Fonctionnalités principales :

* ajout de commentaires sur les articles ;
* réponses à des commentaires via parent_id ;
* statut de modération avec approved, pending ou hidden ;
* réactions et compteurs ;
* stockage des métadonnées techniques nécessaires à la modération.

La table principale utilisée est :

article_comments

La colonne contenant le texte du commentaire est :

message

⸻

🔐 Back-office d’administration

**Digital Blue Skye Studio** (`admin/index.html`) pilote le site et l’assistant.

* **Suivi** : score de maturité, activité jour par jour (calendrier façon GitHub, nombre de contributions au survol), sessions, modèles, temps de réponse et erreurs ;
* **Données** : conversations, documents, sources de recherche, exports, commentaires, messages de contact et consentements ;
* **Journaux en clair** : chaque événement technique est traduit en français, le code d’origine restant visible ;
* **Habillage** : thème sombre ou clair et trois ambiances (Ciel, Aurore, Calme), au choix en bas du menu.
* **Menu** : replié, il s’ouvre au survol ; l’épingle le garde ouvert (sur écran tactile, il se replie au clic).

Le thème clair (`admin/studio-clair.css`) est généré : après une modification des couleurs de `admin/index.html`, lancer `python3 scripts/build-studio-light.py`.

L’onglet **Paramètres** affiche en lecture seule l’état des outils (fonctionne, désactivé, non vérifiable ici, absent) et les outils proposés mais pas encore développés.

L’accès opérationnel est protégé par un token administrateur configuré côté Cloudflare Worker via ADMIN_TOKEN.

Les sources que la page peut charger ou appeler sont listées dans `netlify.toml` (`Content-Security-Policy`), et la mise en cadre est interdite. Chart.js est verrouillé par une empreinte : changer de version demande de mettre à jour l’empreinte et l’adresse dans les deux fichiers.

⸻

🔒 Sécurité et confidentialité

Le projet prend progressivement en compte plusieurs enjeux liés à la sécurité et à la protection des données :

* protection des routes d’administration par token ;
* absence de route SQL libre côté front-end ;
* limitation des tables exportables ;
* non-exposition de la table technique sqlite_sequence ;
* masquage partiel des emails et adresses IP dans l’interface admin ;
* conservation des logs de consentement ;
* séparation entre front-end public, backend Worker et base D1.

Certaines données techniques peuvent être collectées pour assurer le bon fonctionnement du site, la modération, la sécurité ou la traçabilité des consentements.

⸻

🛠️ Technologies utilisées

Front-end

* HTML5
* CSS3
* JavaScript ES6+
* Responsive design
* Bootstrap
* Intégration de maquettes
* Interfaces autonomes HTML/CSS/JS

CMS et design

* WordPress
* Figma
* Gamma
* Design responsive
* UX/UI

Backend et cloud

* Cloudflare Workers
* Cloudflare D1
* Wrangler
* Netlify
* API serverless
* Variables d’environnement et secrets

IA et automatisation

* OpenRouter
* Assistant IA intégré
* Logs d’événements IA
* Expérimentations autour des agents conversationnels

Méthodologies

* Git / GitHub
* Méthodes agiles
* SCRUM
* Kanban
* Documentation projet
* Cadrage fonctionnel
* Recette et amélioration continue

⸻

🎯 Objectifs du projet

DigitalBlueSkye poursuit plusieurs objectifs :

* centraliser mes travaux dans un espace clair et professionnel ;
* montrer mon évolution dans les métiers du digital ;
* démontrer mes compétences en conception, intégration, développement et pilotage de projet ;
* publier des articles liés aux tendances digitales ;
* expérimenter l’intégration d’un assistant IA dans un site personnel ;
* construire un backend serverless simple, évolutif et administrable ;
* mettre en place un back-office pour gérer les données du site ;
* relater mes inspirations, mes apprentissages et mes voyages ;
* faire évoluer progressivement le site vers une plateforme personnelle plus complète.

⸻

📁 Structure fonctionnelle du projet

Structure simplifiée :

DigitalBlueSkye
├── admin/
│   └── index.html
├── blog/
│   └── digital/
├── cloudflare/
│   ├── worker-api.js
│   ├── worker-openrouter.js
│   ├── wrangler.api.toml
│   └── d1/
├── scripts/
├── styles/
├── assets/
└── pages/

⸻

🪪 Héro de l’accueil

À gauche : le titre signature, la promesse (le segment en dégradé est balisé `hero-accent`) et deux boutons (vers les produits et la page Contact). À droite : une carte avec l’avatar, la disponibilité, le nom, le rôle et les liens vers les trois fiches produit (une seule colonne sur mobile). Les textes sont dans la clé `home` de `translations/fr.json` et `en.json` ; la disponibilité (« janvier 2027 ») est à mettre à jour à la main. Le ciel de constellations dépasse le premier écran. Le titre et la promesse arrivent mot par mot (`scripts/hero-words.js`), sans animation si le visiteur a réduit les mouvements.

⸻

⭐ Produits en vedette

IAeVolution, VelocityLaunch et Almageste forment la section « Mes produits Web », en tête de l’accueil et de la page Projets ; le reste est présenté sous « Mes projets personnels ». Sur la page Projets, la grille masque les trois produits tant qu’aucun filtre n’est actif ; dès qu’on filtre (ou via un lien partagé filtré), la section produits est masquée et la grille les inclut sous « Tous mes projets ». Ils ne sont pas dans la galerie défilante de l’accueil.

* chaque capture défile en continu (aller-retour) ; elle se met en pause au survol ou avec le bouton ⏸ ; avec « réduire les animations », elle se fait défiler à la main. La durée se règle par `--scroll-duration` sur l’image ;
* captures en 1200 px de large : `iaevolution-tour.webp` (boussole, assistant, parcours, explorateur, tableau de bord, comparateur de modèles et veille ; refaite le 27/12/2026 depuis le site actualisé, avec son nouveau logo et son en-tête en quatre rubriques), `velocity-launch-page.webp` (page d’accueil en pleine hauteur, refaite le 26/12/2026 depuis la version « en quelques clics ») et `almageste-tour.webp` (six écrans empilés) ;
* les textes sont dans la clé `products` de `translations/fr.json` et `en.json` ; le bloc HTML existe dans `index.html` et `pages/projects.html` (modifier les deux). Dans la grille, les produits portent l’attribut `data-featured`.

⸻

🎓 Parcours et certifications

Sur l’accueil, la section « Parcours & Certifications » affiche deux cartes séparées (OpenClassrooms, Studi), côte à côte puis empilées sous 768 px. Chaque carte montre son visuel net en fond (`assets/images/backgrounds/`, balise `<img>` chargée en différé) et, en bas à gauche, le titre (logo + nom) dans une pastille vitrée ; toute la carte est un lien vers la formation. Le détail des diplômes et des compétences n’est plus affiché sur l’accueil : il reste dans `trust.cert1Desc` et `trust.cert2Desc` des fichiers de traduction. Pour changer un visuel : remplacer le fichier ou modifier la source de l’`<img>` dans `index.html` (classes `trust-school-card`, `trust-school-bg`, `trust-school-title`).

⸻

🤖 Bouton de l’assistant déplaçable

Le bouton robot se déplace n’importe où sur la page, sur ordinateur, tablette et mobile : on le fait glisser (au-delà de 8 px de mouvement), la fiche (poignée) disparaît alors et il ne reste qu’un petit bouton rond. Un simple appui ouvre toujours l’assistant, un glissement ne l’ouvre pas. Déposé à moins de 48 px du bord gauche ou droit (un halo s’allume sur ce bord pendant le geste), il redevient la fiche d’origine collée à ce bord, à la hauteur choisie ; à gauche, la fiche est inversée (coins arrondis et flèche). Elle se range au-dessus ou en dessous de l’onglet de la carte de visite s’il occupe déjà ce bord. **Aucune position n’est conservée** : à chaque chargement ou changement de page, sur un écran de 1024 px ou plus, la fiche arrive dépliée au bord droit (à la hauteur du titre sur l’accueil, à mi-hauteur ailleurs). Le code est dans `setupLauncherDrag` de `scripts/ai-assistant.js` ; la position passe par les variables CSS `--ai-fab-left`, `--ai-fab-top` et `--ai-dock-top`, et le bord par l’attribut `data-ai-edge` de `<html>`.

⸻

🪪 Carte « Construisons ensemble » réductible en onglet ou en bulle

La carte « Construisons ensemble » de l’accueil (`#hero-card`, ex-« carte de visite ») se réduit de deux façons. Le bouton « réduire » (rond, en haut à droite de la carte) la range dans un **onglet vertical** collé au bord gauche ou droit de l’écran (à gauche et, tant que rien n’a été déplacé, à la hauteur du titre) : la colonne de texte du héro se recentre en douceur, et un clic sur l’onglet fait glisser la carte à côté de lui, comme un tiroir (fermé par un clic à l’extérieur, par Échap ou en recliquant sur l’onglet). On peut aussi faire glisser la carte (souris, ou doigt depuis l’avatar, au-delà de 8 px) ou l’onglet : ils deviennent une **bulle avatar** déplaçable partout dans la page, et un clic sur la bulle ouvre la carte en fiche flottante. Déposée à moins de 48 px d’un bord (un halo s’allume sur ce bord pendant le geste), la bulle redevient un onglet collé à ce bord, à la hauteur choisie ; il se range au-dessus ou en dessous de la fiche de l’assistant si elle occupe déjà ce bord. Le bouton rond en haut à droite de la carte réduite la remet dans le héro (son libellé n’apparaît qu’en infobulle). Au clavier : Entrée ouvre la carte ; sur l’onglet, haut et bas le font glisser le long du bord et gauche et droite le changent de bord ; sur la bulle, les flèches la déplacent (Maj pour aller plus vite). **Aucun état n’est conservé** : à chaque chargement, à partir de 1024 px, la carte repart en onglet au bord gauche, centré sur le bloc « titre + promesse » (variable CSS `--hero-anchor-y`), face à la fiche de l’assistant ; sous 1024 px, elle reste dans le héro. Sur l’accueil, à partir de 1024 px, la section « Mes produits » garde une marge latérale d’au moins 70 px (variable `--home-side-gap` de `body.home-page`) pour ne frôler ni l’onglet, ni la fiche de l’assistant, ni le bouton « retour en haut ». Le bouton « Prendre rendez-vous » (`.hero-card-booking`, libellés `home.booking` et `home.bookingHint`, logo `assets/images/logo/google-calendar-logo.svg`) ouvre, dans un nouvel onglet, la page de réservation Google Agenda (lien de partage public, dans le `href` de `index.html`) ; aucun script tiers n’est chargé. La page Contact affiche cette page de réservation ouverte dès l’arrivée (iframe réduite à 85 %, dans la langue du site via `scripts/contact-booking.js`), à côté du formulaire et de son visuel (affiché en entier) ; les deux s’empilent sous 1024 px. Google peut donc déposer des cookies sur cette page sans clic préalable. La disponibilité affichée est la clé `home.availability`. Le code est dans `scripts/hero-card.js` (chargé par `index.html` seulement), les styles dans le bloc « CARTE DE VISITE RÉDUCTIBLE » en fin de `styles/style.css` (la hauteur de l’onglet est la variable `--hc-tab-h`, lue aussi par le script) et les libellés dans `home.cardCollapse`, `home.cardBubble`, `home.cardTab` (nom de l’onglet : « Construisons ensemble » / « Let's build together », avec une apostrophe droite : l’apostrophe typographique laisse un trou dans le texte vertical) et `home.cardDock`. La bulle, l’onglet et la carte réduite sont rattachés au `body`, car le héro crée son propre empilement et les sections suivantes passeraient par-dessus.

Les titres principaux partagent la même hauteur sous le header, la même taille et le même espace avant le sous-titre (variables `--page-title-offset`, `--page-title-size` et `--page-subtitle-size` de `styles/style.css`). Font exception les pages où une image précède ou accompagne le titre (fiches projets, carnets détaillés, À propos) : seule la taille y est commune.

⸻

⬆️ Bouton « retour en haut »

Le bouton `.scroll-to-top` (créé par `scripts/scroll-to-top.js` si la page ne le contient pas) est centré sur l’axe de l’onglet de la carte (`right: calc((var(--hc-tab-w) - 40px) / 2)`), donc dans la même colonne que lui. Sur les 220 derniers pixels de défilement, le script règle les variables `--stt-t` (0 à 1) et `--stt-target` : le bouton descend alors sous le filet du pied de page et se centre sur la hauteur du badge Flow Music (`.footer-flow`). Sans badge, il garde sa position habituelle.

⸻

🏷️ Infobulles et libellés d’accessibilité

Le site s’affiche en **anglais** à la première visite ; le drapeau passe en français, et ce choix est mémorisé (`language`). La valeur par défaut est posée au chargement de `scripts/translator.js` (et dans `chat.html` et `profile.html`, qui ne le chargent pas).

Les attributs `title` et `aria-label` écrits en dur (HTML ou scripts) sont traduits par `scripts/translator.js` grâce à la clé `tooltips` de `translations/en.json` (texte français d’origine → anglais) et de `translations/fr.json` (texte anglais d’origine → français). Un texte absent du dictionnaire reste inchangé, et les boutons de langue (`.lang-button`) sont volontairement écrits dans la langue de destination. Pour un nouveau libellé : l’ajouter dans `tooltips`, ou utiliser `data-i18n-title` / `data-i18n-aria-label` avec une clé. `chat.html`, `profile.html` et `admin/` ne chargent pas le traducteur : leurs libellés y sont gérés à la main.

⸻

🔤 Typographie

Les titres utilisent Inter (`--font-title`, dont la promesse de l’accueil) et les textes Google Sans (`--font-body`). Les noms des trois produits web s’affichent avec leur wordmark (`.wordmark`, images dans `assets/images/projects/logos/`) ; seul le titre signature « Digital Blue Skye AI » de l’accueil utilise Changa One (`--font-signature`).

⸻

🔗 Partage de sélections de projets

La page des projets (`pages/projects.html`) permet de partager une sélection filtrée :

* les filtres actifs sont gardés dans l’adresse : `?filtre=ia,react` (identifiants indépendants de la langue) ;
* des liens courts redirigent vers une sélection : `/ia`, `/fullstack`, `/react`, `/cloud`, `/cartes`, `/formation` (pages de redirection `*/index.html` + `scripts/short-link.js`, qui conservent les paramètres `pour` et `utm_*`) ;
* `?pour=Acme&poste=Développeur full-stack` affiche un message d’accueil personnalisé, avec une phrase d’explication selon la sélection, la disponibilité et les boutons « Me contacter » et « Télécharger mon CV » (CV dans la langue du visiteur) ; le bouton « Partager » ajoute aussi `utm_source=candidature&utm_campaign=<nom>` pour repérer la visite dans GA4 (uniquement si le visiteur accepte la mesure d’audience) ;
* le sélecteur de vue (icônes à droite de la barre de filtres) bascule entre les cartes et une liste compacte, façon Finder ; le choix est mémorisé dans le navigateur (`localStorage.projectsView`) ;
* au survol (appareils à souris), la carte dévoile toute la capture du projet ; en vue Liste, la vignette ouvre un aperçu agrandi (environ les deux tiers de l’écran) (`#projects-hover-preview`) ;
* chaque carte indique son origine (Projet personnel · Product Builder, OpenClassrooms, Studi) et sa date (mois et année, d’après la création du dépôt GitHub ; la balise `<time datetime>` de la carte est la source du tri) ;
* la vue Liste affiche un projet par ligne (vignette, titre et compétences, origine et date, étoile) ;
* un menu de tri (chronologique, plus récents, A → Z) réordonne les cartes ; les options OpenClassrooms, Studi et Product Builder sont de vrais filtres : ils se combinent avec les étiquettes et le calendrier (intersection), s’affichent en pastille et se retrouvent dans les liens partagés (`?origine=studi`) ; le tri choisi est mémorisé (`localStorage.projectsSort`) ;
* une étoile sur chaque carte ajoute le projet aux favoris (mémorisés dans ce navigateur, `localStorage.projectsFavorites`, jamais dans les liens partagés) ; le bouton étoile de la barre d’outils n’affiche que les favoris ;
* un calendrier (bouton à côté du tri) filtre les projets par mois ou par année : la grille se construit seule d’après les dates des cartes (l’année suivante est toujours affichée), les mois sans projet sont grisés, et le survol d’un mois (ou le focus clavier) affiche une infobulle avec les vignettes de ses projets : un clic sur une vignette ajoute (ou retire) ce seul projet au filtre (`?projets=slug,slug`, accessible au clavier, combiné aux mois choisis par union), et la sélection est gardée dans l’adresse (`?mois=2026-07,2026-09`) et dans les liens partagés ;
* la fenêtre « Partager » génère un QR code (SVG téléchargeable) avec `scripts/qr-code.js`, un générateur sans dépendance (limite : 213 octets) testé par `node --test tests/qr-code.test.mjs`.

⸻

⚙️ Déploiement

Le front-end du site est hébergé sur Netlify :

https://digitalblueskye.com

Le backend est hébergé sur Cloudflare Workers :

digitalblueskye-api (API) et digitalblueskye-ai (assistant IA)

La base de données utilisée est Cloudflare D1 :

digitalblueskye

⸻

🔗 Liens utiles

* Mon profil LinkedIn
* Mon GitHub
* Me contacter

⸻

🧭 Évolution prévue

Déjà en place : connexion par compte (e-mail, Google, GitHub, Facebook), assistant IA avec projets, documents et mode Agent, recherche web, exports et refonte du back-office.

Prochaines évolutions possibles :

* gestion des rôles administrateur ;
* événements du mode Agent visibles dans le back-office ;
* enrichissement du blog ;
* optimisation SEO ;
* renforcement RGPD ;
* documentation technique plus détaillée.

⸻

📐 Espace avant le pied de page

L’espace entre le contenu de chaque page et le pied de page est piloté par la variable CSS `--footer-gap` (80 px sur ordinateur, 56 px sous 768 px), appliquée en bas de la balise `main`. Le dernier bloc d’une page ne doit pas ajouter sa propre marge basse.

🙏 Remerciements

Merci pour votre visite.

DigitalBlueSkye est à la fois mon portfolio, mon carnet de bord, mon terrain d’expérimentation et mon espace de progression dans l’univers du digital ! 

### Assistant IA et profil : habillage « Ciel »

`chat.html` a son propre habillage : `styles/assistant.css` (mise en page) et `scripts/assistant-ui.js` (accueil, suggestions, icônes). Il couvre la conversation, la bibliothèque, les projets et les paramètres. Barre latérale fermée, le survol de son symbole ou du bord gauche la montre en entier en décalant la page et un clic l'épingle ; l'avatar, visible seulement dans cette barre, ouvre le menu du compte. Dans les réponses, tableaux et blocs de code partagent la même carte ; `scripts/code-highlight.js` colore le code et le protège des nettoyages de texte (indentation, `liste[1]`). Les confirmations et saisies passent par `scripts/sky-dialog.js` (`DBSDialog.confirm`, `prompt`, `projectIcon`), jamais par les fenêtres du navigateur. L’icône d’un projet se choisit avec le sélecteur du blog (`reaction-picker.js`, option `icon`) : emojis, emojis animés, stickers et GIF KLIPY, sans publicité. `profile.html` reprend le même langage avec `styles/profile.css` : barre latérale, douze sections et barre d'enregistrement. Dans l'assistant, l'avatar ouvre la même barre latérale (`scripts/dbs-auth.js`). La section « Langue » règle la langue de l'interface (français ou anglais) et celle des réponses (149 langues, plus le bilingue FR/EN). La liste vit dans le seul fichier `scripts/answer-languages.js`, lu par la page profil et par les workers (`cloudflare/answerLanguages.js`) : pour ajouter une langue, on y ajoute une ligne. Les workers la reprennent au prochain déploiement. La section « Connexions » réunit les comptes Google. L'ancienne adresse `#history` ouvre la section « Sécurité ».

Les trois ambiances (Calme, Ciel, Aurore) se choisissent dans Profil → Apparence et valent pour l'assistant et le profil. Leurs couleurs sont dans `styles/ambiance.css` ; `scripts/ambiance.js` mémorise le choix (`dbs_ambiance`, Ciel par défaut) et gère le thème « Système ». Les autres pages ne chargent pas ces fichiers.

Pour tester sans consommer de crédits IA : <http://localhost:8099/chat.html?demo>. Les réponses sont factices et aucun appel ne part vers les serveurs (`scripts/assistant-demo.js`, actif en local seulement).

### Recherche web

Le bouton globe autorise le web à chaque question, quels que soient les mots (un crédit Tavily par recherche). Avant de chercher, la Discussion écrit sa requête avec la conversation (`cloudflare/webQuery.js`, un appel au modèle rapide) et ne cherche rien pour une excuse, un merci ou une politesse ; ni clé ni adresse e-mail ne partent chez Tavily. Une relance comme « vas-y » cherche la question précédente. Sans le globe, elle ne cherche que sur demande explicite ou information datée. En Discussion comme en mission, seules les pages citées dans la réponse apparaissent dans les sources. Pour vérifier avec le vrai modèle : `OPENROUTER_API_KEY=… TAVILY_API_KEY=… node cloudflare/webReal.mjs` rejoue six tours d’une conversation type (quelques centimes et jusqu’à 4 crédits Tavily ; `WEB_MODE=factice` pour un essai sans clé).

### Mémoire persistante

L'assistant mémorise automatiquement les faits durables tirés de tes seuls messages (jamais des documents ni des réponses) et l'affiche sous la réponse (« Mémorisé : … », avec Annuler et Modifier). Un fait sur la personne vaut partout, un fait de projet reste dans le projet. Profil › Mémoire permet de choisir « automatiquement », « me demander avant » ou « rien », de tout corriger ou effacer, d'apprendre des anciennes discussions (un appel par lot d'environ 6000 caractères, après confirmation) et de tenir ta bio (table `ai_bios`, 50 000 caractères au plus, lue à chaque demande), réécrite automatiquement tant que tu ne l'as pas écrite toi-même. Souvenirs (table `ai_memories`, 1000 au plus, 100 envoyés par demande) et bio sont transmis en Discussion et en Agent comme des données, jamais des consignes. Ce qui ressemble à un mot de passe ou à une clé est refusé (filtre par motifs, pas infaillible). Chaque message utile coûte un appel au modèle rapide ; 200 par heure et par compte (`AI_RATE_LIMIT_MEMORY`). Voir [docs/MEMOIRE_PERSISTANTE.md](docs/MEMOIRE_PERSISTANTE.md).

L'onglet « Mémoire » d'un projet réunit ses « Notes du projet » (texte libre, inchangé) et ses souvenirs, à ajouter, modifier ou effacer sur place ; ceux de tous les projets y sont rappelés.

### Tests

`npm test` lance tous les tests (`cloudflare/` et `tests/`), sans réseau ni crédits IA. Le code de sortie vaut 1 dès qu’un test échoue. Node 22 ou plus récent est nécessaire.

### Garde-fous de dépense

Par jour (heure de Paris) et réglables dans `cloudflare/wrangler.api.toml` : 5 $ tous comptes confondus (`AI_DAILY_BUDGET_USD`), 20 missions par compte (`AI_MISSIONS_PER_DAY`, 100 pour les comptes reconnus avec `AI_MISSIONS_PER_DAY_OWNER`) et 200 messages de discussion (`AI_MESSAGES_PER_DAY`), en plus de la limite horaire. Une mission réserve 0,05 $ puis compte son coût réel ; un message de discussion compte pour 0,01 $ (`cloudflare/spendGuard.js`, table `ai_spend`). Le tri des demandes, la mémoire et les embeddings n'entrent pas dans ce total : garde aussi une limite sur la clé OpenRouter.

### Missions planifiées

Profil › Missions planifiées : chaque jour, chaque semaine ou une fois, à une heure de Paris, 5 par compte. Le Worker API passe toutes les heures (`[triggers]`), joue au plus 5 missions par passage (les suivantes au passage d'après), garde les 20 derniers résultats et les envoie par e-mail si demandé. En arrière-plan l'agent lit seulement : ni tâche, ni fichier, ni rendez-vous, ni action, ni question (`cloudflare/scheduledMissions.js`). En local, le déclencheur horaire ne part pas seul : utilise « Lancer maintenant ». L'application Google est « En production » mais non validée : écran d'avertissement à la connexion, 100 utilisateurs au plus pour les accès Gmail et agenda. Un compte relié quand elle était en mode « Test » doit être relié à nouveau, sinon son accès expire au bout de 7 jours.

### Agent « Chef de projet » (en construction)

`cloudflare/agentLoop.js` contient la boucle (le modèle choisit un outil, lit le résultat, puis continue ou répond) et `cloudflare/agentTools.js` ses outils. Il n'y a pas de mode à choisir : un petit appel au modèle trie chaque demande (`cloudflare/agentRouter.js`, 200 par heure et par compte, essai réel : `node cloudflare/agentRouterBench.mjs`) ; sans réponse, les tournures reconnues prennent le relais (`scripts/agent-intent.js`). La réponse d'une mission s'écrit au fil de l'eau, et un fichier ou une adresse cités sans avoir été lus sont signalés « à vérifier » (`cloudflare/unverifiedNames.js`). Sinon, ou si la mission est refusée, la discussion répond. Hors projet, elle cherche dans tous les documents du compte. Le texte d'un fichier joint est transmis à la mission (12 000 caractères au plus) ; une image reste traitée par la discussion. `POST /ai/agent` (API) est ouvert à tout compte connecté, sur ses seuls documents. Les actions sur les sites restent réservées aux comptes reconnus, c'est-à-dire ayant ouvert `chat.html` une fois dans l'onglet connecté à `/admin` (table D1 `agent_owners`). La mention que rien n'a été modifié n'est ajoutée que si la demande est d'agir. La requête porte `objective`, `projectId` et, en option, `projectMemory` ; la recherche porte sur les documents indexés de ce compte, dans les quotas décrits plus bas. La recherche web (Tavily, deux requêtes au plus) reste éteinte sauf si la demande contient `"searchWeb": true`, ce que fait le bouton globe du mode Agent ; `cloudflare/agentWebGuard.js` bloque une requête qui recopie un passage du projet ou contient une adresse, un numéro ou une clé, mais pas un nom isolé. Dans `chat.html` (`scripts/agent-mode.js`), les étapes arrivent en direct (`"stream": true`, flux SSE) et la mission peut être arrêtée. Pour l'essayer sans serveur ni crédits : `chat.html?demo` en local, puis une discussion dans un projet. Pour le voir tourner avec un modèle simulé, sans réseau ni crédits : `node cloudflare/agentDemo.mjs`. Une mission planifiée peut être cochée « en équipe » (`cloudflare/agentTeam.js`) : un chef la découpe en 2 ou 3 enquêtes, jouées en parallèle en lecture seule (arrêt de chaque agent vers 0,10 $, dépassable d'un appel ; 0,497 $ constaté au total sur une veille web), puis un rédacteur réunit les rapports ; elle coûte plusieurs fois plus qu'une mission seule. Sous chaque résultat de mission : export Markdown, HTML, PDF (par l'impression) et Word (`.doc`), et un clic sur une source de document l'ouvre avec le passage lu surligné. `cloudflare/agentModel.js` la relie à Claude Sonnet 5.6 pour les missions (le tri reste sur Haiku 5.5 ; secret ou variable `AGENT_MODEL` pour changer) (OpenRouter), avec un coût plafonné à 0,25 $ par mission, 8 étapes, 12 appels d'outils et 3 minutes. La mission reçoit les 8 derniers messages de la conversation et peut ajouter des conseils généraux, annoncés comme tels. Essai réel sur les documents du dépôt, qui consomme des crédits : `OPENROUTER_API_KEY=… node cloudflare/agentReal.mjs`, avec `TAVILY_API_KEY=…` en plus pour le web (ne jamais enregistrer la clé dans le dépôt). Cet essai utilise la même recherche par sens que l'assistant en ligne (`cloudflare/senseSearch.mjs`), avec le compte Cloudflare connecté dans Wrangler ; `AGENT_SEARCH=mots` revient à la recherche par mots, et `AGENT_SEARCH=factice` évite l'appel à Cloudflare. Avant le premier appel au modèle, le code cherche lui-même les mots de la demande dans les documents, et un passage relu garde son numéro de source. S'il manque une information essentielle, l'agent met la mission en pause et pose une seule question (`ask_user`, dans `agentLoop.js`) ; la réponse relance une mission complète, avec son propre plafond de coût. En démo, « Supprime les anciens documents » déclenche une question factice. Chaque mission (étapes, passages trouvés, durée, coût) est gardée dans sa conversation et listée dans l'onglet « Missions » du projet (`scripts/agent-missions.js`) ; elle suit donc la synchronisation, la sauvegarde et la suppression de la conversation. L'export d'un plan (Markdown, HTML, PDF, Word) ajoute un titre, le projet, la date et les seules sources citées, numérotées dans l'ordre. « Ajouter aux tâches » transforme les actions du plan en liste à cocher dans l'onglet « Tâches » du projet, synchronisée avec le compte (colonne `ai_projects.tasks`, créée par l'API à son premier appel).

**Il produit (étape B)** : sur demande, l’agent prépare des tâches (`create_tasks`, 20 au plus, dans un projet) et des fichiers `.md`, `.txt` ou `.csv` (`create_file`, 3 au plus, `cloudflare/agentProduce.js`). Le serveur n’écrit rien : des boutons sous la réponse ajoutent les tâches au projet, téléchargent le fichier ou le gardent parmi les sources, sans remplacer un document du même nom. L’onglet « Tâches » s’exporte en MD, HTML, PDF et Word. Une copie de chaque export (jusqu’à 1,4 Mo) est gardée en base (`export_files`) pour le retélécharger depuis le Studio ; elle est effacée avec l’export. Dans le Studio, la fiche d’une conversation permet de l’archiver (masquée de la liste, case « Archivées »), de la dupliquer (la copie compte dans les statistiques), de la partager (texte copié, sans lien public) ou de la supprimer.

Pour essayer le mode Discussion sur les mêmes documents, `cloudflare/discussionReal.mjs` fait tourner le vrai worker sur l'ordinateur, sans rien déployer : `OPENROUTER_API_KEY=… node cloudflare/discussionReal.mjs "demande"` (consomme des crédits ; `TAVILY_API_KEY=…` en plus pour le web, `DISCUSSION_MEMORY=…` pour la mémoire du projet). `DISCUSSION_MODE=factice` simule le modèle, le web et les vecteurs, sans clé ni réseau. Les planificateurs, dont le réglage en ligne n'est pas visible, sont supposés allumés ; `DISCUSSION_PLANNERS=non` les éteint. Le modèle de secours de Cloudflare est désactivé.

Pour comparer la recherche par mots du banc d'essai à la recherche par sens de l'assistant en ligne et à une fusion des deux, sur 14 missions et sans modèle de langage : `node cloudflare/searchCompare.mjs` (vecteurs factices, hors ligne) ou, avec `--reel`, les vrais vecteurs de Cloudflare Workers AI (compte connecté dans Wrangler). Rien n'est déployé, ni D1 ni Vectorize ne sont touchés.

Fichiers joints à un message : quand leur texte est lisible, ils sont aussi indexés, dans le projet actif ou sinon dans la bibliothèque, et se retirent depuis la Bibliothèque. Aucun document existant n'est remplacé.

**Essayer sur son ordinateur avec le vrai serveur** : `zsh cloudflare/local.sh` (demande d'abord s'il faut utiliser les vrais modèles : sinon, réponses factices sans clé ni dépense, via `cloudflare/simulate.js` ; avec `o`, la clé OpenRouter puis Tavily ; KLIPY est facultative), puis ouvrir http://localhost:8099/chat.html?local et se connecter par e-mail : le lien, qui n'est pas envoyé, s'ouvre tout seul. La base et l'index des documents sont locaux, sans rapport avec la production ; les vecteurs de Cloudflare restent réels, les modèles aussi quand on les demande. Le Studio (http://localhost:8099/admin/?local) montre alors les données locales, avec un jeton propre à l'ordinateur, copié dans le presse-papiers au lancement ; un bandeau dit s'il lit le local ou la production. En répondant `o` à « Envoyer de vrais e-mails ? », les e-mails (missions et liens de connexion) partent réellement par Cloudflare ; sinon ils restent simulés. `?local=0` revient à la normale, `?demo` reste la démonstration sans serveur.

Questions de suivi : en mode Discussion, les documents sont cherchés avec la demande seule et avec la demande précédée de la question d'avant, puis les deux résultats sont mêlés (`cloudflare/knowledge/sources/ragSource.js`, mesure : `node cloudflare/followCompare.mjs --reel`, voir `docs/RAG.md`).

**Agenda (lecture seule)** : depuis Profil → Connexions, « Relier mon agenda » demande les accès `calendar.events.readonly` et `calendar.calendarlist.readonly` (tous les agendas du compte, 20 au plus), à part de la connexion au site. Jusqu’à 12 comptes Google peuvent être reliés (« Relier un autre compte »). Chaque jeton longue durée est chiffré en base (table `calendar_accounts`) avec une clé dérivée de `AUTH_SESSION_SECRET` ; « Délier » le révoque et l’efface. Chaque agenda se coche ou se décoche dans le profil (table `calendar_hidden`) : l’assistant ne lit que les agendas cochés. iCloud et Exchange ne sont pas lus. L’agent obtient alors `read_calendar` (31 jours au plus) ; une question qui ne porte que sur l’agenda ne déclenche pas de recherche dans les documents ; ses réponses, qui peuvent citer des rendez-vous, sont gardées dans les conversations. Côté Google Cloud : activer « Google Calendar API », ajouter les deux accès à l’écran de consentement et l’URI de retour `…/auth/callback/google` (en local : `http://localhost:8787/auth/callback/google`).

**Export d’une discussion** : un clic droit sur une discussion de la liste, puis « Exporter la discussion », ouvre un sous-menu : MD, HTML, PDF ou Word. Le fichier reprend tous les messages avec leur heure (quand elle est connue), le titre entier et la date et l’heure de l’export.

**Ajout de rendez-vous** : la case « Créer des rendez-vous » d’un compte relié demande à part l’accès `calendar.events` (table `calendar_write`). L’agent ne fait que préparer le rendez-vous (`propose_event`) ; une carte sous la réponse l’affiche et il n’est créé qu’au clic sur « Ajouter à mon agenda » (`POST /auth/calendar/event`), dans l’agenda principal du compte, sans invité ni e-mail. Deux clics ne font pas de doublon.

Menu « + » : aperçu HTML, console JavaScript et terminal sont regroupés sous « Développeur » (`scripts/tool-group.js`).

Panneau Sources (`scripts/source-cards.js`) : cartes courtes avec image ; un clic affiche le détail (passage utilisé, informations, ouverture). Les images des pages web sont lues par le serveur (5 au plus en recherche directe), puis gardées en vignettes dans le navigateur. Le détail permet de partager et d’enregistrer : une page web devient une fiche .md de la bibliothèque (indexée comme un import), un passage de document se télécharge en .md.

Mails (lecture seule) : dans le profil, la case « Mails Gmail » d’un compte relié demande l’accès `gmail.readonly` (table `mail_accounts`). L’agent obtient `read_mail` : expéditeur, objet, date et début du message, 31 jours au plus, sans pièce jointe ni envoi. Chaque mail a un repère (`[M3]`) que la conversation affiche en carte (expéditeur, objet, date, compte, « Demander le détail », « Ouvrir dans Gmail ») ; La recherche porte sur tout l’historique (dates, mots, premiers mails du compte avec `oldest`), 3 jours seulement sans précision. Chaque compte a 200 messages par heure (`AI_RATE_LIMIT_USER`), missions comprises ; le modèle utilisé, la date et l'heure s'affichent sous la réponse et dans « Utilisation ». Les préférences du profil, le compagnon, la langue, la lecture vocale, la mémoire et le réglage des citations s'appliquent aussi aux missions (`cloudflare/promptPreferences.js`). La sauvegarde et la restauration des données du navigateur sont dans Profil > Données locales (`scripts/local-backup.js`). Les réglages d'un projet « RAG actif », « Passages documentaires » et « Bibliothèque globale » s'appliquent à l'agent et à la discussion. Le panneau Sources affiche une carte par source avec son type et un aperçu (mails, agenda, page web, document, mémoire, fichier joint). Après une mission sur les mails ou l’agenda, « cherche la suite » reste une mission de l’agent. Les images (aperçu déclaré par la page, capture des pages visitées, images jointes d’un mail ouvert) sont lues par le serveur et affichées sans être enregistrées. `open_mail` lit un message en entier (pièces jointes citées par leur nom, non ouvertes). Les liens sont retirés, et après une lecture de mails la recherche web, l’ouverture de pages et les actions sont bloquées pour la mission. Le contenu lu est envoyé au modèle d’IA. Activer « Gmail API » et ajouter cet accès à l’écran de consentement.

**Brouillons Gmail** : case « Préparer des brouillons de mail » d’un compte relié (accès `gmail.compose`, table `mail_drafts`). L’agent propose, un clic enregistre le brouillon ; aucun envoi n’existe dans le code.

**Documents** : un fichier texte se modifie depuis son aperçu ou sur proposition de l’agent ; dix versions précédentes sont gardées dans le navigateur (non synchronisées) pour annuler.

**Ce que j’ai appris** : Profil › Mémoire liste les souvenirs et consignes ajoutés, datés et annulables (table `ai_companion_log`). La recherche de discussions lit aussi le texte des messages, et après une question dictée dont la réponse est lue, le micro se rouvre. L’export Word est dans `scripts/docx-export.js`, chargé à la demande.

**Navigateur (lot 1, lecture seule)** : avec la recherche web activée, l'agent peut ouvrir au plus 3 pages publiques en `https` avec `open_page` (Cloudflare Browser Run, liaison `BROWSER`). Il n'ouvre que les adresses écrites par l'utilisateur ou trouvées dans une recherche ou une page lue : il ne peut pas en composer, sauf sur la documentation officielle de Cloudflare et de Netlify (sans paramètres). Essayé avec le vrai navigateur par le banc `cloudflare/browserReal.mjs`, pas en ligne. Chaque page lue s'affiche dans les étapes avec son lien et une capture, non gardée avec la conversation. Voir `docs/NAVIGATEUR_AGENT.md`.

**Actions du navigateur (lot 3)** : sur les seuls sites listés dans `AGENT_ACTION_SITES` (vide par défaut), l'agent propose au plus 5 actions (saisies, puis un clic) ; rien n'est exécuté sans l'accord de l'utilisateur. Ni mot de passe, ni paiement, ni connexion. Demande `@cloudflare/puppeteer` et `nodejs_compat`. Essayé avec le vrai navigateur sur des pages simulées, jamais en ligne.

### Déploiement automatique des workers

Un push sur `master` qui modifie notamment `cloudflare/` ou `package.json` lance les workflows GitHub Actions `deploy-ai.yml` et `deploy-api.yml` : fusionner suffit donc à mettre les workers en ligne. Cloudflare Workers Builds les déploie aussi à chaque push sur `master`, et publie une version non déployée à chaque push sur une autre branche.

### Contrôle des liens et des images

`npm run check:links` (ou `node scripts/check-links.mjs --verbose`) parcourt les pages HTML, le CSS, les textes des traductions et les aperçus de liens, sans réseau. Il signale : un fichier absent, une casse ou des accents différents du nom réel (sensible sur Netlify et Cloudflare, pas sur macOS), et un lien de navigation écrit avec l’adresse du site en ligne (il quitte le serveur local). Code de sortie 1 s’il reste une erreur. Les pages `share/` et la signature gardent volontairement l’adresse complète.

### Filtres du Coin Digital

La page `blog/digital/blogArticles.html` combine la recherche, le filtre par catégorie et le filtre par année (`#year-select`). Les années proposées, avec leur nombre d’articles, sont lues dans la date de chaque carte par `scripts/blog.js` : un nouvel article d’une nouvelle année ajoute son option sans autre modification. L’année choisie est gardée dans l’adresse (`?annee=2025`, éventuellement suivie de `#filtres`), ce qui permet de partager ou de recharger la page filtrée ; une année inconnue est ignorée. Dès qu’un filtre est actif, les résultats s’affichent sans pagination ; en revenant à « Toutes les années », la pagination par 6 reprend.

### Articles du Coin Digital : police Cormorant Garamond

- Le texte des articles (paragraphes, listes, citations, tableaux), la ligne « Publié en … » ainsi que les sous-titres (`h2`) et sous-sous-titres (`h3`) sont en Cormorant Garamond. Le titre principal (`h1`) reste en Inter et les cartes d’aperçu en Google Sans.
- Elle est chargée avec les autres polices dans l’`@import` de `styles/style.css`. Les tailles sont majorées (elle paraît petite) et réduites sous 768 px et 576 px.
- Le titre principal, les réactions, les commentaires et les boutons Précédent / Retour / Suivant sont aussi en Cormorant Garamond (chiffres alignés, emojis inchangés). Une espace insécable précède « ? », « : » et « ! » dans les titres pour éviter un signe seul en fin de ligne.
- Sur l’article du cône d’apprentissage, les deux images sont réduites (hauteur maximale) mais restent entières, et la source citée sous le schéma a sa carte.
- Les cartes d’aperçu ont un fond noir derrière l’image, qui s’affiche en entier dans une vignette de 200 px (120 px sur mobile).
- Les sites qui refusent la lecture automatique (UNESCO) ont une description écrite à la main dans `HOST_NOTES` de `scripts/build-link-previews.mjs`, en français et en anglais.

### Articles du Coin Digital et carnets : cartes d’aperçu des liens

Sous chaque paragraphe (ou liste de sources) d’un article qui contient un lien, une carte permanente s’affiche : image, titre et résumé pour un lien vers un autre article du blog ; domaine, titre et description pour un lien externe.

* `scripts/link-previews.js` (chargé sur chaque `blog/digital/article-*.html`) lit `data/link-previews.json` et insère les cartes, en français ou en anglais selon la langue de la page. Aucune requête n’est faite vers un site tiers depuis le navigateur du visiteur, et aucune image externe n’est reprise.
* `data/link-previews.json` est généré par `scripts/build-link-previews.mjs` : `node scripts/build-link-previews.mjs` relit les liens externes (titre et description, une seule fois, avec une pause entre deux requêtes) ; `--offline` ne recalcule que les liens entre articles. Un lien qui échoue (HTTP 403, 500…) garde son entrée précédente ou n’a pas de carte.
* Dans le texte, les liens deviennent des mentions non soulignées et non cliquables (bleu ciel en thème sombre, rose en thème clair) : la carte porte le lien. Une liste qui ne contient que des liens (« Sources utiles ») est masquée, seules les cartes restent. Un lien dont la page source refuse la lecture reçoit une carte simplifiée (domaine et texte du lien).
* Les cartes ont des angles presque droits (`border-radius: 2px`) et leur titre reprend la même couleur que les mentions.
* À relancer après avoir ajouté un article, un lien ou une source. Les liens vers Unsplash et Flow Music sont ignorés.
* Pour un lien vers un autre article, la carte affiche l’image en entier (empilée au-dessus du texte, hauteur maximale 340 px).
* Dans les carnets d’inspirations (`blog/inspirations/`), les boutons Wikipedia, UNESCO… restent cliquables et les cartes forment une bande sous le héro. `scripts/link-previews.js` est chargé sur les pages qui ont un lien externe (hors Flow Music).
* `node scripts/build-link-previews.mjs --missing` ne relit que les liens sans aperçu. Quelques sites (UNESCO, Gartner, AllTrails, Fortune Business Insights) refusent la lecture automatique (HTTP 403) : leur carte est simplifiée (domaine et texte du lien).
* `TITLE_OVERRIDES`, dans le script, corrige à la main un titre erroné sur le site source.

### Carnets d'inspirations : filtres

Trois pages dans `blog/inspirations/` (le menu « Mes carnets d’inspirations » mène à l’accueil) :

* `carnets-inspirations.html` : accueil, deux portes (avec le nombre de fiches et de morceaux, à tenir à jour) et les « Derniers ajouts » (six cartes recopiées à la main) ; les anciens liens filtrés (`?filtre=`, `?pays=`…) sont redirigés vers la bonne page ;
* `carnet-voyage.html` : les photos (`data-category` parmi `voyage`, `architecture`, `nature`, `temple`, `cuisine`, `collage`) ;
* `carnet-sonore.html` : la playlist et les morceaux (`data-category="musique chanson"` ou `"musique instrumental"`, plus `videos` pour un clip).

Les deux carnets affichent 12 fiches par page (`?page=2`, filtres appliqués à tout le carnet). Chaque fiche affiche son numéro (« 12 / 28 ») calculé par `scripts/detail-number.js` d’après l’ordre des cartes : garder les liens « Précédent » / « Suivant » dans ce même ordre et charger ce script sur toute nouvelle fiche.

Le bouton « Écouter à part » du carnet sonore ouvre `pages/lecteur.html` dans une petite fenêtre (un onglet sur mobile) au même morceau et au même instant, pour continuer à naviguer en musique ; la liste des morceaux, les pochettes et les pays y sont lus dans `carnet-sonore.html` (une nouvelle carte et son entrée `data-tracks` suffisent). La pochette apparaît aussi dans les commandes multimédia du système.

Réactions : chaque fiche des carnets et chaque article a une pastille 💜 qui ouvre un sélecteur (`scripts/reaction-picker.js`) : tous les emojis (bibliothèque [emoji-picker-element](https://github.com/nolanlawson/emoji-picker-element), chargée depuis jsDelivr à la première ouverture ; seuls les emojis que l’appareil sait afficher apparaissent), des emojis animés ([Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/), CC BY 4.0) et des symboles. Un onglet « GIF » ([KLIPY](https://klipy.com)) apparaît quand la clé est configurée sur l’API (secret `KLIPY_APP_KEY`, voir `cloudflare/README-api.md`). Les publicités KLIPY (activées sur la clé, diffusées sur mobile) ne sont demandées que si le visiteur accepte « Marketing et publicité » ; elles s’affichent dans un cadre isolé. Ces réactions restent dans le navigateur du visiteur (`localStorage`). Les vignettes des listes n’en ont pas, la fiche du mémorial d’Auschwitz non plus. Sous les commentaires, la même fenêtre propose les neuf réactions enregistrées par l’API, puis tout le sélecteur dès que l’API annonce `free_reactions` (voir `cloudflare/README-api.md`).

Ajouter une fiche : sa carte va dans la page Photos ou Musique, avec la pastille de pays correspondante dans cette page. Les mentions « les carnets » ci-dessous désignent ces deux pages.

* chaque carte porte `data-slug`, `data-country` (`es`, `se`, `tr`, `in`, `ie`, `world`, vide pour la musique) et `data-date` (`AAAA-MM-JJ`, `AAAA-MM` ou `AAAA` si la date est approximative, vide si inconnue ; `data-season="winter|autumn"` affiche une saison à la place du mois) ; la date (mois et année, dans la langue du visiteur) s'affiche sur la carte et sert au tri et au filtre par année ;
* les dates viennent des métadonnées EXIF des photos (Suède : 15 novembre 2020 ; Turquie : octobre 2022 ; Espagne : 4 et 5 août 2023) et de la création du morceau (11 décembre 2026) ; l'Inde (janvier 2019), l'Irlande (hiver 2023), le collage « Antic cities » (2022) et le collage d'Abisko (automne 2020) viennent d'indications données à la main ; une carte sans `data-date` apparaît en « Date à préciser » ;
* `scripts/inspirations-filters.js` combine catégories, pays et année (intersection), le tri (ordre du carnet, plus récents, chronologique, pays A → Z, mémorisé dans `localStorage.inspirationsSort`), les favoris (étoile sur chaque carte, `localStorage.inspirationsFavorites`), le compteur et le bouton « Réinitialiser » ;
* la sélection est gardée dans l'adresse (`?filtre=nature&pays=tr&annee=2022&tri=recent&favoris=1`) ;
* pour ajouter une inspiration : renseigner `data-slug`, `data-country` et `data-date` sur sa carte (les pastilles d'année se créent toutes seules).
* recherche par mot (pays, lieu, titre, date ; sans tenir compte des accents, gardée dans `?q=`), bascule « Vue liste » / « Vue grille » (mémorisée dans `localStorage.inspirationsView`), compteur au singulier/pluriel et message quand aucune carte ne correspond ;
* chaque page de détail d'une inspiration affiche sa date sous le titre (`scripts/date-format.js`, même format que les cartes : mois et année, saison ou année seule) ;
* la palette d'emojis des réactions reste centrée et dans le cadre sur toutes les largeurs (testé de 320 à 1440 px).
* sous les commentaires et au bas des articles, la palette s'ouvre au-dessus du bouton, en ligne (deux rangées au besoin), sans sortir de son cadre ;
* les fiches photos d’une part, les morceaux d’autre part, s’enchaînent en deux boucles distinctes avec les boutons « Précédent » / « Suivant » ; en ajoutant une page, mettre à jour les liens de ses deux voisines.
* un filtre « Cuisine » (catégorie `cuisine`, combinable avec une autre : `data-category="voyage cuisine"`) ;
* dix photos de Pologne (`poland-*.html`, images dans `assets/images/travel inspirations/Poland/`) ; la page du mémorial d’Auschwitz n’a volontairement pas de réactions et s’intitule « Ce que j’en retiens ».

### Carnets d'inspirations : musique

* chaque filtre des carnets a sa propre teinte (pastille pastel au repos, dégradé plein une fois actif ; les étiquettes des cartes reprennent la teinte de leur première catégorie, `card-tag-<filtre>`) via les classes `filter-chip-<filtre>` et les variables `--chip-*` en fin de `styles/style.css` ;
* le logo Flow Music figure aussi dans le pied de page de toutes les pages qui en ont un (y compris `scripts/footer-injector.js`) ; l'intitulé anglais du menu est « My Inspiration Journal » (`nav.blogInspiration`) ;
* le héros des carnets cite la musique (sous-titre et pastille « Musique & créations », textes `inspirations.heroSubtitle` et `heroBadge5`) ;
* **paroles synchronisées (karaoké)** : `scripts/music-karaoke.js` colore les paroles en temps réel pendant la lecture, sur la page du morceau (français et version originale) et sous le lecteur de la playlist des carnets (ligne en cours, dans la langue du site). La ligne active se remplit d'un dégradé aux couleurs du site (violet/bleu pour les couplets, rose pour les refrains, turquoise pour le pont, orangé pour l'outro), un gros minuteur translucide (`.music-lyrics-clock`, sans bordure, chiffres seuls au centre de la zone des paroles, teinté comme la section en cours) défile derrière le texte (et derrière la ligne en cours sous le lecteur de la playlist des carnets), synchronisé sur la lecture, les lignes passées gardent leur teinte, un clic sur une ligne y emmène la lecture, `prefers-reduced-motion` supprime l'animation ; les horaires sont dans `assets/audio/minster-bells.lyrics.json` (`t` en secondes, une entrée par ligne) ; Un clic sur une ligne reprend la lecture à cet endroit. Si le serveur ne gère pas les requêtes partielles (cas de `python3 -m http.server`), chaque morceau lancé est chargé en entier pour que les paroles et la barre de progression permettent de s’y déplacer.
* Quinze morceaux : « Minster Bells », « Saturday Choir » (`musique-saturday-choir.html`), « Golden Kinara », « Не Зігнусь » (en ukrainien, horaires calés en partie sur les mots, le reste au rythme), « Ночной квартал » (en russe, troisième refrain écrit sur Flow Music non chanté et non affiché), « За справжніх » (en ukrainien, horaires calés en partie sur les mots, le reste estimé), « 鴨川の月 » (en japonais, horaires calés sur les mots et la mélodie), « 水都の余白 » (en japonais, horaires calés sur les mots et la mélodie), « Salt and Frankincense » (en arabe et en anglais, lignes arabes remplies de droite à gauche, horaires en partie estimés) et six instrumentaux, « Misty Morning at York Minster (Remix) », « Sunrise Over Angkor & Varanasi », « Neon Monsoon Market », « Bansuri Monsoon Lo-Fi », « Soir d'Hiver au Théâtre » et « Minuit à Shibuya » (`lines` vide dans son fichier `.lyrics.json`, mention « Instrumental » et minuteur, sans section Paroles, avec son propre bouton « Plein écran »). Pour en ajouter un : page `musique-<slug>.html` avec `data-lyrics` sur `.music-audio`, fichiers `assets/audio/<slug>.m4a` et `<slug>.lyrics.json`, pochette dans `assets/images/music/`, carte dans le carnet sonore (`data-country` pour le filtre par pays, plusieurs codes séparés par une espace ; la recherche accepte plusieurs débuts de mots, dans n’importe quel ordre, et porte sur les cartes, les titres et descriptions en français et en anglais, les catégories, les pays et les continents (table `places` de `scripts/inspirations-filters.js`, à compléter pour un nouveau pays), et le drapeau dans la pastille de la carte et en tête de page) et entrée `data-tracks` de la playlist (`title`, `src`, `lyrics`), traductions et `sitemap.xml`. « Golden Kinara » est chantée en hindi et en anglais ; le deuxième pré-refrain, la première ligne du pont et trois lignes de l’outro écrits sur Flow Music, non chantés dans l’enregistrement, ne sont pas affichés. « Saturday Choir » a aussi un clip (`assets/video/saturday-choir.mp4`, recompressé, sous la limite de 25 Mo par fichier de Cloudflare Pages) et apparaît aussi sous le filtre « Vidéos ». Le clip (45 s) tourne en boucle, sans son, pendant la lecture de la chanson (`scripts/music-clip.js`) ; lancé seul, il garde son propre son. La playlist a des boutons Précédent / Suivant et enchaîne les morceaux.
* une courte phrase d'explication (texte en dégradé, sans cadre, `.music-lyrics-live`) s'affiche en tête de la section Paroles ; deux boutons au-dessus des paroles : « Plein écran » (API Fullscreen, avec boutons lecture/pause et quitter ; masqué si le navigateur ne le permet pas, par exemple sur iPhone) et « Afficher le temps restant / écoulé » pour le minuteur (choix mémorisé dans `localStorage.musicClockMode`, repris par le minuteur de la playlist) ; les horaires fournis sont **estimés** à partir de l'énergie du morceau ; pour les affiner : ouvrir la page du morceau avec `?sync=1`, lancer la lecture et toucher « Marquer » (ou Espace) au début de chaque ligne ; le panneau fonctionne sur mobile (grand bouton, chronomètre, collé en bas de l'écran) ; le tableau final (33 valeurs) s'affiche et se colle dans le champ `t` du JSON ;
* le filtre « Musique » des carnets (`blog/inspirations/carnet-sonore.html`) affiche une carte par morceau créé avec Google Flow Music (`musique-minster-bells.html`, pochette dans `assets/images/music/`) ;
* chaque page de morceau affiche la date de création, les paroles (repliables ; en FR, un sélecteur `scripts/music-lyrics.js` permet de choisir entre la traduction libre en français et la version originale en anglais ; en EN, seule l'originale s'affiche) et un lecteur audio local (`assets/audio/`, aucun contenu tiers chargé) avec un lien vers le morceau sur Flow Music, un bouton « Copier le lien » (`scripts/music-share.js`) et le logo Flow Music (`assets/images/ui/flow-music-logo.png`, affiché sur chaque carte musique et chaque page de morceau pour créditer l'outil) ;
* quand le filtre « Musique » est actif, une playlist locale (`scripts/music-playlist.js`, fichiers dans `assets/audio/`) lit les morceaux (elle les enchaîne dès qu'il y en a plusieurs) ;
* les pochettes sont en WebP pour l'affichage ; les JPEG restent pour les aperçus de partage (Open Graph) ;
* pour ajouter un morceau : dupliquer une page `musique-*.html`, changer le fichier audio (`assets/audio/`), ajouter la pochette, la carte, les entrées `inspirationPages.entries.<slug>` dans `translations/fr.json` et `en.json`, et l'URL dans `sitemap.xml`.

**Aperçu HTML** : bouton « Aperçu » sur un bloc de code HTML, ou menu « + ». Le rendu est isolé (`sandbox`, sans réseau ni accès à la session).

**Console JavaScript** : menu « + » ou bouton « Console » sur un bloc de code JavaScript. Exécution isolée dans le navigateur (sans réseau ni accès à la session, sans `eval`) ; ce n’est pas un terminal.

**Terminal dans le cloud** (non déployé, [cadrage](docs/TERMINAL_CLOUD.md)) : Worker `cloudflare/wrangler.terminal.toml`, réservé au compte propriétaire. En local : lancer Docker, puis `zsh cloudflare/local.sh`.

Remise en veille après 2 minutes. Image `cloudflare/terminal/Dockerfile` : Node.js, Python, `git`, `curl` et outils courants.

Onglets « Shell » : même machine et mêmes fichiers, dossier courant propre à chacun. Heures en jaune, orange à partir de 50 %, rouge à partir de 80 %.

Fond au choix (profils inspirés du Terminal de macOS), mémorisé dans le navigateur.
