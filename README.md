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

## Générer les cours

Le générateur peut fonctionner seul, avec Node.js 22.18 ou ultérieur et la version de pnpm indiquée dans `package.json`.
La compilation utilise LuaLaTeX, `latexmk`, Pandoc et les outils de conversion d’images de l’environnement du workflow.

### À partir d’une copie locale

```sh
pnpm install --frozen-lockfile
export MATHS_SOURCE="/chemin/vers/Cours/latex"
pnpm courses:generate --grade quatrieme --lesson pythagore
MATHS_SNAPSHOT="$PWD/node_modules/.courses/selection" pnpm dev
```

Le chemin doit désigner le dossier qui contient `common/` et les répertoires des niveaux.
On peut également le passer à une seule commande avec `--source /chemin/vers/Cours/latex`.
La compilation s’effectue dans une copie temporaire. Les PDF et les sources du dossier de départ restent intacts.

| Commande | Contenu | Dossier sous `node_modules/.courses/` |
| --- | --- | --- |
| `pnpm courses:generate` | Tous les niveaux, les figures, les PDF et les index JSON | `site/` |
| `pnpm courses:generate --grade quatrieme` | Un niveau et ses ressources | `selection/` |
| `pnpm courses:generate --lesson pythagore` | Les chapitres portant cet identifiant et leurs ressources associées | `selection/` |
| `pnpm courses:generate --grade quatrieme --lesson pythagore --pdf-only` | Les PDF du chapitre, des activités, du recueil et des autres ressources associées | `pdf-only/pdf/` |

Les filtres se combinent. Avec `--lesson`, les ressources générales du niveau sont omises de l’index.
L’option `--pdf-only` fonctionne aussi sans filtre et dispense de Pandoc. Un export PDF seul ne peut pas servir de `MATHS_SNAPSHOT`.
Chaque commande remplace le contenu de son dossier de sortie après une génération réussie.
Les fichiers `.checksums` permettent de réutiliser les PDF et figures inchangés.

### À partir de GitHub

Sans `MATHS_SOURCE` ni `--source`, le générateur lit la branche `main` du dépôt des cours avec `GITHUB_PERSONAL_ACCESS_TOKEN`.
Il télécharge l’archive de la révision exacte indiquée dans les métadonnées et la conserve sous `node_modules/.courses/sources/`.
Lors de la première génération, les fichiers de `gh-pages` peuvent servir de cache.

`pnpm generate` conserve la génération complète du site. `pnpm dev`, `pnpm build` et `pnpm generate` utilisent, par ordre de priorité, un export existant (`MATHS_SNAPSHOT`), les sources locales (`MATHS_SOURCE`) ou GitHub.
`pnpm exec nuxt prepare` peut préparer les types sans accès aux cours.
Avec Ghostscript installé, `MATHS_GRAYSCALE=true` convertit les figures importées et les émojis des PDF de cours destinés à l’impression.

### Conventions des sources

```text
latex/
├── common/
│   └── includes/
└── quatrieme/
    ├── grade.json
    ├── names.json
    ├── images/
    ├── pythagore-cours.tex
    ├── pythagore-activite-1.tex
    ├── pythagore-fiche-1.tex
    └── rituel-1.tex
```

* `grade.json` décrit le niveau. Son `id` correspond au nom du répertoire. `otherResources` contient les ressources générales, chacune avec `name`, `description` et `url`.
* Un fichier `-cours.tex` définit un chapitre. Il contient `\doc` et `\chapterNumber{…}`. Le titre explicite de `\doc[Titre]` ou `\doc{Titre}` est prioritaire. Sinon, `names.json` fournit le titre par nom de fichier sans extension, puis par le préfixe le plus long terminé par `*`.
* Les suffixes `-activite-…`, `-fiche-…`, `-evaluation`, `-interrogation`, `-dm` et `-tp` associent un document au chapitre de même identifiant. Le recueil `-activites.pdf` regroupe ses activités. Les commentaires `%-- bundle-preamble-skip --%` et `%-- bundle-content-skip --%` dans le préambule excluent la partie correspondante du recueil.
* Les cours ont quatre variantes PDF, avec les suffixes `-eleve` et `-impression` combinables. Les documents autonomes, comme les rituels, sont également compilés.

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

Utiliser un dossier vide pour chaque nouvel export. Le module `courses` y lit les index et les chapitres. Seuls les répertoires `_api/latex`, `images` et `pdf` sont servis. Pour essayer une autre version d’un PDF, remplacer le fichier correspondant dans cet export avant de lancer la génération.

## Repères dans le code

