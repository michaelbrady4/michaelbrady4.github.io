# Product requirements

Living document. When a requirement changes, update the status and the "How it is fulfilled" notes here, add a line to the changelog, and add a dated entry in [DECISIONS.md](DECISIONS.md) if a real choice was made.

## Purpose and audience

This is Michael Brady's personal site: [https://michaelbrady4.github.io](https://michaelbrady4.github.io).

Michael is an AI product manager at C3 AI (`src/site.ts`). The site is a personal brand for a move into consumer AI, aimed at people in San Francisco and New York. It should show the work, the taste, and the writing, in his voice.

The homepage bio is the public introduction. It is three short paragraphs in `src/site.ts`: the C3 AI role and agentic products with a data science and engineering background, degrees from the University of Colorado Boulder and Hood College, and an invitation to people in the DC area interested in AI, tech, startups, health, or fitness to reach out for a chat. The first paragraph is also the default meta description.

## Requirements

### Sleek, modern, technical look

**Requirement.** Crisp sans serif, a paper-and-ink palette, white panels on a cream page, motion that feels like things settling into place, and a light/dark toggle.

**Status.** Shipped, 2026-11-26, pull request #4. Restyled 2026-12-04 (paper and ink).

**How it is fulfilled.**

- Type: self-hosted Geist (`public/fonts/geist-latin-wght-normal.woff2`) for text and display, Geist Mono (`public/fonts/geist-mono-latin-wght-normal.woff2`) for small uppercase labels, dates, counts, and code, and Source Serif 4 (`public/fonts/source-serif-4-latin-wght-normal.woff2`) for page ledes and blog prose. Display headings are 700 weight at -0.04em. All three are applied in `src/styles/global.css`.
- Palette: four colors. White `#FFFFFF` panels, cream `#F7F6F3` page, warm ink `#37352F` for text and the hero frame, and blue `#0075DE` for action (links use `#0066C2` so they pass 4.5:1 on every surface). Dark mode is the inverse: `#191919` page, `#202020` panels, `#EBEBEA` ink, `#529CCA` links. Inline code is red (`#C9372C`, `#FF7369` in dark). There are no gradients on the page or in the social preview images.
- Layout: each homepage section and each page sits in a white panel with a hairline border and 12px corners. The homepage intro panel is framed in ink. A panel can open with a row of two mono labels. Lists inside panels are rows split by hairlines.
- Radius scale: 4px blocks (covers, inline code), 6px buttons, 10 to 12px callouts and panels, full pills for tags (Private).
- Motion, all off under `prefers-reduced-motion: reduce`:
  1. First light: content rises in and settles from a pale gray to its own color (`.reveal`).
  2. Theme switch: the new theme grows as a circle from the theme button until it covers the page (a view transition with the `theme-reveal` class).
  3. Link underline: a blue line draws in from the left and leaves to the right.
  4. Rows: a gray tint fills from the bottom and the title steps in 4px.
  5. Page change: the page content rises in under a still header and footer (cross-document view transitions).
  6. Library tabs: the mark slides under the active tab and the panel rises in.
  7. Theme button: the moon sets below the rim as the sun rises, and back.
- Theme: `data-theme` of `light` or `dark`. A saved choice (`localStorage` key `theme`) wins. Otherwise the device setting decides, and an open page follows it when it changes. The control is the button in `src/components/SiteHeader.astro`. On screens 760px wide or less it sits on the same line as the name, and the nav links take the row below. Test: `tests/theme-toggle.spec.js`.

### Clean, minimal, handmade

**Requirement.** The site should look clean and minimal, and handmade. It should not look like a generic generated template.

**Status.** Shipped as the direction of pull request #4. Ongoing: every later page (projects, library) reuses those tokens and row patterns instead of introducing a new visual system. The 2026-12-04 restyle dropped the background glows and gradient bars, which read as generated, and moved to flat white panels on a cream page.

