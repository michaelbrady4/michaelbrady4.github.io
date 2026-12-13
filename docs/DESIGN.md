# Design system

How the site looks, reads, and moves. Read this before adding or changing anything a visitor can see: a page, a component, a style, an animation, an image, or UI copy. The goal is one site that feels made by one hand. A new screen should look like it was always there.

Everything here is already in the code. The source of truth is `src/styles/global.css`. If this file and the CSS disagree, the CSS wins, and this file should be fixed in the same pull request.

## Principles

1. **Paper and ink.** White sheets on a cream desk, written in warm ink. One blue means "you can act here." Nothing else gets color.
2. **Flat.** No gradients, glows, shadows, glass, or textures on the page. Depth comes from the cream page behind white panels and from hairlines.
3. **Quiet type does the work.** Hierarchy comes from size, weight, and the three type roles, not from color or boxes.
4. **Motion is a pen stroke.** Things draw in, fill, rise, and settle. Nothing bounces, spins, or loops.
5. **Reuse before you add.** Use an existing token, class, and pattern first. A new one needs a reason that the old ones cannot cover.

## Color

Use the CSS custom properties. Never write a hex value in a component or page. Every token has a light and a dark value, so a token used correctly works in both themes for free.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f7f6f3` cream | `#191919` | Page background, empty states, image placeholders, pill tags |
| `--surface` | `#ffffff` | `#202020` | Panels, the theme button |
| `--surface-hover` | `#fbfbfa` | `#252525` | Rare hover on a whole surface |
| `--ink` | `#37352f` warm ink | `#ebebea` | Text, headings, active nav, focus ring |
| `--ink-soft` | `#55534e` | `#cdccca` | Secondary text: ledes, descriptions, snippets |
| `--muted` | `#6b6a65` | `#9b9a97` | Labels, dates, counts, years, icons at rest |
| `--line` | ink at 9% | white at 9% | Hairlines between rows, image borders |
| `--line-strong` | ink at 18% | white at 18% | Panel borders, button borders, pill borders |
| `--link` | `#0066c2` | `#529cca` | Link text |
| `--accent` | `#0075de` | `#2383e2` | Selection tint, focus outlines on custom controls |
| `--mark` | `#0075de` | `#529cca` | Drawn underlines and the library tab mark |
| `--tint` | `#f1f1ef` | `#2a2a2a` | Row hover fill, button hover |
| `--frame` | `#37352f` | `#ebebea` | The 2px ink frame on the homepage intro only |
| `--star` | ink | ink | Filled stars in ratings |
| `--code`, `--code-bg` | `#c9372c` on gray | `#ff7369` on gray | Inline code in prose |
| `--first-light` | `#b9b8b3` | `#5a5a58` | Start color of the first-light reveal only |

Rules:

- **One blue.** Blue is only for links, the drawn underline, the tab mark, and focus. Do not use it for headings, icons at rest, backgrounds, or decoration.
- **Link text uses `--link`, not `--accent`.** `#0075de` is just under 4.5:1 on cream and on the hover tint. `#0066c2` passes everywhere.
- **Text contrast is at least 4.5:1** on `--surface`, `--bg`, and `--tint` in both themes. Check any new pairing before you use it.
- **No new colors.** No reds, greens, or brand colors. Status or emphasis is shown with weight, a label, or an icon.
- **Images** get a `1px solid var(--line)` border and `--bg` behind them, so a missing image still reads as a tile.

## Theme

- Light and dark come from `data-theme` on `<html>`. The inline script in `src/layouts/BaseLayout.astro` sets it before paint from the saved choice, or from the device setting when nothing is saved. `window.siteTheme` exposes `stored`, `system`, and `apply`.
- The `@media (prefers-color-scheme: dark)` block in `global.css` mirrors the dark tokens for visitors without JavaScript. **When you add or change a dark token, change it in both the `[data-theme="dark"]` block and the media block.**
- `theme-color` is `#f7f6f3` in light and `#191919` in dark.
- Do not add a third theme or a theme based on time of day. Both were tried and dropped (see DECISIONS.md).

