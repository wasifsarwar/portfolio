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

async function followNav(page, href) {
  const link = page.locator('nav a[href="' + href + '"]');
  if (!(await link.isVisible())) await page.getByRole('button', { name: 'Site menu' }).click();
  await link.click();
}

async function checkFooter(page, route) {
  const onHome = route === '/';
  const link = page.locator('footer').getByRole('link', {
    name: onHome ? 'Back to top' : 'Home',
    exact: true,
  });
  assert.equal(await link.getAttribute('href'), onHome ? '#main' : '/');
  await link.scrollIntoViewIfNeeded();
  if (onHome) assert.ok(await page.evaluate(() => scrollY > 0));
  await link.click();
  await page.waitForURL((u) => u.pathname === '/' && u.hash === (onHome ? '#main' : ''));
  await page.locator('#name').waitFor();
  if (onHome) await page.locator('#main:focus').waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0, 'Footer destination from ' + route);
}

async function checkContact(page) {
  const button = page.getByRole('button', { name: 'Contact', exact: true });
  const panel = page.getByRole('group', { name: 'Contact Wasif' });
  const before = await page.evaluate(() => [location.href, scrollY]);
  await button.click();
  await panel.waitFor();
  const links = await panel.locator('a').evaluateAll((items) => items.map((item) => item.href));
  assert.deepEqual(links, [
    'mailto:wasif.sarwar9@gmail.com',
    'https://github.com/wasifsarwar',
    'https://www.linkedin.com/in/wasifsiddique/',
  ]);
  assert.deepEqual(await page.evaluate(() => [location.href, scrollY]), before);
  const bounds = await panel.boundingBox();
  const { width, height } = page.viewportSize();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width && bounds.y + bounds.height <= height);
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
}

async function checkAnchor(page, hash) {
  await page.waitForURL((url) => url.hash === hash);
  const header = await page.locator('header').boundingBox();
  const heading = await page.locator(hash + ' h2').first().boundingBox();
  assert.ok(Math.abs(header.y) < 1, 'Navigation scrolled away at ' + hash);
  assert.ok(
    heading.y >= header.height - 1 && heading.y < page.viewportSize().height,
    'Heading obscured at ' + hash,
  );
}

async function checkLargeText(browser) {
  const page = await browser.newPage({
    baseURL: url,
    viewport: { width: 320, height: 740 },
    reducedMotion: 'reduce',
  });
  const cdp = await page.context().newCDPSession(page);
  try {
    for (const standard of [20, 32]) {
      await cdp.send('Page.setFontSizes', { fontSizes: { standard } });
      for (const path of ['/', '/work/', '/playground/', '/about/']) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const { clearance, overflow, overlap } = await page.evaluate(() => {
          const root = document.documentElement;
          const labels = [...document.querySelectorAll('.stop span')].map((el) => el.getBoundingClientRect());
          return {
            clearance: parseFloat(getComputedStyle(root).scrollPaddingTop) -
              document.querySelector('header').getBoundingClientRect().height,
            overflow: root.scrollWidth - innerWidth,
            overlap: labels.some((a, i) => labels.slice(i + 1).some((b) =>
              a.right > b.left && a.top < b.bottom && b.top < a.bottom,
            )),
          };
        });
        assert.ok(Math.abs(clearance) < 1, 'Wrong sticky header offset at ' + standard + 'px on ' + path);
        assert.ok(overflow <= 0, 'Horizontal overflow at ' + standard + 'px on ' + path);
        assert.ok(!overlap, 'Overlapping career years at ' + standard + 'px');
      }
    }
  } finally {
    await page.close();
  }
}

