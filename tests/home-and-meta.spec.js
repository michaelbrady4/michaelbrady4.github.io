import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { sortFilms } from '../scripts/library/letterboxd.mjs';

function readJson(name) {
  return JSON.parse(readFileSync(new URL(`../src/data/library/${name}`, import.meta.url), 'utf8'));
}

const reading = readJson('reading.json');
const watching = readJson('watching.json');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test('homepage shelf and film strip show the library data', async ({ page }) => {
  await page.goto('/');

  const shelf = page.locator('section#reading');
  await expect(shelf.getByRole('heading', { level: 2, name: 'Reading' })).toBeVisible();
  await expect(shelf.locator('.spine')).toHaveCount(reading.read.length + reading.currentlyReading.length);
  // Left to right: the book being read, then the read shelf, most recently read first.
  const order = [...reading.currentlyReading, ...reading.read].map((book) => book.title.split(':')[0].trim());
  await expect(shelf.locator('.spine-title')).toHaveText(order);
  for (const book of reading.read) {
    await expect(shelf.getByRole('button', { name: new RegExp(`^${escapeRegExp(book.title)}( by|$)`) })).toHaveCount(1);
  }
  for (const book of reading.currentlyReading) {
    const spine = shelf.getByRole('button', { name: new RegExp(`^${escapeRegExp(book.title)}.*, reading now$`) });
    await expect(spine).toHaveClass(/is-now/);
  }
  // The note names one book, the first on the currently-reading shelf, even when there are more.
  if (reading.currentlyReading.length > 0) {
    await expect(shelf.locator('.note')).toContainText(`Now: ${reading.currentlyReading[0].title}`);
  }
  await expect(shelf.getByRole('link', { name: 'All books' })).toHaveAttribute('href', '/library/#books');

  const reel = page.locator('section#watching');
  await expect(reel.getByRole('heading', { level: 2, name: 'Watching' })).toBeVisible();
  const films = sortFilms(watching.films).slice(0, 12);
  const frames = reel.locator('.frame');
  await expect(frames).toHaveCount(films.length);
  for (const [index, film] of films.entries()) {
    await expect(frames.nth(index)).toHaveAttribute('aria-label', new RegExp(`^${escapeRegExp(film.title)}`));
  }
  // The newest film starts in the gate, with its details below the strip.
  await expect(frames.first()).toHaveAttribute('aria-pressed', 'true');
  const detail = reel.locator('.film-detail');
  await expect(detail.locator('.film-title')).toHaveText(films[0].title);
  await expect(detail.getByRole('link', { name: /On Letterboxd/ })).toHaveAttribute('href', films[0].url);
  await expect(reel.getByRole('link', { name: 'All films' })).toHaveAttribute('href', '/library/#movies');

  const copy = await page.locator('main h1, main h2, .lede, .cap, .note').allTextContents();
  expect(copy.join('\n')).not.toContain('\u2014');
});

test('a spine opens its book card, and Escape or Put it back closes it', async ({ page }) => {
  await page.goto('/');
  const book = reading.currentlyReading[0] ?? reading.read[0];
  test.skip(!book, 'No books in reading.json');
  const spine = page.getByRole('button', { name: new RegExp(`^${escapeRegExp(book.title)}`) }).first();
  const dialog = page.getByRole('dialog');

  await spine.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: book.title, exact: true })).toBeVisible();
  if (book.author) await expect(dialog.getByText(`by ${book.author}`)).toBeVisible();
  await expect(dialog.getByRole('link', { name: /On Goodreads/ })).toHaveAttribute('href', book.reviewUrl);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(spine).toBeFocused();

  await spine.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Put it back' }).click();
  await expect(dialog).toBeHidden();
});

