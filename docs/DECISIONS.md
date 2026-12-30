# Decisions

Dated choices that are easy to undo if the reason is forgotten. Dates are the git dates of the commits that landed them, unless noted as a product choice with no code.

## 2026-12-30: Tests run before the site goes live

The deploy only built the site. The tests ran when an agent remembered to run them. One browser test had been failing since 2026-12-22, when a second book joined the currently-reading shelf, and nothing reported it.

- `.github/workflows/checks.yml` runs the unit and browser tests on every pull request.
- A push to `main` is published only after the same tests pass.
- The nightly library update does not wait for the browser tests.
- The failing test expected the Reading note to name every book being read. The note names one, as [PRD.md](PRD.md) says, so the test now checks the first.

## 2026-12-20: Small grid, shelf, and phone polish

A review pass over the Visible grid site landed several small fixes:

- **Short page grid alignment.** `.site-main` now sets `align-content: start` so multi-row short pages like `/404.html` do not stretch row 1 to fill the viewport height and push the body text down the screen.
- **Bookshelf overflow controls.** `.shelf-controls` reuses the film strip's 44px `←` / `→` button style beneath `.shelf`, hidden automatically while every spine fits and shown whenever the shelf overflows (phones today, and desktop as more books are read).
- **Watching link row separation.** A light `--line` rule and extra margin above `#watching .link-row` separates the selected film's `On Letterboxd ↗` link from the section's `All films` and `Letterboxd ↗` links.
- **Single-word page names on phones.** Following up on the 2026-12-15 decision, `.page-name:not(.is-wide)` now joins onto one line on phones too (`Library` instead of `Li-` / `brary`), while multi-word `.is-wide` names (`Page not found`) and desktop keep their line breaks.
- **Touch, contrast, and review parsing.** Film-strip touch swipes now require horizontal motion to exceed vertical motion so scrolling down the page does not accidentally advance a frame; `.nav-link` hover-marker moves check `pointerType === 'mouse'`; active Library tab counts stay at `opacity: 1` for 4.5:1+ contrast; and `cleanReview` separates multi-paragraph feed reviews with a period when a paragraph lacks trailing punctuation.

## 2026-12-18: Watching is a film strip

Michael wanted the homepage Watching section to be as specific to films as the Reading shelf is to books. From four interactive mockups (a screening room, a film strip, clapperboard slates, and a marquee letter board) he picked the film strip. The ticket stubs are gone.

The last 12 Letterboxd logs sit as frames on a strip of 35mm film, newest first. The date printed on the edge under each frame is the day he watched it, like the edge codes on real film. The frame at the left end sits in a blue gate, and its details show under the strip, with his review when he wrote one, so his own words are on the homepage. The strip moves one frame at a time, the way film runs through a projector, rather than scrolling freely. Posters come from Letterboxd. A plain title tile sits under each one, so a frame never shows a broken image. The strip has its own token, `--film`. In dark mode it is light, like a negative. Michael first disliked the white strip, so it became a dark charcoal (`#22252d`), and later the same night he asked to go back to the light one.

The mockups are on a private design canvas: https://claude.ai/artifact/GhK3vb5QYa8YHU5EP1ftiY

## 2026-12-17: Side projects stay off the site

Michael is holding off on showing side projects until he has a strong idea with real users. The Projects page, the Projects link in the header, the homepage Building section, `src/projects.ts`, `src/components/ProjectRow.astro`, the project row styles, and the Projects social preview are removed. The homepage now ends with Watching, then the footer.

The lede had said "Below is what I’m reading, watching and building." That sentence pointed at a section that is gone, so it now says "Below is what I’m reading and watching." The caption, the bio, the portrait, Reading, Watching, Blog, Library, and the theme are unchanged.

An old `/projects/` address is the 404 page. It is not in the sitemap, and there is no `/og/projects.png`. The approved prototype at `docs/design/prototype/index.html` still draws Building, because that file is the 2026-12-15 concept and is not kept in sync with the site.

