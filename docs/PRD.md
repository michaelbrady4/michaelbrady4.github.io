# Product requirements

Living document. When a requirement changes, update the status and the "How it is fulfilled" notes here, add a line to the changelog, and add a dated entry in [DECISIONS.md](DECISIONS.md) if a real choice was made.

## Purpose and audience

This is Michael Brady's personal site: [https://michaelbrady4.github.io](https://michaelbrady4.github.io).

Michael is an AI product manager at C3 AI (`src/site.ts`). The site is a personal brand for a move into consumer AI, aimed at people in San Francisco and New York. It should show the taste and the writing, in his voice. Side projects stay off the site until he has a strong idea with real users.

The homepage introduces him in two short pieces of copy from `src/site.ts`: the lede ("Product manager at C3 AI, working on agentic AI. Below is what I’m reading and watching.") and a caption next to the portrait (the DC area, a start in data science and software engineering before product, and an invitation to talk about AI, startups, health, or fitness). The longer bio in the same file is three short paragraphs: the C3 AI role and agentic products with a data science and engineering background, degrees from the University of Colorado Boulder and Hood College, and an invitation to people in the DC area to reach out. It is not shown on the page since 2026-12-15. Its first paragraph is the default meta description, and its facts back the homepage structured data.

## Requirements

### Distinct, designed look: Visible grid

**Requirement.** The site should look designed by one person and not like a generated template. It shows the layout grid on screen, uses big editorial type and Michael's own data (books and films) as the visuals, and moves in ways that belong to each section. It has light and dark, and works with reduced motion.

**Status.** Shipped 2026-12-15, pull request #26. Michael approved the direction the same day from an interactive prototype.

**How it is fulfilled.** [docs/DESIGN.md](DESIGN.md) is the spec, and `src/styles/global.css` holds the exact values: a drawn 12-column grid with a Grid switch, Newsreader and Schibsted Grotesk (self-hosted), a cool gray page with one blue and a measurement red, square corners, hairline rows, a bookshelf of Goodreads spines, a Letterboxd film strip, and per-section motion. The theme button stays in the header next to the Grid switch. [docs/design/prototype/index.html](design/prototype/index.html) is the approved concept from 2026-12-15, kept for reference. It still draws a Building section. The live site does not. Tests: `tests/home-and-meta.spec.js`, `tests/theme-toggle.spec.js`.

**Replaced.** "Sleek, modern, technical look" and "Clean, minimal, handmade" as built in pull request #4 and the 2026-12-04 paper-and-ink restyle (Geist, cream page, white panels, mono labels, first-light and scroll reveals, circle theme reveal) are OBE. Their details were removed from this file. See the 2026-12-15 entry in [DECISIONS.md](DECISIONS.md).

### No em dashes in copy

**Requirement.** No em dashes in copy or UI text.

**Status.** In force. Agents must keep it (see [AGENTS.md](../AGENTS.md)).

**How it is fulfilled.** There is no linter for the character. Reviews and feed text are stored as the source wrote them. New UI strings and docs are written without the em dash character. Check with a search for that character before a pull request.

### Header mark

**Requirement.** The header brand is the name alone, linking home. It is deliberately distinct from jackraines.blog: no large M monogram, and no photo avatar in the header. The orb was removed from the header and from the favicon on 2026-12-04.

**Status.** Shipped, 2026-11-26, pull request #4. Favicon redrawn 2026-12-15, pull request #26.

**How it is fulfilled.** `src/components/SiteHeader.astro` shows `{site.name}`, which links home. `public/favicon.svg` is a square 32x32 tile in blue `#0067e7` with "MB" in white Schibsted Grotesk SemiBold, drawn as paths so it does not depend on an installed font. The social preview images (`src/lib/og.ts`) draw the same tile next to the name. The orb is gone from the site. The portrait is only on the homepage (`src/assets/michael.jpg` in `src/pages/index.astro`), toned to grayscale. The sequence inside #4 (monogram, then photo crop, then name only, then orb), the later removal of the orb from the header and the favicon, and the switch from the rounded warm-ink tile to the blue square are recorded in [DECISIONS.md](DECISIONS.md).

### Projects

**Requirement.** A Projects page listing side projects, each as a row with a short description and a live link.

**Status.** Removed, 2026-12-17. Michael is holding off on showing side projects until he has a strong idea with real users. It had shipped on 2026-11-26, pull request #4, and the cards became rows on 2026-12-15, pull request #26. The last list (Taste Notes, What We Watchin?, Vinnie's Wheel, Lorémon, Valentine 2026, Wedding Website) is in git history.

