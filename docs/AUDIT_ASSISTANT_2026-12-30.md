# Audit de l'assistant Digital Blue Skye, au 30 décembre 2026

Établi à partir du code, des documents du dépôt et de l'historique Git. Aucun appel à un modèle n'a été fait pour cet audit.

## En bref

Mis à jour le 30 décembre 2026 au soir.

Tu es passé d'un chat qui répond à un agent qui choisit ses outils : documents, web, agenda, mails, mémoire, navigateur, tâches et fichiers, rendez-vous avec ton accord.

Les garde-fous de coût, la confidentialité et les missions planifiées sont **développés, mais pas en ligne**. Une mission planifiée a réussi en local. Il reste à mettre en ligne, puis à **mesurer la qualité** avec le modèle actuel.

## Où tu en es

| Niveau | Ce qu'il fait | État |
|---|---|---|
| 1. Chatbot | répond de mémoire | dépassé |
| 2. Assistant outillé | documents, web, mémoire | atteint |
| 3. Agent | choisit ses outils et enchaîne des étapes | atteint |
| 4. Agent connecté | agit dans tes services, avec accord | en partie : rendez-vous oui, mails en lecture seule |
| 5. Agent autonome | missions planifiées, en arrière-plan | développé, essayé en local, pas en ligne |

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
- **Discussion** : Claude Haiku 5.5, puis GPT 6 Luna et Gemini 3.5 Flash-Lite en secours (en ligne : encore Mistral Small).
- **Quotas** : 200 messages par heure et par compte. Sur la branche, en plus : 5 $ par jour au total, 20 missions et 200 messages par jour et par compte.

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
| Tests automatiques | 277 passent |

Ces notes ont été obtenues avec Claude Haiku 5.5. Elles ne disent rien de l'agent actuel.

## Points à traiter d'abord

1. **Mettre la branche en ligne.** Tant qu'elle n'y est pas, le coût n'est pas plafonné en production et la politique de confidentialité en ligne ne parle pas de l'assistant.
2. **Limite de dépense sur la clé OpenRouter**, à poser par toi (non vérifiée).
3. **Rejouer les bancs avec Claude Sonnet 5.6**, pour savoir ce que vaut l'agent et ce que coûte une mission.
4. **Accès Gmail pour d'autres que toi.** L'application Google est en production mais non validée : 100 utilisateurs au plus. La validation demande un audit de sécurité par un tiers.

## Prochaines améliorations

| Ordre | Chantier | Pourquoi | Ce qu'il faut de toi |
|---|---|---|---|
| 1 | Mise en ligne | activer les plafonds et les missions planifiées | ton accord |
| 2 | Rejouer les bancs | savoir ce que vaut l'agent | lancer les essais (crédits) |
| 3 | Corriger les échecs constatés | questions non posées, faits inventés | valider les critères |
| 4 | RAG : découper par sections | les passages perdent le titre dont ils viennent | réindexer tes documents |
| 5 | Brouillons de mails | ne plus seulement lire | nouvel accès Google |
| 6 | Image jointe avec outils | supprimer le dernier cas sans outils | rien |

## Dette technique

- `scripts/ai-assistant.js` fait environ 13 700 lignes et `styles/style.css` 24 000 : chaque retouche coûte plus cher et risque davantage.
- La section « Agent » du `README.md` décrit encore l'ancien interrupteur « Discussion / Agent ».
- Les « profils développeur » imposent un long rapport sur des mots courants comme « optimise ».

## Pas vérifié

- En ligne, connecté : la recherche web corrigée avec un vrai modèle, le navigateur, les tâches et fichiers.
- La lecture vocale, le micro, le partage et les exports d'un projet, la densité et l'apparence.

## Fait le 30 décembre, sur la branche `donnees-collectees` (pas en ligne)

- Plafonds de dépense par jour ; `/ai/chat` ne relaie plus de mission.
- Section « Assistant IA » dans la politique de confidentialité, à relire ; données collectées en cartes ; fenêtre des cookies refaite.
- Missions planifiées : serveur, onglet du profil, résultat et e-mail mis en forme. Essayées en local ; l'envoi réel d'e-mail n'est pas vérifié.
- Modèle de secours Gemini, jamais essayé en réel.
- Application Google passée « En production » (effectif).
- Le panneau Sources reste ouvert quand on replie le menu.
