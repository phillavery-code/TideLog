import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages project site: https://phillavery-code.github.io/TideLog/
  base: '/TideLog/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'TideLog Fishing Log',
        short_name: 'TideLog',
        display: 'standalone',
        background_color: '#020617',
        theme_color: '#020617',
      },
    }),
  ],
});
