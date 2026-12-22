# Déclenchement de la préversion

Le dernier job de GitHub Actions demande un jeton OpenID Connect pour cette préversion.
Le Worker vérifie sa signature et les identifiants des dépôts, de la branche et du workflow.
Il appelle ensuite le [Deploy Hook de Pages](https://developers.cloudflare.com/pages/configuration/deploy-hooks/) du projet `mes-cours-de-maths-v2-auto`, associé à `v2-pages`.
Seul ce job dispose du droit de demander un jeton. Il vérifie ensuite les deux révisions servies.

Le Worker est indépendant du site. Pour le tester et le mettre à jour depuis ce dossier avec Wrangler 4 installé et connecté au compte Cloudflare du site, exécuter les commandes suivantes.

```sh
pnpm --ignore-workspace install --frozen-lockfile
node --test index.test.mjs
wrangler deploy
```

Le secret `DEPLOY_HOOK` contient l’URL complète du hook. En cas de rotation, mettre à jour ce secret avec `wrangler secret put DEPLOY_HOOK`, puis supprimer l’ancien hook dans Pages.
Ne jamais inclure son URL dans le dépôt ou les journaux.
