# Design system: Visible grid

How the site looks, reads, and moves. Read this before adding or changing anything a visitor can see: a page, a component, a style, an animation, an image, or UI copy. The goal is one site that feels designed by one person, on one grid. A new screen should look like it was always there.

Michael approved this direction on 2026-12-15. It replaces the old "paper and ink" system (cream page, white panels, Geist, mono labels), which is now OBE. See [DECISIONS.md](DECISIONS.md).

## Status and source of truth

- **The reference build is [`docs/design/prototype/index.html`](design/prototype/index.html).** It is a single-file, working version of the homepage in this system, with every motion below. Open it in a browser to see the intent. When this file and the prototype disagree, this file wins, and the prototype should be fixed in the same pull request.
- **The live site has not been rebuilt yet.** `src/styles/global.css` and the components still carry the OBE paper-and-ink styles. The rebuild replaces them with the tokens and patterns here. Until then, do not extend the old styles: new work follows this file.
- After the rebuild, `src/styles/global.css` holds the tokens below and becomes the source of truth for exact values. This file is fixed in the same pull request whenever the two disagree.

## Principles

1. **Leave the grid in.** The 12-column layout grid is part of the design, drawn on screen in blue hairlines. Content snaps to it. Nothing floats off it.
2. **Editorial, not app-like.** Big light serif for section names, a plain grotesk for everything else, generous space, hairline rules. No cards for the sake of cards, no panels around every section.
3. **Blue is the one color.** Blue draws the grid and marks what you can act on. A designer's red is kept for measurement marks. Nothing else gets color except the shelf, which is colored by data.
4. **The content is the picture.** The portrait, the bookshelf, the ticket stubs, and the projects are the visuals. No stock art, no decorative illustration, no gradients or glows.
5. **Each section moves in its own way.** Motion explains the thing it belongs to (a spine pulls off a shelf, a stub swings into place). There is no site-wide fade-in on scroll.
6. **Reuse before you add.** Use an existing token, component, and motion first. A new one needs a reason the old ones cannot cover.

## Color

Use the CSS custom properties. Never write a hex value in a component or page. Every token has a light and a dark value, written with `light-dark()` so one declaration covers both themes.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f0f0ee` | `#0d0f14` | Page background. A cool light gray, not cream. |
| `--ink` | `#111111` | `#ecebe8` | Text, display type, rules, the shelf board |
| `--soft` | `#4a4a48` | `#a6a6a2` | Secondary text: captions, descriptions, notes, meta |
| `--blue` | `#0067e7` | `#4f9bff` | Links, the nav marker, the column highlight, rating bars, focus ring, one shelf color |
| `--sky` | `#6eb7fb` | `#2c5d9e` | Support blue. Only as a fill (spines), never for text on `--bg` |
| `--red` | `#c9301a` | `#ff6a52` | Measurement rulers and labels only. Also the shelf color for a 1-star book |
| `--line` | blue at 42% | blue at 32% | Grid column edges and the nav and footer rules |
| `--fill` | blue at 4.5% | blue at 5% | Grid column fill |
| `--rule` | `#111111` | `#3a3c42` | Hairline rules between rows |
| `--card` | `#ffffff` | `#161920` | Ticket stubs, the book detail card, handle squares |

Rules:

- **One blue does the talking.** `--blue` is for things you can act on (links, nav, controls) and for the grid. Do not use it for body text, headings, or decoration.
- **Red means "measured".** `--red` is reserved for rulers, dimension labels, and the 1-star spine. Do not use it for errors, emphasis, or buttons.
- **Contrast is at least 4.5:1** for text in both themes. Checked pairs: `--blue` on `--bg` is 4.5:1 in light and 6.8:1 in dark. `--blue` on `--card` is 5.1:1. `--red` on `--bg` is 4.7:1. White on `--blue` is 5.1:1. Check any new pairing before you use it.
- **No new colors.** No greens, purples, or brand colors. No gradients, glows, blurs, or shadows on the page.
- **Photos are toned.** The portrait is grayscale with a warm archival tone (see `docs/design/prototype/michael.jpg`). Do not use the full-color photo in this system.

## Theme

