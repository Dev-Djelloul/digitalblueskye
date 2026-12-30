# Audit de l'assistant Digital Blue Skye, au 30 décembre 2026

Établi à partir du code, des documents du dépôt et de l'historique Git. Aucun appel à un modèle n'a été fait pour cet audit.

## En bref

Tu es passé d'un chat qui répond à un agent qui choisit ses outils : documents, web, agenda, mails, mémoire, navigateur, tâches et fichiers, rendez-vous avec ton accord. Tout est en ligne.

Le chantier suivant n'est pas d'ajouter des outils. C'est de **sécuriser** (coûts, confidentialité) puis de **mesurer la qualité** : le modèle des missions a changé et aucun banc d'essai n'a été rejoué depuis.

## Où tu en es

| Niveau | Ce qu'il fait | État |
|---|---|---|
| 1. Chatbot | répond de mémoire | dépassé |
| 2. Assistant outillé | documents, web, mémoire | atteint |
| 3. Agent | choisit ses outils et enchaîne des étapes | atteint |
| 4. Agent connecté | agit dans tes services, avec accord | en partie : rendez-vous oui, mails en lecture seule |
| 5. Agent autonome | missions planifiées, en arrière-plan | pas commencé |

## Ce que fait l'assistant aujourd'hui

| Domaine | Ce qui marche | Limite |
|---|---|---|
| Discussion et agent | un seul assistant, un petit modèle trie chaque demande | une image jointe reste en Discussion, sans outils |
| Documents (RAG) | recherche par sens, bibliothèque et projets, questions de suivi | les passages coupent les sections ; 4 000 tokens transmis au plus par défaut |
| Web | bouton globe, sources citées, relance « vas-y » | 1 crédit Tavily par message quand il est allumé |
| Navigateur | lire 3 pages au plus, avec capture | jamais essayé en ligne ; les actions (clics, saisies) sont désactivées |
| Agenda | lire plusieurs comptes, proposer un rendez-vous créé à ton clic | ni modification ni suppression |
| Mails | chercher dans tout l'historique, ouvrir un message | lecture seule, pas de brouillon, pièces jointes non ouvertes |
| Mémoire | automatique, bio, apprentissage des anciennes discussions | peut garder un fait faux sans que tu le voies |
| Production | tâches, fichiers `.md`, `.txt`, `.csv`, exports MD, HTML, PDF, Word | pas d'Excel ni de présentation |
| Studio | statistiques, documents, exports, maturité, heures de Paris | |

## Modèles et plafonds

- **Missions** : Claude Sonnet 5.6 ; 8 étapes, 12 appels d'outils, 3 minutes, 0,25 $ au plus.
- **Discussion** : Claude Haiku 5.5, puis GPT 6 Luna et Mistral Small en secours.
- **Quotas** : 200 messages par heure et par compte, missions comprises.

## Ce qui a été fait

| Date | Mise en ligne | Contenu |
|---|---|---|
| jusqu'au 24/12 | PR 1 à 4 | site, lint CSS, premières bases |
| 27/12 | PR 6 | refonte « Ciel » de l'assistant, cloisonnement des documents par compte |
| 28/12 | PR 7 à 10 | agent « Chef de projet », Studio corrigé, mémoire persistante, navigateur |
| 29/12 | PR 11 à 14 | RAG (questions de suivi), un seul assistant pour tous, agenda, mails, mémoire automatique, retrait des anciennes règles et d'Obsidian |
| 30/12 | PR 15 et 16 | bouton globe réparé, liens des exports, tailles de texte, panneau Sources |
| 30/12 | branche `panneaux-audit`, pas en ligne | le panneau Sources reste ouvert quand tu replies le menu |

## Mesures de qualité

| Banc | Résultat |
|---|---|
| Missions types (1 à 10) | 8 sur 10, cible atteinte de justesse |
| Missions avec question à poser (16 à 21) | 4 sur 6, cible de 5 non atteinte |
| Discussion et agent (22 à 27) | 4 sur 6, cible de 5 non atteinte |
| Noms de fichiers (28 à 33) | 4 sur 6, un nom inventé sur 18 essais |
| Actions du navigateur | 6 sur 6, après corrections écrites d'après les premiers passages |
| Tests automatiques | 260 passent |

