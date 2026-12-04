import { expect, test } from '@playwright/test';

// The theme follows the visitor's local hour, so every test pins the clock and time zone.
test.use({ timezoneId: 'UTC' });

const DAY = '2026-06-01T10:00:00Z';
const NIGHT = '2026-06-01T22:00:00Z';

async function iconState(page) {
  return page.locator('#theme-toggle').evaluate(async (button) => {
    // Let the moonset and sunrise finish before reading which icon is showing.
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
    const svg = [...button.querySelectorAll('svg')].find(
      (el) => getComputedStyle(el).display !== 'none' && Number(getComputedStyle(el).opacity) > 0.9,
    );
    const parse = (value) => {
      const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
    };
    const linear = (channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    const contrastOf = (a, b) => {
      const [hi, lo] = lum(a) > lum(b) ? [lum(a), lum(b)] : [lum(b), lum(a)];
      return (hi + 0.05) / (lo + 0.05);
    };

    if (!svg) return { pixels: 0, contrast: 0, theme: document.documentElement.dataset.theme };

    const color = getComputedStyle(button).color;
    const background = getComputedStyle(document.body).backgroundColor;
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '18');
    clone.setAttribute('height', '18');
    for (const el of [clone, ...clone.querySelectorAll('*')]) {
      for (const attr of ['fill', 'stroke']) {
        if (el.getAttribute(attr) === 'currentColor') el.setAttribute(attr, color);
      }
    }
    const xml = new XMLSerializer().serializeToString(clone);
    const image = new Image();
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
    const canvas = document.createElement('canvas');
    canvas.width = 18;
    canvas.height = 18;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, 18, 18);
    const pixels = ctx.getImageData(0, 0, 18, 18).data;
    let painted = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 20) painted += 1;
    }
    const fg = parse(color);
    const bg = parse(background);
    return {
      pixels: painted,
      contrast: fg && bg ? contrastOf(fg, bg) : 0,
      color,
      background,
      theme: document.documentElement.dataset.theme,
      icon: svg.getAttribute('class'),
    };
  });
}

async function expectVisibleIcon(page) {
  const state = await iconState(page);
  expect(state.pixels, JSON.stringify(state)).toBeGreaterThan(40);
  expect(state.contrast, JSON.stringify(state)).toBeGreaterThan(4.5);
}

async function fresh(page, path, time) {
  await page.clock.setFixedTime(new Date(time));
  await page.goto(path);
  await page.evaluate(() => localStorage.removeItem('theme'));
  await page.reload();
}

test('toggle icon stays visible starting from a daytime theme', async ({ page }) => {
  for (const path of ['/blog/', '/projects/', '/library/', '/']) {
    await fresh(page, path, DAY);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expectVisibleIcon(page);
    await page.getByRole('button', { name: /theme/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expectVisibleIcon(page);
    await page.getByRole('button', { name: /theme/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expectVisibleIcon(page);
  }
});

test('toggle icon stays visible starting from a night theme', async ({ page }) => {
  for (const path of ['/blog/', '/projects/', '/library/', '/']) {
    await fresh(page, path, NIGHT);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expectVisibleIcon(page);
    await page.getByRole('button', { name: /theme/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expectVisibleIcon(page);
    await page.getByRole('button', { name: /theme/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expectVisibleIcon(page);
  }
});

test('blog shows an empty state when there are no posts', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  await expect(page.getByText('Posts coming soon.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How to add a new post' })).toHaveCount(0);
  await expect(page.locator('.post-list')).toHaveCount(0);
});

test('with no saved choice the theme and footer band follow the local hour', async ({ page }) => {
  const cases = [
    ['2026-06-01T03:00:00Z', 'night', 'dark', 'rgb(38, 62, 112)'],
    ['2026-06-01T06:00:00Z', 'dawn', 'dark', 'rgb(228, 179, 193)'],
    ['2026-06-01T09:00:00Z', 'morning', 'light', 'rgb(255, 213, 174)'],
    ['2026-06-01T14:00:00Z', 'afternoon', 'light', 'rgb(162, 159, 197)'],
    ['2026-06-01T18:30:00Z', 'evening', 'light', 'rgb(228, 179, 193)'],
    ['2026-06-01T21:00:00Z', 'night', 'dark', 'rgb(38, 62, 112)'],
  ];
  for (const [time, sky, theme, band] of cases) {
    await fresh(page, '/', time);
    const html = page.locator('html');
    await expect(html, time).toHaveAttribute('data-sky', sky);
    await expect(html, time).toHaveAttribute('data-theme', theme);
    await expect(page.locator('.site-footer'), time).toHaveCSS('background-color', band);
    await expect(page.locator('meta[name="theme-color"]'), time).toHaveAttribute(
      'content',
      theme === 'dark' ? '#0d1322' : '#fbf6f1',
    );
  }
});

test('a saved theme choice wins over the clock', async ({ page }) => {
  await fresh(page, '/', DAY);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: /theme/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // Dark page in the afternoon keeps the dark band rather than a daytime color.
  await expect(page.locator('.site-footer')).toHaveCSS('background-color', 'rgb(38, 62, 112)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-sky', 'morning');
});

test('an open page moves to the night theme when the hour turns', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-06-01T19:59:00Z') });
  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('theme'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.clock.runFor(2 * 60 * 1000);
  await expect(page.locator('html')).toHaveAttribute('data-sky', 'night');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('without JavaScript the device setting picks the theme', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(13, 19, 34)');
  await context.close();
});