- Light and dark both exist and use the same tokens through `light-dark()`. The page follows the device setting.
- `data-theme="light"` or `data-theme="dark"` on `<html>` forces a theme. If a theme button is kept in the rebuild, it sets that attribute and saves the choice. The header's control slot is used by the Grid switch in the prototype, so decide with Michael before adding a second control there.
- Dark is the same design at night: same grid, same layout, lighter blue. Never a different look.

## Type

Two families. Both are free under the SIL Open Font License and must be **self-hosted** in `public/fonts/` as latin-subset woff2. The prototype loads them from Google Fonts only for convenience. Never add a paid font.

| Role | Family | Where |
| --- | --- | --- |
| Display serif | Newsreader, light (300) | The hyphenated name, section names, the book detail title, film titles, "Say hi." |
| Sans | Schibsted Grotesk (400, 500, 600) | Everything else: nav, body, captions, project names, links, meta |

Do not use Geist, Inter, Instrument Serif, Fraunces, Space Grotesk, Satoshi, or Bricolage Grotesque. They read as AI or template defaults.

Scale and settings:

- **Name (`h1`):** Newsreader 300, `clamp(80px, 12vw, 176px)`, line-height 0.86, letter-spacing -0.055em. Broken into four lines with hyphens: Mi- / chael / Bra- / dy. On phones, 22vw.
- **Section names (`h2`):** Newsreader 300, `clamp(64px, 7.8vw, 112px)`, line-height 0.88, letter-spacing -0.05em. Hyphenated when they are two syllables or more: Read- / ing, Watch- / ing, Build- / ing.
- **Lede:** Schibsted Grotesk 400, `clamp(22px, 2.3vw, 30px)`, line-height 1.35. One or two plain sentences.
- **Body:** Schibsted Grotesk 400, 17px, line-height 1.55.
- **Row title (project name):** Schibsted Grotesk 600, `clamp(20px, 2vw, 26px)`.
- **Film and book titles in objects:** Newsreader 400, 30px (stubs) to 44px (detail card), letter-spacing -0.02em to -0.03em.
- **Small text:** 13 to 15px Schibsted Grotesk for captions, meta, and links. Nothing smaller than 13px, except the 10px stars on a spine.
- **No eyebrows.** No small uppercase or monospace labels over sections. The section name is the label.
- Bigger means tighter: the larger the text, the more negative the letter-spacing. Numbers in meta use `tabular-nums`.

## Grid and layout

- **12 columns** with a gutter of `clamp(12px, 1.7vw, 24px)` and side padding of `clamp(16px, 8.3vw, 120px)` (`--gap` and `--pad`). On screens 800px wide and below: **4 columns**.
- **The grid is drawn** as a fixed layer behind the content (`.grid-bg`): each column has 1px `--line` edges and a `--fill` tint. It sits under everything and takes no pointer events.
- **Content uses the same grid** (`.wrap` with the same columns, gap, and padding), so text and images line up with the drawn columns.
- **Section pattern:** the section name sits in columns 1 to 4 and the content in columns 5 to 12. On phones both take the full width, stacked.
- **Hero pattern:** lede in columns 1 to 7. Name and caption in columns 1 to 4, the portrait in columns 5 to 12, with blue square handles on its corners and red rulers under it.
- **Rules, not boxes.** Lists are rows split by 1.5px `--rule` hairlines. The only bordered objects are things that are real objects: ticket stubs, book spines, and the book detail card.
- **Square corners** everywhere. No border radius.
- **Space:** sections are about 140px apart on desktop and 56px on phones. Use the grid gap for spacing inside a section.
- **Touch targets** are at least 44px for links, buttons, and controls.

## Components