Ces notes ont été obtenues avec Claude Haiku 5.5. Elles ne disent rien de l'agent actuel.

## Points à traiter d'abord

1. **Coût non borné.** L'inscription par e-mail est ouverte et chaque compte a droit à 200 missions par heure, à 0,25 $ au plus : environ 50 $ par heure et par compte dans le pire cas. Aucun plafond global dans le code. Une limite de dépense sur la clé OpenRouter (non vérifiée) et un quota de missions par jour régleraient cela.
2. **Politique de confidentialité en retard.** `pages/privacy.html` ne parle ni de l'assistant, ni de Gmail, ni de la mémoire, ni d'OpenRouter, alors que des mails et des souvenirs sont envoyés à un modèle.
3. **Accès Gmail et agenda pour d'autres que toi.** Google limite une application non vérifiée à 100 utilisateurs, et la lecture de Gmail ouverte à tous demande un audit de sécurité par un tiers. L'état actuel de ton écran de consentement est à revérifier.
4. **GitHub bloqué.** Les contrôles et les déploiements par GitHub Actions ne tournent plus (facturation). Les workers passent par Cloudflare, mais aucun test ne barre la route à une fusion.

## Prochaines améliorations

| Ordre | Chantier | Pourquoi | Ce qu'il faut de toi |
|---|---|---|---|
| 1 | Garde-fous de coût | protéger ton budget avant d'avoir des utilisateurs | choisir les quotas |
| 2 | Confidentialité à jour | obligation RGPD | relire le texte |
| 3 | Rejouer les bancs avec Sonnet 5.6 | savoir ce que vaut l'agent et ce que coûte une mission | lancer les essais (crédits) |
| 4 | Corriger les échecs constatés | questions non posées, faits inventés | valider les critères |
| 5 | RAG : découper par sections | les passages perdent le titre dont ils viennent | réindexer tes documents |
| 6 | Missions planifiées (étape D) | premier pas vers l'autonomie, résumé par e-mail | dire quoi et quand |
| 7 | Brouillons de mails (étape E) | ne plus seulement lire | nouvel accès Google |
| 8 | Image jointe avec outils | supprimer le dernier cas sans outils | rien |

## Dette technique

- `scripts/ai-assistant.js` fait environ 13 700 lignes et `styles/style.css` 24 000 : chaque retouche coûte plus cher et risque davantage.
- La section « Agent » du `README.md` décrit encore l'ancien interrupteur « Discussion / Agent ».
- Les « profils développeur » imposent un long rapport sur des mots courants comme « optimise ».

## Pas vérifié

- En ligne, connecté : la recherche web corrigée avec un vrai modèle, le navigateur, les tâches et fichiers.
- La lecture vocale, le micro, le partage et les exports d'un projet, la densité et l'apparence.

## Suite donnée le 30 décembre (branche `agent-autonome`, pas en ligne)

| Point | Fait | Reste |
|---|---|---|
| Coût non borné | 5 $ par jour au total, 20 missions et 200 messages par compte ; `/ai/chat` ne relaie plus de mission | limite de dépense sur la clé OpenRouter, à poser par toi |
| Confidentialité | section « Assistant IA » dans `pages/privacy.html` | à relire avant la mise en ligne |
| Accès Google | application passée « En production » le 30 décembre, liens publics renseignés ; non validée, 100 utilisateurs au plus | relier à nouveau les comptes déjà reliés ; validation Google pour ouvrir à tous |
| GitHub | laissé de côté, paiement prévu vers le 10 janvier 2027 | |
| Modèle de secours | Mistral Small remplacé par Gemini 3.5 Flash-Lite (0,30 $ et 2,50 $ par million de tokens, environ 2 et 4 fois plus cher) | jamais essayé en réel |
| Missions planifiées | serveur, onglet du profil, e-mail, lecture seule, tests | aucun passage réel |

L'essai réel et les bancs avec Claude Sonnet 5.6 restent à lancer avec ta clé.
