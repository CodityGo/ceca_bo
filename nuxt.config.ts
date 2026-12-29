// https://nuxt.com/docs/api/configuration/nuxt-config
import type { PrimeVueLocaleOptions } from 'primevue/config'
import primevueEs from './theme/primevue-es'
import CercaPreset from './theme/cerca-preset'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  // Panel privado: no lo indexa nadie, así que va como SPA (igual que el panel
  // de p2p) y se sirve estático con `nuxt generate`.
  ssr: false,

  devtools: { enabled: true },

  devServer: {
    port: process.env.NITRO_PORT ? Number(process.env.NITRO_PORT) : 3102,
  },

  app: {
    head: {
      titleTemplate: '%s · Cerca BO',
      title: 'Back office',
      htmlAttrs: { lang: 'es' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'robots', content: 'noindex, nofollow' },
        { name: 'theme-color', content: '#1F3566' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  css: [
    'primeicons/primeicons.css',
    '@fontsource-variable/nunito/index.css',
    'material-symbols/rounded.css',
    '~/assets/css/main.css',
    '@/assets/scss/main.scss',
  ],

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData:
            '@use "~/assets/scss/abstracts/_variables.scss" as *;',
        },
      },
    },
  },

  runtimeConfig: {
    public: {
      API_BASE_URL: process.env.NUXT_PUBLIC_API_BASE_URL,
      SHORT_NAME: process.env.NUXT_PUBLIC_SHORT_NAME,
    },
  },

  components: [{ path: '~/components', pathPrefix: false }],

  modules: [
    '@primevue/nuxt-module',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
  ],

  // Los stores se importan explícitamente en cada pantalla.
  pinia: {
    storesDirs: [],
  },

  i18n: {
    locales: [{ code: 'es', file: 'es.ts', name: 'Español' }],
    defaultLocale: 'es',
    strategy: 'no_prefix',
    detectBrowserLanguage: false,
    langDir: 'lang',
    vueI18n: 'i18n.config',
  },

  primevue: {
    usePrimeVue: true,
    autoImport: true,
    options: {
      locale: primevueEs as PrimeVueLocaleOptions,
      theme: {
        preset: CercaPreset,
        options: {
          darkModeSelector: '.app-dark',
          cssLayer: {
            name: 'primevue',
            order: 'tailwind-base, primevue, tailwind-utilities',
          },
        },
      },
    },
  },

  nitro: {
    compressPublicAssets: {
      gzip: true,
      brotli: true,
    },
  },
})
