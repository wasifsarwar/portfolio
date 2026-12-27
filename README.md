# Wasif Siddique · Portfolio

Run all commands from the repository root. Pushes to `master` trigger GitHub Actions and Netlify. Netlify publishes the prerendered pages from `build/` at [wasifsiddique.com](https://wasifsiddique.com/).

## Run locally

Use Node 24. From this directory, install with `npm ci` on a new checkout. Run `npm start` for development at http://127.0.0.1:60224/ or `npm run build` followed by `npm run preview` for the prerendered site at http://127.0.0.1:60223/. The preview uses a strict port. Only one process can use it at a time.

Run `npm test` for unit tests. For the full audit install the Playwright browsers once with `npx playwright install chromium webkit firefox` and run `npm run check`. To inspect an already running production preview, use `AUDIT_URL=http://127.0.0.1:60223/ npm run audit:ui`. Screenshots go to `review/` and are ignored by Git.

## Routes and behavior

The site has four public pages at `/`, `/work/`, `/playground/` and `/about/`. Netlify permanently redirects old versioned links to the current site.

The production build renders all four pages as HTML. The shared script handles navigation and restores scroll positions. Only Home and Playground load React to activate the demos inside `<main>`. When adding an interactive page, register its entry in `vite.config.mts` and include it in `scripts/prerender.mjs`. Check the production preview because the development server renders the whole app with React.

- Home introduces the engineer, maps three places to real stories, then moves from the career timeline to Beyond work. The section features a live rate limiter and links to image caching and Dhaka Dash. Work lists roles, skills and achievements. Playground hosts the Java comparison, the full image cache demo, personal projects, demo recording, source links and saved API example. About covers Wasif’s path into software, mentoring and life outside work. Each route has a standalone HTML entry in the production build.
- The sticky header keeps Work, Playground, About, Contact and Résumé consistent across pages. Contact opens the same email, GitHub and LinkedIn links as the footer, including without JavaScript. Browsers without popover support use the footer link. On Home, “Explore my career” links to `#experience` and each expanded role links to its full entry on Work. The timeline has one stop per employer. Tap or drag the slider or use the arrow keys, Home and End to change the selected story. Press Enter on the slider to expand the selected role and focus its button. Each row toggles its own description inline so readers can compare roles. Escape closes the focused entry and returns focus to its button. Without JavaScript the roles link to their full descriptions on Work. The shared job records live in `src/components/jobs.ts`.
- The image cache stores at most three WebP blobs in this page's memory. A miss requests the original using Fetch with HTTP caching disabled. A hit reuses the corresponding object URL. The savings total is the sum of the image sizes for those hits, displayed in decimal KB. Clear releases all object URLs but preserves the visit's counters. A fresh page resets them. Byte counts report the actual blob length, excluding HTTP headers. The animation explains where the request ended. Its duration does not measure latency.
- The Home and Playground rate limiters share `src/components/useRateLimiter.ts` and use actual clicks and a monotonic clock in this browser. It implements the sliding-window rule locally. No traffic is sent to a Java service.
- No employer service is called. Keep the image demo independent of employment history. The daily payment volume describes the allocation system as a whole. All demo counts reflect local interaction. The existing public résumé is unchanged. It predates the current role. Do not substitute a private application PDF.

## Link previews

Run `npm run social` with Playwright Chromium installed to regenerate `public/og-image.png` from the homepage type and globe. Commit the PNG with any design changes. The production build gives the image a content-based filename for Open Graph and Twitter cards. The previous image path still works.

## Materials

The portrait, project art, MindPulse video and captions, and icons belong to the site owner. The project thumbnail at `public/projects/dhaka-run.png` is a gameplay capture from the local Dhaka Dash build. The star field is decorative. The orbit is a graphic line around the globe, without any travel data.

The canvas uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain coastlines. To regenerate `src/land.json`, download [the 110m land GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson) and run `node scripts/land.mjs /path/to/ne_110m_land.geojson`. The source used here has SHA-256 `9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9`. The site loads no remote map tiles.

## Design research

[Luis Fernando Cifuentes](https://lcifuentes.dev/en/) makes the employer-facing summary easy to scan. [Sam Rose’s load balancing essay](https://samwho.dev/load-balancing/) lets readers see how requests behave. [Bartosz Ciechanowski](https://ciechanow.ski/) uses direct manipulation to explore technical subjects. The portfolio applies those principles using Wasif’s own places, artwork and browser activity.
