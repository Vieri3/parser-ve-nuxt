// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app:{
    head:{
      title: 'PARSER-VE || NUXT',
      link: [{ rel: 'icon', type: 'image/x-icon', href: 'https://www.virtual-economics.eu/public/journals/1/favicon_en_US.png'}]
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss']
})