**How it is fulfilled.** One stylesheet (`src/styles/global.css`). Shared pieces: `BaseLayout.astro`, `SiteHeader.astro`, `ProjectCard.astro`, library rows in `src/pages/library/index.astro`. No component library and no illustration set.

### No em dashes in copy

**Requirement.** No em dashes in copy or UI text.

**Status.** In force. Agents must keep it (see [AGENTS.md](../AGENTS.md)).

**How it is fulfilled.** There is no linter for the character. Reviews and feed text are stored as the source wrote them. New UI strings and docs are written without the em dash character. Check with a search for that character before a pull request.

### Header mark

**Requirement.** The header brand is the name alone, linking home. It is deliberately distinct from jackraines.blog: no large M monogram, and no photo avatar in the header. The orb was removed from the header and from the favicon on 2026-12-04.

**Status.** Shipped, 2026-11-26, pull request #4.

**How it is fulfilled.** `src/components/SiteHeader.astro` shows `{site.name}`, which links home. `public/favicon.svg` is a rounded 32x32 tile in warm ink `#37352F` with "MB" in white Geist SemiBold, drawn as paths so it does not depend on an installed font. The social preview images (`src/lib/og.ts`) draw the same tile next to the name. The orb is gone from the site. The portrait is only on the homepage (`src/assets/michael.jpg` in `src/pages/index.astro`). The sequence inside #4 (monogram, then photo crop, then name only, then orb) and the later removal of the orb from the header and the favicon are recorded in [DECISIONS.md](DECISIONS.md).

### Projects

**Requirement.** A Projects section and page. Every card has a short description and a live link. Private repos use a distinct card: a lock, the label Private, and no GitHub link. Public cards also have a Code link. Any card can also link to a post announcing the project (Post on X). The newest project goes first.

Current projects:

| Name | Visibility | Live | Code | Post |
| --- | --- | --- | --- | --- |
| Taste Notes | private | https://taste-notes-nine.vercel.app | none on the card | https://x.com/brady__michael/status/2132630380025131499 |
| What We Watchin? | public | https://what-we-watchin.vercel.app | https://github.com/michaelbrady4/what-we-watchin | none |
| Vinnie's Wheel | private | https://vinnies-wheel.vercel.app | none on the card | none |
| Lorémon | private | https://loremon.vercel.app | none on the card | none |
| Valentine 2026 | public | https://valentine-2026-green.vercel.app | https://github.com/michaelbrady4/valentine-2026 | none |
| Wedding Website | private | https://byard-dacunto-wedding.vercel.app | none on the card | none |

**Status.** Shipped, 2026-11-26, pull request #4.

**How it is fulfilled.** Data: `src/projects.ts`. Card: `src/components/ProjectCard.astro` (`is-private`, lock SVG, "Private", Code link only when `visibility` is `public`, Post on X link only when `post` is set). Page: `src/pages/projects/index.astro`. Test: `tests/projects.spec.js`.

### Homepage project preview

**Requirement.** The homepage shows Selected projects, using the same cards, with a link to the full page.

**Status.** Shipped, 2026-11-26, pull request #4.

**How it is fulfilled.** `src/pages/index.astro` section `.project-preview`, heading "Selected projects", link "All projects" to `/projects/`. The same `projects` array and `ProjectCard` (heading level 3).

### Homepage Lately strip

**Requirement.** The homepage shows what Michael is reading and watching right now, from the real library data, with a link into the library.

**Status.** Shipped, 2026-11-27.

**How it is fulfilled.** `src/components/Lately.astro`, placed between the bio and Selected projects in `src/pages/index.astro`. It shows the current book (or the latest read book), the latest film with its rating and watched date, and the latest YouTube video when the playlist has one. Each card links to its tab on `/library/`. A shelf with no rows is left out. Nothing is typed in by hand. Test: `tests/home-and-meta.spec.js`.

### Social previews and search

**Requirement.** A shared link on LinkedIn, X, or iMessage shows a branded preview image. Search engines get a sitemap, a robots file, and structured data about Michael.

**Status.** Shipped, 2026-11-27.

