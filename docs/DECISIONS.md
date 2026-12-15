# Decisions

Dated choices that are easy to undo if the reason is forgotten. Dates are the git dates of the commits that landed them, unless noted as a product choice with no code.

## 2026-10-22: Static Astro site on GitHub Pages

The site is a static Astro project deployed by GitHub Actions to GitHub Pages (`582998f`, pull request #1). Hosting stays on the free `github.io` URL. There is no custom domain in `astro.config.mjs` or `src/site.ts`.

## 2026-10-22: Light and dark theme with a nav toggle

`196b4fd` added a theme control. The current implementation stores `light` or `dark` in `localStorage` under `theme`, sets `data-theme` before paint, and follows the system preference when nothing is stored. See `src/layouts/BaseLayout.astro` and `src/components/SiteHeader.astro`.

## 2026-11-26: Quieter redesign, Geist, soft gradients, small motion

Pull request #4 (`1c1eb0b`) restyled the site. Geist is self-hosted. The page background uses two soft radial gradients. Motion is a short rise and a small hover lift, and it stops under `prefers-reduced-motion`. The aim recorded in that work is a quiet, sharp personal site: clean, minimal, and handmade, rather than a generic generated layout.

## 2026-12-04: Paper and ink, after trying Dawn

Michael asked for a full palette redo. The first attempt used his Dawn color study (dawn blue, dusty blue, lavender, soft rose, pale peach). Used as gradients it looked too AI-made. Used flat it was closer, but after seeing it on his own machine he did not like the palette. He then shared a brand-system reference with four colors: white, cream `#F7F6F3`, warm ink `#37352F`, and blue `#0075DE`, with white panels on a cream page, mono uppercase labels, a radius scale, and a serif for editorial text. The site now follows that system. It takes the palette, proportions, and type roles only: no other brand's logo, name, or wordmark, and the header is still the orb and Michael's name. The reference's sans is Inter. The site keeps Geist, which is close and already self-hosted. Its serif role uses Source Serif 4, which is free. `#0075DE` is just under 4.5:1 on cream and the hover gray, so link text uses `#0066C2`. The bright blue stays for underlines and the tab mark.

## 2026-12-04: Design system written down

Michael liked the paper-and-ink palette, the type, and the motion, and asked for docs that keep future changes in sync across the whole site. `docs/DESIGN.md` records the tokens with their light and dark values, the three type roles, layout and radius rules, the shared components, every motion with its easing and timing, accessibility rules, copy rules, a recipe for a new page, and a checklist for any visual change. AGENTS.md points to it. `src/styles/global.css` stays the source of truth, and DESIGN.md is fixed in the same pull request when they disagree.

## 2026-12-15: Taste Notes leads the projects, with a link to its X post

Michael asked for the projects to show his latest work, with Taste Notes first. Its repo is private, so the card is the private variant with no Code link. Cards can now carry an optional `post` URL in `src/projects.ts`, which renders a "Post on X" link next to Live site. Taste Notes uses it for Michael's announcement post. The description was written from the live site's own copy. Michael also asked to add Vinnie's Wheel (private, described in his words) after What We Watchin?, and not to add his other recent private repos.

## 2026-12-11: Nightly job tries film pages for missing posters

Michael asked why the newest films had no poster. The six films copied from the activity page had no poster URL, and Gladiator's diary entry had not reached a sync yet. `fillPosters` in `scripts/library/letterboxd.mjs` now reads the poster from the JSON-LD block of each `letterboxd.com/film/<slug>/` page, for up to 10 films a night that have none. Diary rows are skipped because the RSS brings their posters. Letterboxd has answered GitHub Actions with a Cloudflare 403 on profile pages before, and film pages could not be checked from this session, so the first failure stops the attempt for that night and logs it. Nothing else in the sync fails because of it.

## 2026-12-11: Recent films include rated films, and the Library subtitle is gone

Michael said the Movies tab only showed films with written reviews. The real split was diary versus no diary: on 10 Dec 2026 he rated The Hunger Games, Catching Fire, Mockingjay Part 1 and Part 2, and Kingsman: The Secret Service, then rated Gladiator II on 11 Dec, all without diary entries, so none were in the RSS. Gladiator was a diary entry logged at 02:36 UTC on 11 Dec, after that night's 00:12 UTC sync. Those seven were copied into `watching.json` from his public activity page, with the rating and the activity time as `loggedAt`. No poster URLs were copied, so those rows show the plain tile until a diary entry brings one. `sortFilms` now orders by day (watched date, or the UTC day of `loggedAt`), then by `loggedAt`, so the batch sits above Club Kid. The RSS parser keeps `pubDate` as `loggedAt` instead of dropping it. Fetching the activity page from the nightly job was not added: the 2026-12-04 entry below found Letterboxd profile pages return a Cloudflare 403 from GitHub Actions, and that could not be checked again from this session. Films logged in the diary still arrive on their own.

Michael did not want the subtitle "Books, films, and videos I want to remember." It was removed from the page and the social preview card instead of replaced. Alternatives offered: "What I'm reading and watching." and "Long reads, long films, and videos worth the time."

## 2026-12-04: Letterboxd export is a one-time backfill, the diary keeps the shelf current

Michael did not want to download CSVs to keep Movies up to date. The nightly job now keeps every diary entry it has seen (`mergeFilms` in `scripts/library/letterboxd.mjs`) instead of replacing the shelf with the latest feed, so diary films no longer fall off. His export of 4 Dec 2026 (`watched.csv`, `ratings.csv`, 122 films) was committed once to cover the films watched before the diary. The rest of the export, including the profile, comments, likes, and watchlist files, was not kept. New films need a diary entry to reach the site without another export. A diary entry deleted on Letterboxd stays until it is removed from `watching.json` by hand.

## 2026-12-04: Full film list comes from the Letterboxd export

Michael asked why the Movies tab did not show every film he had watched. The Letterboxd RSS feed only has diary entries: it returned 8 films, while his profile lists 122. The full list is on `letterboxd.com/michaelb4/films/`, and a scraper for it was built and tried first, but Letterboxd answered with a Cloudflare 403 from the sandbox after a few requests and from GitHub Actions on the first request. A scraper that fails every night is not worth keeping, so it was dropped before merge. The library reads Letterboxd's own data export instead, which Michael adds by hand to `src/data/library/letterboxd/`. It is free and complete, but it has no posters, so those films show as a compact list of title, year, and rating. The list is collapsed under the diary so the tab stays short.

## 2026-12-04: Want to Read shelf, collapsed

Michael asked to show his Goodreads Want to Read shelf under Read, collapsed because it will grow. The sync reads the `to-read` shelf through the same widget fallback as the other shelves. The section is a native `details` element, closed by default, with the count in the summary and a grid of covers inside. It does not count toward the Books tab number, which stays books read or in progress.

## 2026-12-04: Social preview images drop the orb

Michael asked to remove the orb from the preview images too. `src/lib/og.ts` now draws the favicon's MB tile next to the name and has no gradient. The tile is read from `public/favicon.svg` at build time, so the two cannot drift.

## 2026-12-04: Favicon is an MB tile

Michael asked to remove the orb from the favicon too. `public/favicon.svg` is now a 32x32 tile in warm ink `#37352F` with a 7px corner radius and "MB" in white. The letters are Geist SemiBold outlines converted to one SVG path, so the icon looks the same whether or not the visitor has Geist installed. One fixed tile works on light and dark browser chrome, so there is no dark variant. It is two small initials in the tab, not a large M monogram in the header, so the header rule still holds. The orb stayed on the social preview images until the next change.

## 2026-12-04: Header is the name alone

Michael asked to remove the orb next to his name in the header. The header brand is now `site.name` in Geist 600, linking home. The orb-rise motion went with it. The orb stays as the favicon and on the social preview images, where it is the only mark. This reverses step 3 of the 2026-11-26 header sequence below. Still no monogram and no photo in the header.

## 2026-12-04: Project cards say "my Valentine" and name no couple

Michael asked for two copy changes in `src/projects.ts`. The Valentine 2026 description now reads "A page that asks my fiancée to be my Valentine." The wedding card is now titled "Wedding Website" with the description "Building a wedding website for my friends." It no longer shows the couple's names or the wedding date. The live link and the private variant are unchanged.

## 2026-12-04: Valentine project names no one

Michael asked to replace the first name in the Valentine 2026 description with "my fiancée". The description in `src/projects.ts` now reads "A page that asks my fiancée to be a Valentine."

## 2026-12-04: Theme follows the device again, not the clock

The Dawn attempt also made the theme follow the visitor's local hour, with a footer band whose color changed through the day. Michael asked to remove it. The theme is back to a saved choice or the device setting, and the footer is a plain line with the name and the year.

## 2026-12-04: Motions kept from the Dawn preview

Michael approved the motions from a preview canvas and kept them when the palette changed: first light reveal, rising theme switch, orb rise, drawn underline, row tint fill, page content rise, library tab mark and panel rise, and the moonset and sunrise theme button. The ninth, a footer band that eased between colors through the day, went away with the time-of-day theme. The theme switch uses a same-document view transition. The page change gives the main content its own view transition name, so it can move while the header and footer stay still. Everything stops under `prefers-reduced-motion`.

## 2026-11-26: Header is the gradient orb and the name

The merged commit message for #4 records this sequence, all inside that one pull request:

1. A header monogram was replaced by a circular crop of the portrait.
2. The portrait was removed so the header was the name alone.
3. A small gradient orb was placed beside the name.

The orb is `public/favicon.svg` (sand into blue-gray at the time, recolored to white, cream, blue, and ink on 2026-12-04). `src/components/SiteHeader.astro` shows that image and `site.name`. It does not show a large M, and it does not show a photo. The portrait stays on the homepage only (`src/pages/index.astro`, `src/assets/michael.jpg`). The mark is meant to be distinct from jackraines.blog, which had been a reference point for a monogram-style header.

## 2026-11-26: Project cards, with a private variant

`src/projects.ts` is the only project list. `src/components/ProjectCard.astro` always links to the live site. Public projects also link to GitHub. Private projects (`Lorémon`, `Wedding Website`) use `visibility: 'private'`, the class `is-private`, a lock icon, and the word Private. The template has no Code link in that branch, so those cards do not point at a GitHub repo. The same cards appear under Selected projects on the homepage.

## 2026-11-26: Library is tabs, not a single dated list

Pull request #5 added `/library/`. jackraines.blog/library was the reference: a long list of saved links. This page uses three tabs (Reading, Watching, YouTube) and the site's existing cards, covers, and ratings, so it is not a copy of that list.

## 2026-11-26: Goodreads uses the public widget when RSS 404s

`scripts/library/goodreads.mjs` requests the shelf RSS for user `143360526` first. On 26 Nov 2026 those URLs returned Goodreads' not-found page. Goodreads had retired RSS in October 2026 (linked from `docs/library-setup.md`). The script then reads the public bookshelf widget for `currently-reading` and `read`. `src/data/library/reading.json` has `"source": "widget"`. If Goodreads returns RSS again, the same script will use it.

## 2026-11-26: X bookmarks shelf removed because the API is paid

Pull request #5 shipped a From X tab, OAuth refresh, `scripts/library/authorize.mjs`, `scripts/library/x-bookmarks.mjs`, `scripts/library/github.mjs`, and `src/data/library/bookmarks.json` plus `bookmark-folders.json`. The X API charges per read. Michael decided not to use it. Pull request #6 deleted those files, the tab, the secrets step in `.github/workflows/library.yml`, and the X sections of `docs/library-setup.md`.

The homepage still has a profile icon to `https://x.com/brady__michael` (`src/site.ts`, `src/components/SocialLinks.astro`). That is a link, not an API.

## 2026-11-26: Raindrop.io declined

Michael considered Raindrop.io as a place to keep saved links and declined it. The repo has no Raindrop client, token, config, or data file.

## 2026-11-26: Watching sorts by watched date

Letterboxd's RSS order is publish order, which put Primetime (watched 2026-10-22) above You Can See Everything (watched 2026-11-22). Pull request #6 sorts in `sortFilms` (`scripts/library/letterboxd.mjs`) by `letterboxd:watchedDate`, newest first. If that date is missing, the sort uses `pubDate`. The watched date is shown on the row in `src/pages/library/index.astro`. `src/data/library/watching.json` was regenerated in that order.

## 2026-11-27: Library tabs are Books, Movies, and YouTube

Michael renamed the tabs so all three name what is on the shelf, instead of two activities and a platform. He chose Movies over Films for the tab, and asked to keep "films" inside the tab ("Recent films") and in the page subtitle, matching Letterboxd. The YouTube tab stays visible while the playlist is empty. Tab ids and hashes became `books` and `movies`. `#reading` and `#watching` are aliases, so older links and the earlier homepage Lately links still land on the right tab. This replaces the 2026-11-26 entry below that made Reading the default: the default is now Books. The YouTube tab was removed on 2026-12-15, see below.

## 2026-11-27: Shorter bio, less about AI assistants

Michael asked for a bio that sounds less generated and is shorter. It went from four paragraphs to three, kept only facts already in the old bio, and dropped list-of-three phrasing. He asked to move the focus off AI assistants and onto why some software connects with people and feels better to use.

## 2026-11-27: Nightly library job starts the deploy, in two jobs

GitHub does not start other workflows from a push made with `GITHUB_TOKEN`. The library job pushed new data to `main`, but `deploy.yml` never ran, so the live site would have stayed on old data. The job now runs `gh workflow run deploy.yml` after a commit (`actions: write`). It was also split: `fetch` installs npm packages with a read-only token, and `publish` commits with write access and installs nothing, so a bad dependency cannot push to `main`.

## 2026-11-27: Feed links are limited to known hosts

`safeUrl` in `scripts/library/text.mjs` keeps only http and https links on the Goodreads, Letterboxd, and their image hosts, so a feed cannot put a `javascript:` link or an off-site image on the page. Astro escapes attributes but does not block those schemes.

## 2026-11-27: Social preview images are SVG rendered by resvg

Satori was tried first. It pulled in `fflate` with a moderate advisory, so the cards are a hand-written SVG in `src/lib/og.ts` rendered by `@resvg/resvg-js`. resvg needs TTF, so Geist Regular and SemiBold TTF from the `geist` npm package (SIL OFL) are committed in `src/og/fonts/`. Installing `geist` itself was avoided because it lists Next.js as a peer dependency. The cards use the light palette.

## 2026-11-27: Homepage Lately strip from library data

Michael asked for a small "now" signal on the homepage. It reads the committed library JSON instead of new data, so it follows the rule against invented rows and updates with the nightly job.

## 2026-11-27: Native view transitions, not the Astro router

Page crossfades use CSS `@view-transition` with no JavaScript. Astro's `ClientRouter` would swap the `<html>` element, which resets `data-theme` and re-runs inline scripts, so the theme and library tab code would need extra handling. Browsers without support navigate as before.

## 2026-11-27: Playwright preview server uses `--ignore-lock`

Astro 7 starts `astro preview` in the background when it detects a coding agent. Playwright then saw the process exit and stopped with "Process from config.webServer exited early". `--ignore-lock` is Astro's documented way to keep it in the foreground. Only `playwright.config.js` uses it. `npm run preview` is unchanged.

## 2026-11-26: Reading is the default library tab

After From X was removed, `/library/` opens on Reading (`data-tab="reading"` in `src/pages/library/index.astro`). Watching and YouTube stay one hash away (`#watching`, `#youtube`). Superseded on 2026-11-27: the tabs are now Books, Movies, and YouTube, and Books is the default.

## 2026-12-04: Bio ends with an invitation to chat

Michael asked to cut the line about liking how things work under the hood and the paragraph about why some software clicks, and to close the bio with a call to reach out if you are in the DC area and interested in AI, tech, startups, health, or fitness. The bio stays three paragraphs: role, education, invitation. This replaces the software focus from the 2026-11-27 "Shorter bio" entry.

## 2026-12-13: Theme switch grows from the button, and the button joins the name on mobile

Michael asked for the theme animation to match a post on X (a theme switch demo). The post could not be loaded from the build environment, so the switch was changed to the common form of that effect: the new theme grows as a circle from the center of the theme button until it covers the viewport (`theme-reveal`, 720ms, `--ease-wipe`). It replaces the sunrise wipe. Reduced motion still switches instantly. Michael also asked for the button to sit higher on mobile, in line with the name, so at 760px and below `.nav-end` uses `display: contents`, the button takes the top row beside the name, and the links fill the row below.

## 2026-12-15: Library is Books and Movies only

Michael asked to delete the YouTube section and keep Books and Movies as the only shelves. The Website playlist never had a video, so the tab only ever showed an empty state. The tab, `src/data/library/youtube.json`, `scripts/library/youtube.mjs` and its test, the YouTube step in the nightly job, and the homepage Lately video card were removed. An old `#youtube` link now opens Books. To bring videos back, restore those files from git history (last present at `7458868`).
