import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import axe from 'axe-core';
import { chromium } from 'playwright';

import { preview } from 'vite';

const server = process.env.AUDIT_URL ? null : await preview({
  preview: { host: '127.0.0.1', port: 0, strictPort: false },
});
const url = process.env.AUDIT_URL || server.resolvedUrls.local[0];
const screenshots = process.env.SCREENSHOT_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch();

async function checkLimiter(page, width) {
  const demo = page.locator('#limiter-demo');
  const button = name => demo.getByRole('button', { name, exact: true });
  const status = pattern => demo.getByRole('status').filter({ hasText: pattern }).waitFor();
  await status(/declined/i);
  const primary = await button('Advance to 11s').elementHandle();
  for (const [action, result] of [
    ['Advance to 11s', /expired/i], ['Retry request', /accepted/i], ['Replay', /declined/i],
    ['Advance to 11s', /expired/i], ['Reset', /declined/i],
  ]) {
    const control = button(action);
    const isPrimary = await control.evaluate((el, first) => el === first, primary);
    if (action === 'Reset' ? isPrimary : !isPrimary)
      throw new Error('Unexpected limiter button for ' + action);
    if (width === 390) await control.tap();
    else await control.press('Enter');
    await status(result);
    if (action === 'Reset' && !await primary.evaluate(el => el === document.activeElement))
      throw new Error('Reset did not return focus to the advance button');
    if (screenshots && (width === 390 || width === 1440) && action === 'Retry request')
      await demo.screenshot({ path: join(screenshots, width + '-retry.png') });
  }
}

