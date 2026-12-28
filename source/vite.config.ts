import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ mode }) => mode === 'single'
  ? { base: './', plugins: [react()], publicDir: false, build: { outDir: 'dist-single', assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true } } } }
  : { base: './', plugins: [react()], build: { chunkSizeWarningLimit: 600 } });
