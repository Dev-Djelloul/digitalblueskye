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

Fixée avant la mesure, `cloudflare/chunkCompare.mjs` mesurant l’ancien et le nouveau découpage sur les mêmes documents (ils ont changé depuis le 21 sur 29) :

- **adopté** s’il gagne au moins 3 extraits sur les 29 déjà utilisés sans en perdre sur les 8 neufs ;
- **écarté** s’il n’en gagne aucun ;
- à rediscuter sinon.

## Point 1 développé (non adopté tant qu’il n’est pas mesuré)

- Un passage par section Markdown ; les sections de moins de 600 caractères sont réunies avec la suivante. Une section trop longue est coupée sur un paragraphe, une ligne, une phrase ou un mot, jamais au début d’un mot.
- Le vecteur est calculé avec le nom du document et les titres parents ; le texte enregistré ne change pas.
- Les documents déjà indexés gardent l’ancien découpage : une réindexation ajoute le contexte, seul un nouvel import redécoupe.
- Les PDF sans titres Markdown profitent seulement de la coupe entre les mots et du nom du document.

## Point 2 : second tri (préparé, pas encore mesuré)

`cloudflare/rerankCompare.mjs` prend les 20 premiers passages de la recherche par sens, les reclasse avec `@cf/baai/bge-reranker-base` et en garde 6, sur le découpage actuel. 17 questions neuves (R1 à R17) ont été écrites avant toute mesure.

Règle fixée d’avance :

- **adopté** s’il gagne au moins 3 extraits sur les 17 neufs, sans perte nette sur les 37 déjà utilisés ;
- **écarté** s’il n’en gagne aucun sur les neufs, ou en perd sur les anciens ;
- à rediscuter sinon.

Rien n’est changé dans l’assistant : il ne sera branché que si la règle le permet. La durée ajoutée par réponse est aussi affichée.

### Résultat (28/12/2026) : à rediscuter, non branché

| Questions | Avant | Après |
|-----------|-------|-------|
| 17 neuves | 16 | 17 |
| 37 déjà utilisées | 27 | 29 |

Ni adopté ni écarté par la règle. Elle avait un défaut : avec 16 sur 17 au départ, les questions neuves ne pouvaient pas gagner 3 extraits, elles étaient trop faciles. Sur les anciennes, les missions 11, 13 et 21 gagnent 5 extraits, mais la mission 14 perd ses 3. Durée ajoutée : 350 ms en moyenne, mesurée depuis l’ordinateur, pas en ligne.

### Second passage : demandes de plan (préparé, pas encore mesuré)

10 demandes à 3 passages chacune (H1 à H10, 30 extraits), écrites sans regarder ce que la recherche trouve. Les 54 extraits précédents comptent comme déjà utilisés. Même règle :

- **adopté** s’il gagne au moins 3 extraits sur les 30 neufs, sans perte nette sur les 54 ;
- **écarté** s’il n’en gagne aucun sur les neufs, ou en perd sur les anciens ;
- à rediscuter sinon. Si le départ dépasse 27 sur 30, la mesure ne pourra pas conclure.

### Résultat du second passage (29/12/2026) : écarté

| Questions | Avant | Après |
|-----------|-------|-------|
| 30 extraits de demandes de plan, neufs | 24 | 24 |
| 54 déjà utilisés | 43 | 46 |

Aucun gain sur les neufs : **écarté** par la règle. Il déplace les réussites plus qu’il n’en ajoute : la demande H6 perd ses 3 passages, H2 et H10 en gagnent 2 chacune. Durée ajoutée : 247 ms en moyenne. L’assistant n’a pas été modifié.

## Point 3 : questions de suivi (préparé, pas encore mesuré)

En mode Discussion, le chat cherche dans les documents avec la seule demande en cours. `cloudflare/followCompare.mjs` compare cette recherche à la même demande précédée de la question d’avant : 12 suites qui ne se comprennent qu’avec elle (S1 à S12), et 8 changements de sujet (C1 à C8). Écrites avant toute mesure.

Règle fixée d’avance :

- **adopté** s’il gagne au moins 4 extraits sur les 12 suites et en perd au plus 1 sur les 8 changements de sujet ;
- **écarté** s’il gagne 1 extrait au plus sur les suites, ou en perd 3 ou plus sur les changements ;
- à rediscuter sinon.

### Résultat (29/12/2026) : à rediscuter

| Série | Demande seule | Avec la question précédente |
|-------|---------------|-----------------------------|
| 12 suites | 4 | **11** |
| 8 changements de sujet | 7 | **5** |

Gain de 7 sur les suites (4 exigés), mais 2 extraits perdus sur les changements de sujet (1 au plus pour adopter, 3 pour écarter) : ni adopté ni écarté, rien n’est branché. Piste à mesurer : faire les deux recherches et mêler leurs résultats, pour garder ceux de la demande seule.

### Double recherche (préparée, pas encore mesurée)

La demande seule et la demande précédée de la question d’avant sont cherchées toutes les deux ; leurs passages sont pris à tour de rôle, sans doublon, jusqu’à 6. Décidée après le résultat ci-dessus, elle est jugée sur des échanges neufs : 12 suites (T1 à T12) et 8 changements de sujet (D1 à D8).

Règle fixée d’avance, par rapport à la demande seule :

- **adoptée** si elle gagne au moins 4 extraits sur les suites neuves et en perd au plus 1 sur les changements neufs ;
- **écartée** si elle gagne 1 extrait au plus, ou en perd 3 ou plus ;
- à rediscuter sinon. Si la demande seule trouve plus de 8 suites sur 12, la mesure ne pourra pas conclure.

### Résultat de la double recherche (29/12/2026) : adoptée

| Série | Demande seule | Avec la précédente | Mêlée |
|-------|---------------|--------------------|-------|
| 12 suites neuves | 7 | 11 | **11** |
| 8 changements neufs | 8 | 6 | **7** |
| 12 suites déjà utilisées | 4 | 11 | 9 |
| 8 changements déjà utilisés | 7 | 5 | 7 |

Gain de 4 sur les suites neuves et 1 extrait perdu (D5) sur les changements neufs : **les deux seuils sont atteints tout juste**. Branchée dans `cloudflare/knowledge/sources/ragSource.js`, pour le mode Discussion, dès qu’une question précède ; elle ajoute un vecteur et une requête Vectorize, lancés en parallèle. Différence avec la mesure : le chat demande jusqu’à 8 passages et non 6. Pas encore essayée dans le chat réel, ni en ligne.
