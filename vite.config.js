import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Publication du site sur GitHub Pages à l'adresse /Enigma/.
export default defineConfig({
  plugins: [react()],
  base: '/Enigma-preview/',
  server: { host: '0.0.0.0' }
});