## 2026-12-15: Whole section names and no stuck hover on phones

Michael looked at the homepage on a phone and asked for two fixes:

- **Reading, Watching, Building on one line on phones.** At 64px each word fits a phone's four columns (Watching, the widest, is 233px, and the columns are 267px wide on a 320px phone), so the break only split the word. On phones the homepage section names now sit whole on one line, without the hyphen. Desktop keeps the hyphenated break, and so do the page names on phones (Pro- / jects, Li- / brary), because the ask was about the homepage. They can follow with one CSS selector if Michael wants.
- **No hover look after a tap.** The Building rows looked wrong on Michael's phone: after a tap on the Live site link of What We Watchin? and a trip back to the page, the name stayed blue and 10px to the right and the link stayed underlined. Phones keep a tapped element in `:hover`, and Chrome on Android also leaves it focused, which `:focus-within` matched. Every hover state now sits inside `@media (hover: hover)`, and the project row steps for keyboard focus through `:has(:focus-visible)`. The same change keeps a tapped ticket stub, spine, or library row from staying blue or lifted. With a mouse nothing changed.

## 2026-12-15: Smaller name and portrait on the homepage

Michael found the name and the portrait on the homepage way too big, on desktop and on phones, after the rebuild went live. Four sizes were tried. The chosen one:

- **Name at the section-name size.** `clamp(64px, 7.8vw, 112px)` instead of `clamp(80px, 12vw, 176px)`, and 64px on phones instead of 22vw. The name and the section names below it now share one display size. A smaller name than the section names was tried and looked like a mistake next to "Read- / ing".
- **Portrait in 5 columns.** Columns 8 to 12 instead of 5 to 12, as tall as the name and caption beside it, so at 1440px wide it is 486 × 576 instead of 793 × 798 and the hero ends near the bottom of the first screen. On phones it takes 3 of the 4 columns at the photo's own 3:4 (232 × 309 at 375px instead of 313 × 413), and on small tablets 2 of the 4, so it stays smaller than the old full-width photo there too.
- **Name on two lines.** After seeing the smaller size, Michael asked for Michael and Brady on their own lines, the caption widened to match, and the column ruler to follow. The caption now runs the full four columns under the name instead of 230px, and the ruler under it spans the same columns and counts them ("4 col"), with the count worked out in the page script so it stays true if the columns change. On phones it marks the free column beside the photo ("1 col").
- **The ruler follows the portrait.** The portrait and the red ruler under it share one CSS rule for their columns, so they cannot drift apart. "1 col" now shows on phones as well, under the column the portrait leaves free. A test checks that the ruler lines up with the photo and reads its size.

## 2026-12-15: Choices made while rebuilding the site in the Visible grid

