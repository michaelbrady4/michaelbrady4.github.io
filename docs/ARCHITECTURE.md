# Architecture

Static site. Astro 7 compiles pages to HTML in `dist`. GitHub Pages serves that folder. There is no server, database, or paid API in the current tree.

## Stack

- Astro `^7.4.13` (`package.json`), `output: 'static'`, `trailingSlash: 'always'`, `site: https://michaelbrady4.github.io` (`astro.config.mjs`)
- `@astrojs/sitemap` writes `sitemap-index.xml` and `sitemap-0.xml`. Its filter leaves out `/og/` and the 404 page.
- `@resvg/resvg-js` renders the social preview PNGs at build time (see Social previews below)
- Node `>=22.23.4`. The deploy and library workflows pin `22.23.4` because Astro 7 refused an older 22.x patch.
- TypeScript via `astro/tsconfigs/strict` (`tsconfig.json`)
- Playwright `^1.64.1` for browser tests. `playwright.config.js` uses Chrome (`channel: 'chrome'`), `baseURL` `http://127.0.0.1:4321`, and a web server command of `npm run build && npm run preview -- --ignore-lock`. Astro 7 moves `astro preview` to the background when it detects a coding agent, which made Playwright report that the server exited early. `--ignore-lock` turns that off.
- Self-hosted Newsreader: `public/fonts/newsreader-latin-opsz-normal.woff2` (weight and optical size axes) and `public/fonts/newsreader-latin-wght-italic.woff2`, from `@fontsource-variable/newsreader` 5.3.1, latin subset, copied in, not installed. SIL Open Font License in `public/fonts/OFL-newsreader.txt`
- Self-hosted Schibsted Grotesk: `public/fonts/schibsted-grotesk-latin-wght-normal.woff2`, cut with `pyftsubset` from the Google Fonts source (`SchibstedGrotesk[wght].ttf`) to the same latin range plus the arrows U+2190 to U+2199, so ↗, ←, and → draw in the font. SIL Open Font License in `public/fonts/OFL-schibsted-grotesk.txt`
- Social card fonts: static TTF cuts in `src/og/fonts/` (`Newsreader-Light.ttf` at weight 300 and optical size 72, `SchibstedGrotesk-Regular.ttf`, `SchibstedGrotesk-SemiBold.ttf`), made from the same variable fonts with fontTools `varLib.instancer`, with their license files. Build time only.

## Folder map

```
.github/workflows/deploy.yml     build and publish to GitHub Pages
.github/workflows/library.yml    nightly feed sync
docs/                            PRD, design system, architecture, decisions, library setup
docs/design/prototype/           approved concept of the Visible grid design (index.html, toned portrait)
public/favicon.svg               "MB" in white on a square blue tile, the favicon (not shown in the header)
public/fonts/                    Newsreader and Schibsted Grotesk (woff2, served to browsers)
public/robots.txt                allows everything, points at the sitemap
scripts/library/                 Node fetchers and unit tests
src/assets/michael.jpg           homepage portrait, toned to grayscale
src/components/                  header, footer, project row, external link, section name, stars
src/content/blog/                Markdown posts (empty aside from .gitkeep)
src/data/library/                committed JSON for reading and watching, and the Letterboxd export folder
src/layouts/BaseLayout.astro     document shell, drawn grid, theme and grid boot, homepage intro flag
src/lib/                         date formatting, blog loading, social preview images (og.ts)
src/og/fonts/                    Newsreader Light and Schibsted Grotesk TTF, build time only, for og.ts
src/pages/                       routes
src/projects.ts                  project list
src/site.ts                      name, lede, caption, bio, email, profile links
src/styles/global.css            tokens, layout, components
tests/                           Playwright
```

## Pages and components

| Route | File | What it renders |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Lede, name, caption, and portrait from `src/site.ts`, then Reading (Goodreads spines), Watching (Letterboxd stubs), and Building (every project) |
| `/projects/` | `src/pages/projects/index.astro` | Every project in `src/projects.ts`, as rows |
| `/library/` | `src/pages/library/index.astro` | Tabs: Books and Movies (`#books`, `#movies`). Default is Books, and any other hash, including the retired `#youtube`, opens Books. Old `#reading` and `#watching` links open Books and Movies and the address is updated. |
| `/blog/` | `src/pages/blog/index.astro` | Post list, or "Posts coming soon." |
| `/blog/<slug>/` | `src/pages/blog/[...slug].astro` | One Markdown post |
| 404 | `src/pages/404.astro` | Missing page |
| `/og/<slug>.png` | `src/pages/og/[...slug].png.ts` | 1200x630 social preview: `home`, `projects`, `library`, `blog`, and `blog/<post id>` |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Sitemap for search engines |

