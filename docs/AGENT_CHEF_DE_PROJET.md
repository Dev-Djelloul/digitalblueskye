# Fiche produit : Agent Digital Blue Skye « Chef de projet »

Brouillon du 27 décembre 2026, à corriger ensemble. Les choix marqués **(à valider)** sont des propositions.

## Problème

Passer de documents éparpillés (brief, notes, cahier des charges) à un plan d'action clair prend du temps, et on perd la trace de ce qui justifie chaque décision.

## Utilisateur

Un chef de projet digital ou product builder junior, qui travaille seul sur ses projets. Premier utilisateur : toi. **(à valider)**

## Mission

À partir d'un projet et d'un objectif, l'agent lit les documents, cherche sur le web seulement s'il manque une information, puis propose un plan d'action dont chaque point cite sa source.

Exemple : « Prépare le plan de lancement de la version 1 de ce projet, pour dans six semaines. »

## Le livrable

1. L'objectif reformulé.
2. Les actions, classées par priorité, avec une échéance.
3. Les risques et les décisions à prendre.
4. Les questions restées sans réponse.
5. Les sources (document ou page web) de chaque point.

## Parcours

1. Je choisis un projet et j'écris mon objectif.
2. L'agent affiche ses étapes en direct (« je lis le cahier des charges… »).
3. S'il lui manque une information essentielle, il me pose une seule question, puis reprend avec ma réponse.
4. Il livre le plan ; je l'exporte, ou j'ajoute ses actions aux tâches du projet pour les cocher.
5. Je retrouve chaque mission, ses étapes et son coût dans l'onglet « Missions » du projet.

## Outils de la première version

| Outil | Ce qu'il fait | Existe déjà |
|---|---|---|
| Chercher dans les documents du projet | Retrouve les passages utiles | Oui (RAG) |
| Lire la mémoire du projet | Rappelle le contexte et les décisions | Oui |
| Chercher sur le web | Complète une information manquante | Oui (Tavily) |

Les trois sont en **lecture seule**. L'export et l'ajout aux tâches restent des boutons que tu actionnes.

Depuis l'étape B, il peut aussi préparer des tâches et des fichiers texte quand on le lui demande. Rien n'est enregistré sans ton clic.

## Limites et garde-fous (à valider)

- 8 étapes et 12 appels d’outils au maximum, dont 2 recherches web.
- Le web est éteint par défaut, activé mission par mission. Une requête qui recopie un passage du projet n'est pas envoyée.
- Une étape en échec est signalée, jamais inventée.
- Un document ou une page web est une **donnée**, pas une instruction : l'agent n'obéit pas au texte qu'il lit.
- L'agent n'accède qu'aux projets de la personne connectée.
- Une mission coûte des crédits à chaque étape. Estimation prudente avec Claude Haiku 5.5 : environ 0,01 $ par mission. Mesuré le 27 décembre 2026 sur le banc d'essai local : environ 0,001 à 0,003 $ ; reste à mesurer en ligne.

## Hors périmètre de la version 1

Modifier ou supprimer des documents, envoyer des messages, créer des événements, travailler en arrière-plan, faire collaborer plusieurs agents.

## Premier cas d'essai

La refonte de Digital Blue Skye (choisi le 27 décembre 2026).

## Critères de réussite (à valider)

Mesurés sur les [10 missions types](AGENT_MISSIONS_TYPES.md) :

- au moins 8 plans utilisables avec de petites corrections ;
- aucune source inventée ;
- chaque action issue d'un document cite ce document ;
- réponse complète en moins de 60 secondes ;
- moins de 0,25 $ par mission (0,03 $ avant le passage à Claude Sonnet 5.6, le 29/12/2026) et moins de 3 minutes.

## Décisions prises

- L'agent se lance dans la discussion, tout seul selon la demande : il n'y a pas de mode à choisir.
- L'historique des étapes de chaque mission est gardé dans sa conversation.

