import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname),
  plugins: [react()],
  server: {
    port: 5173,
    fs: { allow: ['..'] }
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared'),
      '@games': path.resolve(__dirname, '../games'),
      '@assets': path.resolve(__dirname, '../assets')
    }
  },
  build: {
    outDir: 'dist'
  }
});
