# noetik.

Independent music & culture digital magazine and local-first editorial Studio — built with **Next.js 16.5**, **React 19**, **Node’s built-in `node:sqlite`** (WAL mode), and **Sharp**.

- **Repository:** https://github.com/murtaturta/noetik
- **Local Magazine:** http://127.0.0.1:3000/
- **Local Studio (CMS):** http://127.0.0.1:3000/studio

---

## 1. Quick Start for macOS (Terminal)

### Prerequisites
1. **Node.js 22.13+ or 24+** (includes built-in `node:sqlite`). Check in Terminal:
   ```bash
   node -v
   ```
   If not installed (or older than `22.13`), install Node.js 24 LTS from https://nodejs.org/en/download or with Homebrew:
   ```bash
   brew install node@24
   ```
2. **Git** (comes with Xcode Command Line Tools — run `git --version`; macOS will prompt to install if missing).

### First-time setup (clone from GitHub)
Open **Terminal** and run:
```bash
cd ~/Desktop
git clone https://github.com/murtaturta/noetik.git
cd noetik
```

### Option A — Run in Isolated Demo Mode (recommended for testing)
Demo mode creates an isolated SQLite database at `.noetik/test42.sqlite` pre-seeded with 29 sample articles, 5 standalone galleries, 9 demo concerts, 3 sample Spotify embeds, and a local demo admin account.

```bash
cd ~/Desktop/noetik
bash demo.sh
```

- Open the **Magazine**: http://127.0.0.1:3000/
- Open **Studio**: http://127.0.0.1:3000/studio
- **Demo login:** `test@noetik.test` / `Studio-42-Local!`
- **Stop the server:** Press `Control + C` in Terminal.

> **Important:** Stay on `http://127.0.0.1:3000` (don’t mix `localhost` and `127.0.0.1`, as Studio’s origin check and session cookie are host-bound). Never add personal/private data to the demo DB or expose the demo password on a public server.

### Option B — Run the Regular Editorial Version
Uses `.noetik/editorial.sqlite` (separate from demo). On first run, visit http://127.0.0.1:3000/studio to create the first Admin account.

```bash
cd ~/Desktop/noetik
bash start.sh
```

*(Optional migration from an older `noetik-phase4.1` sibling folder: stop the old server and run `bash restore.sh` **before** running `bash start.sh` for the first time.)*

---

## 2. Quick Start for Windows (PowerShell)

`demo.sh` and `start.sh` are macOS/Linux bash scripts. On Windows PowerShell:

```powershell
cd "$HOME\Desktop\noetik"
$env:NEXT_TELEMETRY_DISABLED = "1"
npm ci --include=dev --no-fund --no-audit

# Isolated demo mode
Remove-Item Env:NOETIK_SITE_URL -ErrorAction SilentlyContinue
$env:NOETIK_LOCAL_DEMO = "yes"
$env:NOETIK_TEST_PASSWORD = "Studio-42-Local!"
npm run dev
```

For the regular editorial database on Windows, omit `NOETIK_LOCAL_DEMO` and `NOETIK_TEST_PASSWORD` and run `npm run dev`.

---

## 3. Collaborator Git Workflow (macOS Terminal)

Always pull the latest changes before starting work, and **never** commit `.noetik/` (it is gitignored).

### Get the latest changes from `main`
```bash
cd ~/Desktop/noetik
git checkout main
git pull origin main
```

### Make changes on a branch (recommended)
```bash
# 1. Create a short descriptive branch
git checkout -b fix/my-change

# 2. Check TypeScript types before committing
npm run check

# 3. Review what changed
git status
git diff

# 4. Stage, commit, and push your branch
git add -A
git commit -m "feat: describe your change"
git push -u origin fix/my-change
```
Then open a Pull Request on https://github.com/murtaturta/noetik (or push directly to `main` if agreed).

### Useful Mac Terminal troubleshooting
```bash
# If dependencies changed after git pull:
npm ci --include=dev --no-fund --no-audit

# If port 3000 is already in use:
lsof -ti:3000 | xargs kill -9

# Reset ONLY the demo database to a clean state:
rm -f .noetik/test42.sqlite*
```

---

## 4. Editorial Workflow in Studio (`/studio`)

- **Roles & Invitations:** Admins invite Editors or Writers in **Team** (generates a single-use 7-day code; no email is sent). Contributors join via **I have an invitation** on `/studio`.
- **Creating Content:** Choose **New content** → `Article`, `Live review`, or `Photo gallery`.
  - **Autosave:** Titled drafts autosave after a short pause; wait for **Draft saved** before leaving.
  - **Cover & Treatments:** Upload JPEG, PNG, or WebP (up to 20 MB each; Sharp generates EXIF-stripped WebP display copies while keeping originals in SQLite). Choose `Original`, `Monochrome`, `Red duotone`, or `Custom tint` (+ optional `Grain`).
  - **Spotify Embed (optional):** Paste any `open.spotify.com` track, album, playlist, or episode URL (or `spotify:...` URI) under **Credits & filing → Spotify link (optional)**. Renders as a `152px` dark (`theme=0`) compact preview player at the top-left of the article hero spread (`352px` for albums/playlists).
  - **Galleries:** Up to 24 gallery images per post, rendered as a 3-column grid with a keyboard/touch lightbox viewer (`←`, `→`, `Escape`, swipe).
