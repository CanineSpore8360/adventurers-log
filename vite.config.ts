
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/adventurers-log/",

  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: ["favicon.svg"],

      manifest: {
        name: "Adventurer's Log",
        short_name: "Adventurer",
        description: "Ton journal d'aventure personnel",

        lang: "fr-FR",
        theme_color: "#382419",
        background_color: "#ead7ad",

        display: "standalone",
        orientation: "any",

        start_url: "./",
        scope: "./",

        icons: [
          {
            src: "./pwa-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "./pwa-512.png",
            sizes: "512x512",
            type: "image/png"
          },
          {
            src: "./pwa-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ]
      },

      workbox: {
        navigateFallback: "index.html",

        globPatterns: [
          "**/*.{js,css,html,svg,png,ico,webmanifest}"
        ]
      }
    })
  ]
});
