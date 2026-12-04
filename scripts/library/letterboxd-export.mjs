import { safeUrl } from './text.mjs';

/**
 * Letterboxd's data export (letterboxd.com/settings/data/) lists every film marked watched.
 * The RSS feed only has diary entries, and the profile pages refuse automated requests,
 * so the export is the only free source for the full list. Michael adds the CSVs by hand
 * to src/data/library/letterboxd/.
 */

const LINK_HOSTS = ['boxd.it', 'letterboxd.com'];

/** RFC 4180 CSV: quoted fields, doubled quotes, commas and newlines inside quotes. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const source = String(text ?? '').replace(/^﻿/, '');
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  row.push(field);
  if (row.some((value) => value !== '')) rows.push(row);
  return rows;
}

function records(text) {
  const [header = [], ...rows] = parseCsv(text);
  const keys = header.map((key) => key.trim());
  return rows.map((row) => Object.fromEntries(keys.map((key, index) => [key, (row[index] ?? '').trim()])));
}

/** A key that matches the same film across the export and the RSS feed. */
export function filmKey(title, year) {
  return `${String(title ?? '').trim().toLowerCase()}|${year ?? ''}`;
}

/** Every watched film, newest first by the date it was marked watched. */
export function parseLetterboxdExport({ watched = '', ratings = '' } = {}) {
  const ratingFor = new Map();
  for (const row of records(ratings)) {
    const rating = Number(row.Rating);
    if (!Number.isFinite(rating) || rating <= 0 || rating > 5) continue;
    ratingFor.set(row['Letterboxd URI'], rating);
    ratingFor.set(filmKey(row.Name, row.Year), rating);
  }

  const seen = new Set();
  const films = [];
  for (const row of records(watched)) {
    const title = row.Name;
    const url = safeUrl(row['Letterboxd URI'], LINK_HOSTS);
    if (!title || !url) continue;
    const year = /^\d{4}$/.test(row.Year) ? Number(row.Year) : null;
    const key = filmKey(title, year);
    if (seen.has(key)) continue;
    seen.add(key);
    const film = {
      title,
      year,
      rating: ratingFor.get(row['Letterboxd URI']) ?? ratingFor.get(key) ?? null,
      url,
      added: /^\d{4}-\d{2}-\d{2}$/.test(row.Date) ? row.Date : null,
    };
    if (film.year == null) delete film.year;
    if (film.rating == null) delete film.rating;
    if (film.added == null) delete film.added;
    films.push(film);
  }

  return films.sort((a, b) => (b.added ?? '').localeCompare(a.added ?? '') || a.title.localeCompare(b.title));
}
