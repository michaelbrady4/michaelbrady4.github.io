/**
 * Build-time social preview images (Open Graph). One 1200x630 PNG per page and per blog post,
 * drawn as SVG in the Visible grid style (the drawn grid, the light serif title, a red ruler)
 * and rendered by resvg. No network and no paid service.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { site } from '../site';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export type OgCard = {
  /** Path under /og/ without the extension, e.g. "home" or "blog/my-post". */
  slug: string;
  title: string;
  subtitle?: string;
};

/** The fixed pages. Blog posts are added in src/pages/og/[...slug].png.ts. */
export const staticCards: OgCard[] = [
  { slug: 'home', title: site.name, subtitle: site.role },
  { slug: 'projects', title: 'Projects', subtitle: 'Selected projects by Michael Brady.' },
  { slug: 'library', title: 'Library' },
  { slug: 'blog', title: 'Blog', subtitle: 'Notes and posts by Michael Brady.' },
];

const known = new Set(staticCards.map((card) => card.slug));

/** The image path for a page. Unknown paths (like the 404 page) use the home card. */
export function ogImagePath(pathname: string): string {
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  if (!slug) return '/og/home.png';
  if (known.has(slug) || /^blog\/[^/]+$/.test(slug)) return `/og/${slug}.png`;
  return '/og/home.png';
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Greedy word wrap by an estimated character width. Good enough for short titles. */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[\s.,;:]+$/, '')}...`;
    return kept;
  }
  return lines;
}

let markBody: string | null = null;

/** The favicon tile (white MB on blue), drawn inline at (x, y) and `size` pixels square. */
function mark(x: number, y: number, size: number): string {
  if (markBody === null) {
    const source = readFileSync(resolve(process.cwd(), 'public/favicon.svg'), 'utf8');
    markBody = source.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  }
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 32 32">${markBody}</svg>`;
}

// Light theme tokens from src/styles/global.css.
const BG = '#f0f0ee';
const INK = '#111111';
const SOFT = '#4a4a48';
const BLUE = '#0067e7';
const RED = '#c9301a';
const LINE = 'rgba(0,103,231,0.42)';
const FILL = 'rgba(0,103,231,0.045)';

// The same 12-column grid as the site, scaled to the card.
const PAD = 100;
const GAP = 20;
const COLUMN = (OG_WIDTH - PAD * 2 - GAP * 11) / 12;

function grid(): string {
  return Array.from({ length: 12 }, (_, i) => {
    const x = PAD + i * (COLUMN + GAP);
    return `<rect x="${x}" y="0" width="${COLUMN}" height="${OG_HEIGHT}" fill="${FILL}"/><path d="M${x + 0.5} 0V${OG_HEIGHT}M${x + COLUMN - 0.5} 0V${OG_HEIGHT}" stroke="${LINE}" stroke-width="1"/>`;
  }).join('');
}

function svgFor({ title, subtitle }: OgCard): string {
  // Newsreader Light runs about 0.42em a character once it is tracked in.
  const titleSize = title.length <= 14 ? 160 : title.length <= 26 ? 112 : title.length <= 48 ? 88 : 68;
  const titleLines = wrap(title, Math.floor((OG_WIDTH - PAD * 2) / (titleSize * 0.42)), titleSize <= 68 ? 4 : 3);
  const subtitleLines = subtitle ? wrap(subtitle, 52, 2) : [];
  const titleLineHeight = Math.round(titleSize * 0.92);
  // The subtitle clears the title's descenders (y, j, g) by about 30px.
  const subtitleGap = Math.max(60, Math.round(titleSize * 0.265 + 32));
  const lastBaseline = subtitleLines.length ? 500 - subtitleGap - (subtitleLines.length - 1) * 40 : 480;
  const firstBaseline = lastBaseline - (titleLines.length - 1) * titleLineHeight;

  const titleText = titleLines
    .map((line, i) => `<tspan x="${PAD - titleSize * 0.04}" y="${firstBaseline + i * titleLineHeight}">${escapeXml(line)}</tspan>`)
    .join('');
  const subtitleText = subtitleLines
    .map((line, i) => `<tspan x="${PAD}" y="${lastBaseline + subtitleGap + i * 40}">${escapeXml(line)}</tspan>`)
    .join('');
  const host = new URL(site.url).host;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <rect width="100%" height="100%" fill="${BG}"/>
  ${grid()}
  <rect x="0" y="0" width="${OG_WIDTH}" height="112" fill="${BG}" fill-opacity="0.88"/>
  <path d="M${PAD} 112.5H${OG_WIDTH - PAD}" stroke="${LINE}" stroke-width="1"/>
  ${mark(PAD, 34, 44)}
  ${title === site.name ? '' : `<text x="${PAD + 60}" y="65" font-family="Schibsted Grotesk" font-weight="600" font-size="26" fill="${INK}">${escapeXml(site.name)}</text>`}
  <text x="${OG_WIDTH - PAD}" y="64" text-anchor="end" font-family="Schibsted Grotesk" font-weight="400" font-size="22" fill="${BLUE}">${escapeXml(host)}</text>
  <text font-family="Newsreader" font-weight="300" font-size="${titleSize}" fill="${INK}" letter-spacing="${(-titleSize * 0.05).toFixed(1)}">${titleText}</text>
  <text font-family="Schibsted Grotesk" font-weight="400" font-size="30" fill="${SOFT}">${subtitleText}</text>
  <path d="M${PAD} 549H${OG_WIDTH - PAD}" stroke="${RED}" stroke-width="1.5"/>
  <text x="${OG_WIDTH / 2}" y="576" text-anchor="middle" font-family="Schibsted Grotesk" font-weight="400" font-size="18" fill="${RED}">${OG_WIDTH} × ${OG_HEIGHT}</text>
</svg>`;
}

let fontFiles: string[] | null = null;

function fonts(): string[] {
  if (!fontFiles) {
    const dir = resolve(process.cwd(), 'src/og/fonts');
    fontFiles = ['Newsreader-Light.ttf', 'SchibstedGrotesk-Regular.ttf', 'SchibstedGrotesk-SemiBold.ttf'].map((name) => {
      const file = resolve(dir, name);
      readFileSync(file); // Fail the build loudly if a font is missing.
      return file;
    });
  }
  return fontFiles;
}

export function renderOgPng(card: OgCard): Buffer {
  const resvg = new Resvg(svgFor(card), {
    font: { fontFiles: fonts(), loadSystemFonts: false, defaultFontFamily: 'Schibsted Grotesk' },
    fitTo: { mode: 'width', value: OG_WIDTH },
  });
  return resvg.render().asPng();
}