**How it is fulfilled.** The current tree has no `/projects/` route, no Projects link in the header, no project data file, no project row component, and no `/og/projects.png`. A request for `/projects/` is the 404 page. Test: `tests/home-and-meta.spec.js`.

### Homepage Building section

**Requirement.** The homepage listed every side project under a Building section.

**Status.** Removed, 2026-12-17, with the Projects page. It had shipped on 2026-11-26, pull request #4, as Selected projects, and became Building on 2026-12-15, pull request #26.

**How it is fulfilled.** `src/pages/index.astro` has Reading and Watching only. There is no `#building` section. The lede in `src/site.ts` says what is below: reading and watching. Test: `tests/home-and-meta.spec.js`.

### Homepage Reading and Watching

**Requirement.** The homepage shows what Michael is reading and watching, from the real library data, with links into the library and to his profiles.

**Status.** Shipped, 2026-11-27, as the Lately strip. Replaced on 2026-12-15, pull request #26, by the Reading shelf and the Watching stubs. The stubs became a film strip on 2026-12-18.

**How it is fulfilled.** In `src/pages/index.astro`. Reading: the book being read, leaning at the left end and named in the note, then every book on the read shelf of `reading.json` as a spine, most recently read first. The sync fetches that shelf sorted by date read. A spine opens a card with the full title, author, Michael's rating, and his review when there is one. When the shelf overflows its column (such as on phones), `←` / `→` scroll controls appear beneath it. "All books" opens `/library/#books`, and "Goodreads" opens his profile. Watching: the last 12 films by `sortFilms`, as frames on a strip of film with the poster and the watched date on the edge. The frame in the gate shows the title, year, watched date, a rating bar, stars, Michael's review when there is one, and a link to its Letterboxd entry. A pick, the arrows, the arrow keys, or a horizontal swipe moves the strip. "All films" opens `/library/#movies`, and "Letterboxd" opens his profile. With no books or no films, the section shows a one-line note instead. Nothing is typed in by hand. Test: `tests/home-and-meta.spec.js`.

### Social previews and search

**Requirement.** A shared link on LinkedIn, X, or iMessage shows a branded preview image. Search engines get a sitemap, a robots file, and structured data about Michael.

**Status.** Shipped, 2026-11-27.

**How it is fulfilled.** Build-time 1200x630 PNGs at `/og/<page>.png`, drawn by `src/lib/og.ts` and rendered with resvg, in the Visible grid style: the gray page, the 12 drawn columns, the MB tile and the name, the title in Newsreader, and a red "1200 × 630" ruler. Every page and every blog post gets one. Tags are written in `src/layouts/BaseLayout.astro`. `@astrojs/sitemap` writes the sitemap, `public/robots.txt` points to it, and the homepage has a schema.org `Person` built from `src/site.ts`. No paid service. Test: `tests/home-and-meta.spec.js`.

### Library

**Requirement.** A library page inspired by https://jackraines.blog/library, but clearly distinct from that single dated list. Tabs:

- **Books.** Goodreads user `143360526`. Shelf RSS was retired in October 2026, so the job uses the public bookshelf widget when RSS is not XML. Currently reading and Read show as rows. The Want to Read shelf (`to-read`) sits under Read in a collapsed "Want to read" section with its count, and opens to a grid of covers, titles, and authors. It does not count toward the Books tab number.
- **Movies.** Letterboxd user `michaelb4`, from the RSS at `https://letterboxd.com/michaelb4/rss/` (short link `https://boxd.it/5EEPT`). Recent films holds diary entries and films rated or marked watched without a diary entry, newest first: a diary entry by its watched date, any other film by the day it was logged. Films rated without a diary entry are not in the RSS, so they are copied by hand from the public activity page (`letterboxd.com/michaelb4/activity/`) with ids that start `letterboxd-activity-`. A later diary entry for the same title and year replaces the hand-added row. The nightly job keeps every diary entry it has seen, so films do not drop off when they leave the feed. The RSS only has diary entries, so every other film marked watched comes from a one-time backfill of Letterboxd's data export in `src/data/library/letterboxd/` (`watched.csv`, `ratings.csv`, exported 4 Dec 2026). New films arrive through the diary, with no further export. Those films sit under the diary in a collapsed "Also watched" list with title, year, and rating, newest added first. Films already in the diary are not repeated. The Movies tab number counts both.

**Status.** Shipped. Library in pull request #5 (2026-11-26). Watched-date sort and Reading as the default tab in pull request #6 (2026-11-26).

**How it is fulfilled.**

