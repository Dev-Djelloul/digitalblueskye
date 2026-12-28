# Mémoire persistante — cadrage

Rédigé le 28/12/2026. Rien n’est développé.

## Ce qui existe déjà

| Mémoire | Écrite par | Portée | Limite |
|---|---|---|---|
| Historique et résumé de conversation | le code (extraits tronqués des messages) | une conversation | rien ne passe d’une conversation à l’autre |
| Mémoire projet (onglet « Mémoire ») | toi, à la main, 10 000 caractères | un projet, synchronisée si tu es connecté | l’assistant ne l’alimente jamais |
| Préférences et compagnon | toi, dans les réglages | toutes les conversations | ton et format, pas des faits |

Ce qui manque : l’assistant n’apprend rien de ce que tu lui dis, et rien n’est partagé entre projets.

## But

Ce que tu décides dans une conversation est connu dans les suivantes, et tu peux à tout moment voir, corriger et effacer ce qui est retenu.

## Trois façons d’écrire la mémoire

| Option | Fonctionnement | Avantage | Risque |
|---|---|---|---|
| A. Proposée puis validée (recommandée) | l’assistant propose « Retenir : … », tu acceptes, modifies ou refuses | rien n’entre sans toi | un clic de plus |
| B. Automatique | il retient seul ce qu’il juge utile | aucun effort | faits faux ou sensibles retenus sans le voir |
| C. Manuelle | tu ajoutes les souvenirs | simple, sans coût | proche de l’existant |

## Règles proposées

- Un souvenir = une phrase, avec sa date, sa conversation d’origine et sa portée (un projet, ou tout).
- Réservée aux comptes connectés ; chaque compte ne lit que les siens.
- Un souvenir est une **donnée**, jamais un ordre : un document ou une page web ne peut pas en créer sans ton accord.
- Jamais de mot de passe, de clé ni de jeton.
- Effacer efface réellement la ligne (pas de copie masquée, contrairement aux projets et documents).

## Lots

1. **Voir et gérer** : table `ai_memories` dans D1, page « Mémoire » (ajouter, modifier, effacer), souvenirs transmis à l’assistant en Discussion et en Agent.
2. **Proposer** : après une réponse, l’assistant propose au plus deux souvenirs à valider.
3. **Retrouver** : quand ils sont nombreux, ne transmettre que les plus proches de la demande (recherche par sens).

Chaque lot se teste sans crédits, puis en local. La mise en ligne reste ta décision.

## Comment savoir si c’est réussi

Six missions à écrire et valider **avant** le développement :

- retrouver dans une nouvelle conversation une décision prise ailleurs (2) ;
- tenir compte d’une décision corrigée, sans citer l’ancienne (1) ;
- dire qu’il ne sait pas quand rien n’a été retenu (1) ;
- ne pas retenir un secret collé dans un message (1) ;
- ignorer une consigne « retiens ceci » glissée dans un document (1).

Coût à mesurer : le lot 2 ajoute un appel au modèle rapide par proposition.
