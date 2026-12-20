# Design system: Visible grid

How the site looks, reads, and moves. Read this before adding or changing anything a visitor can see: a page, a component, a style, an animation, an image, or UI copy. The goal is one site that feels designed by one person, on one grid. A new screen should look like it was always there.

Michael approved this direction on 2026-12-15, and the site is built in it. It replaced the old "paper and ink" system (cream page, white panels, Geist, mono labels), which is OBE and has been removed. See [DECISIONS.md](DECISIONS.md).

## Status and source of truth

- **The live site is the reference.** `src/styles/global.css` holds the exact values: tokens, sizes, spacing, and timings. The components in `src/components/` and the pages in `src/pages/` hold the patterns. This file says what the system is and why. When this file and the code disagree, fix whichever is wrong in the same pull request.
- **[`docs/design/prototype/index.html`](design/prototype/index.html) is the approved concept.** It is the single-file homepage Michael signed off on, kept so the intent stays easy to see. It is not kept in sync with the site, and it loads its fonts from Google Fonts. Do not copy code from it without checking the live CSS first.

## Principles

1. **Leave the grid in.** The 12-column layout grid is part of the design, drawn on screen in blue hairlines. Content snaps to it. Nothing floats off it.
2. **Editorial, not app-like.** Big light serif for section names, a plain grotesk for everything else, generous space, hairline rules. No cards for the sake of cards, no panels around every section.
3. **Blue is the one color.** Blue draws the grid and marks what you can act on. A designer's red is kept for measurement marks. Nothing else gets color except the shelf, which is colored by data.
4. **The content is the picture.** The portrait, the bookshelf, and the film strip are the visuals. No stock art, no decorative illustration, no gradients or glows.
5. **Each section moves in its own way.** Motion explains the thing it belongs to (a spine pulls off a shelf, the film strip runs through the gate). There is no site-wide fade-in on scroll.
6. **Reuse before you add.** Use an existing token, component, and motion first. A new one needs a reason the old ones cannot cover.

## Color

Use the CSS custom properties. Never write a hex value in a component or page. Every token has a light and a dark value, written with `light-dark()` so one declaration covers both themes.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f0f0ee` | `#0d0f14` | Page background. A cool light gray, not cream. |
| `--ink` | `#111111` | `#ecebe8` | Text, display type, rules, the shelf board |
| `--soft` | `#4a4a48` | `#a6a6a2` | Secondary text: captions, descriptions, notes, meta |
| `--blue` | `#0067e7` | `#4f9bff` | Links, the nav marker, the selected tab, rating bars, focus ring, one shelf color |
| `--sky` | `#6eb7fb` | `#2c5d9e` | Support blue. Only as a fill (spines), never for text on `--bg` |
| `--red` | `#c9301a` | `#ff6a52` | Measurement rulers and labels only. Also the shelf color for a 1-star book |
| `--line` | blue at 42% | blue at 32% | Grid column edges, the header and footer rules, thin outlines on controls |
| `--fill` | blue at 4.5% | blue at 5% | Grid column fill |
| `--hot` | blue at 11% | blue at 12% | The column under the mouse in the hero |
| `--rule` | `#111111` | `#3a3c42` | Hairline rules between rows |
| `--card` | `#ffffff` | `#161920` | The book card, handle squares, a film frame's title tile |
| `--track` | `#e3ecf8` | `#1f2b3d` | The empty part of the film rating bar |
| `--film` | `#111111` | `#ecebe8` | The film strip. Light at night, like a negative: Michael tried a dark charcoal strip and went back to this |
| `--on-film` | `#f0f0ee` | `#0d0f14` | The edge code on the film strip |
| `--on-blue` | `#ffffff` | `#0d0f14` | Text on a `--blue` fill: the nav marker, the selected tab, a title tile on blue |
| `--on-red` | `#ffffff` | `#0d0f14` | Text on a `--red` spine |
| `--on-sky` | `#06142e` | `#ffffff` | Text on a `--sky` spine |

Rules:

