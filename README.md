# VJ Labs

Portfolio + Microtools for Vineeth John Abraham (VJ). Node.js + Express, yellow & black theme.

## Run

```powershell
npm install
npm start
```

Open http://localhost:3000. Use `npm run dev` to auto-restart on server changes.

## Pages

| Page | Path |
| --- | --- |
| Landing (headshot + intro) | `/` |
| Books (Technical / Non-Technical tabs) | `/books.html` |
| Idea2PoC (venture logos) | `/idea2poc.html` |
| Games | `/games.html` (Cricket Trumps + Flags are served locally from `public/games/`) |
| Blogs (Medium / Blogger tabs, fetched live by the server) | `/blogs.html` |
| Sign in / Sign up | `/login.html` |
| Microtools (anyone can browse; using a tool needs sign-in) | `/microtools/` |
| Short links (public redirect) | `/aka/<name>` |

## Editing content (no code changes needed)

- **`config/site.json`**
  - `readMoreUrl` — the "Read more about me" link on the landing page (currently `#`).
  - `books.technical` / `books.nontechnical` — titles, covers, links. Add `"cover"` URLs for the faith books when you have them.
  - `ventures` — Idea2PoC logos. Drop logo files into `public/assets/logos/` (`clinixpro.png`, `bookmyhour.png`, `amatya.png`, `skillsa2z.png`); until then a yellow monogram is shown.
  - `games` — game tiles.
- **`config/blogs.json`** — RSS feed URLs, plus fallback posts shown if a feed can't be read.
- **`config/microtools.json`** — the Microtools index.

## Adding a new Microtool

1. Create `public/microtools/<your-tool>/index.html` (copy `ping-whatsapp` as a starting point — it already has the theme, nav and back link).
2. Add an entry to `config/microtools.json`:
   ```json
   { "id": "my-tool", "name": "My Tool", "icon": "🔧", "desc": "What it does", "url": "/microtools/my-tool/" }
   ```

Anything under `/microtools/` is automatically login-protected by the server.
If a tool needs to store data, add an API route in `server.js` that uses `requireApi` and saves under `data/` keyed by `req.user.id` (see the contacts routes).

## Superadmin

Sign in with the username **superadmin** (the sign-in box accepts an email or a username).

Reset the password:

```powershell
node scripts/create-superadmin.js superadmin Superadmin "NewPassword"
```

Run `npm run create-admin` with no password to generate a random one (saved to `data/superadmin-credentials.txt`).
Superadmins see an extra **Admin** tool in Microtools (`/microtools/admin/`) to list accounts, change roles and delete accounts. Admins can't read other users' contacts.

## Games

All games are served locally from `public/games/<id>/` and open inside the site-themed player at `/games/play.html?g=<id>`.
Add a game by copying its folder into `public/games/` and adding an entry (`id`, `name`, `image`, `src`, `url`) to `games` in `config/site.json`.

## Accounts & data

- Users are stored in `data/users.json` (passwords hashed with scrypt).
- Each user's contacts are saved in their **own file**: `data/contacts/<userId>.json`. Users can only read their own file.
- Saved links: `data/links/<userId>.json`; LinkedIn drafts: `data/drafts/<userId>.json`.
- Short links: `data/shortlinks.json` maps each short name to its owner. Anyone with a short link can open it; deleting the link (or turning its short link off) makes `/aka/<name>` return 404.
- Sessions use an HMAC-signed, httpOnly cookie. The signing key is generated into `data/.secret`, or set `SESSION_SECRET` in the environment.
- Back up the `data/` folder — it is your database. It is git-ignored.

## Deploying

For rydelabs.xyz (cPanel → Setup Node.js App), follow **[DEPLOY.md](DEPLOY.md)**.

Any other Node host works too (Azure App Service, Render, Railway, a VM). Set `NODE_ENV=production` (enables secure cookies, so HTTPS is required) and optionally `SESSION_SECRET`, `PORT` and `DATA_DIR`. The host needs persistent disk for `data/`.
