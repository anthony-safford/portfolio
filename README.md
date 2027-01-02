# portfolio

The source of Anthony Safford's portfolio site: a folded map of six sheets that you explore by turning from one to the next, built with a craftsman's care.

![Roadmap map of the six sheets, coloured in as each part is built](https://raw.githubusercontent.com/anthony-safford/portfolio/readme-art/roadmap.svg)

## How it's built

- Astro and strict TypeScript, with every sheet's spec kept next to its code.
- Every decision is written down in [`docs/decisions/`](docs/decisions/) with the reasons and the alternatives rejected.
- Every object on the site is tied to a real historical reference, catalogued in [`docs/references.yml`](docs/references.yml).

## Working on it

Node is pinned in [`.node-version`](.node-version) and pnpm in `package.json`; [mise](https://mise.jdx.dev/) installs both (and Java, for the traceability check) with `mise install`.

```sh
pnpm install
pnpm dev        # the site at http://localhost:4321
pnpm check      # every gate that runs without a browser
pnpm behaviour  # the shell and built site in real browsers (needs Playwright's browsers)
```

Every change passes these gates in CI before it merges:

| Gate                   | What it checks                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Format, lint and types | Prettier, ESLint (including the naming standards) and `astro check`                                              |
| Commits                | Conventional Commits; no co-author or tool trailers                                                              |
| Tests                  | Vitest; the pure core in `src/core` must be fully covered                                                        |
| Traceability           | Every spec criterion covers an item in `docs/INTENTION.md`; no dangling links; each spec's parent heading exists |
| Pull request           | The description cites the criterion it serves (not needed for chore and deps work)                               |
| Public boundary        | No secrets, stray email addresses, oversized files or private terms                                              |
| Size and speed         | Size budget, then Lighthouse against Core Web Vitals on a throttled mobile profile                               |
| Behaviour              | The shell in Chromium, Firefox and WebKit, over stand-in sheets                                                  |
| Visual                 | Screenshots in Chromium, Firefox and WebKit against baselines made only in CI                                    |

`pnpm red-proof` plants one deliberate violation per gate and checks that each gate fails.

## AI assistance

This project was developed with the help of AI tools (Anthropic's Claude). I direct the design, make every decision, and review and own every line that is committed.

## Licence

The code is licensed under the [GNU General Public Licence v3.0 or later](LICENSE).

The fonts in `src/tokens/fonts/files/` are not: they are under the SIL Open Font License, and each family's text is in [`public/licences/fonts/`](public/licences/fonts/).
