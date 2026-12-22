import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { preview } from 'vite';

const sizes = [[667, 320], [890, 1120], [1440, 900]];
const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } });

async function check(page, phone, reduced) {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.setDefaultTimeout(4500);
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('main h1').waitFor();
  const layout = async () => {
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(overflow, 0, 'Horizontal overflow: ' + overflow + 'px');
  };
  await layout();
  const cover = page.locator('.system-cover');
  assert.equal(await cover.evaluate(el => getComputedStyle(el).animationName), reduced ? 'none' : 'open-stack');
  const menu = page.getByRole('button', { name: 'Toggle menu' });
  const projects = page.locator('nav a[href="#projects"]');
  assert.equal(await menu.isVisible(), phone, 'Unexpected navigation breakpoint');
  if (phone) {
    await menu.press('Enter');
    await page.locator('nav a[href="#contact"]').focus();
    await page.keyboard.press('Escape');
    assert.ok(await menu.evaluate(el => el === document.activeElement && el.ariaExpanded === 'false'),
      'Escape must close navigation and restore focus');
    await menu.press('Space');
  }
  await projects.press('Enter');
  await page.waitForURL(url => url.hash === '#projects');
  await page.waitForFunction(() => {
    const heading = document.querySelector('#projects h2').getBoundingClientRect();
    return heading.top >= document.querySelector('.site-header').getBoundingClientRect().bottom
      && heading.bottom <= innerHeight;
  });
  await page.locator('nav a[href="#projects"][aria-current="location"]').waitFor({ state: 'attached' });
  if (phone) assert.equal(await menu.getAttribute('aria-expanded'), 'false');

  const demo = page.locator('#limiter-demo');
  const timeline = demo.locator('.window');
  const motion = await timeline.evaluate(el => ({
    x: el.getBoundingClientRect().left,
    smooth: getComputedStyle(document.documentElement).scrollBehavior === 'smooth',
    seconds: parseFloat(getComputedStyle(el).transitionDuration),
  }));
  assert.equal(motion.smooth, !reduced, 'Scroll behavior ignored motion preference');
  assert.ok(reduced ? motion.seconds === 0 : motion.seconds > 0 && motion.seconds <= 1,
    'Unexpected sliding-window transition: ' + motion.seconds + 's');
  const advance = demo.getByRole('button', { name: 'Advance to 11s' });
  await advance.press('Enter');
  await demo.getByRole('status').filter({ hasText: /expired/i }).waitFor();
  // WebKit can apply the SVG transform without reflecting it in computed CSS.
  await page.waitForFunction(start => {
    const el = document.querySelector('#limiter-demo .window');
    return el.getBoundingClientRect().left > start + 1 && !el.getAnimations().length;
  }, motion.x);
  await layout();
  await page.keyboard.press('Space');
  await demo.getByRole('status').filter({ hasText: /accepted/i }).waitFor();
  await page.keyboard.press('Enter');
  await demo.getByRole('status').filter({ hasText: /declined/i }).waitFor();
  for (const id of ['gocart', 'mindpulse']) {
    const details = page.locator('#' + id + ' details');
    await details.locator('summary').press('Enter');
    assert.ok(await details.evaluate(el => el.open), id + ' disclosure failed to open');
    await layout();
    await page.keyboard.press('Enter');
    assert.ok(await details.evaluate(el => !el.open), id + ' disclosure failed to close');
  }
  if (!phone) {
    for (const id of ['about', 'contact']) {
      const link = page.locator('nav a[href="#' + id + '"]');
      await link.press('Enter');
      await page.waitForURL(url => url.hash === '#' + id);
      await page.locator('nav a[href="#' + id + '"][aria-current="location"]').waitFor();
      await page.waitForFunction(section => {
        const rect = document.querySelector('#' + section + ' h2').getBoundingClientRect();
        return rect.top >= document.querySelector('.site-header').getBoundingClientRect().bottom
          && rect.bottom <= innerHeight;
      }, id);
      assert.equal(await page.locator('nav [aria-current]').count(), 1);
    }
  }
  assert.deepEqual(failures, []);
}

async function checkStatic(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 700 } });
  try {
    await page.goto(server.resolvedUrls.local[0]);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('#projects article').count(), 7);
    assert.ok(await page.locator('a[href="mailto:wasif.sarwar9@gmail.com"]').first().isVisible());
    assert.ok(await page.locator('nav a[href="#projects"]').isVisible());
    assert.equal(await page.locator('button:visible').count(), 0);
    assert.equal(await page.locator('.resume').getAttribute('href'), '/resume/Wasif_Sarwar_Siddique_Resume.pdf');
    console.log(browser.browserType().name(), 'static HTML passed');
  } finally {
    await page.close();
  }
}

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      await checkStatic(browser);
      for (const [width, height] of sizes) for (const reducedMotion of ['no-preference', 'reduce']) {
        const label = `${engine.name()} ${width}×${height} ${reducedMotion}`;
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
        try {
          await check(page, width < 768, reducedMotion === 'reduce');
          console.log(label, 'passed');
        } catch (error) {
          console.error(label, error, await page.evaluate(() => ({
            hash: location.hash,
            active: document.querySelector('nav [aria-current]')?.getAttribute('href'),
            remaining: document.documentElement.scrollHeight - scrollY - innerHeight,
            about: document.querySelector('#about').getBoundingClientRect().top,
            contact: document.querySelector('#contact').getBoundingClientRect().top,
          })));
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