- **Review & Publishing:** Writers submit to **Review queue**; Editors/Admins can request changes, schedule a future publish time, or publish locally.
- **Homepage Curation:** Editors/Admins open **Homepage** to pick the Featured banner, override cover rotation / ranking weights (freshness, weekly views, priority), pin Latest slots, and reorder or hide homepage blocks.
- **Demo Content:** In **Settings**, Admins can hide samples or permanently purge all sample stories/concerts without affecting real posts.

---

## 5. Project Structure

```text
noetik/
├── app/
│   ├── (mag)/
│   │   ├── [...path]/page.tsx   # Articles, sections, photography, calendar, authors, topics, legal pages
│   │   ├── layout.tsx           # Magazine Header + Footer wrapper
│   │   └── page.tsx             # Homepage route
│   ├── api/
│   │   ├── read/route.ts        # Opt-in first-party 7-day view counter
│   │   └── studio/
│   │       ├── guards.ts        # Loopback host/origin checks, form & rate limits, image magic bytes
│   │       └── route.ts         # Studio POST API (auth, invites, uploads, posts, concerts, settings)
│   ├── studio/
│   │   ├── editor.tsx           # Article/gallery editor + Cover + Credits & Spotify + Search Assistant
│   │   ├── manager.tsx          # Homepage curation & live lineup preview
│   │   ├── search-assistant.tsx # SEO/social previews & related-link suggestions
│   │   └── studio.tsx           # Studio shell, dashboard, review queue, media, concerts, team, settings
│   ├── db.ts                    # SQLite schema (WAL mode), seed data, queries, edition archive trigger
│   ├── home.tsx                 # Homepage hero showreel (8s auto-advance + next-story slot) & blocks
│   ├── gallery.tsx              # 3-column contact sheet + accessible lightbox viewer
│   ├── site.tsx                 # Header (NOETIK. SVG wordmark, hover Articles menu), Footer, Search
│   ├── spotify.ts               # Strict Spotify URL/URI parser & embed URL builder
│   ├── spotify-embed.tsx        # Compact dark Spotify embed component
│   ├── placement.ts             # Homepage slot & scoring engine
│   ├── model.ts                 # TypeScript types & defaults
│   ├── stories.ts               # Base sample stories, sections, legal templates, Turkish titleLang helper
│   ├── demo.ts                  # Extended sample stories & demo concerts
│   └── *.css                    # Brand tokens (brand.css), global, homepage, inner pages, Studio styles
├── public/
│   ├── logo.svg                 # Crisp vector NOETIK. wordmark
│   └── *.webp                   # Paper/ink textures and concept sample artwork
├── demo.sh / start.sh           # macOS/Linux startup scripts
├── backup.sh / restore.sh       # Local SQLite backup & restore scripts
├── SECURITY.md                  # Local safeguards & pre-launch security checklist
├── LEGAL.md                     # Türkiye press law (5187), KVKK & copyright launch checklist
└── TESTING.md                   # Local acceptance checks
```

---

## 6. Backups & Restore (macOS/Linux)

Keep `.noetik/editorial.sqlite` private and backed up outside the repo:

```bash
# Create a dated backup under .noetik/backups/ (excludes sessions & invite codes)
bash backup.sh

# Restore into a fresh, unstarted copy of the repo (refuses to overwrite an existing DB)
bash restore.sh "/absolute/path/to/backup.sqlite"
```

---

## 7. Scripts & Verification

```bash
npm run dev     # Start Next.js dev server on 127.0.0.1:3000
npm run check   # TypeScript type check (tsc --noEmit)
npm run build   # Production build
npm run start   # Run production build on 127.0.0.1:3000
```

---

## 8. Before Public Launch

This build is currently configured for **local development**. Before deploying publicly:
1. Read [SECURITY.md](SECURITY.md) — update `app/api/studio/guards.ts` for HTTPS/proxy origins, enable `Secure` cookies, add account recovery/MFA, and disable first-run public setup.
2. Read [LEGAL.md](LEGAL.md) — verify Turkish press status (5187), update the draft notices in `app/stories.ts` (Künye, İletişim, KVKK, Cookies — including Spotify embed disclosure), and remove all demo content.
3. Set `NOETIK_SITE_URL` (HTTPS) only when ready for indexing (`robots.ts` and `sitemap.ts` stay closed until set).
4. Host on a persistent private disk (or migrate SQLite + media BLOBs to shared persistent storage) with encrypted backups. Never publish `.noetik/`.