async function checkProjectLandings(browser) {
  const page = await browser.newPage({ baseURL: url, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(5000);
  const settle = () => page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await document.activeViewTransition?.finished;
  });
  for (const [width, height] of [[320, 568], [390, 844], [667, 320]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('link', { name: 'Side projects' }).tap();
    await page.waitForURL('**/#beyond');
    await page.waitForFunction(() => {
      const top = document.querySelector('#beyond').getBoundingClientRect().top;
      const bar = document.querySelector('header').getBoundingClientRect().bottom;
      return top >= bar && top <= bar + 13;
    });
    await settle();
    for (const [id, name, action] of [
      ['cache', 'Image caching', 'button.primary'],
      ['dhaka-dash', 'Dhaka Dash', '.launch'],
    ]) {
      const link = page.locator('#beyond a[href="/playground/#' + id + '"]');
      await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await settle();
      const start = await page.evaluate(() => scrollY);
      await link.tap();
      await page.waitForURL('**/playground/#' + id);
      await settle();
      const target = page.locator('#' + id);
      const header = await page.locator('header').boundingBox();
      const top = (await target.boundingBox()).y;
      assert.ok(Math.abs(top - header.height) <= 24, name + ' landed off target at ' + width);
      for (const el of [target.getByRole('heading', { name, exact: true }), target.locator(action)]) {
        const box = await el.boundingBox();
        assert.ok(box.y >= header.height && box.y + box.height <= height, name + ' at ' + width);
      }
      await page.goBack();
      await page.waitForURL('**/#beyond');
      await page.locator('#experience button.jobRow').first().waitFor();
      await settle();
      const end = await page.evaluate(() => scrollY);
      assert.ok(Math.abs(end - start) <= 2, 'Back from ' + name + ' at ' + width + ': ' + start + ' → ' + end);
    }
  }
  await page.close();
}

const jobs = [
  ['Nordstrom', 'nordstrom', /automated profile creation/],
  ['Nike', 'nike', /50M\+ transactions/],
  ['DIRECTV', 'directv', /TV scheduling conflicts/],
  ['Axon', 'axon', /6,000\+ new licenses/],
  ['JPMorgan Chase', 'jpmorgan', /over a million payments a day/],
];

async function checkCareer(page, engine) {
  // WebKit on macOS uses Option+Tab to include links in keyboard navigation.
  const nextLink = engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  assert.deepEqual(
    await page
      .locator('#name, #experience, #beyond, #contact')
      .evaluateAll((els) => els.map((el) => el.id)),
    ['name', 'experience', 'beyond', 'contact'],
  );
  await page.getByRole('link', { name: 'Explore my career' }).click();
  await checkAnchor(page, '#experience');
  const career = page.locator('#experience');
  const entries = career.locator('button.jobRow');
  const slider = career.getByRole('slider', { name: 'Career milestones' });
  const dots = career.locator('.stop');
  await slider.waitFor();
  assert.equal(await entries.count(), jobs.length);
  assert.deepEqual(await dots.allInnerTexts(), ['2018', '2020', '2021', '2022', 'Present']);
  for (const [company] of jobs) {
    const entry = entries.filter({ hasText: company });
    const title = company === 'Nordstrom' ? 'Software Engineering Intern' : 'Software Engineer';
    assert.ok(await entry.isVisible(), 'Missing ' + company);
    assert.ok((await entry.innerText()).includes(title), 'Missing title at ' + company);
  }
  for (const [index, [company, id, description]] of jobs.entries()) {
    await slider.press(index === 0 ? 'Home' : 'ArrowRight');
    assert.equal(await slider.inputValue(), String(index));
    assert.ok((await slider.getAttribute('aria-valuetext')).includes(company));
    assert.match(await dots.nth(index).getAttribute('class'), /active/);
    assert.equal(await entries.nth(index).getAttribute('aria-current'), 'true');
    const entry = entries.nth(index);
    assert.equal(await entry.getAttribute('aria-expanded'), 'false');
    const trigger = index === 0 ? slider : entry;
    await trigger.press(index === 1 ? 'Space' : 'Enter');
    const panel = career.locator('#' + (await entry.getAttribute('aria-controls')));
    await panel.waitFor();
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.equal(await entry.getAttribute('aria-expanded'), 'true');
    assert.match(await panel.innerText(), description);
    assert.doesNotMatch(await panel.innerText(), /cach(e|ing)/i);
    assert.ok(await entry.evaluate((el) => document.activeElement === el), company);
    assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth), company);
    const details = panel.getByRole('link', { name: /Full role details/ });
    assert.equal(await details.getAttribute('href'), '/work/#' + id);
    await page.keyboard.press(nextLink);
    assert.ok(await details.evaluate((el) => document.activeElement === el), company);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.ok(await entry.evaluate((el) => document.activeElement === el), company);
  }
}

