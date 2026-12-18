import { chromium } from 'playwright';
import { preview } from 'vite';

// Compose the link preview from the actual type, wordmark and architecture artwork.
const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false } });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('.system').waitFor();
  await page.evaluate(() => {
    const main = document.createElement('main');
    const text = document.createElement('div');
    const domain = document.createElement('p');
    domain.textContent = new URL(document.querySelector('link[rel="canonical"]').href).hostname;
    text.append(document.querySelector('h1'), document.querySelector('.role'));
    main.append(document.querySelector('.brand'), text, domain, document.querySelector('.system'));
    document.body.replaceChildren(main);
  });
  await page.addStyleTag({ content: `
    main { display: grid; height: 630px; padding: 58px 0 58px 72px;
      grid-template: auto 1fr auto / 570px 1fr; align-items: center; }
    .brand { font-size: 38px; }
    h1 { font-size: 84px; max-width: 480px; line-height: 1.04; }
    .role { font-size: 38px; margin-top: 22px; }
    .system { grid-area: 1 / 2 / 4 / 3; width: 112%; margin-left: -16%; color: var(--accent); }
    main > p { font-size: 23px; color: var(--text); }
  ` });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og-image.png' });
} finally {
  await browser.close();
  await server.close();
}
