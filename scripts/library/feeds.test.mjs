import assert from 'node:assert/strict';
import test from 'node:test';
import { largerCover, parseGoodreadsRss, parseGoodreadsWidget } from './goodreads.mjs';
import { addActivityFilms, detailsFromFilmPage, fillPosters, parseLetterboxdActivity, mergeFilms, parseLetterboxdRss, posterFromFilmPage, sortFilms } from './letterboxd.mjs';
import { filmKey, parseCsv, parseLetterboxdExport } from './letterboxd-export.mjs';

const widget = String.raw`  var widget_code = '  <div class=\"gr_custom_each_container_read\">\n          <div class=\"gr_custom_book_container_read\">\n            <a title=\"Example\" href=\"https://www.goodreads.com/review/show/123?utm_source=custom_widget\"><img alt=\"Example\" src=\"https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1l/1._SX98_.jpg\" /><\/a>\n          <\/div>\n          <div class=\"gr_custom_rating_read\">\n            <span><img src=\"https://s.gr-assets.com/images/layout/gr_flat_red_star_active.png\" /><img src=\"https://s.gr-assets.com/images/layout/gr_flat_red_star_active.png\" /><img src=\"https://s.gr-assets.com/images/layout/gr_flat_red_star_inactive.png\" /><\/span>\n          <\/div>\n          <div class=\"gr_custom_title_read\">\n            <a href=\"https://www.goodreads.com/review/show/123?utm_source=custom_widget&amp;utm_medium=api\">Example Book<\/a>\n          <\/div>\n          <div class=\"gr_custom_author_read\">\n            by <a href=\"https://www.goodreads.com/author/show/1.Ada\">Ada Lovelace<\/a>\n          <\/div>\n          <div class=\"gr_custom_review_read\">\n            ★★ A short note.\n          <\/div>\n      <\/div>\n'
  var widget_div = document.getElementById('gr_custom_widget_read')
`;

test('parses a Goodreads widget and strips share params', () => {
  const [book] = parseGoodreadsWidget(widget);
  assert.equal(book.id, '123');
  assert.equal(book.title, 'Example Book');
  assert.equal(book.author, 'Ada Lovelace');
  assert.equal(book.rating, 2);
  assert.equal(book.review, 'A short note.');
  assert.equal(book.reviewUrl, 'https://www.goodreads.com/review/show/123');
  assert.equal(book.cover, largerCover('https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1l/1._SX98_.jpg'));
  assert.match(book.cover, /_SY475_/);
});

test('parses Goodreads RSS items', () => {
  const xml = `<?xml version="1.0"?><rss><channel><item>
    <title><![CDATA[Dune]]></title>
    <link>https://www.goodreads.com/review/show/55?utm_source=rss&amp;ref=nav</link>
    <author_name>Frank Herbert</author_name>
    <book_large_image_url>https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1l/2._SY160_.jpg</book_large_image_url>
    <user_rating>5</user_rating>
    <user_review><![CDATA[Still huge.]]></user_review>
  </item></channel></rss>`;
  const [book] = parseGoodreadsRss(xml);
  assert.equal(book.title, 'Dune');
  assert.equal(book.author, 'Frank Herbert');
  assert.equal(book.rating, 5);
  assert.equal(book.review, 'Still huge.');
  assert.equal(book.reviewUrl, 'https://www.goodreads.com/review/show/55');
});

