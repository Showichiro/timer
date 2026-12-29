import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,mp3}"],
        globIgnores: ["og-image.png"],
      },
      devOptions: {
        enabled: true,
      },
      manifest: {
        name: "タイマー",
        description:
          "複数タイマーの持ち歩きも、切り替えミスもゼロへ。スマホでも PC でも、開いてすぐ使える複数同時計測タイマー。設定はブラウザに自動保存されます。",
        short_name: "タイマー",
        lang: "ja",
        theme_color: "#f7f7f5",
        background_color: "#f7f7f5",
        display: "standalone",
        start_url: "/timer/",
        scope: "/timer/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  base: "/timer/",
  build: {
    sourcemap: true,
    rolldownOptions: {
      plugins: [visualizer()],
    },
  },
});
