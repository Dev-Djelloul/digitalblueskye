---
name: audit-harness
description: Audite le harness Claude Code de ce projet (AGENTS.md, CLAUDE.md, MCP, skills, hooks, settings) et propose des coupes. Uniquement sur demande.
disable-model-invocation: true
---

Demande d'abord le résultat de `/context` pour obtenir les poids réels (tu ne peux pas le lancer toi-même). À défaut, estime les poids et signale que ce sont des estimations.

Audite ton propre harness : fichiers d'instructions (AGENTS.md, CLAUDE.md...), règles, mémoire, skills, serveurs MCP, hooks, settings. Lis-les toi-même.

1. Inventaire : pour chaque élément, son poids en tokens à chaque session et son usage concret.
2. Diagnostic : doublons, règles contradictoires ou obsolètes, consignes que tu suivrais de toute façon, MCP jamais utilisés, exemples trop longs.
3. Coupes : un tableau avec l'élément, l'action, le gain estimé et le risque. Classe par gain décroissant et donne le total.

Arrête-toi là et attends ma validation explicite. Ensuite seulement : sauvegarde les fichiers concernés, applique les coupes validées, vérifie sur une tâche type, puis fais un récap avant/après.
