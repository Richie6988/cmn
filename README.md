# Say my name

Application web 100 % statique pour choisir le prénom de bébé, à deux et sans se fâcher. En français et en anglais.

**2 366 prénoms** avec leur sens, leur origine, leur fête et le nombre de fois où ils ont été donnés en France.

## Le parcours

1. **Un questionnaire de 8 questions** pose les règles avant tout : fille, garçon, mixte ou surprise ; nom de famille (facultatif) ; prénoms des frères et sœurs (facultatif : leurs prénoms et ceux de même racine sont écartés, et on peut refuser la même initiale ou la même finale) ; prénom composé ou non ; origines à garder ; connotations religieuses à éviter ; populaire ou rare ; petites manies (pas de « a », pas de finale en -a, court, long, lettres interdites) ; seul·e ou à deux. Le nombre de prénoms restants s'affiche en direct.
2. **Le swipe** présente ensuite les prénoms un par un. Refuser un prénom propose d'écarter d'un coup toute sa famille : non à Matthieu, et Mathieu, Matthew, Mateo, Mahé… peuvent partir avec lui (chaque prénom se décoche, et « Annuler » les remet dans la pile). À deux, chacun swipe de son côté (même téléphone ou par lien) et seuls les matchs entrent dans la liste. Le lien envoyé au partenaire transmet aussi les critères.
   - **Votre style** : après 8 choix, l'app dresse votre portrait (« Court & doux », « Rétro chic », « Âme celte »…) d'après les origines, la longueur, la finale et la popularité de vos oui et de vos non, puis fait remonter dans la pile les prénoms qui vous ressemblent, en gardant de la variété. Désactivable, partageable ; à deux, elle montre ce que vous avez en commun. Les prénoms de la fratrie nourrissent aussi ce portrait.
   - **Revoir mes choix** : chaque « oui », « coup de cœur » ou « non » se change ou se remet dans la pile, avec une recherche.
3. **Ma liste** : battle pour départager, puis lien de vote pour la famille.
4. En bonus : **Explorer** (recherche par prénom, sens ou origine), **le Labo** (prénoms inventés, phrases) et **les Paris** entre amis.

Les critères restent visibles en haut du swipe et de l'exploration, et se modifient à tout moment.

## Langues

L'interface suit la langue du navigateur (français, sinon anglais) et se change avec le bouton FR / EN de l'en-tête. Les traductions sont dans `js/i18n.js` (clé = texte français) et les significations anglaises dans `data/names.en.js`. Ajouter une langue revient à ajouter un dictionnaire. La popularité reste celle des naissances en France.

## Ce qu'affiche une fiche

Tout est visible sur la carte du swipe, sans toucher : sens, origine, popularité et tendance (avec une mini-courbe), note d'harmonie avec le nom de famille, fratrie, surnoms, fête, cour de récré, orthographes et même racine. La hauteur de la carte s'adapte à l'écran et les lignes les moins utiles s'effacent sur les petits téléphones pour que les boutons restent visibles.

**Stats** (bouton sur la carte et dans la fiche) : la courbe des naissances de 1900 à 2021, le sommet, le meilleur rang, le rang en 2021, l'année de génération (la moitié des porteurs est née avant), la première apparition, la tendance et la part filles / garçons. Le détail période par période est accessible sous la courbe.

La fiche complète reprend le sens, l'origine, la fête, la popularité en trois niveaux (populaire, discret, rare) et le nombre de fois où le prénom a été donné depuis 1900. Les orthographes voisines sont regroupées (Mathis, Matis, Mathys) et les prénoms de même racine sont listés (Lucas : Luc, Lucie, Luca, Luke…). Avec un nom de famille, une note d'harmonie signale rimes et initiales malheureuses. Avec des frères et sœurs, la fiche fait sonner la fratrie (« Louise, Paul et Gabriel ») et signale même initiale, même finale ou même racine.

**Surnoms & cour de récré** : les surnoms probables (liste de surnoms usuels dans `data/nicks.js`, plus les diminutifs de la base), les rimes moqueuses possibles (« Camille la chenille », « Charlotte la carotte »), le risque d'avoir un homonyme dans sa classe (calculé à partir des naissances en France) et les orthographes qu'il faudra épeler. Les rimes sont françaises ou anglaises selon la langue de l'interface.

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

L'historique (moyenne annuelle par période de 5 ans, rangs, part filles / garçons) est généré à part :

```bash
python3 scripts/build_hist.py /chemin/vers/nat2021.csv   # écrit data/hist.js (~65 Ko compressé)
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

Version testée par 10 personas simulés (maman sur mobile, couple en mode duo, grand‑mère recevant un lien, power user des règles, accessibilité clavier/lecteur d'écran, paris entre amis, qualité des données, QA/performance, rédactrice, designer). Leurs retours ont conduit à : votes qui reviennent réellement aux parents, accessibilité (focus, ARIA, contrastes AA), règles exactes, paris robustes (poids « 3,4 », fuseaux horaires, ex aequo, verrou après révélation), accords grammaticaux dans le Labo, filtres anti‑mots disgracieux, et corrections de ~150 étymologies.
