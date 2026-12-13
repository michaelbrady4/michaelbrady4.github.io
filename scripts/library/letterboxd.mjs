import { cleanReview, decodeHtml, safeUrl } from './text.mjs';

const LINK_HOSTS = ['letterboxd.com', 'boxd.it'];
const POSTER_HOSTS = ['ltrbxd.com'];

export const LETTERBOXD_SHORT_URL = 'https://boxd.it/5EEPT';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function resolveLetterboxd(shortUrl = LETTERBOXD_SHORT_URL) {
  const response = await fetch(shortUrl, {
    redirect: 'manual',
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    signal: AbortSignal.timeout(20000),
  });
  const location = response.headers.get('location');
  if (!location) {
    throw new Error(`Letterboxd short link did not redirect (status ${response.status}).`);
  }
  const url = new URL(location, shortUrl);
  const username = url.pathname.split('/').filter(Boolean)[0];
  if (!username || username === 'film') {
    throw new Error(`Could not read a Letterboxd username from ${url.href}.`);
  }
  return {
    username,
    profileUrl: `https://letterboxd.com/${username}/`,
    feedUrl: `https://letterboxd.com/${username}/rss/`,
  };
}

function tag(item, name) {
  const match = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  if (!match) return '';
  return decodeHtml(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).trim();
}

function timeOrZero(value) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

/** The day a film counts as watched: its diary date, or the day it was logged. */
export function filmDay(film) {
  if (film?.watchedDate) return film.watchedDate;
  return typeof film?.loggedAt === 'string' ? film.loggedAt.slice(0, 10) : '';
}

/**
 * Newest first. A diary entry sorts by its watched date. A film rated or marked watched
 * without a diary entry sorts by the day it was logged. On the same day, the one logged
 * later comes first.
 */
export function sortFilms(films) {
  return [...films].sort((a, b) => {
    const byDay = filmDay(b).localeCompare(filmDay(a));
    if (byDay !== 0) return byDay;
    return timeOrZero(b.loggedAt) - timeOrZero(a.loggedAt);
  });
}

/**
 * The Movies tab: films from the year of the newest watch get full cards, and every older
 * diary film joins the export films in the collapsed list, newest first.
 */
export function shelveFilms(films, exportFilms = []) {
  const sorted = sortFilms(films);
  const year = filmDay(sorted[0]).slice(0, 4);
  const current = year ? sorted.filter((film) => filmDay(film).startsWith(year)) : sorted;
  const older = sorted
    .filter((film) => !current.includes(film))
    .map((film) => {
      const row = { title: film.title, year: film.year, rating: film.rating, url: film.url, added: filmDay(film) };
      for (const key of Object.keys(row)) if (row[key] == null || row[key] === '') delete row[key];
      return row;
    });
  const diaryKeys = new Set(sorted.map(keyOf));
  const rest = exportFilms.filter((film) => !diaryKeys.has(keyOf(film)));
  const earlier = [...older, ...rest].sort(
    (a, b) => (b.added ?? '').localeCompare(a.added ?? '') || a.title.localeCompare(b.title),
  );
  return { year, current, earlier };
}

export function parseLetterboxdRss(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
  const films = items
    .map((item) => {
      const title = tag(item, 'letterboxd:filmTitle');
      const url = safeUrl(tag(item, 'link'), LINK_HOSTS);
      if (!title || !url) return null;
      const year = Number(tag(item, 'letterboxd:filmYear'));
      const rating = Number(tag(item, 'letterboxd:memberRating'));
      const description = tag(item, 'description');
      const poster = description.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? '';
      const review = cleanReview(description.replace(/<img[^>]*>/gi, ' '));
      const guid = tag(item, 'guid') || url;
      const watched = tag(item, 'letterboxd:watchedDate');
      const published = timeOrZero(tag(item, 'pubDate'));
      const film = {
        id: guid,
        title,
        year: Number.isFinite(year) ? year : null,
        poster: poster ? safeUrl(decodeHtml(poster), POSTER_HOSTS) : null,
        rating: Number.isFinite(rating) && rating > 0 ? rating : null,
        review,
        url,
        watchedDate: /^\d{4}-\d{2}-\d{2}$/.test(watched) ? watched : null,
        loggedAt: published ? new Date(published).toISOString() : null,
      };
      if (film.year == null) delete film.year;
      if (!film.poster) delete film.poster;
      if (film.rating == null) delete film.rating;
      if (!film.review) delete film.review;
      if (!film.watchedDate) delete film.watchedDate;
      if (!film.loggedAt) delete film.loggedAt;
      return film;
    })
    .filter(Boolean);
  return sortFilms(films);
}

