# Architecture

Static site. Astro 7 compiles pages to HTML in `dist`. GitHub Pages serves that folder. There is no server, database, or paid API in the current tree.

## Stack

- Astro `^7.4.13` (`package.json`), `output: 'static'`, `trailingSlash: 'always'`, `site: https://michaelbrady4.github.io` (`astro.config.mjs`)
- `@astrojs/sitemap` writes `sitemap-index.xml` and `sitemap-0.xml`. Its filter leaves out `/og/` and the 404 page.
- `@resvg/resvg-js` renders the social preview PNGs at build time (see Social previews below)
- Node `>=22.23.4`. The deploy and library workflows pin `22.23.4` because Astro 7 refused an older 22.x patch.
- TypeScript via `astro/tsconfigs/strict` (`tsconfig.json`)
- Playwright `^1.64.1` for browser tests. `playwright.config.js` uses Chrome (`channel: 'chrome'`), `baseURL` `http://127.0.0.1:4321`, and a web server command of `npm run build && npm run preview -- --ignore-lock`. Astro 7 moves `astro preview` to the background when it detects a coding agent, which made Playwright report that the server exited early. `--ignore-lock` turns that off.
- Self-hosted Geist Sans and Geist Mono: `public/fonts/geist-latin-wght-normal.woff2` and `public/fonts/geist-mono-latin-wght-normal.woff2` (from `@fontsource-variable/geist-mono` 5.3.0, latin subset, copied in, not installed), SIL Open Font License in `public/fonts/OFL.txt`
- Self-hosted Source Serif 4: `public/fonts/source-serif-4-latin-wght-normal.woff2` (from `@fontsource-variable/source-serif-4` 5.3.1, latin subset, copied in, not installed), SIL Open Font License in `public/fonts/OFL-source-serif-4.txt`

## Folder map

```
.github/workflows/deploy.yml     build and publish to GitHub Pages
.github/workflows/library.yml    nightly feed sync
docs/                            PRD, design system, architecture, decisions, library setup
public/favicon.svg               "MB" tile in warm ink, the favicon (not shown in the header)
public/fonts/                    Geist, Geist Mono, and Source Serif 4 (woff2, served to browsers)
public/robots.txt                allows everything, points at the sitemap
scripts/library/                 Node fetchers and unit tests
src/assets/michael.jpg           homepage portrait
src/components/                  header, footer, social, project card, stars, Lately strip
src/content/blog/                Markdown posts (empty aside from .gitkeep)
src/data/library/                committed JSON for reading, watching, YouTube, and the Letterboxd export folder
src/layouts/BaseLayout.astro     document shell, theme boot, reveal motion
src/lib/                         date formatting, blog loading, social preview images (og.ts)
src/og/fonts/                    Geist Regular and SemiBold TTF, build time only, for og.ts
src/pages/                       routes
src/projects.ts                  project list
src/site.ts                      name, bio, email, profile links
src/styles/global.css            tokens, layout, components
tests/                           Playwright
```

## Pages and components

| Route | File | What it renders |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Portrait, bio from `src/site.ts`, social links, Selected projects |
| `/projects/` | `src/pages/projects/index.astro` | Every project in `src/projects.ts` |
| `/library/` | `src/pages/library/index.astro` | Tabs: Books, Movies, YouTube (`#books`, `#movies`, `#youtube`). Default is Books. Old `#reading` and `#watching` links open Books and Movies and the address is updated. |
| `/blog/` | `src/pages/blog/index.astro` | Post list, or "Posts coming soon." |
| `/blog/<slug>/` | `src/pages/blog/[...slug].astro` | One Markdown post |
| 404 | `src/pages/404.astro` | Missing page |
| `/og/<slug>.png` | `src/pages/og/[...slug].png.ts` | 1200x630 social preview: `home`, `projects`, `library`, `blog`, and `blog/<post id>` |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Sitemap for search engines |

`src/components/ProjectCard.astro` is used on the homepage (`heading="h3"`) and the projects page (default `h2`). A public project (`visibility: 'public'` in `src/projects.ts`) gets a live link and a Code link. A private project gets the live link, the class `is-private`, a lock icon, and the label Private. The card template does not render a GitHub link unless `visibility` is `public`. Any project with a `post` URL also gets a "Post on X" link.

`src/components/SiteHeader.astro` is the name, Home, Projects, Library, Blog, and the theme button. `SiteFooter.astro` is the name in bold and the year in a mono label. `SocialLinks.astro` is the homepage row: X profile, LinkedIn, and a copy-email button. Those profile links are not a data feed.

`StarRating.astro` draws 0 to 5 stars, including halves, for books and films. Pass `as="span"` when the stars sit inside inline content such as a link.

