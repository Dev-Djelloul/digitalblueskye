# Audit des boutons et réglages de l'assistant (2026-12-29)

Branche `mails-lecture`. Lecture du code, sans appel à un modèle ; rien n'est modifié.
L'assistant a deux chemins : **Discussion** (`askAI`) et **mission de l'agent** (`askAgent`).
Beaucoup de réglages datent d'avant l'agent et ne connaissent que le premier.

## Sans aucun effet à la date de l'audit

| Réglage | Constat |
|---|---|
| Projet > RAG actif | Branché le 2026-12-29 : coupé, les documents du projet ne sont plus cherchés (agent et Discussion). |
| Projet > Passages documentaires (3, 5, 8) | Branché le 2026-12-29 (agent et Discussion). |
| Projet > Bibliothèque globale incluse | Branché le 2026-12-29 (agent et Discussion). |
| Vue « Paramètres » de l'assistant | Plus aucun accès : son bouton est masqué. Sauvegarde et restauration replacées dans « Données locales » le 2026-12-29 ; la vue reste à retirer. |

## Ignorés par l'agent : corrigé le 2026-12-29

Ton, style, détail, format, compagnon, langue de réponse, résumé des longues conversations, lecture vocale,
propositions de mémoire et citations des documents s'appliquent désormais aux missions.
La lecture vocale n'a pas été essayée à l'oreille.

## Limités à la Discussion, par construction

| Fonction | Constat |
|---|---|
| Comparer deux modèles (coût × 2) | Aucun effet sur une mission. |
| Image jointe | La demande reste en Discussion : pas d'outils (mails, agenda, web). |
| Régénérer un message avec fichiers joints | Refusé : le contenu des fichiers n'est pas gardé. |

## Vérifié, fonctionne avec l'agent

Globe de recherche web, arrêt d'une mission, Régénérer (corrigé le 2026-12-29), mémoire enregistrée, fichiers joints non image, date et modèle sous la réponse.

## Non vérifié

Menu d'un projet (partage, duplication, exports JSON et ZIP), actions de la bibliothèque, micro, densité, apparence, accès au Studio.

## Ordre proposé

1. Retirer la vue « Paramètres » (sauvegarde et restauration déjà déplacées).
2. Comparaison de modèles : la retirer, ou la garder en Discussion et le dire.
