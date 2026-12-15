import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The built app is published under /savedsources/ (GitHub Pages); each outcome of a task is a real path below it (see src/study/nav.js).
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/savedsources/' : '/',
  server: { port: 5173, open: true },
}));
