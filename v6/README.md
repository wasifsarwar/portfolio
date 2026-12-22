# Wasif Siddique · Phase 6

The root `netlify.toml` selects this directory for deployment. GitHub Actions runs its build checks here too. Commands run directly in the repository root still use Phase 5. The sibling `v5/` directory is a byte-for-byte copy of all 62 files from commit `15d3ec4b4aeea19f7d5d8bd792bff469752e599e`. It excludes local duplicates, installed packages and build output. The production build uses the dependencies installed here to compile a temporary copy of that snapshot.

## Run locally

Use Node 24. From this directory, install with `npm ci` on a new checkout. Run `npm start` for development at http://127.0.0.1:60224/ or `npm run build` followed by `npm run preview` for the prerendered site at http://127.0.0.1:60223/. The preview uses a strict port. Only one process can use it at a time.

Run `npm test` for unit tests. For the full audit install the Playwright browsers once with `npx playwright install chromium webkit firefox` and run `npm run check`. To inspect an already running production preview, use `AUDIT_URL=http://127.0.0.1:60223/ npm run audit:ui`. Screenshots go to `review/` and are ignored by Git.

## Versions

The production preview serves Phase 6 at `/` and `/v6/`. Both entry points share the same assets. Work, Playground, About and old fragment links stay under the selected prefix. Search engines see the unversioned pages as canonical. The archived Phase 5 site at `/v5/` uses separate assets and a noindex directive. The development server serves only the current app.

## Routes and behavior

- Home introduces the engineer, maps three places to real stories, then moves from the career timeline to a cache demo using project images. Work lists roles, skills and achievements. Playground hosts the rate limiter, personal projects, demo recording, source links and saved API example. About tells the stories behind the degree, the game and the community archive. Each route has a standalone HTML entry in the production build.
- The sticky header keeps Work, Playground, About, Contact and Résumé consistent across pages. Contact opens the same email, GitHub and LinkedIn links as the footer, including without JavaScript. Browsers without popover support use the footer link. On Home, “Explore my career” links to `#experience` and the JPMorgan Chase dialog links to `#cache`. The timeline has one stop per employer. Tap or drag the slider or use the arrow keys, Home and End to change the selected story. Press Enter or open a role to read the details in a dialog. Escape, the close button and a backdrop click return focus to the opener. Without JavaScript the roles link to their full descriptions on Work. The shared job records live in `src/components/jobs.ts`.
- The image cache stores at most three WebP blobs in this page's memory. A miss requests the original using Fetch with HTTP caching disabled. A hit reuses the corresponding object URL. The savings total is the sum of the image sizes for those hits, displayed in decimal KB. Clear releases all object URLs but preserves the visit's counters. A fresh page resets them. Byte counts report the actual blob length, excluding HTTP headers. The animation explains where the request ended. Its duration does not measure latency.
- The rate limiter uses actual clicks and a monotonic clock in this browser. It implements the sliding-window rule locally. No traffic is sent to a Java service.
- No employer service is called. The JPMorgan Chase description is limited to employer, title, payments and using caching to reduce repeated API calls. All demo counts come from this page and describe only the selected artwork. The existing public résumé is unchanged. It predates the current role. Do not substitute a private application PDF.

## Link previews

Run `npm run social` with Playwright Chromium installed to regenerate `public/og-image.png` from the homepage type and globe. Commit the PNG with any design changes. The production build gives the image a content-based filename for Open Graph and Twitter cards. The previous image path still works. The archived Phase 5 preview stays under `/v5/`.

## Materials

The portrait, project art, MindPulse video and captions, and icons are the owner's Phase 5 materials. The palette and typography continue that design. No generated mockup ships. The star field is decorative. The orbit is a graphic line around the globe, without any travel data.

The canvas uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain coastlines. To regenerate `src/land.json`, download [the 110m land GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson) and run `node scripts/land.mjs /path/to/ne_110m_land.geojson`. The source used here has SHA-256 `9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9`. The site loads no remote map tiles.

## Design research

[Luis Fernando Cifuentes](https://lcifuentes.dev/en/) makes the employer-facing summary easy to scan. [Sam Rose’s load balancing essay](https://samwho.dev/load-balancing/) lets readers see how requests behave. [Bartosz Ciechanowski](https://ciechanow.ski/) uses direct manipulation to explore technical subjects. The portfolio applies those principles using Wasif’s own places, artwork and browser activity.