* `generator/index.ts` orchestre la génération. `generator/sources/` prépare la copie de travail et `generator/catalogue/` lit les documents, associe les ressources et écrit les index.
* `generator/pdf/` construit les recueils et les variantes. `generator/html/` transforme les chapitres avec Pandoc et KaTeX. Les modèles LaTeX sont sous `generator/templates/`.
* `modules/courses/` raccorde l’export à Nuxt et enregistre les routes de l’API et du prérendu.
* `app/composables/useCatalogue.ts` charge les index des classes sans télécharger les chapitres. La recherche est définie dans `app/site/search.ts`.
* Les listes de chapitres sont dans `app/components/Chapter/`. Le filtre utilise le titre ou le numéro défini par `\chapterNumber`, même si certains chapitres manquent. Pour changer une vignette, remplace `latex/<classe>/images/<chapitre>-cours/image.svg` dans le dépôt des cours. Le générateur la publie sous `/images/<classe>/<chapitre>-cours/image.svg`.
* `app/pages/index.vue` assemble les sections de l’accueil définies dans `app/components/Home/`. Pour ajouter un lien utile, complète la liste de `HomeResources.vue` et place son illustration dans `public/images/index/<id>.svg`.
* L’accueil et la page « À propos » partagent le bandeau `PageHero.vue` et les liens illustrés `ResourceLink.vue`. Les projets sont dans `app/components/About/AboutProjects.vue` et leurs illustrations dans `public/images/about/`.
* `app/components/About/AboutContact.vue` charge reCAPTCHA à l’envoi. Pour tester le formulaire sans envoyer de message, simule reCAPTCHA et la réponse de `siteMeta.contact.url`. En cas d’échec, les champs doivent rester remplis pour permettre un nouvel essai.
* `modules/courses/lesson.ts` prépare le sommaire, les titres et les corrections lors du rendu du chapitre. Les liens `#correction-1`, `#correction-2`, etc. sont aussi utilisés par les PDF.
* `MathDocument.vue` gère le zoom et l’impression d’un exercice. Les composants `LessonPdf.vue` et `LessonResources.vue` présentent les documents associés.

## Vérifier et prévisualiser une modification

Avec l’export ci-dessus et Node.js 22.18 ou ultérieur, exécuter les vérifications depuis la racine du dépôt.

```sh
pnpm exec nuxt prepare
node --test test/*.test.mjs
pnpm exec eslint app generator modules nuxt.config.ts test
pnpm exec stylelint 'app/**/*.{scss,vue}'
MATHS_PREVIEW=true pnpm generate
```

Le mode de prévisualisation désactive l’indexation et la génération du fichier `CNAME` de production. Vérifier le résultat dans `.output/public`, notamment la recherche, une correction ouverte depuis son ancre, les quatre PDF et l’affichage sur mobile.

### Déploiement de la préversion

Chaque push sur `refonte-v2` dans `MesCoursDeMaths` ou `Cours-HD` lance le [workflow de préversion](.github/workflows/preview.yml).
Il utilise les deux branches de refonte. Le secret Actions `PERSONAL_ACCESS_TOKEN` de chaque dépôt sert uniquement à accéder à l’autre dépôt, en lecture pour les cours et en écriture pour la publication du site.

Quand les sources LaTeX, le générateur et les dépendances sont inchangés, le workflow réutilise les cours de la dernière préversion.
Sinon, il compile les niveaux concernés dans `skyost/latex-docker`, jusqu’à trois en parallèle. Les variantes d’impression concernées sont converties en niveaux de gris.
Le cache Actions accélère les compilations suivantes. Un échec de génération ou des contrôles interrompt la publication.

La branche `v2-pages` est réservée au résultat généré. Cloudflare Pages sert son dossier `public/` sur [v2.mes-cours-de-maths.fr](https://v2.mes-cours-de-maths.fr/).
Le fichier `courses.key` contient les empreintes des sources pour l’ensemble des cours et pour chaque niveau. Les révisions publiées sont disponibles dans [la préversion](https://v2.mes-cours-de-maths.fr/_api/latest-commit.json).
Le [Worker de déploiement](.github/cloudflare/README.md) vérifie l’identité du workflow avant de déclencher la publication.
La production conserve son workflow et sa branche `gh-pages`.

### Miroir sur La Forge des communs numériques éducatifs

Le [workflow de synchronisation](.github/workflows/forge.yml) copie la branche `main` du site et son historique vers [La Forge](https://forge.apps.education.fr/) à chaque push sur `main`. Les autres branches, les tags et le dépôt des cours restent indépendants.

1. Crée un projet vide sur La Forge, sans README ni commit initial.
2. Crée un [jeton d’accès de projet](https://docs.gitlab.com/user/project/settings/project_access_tokens/) avec la seule portée `write_repository`. Choisis un rôle autorisé à pousser sur `main`, y compris si elle est protégée.
3. Dans les paramètres GitHub du dépôt, sous **Secrets and variables → Actions**, enregistre le jeton dans le secret `FORGE_TOKEN`. Ajoute ensuite la variable `FORGE_PROJECT` avec le chemin du projet, par exemple `mon-groupe/mes-cours-de-maths`, sans le domaine ni le suffixe `.git`.

Le workflow reste inactif tant que `FORGE_PROJECT` est vide. Pour initialiser le miroir ou reprendre la synchronisation après un renouvellement du jeton, lance **Actions → Miroir sur La Forge → Run workflow** sur `main`.
Le workflow relit toujours la dernière révision de `main` sur GitHub. Si les historiques divergent, le push échoue pour préserver les commits propres à La Forge.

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
