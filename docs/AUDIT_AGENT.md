# Audit : où en est l'agent Digital Blue Skye

29 décembre 2026, branche `pieces-jointes`. Constats tirés du code ; comparaison extérieure tirée de pages consultées le même jour.

## Verdict

Le modèle n'est pas ancien (Claude Haiku 5.5, le petit modèle rapide de sa famille). Ce qui fait « basique », c'est ce que l'agent reçoit et ce qu'il a le droit de faire.

## Les générations d'assistants

| Niveau | Ce qu'il fait | Digital Blue Skye |
|---|---|---|
| 1. Chatbot (ChatGPT à son lancement, fin 2022) | répond de mémoire | dépassé |
| 2. Assistant outillé | lit tes documents, cherche sur le web, se souvient | oui |
| 3. Agent | choisit ses outils et enchaîne des étapes | oui, court et en lecture seule |
| 4. Agent connecté | agit dans l'agenda, l'e-mail, les fichiers, avec accord | non (seules des actions sur des pages web, désactivées) |
| 5. Agent autonome | tâches planifiées, en arrière-plan, sur déclencheur | non |

## Pourquoi il paraît basique

1. **Il oublie la conversation.** Une mission ne reçoit que la demande du moment, les souvenirs validés, la mémoire du projet et les fichiers joints. « Reprends le deuxième point » n'a aucun sens pour lui.
2. **Il est bridé** : 6 étapes, 8 appels d'outils, 60 secondes, 0,03 $ par mission.
3. **Il utilise un petit modèle**, y compris pour planifier.
4. **Il ne produit que du texte** : il ne crée ni tâche, ni fichier, ni événement.
5. **Il est seul et à la demande** : pas de sous-agents, rien ne tourne sans toi.
6. **Il se limite à tes documents** : hors de ce qu'il y lit, il dit n'avoir rien trouvé au lieu de conseiller.

## Ce que font les assistants actuels

- Claude se branche à Gmail et à Google Agenda, avec une demande d'accord avant les changements, lance des tâches planifiées et pilote Chrome ([Agenda](https://claude.com/docs/connectors/google/calendar), [Chrome](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome)).
- ChatGPT propose des tâches récurrentes qui utilisent Gmail et Agenda ([source secondaire](https://www.startuphub.ai/ai-news/artificial-intelligence/2026/chatgpt-work-adds-scheduled-tasks), non vérifiée chez OpenAI).

## Ce qu'impose Google pour l'e-mail et l'agenda

La connexion Google du site ne demande aujourd'hui que l'identité.

- En mode test : 100 personnes listées au plus, et l'autorisation expire au bout de 7 jours ([aide Google](https://support.google.com/cloud/answer/15549945?hl=en)).
- En production, une application non vérifiée affiche un avertissement et reste limitée à 100 utilisateurs.
- Lire Gmail est un accès « restreint » : l'ouvrir à tous exige une vérification avec audit de sécurité par un tiers ([FAQ](https://support.google.com/cloud/answer/9110914?hl=en-GB)). Un usage personnel en est dispensé.

Deux règles de sécurité à tenir dès le départ : un e-mail lu est une donnée, jamais une consigne ; aucun envoi ni ajout sans accord affiché.

## Feuille de route proposée

| Étape | Contenu | Dépendance |
|---|---|---|
| A. Moins basique | historique de conversation, limites relevées, modèle plus fort pour les missions, droit de conseiller au-delà des documents en le signalant | aucune ; chaque mission coûte plus cher |
| B. Il produit | créer des tâches et des fichiers depuis une mission | aucune |
| C. Agenda | lire, puis proposer des événements avec accord | autorisation Google Agenda |
| D. Arrière-plan | missions planifiées, résumé envoyé par e-mail (l'envoi existe déjà) | déclencheur Cloudflare |
| E. Boîte mail | lire et préparer des brouillons, pour l'administrateur seul d'abord | accès Gmail restreint |

À faire avant A : un banc de missions notées, pour mesurer le gain au lieu de le supposer.
