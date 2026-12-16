import { defineNuxtConfig } from 'nuxt/config'
import StylelintPlugin from 'vite-plugin-stylelint'
import eslintPlugin from '@nabla/vite-plugin-eslint'
import siteMeta from './app/site/meta'

// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    'nuxt-cname-generator',
    '~/../modules/default-options-registerer',
    '~/../modules/commit-sha-file-generator',
    '~/../modules/content-downloader',
    '~/../modules/latex-bundles-generator',
    '~/../modules/latex-pdf-generator',
    '~/../modules/latex-to-content',
    '@bootstrap-vue-next/nuxt',
    '@nuxt/fonts',
    'nuxt-link-checker',
    '@nuxtjs/sitemap',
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
        { name: 'theme-color', content: '#0d47a1' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  css: [
    '~/assets/app.scss'
  ],

  site: {
    url: siteMeta.url,
    name: siteMeta.title,
    trailingSlash: true
  },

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

  fonts: {
    provider: 'google',
    defaults: {
      weights: [400],
      styles: ['normal']
    },
    families: [
      { name: 'Montserrat', global: true },
      { name: 'Raleway', global: true }
    ]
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