## Type

Three families, all self-hosted in `public/fonts/` under the SIL Open Font License. Never load a font from a CDN, and never add a paid font.

| Role | Family | Where |
| --- | --- | --- |
| Sans (default) | Geist | Everything by default: UI, headings, body |
| Mono | Geist Mono, `var(--mono)` | Small uppercase labels, dates, counts, years, footer note |
| Serif | Source Serif 4, `var(--serif)` | Page ledes (`.lede`) and blog prose (`.prose`) only |

Scale and settings:

- **Body:** 1rem, weight 400, line-height 1.65, letter-spacing -0.011em.
- **Display (homepage name):** `--text-2xl`, weight 700, letter-spacing -0.04em, line-height 1.02.
- **Page title (`.page-title`):** `clamp(2.3rem, 4.5vw, 3.4rem)`, weight 700, letter-spacing -0.04em.
- **Row titles:** 1.08rem to 1.18rem, weight 600, letter-spacing about -0.02em, line-height 1.3.
- **Lede (`.lede`):** serif, `clamp(1.25rem, 2.2vw, 1.55rem)`, weight 450, `--ink-soft`, max 36rem wide.
- **Secondary text:** 0.92rem to 0.98rem in `--ink-soft` or `--muted`.
- **Label (`.label`, `.mono-link`):** mono, `--text-xs` (0.75rem), weight 500, letter-spacing 0.08em, uppercase, `--muted`.
- Headings use `text-wrap: balance`. Paragraphs of prose use `text-wrap: pretty`.
- Numbers in lists, dates, and counts use `font-variant-numeric: tabular-nums`.
- Bigger means tighter: the larger the text, the more negative the letter-spacing.

## Layout and shape

- **Width.** Header, main, and footer share `width: min(var(--measure), calc(100% - 3rem))`, with `--measure` at 58rem. Long prose stays within `--prose` (40rem) or 36rem for ledes.
- **Panels.** Every page's content sits in a white panel: `.page`, `.post`, `.intro`, `.lately`, `.project-preview`. They share padding `clamp(1.25rem, 3.2vw, 2rem)`, a `1px solid var(--line-strong)` border, `--radius-panel` (12px), and `--surface`. Panels stack in `.site-main` with a 1rem gap. Do not nest a panel in a panel.
- **The ink frame** (`border: 2px solid var(--frame)`) belongs to the homepage intro only. It marks the one most important block. Do not frame anything else.
- **Radius scale.** `--radius-block` 4px for images and small blocks, `--radius-button` 6px for buttons, 10px for empty states and the portrait, `--radius-panel` 12px for panels, 999px for pill tags. Do not invent new radii.
- **Rows, not cards.** Lists inside a panel are flat rows split by `1px solid var(--line)` hairlines. Do not put boxes or shadows around list items.
- **Spacing** comes in small steps: 0.35, 0.55, 0.7, 1, 1.1 to 1.35, and 1.6rem. Match a neighbor before picking a new value.
- **Breakpoints** in use: 800px (intro stacks), 760px (nav wraps), 640px (tighter rows and footer). Reuse these.
- **Touch targets** are at least 2.75rem tall for nav links, tabs, and icon buttons.

## Components

Reuse these before writing new CSS. Each lives in `global.css`, and most have an Astro component in `src/components/`.