test('All films opens the Movies tab of the library', async ({ page }) => {
  await page.goto('/');
  await page.locator('section#watching a[href="/library/#movies"]').click();
  await expect(page).toHaveURL(/\/library\/#movies$/);
  await expect(page.getByRole('tab', { name: /^Movies/ })).toHaveAttribute('aria-selected', 'true');
});

test('the Grid switch hides the drawn grid, and the choice carries to other pages', async ({ page }) => {
  await page.goto('/');
  const grid = page.getByRole('button', { name: 'Grid' });
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.grid-bg i')).toHaveCount(12);
  await grid.click();
  await expect(page.locator('html')).toHaveAttribute('data-grid', 'off');
  await expect(grid).toHaveAttribute('aria-pressed', 'false');

  await page.goto('/library/');
  await expect(page.locator('html')).toHaveAttribute('data-grid', 'off');
  await expect(page.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('g');
  await expect(page.locator('html')).not.toHaveAttribute('data-grid', 'off');
  await expect(page.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
});

test('the name sits on two lines at the section-name size, and the rulers measure the hero', async ({ page }) => {
  // Reduced motion skips the intro, so the rulers are not mid-draw when they are measured.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const size of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(page.locator('.name .ln')).toHaveText(['Michael', 'Brady']);
    const [name, section] = await page.evaluate(() =>
      ['.name', '.section-name'].map((selector) => getComputedStyle(document.querySelector(selector)).fontSize),
    );
    expect(name).toBe(section);

    // On desktop the column ruler spans the name and caption and counts their 4 columns.
    // On phones the caption is full width above the photo, and the ruler marks the free column beside the photo.
    const columns = page.locator('.ruler .r1');
    const desktop = size.width > 800;
    await expect(columns).toHaveText(desktop ? '4 col' : '1 col');
    await expect(columns).toBeVisible();
    if (desktop) {
      const caption = await page.locator('.cap').boundingBox();
      const under = await columns.boundingBox();
      expect(Math.abs(under.x - caption.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(under.x + under.width - (caption.x + caption.width))).toBeLessThanOrEqual(1);
      expect(caption.width).toBeGreaterThan(300);
    }

    const ruler = page.locator('.ruler .r2');
    await expect(ruler).toHaveText(/^\d+ × \d+$/);
    const photo = await page.locator('.photo img').boundingBox();
    const line = await ruler.boundingBox();
    // The ruler spans exactly the photo's columns and shows its size in pixels.
    expect(Math.abs(line.x - photo.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(line.x + line.width - (photo.x + photo.width))).toBeLessThanOrEqual(1);
    const [width, height] = (await ruler.textContent()).split(' × ').map(Number);
    expect(Math.abs(width - photo.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(height - photo.height)).toBeLessThanOrEqual(1);
    // The photo stays small: under 40% of the page width on desktop, three of four columns on phones.
    expect(photo.width).toBeLessThan(size.width * (size.width > 800 ? 0.4 : 0.65));
  }
});

test('no letter of the name is cut off by the clip it rises through', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const size of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/');
    const lines = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.querySelectorAll('.name .ln')].map((line) => {
        const text = line.querySelector('span');
        const style = getComputedStyle(text);
        const context = document.createElement('canvas').getContext('2d');
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        context.letterSpacing = style.letterSpacing;
        const ink = context.measureText(text.textContent);
        // An empty inline block sits on the baseline.
        const mark = document.createElement('i');
        mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        text.append(mark);
        const baseline = mark.getBoundingClientRect().top;
        mark.remove();
        const clip = line.getBoundingClientRect();
        return {
          text: text.textContent,
          above: clip.top - (baseline - ink.actualBoundingBoxAscent),
          below: baseline + ink.actualBoundingBoxDescent - clip.bottom,
        };
      });
    });
    expect(lines.map((line) => line.text)).toEqual(['Michael', 'Brady']);
    for (const line of lines) {
      // Negative means the letters end inside the clip.
      expect(line.above, `${line.text} at ${size.width}px`).toBeLessThanOrEqual(0);
      expect(line.below, `${line.text} at ${size.width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('on phones each homepage section name is one word on one line, and desktop keeps the hyphen', async ({ page }) => {
  for (const size of [
    { width: 320, height: 700 },
    { width: 375, height: 812 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const [word, first] of [
      ['Reading', 'Read'],
      ['Watching', 'Watch'],
    ]) {
      const name = page.getByRole('heading', { level: 2, name: word, exact: true });
      // innerText leaves out a hyphen that is not shown.
      const shown = await name.locator('[aria-hidden="true"]').evaluate((element) => element.innerText);
      const [top, bottom] = await name.locator('.line').evaluateAll((lines) => lines.map((line) => line.getBoundingClientRect().top));
      if (size.width <= 800) {
        expect(shown, `${word} at ${size.width}px`).toBe(word);
        expect(Math.abs(top - bottom), `${word} at ${size.width}px`).toBeLessThanOrEqual(1);
        // The word fits its columns: nothing runs past the edge.
        expect(await name.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      } else {
        expect(shown.split('\n')).toEqual([`${first}-`, word.slice(first.length)]);
        expect(bottom - top).toBeGreaterThan(40);
      }
    }
  }

  // Single-word page names also join onto one line on phones and stay hyphenated on desktop.
  for (const size of [
    { width: 320, height: 700 },
    { width: 375, height: 812 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/library/');
    await page.evaluate(() => document.fonts.ready);
    const title = page.locator('.page-name');
    const shown = await title.locator('[aria-hidden="true"]').evaluate((element) => element.innerText);
    if (size.width <= 800) {
      expect(shown, `Library at ${size.width}px`).toBe('Library');
      expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    } else {
      expect(shown.split('\n')).toEqual(['Li-', 'brary']);
    }
  }
});

test('bookshelf shows scroll controls only when spines overflow its column', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const shelf = page.locator('section#reading .shelf');
  const controls = page.locator('section#reading .shelf-controls');
  const prev = controls.getByRole('button', { name: 'Scroll shelf left' });
  const next = controls.getByRole('button', { name: 'Scroll shelf right' });
  const overflows = await shelf.evaluate((el) => el.scrollWidth > el.clientWidth + 2);
  if (overflows) {
    await expect(controls).toBeVisible();
    await expect(prev).toBeDisabled();
    await expect(next).toBeEnabled();
    await next.click();
    await expect.poll(() => shelf.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(prev).toBeEnabled();
  } else {
    await expect(controls).toBeHidden();
  }
});

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test('a tap does not leave a film frame or a text link in the hover look', async ({ page }) => {
    // Reduced motion turns transitions off, so every style is final when it is read.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // These links open other sites. Keep the taps on this page.
    await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault(), true));

    const picture = page.locator('.frame .frame-picture').nth(1);
    await page.locator('.frame').nth(1).tap();
    await expect(page.locator('.frame').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(picture).toHaveCSS('transform', 'none');

    const link = page.getByRole('link', { name: 'All films' });
    await link.tap();
    await expect(link).toBeFocused();
    expect(await link.evaluate((element) => getComputedStyle(element, '::after').transform)).toBe('matrix(0, 0, 0, 1, 0, 0)');
  });
});

test('the film strip runs through the gate with a pick, the arrows, and the arrow keys', async ({ page }) => {
  const films = sortFilms(watching.films).slice(0, 12);
  test.skip(films.length < 3, 'Not enough films in watching.json');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const reel = page.locator('section#watching');
  const title = reel.locator('.film-detail .film-title');
  const prev = reel.getByRole('button', { name: 'Previous film' });
  const next = reel.getByRole('button', { name: 'Next film' });
  await expect(prev).toBeDisabled();

  await next.click();
  await expect(title).toHaveText(films[1].title);
  await expect(reel.locator('.frame').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(reel.locator('.strip-at')).toHaveText('02');

  await reel.locator('.frame').nth(2).click();
  await expect(title).toHaveText(films[2].title);
  // The picked frame moves into the gate at the left end.
  const gate = await reel.locator('.strip-gate').boundingBox();
  const picked = await reel.locator('.frame .frame-picture').nth(2).boundingBox();
  expect(Math.abs(picked.x - gate.x - 3)).toBeLessThan(2);

  await page.keyboard.press('ArrowLeft');
  await expect(title).toHaveText(films[1].title);
  await prev.click();
  await expect(title).toHaveText(films[0].title);
  await expect(prev).toBeDisabled();
});

test('the home intro plays on arrival, not when coming back from another page', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('html').getAttribute('class')).toMatch(/\b(intro|go)\b/);
  await page.goto('/library/');
  // page.goto sends no referrer, like some browsers and embeds. The tab's earlier page still counts.
  await page.goto('/');
  expect(await page.locator('html').getAttribute('class')).not.toMatch(/\b(intro|go)\b/);
});

test('the nav marks the current page', async ({ page }) => {
  for (const [path, name] of [
    ['/', 'Home'],
    ['/library/', 'Library'],
    ['/blog/', 'Blog'],
  ]) {
    await page.goto(path);
    const link = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(link).toHaveClass(/\bon\b/);
  }
});

for (const [path, image] of [
  ['/', '/og/home.png'],
  ['/library/', '/og/library.png'],
  ['/blog/', '/og/blog.png'],
]) {
  test(`${path} has a social preview image that exists`, async ({ page, request }) => {
    await page.goto(path);
    const og = page.locator('meta[property="og:image"]');
    await expect(og).toHaveAttribute('content', `https://michaelbrady4.github.io${image}`);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

    const response = await request.get(image);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
    const body = await response.body();
    // PNG width and height live at bytes 16 to 23 of the IHDR chunk.
    expect(body.readUInt32BE(16)).toBe(1200);
    expect(body.readUInt32BE(20)).toBe(630);
  });
}

test('homepage describes Michael with structured data', async ({ page }) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const person = JSON.parse(raw);
  expect(person['@type']).toBe('Person');
  expect(person.name).toBe('Michael Brady');
  expect(person.url).toBe('https://michaelbrady4.github.io');
});

test('robots.txt and the sitemap list the pages', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://michaelbrady4.github.io/sitemap-index.xml');

  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const path of ['/', '/library/', '/blog/']) {
    expect(xml).toContain(`<loc>https://michaelbrady4.github.io${path}</loc>`);
  }
  expect(xml).not.toContain('/projects/');
  expect(xml).not.toContain('/og/');
  expect(xml).not.toContain('404');
});