`Lately.astro` is the homepage strip between the bio and Selected projects. It reads the same JSON as `/library/`: the first currently reading book (or the latest read book), the newest film in `watching.json` by `sortFilms`, and the first YouTube video when the playlist has one. Each card links to its library tab (`/library/#books`, `#movies`, `#youtube`). A shelf with no rows is left out, and the section is not rendered when all three are empty.

## Styling and theme

`src/styles/global.css` holds the tokens and component styles (paper and ink). Light tokens sit on `:root`. Dark tokens sit on `[data-theme="dark"]` and, when no stored choice exists, on `prefers-color-scheme: dark`. Panels (`.intro`, `.lately`, `.project-preview`, `.page`, `.post`) are white blocks on the cream page. `.panel-head` is the two-label row at the top of a panel. `.label` and `.mono-link` are the mono uppercase text style. `--radius-block`, `--radius-button`, and `--radius-panel` are the radius scale.

`BaseLayout.astro` runs an inline script before paint. It sets `data-theme` from `localStorage` key `theme`, or from the device setting. It exposes `window.siteTheme` (`stored`, `system`, `apply`) for the header script.  The header button in `SiteHeader.astro` toggles the theme, saves it, and wraps the change in a view transition with the `theme-reveal` class, which grows the new theme as a circle from the button. With no saved choice it follows device setting changes. `theme-color` follows the theme (`#f7f6f3` light, `#191919` dark).

Motion: `.reveal` runs `first-light` (rise plus a color settle from `--first-light`), on load and via `IntersectionObserver` in `BaseLayout.astro`. Rows fill with `--tint` from the bottom on hover. `.draw-link` and `.nav-link` draw a `--mark` underline. Library tabs slide a mark using `--tab` and run `panel-rise`. `prefers-reduced-motion: reduce` collapses animation and transition duration, and the view transitions only exist under `no-preference`.

Page changes use native cross-document view transitions (`@view-transition { navigation: auto; }` in `global.css`). `.site-main` has its own transition name, so the page content rises in while the header and footer hold still. There is no JavaScript router. Browsers without support navigate normally.

## Social previews and search

`BaseLayout.astro` writes `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `og:site_name`, and Twitter `summary_large_image` tags on every page. `ogImagePath()` in `src/lib/og.ts` maps a page path to its image. Unknown paths, such as the 404 page, use `/og/home.png`. A page can pass `ogImage` to override it.

`src/lib/og.ts` draws each card as an SVG with the site tokens (the MB tile read from `public/favicon.svg`, a white panel framed in ink on the cream page, Geist, and the ink colors) and renders it to PNG with resvg. Titles wrap by an estimated character width and shrink in steps for long blog titles. The fixed cards are `staticCards`. Blog post cards use the post title and description.

The homepage passes `jsonLd` to the layout: a schema.org `Person` built only from facts in `src/site.ts` (name, URL, role at C3 AI, the two schools, X and LinkedIn).

The body background is two soft radial gradients (`--glow-cool`, `--glow-warm`). Type is Geist, with a system sans fallback.

## Library data

Committed JSON, not a database:

- `src/data/library/reading.json`: `source` is `widget` today. One currently reading book (The Hunger Games), 11 read books, and 25 in `wantToRead`. Profile `https://www.goodreads.com/user/show/143360526`.
- `src/data/library/watching.json`: films for Letterboxd user `michaelb4`, newest first. Diary entries come from the RSS. Rows with ids starting `letterboxd-activity-` were copied by hand from the activity page for films rated without a diary entry (Gladiator II on 2026-12-11, then Gladiator and five others on 2026-12-10).
- `src/data/library/letterboxd/`: a one-time backfill from Letterboxd's data export of 4 Dec 2026 (`watched.csv` with 122 films, `ratings.csv` with 114 ratings, see the README there). The nightly job does not touch it. `src/pages/library/index.astro` reads it at build time with `import.meta.glob` and `parseLetterboxdExport()` from `scripts/library/letterboxd-export.mjs`, and lists the 114 films not in the diary.
- `src/data/library/youtube.json`: playlist id `PLD8-d1TMwYyA`, title Website, `videos` is an empty array.

Library covers are hotlinked from Goodreads, Letterboxd, and YouTube with `loading="lazy"`, `decoding="async"`, and `referrerpolicy="no-referrer"`, so the hidden tabs do not load until they are opened. A small script at the end of `src/pages/library/index.astro` swaps any cover that fails to load for the plain `.library-media-fallback` tile.

`scripts/library/store.mjs` writes a file only when the payload differs. `fetchedAt` is ignored in that comparison, then set when a write happens. The workflow commits only if `git diff` shows a change.

## Nightly action

`.github/workflows/library.yml` (name: Update library):

