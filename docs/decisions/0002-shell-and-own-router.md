---
status: accepted
date: 2026-12-21
decision-makers: Anthony Safford
---

# Keep one persistent shell with its own History API router

## Context and Problem Statement

The visitor moves across a map by leaning toward an edge and turning the sheet like a page. During a turn two sheets exist at once: the one leaving and the one arriving, with a leaf between them that the visitor holds partway. Each sheet also needs its own address that can be shared, bookmarked and refreshed, and the Back button must work.

Which part of the site owns movement between sheets, how are addresses handled, and which way may the areas of the code depend on each other?

## Decision Drivers

- Two sheets are mounted during a turn, and the page must not be replaced under a half-turned leaf.
- A press must usually find its destination ready, so loading starts when the visitor leans.
- A cold address must open on the right sheet with no turn, and each sheet must be a real prerendered page (ADR 0001).
- The map and navigator hold the site's rules and must be testable without a browser.
- Art, motion and sheets change often; the rules of movement should not.

## Considered Options

- One persistent shell with its own History API router, built on a pure navigator in `src/core`
- Astro's ClientRouter (view transitions)
- Ordinary page loads, one per sheet

## Decision Outcome

Chosen option: "One persistent shell with its own History API router", because only a shell that stays in the page can hold two sheets and a half-turned leaf at once, and a small router on the browser's History API gives each sheet an address without letting anything replace the page.

The parts:

- `src/core` holds the map and the navigator as pure TypeScript, and the types of the sheet contract. The navigator takes events and no time, and touches no page, so it runs in unit tests alone.
- `src/shell` is the one persistent frame. It reads input, drives the turn, keeps the address in step, and owns the router. It reaches every sheet only through one contract: a sheet is handed an element and mounted, reports `ready`, and is unmounted, giving back every timer, loop and listener it took.
- `src/sheets/registry.ts` holds the sheets' lazy imports and nothing else. The page's startup script passes it to the shell.
- Each sheet is a lazy module and also a prerendered page. Leaning toward an edge starts loading the sheet beyond it.
- The address changes when a turn begins. Back and Forward arrive, with no turn, on the sheet they name; a travel animation for them is version 2.

### Dependency direction

Code depends in one direction, from the outside in:

- `src/core` imports nothing from the site. It does not import the animation library, which is bound in the shell behind an interface that core defines. It also holds the types of the sheet contract, and no code for it.
- `src/shell` imports `src/core` and `src/tokens`. It never imports `src/scene` or anything under `src/sheets`, so the registry is handed to it.
- `src/scene` imports only `src/core`, `src/tokens` and `src/shared`.
- `src/shared` imports only `src/tokens`.
- Each sheet imports `src/core`, `src/tokens`, `src/shared` and `src/scene`, and nothing from the shell or from another sheet.

The stance toward SOLID and Clean Architecture is partial. Two ideas are kept: a part has one reason to change, and the inner rules (the navigator) do not depend on the outer detail (the page). One seam, the sheet contract, is an inversion: the shell and the sheets both depend on an interface in core, and each sheet supplies it. The full doctrine of layers and abstractions for every class is not adopted. The specs reached these rules area by area; this record names the pattern.

### Consequences

- Good, because the navigator's rules are unit-tested with no browser, and a sheet can be built and sealed alone.
- Good, because a new sheet is a new coordinate and a new module, with no change to the shell.
- Good, because every address works cold, and link previews show each sheet.
- Bad, because the router, the history handling and the lazy loading are written and maintained by hand; Astro's own router is not used.
- Bad, because the import rules above hold only if a lint check enforces them. The shell, core, shared and animation-library rules have criteria.

### Confirmation

- Lint fails on an import that breaks the direction above (`req~shell-no-scene-imports~2`, `req~shell-registry-lazy~1`, `req~core-imports-nothing~1`, `req~shared-imports~1`, the sheets' own import criteria and the animation-library criterion in `src/core/SPEC.md`).
- `req~route-addresses~1`, `req~route-prerendered-page~1`, `req~route-back-arrives~1` and `req~route-lean-prefetch~1` in `src/shell/SPEC.md` prove the router in a browser and on the built site.

## Pros and Cons of the Options

### One persistent shell with its own History API router

- Good, because the page stays put during a turn, so two sheets and a held leaf can coexist.
- Good, because the router is small: six addresses, one push when a turn begins, one handler for Back and Forward.
- Bad, because it is code to own.

### Astro's ClientRouter (view transitions)

- Good, because it is built in and gives animated page changes.
- Bad, because it swaps the page's content when a navigation completes. A hand-driven turn with two mounted sheets needs the page to stay still, so the swap would fight the leaf.

### Ordinary page loads, one per sheet

- Good, because it is the simplest and always works.
- Bad, because a full load tears down the leaf and the sheet mid-turn, and the visitor sees a blank gap where a page should turn. This option was judged when this record was written; it was not written up in the earlier tooling record.

## More Information

- Agreed 18 Dec 2026 (shell, own router, lazy modules plus prerender, lean prefetch, ClientRouter rejected). The dependency direction and the partial SOLID stance come from the 20 Dec spec work and were accepted on 21 Dec 2026.
- Related: `src/core/SPEC.md` (Map and Navigator Core, Motion Core), `src/shell/SPEC.md` (Shell and Sheet Contract, Routing, URLs and Per-Sheet Prerender).
- Amended 22 Dec 2026: the contract's types are placed in `src/core`, and the registry is added.
- Amended 2 Jan 2027: the shell may import `src/tokens`, and the core's import rule has its criterion.
- Supersedes nothing. ADR 0001 holds the tool that prerenders the pages.
