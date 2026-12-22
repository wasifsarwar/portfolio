import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { preview } from 'vite';

async function checkLayout(page) {
  const { width, actual, offenders } = await page.evaluate(async () => {
    await document.fonts.ready;
    const width = document.documentElement.clientWidth;
    const offenders = [...document.querySelectorAll('header a, button, main a, summary, video, pre')]
      .filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && (rect.left < -1 || rect.right > width + 1 || el.scrollWidth > el.clientWidth + 1);
      }).map(el => el.textContent.trim().slice(0, 45) || el.tagName);
    return { width, actual: document.documentElement.scrollWidth, offenders };
  });
  assert.equal(width, page.viewportSize().width, 'Unexpected mobile viewport scaling');
  assert.ok(actual <= width && !offenders.length, JSON.stringify({ width, actual, offenders }));
}

async function checkAccessibilityTree(page) {
  const session = await page.context().newCDPSession(page);
  try {
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    const articles = nodes.filter(node => node.role.value === 'article');
    const headings = await page.locator('#projects article :is(h3, h4):first-of-type').allTextContents();
    const names = articles.map(node => node.name.value);
    assert.equal(names.length, 7);
    assert.equal(new Set(names).size, 7);
    for (const name of names) assert.ok(name && headings.includes(name), 'Missing project heading for ' + name);
    const status = nodes.find(node => node.role.value === 'status');
    assert.equal(status?.properties.find(property => property.name === 'live')?.value.value, 'polite');
    assert.equal(status?.properties.find(property => property.name === 'atomic')?.value.value, true);
    console.log('Chromium accessibility tree passed for seven articles and the live simulation status');
  } finally {
    await session.detach();
  }
}

async function checkPhone(page, portrait) {
  const toggle = page.getByRole('button', { name: 'Toggle menu' });
  const projects = page.locator('nav a[href="#projects"]');
  const landscape = { width: portrait.height, height: portrait.width };
  const demo = page.locator('#limiter-demo');
  await toggle.tap();
  await projects.waitFor();
  await checkLayout(page);
  await page.setViewportSize(landscape);
  if (landscape.width >= 768) {
    await page.locator('.toggle[aria-expanded="false"]').waitFor({ state: 'attached' });
    assert.ok(!await toggle.isVisible(), 'Menu button stayed visible after rotation');
  }
  await checkLayout(page);
  await projects.tap();
  await page.waitForURL(url => url.hash === '#projects');
  await page.locator('nav a[href="#projects"][aria-current]').waitFor({ state: 'attached' });
  await demo.getByRole('button', { name: 'Advance to 11s' }).tap();
  await demo.getByRole('status').filter({ hasText: /expired/i }).waitFor();
  await page.setViewportSize(portrait);
  await toggle.waitFor();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'Menu reopened after rotation');
  await demo.getByRole('button', { name: 'Retry request' }).tap();
  await demo.getByRole('status').filter({ hasText: /accepted/i }).waitFor();
  for (const id of ['gocart', 'mindpulse']) {
    await page.locator('#' + id + ' summary').tap();
    await page.locator('#' + id + ' details[open]').waitFor();
  }
  await checkLayout(page);
  await toggle.tap();
  await page.locator('nav a[href="#contact"]').tap();
  await page.waitForURL(url => url.hash === '#contact');
  await page.locator('nav a[href="#contact"][aria-current]').waitFor({ state: 'attached' });
}

async function checkZoom(page) {
  // Match 1280×800 at 200% page zoom using half as many CSS pixels and double DPR.
  await page.setViewportSize({ width: 640, height: 400 });
  await checkLayout(page);
  await page.getByRole('button', { name: 'Toggle menu' }).tap();
  await page.locator('nav a[href="#experience"]').tap();
  await page.waitForURL(url => url.hash === '#experience');
  await checkLayout(page);
  if (page.context().browser().browserType() === chromium) {
    // In addition to the reflow test, emulate actual visual viewport magnification.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
    await page.waitForFunction(() => visualViewport.scale >= 1.99 && visualViewport.width <= 321);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
    await page.waitForFunction(() => visualViewport.scale === 1);
    await cdp.detach();
  }
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } });
try {
  for (const engine of [chromium, webkit, firefox]) {
    const browser = await engine.launch();
    console.log(engine.name(), browser.version());
    try {
      for (const [width, height] of [[320, 568], [390, 844], [1280, 800]]) {
        const phone = width < 768;
        const label = phone ? `${width}×${height} portrait ↔ landscape` : '200% reflow';
        const page = await browser.newPage({
          viewport: { width, height }, hasTouch: true, deviceScaleFactor: 2,
          // Firefox supports touch and viewport emulation but not Playwright's mobile mode.
          isMobile: engine === firefox ? undefined : phone, reducedMotion: 'reduce',
        });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.setDefaultTimeout(4500);
        try {
          await page.goto(server.resolvedUrls.local[0]);
          await page.locator('main h1').waitFor();
          await checkLayout(page);
          if (engine === chromium && !phone) await checkAccessibilityTree(page);
          if (phone) await checkPhone(page, { width, height });
          else await checkZoom(page);
          assert.deepEqual(errors, []);
          console.log(label, 'passed');
        } catch (error) {
          console.error(label, error);
          process.exitCode = 1;
        } finally {
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