test('parses Letterboxd items and skips the automatic watched line', () => {
  const xml = `<?xml version="1.0"?><rss><channel>
    <item>
      <title>Primetime, 2026</title>
      <link>https://letterboxd.com/michaelb4/film/primetime-2026/</link>
      <guid>letterboxd-review-1</guid>
      <letterboxd:filmTitle>Primetime</letterboxd:filmTitle>
      <letterboxd:filmYear>2026</letterboxd:filmYear>
      <letterboxd:memberRating>1.5</letterboxd:memberRating>
      <letterboxd:watchedDate>2026-10-22</letterboxd:watchedDate>
      <description><![CDATA[ <p><img src="https://a.ltrbxd.com/resized/poster.jpg"/></p> <p>Didn’t enjoy it</p> ]]></description>
    </item>
    <item>
      <link>https://letterboxd.com/michaelb4/film/jobs/</link>
      <letterboxd:filmTitle>Jobs</letterboxd:filmTitle>
      <letterboxd:filmYear>2013</letterboxd:filmYear>
      <letterboxd:memberRating>3.0</letterboxd:memberRating>
      <description><![CDATA[ <p><img src="https://a.ltrbxd.com/resized/jobs.jpg"/></p> <p>Watched on Sunday April 19, 2026.</p> ]]></description>
    </item>
  </channel></rss>`;
  const films = parseLetterboxdRss(xml);
  assert.equal(films.length, 2);
  assert.equal(films[0].title, 'Primetime');
  assert.equal(films[0].year, 2026);
  assert.equal(films[0].rating, 1.5);
  assert.equal(films[0].review, 'Didn’t enjoy it');
  assert.equal(films[0].poster, 'https://a.ltrbxd.com/resized/poster.jpg');
  assert.equal(films[0].watchedDate, '2026-10-22');
  assert.equal(films[1].review, undefined);
});

test('sorts films by watched date, newest first, and uses pubDate when watched date is missing', () => {
  const xml = `<?xml version="1.0"?><rss><channel>
    <item>
      <link>https://letterboxd.com/michaelb4/film/older/</link>
      <letterboxd:filmTitle>Older</letterboxd:filmTitle>
      <letterboxd:watchedDate>2026-01-02</letterboxd:watchedDate>
      <pubDate>Sat, 03 Jan 2026 12:00:00 +0000</pubDate>
    </item>
    <item>
      <link>https://letterboxd.com/michaelb4/film/newest/</link>
      <letterboxd:filmTitle>Newest</letterboxd:filmTitle>
      <letterboxd:watchedDate>2026-11-22</letterboxd:watchedDate>
      <pubDate>Mon, 01 Jan 2026 12:00:00 +0000</pubDate>
    </item>
    <item>
      <link>https://letterboxd.com/michaelb4/film/logged-only/</link>
      <letterboxd:filmTitle>Logged only</letterboxd:filmTitle>
      <pubDate>Wed, 15 Jul 2026 12:00:00 +0000</pubDate>
    </item>
  </channel></rss>`;
  const films = parseLetterboxdRss(xml);
  assert.deepEqual(
    films.map((film) => film.title),
    ['Newest', 'Logged only', 'Older'],
  );
  assert.equal(films[0].watchedDate, '2026-11-22');
  assert.equal(films[1].watchedDate, undefined);
  assert.equal(films[2].watchedDate, '2026-01-02');
  assert.equal(films[0].loggedAt, '2026-01-01T12:00:00.000Z');

  const tied = sortFilms([
    { title: 'Morning', watchedDate: '2026-05-01', loggedAt: '2026-05-01T08:00:00.000Z' },
    { title: 'Evening', watchedDate: '2026-05-01', loggedAt: '2026-05-01T20:00:00.000Z' },
  ]);
  assert.deepEqual(
    tied.map((film) => film.title),
    ['Evening', 'Morning'],
  );
});

test('puts films rated without a diary entry among diary films by the day they were logged', () => {
  const films = sortFilms([
    { title: 'Diary, last week', watchedDate: '2026-12-02' },
    { title: 'Rated only, yesterday', loggedAt: '2026-12-10T19:21:17.161Z' },
    { title: 'Diary, yesterday, logged late', watchedDate: '2026-12-10', loggedAt: '2026-12-11T02:36:13.053Z' },
    { title: 'Rated only, today', loggedAt: '2026-12-11T16:27:46.445Z' },
    { title: 'Undated' },
  ]);
  assert.deepEqual(
    films.map((film) => film.title),
    ['Rated only, today', 'Diary, yesterday, logged late', 'Rated only, yesterday', 'Diary, last week', 'Undated'],
  );
});

test('a diary entry replaces a film added by hand from the activity page', () => {
  const previous = [
    { id: 'letterboxd-activity-kingsman', title: 'Kingsman', year: 2014, loggedAt: '2026-12-10T19:42:14.407Z' },
    { id: 'letterboxd-review-9', title: 'Rewatched', year: 2000, watchedDate: '2025-01-01' },
  ];
  const fresh = [
    { id: 'letterboxd-review-10', title: 'Kingsman', year: 2014, watchedDate: '2026-12-10', review: 'Fun' },
    { id: 'letterboxd-review-11', title: 'Rewatched', year: 2000, watchedDate: '2026-06-01' },
  ];
  const films = mergeFilms(fresh, previous);
  assert.deepEqual(
    films.map((film) => film.id),
    ['letterboxd-review-10', 'letterboxd-review-11', 'letterboxd-review-9'],
  );
});

