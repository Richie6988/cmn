# Say my name

Application web 100 % statique pour choisir le prénom de bébé, à deux et sans se fâcher. En français et en anglais.

**2 466 prénoms** (la base grandit chaque année, sans jamais en retirer) avec leur sens, leur origine, leur fête et le nombre de fois où ils ont été donnés en France.

## Le parcours

1. **Un questionnaire de 8 questions** pose les règles avant tout : fille, garçon, mixte (cumulables : fille + mixte, par exemple) ou surprise ; nom de famille (facultatif) ; prénoms des frères et sœurs (facultatif : leurs prénoms et ceux de même racine sont écartés, et on peut refuser la même initiale ou la même dernière lettre) ; prénom composé ou non ; origines à garder ; connotations religieuses à éviter ; populaire ou rare ; longueur et lettres (nombre de lettres réglé avec un curseur à deux poignées, « ne commence pas par » et « ne finit pas par » avec plusieurs lettres au choix, lettres interdites partout) ; seul·e ou à deux. Le nombre de prénoms restants s'affiche en direct.
2. **Découvrir** a deux présentations, au choix en haut de l'écran : **Swipe** (un prénom à la fois) et **Explorer** (tous les prénoms en grille). Le swipe présente les prénoms un par un. Refuser un prénom propose d'écarter d'un coup toute sa famille : non à Matthieu, et Mathieu, Matthew, Mateo, Mahé… peuvent partir avec lui (chaque prénom se décoche, et « Annuler » les remet dans la pile). Les boutons sont légendés : ✕ non, ★ coup de cœur (en tête de liste), ♥ j'aime. Le « ? » à côté du compteur explique l'écart avec le nombre de prénoms des critères (orthographes voisines réunies sur une carte, prénoms déjà vus).
   - **À deux** : chacun swipe sur son téléphone (ou sur le même, au choix). Chaque j'aime va dans sa liste ; « Envoyer mes choix » partage un lien qui transmet aussi les critères. L'autre parent l'ouvre, swipe à son tour (les préférés de l'autre remontent dans sa pile, sans être dévoilés) et renvoie les siens. Un prénom aimé par les deux devient un **favori absolu**.
   - **Votre style** : après 8 choix, l'app dresse votre portrait (« Court & doux », « Rétro chic », « Âme celte »…) d'après les origines, la longueur, la finale et la popularité de vos oui et de vos non, puis fait remonter dans la pile les prénoms qui vous ressemblent, en gardant de la variété. Désactivable, partageable ; à deux, elle montre ce que vous avez en commun. Les prénoms de la fratrie nourrissent aussi ce portrait.
   - **Revoir mes choix** : chaque « oui », « coup de cœur » ou « non » se change ou se remet dans la pile, avec une recherche.
3. **Ma liste** : favoris absolus en tête, puis coups de cœur. On peut y ajouter un prénom à la main, et toucher un prénom ouvre sa fiche. La battle départage la liste, ou à deux les favoris absolus seulement ; ensuite, lien de vote pour la famille.
4. **Prononciation** : chaque prénom de la base a sa voix enregistrée, qui marche sur tous les navigateurs (Brave compris). Avec un nom de famille, l'app essaie la synthèse vocale du navigateur pour dire le nom complet, et revient à la voix enregistrée si elle reste muette.
5. **Explorer** : recherche par prénom, sens ou origine ; ♥ ajoute à la liste, ✕ écarte (annulable). Les prénoms déjà vus sont masqués. Chercher un prénom précis le montre même s'il est filtré, avec la raison (« Hors critères : fratrie », « Déjà refusé »…).
6. En bonus : **le Labo** (prénoms inventés, phrases).

Les critères restent visibles en haut du swipe (sur ordinateur) et de l'exploration, et se modifient à tout moment avec le bouton « Critères ».

## Langues

L'interface suit la langue du navigateur (français, sinon anglais) et se change avec le bouton FR / EN de l'en-tête. Les traductions sont dans `js/i18n.js` (clé = texte français) et les significations anglaises dans `data/names.en.js`. Ajouter une langue revient à ajouter un dictionnaire. La popularité reste celle des naissances en France.

## Ce qu'affiche une fiche

Tout est visible sur la carte du swipe, sans toucher : sens, origine, popularité et tendance (avec une mini-courbe), note d'harmonie avec le nom de famille, fratrie, surnoms, fête, cour de récré, orthographes et même racine. La hauteur de la carte s'adapte à l'écran et les lignes les moins utiles s'effacent sur les petits téléphones pour que les boutons restent visibles.

**Stats** (bouton sur la carte et dans la fiche) : la courbe des naissances de 1900 à 2025, le sommet, le meilleur rang, le rang en 2025, l'année de génération (la moitié des porteurs est née avant), la première apparition, la tendance et la part filles / garçons. Le tableau année par année donne les naissances et le rang de chaque année ; toucher la courbe affiche aussi le rang. Ouvertes depuis la fiche, la croix y ramène.

