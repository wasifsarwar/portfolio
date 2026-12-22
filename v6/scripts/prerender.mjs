import { hash } from 'node:crypto';
import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

// Keep the original portrait and retired app icons in the checkout only.
const legacyImages = new Set(['LinkedInHeadshot.jpg', 'logo192.png', 'logo512.png']);
await cp('public', 'build', {
  recursive: true,
  filter: (source) => !legacyImages.has(basename(source)),
});

// Give unfurlers a new URL whenever the artwork changes. Keep /og-image.png for older links.
const image = await readFile('build/og-image.png');
const imageName = 'og-image-' + hash('sha256', image).slice(0, 12) + '.png';
await writeFile('build/' + imageName, image);

// Ship the notices for the client runtime, icons and self-hosted fonts.
const packages = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/newsreader',
  '@fontsource-variable/sora',
  '@fontsource/jetbrains-mono',
];
const notices = await Promise.all(
  packages.map(async (name) => {
    const license = await readFile('node_modules/' + name + '/LICENSE', 'utf8');
    return name + '\n\n' + license.trim();
  }),
);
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
  const html = (await readFile('build/index.html', 'utf8')).replaceAll('/og-image.png', '/' + imageName);
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Missing empty portfolio root in Vite output');
  const descriptions = {
    work: 'Wasif Siddique’s backend engineering work in payments, digital evidence, television scheduling and retail data pipelines.',
    playground: 'Try Wasif Siddique’s sliding-window rate limiter and explore his personal projects, including Dhaka Dash and Bengalis of Philadelphia.',
    about: 'Wasif Siddique on studying aeronautics, streaming video from drones, and building personal projects inspired by Dhaka and Philadelphia.',
  };
  for (const page of ['home', 'work', 'playground', 'about']) {
    const path = page === 'home' ? '/' : '/' + page + '/';
    const name = page[0].toUpperCase() + page.slice(1);
    let template =
      page === 'home'
        ? html
        : html
            .replace('<title>', '<title>' + name + ' · ')
            .replaceAll(
              'content="Wasif Siddique — Backend Engineer |',
              'content="' + name + ' · Wasif Siddique — Backend Engineer |',
            )
            .replaceAll('https://wasifsiddique.com/"', 'https://wasifsiddique.com' + path + '"');
    const description = descriptions[page];
    if (description) {
      template = template.replace(
        /(<meta\s+(?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]+/g,
        '$1' + description,
      );
    }
    // Both entry points use the unversioned canonical URL and the same client bundle.
    for (const prefix of ['', '/v6']) {
      const content = renderToString(createElement(App, { page, prefix }));
      const rendered = template.replace(root, () => '<div id="root">' + content + '</div>');
      const out = 'build' + prefix;
      await mkdir(out + path, { recursive: true });
      await writeFile(out + path + 'index.html', rendered);
      // Also support static hosts that resolve extensionless paths to .html.
      if (page === 'about') await writeFile(out + '/about.html', rendered);
    }
  }
} finally {
  await vite.close();
}