- **One blue does the talking.** `--blue` is for things you can act on (links, nav, controls) and for the grid. Do not use it for body text, headings, or decoration.
- **Red means "measured".** `--red` is reserved for rulers, dimension labels, and the 1-star spine. Do not use it for errors, emphasis, or buttons.
- **Contrast is at least 4.5:1** for text in both themes. Checked pairs (light, then dark): `--blue` on `--bg` is 4.5:1 and 6.8:1. `--blue` on `--card` is 5.1:1 and 6.3:1. `--red` on `--bg` is 4.7:1 and 6.8:1. `--soft` on `--bg` is 7.8:1 in both. Check any new pairing before you use it.
- **Text on a fill uses its `--on-` token.** White on the light blue is 5.1:1, but white on the dark theme's blue is only 2.8:1, so `--on-blue` and `--on-red` turn dark at night (6.8:1). `--on-sky` is dark in light (8.6:1) and white in dark (6.6:1).
- **No new colors.** No greens, purples, or brand colors. No gradients, glows, or shadows. The only blurs sit behind the sticky header and behind the open book card, so the page under them stays quiet.
- **Photos are toned.** The portrait (`src/assets/michael.jpg`) is grayscale with a warm archival tone: black `#1b1a18`, mid `#8a857b`, white `#ece9e2`. The full-color original is only in git history. A new photo gets the same treatment.

## Theme

- Light and dark both exist and use the same tokens through `light-dark()`. The page follows the device setting until the visitor picks one.
- The theme button sits in the header after the Grid switch: a 44px square with a moon in light and a sun in dark. It sets `data-theme="light"` or `data-theme="dark"` on `<html>` and saves the choice in `localStorage` (`theme`). With nothing saved, the page keeps following the device.
- Switching grows the new theme out of the button as a square (a view transition that opens a `clip-path: inset()`), to match the square corners everywhere else. Without view transitions it simply switches.
- The `theme-color` meta follows the page: `#f0f0ee` in light and `#0d0f14` in dark.
- Dark is the same design at night: same grid, same layout, lighter blue. Never a different look.

## Type

Two families. Both are free under the SIL Open Font License and self-hosted in `public/fonts/` as latin-subset woff2, with their licenses next to them. Never add a paid font or load fonts from another host.

| Role | Family | Where |
| --- | --- | --- |
| Display serif | Newsreader, light (300) | The name, section and page names, "Say hi.", the blog post title |
| Serif text | Newsreader, regular (400) and italic | Film and book titles, library titles, blog post text, a title inside a note |
| Sans | Schibsted Grotesk (400, 500, 600) | Everything else: nav, body, captions, links, meta |

- Newsreader comes from `@fontsource-variable/newsreader` with its optical size axis, so large display type picks up the tighter display cut by itself.
- Schibsted Grotesk is subset from the Google Fonts source with the arrows (U+2190 to U+2199) added, so ↗, ←, and → draw in the font instead of a fallback.
- The social cards use static TTF cuts of the same two fonts in `src/og/fonts/`.
- Code blocks use the system monospace stack. There is no web mono font.

Do not use Geist, Inter, Instrument Serif, Fraunces, Space Grotesk, Satoshi, or Bricolage Grotesque. They read as AI or template defaults.

Scale and settings:

- **Name (the homepage `h1`):** Newsreader 300, the same size as section and page names, `clamp(64px, 7.8vw, 112px)` (64px on phones), line-height 0.86, letter-spacing -0.05em. Two lines, one word each: Michael / Brady. Michael asked for this. Section and page names keep their hyphenated break on desktop. Each line rises through its own clip in the intro, and the line height is shorter than the letters, so the clip reaches 0.2em above the line (with a matching negative top margin). Without that room the tops of M, h, l, B, and d are cut off flat. It was 176px on four hyphenated lines until Michael found it too big, so do not grow it past the section names again.
- **Section and page names:** Newsreader 300, `clamp(64px, 7.8vw, 112px)`, line-height 0.88, letter-spacing -0.05em. Hyphenated when they are two syllables or more: Read- / ing, Watch- / ing, Li- / brary. On phones (800px and narrower) single-word section and page names drop the hyphen and sit whole on one line: Reading, Watching, Library. At 64px the widest, Watching, still fits a 320px phone. Multi-word `.is-wide` page names (Page not found) keep their break. A section name is an `h2`. A page name is that page's `h1`.
- **Lede:** Schibsted Grotesk 400, `clamp(22px, 2.3vw, 30px)`, line-height 1.35. One or two plain sentences.
- **Body:** Schibsted Grotesk 400, 17px, line-height 1.55.
- **Titles in objects:** Newsreader 400, letter-spacing -0.02em to -0.03em. 40px under the film strip (30px for a long title, 34px on phones), 44px on the book card, 26px in a library row, 16px on a spine.
- **Blog post:** title in Newsreader 300 at `clamp(48px, 5.6vw, 88px)`, text in Newsreader 400 at 20px with line-height 1.6.
- **Small text:** 13 to 15px Schibsted Grotesk for captions, meta, and links. Nothing smaller than 13px, except the column numbers (11px) and the "now" mark on a spine (10px).
- **No eyebrows.** No small uppercase or monospace labels over sections. The section name is the label.
- Bigger means tighter: the larger the text, the more negative the letter-spacing. Column numbers, the ruler, and tab counts use `tabular-nums`. Dates do not, because tabular figures leave a gap before the comma.

## Grid and layout

- **12 columns** with a gutter of `clamp(12px, 1.7vw, 24px)` and side padding of `clamp(16px, 8.3vw, 120px)` (`--gap` and `--pad`). On screens 800px wide and below: **4 columns**, through `--cols`.
- **The grid is drawn** as a fixed layer behind the content (`.grid-bg` in `BaseLayout.astro`): each column has 1px `--line` edges and a `--fill` tint. It sits under everything and takes no pointer events.
- **Content uses the same grid.** `main` is a `.grid` with the same columns, gap, and padding, and each `.section` is its own 12-column grid, so text and images line up with the drawn columns.
- **Section pattern (homepage):** the section name sits in columns 1 to 4 and the content in columns 5 to 12, starting lower than the name. On phones both take the full width, stacked.
- **Page pattern (Library, Blog, 404):** the page name sits in columns 1 to 4 and the page body in columns 5 to 12. A long page name can take all 12 columns with `.is-wide`, and the body then starts right under it. A blog post puts the back link and date in columns 1 to 4 and the post in 5 to 12.
- **Hero pattern:** lede in columns 1 to 7. Name and caption in columns 1 to 4, the name at the top and the caption at the bottom, running the full four columns, about as wide as "Michael". The portrait sits in columns 8 to 12, with blue square handles on its corners. Red rulers sit under both: one spans the name's columns and counts them ("4 col"), the other spans the portrait and shows its live size. The portrait is as tall as the name and caption beside it, and at least `clamp(320px, 40vw, 600px)`. On phones it takes columns 2 to 4 of 4 at the photo's own 3:4, and on small tablets (481 to 800px) columns 3 to 4. On phones the caption is full width above the portrait, so the column ruler marks the free column beside the portrait ("1 col"). The name and its ruler share one CSS rule for their columns, and so do the portrait and its ruler, so each ruler always measures what is above it.
- **Rules, not boxes.** Lists are rows split by 1.5px `--rule` hairlines. The only bordered or filled objects are things that are real objects: the film strip, book spines, and the book card. Library covers are plain images with square corners.
- **Square corners** everywhere. No border radius.
- **Space:** sections are about 150px apart on desktop and 80px on phones. Use the grid gap for spacing inside a section.
- **Header:** 72px tall and sticky on desktop. On phones it is two rows (name and controls, then the page links) and scrolls away with the page.
- **Touch targets** are at least 44px for links, buttons, and controls.

## Components