`src/components/ProjectRow.astro` is used on the homepage (`heading="h3"`) and the Projects page (default `h2`, with `showPrivate`). The project name links to the live site, and every row has a "Live site" link. A public project (`visibility: 'public'` in `src/projects.ts`) also gets a "Code" link. A private project gets the class `is-private` and no GitHub link, and with `showPrivate` the text "Code is private". Any project with a `post` URL also gets a "Post on X" link.

`src/components/SiteHeader.astro` is the name, the Home, Projects, Library, and Blog links with a sliding `.nav-marker`, the Grid switch, and the theme button. Its inline script moves the marker, sets `data-grid="off"` on `<html>` from the Grid switch or the G key (saved as `localStorage` key `grid`), and switches the theme. `SiteFooter.astro` is "Say hi." and the X and LinkedIn links from `src/site.ts`. Those profile links are not a data feed.

`ExternalLink.astro` is the link to another site: the `.text-link` style, a new tab, a ↗, and "(opens in a new tab)" for screen readers. `SectionName.astro` draws a hyphenated section name (`h2`), or a page name with `as="h1"`, and keeps the plain name for screen readers. A trailing hyphen is its own `.hyphen` span, which the phone styles hide when they join a homepage section name into one word.

`StarRating.astro` draws 0 to 5 stars, including halves, for books and films, in `currentColor`. Pass `as="span"` when the stars sit inside inline content such as a link.

The homepage reads the same JSON as `/library/`. Reading shows the currently reading book, then every read book in the order of `reading.json` (date read, newest first), as spines. Each spine has a `<template>` with its card content, and the script in `src/pages/index.astro` opens it in one native `<dialog>` with a view transition. Watching shows the newest 12 films by `sortFilms` as stubs. An `IntersectionObserver` fills each rating bar once, and the arrow buttons and keys step the row. The same script shows the live photo size in the ruler with a `ResizeObserver`, counts the grid columns under the name and caption for the other ruler, tints the hero column under the mouse, and starts the intro. With no books or no films, a section shows a one-line note.

## Styling and theme

The design system is [DESIGN.md](DESIGN.md). `docs/design/prototype/` holds the approved concept, for reference only.

`src/styles/global.css` holds the tokens and every component style. Each color token is one `light-dark()` declaration on `:root`, so the theme is set by `color-scheme`: `light dark` by default, and `light` or `dark` under `[data-theme]`. `--on-blue`, `--on-red`, and `--on-sky` are the text colors on filled shapes. Layout runs on `--cols` (12, or 4 at 800px and below), `--gap`, and `--pad`. `main` and each `.section` are grids on those values, and `.grid-bg` in `BaseLayout.astro` draws the same columns behind the page.

`BaseLayout.astro` runs an inline script before paint. It adds the `js` class, sets `data-theme` from `localStorage` key `theme` (or from the device setting when nothing is saved), sets `data-grid="off"` when `localStorage` key `grid` is `off`, exposes `window.siteTheme` (`stored`, `system`, `apply`) for the header script, and sets `window.siteSeen` when this tab already showed a page of the site (`sessionStorage` key `seen`). A page that passes `intro` (only the homepage) also gets a script that adds the `intro` class, unless the visitor prefers reduced motion or came from another page on the site without reloading. A same-origin referrer says so, or `window.siteSeen` where no referrer is sent, as in some browsers, privacy tools, and embedded previews. The homepage script adds `go` once the fonts and the photo are ready, or after 1.5 seconds, to run the intro. A 4 second failsafe in the layout removes `intro` if that never happens. `theme-color` follows the theme (`#f0f0ee` light, `#0d0f14` dark).