Michael asked to rebuild the site in the approved design (pull request #26). The prototype is one page, so the rebuild settled a few things it did not cover:

- **Theme button kept.** It sits after the Grid switch as a 44px square with a moon and a sun, and the new theme grows out of it as a square instead of the old circle, to match the square corners. The first version of `docs/DESIGN.md` left this open.
- **Intro only on arrival.** The homepage intro (grid, name, photo) plays when a visitor lands from outside the site or reloads, not when they click Home from another page, so moving around the site stays quick. Reduced motion skips it.
- **The homepage shows real data.** Reading puts every book on the read shelf on the spines. Michael asked for the most recently read on the left, so the current book leans at the left end and the rest follow by date read. Watching shows the last 12 Letterboxd logs. Building lists all six projects, so there is no "All projects" link. These replace the Lately strip and Selected projects.
- **Text on fills in dark.** White on the dark theme's blue is 2.8:1, under the 4.5:1 rule, so text on a blue or red fill turns dark at night (`--on-blue`, `--on-red`), and text on a sky spine goes the other way (`--on-sky`).
- **Private projects.** Rows drop the old lock and "Private" label. The Projects page says "Code is private" where the Code link would be, so a missing link does not look like a mistake. The homepage leaves it out to stay quiet.
- **Toned portrait.** The homepage portrait is now the toned grayscale version, per DESIGN.md. The color original is in git history.
- **Arrows in the font.** The standard latin subset of Schibsted Grotesk leaves out ↗, ←, and →, which then fell back to a system font. The self-hosted file is cut from the Google Fonts source with those arrows added.
- **Inner pages.** Projects, Library, Blog, and 404 use the section pattern, with the page name as the `h1` (Pro- / jects, Li- / brary). The library keeps its tabs, rows, data, and scripts, restyled.
- **Grid choice remembered.** Turning the grid off is saved and carries to every page, like the theme.
- **Email.** With the Copy email button gone, the email address is not on the site. `site.email` stays in `src/site.ts` in case it comes back.

## 2026-12-15: Visible grid design replaces paper and ink

Michael asked whether the site showed common "AI slop" design tells (from a video listing 20). It had four: a cream page, everything in bordered panels, many mono uppercase eyebrow labels, and sections fading in on scroll. He also called out Geist as a template font. He liked zarazhang.com for feeling personal, then shared three references: the "visible grids" editorial trend, a blue brand-guideline deck (electric blue, sky blue, black, a light geometric sans), and a dark agency hero with a glowing horizon. The glowing hero was skipped because its glow and stats row are tells from the same list.

From mockups and an interactive prototype he approved the Visible grid system: a 12-column grid drawn in blue hairlines, Newsreader light for the hyphenated name and section names, Schibsted Grotesk for the rest, a cool gray page, one blue plus a measurement red, square corners, Goodreads books as spines on a shelf, Letterboxd logs as ticket stubs, project rows with text links, and motion that belongs to each section. Along the way he rejected a clever tagline, a fragmentary caption, a huge film year, a cursor-following project preview card, a boxed Copy email button, and the section name "Made" (now "Building"). He chose to keep the column highlight in the hero only, and to hide the rulers and handles with the grid. `docs/DESIGN.md` is the spec, and `docs/design/prototype/index.html` is the approved concept. The site was rebuilt in the same pull request (#26). See the entry above for the choices the rebuild made.

These earlier design decisions are OBE and their entries were removed from this file:

- 2026-11-26 quieter redesign: Geist, soft radial gradients, a rise and hover lift.
- 2026-11-26 header orb, and the 2026-12-04 favicon and social card changes that replaced the orb with a rounded warm-ink MB tile.
- 2026-12-04 paper and ink: cream `#F7F6F3`, white panels, warm ink `#37352F`, blue `#0075DE`, mono labels, Source Serif 4 ledes. The Dawn palette tried before it (dawn blue, lavender, rose, peach) looked AI-made as gradients and was dropped.
- 2026-12-04 design system written down (the old `docs/DESIGN.md`).
- 2026-12-04 motions kept from the Dawn preview: first light, drawn underline, row tint fill, page rise, tab mark, moon and sun button.
- 2026-12-13 circle theme reveal from the theme button.

A few of those ideas came back in the new system in a new form: the drawn underline on text links, a small rise on page changes, a sliding block under the library tabs, and the moon and sun button. `docs/DESIGN.md` describes them now.

Still in force: the header is the name alone, the theme follows the device unless chosen, the theme button sits on the name's line on mobile, no time-of-day theme, and no em dashes.

## 2026-10-22: Static Astro site on GitHub Pages

The site is a static Astro project deployed by GitHub Actions to GitHub Pages (`582998f`, pull request #1). Hosting stays on the free `github.io` URL. There is no custom domain in `astro.config.mjs` or `src/site.ts`.

## 2026-10-22: Light and dark theme with a nav toggle

`196b4fd` added a theme control. The current implementation stores `light` or `dark` in `localStorage` under `theme`, sets `data-theme` before paint, and follows the system preference when nothing is stored. See `src/layouts/BaseLayout.astro` and `src/components/SiteHeader.astro`.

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

## 2026-12-04: Header is the name alone

Michael asked to remove the orb next to his name in the header. The header brand is now `site.name` in Geist 600, linking home. The orb-rise motion went with it. The orb stays as the favicon and on the social preview images, where it is the only mark. This reverses step 3 of the 2026-11-26 header sequence below. Still no monogram and no photo in the header.

## 2026-12-04: Project cards say "my Valentine" and name no couple

Michael asked for two copy changes in `src/projects.ts`. The Valentine 2026 description now reads "A page that asks my fiancée to be my Valentine." The wedding card is now titled "Wedding Website" with the description "Building a wedding website for my friends." It no longer shows the couple's names or the wedding date. The live link and the private variant are unchanged.

## 2026-12-04: Valentine project names no one

Michael asked to replace the first name in the Valentine 2026 description with "my fiancée". The description in `src/projects.ts` now reads "A page that asks my fiancée to be a Valentine."

## 2026-12-04: Theme follows the device again, not the clock

The Dawn attempt also made the theme follow the visitor's local hour, with a footer band whose color changed through the day. Michael asked to remove it. The theme is back to a saved choice or the device setting, and the footer is a plain line with the name and the year.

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

Satori was tried first. It pulled in `fflate` with a moderate advisory, so the cards are a hand-written SVG in `src/lib/og.ts` rendered by `@resvg/resvg-js`. resvg needs TTF, so Geist Regular and SemiBold TTF from the `geist` npm package (SIL OFL) are committed in `src/og/fonts/`. Installing `geist` itself was avoided because it lists Next.js as a peer dependency. The cards use the light palette. Since 2026-12-15 the Geist files are gone: the cards use static Newsreader and Schibsted Grotesk TTFs cut from the same variable fonts the site serves.

## 2026-11-27: Homepage Lately strip from library data

Michael asked for a small "now" signal on the homepage. It reads the committed library JSON instead of new data, so it follows the rule against invented rows and updates with the nightly job. On 2026-12-15 the strip was replaced by the Reading shelf and the Watching stubs, which read the same JSON the same way.

## 2026-11-27: Native view transitions, not the Astro router

Page crossfades use CSS `@view-transition` with no JavaScript. Astro's `ClientRouter` would swap the `<html>` element, which resets `data-theme` and re-runs inline scripts, so the theme and library tab code would need extra handling. Browsers without support navigate as before.

## 2026-11-27: Playwright preview server uses `--ignore-lock`

Astro 7 starts `astro preview` in the background when it detects a coding agent. Playwright then saw the process exit and stopped with "Process from config.webServer exited early". `--ignore-lock` is Astro's documented way to keep it in the foreground. Only `playwright.config.js` uses it. `npm run preview` is unchanged.

## 2026-11-26: Reading is the default library tab

After From X was removed, `/library/` opens on Reading (`data-tab="reading"` in `src/pages/library/index.astro`). Watching and YouTube stay one hash away (`#watching`, `#youtube`). Superseded on 2026-11-27: the tabs are now Books, Movies, and YouTube, and Books is the default.

## 2026-12-04: Bio ends with an invitation to chat

Michael asked to cut the line about liking how things work under the hood and the paragraph about why some software clicks, and to close the bio with a call to reach out if you are in the DC area and interested in AI, tech, startups, health, or fitness. The bio stays three paragraphs: role, education, invitation. This replaces the software focus from the 2026-11-27 "Shorter bio" entry.

## 2026-12-15: Library is Books and Movies only

Michael asked to delete the YouTube section and keep Books and Movies as the only shelves. The Website playlist never had a video, so the tab only ever showed an empty state. The tab, `src/data/library/youtube.json`, `scripts/library/youtube.mjs` and its test, the YouTube step in the nightly job, and the homepage Lately video card were removed. An old `#youtube` link now opens Books. To bring videos back, restore those files from git history (last present at `7458868`).
