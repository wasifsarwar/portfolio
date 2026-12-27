# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and engineering hiring managers have equal priority. Both need a quick overview and a way to examine the evidence behind it.

- A recruiter screening for a backend role needs to identify Wasif’s specialty, understand the scope of his experience, and share his résumé or contact him.
- An engineering hiring manager needs to see what Wasif personally owned, how he reasoned about a constraint, and where to inspect the implementation or ask a follow-up question.

## Product Purpose

Wasif Siddique’s portfolio helps a hiring team decide whether to start a conversation about a backend engineering role. A successful visit leaves someone able to describe the kind of systems Wasif builds and explain one decision he made. They can find evidence for that decision and reach him directly.

## Positioning

Wasif makes complex backend decisions easy to understand through working demos. His professional experience includes Go and Java systems for evidence processing, television metadata and retail data pipelines. His public projects let visitors explore technical choices for themselves.

The Rate Limiter illustrates the approach. Why does the fourth request fail at five seconds and succeed at eleven? Visitors can advance the clock, see a request expire and retry. The two Java implementations let a reviewer explore a separate question about concurrency and memory use.

## Operating Context

The public site at [wasifsiddique.com](https://wasifsiddique.com/) works on phones and desktops. Visitors can open a shared section link directly, skim work history, try an example, inspect public code, view or download the résumé, and contact Wasif by email or LinkedIn.

## Capabilities and Constraints

- Keep the core profile, experience, project explanations, résumé and contact paths available in the prerendered HTML. Interactive examples enhance that material. A visitor can understand the result without running the demo.
- Distinguish simulations, saved responses, recordings and live services. Describe what a visitor can actually change or verify in each.
- Keep proprietary projects and private employer materials out of the public site and repository. The general systems illustration is conceptual. It does not depict an employer’s infrastructure or a specific project.
- Preserve the scope, units and time period of professional claims. Credit individual and team contributions accurately. Confirm ambiguous figures with Wasif before publishing them or revising the résumé.

## Brand Commitments

Use Wasif Siddique for the public profile and Wasif Sarwar Siddique where the full name appears on professional materials. Keep the existing first-person voice. Explain the problem in everyday language and use precise technical terms where they clarify a choice.

## Evidence on Hand

| Evidence | Where to verify it |
| --- | --- |
| Employment history at Axon, DIRECTV, Nike and Nordstrom | [Experience](src/components/Experience.tsx), [profile summary](src/components/Hero.tsx) and [public résumé](public/resume/Wasif_Sarwar_Siddique_Resume.pdf) |
| Rate Limiter’s three accepted requests per user in a ten-second window | [Interactive example](src/components/LimiterDemo.tsx) and [Java source](https://github.com/wasifsarwar/RateLimiter) |
| GoCart catalog and selected fields from a captured product response | [Catalog screenshot](public/projects/gocart.webp) and [project descriptions and links](src/components/Projects.tsx) |
| MindPulse prototype check-in | [Recording](public/projects/mindpulse.mp4), [captions](public/projects/mindpulse.vtt) and transcript in the project description |
| Dhaka Dash, Sprout Idle Garden and Bengalis of Philadelphia | [Project descriptions and public destinations](src/components/Projects.tsx) |
| Contact and résumé destinations | [Profile links](src/profile.ts) |

## Product Principles

1. **Support a quick decision and a deeper review.** A brief explanation should stand on its own. Give interested readers a way to check it.
2. **Make the trade-off observable.** Choose examples where changing an input reveals why a technical decision matters. Explain what the example leaves out.
3. **Keep evidence in context.** A visitor should know which project a visual belongs to, what it demonstrates and whether the data is live.
4. **Make ownership clear.** Say what Wasif built, what the team achieved and how the outcome was measured.

## Accessibility & Inclusion

Keep navigation and demos usable by keyboard and touch. Preserve visible focus, meaningful project and link names, and text announcements for changing demo results. Provide captions and transcripts for recordings. Respect reduced motion and keep explanations readable at increased zoom. Visitors should never need to interpret color or motion alone to understand an outcome.
