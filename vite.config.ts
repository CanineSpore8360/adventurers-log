import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Adventurer's Log",
        short_name: "Adventurer",
        description: "Ton journal d'aventure personnel",

        theme_color: "#382419",
        background_color: "#ead7ad",

        display: "standalone",
        start_url: "/",

        icons: []
      }
    })
  ]
});