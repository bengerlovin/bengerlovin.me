# TODO

## Now: get dev working on Vercel
- [x] `vercel login`, `vercel link`, set env vars for Preview (see `.env.example`)
- [x] Node 22 for dev via `engines` (project setting is still 18.x — switch it before going to prod)
- [x] Add a cat photo at `public/images/kitty.jpg` (EXIF/GPS stripped)
- [x] Goodreads to-read count works from Vercel (scraped from public profile; RSS feeds are gone)
- [ ] Spotify: stored refresh token is revoked (`invalid_grant`) — generate a new one with `user-read-recently-played`
- [ ] Push `dev` to GitHub (local git creds are for `careerbits`, which lacks access). Preview deployed via `vercel deploy` meanwhile
- [ ] Decide what the Claude link points to (currently claude.ai)

## Backlog
- [ ] **Cat sprite:** clicking the photo on /kitty spawns a pixel cat that runs across the header (2–4 frame sprite, honors prefers-reduced-motion)
- [ ] **Snapshot cron:** endpoint writes stats to Upstash Redis (Vercel Marketplace), then `res.revalidate('/')`
  - Vercel Cron on Hobby only runs once a day; use a GitHub Actions schedule for hourly Spotify logging
  - Spotify: log plays keyed by `played_at` so repeats don't double-count → real 30-day minutes + last-played track
  - Goodreads: snapshot the to-read count
- [ ] **Treat counter:** clicking her photo increments a Redis counter (rate-limited); show the real number on home
- [ ] **Claude count:** Claude Code `UserPromptSubmit` hook increments a counter via an authenticated endpoint
- [ ] Remove unused libs/deps (`lib/youtube.ts`, `lib/github-data.ts`, `googleapis`, `@octokit/core`, `spotify-web-api-node`) if they stay unused
- [ ] Consider upgrading Next 13.1 → current