**How it is fulfilled.** Build-time 1200x630 PNGs at `/og/<page>.png`, drawn by `src/lib/og.ts` in the site's own style (a white panel framed in ink on cream, the MB tile from the favicon, Geist) and rendered with resvg. Every page and every blog post gets one. Tags are written in `src/layouts/BaseLayout.astro`. `@astrojs/sitemap` writes the sitemap, `public/robots.txt` points to it, and the homepage has a schema.org `Person` built from `src/site.ts`. No paid service. Test: `tests/home-and-meta.spec.js`.

### Library

**Requirement.** A library page inspired by https://jackraines.blog/library, but clearly distinct from that single dated list. Tabs:

- **Books.** Goodreads user `143360526`. Shelf RSS was retired in October 2026, so the job uses the public bookshelf widget when RSS is not XML. Currently reading and Read show as rows. The Want to Read shelf (`to-read`) sits under Read in a collapsed "Want to read" section with its count, and opens to a grid of covers, titles, and authors. It does not count toward the Books tab number.
- **Movies.** Letterboxd user `michaelb4`, from the RSS at `https://letterboxd.com/michaelb4/rss/` (short link `https://boxd.it/5EEPT`). Recent films holds diary entries and films rated or marked watched without a diary entry, newest first: a diary entry by its watched date, any other film by the day it was logged. Films rated without a diary entry are not in the RSS, so they are copied by hand from the public activity page (`letterboxd.com/michaelb4/activity/`) with ids that start `letterboxd-activity-`. A later diary entry for the same title and year replaces the hand-added row. The nightly job keeps every diary entry it has seen, so films do not drop off when they leave the feed. The RSS only has diary entries, so every other film marked watched comes from a one-time backfill of Letterboxd's data export in `src/data/library/letterboxd/` (`watched.csv`, `ratings.csv`, exported 4 Dec 2026). New films arrive through the diary, with no further export. Those films sit under the diary in a collapsed "Also watched" list with title, year, and rating, newest added first. Films already in the diary are not repeated. The Movies tab number counts both.
- **YouTube.** Public playlist `PLD8-d1TMwYyA`, title Website. The playlist RSS shows at most the latest 15 videos. The playlist currently has no videos.

**Status.** Shipped. Library in pull request #5 (2026-11-26). Watched-date sort and Reading as the default tab in pull request #6 (2026-11-26).

**How it is fulfilled.**

- Page: `src/pages/library/index.astro`. Tabs are `books`, `movies`, `youtube`, labeled Books, Movies, and YouTube. With no hash, `data-tab` is `books`. The old `#reading` and `#watching` hashes still open the right tab. Text inside the Movies tab keeps Letterboxd's word, films ("Recent films"), The page has no subtitle under the Library title.
- Reading data: `src/data/library/reading.json` (`"source": "widget"`, 1 currently reading, 11 read, 25 want to read). Fetch: `scripts/library/goodreads.mjs` (RSS first, widget fallback). If the to-read shelf fails, the job keeps the last `wantToRead` list. The widget returns at most 100 books per shelf.
- Watching data: `src/data/library/watching.json` (16 films on 11 Dec 2026: 10 diary films and 6 rated without a diary entry, from the activity page). Fetch, merge, and sort: `scripts/library/letterboxd.mjs` (`mergeFilms`, `sortFilms`). The row shows `filmDay` (the watched date, or the UTC day of `loggedAt`) via `formatDate` in `src/lib/dates.ts`. Export: `src/data/library/letterboxd/*.csv`, read at build time by `scripts/library/letterboxd-export.mjs` (`parseLetterboxdExport`). The export has 122 films, 114 rated. 8 are in the diary, so "Also watched" lists 114 and the Movies number is 122. If the CSVs are removed, "Also watched" is hidden and the Movies number is the diary alone.
- YouTube data: `src/data/library/youtube.json` (`playlistId` `PLD8-d1TMwYyA`, `playlistTitle` `Website`, `videos` empty). Fetch: `scripts/library/youtube.mjs`. The script does not trim the feed. YouTube's own playlist feed returns at most 15 entries. Empty state: "No videos yet." plus "Open the playlist".
- Tests: `tests/library.spec.js` and `scripts/library/*.test.mjs`.