test('keeps diary films that have left the RSS and updates ones still in it', () => {
  const previous = [
    { id: 'a', title: 'Old', watchedDate: '2025-01-01', rating: 3 },
    { id: 'b', title: 'Edited', watchedDate: '2026-01-01', rating: 2 },
  ];
  const fresh = [
    { id: 'b', title: 'Edited', watchedDate: '2026-01-01', rating: 4 },
    { id: 'c', title: 'New', watchedDate: '2026-02-01' },
  ];
  const films = mergeFilms(fresh, previous);
  assert.deepEqual(
    films.map((film) => film.id),
    ['c', 'b', 'a'],
  );
  assert.equal(films[1].rating, 4);
  assert.deepEqual(
    mergeFilms(fresh).map((film) => film.id),
    ['c', 'b'],
  );
});

test('parses quoted CSV fields', () => {
  assert.deepEqual(parseCsv('\uFEFFa,b\r\n"x, y","say ""hi"""\n\n'), [
    ['a', 'b'],
    ['x, y', 'say "hi"'],
  ]);
});

test('reads every watched film from the Letterboxd export, with ratings', () => {
  const watched = [
    'Date,Name,Year,Letterboxd URI',
    '2024-01-02,"Glass Onion: A Knives Out Mystery",2022,https://boxd.it/aaaa',
    '2026-03-20,F1,2025,https://boxd.it/bbbb',
    '2024-01-02,Dune,2021,https://boxd.it/cccc',
    '2024-01-02,Dune,2021,https://boxd.it/cccc',
    '2024-01-03,Off Site,2020,https://evil.example/x',
    '2024-01-04,No Year,,https://boxd.it/dddd',
  ].join('\n');
  const ratings = [
    'Date,Name,Year,Letterboxd URI,Rating',
    '2026-03-20,F1,2025,https://boxd.it/bbbb,3.5',
    '2024-01-02,Dune,2021,https://boxd.it/other,4',
    '2024-01-02,Bad,2021,https://boxd.it/eeee,9',
  ].join('\n');
  const films = parseLetterboxdExport({ watched, ratings });
  assert.deepEqual(
    films.map((film) => film.title),
    ['F1', 'No Year', 'Dune', 'Glass Onion: A Knives Out Mystery'],
  );
  assert.deepEqual(films[0], { title: 'F1', year: 2025, rating: 3.5, url: 'https://boxd.it/bbbb', added: '2026-03-20' });
  assert.equal(films[1].year, undefined);
  assert.equal(films[2].rating, 4);
  assert.equal(films[3].rating, undefined);
  assert.equal(filmKey(' F1 ', 2025), 'f1|2025');
  assert.deepEqual(parseLetterboxdExport(), []);
});

test('reads a poster from a Letterboxd film page and only fills films without one', async () => {
  const page = `<html><script type="application/ld+json">
/* <![CDATA[ */
{"image":"https://a.ltrbxd.com/resized/film-poster/kingsman-0-600-0-900-crop.jpg","name":"Kingsman"}
/* ]]> */
</script></html>`;
  assert.equal(posterFromFilmPage(page), 'https://a.ltrbxd.com/resized/film-poster/kingsman-0-600-0-900-crop.jpg');
  assert.equal(posterFromFilmPage(page.replace('a.ltrbxd.com', 'evil.example')), null);

  const asked = [];
  const films = await fillPosters(
    [
      { id: 'a', title: 'Kingsman', url: 'https://letterboxd.com/film/kingsman-the-secret-service/' },
      { id: 'b', title: 'Has one', url: 'https://letterboxd.com/film/has-one/', poster: 'https://a.ltrbxd.com/x.jpg' },
      { id: 'c', title: 'Diary', url: 'https://letterboxd.com/michaelb4/film/diary/' },
    ],
    async (url) => {
      asked.push(url);
      return page;
    },
  );
  assert.deepEqual(asked, ['https://letterboxd.com/film/kingsman-the-secret-service/']);
  assert.match(films[0].poster, /kingsman/);
  assert.equal(films[2].poster, undefined);
});

