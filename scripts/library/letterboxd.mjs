import { cleanReview, decodeHtml, safeUrl, stripTags } from './text.mjs';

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

/**
 * Rows from the public activity page (letterboxd.com/ajax/activity-pagination/<user>/)
 * where a film was rated or marked watched without a diary entry. Diary rows are left
 * out because the RSS already has them.
 */
export function parseLetterboxdActivity(html) {
  const sections = String(html ?? '').split(/<section\b/i).slice(1);
  const rows = [];
  for (const section of sections) {
    const open = section.slice(0, section.indexOf('>'));
    if (!/activity-row/.test(open) || !/-basic/.test(open)) continue;
    const summary = section.match(/<p class="activity-summary">([\s\S]*?)<\/p/i)?.[1] ?? '';
    const target = summary.match(/<a href="\/film\/([a-z0-9-]+)\/"[^>]*class="target"[^>]*>([\s\S]*?)<\/a>/i);
    if (!target) continue;
    const verb = stripTags(summary.slice(0, summary.indexOf(target[0])).replace(/<a[\s\S]*?<\/a>/i, ''));
    if (!/^(rated|watched|rewatched|logged)$/i.test(verb)) continue;
    const half = Number(summary.match(/rated-(\d+)/)?.[1]);
    const loggedAt = section.match(/<time[^>]*datetime="([^"]+)"/i)?.[1];
    if (!loggedAt || !Number.isFinite(Date.parse(loggedAt))) continue;
    const row = {
      slug: target[1],
      title: stripTags(target[2]),
      rating: Number.isFinite(half) && half > 0 && half <= 10 ? half / 2 : null,
      loggedAt: new Date(loggedAt).toISOString(),
    };
    if (row.rating == null) delete row.rating;
    rows.push(row);
  }
  return rows;
}

/** Title and year from a film page's og:title, for example "Gladiator II (2024)". */
export function detailsFromFilmPage(html) {
  const title = decodeHtml(String(html ?? '').match(/<meta property="og:title" content="([^"]+)"/i)?.[1] ?? '');
  const match = title.match(/^(.*)\s\((\d{4})\)$/);
  if (!match) return null;
  return { title: match[1].trim(), year: Number(match[2]), poster: posterFromFilmPage(html) };
}

function slugOf(film) {
  return film?.url?.match(/^https:\/\/letterboxd\.com\/(?:[^/]+\/)?film\/([a-z0-9-]+)\/$/)?.[1] ?? null;
}

/**
 * Add films from the activity page that are not on the shelf yet. Each new film needs its
 * film page for the year, so a film whose page fails is skipped, never guessed.
 */
export async function addActivityFilms(films, rows, fetchPage = fetchFilmPage, limit = 10) {
  const known = new Set(films.map(slugOf).filter(Boolean));
  const added = [];
  for (const row of rows) {
    if (known.has(row.slug) || added.length >= limit) continue;
    known.add(row.slug);
    const url = `https://letterboxd.com/film/${row.slug}/`;
    let details = null;
    try {
      details = detailsFromFilmPage(await fetchPage(url));
    } catch (error) {
      console.log(`Letterboxd film page for ${row.slug} failed (${error.message}). Skipping activity films this run.`);
      break;
    }
    if (!details) continue;
    const film = {
      id: `letterboxd-activity-${row.slug}`,
      title: details.title,
      year: details.year,
      poster: details.poster,
      rating: row.rating,
      url,
      loggedAt: row.loggedAt,
    };
    if (!film.poster) delete film.poster;
    if (film.rating == null) delete film.rating;
    added.push(film);
  }
  return { films: sortFilms([...films, ...added]), added };
}

async function fetchActivity(username) {
  const response = await fetch(`https://letterboxd.com/ajax/activity-pagination/${username}/`, {
    headers: { Accept: 'text/html', 'User-Agent': UA },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.text();
}

/** Best effort: the RSS shelf stays as it is when the activity page cannot be read. */
async function withActivity(username, films) {
  let rows;
  try {
    rows = parseLetterboxdActivity(await fetchActivity(username));
  } catch (error) {
    console.log(`Letterboxd activity page failed (${error.message}). Using the diary only.`);
    return films;
  }
  const result = await addActivityFilms(films, rows);
  console.log(
    `Letterboxd activity: ${rows.length} rated or watched rows, ${result.added.length} new films${
      result.added.length ? ` (${result.added.map((film) => film.title).join(', ')})` : ''
    }.`,
  );
  return result.films;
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
    films: await withActivity(identity.username, await fillPosters(mergeFilms(films, kept))),
  };
}
