import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchGoodreads } from './goodreads.mjs';
import { fetchLetterboxd } from './letterboxd.mjs';
import { writeIfChanged } from './store.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const dataDir = resolve(root, 'src/data/library');

async function readPrevious(name) {
  try {
    return JSON.parse(await readFile(resolve(dataDir, name), 'utf8'));
  } catch {
    return null;
  }
}

async function syncFeeds() {
  const [reading, watching] = await Promise.all([
    readPrevious('reading.json').then(fetchGoodreads),
    readPrevious('watching.json').then(fetchLetterboxd),
  ]);
  const readingWrote = await writeIfChanged(resolve(dataDir, 'reading.json'), reading);
  const watchingWrote = await writeIfChanged(resolve(dataDir, 'watching.json'), watching);
  console.log(
    `${readingWrote ? 'Updated' : 'Unchanged'} reading (${reading.currentlyReading.length} current, ${reading.read.length} read, ${reading.wantToRead.length} want to read, source ${reading.source}).`,
  );
  console.log(
    `${watchingWrote ? 'Updated' : 'Unchanged'} watching (${watching.films.length} films, @${watching.username}).`,
  );
}

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    await syncFeeds();
  } catch (error) {
    console.error(error?.stack || error?.message || error);
    process.exit(1);
  }
}
