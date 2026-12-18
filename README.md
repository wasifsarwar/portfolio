# Portfolio Website

Personal portfolio showcasing my software engineering work and projects.

[Visit wasifsiddique.com](https://wasifsiddique.com/)

## Tech Stack

- React + TypeScript with Vite
- Local Sora and JetBrains Mono fonts, SVG and CSS motion
- Netlify for hosting
- Custom CSS (Grid, Flexbox)

## Local Development

```bash
# Use Node 24.15+ LTS and install the locked dependencies
npm ci

# Start dev server
npm start

# Run tests and audit dependencies
npm test
npm audit

# Build for production
npm run build
```

## Project Structure

```
portfolio/
├── public/
│   ├── resume/              # Resume PDF
│   ├── projects/            # Project artwork and screenshots
│   ├── portrait.webp
│   └── logo.svg            # Custom WS logo
├── src/
│   ├── components/
│   │   ├── Hero.tsx
│   │   ├── Experience.tsx
│   │   ├── About.tsx
│   │   ├── Projects.tsx
│   │   ├── Contact.tsx
│   │   └── Navigation.tsx
│   └── App.tsx
```

## Deployment

Netlify publishes the static site from the build directory.

Build command: `npm run build`  
Publish directory: `build`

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
