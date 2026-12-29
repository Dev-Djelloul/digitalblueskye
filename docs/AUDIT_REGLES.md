# Audit des règles de l’assistant (29/12/2026)

Règles lues : consigne de la discussion (version modulaire et version de secours), consignes des planificateurs, inventaire des documents, préférences et Compagnon, consignes de l’agent, contrôle qualité.

## Retirées ou corrigées

| Règle | Pourquoi |
|---|---|
| « Aucun fichier n’a été fourni : demande de le téléverser » | Les documents joints sont indexés et restent dans le projet ou la bibliothèque. |
| « N’invente aucun… hôtel » (deux planificateurs) | Reste d’un ancien essai sur les voyages. |
| Agent : « les tâches et les fichiers sont la seule chose que tu produis » | L’agent prépare aussi des rendez-vous. |
| Inventaire : « réponds à partir de CET inventaire uniquement » à chaque message d’un projet | Ne vaut que pour une question sur la base de connaissances. |
| Contrôle qualité : « conclusion manquante » malgré un bloc « À retenir » | La consigne demande ce bloc ; le contrôle relançait un second appel payant. |
| Comparaison silencieuse avec un ancien planificateur de requêtes (`queryPlanner.js`) | Essai abandonné : elle ne changeait aucune réponse et remplissait le journal du Studio. |

Le connecteur Obsidian, abandonné et désactivé, a aussi été retiré avec ses routes. Ses tables D1, vides s’il n’a jamais servi, restent en base.

`cloudflare/staleRules.test.mjs` vérifie les consignes corrigées.

## Gardées, à décider

- **Profils développeur** (sécurité, performance, architecture, tests, Git) : des mots courants comme « optimise » ou « latence » suffisent à imposer un long rapport.
- **Consigne de secours** (`buildSystemPrompt`) : sert seulement si la version modulaire est coupée ou échoue.

Rien de tout cela n’a été vérifié avec un vrai modèle.
