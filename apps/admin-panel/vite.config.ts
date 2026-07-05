import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  base: '/admin/',
  server: {
    cors: true,
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
  },
  build: {
    outDir: '../main/public/admin',
    emptyOutDir: true,
    manifest: true,
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'class-variance-authority': path.resolve(__dirname, './src/lib/cva-shim.ts'),
      '@tanstack/react-start': path.resolve(__dirname, './src/lib/react-start-shim.ts'),
      'sonner': path.resolve(__dirname, './src/lib/sonner-shim.ts'),
      'react-redux': path.resolve(__dirname, './src/store/index.ts'),
      '@/integrations/supabase/client': path.resolve(__dirname, './src/integrations/supabase/client.ts'),
      '@supabase/supabase-js': path.resolve(__dirname, './src/integrations/supabase/client.ts'),
      'recharts': path.resolve(__dirname, './src/lib/recharts-shim.tsx'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {}, // Enable SASS/SCSS support
    },
  },
});
