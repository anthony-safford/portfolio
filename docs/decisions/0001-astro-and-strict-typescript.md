---
status: accepted
date: 2026-12-21
decision-makers: Anthony Safford
---

# Build the site with Astro and strict TypeScript

## Context and Problem Statement

The site is a folded map of six sheets. Every sheet is a scene of layered art that the visitor handles by hand, and every sheet also has its own address. The sealed demos are single HTML files drawn by scripts that run in the page. The real site needs a build step that turns each sheet into a prerendered page, builds the art ahead of time (ADR 0003), self-hosts fonts, and ships as static files. It needs no server.

Which framework builds the site, and in which language is it written?

## Decision Drivers

- The site is strictly static: no server code, no database, nothing that runs per request.
- Each sheet must be a real page in the build, so a cold address and a link preview work.
- The page's own navigation is hand-driven (ADR 0002), so the framework must leave the page alone at run time.
- Visitors should receive little script: measured on the Pumping Station, a prerendered scene was ready in 217 ms against 1375 ms on a cheap-laptop profile.
- The build runs scripts in Node that produce art (ADR 0003), and the browser code shares types with them.
- Free and open source tools only, with no running cost beyond the domain and hosting.

## Considered Options

- Astro with strict TypeScript
- Next.js
- Plain Vite with hand-written routing and prerendering
- Plain JavaScript (the language of the sealed demos)

## Decision Outcome

Chosen option: "Astro with strict TypeScript", because it prerenders one static page per sheet, ships no framework script of its own, and builds on Vite, which bundles the sheet modules and tree-shakes the art generators out of the browser's scripts.

Astro is the build and prerender tool. It does not decide how the visitor moves between sheets: that belongs to the shell and its own router (ADR 0002).

Versions and pins:

- The current Astro major at the time the repo is created, which sets its own Vite version and its Node floor. Astro states no upper limit on Node. The exact versions are pinned in the repo's package files and engines field, not here, so this record does not go stale when they move.
- Node is pinned to the newest LTS release that Astro tests against, in `mise` and in CI.
- TypeScript runs in strict mode in every area, including build tools.
- The site is deployed as plain static output. A static Astro site needs no Cloudflare adapter.
- Fonts are self-hosted through Astro's `fonts` setting. If the one low-level helper that still carries an experimental label misbehaves, the Fontsource npm packages serve the same files.

### Consequences

- Good, because every sheet is a prerendered page with no script needed for its first paint.
- Good, because one language and one type system cover the build tools, the navigator, the shell and the sheets, so the scene description (`SceneDescription`) is one type that the build writes and the runtime reads.
- Good, because the demos' generator functions move into Node nearly unchanged.
- Bad, because Astro's file-based routing is not used for the real navigation; the router is written by hand (ADR 0002), so a part of what Astro offers sits idle.
- Bad, because a newer Vite waits for Astro, so the toolchain moves at Astro's pace.
- Neutral: a Markdown file under `src/pages` becomes a route in Astro. Specs sit beside their code (`SPEC.md` in each area folder) and never under `src/pages`, so none of them is published.

### Confirmation

- CI builds the site with the pinned Node version and fails on any TypeScript error under strict mode.
- The built output is a folder of static files with one HTML page per sheet (`req~route-prerendered-page~1` in `src/shell/SPEC.md`).

## Pros and Cons of the Options

### Astro with strict TypeScript

- Good, because static output and per-page prerender are the default, and client script is opt-in.
- Good, because it sits on Vite, so the build tools and the page's bundle share one pipeline.
- Bad, because it brings its own routing and view-transition features that this site does not use.

### Next.js

- Good, because it is widely known and handles routing.
- Bad, because it is built around a server and a React runtime that a static site with hand-driven scenes does not need, and it would add script to every sheet.

### Plain Vite with hand-written routing and prerendering

- Good, because it adds nothing the site does not use.
- Bad, because per-sheet prerender, font handling and head management would all be written and maintained by hand, for a gain the site does not need. The one part that is written by hand anyway, the router, is a small one.

### Plain JavaScript

- Good, because the demos are already JavaScript.
- Bad, because the typed classes of the art source (ADR 0003), the scene description shared between build and browser, and the dependency rules between areas (ADR 0002) are all easier to hold with types than by convention. This option's reasoning was added when this record was written; it was not weighed in the 4 Dec choice of stack.

## More Information

- Agreed 4 Dec 2026 (stack, rejected options) and 18 Dec 2026 (Node pin, fonts, hosting as static files).
- Hosting and the deploy tool are not architecture and are recorded in the repo's contributing notes.
- Related: `src/shell/SPEC.md` (Routing, URLs and Per-Sheet Prerender), `src/tokens/fonts/SPEC.md` (Self-Hosted Fonts).