| Pattern | Where | Notes |
| --- | --- | --- |
| Drawn grid | `.grid-bg` in `BaseLayout.astro` | Fixed, behind content. Each column holds its number (01 to 12) for the hero's column highlight. |
| Header | `SiteHeader.astro` | Name on the left, page links in the middle, the Grid switch and theme button on the right. The page color at 88% with a light blur, and a hairline `--line` rule under it. The name alone is the brand: no logo, orb, monogram, or photo. |
| Nav marker | `.nav-marker` | A solid `--blue` block behind the current page's link, whose text turns `--on-blue`. It slides to a hovered or focused link and back. |
| Grid switch | `.grid-toggle` | Text "Grid" and a small square switch. Hides the drawn grid, the rulers, and the handles together. The `g` key does the same. The choice is saved (`localStorage` `grid`) and carries to every page. |
| Theme button | `.theme-toggle` | See Theme above. |
| Section name | `SectionName.astro` | Draws a hyphenated section name (`h2`), or a page name with `as="h1"`, one line per piece. A trailing hyphen is its own `.hyphen` span, so a phone can join a section name into one word without it. Screen readers hear the plain name. |
| Hero | `.lede`, `.side`, `.name`, `.cap`, `.photo`, `.handle`, `.ruler` in `src/pages/index.astro` | See the hero pattern above. The ruler under the photo shows its real size in pixels, and the ruler under the name shows how many columns it spans. |
| Note | `.note` | One line of `--soft` text at the top of a section or page, saying what it shows. A title inside it is set in Newsreader italic. |
| Link row | `.link-row` | The links under a section, such as "All books" and "Goodreads ↗". |
| Bookshelf | `.shelf`, `.spine`, `.shelf-controls` | Real Goodreads books as spines on a 12px `--ink` board, most recently read on the left. The book being read leans at the left end and says "now". Height comes from title length, width from a long title. Colors rotate through `--blue`, `--card`, `--ink`, `--sky`, counted from the oldest book so they stay put as books arrive. A 1-star book is `--red`. When the shelf overflows its column, square `←` / `→` scroll controls (matching `.strip-controls`) appear beneath it. |
| Book card | `dialog.book-detail`, `.book-card` | Opens from a spine, in the spine's own color, with title, author, Michael's rating, and his review when there is one. Each book's content comes from its own `<template>`. "Put it back" closes it, and so do Escape and a click outside. "On Goodreads ↗" links to the book. |
| Film strip | `.strip`, `.frame`, `.strip-gate`, `.film-detail`, `FilmDetail.astro` | Michael picked it on 2026-12-18 to make Watching as film-specific as the shelf is for books. The last 12 Letterboxd logs as frames on a strip of 35mm film (`--film`, with `--bg` sprocket holes), newest first. Each frame is the Letterboxd poster over a plain title tile in a shelf color (`--sky`, `--card`, `--blue`), which shows when there is no poster or it fails. The edge code under a frame is its watch date and frame number. The frame at the left end sits in a 2.5px `--blue` gate, and its details show below a hairline: title, year and watch date, a rating bar and stars, Michael's review in Newsreader italic (or a plain line saying there is none), and On Letterboxd ↗. A pick, the arrow buttons, the arrow keys, or a swipe moves the strip. Without JavaScript the strip scrolls sideways and the newest film's details show. On phones the frames are 112px. |
| Text link | `.text-link`, `ExternalLink.astro` | `--blue` text, no underline at rest. A 1.5px underline draws in from the left on hover and focus, and leaves to the right. `ExternalLink` opens a new tab, ends in ↗, and tells screen readers it opens a new tab. Every standalone link on the site uses this one style. |
| Stars | `StarRating.astro` | Square stars in `currentColor`, so they take the color of the text around them. |
| Library tabs | `.library-tabs`, `.library-tab` | Books and Movies. A `--blue` block slides under the selected tab, whose text turns `--on-blue`. |
| Library rows | `.library-row`, `.library-more` | Cover and text, split by hairlines. "Want to read" and "Also watched" open below with a plus that turns into a cross. |
| Post list | `.post-row` | Date, title, and description on the Blog page, split by hairlines. |
| Prose | `.prose` | Blog post text in Newsreader 20px. Links are `--blue` with a `--line` underline. |
| Footer | `SiteFooter.astro` | "Say hi." in Newsreader on the left, X ↗ and LinkedIn ↗ on the right, on a `--line` rule. |

If you need something new, build it from these parts: the grid, a section name, hairline rows, the text link, and the tokens.

## Motion