| Pattern | Class or file | Notes |
| --- | --- | --- |
| Header | `SiteHeader.astro` | The brand is the name alone. Nav links plus the theme button. Nothing else goes in it. On mobile the theme button sits on the name's line and the links fill the row below. |
| Footer | `SiteFooter.astro` | Name on the left, a mono label on the right. |
| Page heading | `<header class="page-heading reveal">` with `h1.page-title` and `p.lede` | Every top-level page starts this way. See `src/pages/projects/index.astro`. |
| Panel head | `.panel-head` | A row of two mono labels or a label and a `.draw-link`, one on each side. |
| Row list | `.post-list`, `.project-list`, `.library-list` with `.post-card`, `.project-card`, `.library-row` | Hairline rows with the tint fill and title step on hover. |
| Drawn link | `.draw-link` | For standalone links like "All projects". The underline draws in on hover. |
| Nav link | `.nav-link` | Same drawn underline. `.active` keeps it drawn. |
| Inline link | `.prose a`, `.empty a` | `--link` color, real underline. |
| Pill tag | `.project-private` | Full pill on `--bg` with a `--line-strong` border, 0.8rem text. |
| Icon button | `.theme-toggle`, `.icon-control` | Square, `--radius-button`, `--line-strong` border, `--tint` on hover. |
| Stars | `StarRating.astro` | Masked stars in `--star`. Supports half stars. Always has an `aria-label`. |
| Empty state | `.empty`, `.library-empty` | A soft `--bg` block with plain words and a link. Never a fake row. |
| Tabs | `.library-tabs`, `.library-tab` | Equal tabs on a hairline with a sliding `--mark` bar. Full keyboard support. |
| Collapsed section | `details.library-more` | A native `details` on a hairline, closed by default. The summary is a mono label, a `.library-count`, and a chevron. Use it for a shelf that will grow. |
| Cover grid | `.library-grid` with `.library-tile` | Auto-fill grid of covers with the title and author below. Want to Read uses it. |
| Compact list | `.library-compact` with `.library-compact-row` | Hairline rows of title, year, and stars, with no image. For long lists with no posters, such as Also watched. |
| Prose | `.prose` | Serif body for blog posts, with styled headings, lists, quotes, and code. |
| Icons | Inline SVG, stroke `currentColor` | Sized in rem (0.85rem to 1.15rem), `--muted` at rest, `--ink` on hover. No icon fonts, no icon sets from another brand. |

If you need something new, build it from these parts: hairline rows, mono labels, the tint fill, the drawn underline, and tokens.

## Brand mark

- **The header is the name alone** in Geist 600. No orb, no large M monogram, no photo.
- **The favicon** (`public/favicon.svg`) is a 32x32 tile in warm ink `#37352f` with a 7px radius and "MB" in white Geist SemiBold, drawn as a path.
- **The orb is retired.** Do not use it anywhere new. Social preview images (`src/lib/og.ts`) draw the MB tile from `public/favicon.svg` next to the name.
- **The portrait** appears only in the homepage intro.
- No other brand's logo, name, or wordmark anywhere on the site.

## Motion

Every animation lives inside `@media (prefers-reduced-motion: no-preference)` or is switched off by the `prefers-reduced-motion: reduce` block at the end of `global.css`. **A new animation must do the same.** With reduced motion, the page must still be complete and usable.

Easing and timing:

- `--ease` (`cubic-bezier(0.22, 1, 0.36, 1)`): for things that settle, such as rises, fills, and underlines.
- `--ease-wipe` (`cubic-bezier(0.65, 0, 0.35, 1)`): for edges that sweep, such as the theme reveal, the tab mark, and the toggle icons.
- Plain `ease` at 180ms to 240ms: for color and border changes.
- Durations: 180 to 240ms for color, 380 to 460ms for hover fills, underlines, and the tab mark, 560 to 900ms for entrances and the theme reveal. Nothing longer than 900ms. Nothing loops.

The motions, and where they belong:

