import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { parseLetterboxdExport } from '../scripts/library/letterboxd-export.mjs';
import { shelveFilms } from '../scripts/library/letterboxd.mjs';

function readJson(name) {
  return JSON.parse(readFileSync(new URL(`../src/data/library/${name}`, import.meta.url), 'utf8'));
}

const reading = readJson('reading.json');
const watching = readJson('watching.json');
const youtube = readJson('youtube.json');

function exportFile(name) {
  const url = new URL(`../src/data/library/letterboxd/${name}`, import.meta.url);
  return existsSync(url) ? readFileSync(url, 'utf8') : '';
}
const shelf = shelveFilms(
  watching.films,
  parseLetterboxdExport({ watched: exportFile('watched.csv'), ratings: exportFile('ratings.csv') }),
);

// Covers come from Goodreads, Letterboxd, and YouTube. Serve a 1x1 PNG so the tests
// never depend on those hosts, and the broken-cover fallback does not replace the img.
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

test.beforeEach(async ({ page }) => {
  await page.route(/(gr-assets|ltrbxd|ytimg)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL }),
  );
});

test('library is in the nav and the three shelves are tabs', async ({ page }) => {
  await page.goto('/library/');
  await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible();
  await expect(page.getByText('Books, films, and videos I want to remember.')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Library', exact: true })).toHaveAttribute('aria-current', 'page');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveText(/Books/);
  await expect(tabs.nth(1)).toHaveText(/Movies/);
  await expect(tabs.nth(2)).toHaveText(/YouTube/);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: /From X/ })).toHaveCount(0);

  const chrome = await page
    .locator('h1, .library-tabs, .library-kicker, .library-empty')
    .evaluateAll((nodes) => nodes.map((node) => node.textContent).join('\n'));
  expect(chrome).not.toContain('\u2014');
});