- Page: `src/pages/library/index.astro`. Tabs are `books` and `movies`, labeled Books and Movies. The YouTube tab was removed on 2026-12-15, and an old `#youtube` link opens Books. With no hash, `data-tab` is `books`. The old `#reading` and `#watching` hashes still open the right tab. Text inside the Movies tab keeps Letterboxd's word, films ("Recent films"). The page has no subtitle under the Library title.
- Reading data: `src/data/library/reading.json` (`"source": "widget"`, updated nightly with currently reading, read, and want-to-read shelves). Fetch: `scripts/library/goodreads.mjs` (RSS first, widget fallback). If the to-read shelf fails, the job keeps the last `wantToRead` list. The widget returns at most 100 books per shelf.
- Watching data: `src/data/library/watching.json` (updated nightly from the Letterboxd diary RSS, plus hand-added `letterboxd-activity-` rows for films rated without a diary entry). Fetch, merge, and sort: `scripts/library/letterboxd.mjs` (`mergeFilms`, `sortFilms`). The row shows `filmDay` (the watched date, or the UTC day of `loggedAt`) via `formatDate` in `src/lib/dates.ts`. Export: `src/data/library/letterboxd/*.csv` (one-time backfill from 4 Dec 2026: 122 films, 114 rated), read at build time by `scripts/library/letterboxd-export.mjs` (`parseLetterboxdExport`). Films already in `watching.json` are excluded from "Also watched", and the Movies tab number counts both. If the CSVs are removed, "Also watched" is hidden and the Movies number is `watching.json` alone.
- Tests: `tests/library.spec.js` and `scripts/library/*.test.mjs`.

The page is distinct from jackraines.blog/library because that page is one chronological link list. This one is tabbed shelves with covers, ratings, and the site's hairline rows.

### Nightly data update

**Requirement.** A nightly GitHub Action fetches library data and commits only when something changed. The page never shows invented rows.

**Status.** Shipped, pull requests #5 and #6.

**How it is fulfilled.** `.github/workflows/library.yml` runs at 07:15 UTC and on manual dispatch. `scripts/library/update.mjs` writes JSON through `scripts/library/store.mjs`, which skips the write when the payload matches the file (`fetchedAt` does not count as a change). The workflow commits only when `git diff` is non-empty, then starts `deploy.yml` so the live site picks up the change. The fetch runs in a read-only job. Only a second job, which installs no npm packages, can push. Feed links and images must be on the expected Goodreads or Letterboxd hosts (`safeUrl` in `scripts/library/text.mjs`). Fetchers throw if Goodreads or Letterboxd return nothing, so a bad response does not replace real data with an empty list.

### Free hosting only

**Requirement.** Free hosting. GitHub Pages. No paid services, no paid APIs, no paid domain.

**Status.** In force.

**How it is fulfilled.** Deploy is `.github/workflows/deploy.yml` to GitHub Pages. Canonical URL is `https://michaelbrady4.github.io` (`astro.config.mjs`, `src/site.ts`). Library inputs are public RSS and widget URLs. Dependencies are Astro, `@astrojs/sitemap`, `@resvg/resvg-js` for build-time preview images, and Playwright for tests (`package.json`). All are free and open source.

### X bookmarks shelf

**Requirement.** A saved-links shelf from X was requested, then withdrawn. Michael decided not to use the paid X API.

**Status.** Removed, 2026-11-26, pull request #6. It had shipped in pull request #5.

**How it is fulfilled.** The current tree has no From X tab, no bookmark JSON, and no X OAuth scripts. `docs/library-setup.md` does not describe an X setup. The footer link to X remains (`src/site.ts` `links.x`). That is not the bookmarks API.

### Raindrop.io

**Requirement.** Raindrop.io was considered as a source of saved links and declined.

**Status.** Declined. Not built.

**How it is fulfilled.** There is no Raindrop code, secret, or data file. Saved links are not a shelf on the site.

## Out of scope

- A custom domain, analytics vendor, or comments vendor.
- A paid bookmarks or read-later API, including the X bookmarks API and Raindrop.
- Side projects on the site, until Michael has a strong idea with real users.
- User accounts or a CMS. Posts are Markdown files in `src/content/blog/`.

## Known limitations

