import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';

// Build a temporary copy so the archived Phase 5 source stays unchanged.
const dir = await mkdtemp(join(tmpdir(), 'portfolio-v5-'));
try {
  for (const name of ['index.html', 'src', 'public', 'vite.config.mts', 'scripts/prerender.mjs']) {
    await cp('../v5/' + name, join(dir, name), { recursive: true });
  }
  await symlink(resolve('node_modules'), join(dir, 'node_modules'), 'dir');

  // Vite handles bundled URLs. These public asset paths are literals in React.
  for (const name of ['profile.ts', 'components/Hero.tsx', 'components/About.tsx', 'components/Projects.tsx']) {
    const file = join(dir, 'src', name);
    const source = await readFile(file, 'utf8');
    await writeFile(file, source.replace(/(['"])\/(projects\/|resume\/|portrait\.webp)/g, '$1/v5/$2'));
  }
  const index = join(dir, 'index.html');
  const html = await readFile(index, 'utf8');
  await writeFile(index, html.replaceAll('https://wasifsiddique.com/', 'https://wasifsiddique.com/v5/')
    .replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'));
  const manifest = join(dir, 'public/manifest.json');
  const data = JSON.parse(await readFile(manifest, 'utf8'));
  data.start_url = '/v5/';
  for (const icon of data.icons) icon.src = '/v5' + icon.src;
  await writeFile(manifest, JSON.stringify(data, null, 2) + '\n');

  await build({ root: dir, base: '/v5/' });
  execFileSync(process.execPath, ['scripts/prerender.mjs'], { cwd: dir, stdio: 'inherit' });
  await cp(join(dir, 'build'), 'build/v5', {
    recursive: true,
    filter: (file) => !file.endsWith('/sitemap.xml') && !file.endsWith('/robots.txt'),
  });
} finally {
  await rm(dir, { recursive: true, force: true });
}
