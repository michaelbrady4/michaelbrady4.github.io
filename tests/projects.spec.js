import { expect, test } from '@playwright/test';

const publicProjects = [
  {
    name: 'What We Watchin?',
    url: 'https://what-we-watchin.vercel.app',
    code: 'https://github.com/michaelbrady4/what-we-watchin',
  },
  {
    name: 'Valentine 2026',
    url: 'https://valentine-2026-green.vercel.app',
    code: 'https://github.com/michaelbrady4/valentine-2026',
  },
];

const privateProjects = [
  {
    name: 'Taste Notes',
    url: 'https://taste-notes-nine.vercel.app',
  },
  {
    name: "Vinnie's Wheel",
    url: 'https://vinnies-wheel.vercel.app',
  },
  {
    name: 'Lorémon',
    url: 'https://loremon.vercel.app',
  },
  {
    name: 'Wedding Website',
    url: 'https://byard-dacunto-wedding.vercel.app',
  },
];

function card(page, name) {
  return page.locator('.project-row', { has: page.getByRole('heading', { name, exact: true }) });
}

test('projects page lists live links and keeps private repos off GitHub', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  await expect(page.locator('.project-row')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'page');

  for (const project of publicProjects) {
    const item = card(page, project.name);
    await expect(item.locator('.project-description')).not.toBeEmpty();
    await expect(item.getByRole('link', { name: `Live site for ${project.name}` })).toHaveAttribute(
      'href',
      project.url,
    );
    await expect(item.getByRole('link', { name: `Code for ${project.name}` })).toHaveAttribute(
      'href',
      project.code,
    );
    await expect(item.getByText('Code is private', { exact: true })).toHaveCount(0);
  }

  for (const project of privateProjects) {
    const item = card(page, project.name);
    await expect(item).toHaveClass(/is-private/);
    await expect(item.locator('.project-description')).not.toBeEmpty();
    await expect(item.getByText('Code is private', { exact: true })).toBeVisible();
    await expect(item.getByRole('link', { name: `Live site for ${project.name}` })).toHaveAttribute(
      'href',
      project.url,
    );
    await expect(item.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(item.getByRole('link', { name: /Code/ })).toHaveCount(0);
  }

  const taste = card(page, 'Taste Notes');
  await expect(taste.getByRole('link', { name: 'Post about Taste Notes on X' })).toHaveAttribute(
    'href',
    'https://x.com/brady__michael/status/2132630380025131499',
  );
  await expect(card(page, 'Lorémon').getByRole('link', { name: /on X/ })).toHaveCount(0);

  const githubHrefs = await page.locator('a[href*="github.com"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  );
  expect(githubHrefs).toEqual([
    'https://github.com/michaelbrady4/what-we-watchin',
    'https://github.com/michaelbrady4/valentine-2026',
  ]);
});

test('homepage lists the same projects under Building', async ({ page }) => {
  await page.goto('/');
  const building = page.locator('section#building');
  await expect(building.getByRole('heading', { level: 2, name: 'Building' })).toBeVisible();
  await expect(building.locator('.project-row')).toHaveCount(6);
  await expect(building.locator('.project-row').first().getByRole('heading')).toHaveText('Taste Notes');
  await expect(building.getByRole('heading', { name: 'What We Watchin?' })).toBeVisible();
  await expect(building.getByRole('heading', { name: 'Lorémon' })).toBeVisible();
  await expect(building.getByRole('link', { name: 'Live site for Lorémon' })).toHaveAttribute('href', 'https://loremon.vercel.app');
  await expect(building.locator('a[href*="github.com/michaelbrady4/what-we-watchin"]')).toHaveCount(1);
  await expect(building.locator('a[href*="loremon"][href*="github.com"]')).toHaveCount(0);
  await expect(building.locator('a[href*="taste-notes"][href*="github.com"]')).toHaveCount(0);
  await expect(building.locator('a[href*="byard-dacunto"][href*="github.com"]')).toHaveCount(0);
});