The theme button wraps the change in a same-document view transition with the `theme-reveal` class. The new theme grows out of the button as a square, by animating `clip-path: inset()` from the button's edges (`--reveal-t`, `--reveal-r`, `--reveal-b`, `--reveal-l`). With no saved choice the page follows device setting changes. The book card uses a same-document view transition too, with the `book-morph` class and the name `book`. Both classes turn off the page-change transition names, so only the changed element moves.

Motion sits in one `prefers-reduced-motion: no-preference` block at the end of `global.css`: the homepage intro, the stub swing (`animation-timeline: view(inline)` inside `@supports`), the book morph timing, the page-change transitions, and the theme reveal. Hover motions sit with their components. Under `reduce`, every animation and transition is off.

Page changes use native cross-document view transitions (`@view-transition { navigation: auto; }`). The header and the drawn grid have their own transition names and hold still, while `.site-main` fades out and rises in. There is no JavaScript router. Browsers without support navigate normally.

## Social previews and search

`BaseLayout.astro` writes `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `og:site_name`, and Twitter `summary_large_image` tags on every page. `ogImagePath()` in `src/lib/og.ts` maps a page path to its image. Unknown paths, such as the 404 page, use `/og/home.png`. A page can pass `ogImage` to override it.

`src/lib/og.ts` draws each card as an SVG in the Visible grid style (the `#f0f0ee` page, the 12 drawn columns, a header band with the MB tile read from `public/favicon.svg` and the name, the title in Newsreader Light, the subtitle in Schibsted Grotesk, and a red ruler labeled "1200 × 630") and renders it to PNG with resvg, using the TTFs in `src/og/fonts/`. The home card leaves the name out of the band, because the name is its title. Titles wrap by an estimated character width and shrink in steps for long blog titles. The fixed cards are `staticCards`. Blog post cards use the post title and description.

The homepage passes `jsonLd` to the layout: a schema.org `Person` built only from facts in `src/site.ts` (name, URL, role at C3 AI, the two schools, X and LinkedIn).

## Library data

Committed JSON, not a database:

- `src/data/library/reading.json`: `source` is `widget` today. One currently reading book (The Hunger Games), 11 read books, and 25 in `wantToRead`. Profile `https://www.goodreads.com/user/show/143360526`.
- `src/data/library/watching.json`: films for Letterboxd user `michaelb4`, newest first. Diary entries come from the RSS. Rows with ids starting `letterboxd-activity-` were copied by hand from the activity page for films rated without a diary entry (Gladiator II on 2026-12-11, then Gladiator and five others on 2026-12-10).
- `src/data/library/letterboxd/`: a one-time backfill from Letterboxd's data export of 4 Dec 2026 (`watched.csv` with 122 films, `ratings.csv` with 114 ratings, see the README there). The nightly job does not touch it. `src/pages/library/index.astro` reads it at build time with `import.meta.glob` and `parseLetterboxdExport()` from `scripts/library/letterboxd-export.mjs`, and lists the 114 films not in the diary.

Library covers are hotlinked from Goodreads and Letterboxd with `loading="lazy"`, `decoding="async"`, and `referrerpolicy="no-referrer"`, so the hidden tabs do not load until they are opened. A small script at the end of `src/pages/library/index.astro` swaps any cover that fails to load for the plain `.library-media-fallback` tile.

`scripts/library/store.mjs` writes a file only when the payload differs. `fetchedAt` is ignored in that comparison, then set when a write happens. The workflow commits only if `git diff` shows a change.

## Nightly action

`.github/workflows/library.yml` (name: Update library):

1. Cron `15 7 * * *` (07:15 UTC) and `workflow_dispatch`.
2. Job `fetch`, with a read-only token and `persist-credentials: false`: `npm ci`, `npm run test:unit`, `node scripts/library/update.mjs` (allowed to fail), then upload the two JSON files as the `library-data` artifact.
3. Job `publish`, with `contents: write` and `actions: write`, and no npm install: download the artifact, check each file parses as JSON, copy it into `src/data/library/`, and commit as `github-actions[bot]` only if something changed.
4. When it committed, `publish` runs `gh workflow run deploy.yml`. A push made with `GITHUB_TOKEN` does not start other workflows, so without this step the new data would sit in `main` and never reach the live site.
5. If the fetch failed, `publish` still commits whatever was written, then exits 1.

`scripts/library/update.mjs` calls:

- `fetchGoodreads()` in `goodreads.mjs`. It requests `https://www.goodreads.com/review/list_rss/143360526?shelf=currently-reading` `shelf=read`, and `shelf=to-read`. If the body is not RSS, it loads the public widget at `https://www.goodreads.com/review/custom_widget/143360526.<shelf>`. `reading.json` records `source: "widget"` while RSS is unavailable. An empty result on currently-reading and read throws, so a failed fetch does not wipe the file. A failed to-read shelf keeps the last `wantToRead`.
- `fetchLetterboxd()` in `letterboxd.mjs`. It follows `https://boxd.it/5EEPT` (redirects to `https://letterboxd.com/michaelb4/`) and reads `https://letterboxd.com/michaelb4/rss/`. `mergeFilms` adds the feed to the films already in `watching.json` by entry id, so entries that left the feed are kept and entries still in it are refreshed. `mergeFilms` also drops a hand-added `letterboxd-activity-` row when a feed entry has the same title and year. `sortFilms` orders by `filmDay` (`watchedDate`, or the UTC day of `loggedAt`), newest first, then by `loggedAt`. `loggedAt` is the RSS `pubDate`, or the activity time for hand-added rows. `fillPosters` then tries the public film page (`letterboxd.com/film/<slug>/`) for up to 10 rows with no poster and stops at the first failure.

`sanitize-url.mjs` strips `utm_*`, `ref`, `s`, `r`, and `token`, and strips `t` unless it looks like a timestamp (`90`, `90s`, `1m30s`). Goodreads review links go through it.

`safeUrl()` in `text.mjs` keeps a link only when it is http or https on an allowed host, and returns it as https. Anything else, including `javascript:` links, becomes null. Goodreads review links must be on `goodreads.com`, covers on `gr-assets.com`, `goodreads.com`, `media-amazon.com`, or `ssl-images-amazon.com`. Letterboxd links must be on `letterboxd.com` or `boxd.it`, posters on `ltrbxd.com`. A book without a safe review link is dropped. A film without a safe link is dropped, and an unsafe poster is left off.

## Tests

- `tests/theme-toggle.spec.js`: theme icon contrast on `/`, `/blog/`, `/projects/`, `/library/`, the theme following the device setting, a saved choice winning over it, the no-JavaScript fallback, the theme button on the name's line on mobile, and the empty blog state.
- `tests/projects.spec.js`: live links, Code links on public rows, no GitHub link on Lorémon or the wedding row, "Code is private" on private rows, and the same rows under Building on the homepage.
- `tests/library.spec.js`: two tabs, Books selected by default, old `#reading` and `#watching` links, Goodreads rows, the collapsed Want to Read section, Letterboxd order and watched dates, the collapsed Also watched list built from the export, no YouTube tab, an old `#youtube` link landing on Books, arrow keys between tabs. Cover requests are answered with a 1x1 PNG so the tests never depend on Goodreads or Letterboxd.
- `tests/home-and-meta.spec.js`: the shelf and stubs built from the library data, a spine opening its book card and Escape or Put it back closing it, All films opening the Movies tab, the Grid switch and the G key carrying to other pages, the name on two lines at the section-name size and the rulers measuring the name's columns and the photo on desktop and phones, no letter of the name cut off by its clip, each homepage section name on one line on phones and hyphenated on desktop, a tap on a touch screen leaving no project row, link, or stub in its hover look, a project row stepping on hover and keyboard focus with a mouse, the home intro playing on arrival but not on a return from another page, the nav marking the current page, preview image tags and PNG size on each page, the homepage JSON-LD, robots.txt, the sitemap, and lazy covers with the broken-cover fallback.
- `scripts/library/feeds.test.mjs`, `sanitize-url.test.mjs`, `safe-url.test.mjs`: parser and URL tests. `npm run test:unit`.

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main` and on `workflow_dispatch`.

It also runs when the Update library workflow starts it after a data commit (see Nightly action).

1. Checkout (`persist-credentials: false`), Node 22.23.4, `npm ci`.
2. `npm run build`.
3. Upload `dist` with `actions/upload-pages-artifact`.
4. Deploy with `actions/deploy-pages` in the `github-pages` environment.

The user site has no `base` path because the repo is `michaelbrady4.github.io`.
