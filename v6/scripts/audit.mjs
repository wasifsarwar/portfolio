import { chromium, webkit, firefox } from 'playwright';
import { preview } from 'vite';
import { mkdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import axe from 'axe-core';
const server = process.env.AUDIT_URL
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } });
const url = process.env.AUDIT_URL || server.resolvedUrls.local[0];
await mkdir('review', { recursive: true });
const failures = [];
// Netlify can serve /about without the trailing slash used by the local preview.
const atPath = (path) => (url) => url.pathname === path || url.pathname === path + '/';
// Finish lazy image requests before navigating away, and fail on undecodable artwork.
async function checkImages(page) {
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    );
  });
}
try {
  for (const engine of [chromium, webkit, firefox]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ baseURL: url, reducedMotion: 'reduce' });
      page.setDefaultTimeout(4500);
      page.on('pageerror', (e) => failures.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') failures.push(m.text().slice(0, 175));
      });
      let requests = 0;
      page.on('request', (r) => {
        if (r.url().endsWith('/projects/dhaka-dash.webp')) requests++;
      });
      for (const route of ['/', '/work/', '/playground/', '/about/']) {
        const name = route.split('/')[1] || 'home';
        for (const width of engine === chromium ? [1440, 390, 320, 768, 840, 1024] : [1280, 375]) {
          await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
          await page.goto(route);
          await checkImages(page);
          await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          });
          assert.equal(await page.locator('h1').count(), 1);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (overflow > 0) failures.push([name, width, overflow]);
          if (engine === chromium && [1440, 390, 840].includes(width)) {
            if (name === 'playground') {
              await page.locator('#mindpulse').scrollIntoViewIfNeeded();
              await page.waitForFunction(() => !!document.querySelector('video')?.poster);
              await page.evaluate(async () => {
                const poster = new Image();
                poster.src = document.querySelector('video').poster;
                await poster.decode();
                window.scrollTo(0, 0);
              });
            }
            await page.screenshot({ path: 'review/' + name + width + '.png', fullPage: true });
            await page.evaluate(axe.source);
            const violations = await page.evaluate(async () =>
              (await window.axe.run()).violations.map((v) => [
                v.id,
                ...v.nodes.slice(0, 3).map((n) => n.target),
              ]),
            );
            if (violations.length) failures.push([name, width, violations]);
          }
        }
      }
      await page.goto('/');
      assert.equal(await page.locator('#about').count(), 0);
      await page.getByRole('link', { name: 'About', exact: true }).click();
      await page.waitForURL(atPath('/about'));
      assert.equal(await page.locator('nav [aria-current]').innerText(), 'About');
      assert.equal(await page.locator('canvas, #cache, #experience').count(), 0);
      for (const path of ['/about', '/about.html']) {
        await page.goto(path);
        await page.getByRole('heading', { name: 'Hi, I’m Wasif.' }).waitFor();
      }
      await page.goto('/#about');
      await page.waitForURL(atPath('/about'));
      await page.goto('/');
      await page.locator('figcaption a').click();
      await page.waitForURL(atPath('/about'));
      await page.goto('/');
      await page.getByLabel('Next place').press('Enter');
      await page.locator('figcaption b').getByText('Philadelphia').waitFor();
      await page.getByLabel('Next place').click();
      await page.locator('figcaption b').getByText('Dhaka').waitFor();
      await page.getByText('Nike', { exact: true }).click();
      await page
        .locator('.selection')
        .getByText(/Connecting stores/)
        .waitFor();
      await page.getByRole('button', { name: 'JPMorgan Chase' }).click();
      await page.locator('.selection').getByText('Payments', { exact: true }).waitFor();
      const before = requests;
      const cache = page.locator('#cache');
      await cache.getByText('Load full image').click();
      const bytes = (await stat('public/projects/dhaka-dash.webp')).size.toLocaleString('en-US');
      await cache.getByText('Cache miss. Fetched ' + bytes + ' bytes from this site.').waitFor();
      await cache.getByText('Request again').click();
      await cache.getByText('Cache hit.', { exact: false }).waitFor();
      assert.equal(requests - before, 1);
      await cache.getByText('Clear cache').click();
      await cache.getByText('Load full image').click();
      await cache.getByText(/Cache miss/).waitFor();
      assert.equal(requests - before, 2);
      if (engine === chromium) {
        await page.getByRole('button', { name: 'Sprout' }).click();
        await cache.getByText('Load full image').click();
        await cache.getByText(/Cache miss/).waitFor();
        await page.getByRole('button', { name: 'Dhaka Dash' }).click();
        await cache.getByText('Load full image').click();
        await cache.getByText(/Cache hit/).waitFor();
        assert.equal(requests - before, 2);
        await page.goto('/#rate-limiter');
        await page.waitForURL('**/playground/#rate-limiter');
      }
      await page.goto('/playground/');
      await checkImages(page);
      for (let i = 0; i < 4; i++) await page.getByText('Send request').click();
      await page.getByText('Request 4 declined').waitFor();
      await page.getByText('Reset', { exact: true }).click();
      await page.getByText('3 of 3 slots free.').waitFor();
      if (engine === chromium) {
        const touch = await browser.newPage({
          baseURL: url,
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        await touch.goto('/');
        await touch.waitForFunction(() => document.fonts.status === 'loaded');
        const globe = touch.locator('canvas');
        const before = await globe.screenshot();
        await touch.getByLabel('Next place').tap();
        await touch.locator('figcaption b').getByText('Philadelphia').waitFor();
        await touch.waitForTimeout(1250);
        assert.notDeepEqual(before, await globe.screenshot());
        await touch.locator('figcaption a').tap();
        await touch.waitForURL('**/playground/#bengalis');
        await touch.close();
      }
      await page.goto('/v5/#rate-limiter');
      await checkImages(page);
      await page.getByRole('button', { name: 'Advance to 11s' }).click();
      await page.getByRole('button', { name: 'Retry request' }).click();
      await page.getByText('Retry accepted at 11s').waitFor();
      assert.equal(new URL(page.url()).pathname, '/v5/');
      const assets = await page.locator('[src], [href^="/"]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('src') || node.getAttribute('href')),
      );
      assert.deepEqual(assets.filter((path) => !path.startsWith('/v5/')), []);
      await page.goto('/v6/');
      await page.locator('#cache').waitFor();
      for (const section of ['work', 'playground', 'about']) {
        await page.locator('nav a[href="/v6/' + section + '/"]').click();
        await page.waitForURL(atPath('/v6/' + section));
        await checkImages(page);
        assert.equal(await page.locator('nav [aria-current]').innerText(), section[0].toUpperCase() + section.slice(1));
      }
      await page.goto('/v6/#rate-limiter');
      await page.waitForURL('**/v6/playground/#rate-limiter');
      await checkImages(page);
      await page.getByText('Send request').waitFor();
      const noJS = await browser.newPage({ baseURL: url, javaScriptEnabled: false });
      for (const [route, h1] of [
        ['/', 'Wasif Siddique.'],
        ['/v5/', 'Wasif Siddique.'],
        ['/v6/', 'Wasif Siddique.'],
        ['/v6/work/', 'Work'],
        ['/v6/playground/', 'Playground'],
        ['/v6/about/', 'Hi, I’m Wasif.'],
        ['/work/', 'Work'],
        ['/about/', 'Hi, I’m Wasif.'],
        ['/about', 'Hi, I’m Wasif.'],
        ['/playground/', 'Playground'],
      ]) {
        await noJS.goto(route);
        assert.equal(await noJS.locator('h1').textContent(), h1);
      }
      console.log(
        engine.name(),
        'routes, controls, cache, limiter, JS-off verified',
        JSON.stringify(failures).slice(0, 980),
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await server?.close();
}
assert.equal(failures.length, 0);