| Pattern | Class in the prototype | Notes |
| --- | --- | --- |
| Drawn grid | `.grid-bg` with 12 `i` columns | Fixed, behind content. Each column holds its number (01 to 12) for the hover highlight. |
| Header | `nav` | Name on the left, section links in the middle, Grid switch on the right. Sticky, with the page color at 88% and a hairline `--line` rule under it. The name alone is the brand: no logo, orb, monogram, or photo. |
| Nav marker | `.marker` | A solid `--blue` block behind the active or hovered link. The link text turns white. |
| Grid switch | `.tog` | Text "Grid" and a small square switch. Toggles the drawn grid, the rulers, and the handles together. The `g` key does the same. |
| Hero | `.lede`, `.side`, `h1`, `.cap`, `.photo`, `.h`, `.ruler` | See the hero pattern above. The ruler under the photo shows its real size in pixels. |
| Section | `section` with `h2` and `.body` | Section name left, content right. |
| Note | `.note` | One line of `--soft` text at the top of a section, saying what the section shows. A title inside it is set in Newsreader italic. |
| Bookshelf | `.shelf`, `.spine` | Real Goodreads books as spines on a 12px `--ink` board. Height comes from title length, width from a long title. Colors rotate through `--blue`, `--card`, `--ink`, `--sky`. A 1-star book is `--red`. The book being read leans at the end and says "now". |
| Book detail | `.detail`, `.card` | A dialog card in the spine's own color with title, author, and Michael's rating. "Put it back" closes it. Escape and a click outside also close it. |
| Ticket stub | `.reel`, `.stub` | A sideways scroll-snap row of real Letterboxd logs. Each stub: film title in Newsreader, year small, a rating bar, "Watched" date, and stars. Links to the Letterboxd entry. Arrow buttons and arrow keys scroll it. |
| Project row | `.list`, `.row`, `.acts` | Project name (links to the live site) on the left. Description and links on the right: "Live site ↗" always, "Code ↗" only for public repos, "Post on X ↗" when there is one. |
| Text link | `.acts a`, `.foot a` | `--blue` text, no underline at rest. A 1.5px underline draws in from the left on hover and focus, and leaves to the right. External links end in ↗. Every standalone link on the site uses this one style. |
| Footer | `footer`, `.hi`, `.foot` | "Say hi." in Newsreader on the left, X ↗ and LinkedIn ↗ on the right, on a `--line` rule. |

If you need something new, build it from these parts: the grid, a section name, hairline rows, the text link, and the tokens.

## Motion

Every motion is off under `prefers-reduced-motion: reduce`, and the page is complete and usable without it.

Easing:

- `--ease` (`cubic-bezier(.2, .8, .2, 1)`): things that settle, such as rises, underlines, and fills.
- `--spring` (`cubic-bezier(.34, 1.56, .64, 1)`): small physical things that overshoot a little, such as spines, handles, the nav marker, and the switch knob.
- `cubic-bezier(.65, 0, .35, 1)`: wipes, such as the photo reveal and the book morph.
- Plain `ease` at 200 to 350ms: color changes.

Durations: 200 to 350ms for color, 400 to 550ms for hovers, underlines, and markers, 700ms to 1.2s for the one-time intro. The whole intro is done in about 2 seconds. Nothing loops.

| Motion | Where | How it works |
| --- | --- | --- |
| Grid draws in | Page load, once | Columns scale down from the top, staggered 45ms apart. Runs after fonts load. |
| Name rises | Page load, once | Each line of the name slides up out of a clip, 90ms apart. |
| Photo wipes open | Page load, once | `clip-path` opens from top to bottom over 1.2s. Then the four handles pop in on a spring and the rulers draw from the left. |
| Live measurement | Always | The ruler under the photo shows the image's real width and height, updated with a `ResizeObserver`. |
| Column highlight | Hero only | The column under the cursor tints darker and shows its number. Off below the hero, off when the grid is hidden, and off on touch. |
| Grid switch | Header | Columns fold out from the center (staggered by distance from the middle). Rulers retract and handles shrink with them. |
| Nav marker | Header | The blue block slides on a spring to the hovered link, then rests on the section in view. |
| Spine pull | Bookshelf | A spine lifts 14px on a spring on hover or focus. The leaning "now" spine straightens. |
| Book morph | Bookshelf | Clicking a spine morphs it into the detail card with a view transition (`view-transition-name: book`), and back on close. Without view transitions the card simply appears. |
| Stub swing | Ticket stubs | Stubs swing in from a slight 3D turn as they scroll into the row (`animation-timeline: view(inline)`). Browsers without scroll-driven animation skip it. |
| Rating fill | Ticket stubs | Each rating bar fills from the left the first time its stub is in view. |
| Stub hover | Ticket stubs | The stub fills `--blue` and its text turns white. |
| Row step | Project rows | The project name slides 10px right and turns blue on hover or focus. |
| Underline draw | Every text link | See Text link above. |

