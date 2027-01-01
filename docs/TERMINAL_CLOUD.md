# Terminal dans le cloud : cadrage (2027-01-01)

Rien n’est développé. Ce document sert à décider.

## Objectif

Un vrai terminal Linux dans l’assistant, en complément de la console JavaScript isolée déjà en ligne.

## Moyen

[Sandbox sur Cloudflare Containers](https://developers.cloudflare.com/sandbox/) : une microVM Linux par instance, pilotée par un Worker. Inclus dans Workers Paid. Le mode de planification utilisé est en bêta publique.

## Coût (tarifs du 2026-12-07)

| | Inclus par mois | Au-delà |
|---|---|---|
| Mémoire | 25 GiB-heures | 0,0000025 $ par GiB-seconde |
| Processeur (usage actif) | 375 vCPU-minutes | 0,000020 $ par vCPU-seconde |
| Disque | 200 GB-heures | 0,00000007 $ par GB-seconde |

Avec une instance `basic` (1/4 vCPU, 1 GiB, 4 GB) :
- environ **25 heures allumée par mois** incluses ;
- au-delà, **0,03 $ par heure au maximum**.

Les requêtes Workers et Durable Objects, les journaux et le trafic sortant (1 To inclus en Europe) sont comptés à part. [Détail des tarifs](https://developers.cloudflare.com/containers/pricing/).

## Règles proposées

1. Réservé à ton compte.
2. Accès à Internet coupé par défaut.
3. Aucune clé ni secret dans le conteneur.
4. L’agent propose une commande, elle ne part qu’à ton clic.
5. Mise en veille après 10 minutes d’inactivité, durée limitée par commande.
6. Worker séparé (`digitalblueskye-terminal`), pour ne pas fragiliser l’API et l’assistant.

## Lots

1. Worker et terminal : taper une commande, lire le résultat.
2. Commandes proposées par l’agent, avec accord.
3. Fichiers conservés d’une séance à l’autre, si nécessaire.

## À vérifier avant de coder

- Essai en local : Docker est-il nécessaire ?
- Ce que devient le disque à la mise en veille.
- Déploiement avec Workers Builds.