test('stops trying film pages after the first failure', async () => {
  let calls = 0;
  const films = await fillPosters(
    [
      { id: 'a', title: 'One', url: 'https://letterboxd.com/film/one/' },
      { id: 'b', title: 'Two', url: 'https://letterboxd.com/film/two/' },
    ],
    async () => {
      calls += 1;
      throw new Error('status 403');
    },
  );
  assert.equal(calls, 1);
  assert.equal(films.length, 2);
  assert.equal(films[0].poster, undefined);
});

// Shaped like the real activity page on 11 Dec 2026, including Letterboxd's stray `</p">`.
const activity = `
<section data-activity-id="1" class="activity-row -basic"> <div class="table-activity-description"> <p class="activity-summary"> <a href="/michaelb4/" class="name"><strong>michaelb4</strong></a> <a href="/michaelb4/film/kingsman-the-secret-service/" class="target"> <span class="context"> watched and rated </span> Kingsman: The Secret Service </a> <span class="rating -tiny rated-5"> ★★½ </span> on Tuesday <span class="nobr">Nov 11, 2025</span> </p"> </div> <time datetime="2026-12-11T20:24:34.720Z" class="time timeago">on 2026-12-12</time> </section>
<section data-activity-id="2" class="activity-row -basic"> <div class="table-activity-description"> <p class="activity-summary"> <a href="/michaelb4/" class="name"><strong>michaelb4</strong></a> rated <a href="/film/gladiator-ii/" class="target">Gladiator II</a> <span class="rating -tiny rated-6"> ★★★ </span> </p"> </div> <time datetime="2026-12-11T16:27:46.445Z" class="time timeago">on 2026-12-12</time> </section>
<section data-activity-id="3" class="activity-row -review activity-my-review"> <p class="activity-summary"> <a href="/michaelb4/" class="name"><strong>michaelb4</strong></a> rated <a href="/film/gladiator-2000/" class="target">Gladiator</a></p> <time datetime="2026-12-11T02:36:13.053Z"></time></section>
<section data-activity-id="4" class="activity-row -basic"> <p class="activity-summary"> <a href="/michaelb4/" class="name"><strong>michaelb4</strong></a> added <a href="/film/dune/" class="target">Dune</a> to their watchlist</p> <time datetime="2026-12-09T10:00:00.000Z"></time></section>
`;

test('reads rated films from the activity page and skips diary, review, and watchlist rows', () => {
  assert.deepEqual(parseLetterboxdActivity(activity), [
    { slug: 'gladiator-ii', title: 'Gladiator II', rating: 3, loggedAt: '2026-12-11T16:27:46.445Z' },
  ]);
});

test('adds activity films with the year and poster from the film page, once', async () => {
  const page = `<meta property="og:title" content="Gladiator II (2024)" /><script type="application/ld+json">{"image":"https://a.ltrbxd.com/resized/g2.jpg"}</script>`;
  assert.deepEqual(detailsFromFilmPage(page), { title: 'Gladiator II', year: 2024, poster: 'https://a.ltrbxd.com/resized/g2.jpg' });
  const rows = parseLetterboxdActivity(activity);
  const shelf = [{ id: 'old', title: 'Club Kid', year: 2026, url: 'https://letterboxd.com/michaelb4/film/club-kid/', watchedDate: '2026-12-02' }];
  const { films, added } = await addActivityFilms(shelf, rows, async () => page);
  assert.equal(added.length, 1);
  assert.deepEqual(films[0], {
    id: 'letterboxd-activity-gladiator-ii',
    title: 'Gladiator II',
    year: 2024,
    poster: 'https://a.ltrbxd.com/resized/g2.jpg',
    rating: 3,
    url: 'https://letterboxd.com/film/gladiator-ii/',
    loggedAt: '2026-12-11T16:27:46.445Z',
  });
  const again = await addActivityFilms(films, rows, async () => page);
  assert.equal(again.added.length, 0);
  const failed = await addActivityFilms(shelf, rows, async () => {
    throw new Error('status 403');
  });
  assert.equal(failed.added.length, 0);
});
