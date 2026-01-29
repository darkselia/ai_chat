// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2026-01-28',
    devtools: {enabled: true},
    css: ['~/assets/styles/globals.css'],
    nitro: {
        compatibilityDate: '2026-01-28',
        preset: 'cloudflare-pages',
        prerender: {
            autoSubfolderIndex: false
        }
    }
})
