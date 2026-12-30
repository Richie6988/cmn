# Say my name

Application web 100 % statique pour choisir le prénom de bébé, à deux et sans se fâcher.

**2 366 prénoms** avec leur sens, leur origine, leur fête et le nombre de fois où ils ont été donnés en France.

## Le parcours

1. **Un questionnaire de 7 questions** pose les règles avant tout : fille, garçon, mixte ou surprise ; nom de famille (facultatif) ; prénom composé ou non ; origines à garder ; connotations religieuses à éviter ; populaire ou rare ; petites manies (pas de « a », pas de finale en -a, court, long, lettres interdites) ; seul·e ou à deux. Le nombre de prénoms restants s'affiche en direct.
2. **Le swipe** présente ensuite les prénoms un par un. À deux, chacun swipe de son côté (même téléphone ou par lien) et seuls les matchs entrent dans la liste. Le lien envoyé au partenaire transmet aussi les critères.
3. **Ma liste** : battle pour départager, puis lien de vote pour la famille.
4. En bonus : **Explorer** (recherche par prénom, sens ou origine), **le Labo** (prénoms inventés, phrases) et **les Paris** entre amis.

Les critères restent visibles en haut du swipe et de l'exploration, et se modifient à tout moment.

## Ce qu'affiche une fiche

Le sens, l'origine, la fête, la popularité en trois niveaux (populaire, discret, rare) et le nombre de fois où le prénom a été donné depuis 1900. Les orthographes voisines sont regroupées (Mathis, Matis, Mathys). Avec un nom de famille, une note d'harmonie signale rimes et initiales malheureuses.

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

Seuls le total, les naissances récentes et 2021 sont conservés (pas d’historique par décennie).
Sélection : prénoms donnés ≥ 2 000 fois depuis 1900 ou ≥ 300 fois depuis 2000, dont l'origine est documentée.
Correspondance exacte du prénom d'abord, clé phonétique en repli.
Compléments manuels : `scripts/corrections.txt` (prioritaire) puis `scripts/supplement.txt`.

## Sources

- INSEE — Fichier des prénoms, édition 2022 (naissances 1900‑2021)
- Super Prénom via data.gouv.fr — origines, significations, fêtes (Licence Ouverte 2.0)
- Compléments rédigés pour ~350 prénoms récents
- Les connotations religieuses sont indicatives (étymologie + calendrier des saints)

## Tests utilisateurs

Version testée par 10 personas simulés (maman sur mobile, couple en mode duo, grand‑mère recevant un lien, power user des règles, accessibilité clavier/lecteur d'écran, paris entre amis, qualité des données, QA/performance, rédactrice, designer). Leurs retours ont conduit à : votes qui reviennent réellement aux parents, accessibilité (focus, ARIA, contrastes AA), règles exactes, paris robustes (poids « 3,4 », fuseaux horaires, ex aequo, verrou après révélation), accords grammaticaux dans le Labo, filtres anti‑mots disgracieux, et corrections de ~150 étymologies.