- The blog has no posts. `/blog/` shows "Posts coming soon." (`src/pages/blog/index.astro`). `src/content/blog/` contains `.gitkeep` only.
- Goodreads review pages require sign-in, so a review on this site is the public widget snippet, linked to the review.
- Goodreads RSS is retired (October 2026). The widget is the fallback until RSS returns XML again.
- Letterboxd RSS is the recent diary, not the full film history. Letterboxd profile pages (`/michaelb4/films/`) answer automated requests from the sandbox and from GitHub Actions with a Cloudflare 403, so the full list was backfilled once from the export. The export has no posters, so those films show without one. A film marked watched with no diary entry after 4 Dec 2026 needs a new export to appear.
- The library JSON is whatever the last successful fetch wrote. It does not update until the Action runs or someone runs `node scripts/library/update.mjs`.
- There is no automated check that forbids an em dash. It is a review rule.

## Open ideas

**Writings.** Michael wants to keep the Blog in the nav and plan a first post (2026-11-27). Host the posts on this site. Use Substack or beehiiv only as the email list. Cross-posts should point back to the canonical post here. The blog route and Markdown collection already exist (`src/content.config.ts`, `src/lib/posts.ts`). There is no email-provider integration in the repo.

Other ideas belong in this section only after Michael asks for them. Do not treat this list as approval to build.

## Changelog

### 2026-12-20

- Site polish pass: fixed `/404.html` grid alignment (`align-content: start` on `.site-main`), added overflow `←` / `→` scroll controls beneath the homepage Reading bookshelf when spines overflow its column, separated `On Letterboxd ↗` from the Watching section link row with a hairline and spacing, joined single-word page names (`Library`) onto one line on phones, kept active Library tab counts at full opacity for 4.5:1+ contrast, guarded nav marker hover to mouse pointers and film-strip swipes against vertical scroll, preserved sentence breaks in multi-paragraph feed reviews, and cleaned up stale doc lines.

### 2026-12-18

- Homepage Watching is now a film strip. Michael picked it from four mockups to make the section as film-specific as the bookshelf. The last 12 films are frames on a strip of film, the watched date is printed on the edge, and the frame in the blue gate shows its details and Michael's review below. The ticket stubs are gone.

### 2026-12-17

- Projects and Building removed. Michael is holding off on showing side projects until he has a strong idea with real users. The `/projects/` page, the Projects nav link, the homepage Building section, the project list, the project row component, and the Projects social preview are gone. The lede now says reading and watching. `/projects/` is the 404 page. Reading, Watching, the portrait, Blog, Library, and the theme are unchanged.

### 2026-12-15

- Site rebuilt in the Visible grid design, pull request #26. A 12-column grid is drawn on every page, with a Grid switch (and the G key) that hides it. Newsreader and Schibsted Grotesk replace Geist, Geist Mono, and Source Serif 4. The page is a cool gray with one blue and a measurement red, square corners, and hairline rows. The theme button stays next to the Grid switch, and the new theme grows out of it as a square. The favicon is a square blue MB tile, the social preview images are redrawn, and the portrait is toned to grayscale.
- Homepage: a lede and a caption replace the bio on the page. A shelf of Goodreads spines (Reading) and a row of Letterboxd ticket stubs (Watching) replace the Lately strip. Building lists every project. The name, the grid, and the photo play a short intro when a visitor lands on the page. The copy email button is gone, and the X and LinkedIn links moved to the footer as text links.
- The homepage shelf runs from the most recently read book on the left, with the book being read leaning at the left end. Michael asked for that order.
- The homepage name and portrait are smaller, because Michael found them too big on desktop and on phones. The name is set at the size of the section names, on two lines (Michael, Brady), with the caption as wide as the name's four columns, and the portrait takes 5 of the 12 columns on desktop and 3 of the 4 on phones. The red rulers follow them: one counts the name's columns ("4 col"), and the one under the portrait still shows its real size.
- Fixed: the tops of the tall letters in the homepage name (M, h, l, B, d) were cut off flat by the clip the name rises through. Michael spotted it on the live site.
- On phones the homepage section names sit whole on one line, Reading, Watching, Building, instead of breaking with a hyphen. Michael asked for it. Desktop and the page names keep the break.
- Fixed: on a phone, a tapped project row, link, ticket stub, or spine stayed in its hover look after coming back to the page, such as a blue project name shifted right with its link underlined. Hover effects now run only on devices that can hover, and keyboard focus still shows them.
- Projects, Library, Blog, and 404 use the same page pattern: the page name on the left and the content on the right. Project cards became rows, and private ones say "Code is private" on the Projects page.
- Design system written down in `docs/DESIGN.md`, with the approved prototype in `docs/design/prototype/`. The paper-and-ink system is OBE and its fonts, styles, and components were removed.
- Library: YouTube tab removed at Michael's request. The page has two shelves, Books and Movies. The YouTube data file, playlist fetcher, its tests, and its step in the nightly job are gone, and the homepage Lately strip no longer has a saved video card.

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