La fiche complète reprend le sens, l'origine, la fête, la popularité en trois niveaux (populaire, discret, rare) et le nombre de fois où le prénom a été donné depuis 1900. Les orthographes voisines sont regroupées (Mathis, Matis, Mathys ; mais Léa ≠ Laya, Ella ≠ Ayla) et les prénoms de même racine sont listés (Lucas : Luc, Lucie, Luca, Luke…). Avec un nom de famille, une note d'harmonie signale rimes et initiales malheureuses. Avec des frères et sœurs, la fiche fait sonner la fratrie (« Louise, Paul et Gabriel ») et signale même initiale, même finale ou même racine.

**Surnoms & cour de récré** : les surnoms probables (liste de surnoms usuels dans `data/nicks.js`, plus les diminutifs de la base), les rimes moqueuses possibles (« Camille la chenille », « Charlotte la carotte »), le risque d'avoir un homonyme dans sa classe (calculé sur les naissances de la dernière année, orthographes voisines comprises : 1 classe sur 10 pour Louise, 1 sur 55 pour Zélie) et les orthographes qu'il faudra épeler. Les rimes sont françaises ou anglaises selon la langue de l'interface.

Toutes les données restent dans le navigateur (localStorage). Les liens de partage encodent leur contenu dans l'URL.

## Héberger sur GitHub Pages

Settings → Pages → *Deploy from a branch* → choisir la branche et `/ (root)`. Aucun build nécessaire.

En local : `python3 -m http.server` puis http://localhost:8000 (ou ouvrir `index.html` directement).

Icône : `img/icon.svg` (onglet), `img/apple-touch-icon.png` (iPhone) et `manifest.webmanifest` (raccourci sur l'écran d'accueil Android, icône adaptative `img/icon-maskable-512.png`).

## Régénérer la base

```bash
# prenoms-2025-nat.csv : https://www.insee.fr/fr/statistiques/8595130 (fichier national ; l'ancien nat2021.csv est aussi accepté)
# orig.csv / fete.csv : https://superprenom.fr/datasets/prenoms-origines.csv et prenoms-fete.csv
python3 scripts/build_names.py /chemin/vers/le/dossier/des/csv
```

L'historique (moyenne annuelle par période de 5 ans, rangs, part filles / garçons) et les chiffres de la dernière année publiée sont générés à part, sans toucher aux origines ni aux sens :

```bash
python3 scripts/build_hist.py /chemin/vers/prenoms-2025-nat.csv   # écrit data/hist.js et met à jour les chiffres de data/names.js
pip install piper-tts && python3 scripts/build_audio.py          # audio/<prénom en hexadécimal>.mp3, seulement pour les prénoms sans fichier
```

Sélection : prénoms donnés ≥ 2 000 fois depuis 1900 ou ≥ 300 fois sur les 10 dernières années, dont l’origine est documentée.
Correspondance exacte du prénom d'abord, clé phonétique en repli.
Compléments manuels : `scripts/corrections.txt` (prioritaire) puis `scripts/supplement.txt`.

## Mise à jour automatique des données

Les données sont séparées du code : `data/names.js` et `data/hist.js` sont rechargés à chaque ouverture de l'app (pas de cache hors ligne). Les mettre à jour ne crée donc pas de nouvelle version de l'app.

Chaque lundi, la tâche planifiée `.github/workflows/update-data.yml` lance `scripts/update_data.py`. Le script trouve le dernier fichier national depuis la page de l'outil INSEE « classement des prénoms ». Quand une nouvelle année est publiée (en général fin juin), il ajoute les nouveaux prénoms, recalcule les naissances, génère la prononciation des prénoms ajoutés, commite sur `main` et relance GitHub Pages. Sinon, il ne fait rien.

- Lancer à la main : onglet *Actions* → « Mise à jour des données » → *Run workflow*.
- En local : `python3 scripts/update_data.py` (ou `--force` pour tout recalculer).
- La base est incrémentale : les prénoms devenus courants sont ajoutés avec leur origine et leur sens (base Super Prénom et `scripts/supplement.txt`), et aucun prénom n'est jamais retiré, pour ne pas casser les listes.
- S'il manque l'origine d'un prénom courant, ou la traduction anglaise d'un sens, la tâche ouvre le ticket « Prénoms à documenter ». Il suffit de compléter `scripts/supplement.txt` (format `Prénom|Origine|Sens`), puis de relancer la tâche avec l'option « tout recalculer ».

## Sources

- INSEE — Fichier des prénoms, édition 2026 (naissances 1900‑2025, effectifs arrondis à 5)
- Super Prénom via data.gouv.fr — origines, significations, fêtes (Licence Ouverte 2.0)
- Compléments rédigés pour ~370 prénoms récents
- Voix : Piper « fr_FR-siwis-medium », entraînée sur le jeu de données SIWIS (Université d'Édimbourg, CC‑BY 4.0)
- Les connotations religieuses sont indicatives (étymologie + calendrier des saints)

## Tests utilisateurs

Version testée par 10 personas simulés (maman sur mobile, couple en mode duo, grand‑mère recevant un lien, power user des règles, accessibilité clavier/lecteur d'écran, qualité des données, QA/performance, rédactrice, designer). Leurs retours ont conduit à : votes qui reviennent réellement aux parents, accessibilité (focus, ARIA, contrastes AA), règles exactes, accords grammaticaux dans le Labo, filtres anti‑mots disgracieux, et corrections de ~150 étymologies.