The page is distinct from jackraines.blog/library because that page is one chronological link list. This one is tabbed shelves with covers, ratings, and the site's card styling.

### Nightly data update

**Requirement.** A nightly GitHub Action fetches library data and commits only when something changed. The page never shows invented rows.

**Status.** Shipped, pull requests #5 and #6.

**How it is fulfilled.** `.github/workflows/library.yml` runs at 07:15 UTC and on manual dispatch. `scripts/library/update.mjs` writes JSON through `scripts/library/store.mjs`, which skips the write when the payload matches the file (`fetchedAt` does not count as a change). The workflow commits only when `git diff` is non-empty, then starts `deploy.yml` so the live site picks up the change. The fetch runs in a read-only job. Only a second job, which installs no npm packages, can push. Feed links and images must be on the expected Goodreads, Letterboxd, or YouTube hosts (`safeUrl` in `scripts/library/text.mjs`). Fetchers throw if Goodreads or Letterboxd return nothing, so a bad response does not replace real data with an empty list. YouTube may be a real empty playlist. That empty list is what the feed returned on 2026-11-26, not a placeholder.

### Free hosting only

**Requirement.** Free hosting. GitHub Pages. No paid services, no paid APIs, no paid domain.

**Status.** In force.

**How it is fulfilled.** Deploy is `.github/workflows/deploy.yml` to GitHub Pages. Canonical URL is `https://michaelbrady4.github.io` (`astro.config.mjs`, `src/site.ts`). Library inputs are public RSS and widget URLs. Dependencies are Astro, `@astrojs/sitemap`, `@resvg/resvg-js` for build-time preview images, and Playwright for tests (`package.json`). All are free and open source.

### X bookmarks shelf

**Requirement.** A saved-links shelf from X was requested, then withdrawn. Michael decided not to use the paid X API.

**Status.** Removed, 2026-11-26, pull request #6. It had shipped in pull request #5.

**How it is fulfilled.** The current tree has no From X tab, no bookmark JSON, and no X OAuth scripts. `docs/library-setup.md` does not describe an X setup. The homepage profile icon to X remains (`src/site.ts` `links.x`). That is not the bookmarks API.

### Raindrop.io

**Requirement.** Raindrop.io was considered as a source of saved links and declined.

**Status.** Declined. Not built.

**How it is fulfilled.** There is no Raindrop code, secret, or data file. Saved links are not a shelf on the site.

## Out of scope

- A custom domain, analytics vendor, or comments vendor.
- A paid bookmarks or read-later API, including the X bookmarks API and Raindrop.
- Editing project sites from this repo. This repo only links to them.
- User accounts or a CMS. Posts are Markdown files in `src/content/blog/`.

## Known limitations

- The blog has no posts. `/blog/` shows "Posts coming soon." (`src/pages/blog/index.astro`). `src/content/blog/` contains `.gitkeep` only.
- Goodreads review pages require sign-in, so a review on this site is the public widget snippet, linked to the review.
- Goodreads RSS is retired (October 2026). The widget is the fallback until RSS returns XML again.
- Letterboxd RSS is the recent diary, not the full film history. Letterboxd profile pages (`/michaelb4/films/`) answer automated requests from the sandbox and from GitHub Actions with a Cloudflare 403, so the full list was backfilled once from the export. The export has no posters, so those films show without one. A film marked watched with no diary entry after 4 Dec 2026 needs a new export to appear.
- YouTube's playlist feed returns at most the latest 15 videos. The Website playlist (`PLD8-d1TMwYyA`) currently has zero videos, so the tab is an empty state with a link to the playlist.
- The library JSON is whatever the last successful fetch wrote. It does not update until the Action runs or someone runs `node scripts/library/update.mjs`.
- There is no automated check that forbids an em dash. It is a review rule.

## Open ideas

