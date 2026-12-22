# Portfolio Website

Personal portfolio showcasing my software engineering work and projects.

[Visit wasifsiddique.com](https://wasifsiddique.com/)

[Phase 6](https://wasifsiddique.com/v6/) is also the main site. [Phase 5](https://wasifsiddique.com/v5/) preserves the earlier single-page portfolio and rate limiter.

## Local development

Use Node 24. Run these commands from the repository root to preview both versions.

```bash
cd v6
npm ci
npm test
npm run build
npm run preview
```

Open [the preview](http://127.0.0.1:60223/), [Phase 6](http://127.0.0.1:60223/v6/) or [Phase 5](http://127.0.0.1:60223/v5/). Use `npm start` in `v6/` for live development of the current site. See [the Phase 6 notes](v6/README.md) for browser checks and design details.

## Deployment

The root [Netlify configuration](netlify.toml) selects `v6/` as the base directory. Pushes to `master` build both versions with `npm run build` and publish `v6/build/`. GitHub Actions checks the same output.

- `v6/` contains the active React and TypeScript site and the build scripts.
- `v5/` is the original snapshot from commit `15d3ec4`. The build works on a temporary copy and gives its assets a separate `/v5/` path.
- The original root app remains available for local Phase 5 development. Its build directory is outside the published site.

## Contact

Wasif Sarwar Siddique

[<img src="./public/logo.svg" alt="Portfolio - wasifsiddique.com" height="28" />](https://wasifsiddique.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/wasifsiddique)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/wasifsarwar)
[![Email](https://img.shields.io/badge/Email-FFFFFF?style=for-the-badge&logo=gmail&logoColor=EA4335)](mailto:wasif.sarwar9@gmail.com)

## Local review

The preview listens on [127.0.0.1:4174](http://127.0.0.1:4174/) with `npm start`. Use `npm run audit:watch` in another terminal to check the running site on source changes. Stop either command with Ctrl+C.

Run `npx playwright install chromium webkit firefox` once on a fresh machine.

- `npm run build` creates the production site in `build/` with the portfolio content rendered into HTML. The development server renders it in the browser.
- `npm run check` runs component tests, builds the site and audits five Chromium viewport widths. Set `SCREENSHOT_DIR` to save screenshots.
- `npm run audit:browsers` checks that build in Chromium and WebKit with normal motion, reduced motion and JavaScript disabled.
- `npm run audit:devices` checks phone rotation, touch controls and reflow at 200% equivalent zoom in Chromium, WebKit and Firefox.
- `npm run social` uses the latest build to regenerate `public/og-image.png`. Run `npm run build` again to include the new image.
