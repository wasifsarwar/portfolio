import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react()],
  server: { port: 60224, strictPort: true, host: "127.0.0.1" },
  build: {
    outDir: 'build',
    copyPublicDir: false,
    // All four pages are prerendered. Only the two demos need a React entry.
    cssCodeSplit: false,
    manifest: true,
    rolldownOptions: {
      input: { index: 'index.html', home: 'src/home.tsx', playground: 'src/playground.tsx' },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
}));