1. Cron `15 7 * * *` (07:15 UTC) and `workflow_dispatch`.
2. Job `fetch`, with a read-only token and `persist-credentials: false`: `npm ci`, `npm run test:unit`, `node scripts/library/update.mjs` (allowed to fail), then upload the three JSON files as the `library-data` artifact.
3. Job `publish`, with `contents: write` and `actions: write`, and no npm install: download the artifact, check each file parses as JSON, copy it into `src/data/library/`, and commit as `github-actions[bot]` only if something changed.
4. When it committed, `publish` runs `gh workflow run deploy.yml`. A push made with `GITHUB_TOKEN` does not start other workflows, so without this step the new data would sit in `main` and never reach the live site.
5. If the fetch failed, `publish` still commits whatever was written, then exits 1.

`scripts/library/update.mjs` calls:

- `fetchGoodreads()` in `goodreads.mjs`. It requests `https://www.goodreads.com/review/list_rss/143360526?shelf=currently-reading` `shelf=read`, and `shelf=to-read`. If the body is not RSS, it loads the public widget at `https://www.goodreads.com/review/custom_widget/143360526.<shelf>`. `reading.json` records `source: "widget"` while RSS is unavailable. An empty result on currently-reading and read throws, so a failed fetch does not wipe the file. A failed to-read shelf keeps the last `wantToRead`.
- `fetchLetterboxd()` in `letterboxd.mjs`. It follows `https://boxd.it/5EEPT` (redirects to `https://letterboxd.com/michaelb4/`) and reads `https://letterboxd.com/michaelb4/rss/`. `mergeFilms` adds the feed to the films already in `watching.json` by entry id, so entries that left the feed are kept and entries still in it are refreshed. `mergeFilms` also drops a hand-added `letterboxd-activity-` row when a feed entry has the same title and year. `sortFilms` orders by `filmDay` (`watchedDate`, or the UTC day of `loggedAt`), newest first, then by `loggedAt`. `loggedAt` is the RSS `pubDate`, or the activity time for hand-added rows. `fillPosters` then tries the public film page (`letterboxd.com/film/<slug>/`) for up to 10 rows with no poster and stops at the first failure.
- `fetchYouTubePlaylist()` in `youtube.mjs`, only when `playlistId` in `youtube.json` is non-empty. Feed URL: `https://www.youtube.com/feeds/videos.xml?playlist_id=PLD8-d1TMwYyA`. A blank id logs a skip and does not call YouTube. The script does not slice the feed. YouTube itself returns at most the latest 15 videos in that feed (see `docs/library-setup.md`).

`sanitize-url.mjs` strips `utm_*`, `ref`, `s`, `r`, and `token`, and strips `t` unless it looks like a timestamp (`90`, `90s`, `1m30s`). Goodreads review links go through it.

`safeUrl()` in `text.mjs` keeps a link only when it is http or https on an allowed host, and returns it as https. Anything else, including `javascript:` links, becomes null. Goodreads review links must be on `goodreads.com`, covers on `gr-assets.com`, `goodreads.com`, `media-amazon.com`, or `ssl-images-amazon.com`. Letterboxd links must be on `letterboxd.com` or `boxd.it`, posters on `ltrbxd.com`. A book without a safe review link is dropped. A film without a safe link is dropped, and an unsafe poster is left off.

## Tests

- `tests/theme-toggle.spec.js`: theme icon contrast on `/`, `/blog/`, `/projects/`, `/library/`, the theme following the device setting, a saved choice winning over it, the no-JavaScript fallback, and the empty blog state.
- `tests/projects.spec.js`: live links, Code links on public cards, no GitHub link on Lorémon or the wedding card, homepage preview.
- `tests/library.spec.js`: three tabs, Books selected by default, old `#reading` and `#watching` links, Goodreads rows, the collapsed Want to Read section, Letterboxd order and watched dates, the collapsed Also watched list built from the export, YouTube empty state and playlist link, arrow keys between tabs. Cover requests are answered with a 1x1 PNG so the tests never depend on Goodreads, Letterboxd, or YouTube.
- `tests/home-and-meta.spec.js`: the Lately strip and its tab links, preview image tags and PNG size on each page, the homepage JSON-LD, robots.txt, the sitemap, and lazy covers with the broken-cover fallback.
- `scripts/library/feeds.test.mjs`, `sanitize-url.test.mjs`, `safe-url.test.mjs`, `youtube.test.mjs`: parser and URL tests. `npm run test:unit`.

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main` and on `workflow_dispatch`.

It also runs when the Update library workflow starts it after a data commit (see Nightly action).

1. Checkout (`persist-credentials: false`), Node 22.23.4, `npm ci`.
2. `npm run build`.
3. Upload `dist` with `actions/upload-pages-artifact`.
4. Deploy with `actions/deploy-pages` in the `github-pages` environment.

The user site has no `base` path because the repo is `michaelbrady4.github.io`.
