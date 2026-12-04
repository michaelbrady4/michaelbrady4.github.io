# Letterboxd export

The Letterboxd RSS feed only lists diary entries, and Letterboxd refuses automated requests for profile pages. To show every film marked watched, the library reads Letterboxd's own data export from this folder at build time.

1. Sign in to Letterboxd and open Settings, then Data, then Export your data.
2. Unzip the download.
3. Put `watched.csv` and `ratings.csv` in this folder and commit them. Leave the other files out.

Films already in the RSS diary are not repeated. Repeat the export when you mark older films as watched. New diary entries arrive through the nightly sync without it.
