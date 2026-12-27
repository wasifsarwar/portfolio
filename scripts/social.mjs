import { chromium } from 'playwright';
import { createServer } from 'vite';

// Render the homepage's typography and globe as a static link preview.
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('.planet canvas').waitFor();
  await page.evaluate(async () => {
    const { drawGlobe } = await import('/src/components/Globe.tsx');
    const card = document.createElement('main');
    card.className = 'sky';
    const intro = document.createElement('div');
    intro.className = 'intro';
    intro.append(document.querySelector('h1'), document.querySelector('.role'));
    const domain = document.createElement('p');
    domain.textContent = new URL(document.querySelector('link[rel="canonical"]').href).hostname;
    // Leave the place selector off the card. The pins represent stories, not a current location.
    const globe = document.createElement('canvas');
    globe.width = 1600;
    globe.height = 1350;
    const ctx = globe.getContext('2d');
    ctx.setTransform(2.5, 0, 0, 2.5, globe.width / 2, globe.height / 2);
    drawGlobe(ctx, -92, -1, 1);
    const brand = document.querySelector('.siteBrand');
    if (!brand) throw new Error('Missing wordmark for the link preview');
    card.append(brand, intro, domain, globe);
    document.body.replaceChildren(card);
  });
  await page.addStyleTag({ content: `
    .sky {
      display: grid;
      grid-template-rows: auto 1fr auto;
      align-items: center;
      height: 630px;
      padding: 52px 0 52px 72px;
    }
    .siteBrand { font-size: 40px; }
    h1 { max-width: 480px; font-size: 112px; line-height: .97; }
    .role { margin-top: 20px; font-size: 44px; }
    .sky > p { font-size: 24px; }
    canvas { position: absolute; width: 700px; left: 495px; top: 50%; transform: translateY(-50%); }
  ` });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
  await page.screenshot({ path: 'public/og-image.png', scale: 'css' });
} finally {
  await browser?.close();
  await server.close();
}