Rules:

- **No site-wide reveal on scroll.** Sections do not fade or slide up as you scroll. That is a common template tell.
- **No cursor followers, parallax, scroll-jacking, glows, autoplay, or confetti.** A cursor-following preview card was tried in the prototype and removed.
- Animate only `transform`, `opacity`, `clip-path`, and colors.
- Every hover motion has a matching `:focus-visible` or `:focus-within` state.
- One motion per section is enough. Do not stack several effects on the same element.

## Accessibility

- Focus is always visible: a 2px `--blue` outline with a 3px offset.
- One `h1` per page. The hyphenated name has `aria-label="Michael Brady"` so screen readers do not read the hyphens.
- Spines are real `button`s with an `aria-label` of title and author. The detail card is a `role="dialog"` with `aria-modal`, and focus returns to the spine on close.
- The stub row is focusable and scrolls with the arrow keys. The arrow buttons have `aria-label`s.
- The drawn grid, handles, and rulers are `aria-hidden`.
- Content is server-rendered and readable with JavaScript off. With JavaScript off, the intro is skipped and everything shows at rest.

## Copy

- **No em dashes** anywhere: copy, UI text, alt text, docs, or commit messages.
- Plain, short, first person, in full sentences. No clipped fragments ("Before product, data science...") and no clever taglines. Michael rejected "I read long books, log every film, and leave the grid in."
- Current hero lede: "Product manager at C3 AI, working on agentic AI. Below is what I'm reading, watching and building."
- Current caption: "I live in the DC area. I started out in data science and software engineering before moving into product. If you're into AI, startups, health or fitness, I'd love to talk."
- Section names are verbs in -ing: Reading, Watching, Building. A new top-level section should follow the same pattern if it can.
- Sentence case for links and buttons. Never invent library rows, ratings, reviews, or project facts.

## Brand mark

- The header brand is the name alone, in Schibsted Grotesk 600.
- The favicon and social preview tile become "MB" in white on `--blue` with square corners, drawn as paths. The current warm-ink rounded tile is OBE and is replaced in the rebuild.
- No other brand's logo, name, or wordmark anywhere.

## OBE: being removed in the rebuild

These belong to the old paper-and-ink system. Do not use them in new work. The rebuild pull request deletes them once nothing uses them:

- Fonts: `public/fonts/geist-latin-wght-normal.woff2`, `public/fonts/geist-mono-latin-wght-normal.woff2`, `public/fonts/source-serif-4-latin-wght-normal.woff2`, their license files, and `src/og/fonts/Geist-*.ttf` (swap in Schibsted Grotesk and Newsreader TTF for the social cards).
- Tokens and classes in `src/styles/global.css`: the cream `--bg`, `--surface` panels, `--frame`, `--first-light`, `--tint` row fills, `.label` and `.mono-link` eyebrows, `.panel-head`, the 12px panel radius and the rest of the radius scale.
- Motion: the first-light reveal, `data-reveal` scroll reveals and their script in `BaseLayout.astro`, the circle theme reveal, and the moon and sun button.
- The rounded warm-ink MB favicon and the ink-framed social cards.

## Checklist for any visual change

- [ ] Sits on the 12-column grid (4 on phones). Nothing off-grid.
- [ ] Uses tokens only. No new hex values, fonts, radii, shadows, or gradients.
- [ ] Blue only on actions, the grid, and rating bars. Red only on measurements.
- [ ] Reads well in light and dark. Text contrast at least 4.5:1.
- [ ] Reuses a component above. Links use the one text-link style.
- [ ] No eyebrow labels, no cards around sections, no fade-in on scroll.
- [ ] Any new motion belongs to its section, uses `--ease` or `--spring`, has a focus state, and is off under reduced motion.
- [ ] Works at 375px and at full width, with 44px touch targets.
- [ ] No em dashes, no invented data.
- [ ] `npm run build` and `npm test` pass. Screenshots in light and dark, desktop and mobile.
- [ ] If a design rule changed, this file, the prototype, AGENTS.md, and DECISIONS.md are updated in the same pull request.
