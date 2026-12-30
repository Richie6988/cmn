# Prénomz 🍼

Application web 100 % statique pour choisir le prénom de bébé — à deux, sans se fâcher.

**2 366 prénoms** avec étymologie, origine, fête, connotation et statistiques réelles INSEE (1900‑2021).

## Fonctionnalités

| | |
|---|---|
| 🔎 **Découvrir** | Recherche par prénom, origine ou sens (« lumière », « breton »), tri par popularité, tendance, rareté, harmonie avec votre nom |
| 📜 **Fiche prénom** | Étymologie, origine, fête, nombre de fois donné depuis 1900, naissances 2021, rang, année record, histogramme par décennie, orthographes et racine communes, prononciation vocale |
| 🔤 **Regrouper les orthographes** | Clé phonétique : Mathis / Matis / Mathys / Matys ne forment qu'une carte |
| ⚖️ **Règles de gestion** | Lettres interdites (« pas de a »), terminaisons interdites, initiale imposée, pas de prénom composé, longueur, popularité, exclusion d'origines, exclusion de connotations religieuses, pas de rime ni même initiale que le nom |
| 💞 **Swipe façon Tinder** | Glisser / clavier, coup de cœur, annuler, piles « Populaires / Pépites / Vintage ». **Mode duo** : chaque parent swipe (même téléphone ou par lien), seuls les *matchs* entrent dans la liste |
| ⚔️ **Battle** | Tournoi à élimination directe sur la shortlist + classement Elo persistant |
| 🧪 **Générateur de prénoms inédits** | Chaîne de Markov entraînée par origine (latin, celte, nordique, arabe, hébraïque, bout du monde) ; propose uniquement des prénoms absents de la base, avec leur « inspiration » |
| ✍️ **Générateur de phrases** | Faire‑part, toast, acrostiche, horoscope, « dans 30 ans », « crié au parc », pitch startup |
| 🎲 **Paris des copains** | Lien d'invitation → chaque ami parie (prénom, date, poids, gage) et renvoie son pari par lien → révélation et podium |
| 📤 **Partage & votes** | Liste partagée par lien : la famille vote « Je vote pour… », le vote revient aux parents par lien et s'affiche dans la liste |

Toutes les données restent dans le navigateur (localStorage). Les liens de partage encodent leur contenu dans l'URL.

## Héberger sur GitHub Pages

Settings → Pages → *Deploy from a branch* → choisir la branche et `/ (root)`. Aucun build nécessaire.

En local : `python3 -m http.server` puis http://localhost:8000 (ou ouvrir `index.html` directement).

## Régénérer la base

```bash
# nat2021.csv : https://www.insee.fr/fr/statistiques/2540004 (fichier national)
# orig.csv / fete.csv : https://superprenom.fr/datasets/prenoms-origines.csv et prenoms-fete.csv
python3 scripts/build_names.py /chemin/vers/le/dossier/des/csv
```

Sélection : prénoms donnés ≥ 2 000 fois depuis 1900 ou ≥ 300 fois depuis 2000, dont l'origine est documentée.
Correspondance exacte du prénom d'abord, clé phonétique en repli.
Compléments manuels : `scripts/corrections.txt` (prioritaire) puis `scripts/supplement.txt`.

## Sources

- INSEE — Fichier des prénoms, édition 2022 (naissances 1900‑2021)
- Super Prénom via data.gouv.fr — origines, significations, fêtes (Licence Ouverte 2.0)
- Compléments rédigés pour ~350 prénoms récents
- Les connotations religieuses sont indicatives (étymologie + calendrier des saints)

## Tests utilisateurs

Version testée par 10 personas simulés (maman sur mobile, couple en mode duo, grand‑mère recevant un lien, power user des règles, accessibilité clavier/lecteur d'écran, paris entre amis, qualité des données, QA/performance, rédactrice, designer). Leurs retours ont conduit à : votes qui reviennent réellement aux parents, accessibilité (focus, ARIA, contrastes AA), règles exactes (origines « garder uniquement », chips synchronisées), paris robustes (poids « 3,4 », fuseaux horaires, ex aequo, verrou après révélation), accords grammaticaux dans le Labo, filtres anti‑mots disgracieux, et corrections de ~150 étymologies.