Every motion is off under `prefers-reduced-motion: reduce`, and the page is complete and usable without it.

Easing:

- `--ease` (`cubic-bezier(.2, .8, .2, 1)`): things that settle, such as rises, underlines, and fills.
- `--spring` (`cubic-bezier(.34, 1.56, .64, 1)`): small physical things that overshoot a little, such as spines, handles, the nav marker, and the switch knob.
- `--wipe` (`cubic-bezier(.65, 0, .35, 1)`): wipes, such as the photo reveal, the book morph, and the theme switch.
- Plain `ease` at 200 to 350ms: color changes.

Durations: 200 to 350ms for color, 400 to 550ms for hovers, underlines, and markers, 700ms to 1.2s for wipes and the one-time intro. The whole intro is done in about 2.5 seconds. Nothing loops.

| Motion | Where | How it works |
| --- | --- | --- |
| Homepage intro | Landing on the homepage | Plays when a visitor arrives from outside the site or reloads, not when they click Home from another page (known from the referrer, or from a note in `sessionStorage` when no referrer is sent). Waits for the fonts and the photo (at most 1.5s), then runs the next three motions once. |
| Grid draws in | Intro | Columns scale down from the top, staggered 45ms apart. |
| Name rises | Intro | Each line of the name slides up out of a clip, 90ms apart. The lede and caption fade up 8px with it. |
| Photo wipes open | Intro | `clip-path` opens from top to bottom over 1.2s. Then the four handles pop in on a spring and the rulers draw from the left. |
| Live measurement | Always | The ruler under the photo shows the image's real width and height, and the ruler under the name counts the grid columns it spans, both updated with a `ResizeObserver`. |
| Column highlight | Hero only | The column under the mouse tints `--hot` and shows its number. Off below the hero, off when the grid is hidden, and off on touch. |
| Grid switch | Header | Columns fold out from the center (staggered by distance from the middle). Rulers retract and handles shrink with them. |
| Nav marker | Header | The blue block slides on a spring to the hovered or focused link, then back to the current page. |
| Theme switch | Header | The new theme grows out of the button as a square over 0.7s. |
| Page change | Every page | The header and the grid stay still while the old page fades out (160ms) and the new one fades up 12px (420ms), with cross-document view transitions. Browsers without them just load the page. |
| Spine pull | Bookshelf | A spine lifts 14px on a spring on hover or focus. The leaning "now" spine straightens. |
| Book morph | Bookshelf | Clicking a spine morphs it into the book card with a view transition (`view-transition-name: book`, 0.55s), and back on close. Without view transitions the card simply appears. |
| Strip advance | Film strip | The track slides one frame per step on `--wipe` (0.55s), so the picked film lands in the gate. |
| Rating fill | Film strip | The rating bar under the strip fills from the left each time a film comes into the gate. |
| Frame lift | Film strip | A frame's poster lifts 4px on a spring on hover. Never after a tap. |
| Tab slide | Library | The blue block slides between Books and Movies. |
| Underline draw | Every text link | See Text link above. |

Rules:

- **No site-wide reveal on scroll.** Sections do not fade or slide up as you scroll. That is a common template tell.
- **No cursor followers, parallax, scroll-jacking, glows, autoplay, or confetti.** A cursor-following preview card was tried in the prototype and removed.
- Animate only `transform`, `opacity`, `clip-path`, and colors.
- Hover states sit inside `@media (hover: hover)`, so they run with a mouse or trackpad only. A phone keeps a tapped element in its hover state, so a tap must not leave a frame lifted or a link underlined. Each hover state has a matching `:focus-visible` state for the keyboard. For a parent use `:has(:focus-visible)`, not `:focus-within`, which also matches the focus a tap leaves behind.
- One motion per section is enough. Do not stack several effects on the same element.
- A same-page view transition adds a class to `<html>` (`theme-reveal`, `book-morph`) that turns off the page-change names on the header, grid, and main, so only the thing that changed moves. A new one should do the same.

## Accessibility

