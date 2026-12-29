# Audit des boutons et réglages de l'assistant (2026-12-29)

Branche `mails-lecture`. Lecture du code, sans appel à un modèle ; rien n'est modifié.
L'assistant a deux chemins : **Discussion** (`askAI`) et **mission de l'agent** (`askAgent`).
Beaucoup de réglages datent d'avant l'agent et ne connaissent que le premier.

## Sans aucun effet

| Réglage | Constat |
|---|---|
| Projet > RAG actif | Enregistré, jamais lu par la recherche (ni Discussion ni agent). |
| Projet > Passages documentaires (3, 5, 8) | Lu seulement par `searchProjectRag`, qui n'est plus appelée. L'agent en prend 6, la Discussion 8 ou 16. |
| Projet > Bibliothèque globale incluse | Seulement écrite dans un journal. L'agent l'exclut dès qu'un projet est actif ; la Discussion suit `ragScope`. |
| Vue « Paramètres » de l'assistant | Plus aucun accès : son bouton est masqué. La **sauvegarde complète et la restauration** n'y sont plus atteignables, et « Données locales » ne les propose pas. |

## Ignorés pendant une mission de l'agent

| Réglage ou fonction | Constat |
|---|---|
| Préférences > ton, style, détail, format | Non envoyées à l'agent. |
| Compagnon | Non envoyé à l'agent. |
| Langue de réponse | Non envoyée : l'agent répond dans la langue de la demande. |
| Lecture vocale des réponses | Les missions ne sont jamais lues. |
| Propositions de mémoire | Jamais proposées après une mission. La mémoire déjà enregistrée est bien utilisée. |
| Résumé des longues conversations | L'agent reçoit seulement les 8 derniers messages. |
| Citations des sources (réglage du projet) | Non appliqué aux réponses de mission. |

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

1. Envoyer à l'agent les préférences, le compagnon et la langue.
2. Appliquer aux missions la lecture vocale, la mémoire et les citations.
3. Brancher les trois réglages de projet, ou les retirer (choix à faire).
4. Retirer la vue « Paramètres » après avoir déplacé sauvegarde et restauration dans « Données locales ».
5. Comparaison de modèles : la retirer, ou la garder en Discussion et le dire.
