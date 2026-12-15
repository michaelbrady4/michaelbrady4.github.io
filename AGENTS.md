# Agent rules

Rules for any coding agent working in this repo. Michael Brady owns the site. Read [docs/PRD.md](docs/PRD.md) before changing product behavior. Read [docs/DESIGN.md](docs/DESIGN.md) before changing anything a visitor can see.

## Copy

Do not put an em dash in copy, UI text, docs, or commit messages. Use a period, a comma, a colon, or a hyphen.

## Design

Follow [docs/DESIGN.md](docs/DESIGN.md), the "Visible grid" system Michael approved on 2026-12-15. It is the full design system: color tokens, type, grid, components, motion, accessibility, and a checklist. The live site is built in it, and `src/styles/global.css` holds the exact values. [docs/design/prototype/index.html](docs/design/prototype/index.html) is the approved concept, kept for reference only. In short: a 12-column grid drawn on screen in blue hairlines, Newsreader light for the name and section names, Schibsted Grotesk for everything else, a cool light gray page, one blue for actions and the grid, red only for measurement marks, square corners, hairline rows instead of panels, and motion that belongs to each section and stops under `prefers-reduced-motion`.

The old paper-and-ink system (cream page, white panels, Geist and Geist Mono, mono uppercase labels, first-light and scroll reveals) is OBE and was removed in the rebuild. Do not bring any of it back.

Do not add eyebrow labels, cards around sections, a fade-in on scroll, cursor-following previews, glows, gradient washes, another brand's logo or name, a second visual system, a stock illustration set, or a layout copied from another person's site.

The header brand is the name alone. No orb, no large M monogram, and no photo in the header.

## Free only

Hosting is GitHub Pages on `https://michaelbrady4.github.io`. Do not add a paid API, a paid host, a paid font, or a paid domain. Public RSS and widget feeds are fine.

## Data

Never invent library rows, reviews, ratings, or project facts. If a feed is empty or fails, keep the last real file or show the empty state the page already has. Say what the feed returned.

## Before a pull request

1. `npm run build` must pass.
2. `npm test` (Playwright) must pass. Run `npm run test:unit` too when you touch `scripts/library/`.
3. For a UI change, capture screenshots in light and dark, desktop and mobile, of each screen you changed.
4. Update [docs/PRD.md](docs/PRD.md) and [docs/DECISIONS.md](docs/DECISIONS.md) in the same pull request when behavior or a decision changes. Update [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) when routes, data files, or workflows change.

## Git

Do not merge a pull request unless Michael explicitly says to merge it.

Do not force-push unless Michael explicitly says to force-push.