// Exercise the browser's native range gesture, including thumb movement on a phone.
async function checkTouchCareer(page) {
  await page.goto('/#experience');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  await page.locator('#experience button.jobRow').first().waitFor();
  const slider = page.locator('#experience input[type="range"]');
  await slider.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const { x, y, width, height } = await slider.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const point = (fraction) => ({ x: x + width * fraction, y: y + height / 2 });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(0.97)] });
  for (const fraction of [0.75, 0.5, 0.25, 0.03]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(fraction)] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
  assert.equal(await slider.inputValue(), '0');
  const row = page.getByRole('button', { name: /Nordstrom/ });
  const link = page.getByRole('link', { name: /Full role details at Nordstrom/ });
  await row.locator('svg').tap();
  await link.waitFor();
  assert.equal(await link.getAttribute('href'), '/work/#nordstrom');
  await row.locator('svg').tap();
  await link.waitFor({ state: 'hidden' });
}

async function checkAccessibility(page, name, width) {
  const violations = await page.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => [
      v.id,
      ...v.nodes.slice(0, 3).map((n) => n.target),
    ]),
  );
  if (violations.length) failures.push([name, width, violations]);
}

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
        if (r.resourceType() === 'fetch' && r.url().endsWith('/projects/dhaka-dash.webp')) requests++;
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
          assert.deepEqual(
            await page.locator('#siteLinks a, .contactToggle, .siteResume').evaluateAll((links) =>
              links.map((link) => link.textContent.trim()),
            ),
            ['Work', 'Playground', 'About', 'Contact', 'Résumé'],
            'Primary navigation must stay consistent across pages',
          );
          await checkContact(page);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          );
          if (overflow > 0) failures.push([name, width, overflow]);
          if (engine === chromium && [1440, 390, 840].includes(width)) {
            // Keep the previous keyboard interaction out of the page preview.
            await page.evaluate(() => document.activeElement.blur());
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
            await checkAccessibility(page, name, width);
            if (name === 'home') {
              await page.locator('#experience').evaluate((el) => el.scrollIntoView());
              const row = page.getByRole('button', { name: /Axon/ });
              const timeline = page.locator('.milestones');
              const offset = () => timeline.evaluate((el) => el.getBoundingClientRect().top + scrollY);
              const top = await offset();
              await row.click();
              await page.locator('#career-axon').waitFor();
              // Wait for the row to scroll into view and the sticky header to settle.
              await page.waitForFunction(() => {
                const job = document.getElementById('career-axon').closest('li').getBoundingClientRect();
                const header = document.querySelector('header').getBoundingClientRect();
                return job.top >= header.bottom && job.bottom <= innerHeight && header.top === 0;
              });
              await page.evaluate(
                () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
              );
              assert.ok(Math.abs((await offset()) - top) < 1, 'Career scrubber shifted');
              await page.screenshot({ path: 'review/career' + width + '.png' });
              await checkAccessibility(page, 'expanded career', width);
              await row.click();
              await page.locator('#career-axon').waitFor({ state: 'hidden' });
            }
          }
          if (width <= 390 && name === 'work') {
            await page.locator('.skillsLink').click();
            await checkAnchor(page, '#skills');
          }
          if (width <= 390 && name === 'playground') {
            for (const hash of ['#rate-limiter', '#cache', '#backend', '#games']) {
              await page.locator('.projects-heading nav a[href="' + hash + '"]').click();
              await checkAnchor(page, hash);
            }
          }
          if ([1440, 390, 375].includes(width)) await checkFooter(page, route);
          if (name === 'home' && width === 320) {
            await page.getByRole('link', { name: 'Explore my career' }).click();
            await checkAnchor(page, '#experience');
            await page.getByRole('button', { name: /JPMorgan Chase/ }).click();
            await page.getByRole('link', { name: 'Full role details' }).click();
            await page.waitForURL(atPath('/work'));
            await checkAnchor(page, '#jpmorgan');
          }
        }
      }
      await page.goto('/');
      assert.equal(await page.locator('#about').count(), 0);
      await followNav(page, '/about/');
      await page.waitForURL(atPath('/about'));
      assert.equal(await page.locator('nav [aria-current="page"]').textContent(), 'About');
      assert.equal(await page.locator('canvas, #cache, #experience').count(), 0);
      for (const path of ['/about', '/about.html']) {
        await page.goto(path);
        await page.getByRole('heading', { name: 'Hi, I’m Wasif.' }).waitFor();
      }
      await page.goto('/#about');
      await page.waitForURL(atPath('/about'));
      await page.goto('/');
      const story = page.locator('figcaption .placeStory:visible');
      const next = page.getByLabel('Next place');
      const previous = page.getByLabel('Previous place');
      const arrowTop = () => next.evaluate((button) => button.getBoundingClientRect().top + scrollY);
      const start = await arrowTop();
      for (const [city, detail, href] of [
        ['Dhaka', 'Bengali music', '/playground/#dhaka-dash'],
        ['Seattle', 'Nordstrom', '/work/#nordstrom'],
        ['Philadelphia', 'JPMorgan Chase', '/playground/#bengalis'],
      ]) {
        assert.equal(await story.locator('b').innerText(), city);
        assert.ok((await story.locator('p').innerText()).includes(detail));
        assert.equal(await story.locator('a').getAttribute('href'), href);
        assert.ok(Math.abs((await arrowTop()) - start) < 1, 'Globe controls shifted');
        await next.press('Enter');
      }
      assert.equal(await story.locator('b').innerText(), 'Dhaka');
      await previous.click();
      assert.equal(await story.locator('b').innerText(), 'Philadelphia');
      await previous.click();
      await story.locator('a').click();
      await page.waitForURL(atPath('/work'));
      await checkAnchor(page, '#nordstrom');
      await page.goto('/');
      await checkCareer(page, engine);
      await page.getByRole('link', { name: 'Side projects' }).click();
      await checkAnchor(page, '#beyond');
      const beyond = page.locator('#beyond');
      const send = beyond.getByRole('button', { name: 'Send request' });
      for (let i = 0; i < 4; i++) await send.press('Enter');
      await beyond.getByText(/Request 4 blocked/).waitFor();
      assert.equal(await beyond.locator('.inUse').count(), 3);
      await beyond.getByRole('button', { name: 'Reset' }).click();
      assert.equal(await beyond.locator('.inUse').count(), 0);
      await beyond.getByRole('link', { name: /Image caching/ }).click();
      await page.waitForURL('**/playground/#cache');
      await checkAnchor(page, '#cache');
      const before = requests;
      const cache = page.locator('#cache');
      const bytes = (await stat('public/projects/dhaka-dash.webp')).size;
      const kb = (bytes / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' KB';
      const request = cache.getByRole('button', { name: 'Request image' });
      await request.press('Enter');
      await cache.getByText('Cache miss. Downloaded ' + kb).waitFor();
      assert.equal(await cache.locator('button.primary:focus').count(), 1);
      await page.keyboard.press('Enter');
      await cache.getByText('Cache hit.', { exact: false }).waitFor();
      await cache.getByText(kb + ' saved').waitFor();
      await cache.getByText('Skipped', { exact: true }).waitFor();
      assert.equal(requests - before, 1);
      await cache.getByText('Clear cache').click();
      await cache.getByText('Empty', { exact: true }).waitFor();
      await cache.getByText('Request image').click();
      await cache.getByText(/Cache miss/).waitFor();
      assert.equal(requests - before, 2);
      if (engine === chromium) {
        await page.getByRole('button', { name: 'Sprout' }).click();
        await cache.getByText('Request image').click();
        await cache.getByText(/Cache miss/).waitFor();
        await page.getByRole('button', { name: 'Dhaka Dash' }).click();
        await cache.getByText('Request again').click();
        await cache.getByText(/Cache hit/).waitFor();
        assert.equal(requests - before, 2);
        await cache.locator('summary').click();
        await cache.getByText(/old copy/).waitFor();
        await cache.locator('.samples a').click();
        await page.waitForURL('**/playground/#dhaka-dash');
        await page.goto('/#rate-limiter');
        await page.waitForURL('**/playground/#rate-limiter');
      }
      await page.goto('/playground/');
      await checkImages(page);
      for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Send request' }).click();
      await page.getByText('Request 4 declined').waitFor();
      await page.getByText('Reset', { exact: true }).click();
      await page.getByText('3 of 3 slots free.').waitFor();
      if (engine !== firefox) await checkProjectLandings(browser);
      if (engine === chromium) {
        await checkLargeText(browser);
        const touch = await browser.newPage({
          baseURL: url,
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        await touch.goto('/');
        await touch.waitForFunction(() => document.fonts.status === 'loaded');
        await touch.locator('.siteToggle').tap();
        await touch.locator('#siteLinks:popover-open').waitFor();
        await touch.locator('.contactToggle').tap();
        await touch.locator('#contactLinks:popover-open').waitFor();
        assert.equal(await touch.locator('#siteLinks:popover-open').count(), 0);
        await touch.touchscreen.tap(10, 300);
        await touch.locator('#contactLinks').waitFor({ state: 'hidden' });
        const globe = touch.locator('canvas');
        const before = await globe.screenshot();
        await touch.getByLabel('Previous place').tap();
        await touch.locator('figcaption b').getByText('Philadelphia').waitFor();
        await touch.waitForTimeout(1250);
        assert.notDeepEqual(before, await globe.screenshot());
        await touch.locator('figcaption').getByRole('link', { name: 'Bengalis of Philadelphia' }).tap();
        await touch.waitForURL('**/playground/#bengalis');
        await checkTouchCareer(touch);
        await touch.goto('/#cache');
        await touch.waitForURL('**/playground/#cache');
        const demo = touch.locator('#cache');
        await demo.getByRole('button', { name: 'Bengalis of Philadelphia' }).tap();
        await demo.getByText('Request image').tap();
        await demo.getByText(/Cache miss/).waitFor();
        await demo.getByText('Request again').tap();
        await demo.getByText(/Cache hit/).waitFor();
        await demo.getByText('1 download', { exact: true }).waitFor();
        await demo.locator('.samples a').tap();
        await touch.waitForURL('**/playground/#bengalis');
        const footer = touch.locator('footer');
        await footer.getByRole('link', { name: 'Home', exact: true }).tap();
        await touch.waitForURL((u) => u.pathname === '/' && !u.hash);
        await footer.getByRole('link', { name: 'Back to top' }).tap();
        await touch.waitForURL('**/#main');
        await touch.waitForFunction(() => scrollY === 0);
        await touch.close();
      }
      await page.goto('/');
      await page.locator('#beyond').waitFor();
      await checkFooter(page, '/');
      for (const section of ['work', 'playground', 'about']) {
        await followNav(page, '/' + section + '/');
        await page.waitForURL(atPath('/' + section));
        await checkImages(page);
        assert.equal(
          await page.locator('nav [aria-current="page"]').textContent(),
          section[0].toUpperCase() + section.slice(1),
        );
        await checkFooter(page, '/' + section + '/');
      }
      const noJS = await browser.newPage({
        baseURL: url,
        javaScriptEnabled: false,
        reducedMotion: 'reduce',
      });
      noJS.setDefaultTimeout(4500);
      for (const [route, h1] of [
        ['/', 'Wasif Siddique.'],
        ['/work/', 'Work'],
        ['/about/', 'Hi, I’m Wasif.'],
        ['/about', 'Hi, I’m Wasif.'],
        ['/playground/', 'Playground'],
      ]) {
        // WebKit can report the footer in view before the static page finishes painting.
        await noJS.goto(route, { waitUntil: engine === webkit ? 'networkidle' : 'load' });
        assert.equal(await noJS.locator('h1').textContent(), h1);
        await checkFooter(noJS, route);
        if (route === '/') {
          await checkContact(noJS);
          assert.equal(await noJS.locator('.tryRate').isVisible(), false);
          for (const project of ['rate-limiter', 'cache', 'dhaka-dash']) {
            assert.ok(await noJS.locator('#beyond a[href="/playground/#' + project + '"]').isVisible());
          }
          const links = noJS.locator('#experience a[href^="/work/#"]');
          assert.equal(await links.count(), jobs.length);
          await links.filter({ hasText: 'Nike' }).click();
          await noJS.waitForURL(atPath('/work'));
          const target = new URL(noJS.url()).hash;
          assert.match(await noJS.locator(target).innerText(), /50M\+ transactions/);
        }
      }
      console.log(
        engine.name(),
        'routes, footer, contact, career, inline details, controls, cache, limiter, JS-off verified',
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
