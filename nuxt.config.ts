// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  vite: {
    plugins: [
      tailwindcss()
    ]
  },
  css: [
    '@/assets/css/main.css',
  ],
  components: [{ path: '~/core/components', prefix: 'Ui' }],
  imports: { dirs: ['core/**'] },
  modules: [
    '@nuxt/icon',
    '@nuxt/fonts',
    '@nuxt/eslint',
    '@nuxtjs/color-mode',
    '@pinia/nuxt'
  ]
})