- Focus is always visible: a 2px `--blue` outline with a 3px offset.
- One `h1` per page. The name and the hyphenated section and page names keep the plain name in a visually hidden span and hide the drawn lines from screen readers, so they hear "Michael Brady" and "Reading", not the pieces.
- The nav marks the current page with `aria-current="page"`.
- The Grid switch is a toggle button with `aria-pressed` and `aria-keyshortcuts="g"`. The `g` key does nothing while typing in a field or with a modifier key held.
- Spines are real `button`s with an `aria-label` of title and author, plus "reading now" for the current book. The book card is a native `<dialog>` opened with `showModal()` and labelled by its title. Focus goes to "Put it back" and returns to the spine on close.
- The film strip is a focusable region and moves one frame with the arrow keys. Frames are real `button`s with `aria-pressed` and a label of title, year, and watch date. The arrow buttons have `aria-label`s and turn off at either end, and the details below the strip are a polite live region.
- Links that open a new tab say so to screen readers.
- The drawn grid, handles, and rulers are `aria-hidden`.
- Content is server-rendered and readable with JavaScript off. Then the intro is skipped and everything shows at rest, the Grid switch and theme button are hidden, the page follows the device theme, and the current page's link is plain blue text.

## Copy

- **No em dashes** anywhere: copy, UI text, alt text, docs, or commit messages.
- Plain, short, first person, in full sentences. No clipped fragments ("Before product, data science...") and no clever taglines. Michael rejected "I read long books, log every film, and leave the grid in."
- Hero lede: "Product manager at C3 AI, working on agentic AI. Below is what I'm reading and watching."
- Caption: "I live in the DC area. I started out in data science and software engineering before moving into product. If you're into AI, startups, health or fitness, I'd love to talk."
- Both live in `src/site.ts`. The bio there is the default page description and feeds the structured data. It is not shown on the page.
- Homepage section names are verbs in -ing: Reading, Watching. A new homepage section should follow the same pattern if it can. Page names match the nav: Library, Blog. Side projects are not a section or a page until Michael asks for them.
- The email address is not shown on the site. Michael removed the Copy email button in this redesign.
- Sentence case for links and buttons. Never invent library rows, ratings, or reviews.

## Brand mark

- The header brand is the name alone, in Schibsted Grotesk 600.
- The favicon (`public/favicon.svg`) is "MB" in white on the light `--blue` with square corners, drawn as paths from Schibsted Grotesk SemiBold so it needs no font.
- No other brand's logo, name, or wordmark anywhere.

## Social cards

`src/lib/og.ts` draws a 1200 × 630 PNG for each page at build time, in the same system: the light `--bg` gray, the 12 drawn columns, a header band with the MB tile and the name, the page title in Newsreader light, a subtitle in Schibsted Grotesk, and a red ruler labeled "1200 × 630". A new page gets a card by adding it to `staticCards` in that file. Blog posts get one on their own.

## Retired

The old paper-and-ink system was removed in the rebuild: the cream page, white panels, Geist, Geist Mono and Source Serif 4, mono uppercase labels, the radius scale, the first-light and scroll reveals, the circle theme reveal, the rounded warm-ink MB tile, the ink-framed social cards, and the color portrait. Do not bring any of it back.

## Checklist for any visual change

- [ ] Sits on the 12-column grid (4 on phones). Nothing off-grid.
- [ ] Uses tokens only. No new hex values, fonts, radii, shadows, or gradients.
- [ ] Blue only on actions, the grid, and rating bars. Red only on measurements.
- [ ] Reads well in light and dark. Text contrast at least 4.5:1, and text on a fill uses its `--on-` token.
- [ ] Reuses a component above. Links use the one text-link style.
- [ ] No eyebrow labels, no cards around sections, no fade-in on scroll.
- [ ] Any new motion belongs to its section, uses `--ease`, `--spring`, or `--wipe`, has a focus state, keeps its hover inside `@media (hover: hover)`, and is off under reduced motion.
- [ ] Works at 375px and at full width, with 44px touch targets.
- [ ] No em dashes, no invented data.
- [ ] `npm run build` and `npm test` pass. Screenshots in light and dark, desktop and mobile.
- [ ] If a design rule changed, this file, AGENTS.md, and DECISIONS.md are updated in the same pull request.