test('reading shelf shows the Goodreads data', async ({ page }) => {
  await page.goto('/library/');
  await expect(page.getByRole('tab', { name: /^Books/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('link', { name: 'Goodreads profile' })).toHaveAttribute('href', reading.profileUrl);

  if (reading.currentlyReading.length) {
    await expect(page.getByRole('heading', { name: 'Currently reading' })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Read', exact: true })).toBeVisible();

  for (const book of [...reading.currentlyReading, ...reading.read]) {
    const card = page.locator('.library-row', {
      has: page.getByRole('heading', { name: book.title, exact: true }),
    });
    await expect(card.getByRole('heading', { name: book.title, exact: true })).toBeVisible();
    if (book.author) await expect(card.getByText(book.author, { exact: true })).toBeVisible();
    if (book.cover) await expect(card.locator('img')).toHaveAttribute('src', book.cover);
    if (book.rating) {
      await expect(card.getByRole('img', { name: `Rated ${book.rating} out of 5` })).toBeVisible();
    } else {
      await expect(card.locator('.star-rating')).toHaveCount(0);
    }
    const titleLink = card.getByRole('link', { name: book.title, exact: true });
    await expect(titleLink).toHaveAttribute('href', book.reviewUrl);
    if (book.review) {
      await expect(card.getByRole('link', { name: book.review })).toHaveAttribute('href', book.reviewUrl);
    }
  }

  const hrefs = await page.locator('a[href*="goodreads.com"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href).not.toContain('utm_');
});

test('watching shelf shows the Letterboxd diary', async ({ page }) => {
  await page.goto('/library/');
  await page.getByRole('tab', { name: /^Movies/ }).click();
  await expect(page).toHaveURL(/#movies$/);
  await expect(page.getByRole('link', { name: 'Letterboxd profile' })).toHaveAttribute('href', watching.profileUrl);
  await expect(page.getByRole('heading', { name: `Films in ${shelf.year}` })).toBeVisible();

  // Only films from the year of the newest watch get cards, newest first.
  const titles = (await page.locator('#panel-movies h3').allTextContents()).map((title) => title.trim());
  expect(titles).toEqual(shelf.current.map((film) => film.title));
  const days = shelf.current.map((film) => film.watchedDate ?? film.loggedAt?.slice(0, 10));
  expect(days.every((day) => day.startsWith(shelf.year))).toBe(true);
  expect(days).toEqual([...days].sort((a, b) => b.localeCompare(a)));

  for (const film of shelf.current) {
    const card = page.locator('.library-row', {
      has: page.getByRole('heading', { name: film.title, exact: true }),
    });
    await expect(card.getByRole('link', { name: film.title, exact: true })).toHaveAttribute('href', film.url);
    if (film.year) await expect(card.getByText(String(film.year), { exact: true })).toBeVisible();
    const day = film.watchedDate ?? film.loggedAt?.slice(0, 10);
    if (day) {
      const label = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${day}T00:00:00Z`));
      await expect(card.getByText(label, { exact: true })).toBeVisible();
    }
    if (film.poster) await expect(card.locator('img')).toHaveAttribute('src', film.poster);
    if (film.rating) {
      await expect(card.getByRole('img', { name: `Rated ${film.rating} out of 5` })).toBeVisible();
    }
    if (film.review) {
      await expect(card.getByRole('link', { name: film.review })).toHaveAttribute('href', film.url);
    } else {
      await expect(card.locator('.library-snippet')).toHaveCount(0);
    }
  }
});

test('youtube shelf follows the playlist file', async ({ page }) => {
  await page.goto('/library/#youtube');
  await expect(page.getByRole('tab', { name: /^YouTube/ })).toHaveAttribute('aria-selected', 'true');

  if (!youtube.videos?.length) {
    await expect(page.getByRole('heading', { name: 'No videos yet.' })).toBeVisible();
    if (youtube.playlistUrl) {
      await expect(page.getByRole('link', { name: 'Open the playlist' })).toHaveAttribute('href', youtube.playlistUrl);
      await expect(page.getByText('It does not have any videos yet.')).toBeVisible();
    } else {
      await expect(page.getByText('A YouTube playlist will show up here.')).toBeVisible();
    }
    await expect(page.locator('#panel-youtube a[href*="youtube.com/watch"]')).toHaveCount(0);
    expect(youtube.playlistUrl || '').not.toContain('si=');
    return;
  }

  if (youtube.playlistUrl) {
    await expect(page.getByRole('link', { name: 'YouTube playlist' })).toHaveAttribute('href', youtube.playlistUrl);
  }
  for (const video of youtube.videos) {
    const card = page.locator('.library-row', {
      has: page.getByRole('heading', { name: video.title, exact: true }),
    });
    await expect(card.getByRole('link', { name: video.title, exact: true })).toHaveAttribute('href', video.url);
    if (video.channel) await expect(card.getByText(video.channel, { exact: true })).toBeVisible();
    if (video.thumbnail) await expect(card.locator('img')).toHaveAttribute('src', video.thumbnail);
    if (video.addedAt) await expect(card.getByText(/^Added /)).toBeVisible();
  }
});

test('arrow keys move between shelves', async ({ page }) => {
  await page.goto('/library/');
  await page.getByRole('tab', { name: /^Books/ }).focus();
  await expect(page.getByRole('heading', { name: reading.currentlyReading.length ? 'Currently reading' : 'Read', exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /^Movies/ })).toBeFocused();
  await expect(page.getByRole('heading', { name: `Films in ${shelf.year}` })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /^YouTube/ })).toBeFocused();
  if (!youtube.videos?.length) {
    await expect(page.getByRole('heading', { name: 'No videos yet.' })).toBeVisible();
  }
});

test('old #reading and #watching links open the renamed tabs', async ({ page }) => {
  await page.goto('/library/#watching');
  await expect(page.getByRole('tab', { name: /^Movies/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/#movies$/);

  await page.goto('/library/#reading');
  await expect(page.getByRole('tab', { name: /^Books/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/#books$/);
});

test('want to read is collapsed under Read and opens to show the shelf', async ({ page }) => {
  const wantToRead = reading.wantToRead ?? [];
  test.skip(wantToRead.length === 0, 'No Want to Read books in reading.json');
  await page.goto('/library/');
  const more = page.locator('#panel-books details.library-more');
  await expect(more).toHaveCount(1);
  await expect(more).not.toHaveAttribute('open', '');
  const summary = more.locator('summary');
  await expect(summary).toContainText('Want to read');
  await expect(summary).toContainText(String(wantToRead.length));
  const tiles = more.locator('.library-tile');
  await expect(tiles.first()).toBeHidden();

  await summary.click();
  await expect(more).toHaveAttribute('open', '');
  await expect(tiles).toHaveCount(wantToRead.length);
  const first = wantToRead[0];
  const tile = tiles.first();
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute('href', first.reviewUrl);
  await expect(tile.locator('.library-tile-title')).toHaveText(first.title);

  // The Books tab count is the books on the read and currently-reading shelves.
  await expect(page.getByRole('tab', { name: /^Books/ }).locator('.library-count')).toHaveText(
    String(reading.currentlyReading.length + reading.read.length),
  );
});

test('older diary films and the Letterboxd export are collapsed under this year', async ({ page }) => {
  const also = shelf.earlier;
  await page.goto('/library/#movies');
  await expect(page.getByRole('tab', { name: /^Movies/ }).locator('.library-count')).toHaveText(
    String(shelf.current.length + also.length),
  );
  const more = page.locator('#panel-movies details.library-more');
  if (also.length === 0) {
    await expect(more).toHaveCount(0);
    return;
  }
  await expect(more).not.toHaveAttribute('open', '');
  await expect(more.locator('summary')).toContainText(`Before ${shelf.year}`);
  await more.locator('summary').click();
  const rows = more.locator('.library-compact-row');
  await expect(rows).toHaveCount(also.length);
  expect(await rows.locator('.library-compact-title').allTextContents()).toEqual(also.map((film) => film.title));
  await expect(rows.first()).toHaveAttribute('href', also[0].url);
  // Older diary films are in the list, not in a card.
  for (const film of watching.films.filter((film) => !shelf.current.includes(film))) {
    await expect(more.locator('.library-compact-title', { hasText: film.title }).first()).toBeVisible();
  }
});