**Writings.** Michael wants to keep the Blog in the nav and plan a first post (2026-11-27). Host the posts on this site. Use Substack or beehiiv only as the email list. Cross-posts should point back to the canonical post here. The blog route and Markdown collection already exist (`src/content.config.ts`, `src/lib/posts.ts`). There is no email-provider integration in the repo.

Other ideas belong in this section only after Michael asks for them. Do not treat this list as approval to build.

## Changelog

### 2026-12-04

- Design system written down in `docs/DESIGN.md` for future agents and contributors. AGENTS.md points to it. No visual change.
- Social preview images drop the orb and use the MB tile next to the name.
- Library: Want to Read shelf added under Read, collapsed. Movies lists every watched film: the 8 diary films from the RSS, then 114 more from a one-time Letterboxd export, collapsed as "Also watched". The nightly job now keeps diary films after they leave the feed.
- Favicon orb removed. The browser tab icon is now a small "MB" tile in warm ink with white Geist letters. The social preview images keep the orb.
- Header orb removed. The header brand is now the name alone. The orb-rise motion went with it. The favicon and social preview images kept the orb at first.
- Valentine 2026 project description now says "my fiancée" instead of a first name. Michael asked for the change.
- Restyle to paper and ink, from a brand-system reference Michael shared. White panels on a cream page, warm ink, one blue for action, an ink-framed intro, mono label rows, pill tags, and Source Serif 4 for ledes and blog prose. Geist Mono added for labels. Eight new motions replace the rise, lift, and crossfade. Orb favicon and social preview images recolored. A Dawn palette and a theme that followed the visitor's local time were built first on the same branch and dropped before merge.
- Bio: dropped "and I still like knowing how things work under the hood" from the first paragraph and removed the paragraph about why some software clicks. Added a closing paragraph inviting people in the DC area interested in AI, tech, startups, health, or fitness to reach out. Michael asked for the change.

### 2026-11-27

- Bio, first paragraph: "so I like getting into the technical details" became "Before product, I spent my time in data science and software engineering, and I still like knowing how things work under the hood." Michael chose the wording.
- Library tabs renamed from Reading and Watching to Books and Movies, to sit alongside YouTube. Addresses are now `#books` and `#movies`. Old links still work.
- Bio rewritten shorter and plainer, about 70 words instead of about 190. The focus moved from AI assistants to why some software clicks with people. Same facts, nothing added.
- Site review follow-up. The nightly library job now starts the Pages deploy after it commits, and runs npm with a read-only token. Feed links are limited to the Goodreads, Letterboxd, and YouTube hosts. Library covers load lazily and fall back to a plain tile. Astro updated to 7.4.13, which clears the moderate audit advisories. Social preview images, Twitter card tags, a sitemap, robots.txt, and Person structured data added. Homepage Lately strip and page crossfades added. Playwright starts the preview server in the foreground under a coding agent.

### 2026-11-26

- Pull request #4. Redesign: Geist, gradients, motion, light/dark toggle, orb header, Projects page and homepage preview, public and private cards.
- Pull request #5. Library page: Reading (Goodreads), Watching (Letterboxd), YouTube, and a From X bookmarks shelf with a nightly Action.
- Pull request #6. Watching sorted by watched date, newest first. From X shelf, X scripts, bookmark JSON, and X setup docs removed. Reading is the default tab.

The November work is these three pull requests, all dated 2026-11-26 in git. The site itself started earlier: pull requests #1 to #3 landed on 2026-10-22 and 2026-10-23 (Astro site, Node pin, theme icon). Nothing in git is dated 2026-11-25.

## How to keep this updated

After a change merges:

1. If a requirement's behavior changed, edit its status and the file list in this document.
2. Add a changelog bullet with the date and pull request number.
3. If you chose between options, add a dated entry in [DECISIONS.md](DECISIONS.md).
4. If routes, data files, or workflows changed, update [ARCHITECTURE.md](ARCHITECTURE.md).
5. If the library feeds changed, update [library-setup.md](library-setup.md).

Do this in the same pull request as the change.
