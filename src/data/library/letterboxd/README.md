# Letterboxd export

The Letterboxd RSS feed only lists diary entries, and Letterboxd refuses automated requests for profile pages. To show films watched before the diary, the library reads two files from Letterboxd's data export of 4 Dec 2026 at build time. This is a one-time backfill.

- `watched.csv`: every film marked watched (122).
- `ratings.csv`: the ratings for those films (114).

Films already in the RSS diary are not repeated. New films reach the site through the diary and the nightly sync, which keeps every diary entry it has seen. You only need a new export for a film you mark watched without a diary entry. To make one, open Settings, then Data, then Export your data on Letterboxd, and replace these two files. Leave the other files in the export out of the repo.
