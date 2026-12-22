import { defineNuxtConfig } from 'nuxt/config'
import StylelintPlugin from 'vite-plugin-stylelint'
import eslintPlugin from '@nabla/vite-plugin-eslint'
import siteMeta from './app/site/meta'

// A local export of gh-pages allows frontend work without a TeX installation.
const snapshot = process.env.MATHS_SNAPSHOT
const preview = process.env.MATHS_PREVIEW === 'true'
const generators = [
  '~/../modules/default-options-registerer',
  '~/../modules/content-downloader',
  '~/../modules/latex-bundles-generator',
  '~/../modules/latex-pdf-generator',
  '~/../modules/latex-to-content'
]

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    ...preview ? [] : ['nuxt-cname-generator', '@nuxtjs/sitemap'],
    '~/../modules/commit-sha-file-generator',
    ...snapshot ? ['~/../modules/latex-to-content/snapshot'] : generators,
    '@bootstrap-vue-next/nuxt',
    'nuxt-link-checker',
    '@nuxtjs/robots',
    '@nuxt/icon'
  ],
  ssr: true,

  app: {
    head: {
      titleTemplate: `%s | ${siteMeta.title}`,
      htmlAttrs: {
        lang: 'fr'
      },
      meta: [
        { name: 'description', content: siteMeta.description },
        { name: 'theme-color', content: '#ffe76a' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/images/notebook.svg' }
      ]
    }
  },

  css: [
    '@fontsource-variable/archivo',
    '@fontsource/archivo-black',
    '~/assets/app.scss'
  ],

  site: {
    url: preview ? 'https://v2.mes-cours-de-maths.fr' : siteMeta.url,
    indexable: !preview,
    name: siteMeta.title,
    trailingSlash: true
  },

  // Register local modules explicitly, in dependency order.
  dir: { modules: 'app/modules' },

  build: {
    transpile: ['bootstrap-vue-next']
  },

  experimental: {
    defaults: {
      nuxtLink: {
        trailingSlash: 'append'
      }
    }
  },
  compatibilityDate: '2026-07-01',

  nitro: {
    // TikZ's temporary files can be present in older exports. The production
    // build still needs checksums to reuse unchanged documents on the next run.
    ignore: [
      '**/*.{tex,aux,log,fls,fdb_latexmk,synctex.gz}',
      '**/.that-latex-lib',
      '**/latex-tmp-*/**',
      ...preview ? ['**/*.checksums'] : []
    ],
    prerender: {
      routes: ['/']
    }
  },

  vite: {
    plugins: [
      StylelintPlugin(),
      eslintPlugin()
    ],
    ssr: {
      noExternal: ['bootstrap-vue-next']
    },
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: [
            'color-functions',
            'global-builtin',
            'import',
            'if-function'
          ]
        }
      }
    }
  },

  eslint: {
    config: {
      stylistic: true
    }
  },

  icon: {
    provider: 'none',
    class: 'vue-icon',
    clientBundle: {
      scan: true
    }
  },

  linkChecker: {
    failOnError: false,
    excludeLinks: [
      '/pdf/**'
    ],
    skipInspections: [
      'link-text',
      'no-uppercase-chars'
    ]
  }
})
