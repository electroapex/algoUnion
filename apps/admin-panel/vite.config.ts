import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  base: '/admin-app/',
  build: {
    outDir: '../main/public/admin-app',
    emptyOutDir: true,
    manifest: true,
  },
  plugins: [react()],
                            css: {
                              preprocessorOptions: {
                                scss: {}, // Enable SASS/SCSS support
                              },
                            },
});