| Motion | How it works | Use it for |
| --- | --- | --- |
| First light | `.reveal`: rises 10px and settles from `--first-light` gray to its own color over 900ms. Stagger with `style="--d: 80ms"`. | Page headings and top-level blocks above the fold. |
| Scroll reveal | `data-reveal` on list items. The script in `BaseLayout.astro` adds `.reveal` when they scroll into view. | Rows in a list. |
| Drawn underline | `::after` scales from 0 to 1 from the left and leaves to the right, 420ms. | `.nav-link` and `.draw-link`. |
| Row tint fill | `::before` in `--tint` scales up from the bottom, 380ms, and the title steps right 4px. | Every hoverable row. |
| Arrow nudge | The arrow icon moves 2 to 3px in the direction it points. | "Go", "Back", and external-link icons. |
| Page change | Cross-document view transition. Header and footer stay still. Main fades out in 160ms and rises in over 560ms. | Automatic on every navigation. Do not remove the `view-transition-name`s. |
| Theme reveal | Same-document view transition with the `theme-reveal` class. The new theme grows as a circle from the center of the theme button until it covers the viewport, 720ms. | The theme button only. |
| Moon and sun | The hidden icon waits below the button rim. The moon sets as the sun rises. | The theme button only. |
| Tab mark and panel rise | The `--mark` bar slides under the active tab. The panel rises from a clipped edge (`panel-rise`). | Tabs and disclosure panels. |

Rules:

- Animate only `transform`, `opacity`, `clip-path`, and colors. Do not animate layout properties like width, height, or margin.
- Hover motion must have a matching `:focus-visible` or `:focus-within` state, so keyboard users see the same thing.
- Use the existing keyframes (`first-light`, `panel-rise`, `page-in`, `theme-reveal`) before writing new ones.
- No parallax, no scroll-jacking, no cursor effects, no autoplaying media, no confetti.

## Accessibility

- Focus is always visible: `:focus-visible` draws a 2px `--ink` outline with a 3px offset. Do not remove it.
- Keep the skip link, landmarks (`header`, `main`, `footer`, `nav`), and one `h1` per page.
- Images that only decorate get `alt=""` and are hidden from screen readers. Images that carry meaning get real alt text.
- Ratings, icon-only buttons, and tabs need accessible names (`aria-label`, `role`, `aria-selected`).
- Remote images use `loading="lazy"`, `decoding="async"`, and `referrerpolicy="no-referrer"`, plus the broken-image fallback tile.
- The site must work with JavaScript off: content is server-rendered, the theme follows the device setting, and tabs show every panel.

## Copy

- **No em dashes** anywhere: copy, UI text, alt text, docs, or commit messages. Use a period, comma, colon, or hyphen.
- Plain, short, first person where it is Michael speaking. Sentence case for headings, buttons, and links.
- Labels are mono uppercase through CSS (`text-transform`). Write them in normal case in the markup.
- Empty states say what is missing and where it will come from, in one or two sentences. Never fill a gap with made-up content.
- Never invent library rows, reviews, ratings, or project facts.

## Adding a page

1. Create it in `src/pages/` and wrap it in `BaseLayout` with a `title` and `description`.
2. Put the content in one `<div class="page">` panel.
3. Start with `<header class="page-heading reveal">`, an `h1.page-title`, and a `p.lede`.
4. Use a row list for collections, with `data-reveal` on each `li`.
5. Add it to the nav in `SiteHeader.astro` only if it is a top-level section.
6. If it needs a social preview, add a card to `staticCards` in `src/lib/og.ts`.
7. Check it in light and dark, desktop and mobile, and with reduced motion on.

## Checklist for any visual change

- [ ] Uses tokens only. No new hex values, fonts, radii, or shadows.
- [ ] Looks right in light and dark, including the no-JavaScript dark fallback.
- [ ] Blue appears only on links, underlines, the tab mark, or focus.
- [ ] Text contrast is at least 4.5:1 in both themes.
- [ ] Reuses an existing component or pattern from the table above.
- [ ] New motion sits behind `prefers-reduced-motion: no-preference`, uses `--ease` or `--ease-wipe`, and has a focus state to match its hover.
- [ ] Works at 375px wide and at full width, with touch targets of 2.75rem or more.
- [ ] No em dashes, no invented data.
- [ ] `npm run build` and `npm test` pass.
- [ ] Screenshots in light and dark, desktop and mobile, for each changed screen.
- [ ] If a design rule changed, this file, AGENTS.md, and DECISIONS.md are updated in the same pull request.