function keyOf(film) {
  return `${String(film?.title ?? '').trim().toLowerCase()}|${film?.year ?? ''}`;
}

/**
 * The RSS only holds the most recent diary entries. Keep every entry seen before,
 * so older films do not drop off the shelf. A fresh entry replaces the stored one
 * with the same id, which picks up edits to the rating or review. It also replaces a
 * stored film with the same title and year, so a film added by hand from the
 * Letterboxd activity page gives way to its diary entry once one is logged.
 */
export function mergeFilms(fresh, previous = []) {
  const byId = new Map();
  for (const film of previous ?? []) if (film?.id) byId.set(film.id, film);
  for (const film of fresh) {
    for (const [id, kept] of byId) {
      if (id !== film.id && id.startsWith('letterboxd-activity-') && keyOf(kept) === keyOf(film)) byId.delete(id);
    }
    byId.set(film.id, film);
  }
  return sortFilms([...byId.values()]);
}

/** The poster in a Letterboxd film page's JSON-LD block, on the ltrbxd image host. */
export function posterFromFilmPage(html) {
  const block = String(html ?? '').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
  if (!block) return null;
  try {
    const data = JSON.parse(block.replace(/\/\*[\s\S]*?\*\//g, '').trim());
    return safeUrl(data?.image, POSTER_HOSTS);
  } catch {
    return null;
  }
}

/**
 * Films added by hand from the activity page have no poster. Try their public film
 * pages once a night. Letterboxd may answer automated requests with a Cloudflare 403,
 * so the first failure stops the attempt and the films keep the plain tile.
 */
export async function fillPosters(films, fetchPage = fetchFilmPage, limit = 10) {
  let tries = 0;
  const filled = [];
  for (const film of films) {
    const slug = film.url?.match(/^https:\/\/letterboxd\.com\/film\/([a-z0-9-]+)\/$/)?.[1];
    if (film.poster || !slug || tries >= limit) {
      filled.push(film);
      continue;
    }
    tries += 1;
    let poster = null;
    try {
      poster = posterFromFilmPage(await fetchPage(film.url));
    } catch (error) {
      console.log(`Letterboxd film page for ${slug} failed (${error.message}). Skipping posters this run.`);
      tries = limit;
    }
    filled.push(poster ? { ...film, poster } : film);
  }
  return filled;
}

async function fetchFilmPage(url) {
  const response = await fetch(url, {
    headers: { Accept: 'text/html', 'User-Agent': UA },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.text();
}

export async function fetchLetterboxd(previous = null) {
  const identity = await resolveLetterboxd();
  const response = await fetch(identity.feedUrl, {
    headers: {
      Accept: 'application/rss+xml, application/xml, text/xml',
      'User-Agent': UA,
    },
    signal: AbortSignal.timeout(25000),
  });
  const xml = await response.text();
  if (!response.ok || !/<rss[\s>]/i.test(xml)) {
    throw new Error(`Letterboxd RSS was not available (status ${response.status}).`);
  }
  const films = parseLetterboxdRss(xml);
  if (films.length === 0) {
    throw new Error('Letterboxd RSS returned no films. Refusing to wipe the shelf.');
  }
  const kept = previous?.username === identity.username ? previous.films : [];
  return {
    username: identity.username,
    profileUrl: identity.profileUrl,
    films: await fillPosters(mergeFilms(films, kept)),
  };
}
