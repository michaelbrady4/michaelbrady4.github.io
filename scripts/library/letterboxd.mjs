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

/** Newest watched date first. A missing watched date uses the RSS pubDate. */
export function sortFilms(films) {
  return [...films].sort((a, b) => {
    const aKey = a.watchedDate ? timeOrZero(`${a.watchedDate}T00:00:00Z`) : (a.publishedAt ?? 0);
    const bKey = b.watchedDate ? timeOrZero(`${b.watchedDate}T00:00:00Z`) : (b.publishedAt ?? 0);
    if (bKey !== aKey) return bKey - aKey;
    return (b.publishedAt ?? 0) - (a.publishedAt ?? 0);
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
      const film = {
        id: guid,
        title,
        year: Number.isFinite(year) ? year : null,
        poster: poster ? safeUrl(decodeHtml(poster), POSTER_HOSTS) : null,
        rating: Number.isFinite(rating) && rating > 0 ? rating : null,
        review,
        url,
        watchedDate: /^\d{4}-\d{2}-\d{2}$/.test(watched) ? watched : null,
        publishedAt: timeOrZero(tag(item, 'pubDate')),
      };
      if (film.year == null) delete film.year;
      if (!film.poster) delete film.poster;
      if (film.rating == null) delete film.rating;
      if (!film.review) delete film.review;
      if (!film.watchedDate) delete film.watchedDate;
      return film;
    })
    .filter(Boolean);
  return sortFilms(films).map(({ publishedAt, ...film }) => film);
}

/** The film slug in a Letterboxd link, such as "f1" in /michaelb4/film/f1/ or /film/f1/. */
export function filmSlug(url) {
  const match = String(url ?? '').match(/\/film\/([a-z0-9-]+)\//i);
  return match ? match[1].toLowerCase() : null;
}

/**
 * One page of a member's films grid (letterboxd.com/<user>/films/by/date/), newest added first.
 * This lists every film marked watched, not only diary entries, which is all the RSS feed has.
 */
export function parseLetterboxdGrid(html) {
  const blocks = html.split(/<li class="griditem"[^>]*>/).slice(1);
  const films = blocks
    .map((block) => {
      const attr = (name) => decodeHtml(block.match(new RegExp(`data-${name}="([^"]*)"`))?.[1] ?? '').trim();
      const slug = attr('item-slug').toLowerCase();
      const name = attr('item-name');
      if (!/^[a-z0-9-]+$/.test(slug) || !name) return null;
      const parts = name.match(/^(.*) \((\d{4})\)$/);
      const url = safeUrl(`https://letterboxd.com/film/${slug}/`, LINK_HOSTS);
      if (!url) return null;
      const rated = Number(block.match(/class="rating[^"]*\brated-(\d+)"/)?.[1]);
      const film = {
        slug,
        title: parts ? parts[1] : name,
        year: parts ? Number(parts[2]) : null,
        rating: Number.isFinite(rated) && rated > 0 ? rated / 2 : null,
        liked: /class="like liked-micro/.test(block),
        url,
      };
      if (film.year == null) delete film.year;
      if (film.rating == null) delete film.rating;
      if (!film.liked) delete film.liked;
      return film;
    })
    .filter(Boolean);
  const hasNext = /<a class="next" href="[^"]*\/page\/\d+\/"/.test(html);
  return { films, hasNext };
}

/** The poster from a film page's JSON-LD block. */
export function parseFilmPoster(html) {
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '';
  const image = ld.match(/"image"\s*:\s*"([^"]+)"/)?.[1]?.replace(/\\\//g, '/');
  return image ? safeUrl(decodeHtml(image), POSTER_HOSTS) : null;
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: { Accept: 'text/html', 'User-Agent': UA },
    signal: AbortSignal.timeout(25000),
  });
  return { ok: response.ok, status: response.status, text: await response.text() };
}

/** New poster lookups per run. Posters are kept between runs, so the rest fill in on later nights. */
export const POSTER_LOOKUPS_PER_RUN = 40;
const MAX_GRID_PAGES = 40;

/**
 * Every film on the member's profile. `known` maps a slug to a poster we already have.
 * Throws if the grid cannot be read, so the caller can keep the last good list.
 */
export async function fetchLetterboxdWatched(username, known = new Map()) {
  const films = [];
  for (let page = 1; page <= MAX_GRID_PAGES; page += 1) {
    const path = page === 1 ? '' : `page/${page}/`;
    const result = await fetchHtml(`https://letterboxd.com/${username}/films/by/date/${path}`);
    if (!result.ok) throw new Error(`Letterboxd films page ${page} returned status ${result.status}.`);
    const parsed = parseLetterboxdGrid(result.text);
    if (page === 1 && parsed.films.length === 0) throw new Error('Letterboxd films page had no films.');
    films.push(...parsed.films);
    if (!parsed.hasNext) break;
    await sleep(1000);
  }

  let lookups = 0;
  for (const film of films) {
    const poster = known.get(film.slug);
    if (poster) {
      film.poster = poster;
      continue;
    }
    if (lookups >= POSTER_LOOKUPS_PER_RUN) continue;
    lookups += 1;
    await sleep(800);
    const page = await fetchHtml(film.url).catch(() => null);
    if (!page?.ok) {
      console.log(`Stopped poster lookups at ${film.slug} (status ${page?.status ?? 'error'}).`);
      lookups = POSTER_LOOKUPS_PER_RUN;
      continue;
    }
    const found = parseFilmPoster(page.text);
    if (found) film.poster = found;
  }

  const seen = new Set();
  return films.filter((film) => !seen.has(film.slug) && seen.add(film.slug));
}

/** Posters already on file, by slug, from the last saved list and from the RSS films. */
export function knownPosters(previous, rssFilms = []) {
  const known = new Map();
  for (const film of previous?.watched ?? []) {
    if (film.slug && film.poster) known.set(film.slug, film.poster);
  }
  for (const film of rssFilms) {
    const slug = filmSlug(film.url);
    if (slug && film.poster && !known.has(slug)) known.set(slug, film.poster);
  }
  return known;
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
  let watched;
  try {
    watched = await fetchLetterboxdWatched(identity.username, knownPosters(previous, films));
  } catch (error) {
    watched = previous?.watched ?? [];
    console.log(`Kept the last Letterboxd films list (${watched.length} films). ${error.message}`);
  }
  return {
    username: identity.username,
    profileUrl: identity.profileUrl,
    films,
    watched,
  };
}
