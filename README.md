# FantasyX Bot + Website Login

Two independent pieces sharing a Discord application, but not a database:

- **`src/`** — the Discord bot (`/link`, `/profile`, `/leaderboard`, `/standings`, `/match`).
  Runs as a long-lived process (a VPS, Railway, etc.) — not Vercel, since bots need
  a persistent connection that serverless platforms don't offer. Uses a local
  SQLite file via `better-sqlite3`.
- **`api/auth/`** — the website's "Continue with Discord" login, deployed on Vercel
  as serverless functions. Uses Turso (hosted SQLite) instead of a local file,
  since Vercel has no persistent disk.

A static website can send someone to Discord to log in, but it can never be the
thing that *finishes* the login — that step needs the Discord Client Secret,
which must never be visible in front-end code. `api/auth/callback.js` is that
one required server-side step.

## 1. Discord Developer Portal

1. https://discord.com/developers/applications → New Application (or your existing one).
2. **OAuth2 → General**: copy Client ID → `CLIENT_ID`, copy/reset Client Secret → `DISCORD_CLIENT_SECRET`.
3. Leave Redirects empty for now — you'll add the real URL in step 4, after Vercel gives you a domain.

## 2. Create a Turso database (free)

```bash
curl -sSfL https://get.tur.so/install.sh | bash
turso auth login
turso db create fantasyx
turso db show fantasyx --url            # → TURSO_DATABASE_URL
turso db tokens create fantasyx         # → TURSO_AUTH_TOKEN
```

## 3. Deploy to Vercel

1. Push this repo to GitHub.
2. https://vercel.com → New Project → import the repo. Vercel auto-detects the
   `api/` folder as serverless functions; no build config needed.
3. Project → Settings → Environment Variables, add:
   `CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `SESSION_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
   (leave `DISCORD_REDIRECT_URI` and `SITE_URL` for a moment — see step 4).
4. Deploy. Vercel gives you a domain like `https://fantasyx.vercel.app`.
5. Set `DISCORD_REDIRECT_URI=https://fantasyx.vercel.app/api/auth/callback` and
   `SITE_URL=https://fantasyx.vercel.app` in the same Environment Variables screen,
   then redeploy.
6. Back in the Discord Developer Portal → OAuth2 → Redirects, add that exact
   same callback URL and save.

## 4. Wire up the website

In `website/fantasyx-site.html`:

```js
const DISCORD_CLIENT_ID = 'YOUR_CLIENT_ID_HERE';          // same as CLIENT_ID above
const AUTH_CALLBACK = 'https://fantasyx.vercel.app/api/auth/callback';
```

Deploy this HTML file as part of the same Vercel project (drop it at the project
root as `index.html`, or keep it in `website/` and point Vercel's output
directory at that folder) so it's served from the same domain as `/api`.

Clicking "Continue with Discord" then: sends the user to Discord → Discord
redirects to `/api/auth/callback` → that function verifies it, upserts their
row in the Turso `accounts` table, sets a session cookie, and sends them back
to the site signed in.

## Still to build

- `/transfer` bot command (log a transfer + announce it) — started but not finished.
- The site currently shows sample data on Leagues/Transfers/Rankings; once there
  are real players and clubs, add `api/leaderboard.js`, `api/standings.js` etc.
  reading from Turso, and have the bot write to Turso too (instead of its local
  SQLite file) so both share one source of truth.
