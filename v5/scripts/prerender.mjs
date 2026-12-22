import { cp, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

// Keep the original portrait and retired app icons in the checkout only.
const legacyImages = new Set(['LinkedInHeadshot.jpg', 'logo192.png', 'logo512.png']);
await cp('public', 'build', {
  recursive: true,
  filter: source => !legacyImages.has(basename(source)),
});

// Ship the notices for the client runtime, icons and self-hosted fonts.
const packages = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/sora', '@fontsource/jetbrains-mono'];
const notices = await Promise.all(packages.map(async name => {
  const license = await readFile('node_modules/' + name + '/LICENSE', 'utf8');
  return name + '\n\n' + license.trim();
}));
await writeFile('build/third-party-notices.txt', notices.join('\n\n---\n\n') + '\n');

// Reuse the site's TSX and CSS imports without starting a listener or touching the live dev cache.
const vite = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-static',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const html = await readFile('build/index.html', 'utf8');
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Missing empty portfolio root in Vite output');
  const content = renderToString(createElement(App));
  await writeFile('build/index.html', html.replace(root, () => '<div id="root">' + content + '</div>'));
} finally {
  await vite.close();
}
