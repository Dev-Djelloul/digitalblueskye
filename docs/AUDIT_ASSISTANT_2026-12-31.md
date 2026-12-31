# Audit de l’assistant, 31 décembre 2026

Fait par lecture du code et tests locaux en mode simulé. Aucun appel à un modèle réel.

## État

- En production : assistant à agent unique et équipe sur demande, missions planifiées, agenda (lecture et ajout sur accord), mails (lecture seule), mémoire automatique, plafonds de dépense.
- Sur la branche `compagnons`, pas en ligne (14 commits avant cet audit) : avatars et consignes des compagnons, 👍 👎, oubli et consignes proposés d’après les messages, souvenirs de 5 000 caractères, compteurs, pastilles de source, modification de documents.
- 291 tests passent, lint CSS sans nouvelle violation, déploiement des deux workers simulé.

## Jamais vérifié de bout en bout

| Point | Risque |
|---|---|
| Modification d’un document (aperçu et agent) | perte de contenu : l’ancienne version est remplacée, sans retour |
| Cartes « Oublier » et « Consigne » dans une vraie conversation | affichage ou clic en défaut |
| Consignes des compagnons et 👍 👎 avec un vrai modèle | effet réel inconnu |
| Images jointes avec les outils de l’agent | jamais essayé avec un modèle |

## Limites

- Aucune version ni annulation pour un document modifié.
- PDF et Word ne se modifient pas.
- Les mails se lisent seulement : pas de brouillon.
- Une mission finie ne prévient que par e-mail, pas par notification.
- `scripts/ai-assistant.js` dépasse 12 000 lignes : chaque changement y coûte plus et risque plus.
- GitHub Actions bloqué (facturation) : les tests ne tournent qu’en local.

## Propositions

| Ordre | Ajout | Apport | Demande |
|---|---|---|---|
| 1 | Versions d’un document et « Annuler » | modifier sans risque | rien |
| 2 | Brouillons de mails Gmail | l’agent prépare, tu envoies | un accès Google en plus, à valider dans ta console |
| 3 | Page « Ce que j’ai appris » | voir et annuler consignes et souvenirs ajoutés, avec leur date | rien |
| 4 | Recherche dans le texte des conversations (aujourd’hui : titres et résumés, hors projets) | retrouver une décision | rien |
| 5 | Dictée et réponse vocale en continu | parler avec Orion | essais avec micro |
| 6 | Découpage de `ai-assistant.js` | moins de régressions | à faire par petites étapes |

## Suite du même jour

Les six propositions sont développées. Restent à essayer en réel : les brouillons Gmail (accès à accorder), la voix en continu (micro), l’annulation d’un document. `ai-assistant.js` reste très gros : seul l’export Word en est sorti.
