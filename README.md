# Mes cours de maths

Bienvenue sur la page Github du site web [Mes cours de maths](https://mes-cours-de-maths.fr) !
Il s'agit d'un petit site web (open-source !) où je dépose tous mes cours de mathématiques
ainsi que les ressources qui y sont liées.

![GitHub Created At](https://img.shields.io/github/created-at/Skyost/MesCoursDeMaths)
![GitHub License](https://img.shields.io/github/license/Skyost/MesCoursDeMaths)
![GitHub top language](https://img.shields.io/github/languages/top/Skyost/MesCoursDeMaths)

## Technologies

Pour son développement, ce site web a recours principalement à :

* [Nuxt](https://nuxt.com) et [Vue](https://vuejs.org).
* [ThatLatexLib](https://github.com/Skyost/ThatLatexLib).
* [Bootstrap](https://getbootstrap.com) et [Bootstrap Vue Next](https://bootstrap-vue-next.github.io/bootstrap-vue-next/).

Il est hébergé sur [Github Pages](http://pages.github.com).

## Comment ça marche ?

Afin d'afficher une liste des cours, ce site va télécharger le contenu
d'un dépôt distant qui, lui, contient les données qui suivent cette structure :

```
.
└── données/
    └── latex/
        ├── niveau-1/
        │   ├── images/
        │   ├── grade.json
        │   ├── activite.tex
        │   ├── premier-cours.tex
        │   └── deuxieme-cours.tex
        ├── niveau-2/
        │   ├── images/
        │   ├── grade.json
        │   ├── activite.tex
        │   ├── premier-cours.tex
        │   └── deuxieme-cours.tex
        └── ...
```

Les fichiers `grade.json` permettent d'indiquer que le répertoire courant est
bien celui d'un niveau (`sixieme`, `seconde`, ...) et d'y apporter quelques éléments
de contexte.

Tous les fichiers qui finissent par `-cours.tex` sont ceux qui sont transformés
et affichés (par exemple, [ici](https://mes-cours-de-maths.fr/cours/cinquieme/nombres-relatifs/)).

Enfin, tous les fichiers `.tex` sont compilés afin d'être mis à disposition en téléchargement.

## Travailler sur le site sans compiler les cours

Installer les dépendances avec la version de pnpm indiquée dans `package.json`. Un export de la branche `gh-pages` fournit les textes, les figures et les PDF déjà publiés. Cette méthode permet de tester le site sans accès aux sources des cours.

```sh
pnpm install --frozen-lockfile
git fetch origin gh-pages
mkdir -p ../maths-public
git archive origin/gh-pages _api/latex images pdf | tar -x -C ../maths-public
export MATHS_SNAPSHOT="$PWD/../maths-public"
pnpm dev
```

Utiliser un dossier vide pour chaque nouvel export. Le module `latex-to-content` y lit les index et les chapitres. Seuls les répertoires `_api/latex`, `images` et `pdf` sont servis. Pour essayer une autre version d’un PDF, remplacer le fichier correspondant dans cet export avant de lancer la génération.

Pour travailler depuis les sources, retirer `MATHS_SNAPSHOT` de l’environnement. La génération complète nécessite un accès au dépôt des cours via `GITHUB_PERSONAL_ACCESS_TOKEN`, ainsi que l’environnement LaTeX et Pandoc du workflow. Avec Ghostscript installé, `MATHS_GRAYSCALE=true` convertit les figures importées et les émojis des nouveaux PDF de cours destinés à l’impression.

## Repères dans le code

* `app/composables/useCatalogue.ts` charge les index des classes sans télécharger les chapitres. La recherche est définie dans `app/site/search.ts`.
* `modules/latex-to-content/lesson.ts` prépare le sommaire, les titres et les corrections lors du rendu du chapitre. Les liens `#correction-1`, `#correction-2`, etc. sont aussi utilisés par les PDF.
* `MathDocument.vue` gère le zoom et l’impression d’un exercice. Les composants `LessonPdf.vue` et `LessonResources.vue` présentent les documents associés.

## Vérifier et prévisualiser une modification

Avec l’export ci-dessus et Node.js 22.18 ou ultérieur, exécuter les vérifications depuis la racine du dépôt.

```sh
pnpm exec nuxt prepare
node --test test/*.test.mjs
pnpm exec eslint app modules nuxt.config.ts test
pnpm exec stylelint 'app/**/*.{scss,vue}'
MATHS_PREVIEW=true pnpm generate
```

Le mode de prévisualisation désactive l’indexation et la génération du fichier `CNAME` de production. Vérifier le résultat dans `.output/public`, notamment la recherche, une correction ouverte depuis son ancre, les quatre PDF et l’affichage sur mobile.

La publication de la préversion est manuelle. Les PR ne déclenchent pas de publication. Les modifications intégrées à la branche principale et les mises à jour des cours conservent le circuit de publication habituel.

## Licence

Ce projet est disponible sous licence [GNU GPL v3](https://github.com/Skyost/MesCoursDeMaths/blob/main/LICENSE).
Les contenus que vous pouvez y trouver sont, eux, disponibles sous licence
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).

## Contributions

Toutes les contributions sont appréciées ! N'hésitez pas à :

* [Envoyer](https://github.com/Skyost/MesCoursDeMaths/stargazers) une étoile sur GitHub.
* [Signaler](https://github.com/Skyost/MesCoursDeMaths/issues/new/choose) une erreur ou demander une nouvelle
  fonctionnalité.
* [Donner](https://paypal.me/Skyost) pour supporter le développeur.