async function checkMindPulse(page, width) {
  const video = page.locator('#mindpulse video');
  await video.scrollIntoViewIfNeeded();
  await page.locator('#mindpulse video[poster]').waitFor();
  const supported = await video.evaluate(async el => {
    const track = el.querySelector('track[kind="captions"], track[kind="subtitles"]');
    const source = el.src || el.querySelector('source')?.src;
    for (const asset of [source, el.poster, track?.src]) {
      if (!asset || new URL(asset).origin !== location.origin)
        throw new Error('Missing or nonlocal MindPulse media: ' + asset);
    }
    const poster = new Image();
    poster.src = el.poster;
    await poster.decode();
    const captions = await fetch(track.src);
    if (!captions.ok || !/^WEBVTT\b[\s\S]*-->/.test(await captions.text()))
      throw new Error('Missing MindPulse caption cues');
    const clip = await fetch(source, { method: 'HEAD' });
    if (!clip.ok || !clip.headers.get('content-type')?.startsWith('video/'))
      throw new Error('Missing MindPulse video');
    return !!el.canPlayType('video/mp4; codecs="avc1.42E01E"');
  });
  if (!supported) {
    console.log(`${width}px: MindPulse assets verified, H.264 playback unsupported`);
    return;
  }
  await video.evaluate(async el => {
    el.muted = true;
    await Promise.race([el.play(), new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Playback failed to start')), 4000))]);
  });
  await page.waitForFunction(() => {
    const el = document.querySelector('#mindpulse video');
    return !el.paused && el.videoWidth > 0 && el.currentTime > 0;
  });
  await video.evaluate(el => el.pause());
}

async function checkWidth(width, height) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: width <= 768, reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(4000);
  const errors = new Set();
  page.on('pageerror', error => errors.add(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.add(msg.text()); });

  async function checkAnchor(id) {
    await page.waitForURL(u => u.hash === '#' + id);
    if (['experience', 'projects'].includes(id)) {
      await page.locator('nav a[href="#' + id + '"][aria-current="location"]').waitFor({ state: 'attached' });
    }
    const heading = page.locator('#' + id + ' :is(h2, h3)').first();
    await heading.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const { top, bottom, header } = await heading.evaluate(el => {
      const { top, bottom } = el.getBoundingClientRect();
      const sticky = [...document.querySelectorAll('header, nav')].filter(node =>
        ['fixed', 'sticky'].includes(getComputedStyle(node).position));
      return { top, bottom, header: Math.max(0, ...sticky.map(n => n.getBoundingClientRect().bottom)) };
    });
    if (top < header - 1 || bottom > height)
      errors.add(`#${id} heading at ${top}–${bottom}, visible range ${header}–${height}`);
  }

  try {
    await page.goto(url);
    const experience = page.getByRole('link', { name: /view experience/i });
    await experience.waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (screenshots) await page.screenshot({ path: join(screenshots, width + '-hero.png') });
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      const failed = await image.evaluate(async img => {
        const source = img.currentSrc || img.src || img.alt;
        try { await img.decode(); } catch { return source; }
        return img.complete && img.naturalWidth > 0 ? null : source;
      });
      if (failed !== null) errors.add('Image failed to load: ' + failed);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (screenshots) await page.screenshot({ path: join(screenshots, width + '.png'), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) errors.add(`${overflow}px horizontal overflow`);
    const small = await page.locator('button:visible, a[href]:visible').evaluateAll(nodes =>
      nodes.flatMap(el => {
        const { width, height, bottom, right } = el.getBoundingClientRect();
        if (bottom <= 0 || right <= 0 || Math.min(width, height) >= 44) return [];
        return [`${el.ariaLabel || el.innerText.trim()} (${Math.round(width)}×${Math.round(height)})`];
      }));
    await page.addScriptTag({ content: axe.source });
    const findings = await page.evaluate(async () => (await window.axe.run()).violations.map(v =>
      [v.id, v.impact, v.nodes.map(n => [n.target, n.failureSummary])]));
    for (const finding of findings) errors.add('axe ' + JSON.stringify(finding));
    console.log(`${width}px: overflow ${overflow}px, axe ${findings.length}, under 44px (info):`, small);

    if (width === 1440) {
      const pdf = await page.request.get(new URL(await page.locator('.resume').getAttribute('href'), url).href);
      if (!pdf.ok() || !(await pdf.body()).toString('ascii', 0, 5).startsWith('%PDF-'))
        errors.add('Missing résumé PDF');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      if (!await page.locator('main').evaluate(el => el === document.activeElement))
        errors.add('Skip link failed to move focus');
      if (screenshots) {
        await page.getByRole('link', { name: 'Projects', exact: true }).click();
        await checkAnchor('projects');
        await page.screenshot({ path: join(screenshots, width + '-projects.png') });
      }
      await page.goto(url);
    }
    if (width === 390) {
      const menu = page.getByRole('button', { name: 'Toggle menu' });
      await menu.press('Enter');
      const projects = page.getByRole('link', { name: 'Projects', exact: true });
      await projects.waitFor();
      const menuRules = await page.evaluate(async () => (await window.axe.run()).violations.map(v => v.id));
      if (menuRules.length) errors.add('Open menu: ' + menuRules.join(', '));
      await projects.focus();
      await page.keyboard.press('Escape');
      if (!await menu.evaluate(el => el === document.activeElement && el.ariaExpanded === 'false'))
        errors.add('Escape did not close the menu and return focus');
      await menu.tap();
      await projects.tap();
      await checkAnchor('projects');
      if (await menu.getAttribute('aria-expanded') !== 'false') errors.add('Menu stayed open');
      if (screenshots) await page.screenshot({ path: join(screenshots, width + '-projects.png') });
      await page.goto(url);
    }
    await page.getByRole('link', { name: 'Explore my projects' }).click();
    await checkAnchor('projects');
    for (const image of await page.locator('.gallery img').all()) {
      await image.scrollIntoViewIfNeeded();
      const clickable = await image.evaluate(img => {
        const { x, y, width, height } = img.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return hit?.closest('a') === img.closest('article').querySelector('.launch');
      });
      if (!clickable) errors.add('Preview link missed: ' + await image.getAttribute('src'));
    }
    await page.getByRole('link', { name: 'More backend work' }).click();
    await checkAnchor('backend');
    await checkLimiter(page, width);
    await page.locator('#gocart details summary').click();
    await page.locator('#gocart details[open]').filter({ hasText: /GET\s+\/products\b/ }).waitFor();
    if (screenshots && (width === 390 || width === 1440))
      await page.locator('#gocart details').screenshot({ path: join(screenshots, width + '-response.png') });
    await page.locator('#mindpulse summary').press('Enter');
    await page.locator('#mindpulse details[open] p').waitFor();
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      errors.add('Expanded project details caused horizontal overflow');
    if (width === 390 || width === 1440) await checkMindPulse(page, width);
    await experience.click();
    await checkAnchor('experience');
    if (width === 1024) {
      await page.getByRole('link', { name: 'Projects', exact: true }).click();
      await checkAnchor('projects');
      await page.goBack();
      await checkAnchor('experience');
    }
    await page.reload();
    await checkAnchor('experience');
  } catch (error) {
    errors.add(error.message);
  } finally {
    await page.close();
  }
  if (errors.size) {
    console.error(`${width}px failed:`, [...errors]);
    process.exitCode = 1;
  } else console.log(`${width}px passed`);
}

try {
  for (const [w, h] of [[320, 568], [390, 700], [768, 1024], [1024, 768], [1440, 900]])
    await checkWidth(w, h);
} finally {
  await browser.close();
  await server?.close();
}
