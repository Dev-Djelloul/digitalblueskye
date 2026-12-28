# RAG : état des lieux et priorités

Écrit le 28/12/2026, à partir de la lecture du code. Rien n’est modifié.

## Fonctionnement actuel

- Découpage dans le navigateur : passages de 2 200 caractères au plus, chevauchement de 180, coupe sur un paragraphe quand c’est possible.
- Vecteurs `bge-m3` du texte seul, stockés dans Vectorize ; texte dans D1.
- Recherche par sens (seuil 0,35, 8 passages demandés, 6 pour l’agent), complétée par une recherche par mots pour les demandes visant la structure d’un document.

## Faiblesses constatées

| Nº | Constat | Preuve |
|----|---------|--------|
| 1 | Les passages ignorent les sections | Sur les 4 documents d’essai (40 passages) : 23 commencent au milieu d’un mot, 37 sans titre en tête |
| 2 | Le vecteur ne sait ni de quel document ni de quelle section vient le passage | seul le texte du passage est vectorisé (`indexDocumentChunks`) |
| 3 | Une question de suivi est cherchée seule | le chat cherche avec `message`, sans l’historique |
| 4 | Aucun reclassement | l’ordre final est celui de la similarité |
| 5 | Une partie des passages trouvés n’atteint pas le modèle | budget de 4 000 tokens par défaut : 6 passages de longueur maximale (590 tokens chacun) sur 8, ou sur 16 pour une demande visant un document ; davantage si les passages sont courts |
| 6 | Un document de plus de 250 000 caractères est tronqué | `maxKnowledgeCharsPerDocument` ; non vérifié : si l’utilisateur en est averti |

## Mesure de départ

Recherche par sens sur les questions des missions types : **21 extraits attendus sur 29**, 9 missions complètes sur 14 (`docs/AGENT_MISSIONS_TYPES.md`). La recherche hybride par mots et sens a déjà été essayée et écartée (19 sur 29).

## Priorités proposées

1. **Découper par sections** et vectoriser chaque passage avec le nom du document et ses titres (points 1 et 2). Les documents déjà indexés devront être réimportés ou réindexés.
2. **Reclasser** les 20 premiers passages avec `@cf/baai/bge-reranker-base` (0,003 $ par million de tokens chez Cloudflare) (point 4).
3. **Questions de suivi** : chercher avec la demande complétée par le contexte de la conversation (point 3). À mesurer avec des questions à écrire.

Chaque changement est mesuré seul avec `cloudflare/searchCompare.mjs`, avec une règle fixée avant la mesure. Ces 29 extraits ayant déjà servi, des questions neuves seront ajoutées avant de conclure.

## Règle pour le point 1

Adopté à partir de **24 extraits sur 29**, écarté à **21 ou moins**, à rediscuter entre les deux.