test('the site does not list side projects', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#building, .project-row, .project-list')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Building' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Projects' })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link')).toHaveText([
    'Michael Brady',
    'Home',
    'Library',
    'Blog',
  ]);
  await expect(page.locator('.lede')).toHaveText(
    'Product manager at C3 AI, working on agentic AI. Below is what I’m reading and watching.',
  );
  await expect(page.locator('footer')).not.toContainText('Projects');
  await expect(page.locator('footer')).not.toContainText('Building');

  const preview = await request.get('/og/projects.png');
  expect(preview.status()).toBe(404);

  const missing = await page.goto('/projects/');
  expect(missing?.status()).toBe(404);
  const heading = page.getByRole('heading', { level: 1, name: 'Page not found' });
  await expect(heading).toBeVisible();
  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/');

  // The 404 copy sits directly under the heading rather than being pushed to the middle of the screen.
  const headingBox = await heading.boundingBox();
  const bodyBox = await page.locator('.page-body').boundingBox();
  expect(bodyBox.y - (headingBox.y + headingBox.height)).toBeLessThan(80);
});

test('library covers load lazily and fall back to a plain tile when they fail', async ({ page }) => {
  await page.route(/(gr-assets|ltrbxd|ytimg)\.com/, (route) => route.abort());
  await page.goto('/library/');
  const images = page.locator('#library .library-media img');
  for (const img of await images.all()) {
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
  }
  const covers = reading.currentlyReading.filter((b) => b.cover).length;
  if (covers) {
    await expect(page.locator('#panel-books .library-row.is-current .library-media-fallback')).toHaveCount(
      reading.currentlyReading.length,
    );
  }
});
