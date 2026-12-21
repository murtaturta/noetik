# Noetik Studio 4.2

## Yerel test hesabı

Eski sunucuyu Control+C ile durdur. ZIP dosyasını Desktop/mag içine aç. Terminalde aşağıdaki iki satırı çalıştır.

```bash
cd ~/Desktop/mag/noetik-phase4.2
bash demo.sh
```

[Studio](http://localhost:3000/studio) için **test@noetik.test** ve **Studio-42-Local!** kullan. Demo hesabı yönetici yetkili ve yalnızca ayrı test veritabanında geçerli. Kişisel veri veya özel içerik ekleme. Demo içeriği .noetik/test42.sqlite içinde kalır. Test hesabını herkese açık bir sunucuda kullanma.

Normal çalışmaya dönmek için Control+C ile durdurup `bash start.sh` çalıştır. Önceki hesabı ve yazıları taşımak istiyorsan normal sürümü ilk kez açmadan önce `bash restore.sh` çalıştır. Bu işlem önceki klasörün adının noetik-phase4.1 olduğunu varsayar. Normal veritabanı ve yedekler demo hesabından ayrıdır. Eski hesabın parolası değişmez.

## Run the regular version on your Mac

1. Stop the previous server in Terminal with Control+C. Keep the previous project folder.
2. Unzip this version into its own folder in Desktop/mag.
3. Open Terminal and run

```bash
cd ~/Desktop/mag/noetik-phase4.2
bash start.sh
```

**Optional migration before the first start.** To bring over the accounts, uploads and posts from a sibling folder named noetik-phase4.1, run `bash restore.sh` from the new folder **before** `bash start.sh`. Stop the previous server first. You can also supply a trusted database or backup path as the first argument. The script refuses to replace an existing database. It drops sessions and unused invitations in the copy. Sign in again with your existing password. For a clean test, skip migration.

Use Node.js 22.13+ or 24. The first run needs internet to install packages. Keep Terminal open. Visit [Studio](http://127.0.0.1:3000/studio) and open [the magazine](http://127.0.0.1:3000/) separately. Stop with Control+C.

## Try the editorial workflow

- Create the first admin account. Choose a display name, a test email like editor@noetik.test and a unique password of at least 12 characters. Keep the password handy. Local testing has no email or password recovery.
- In Team, invite a Writer using another address like writer@noetik.test. Copy the single-use code. Open Studio in a private window on the same Mac, select **I have an invitation** and use that address and code within seven days. No email is sent.
- Each person can edit their display name, bio and picture in Settings. Admins manage invitations, roles and access. Active members can appear on the local magazine. Admins can hide the sample stories in Settings.
- As the writer, choose **New content** and **Live review**. Add a headline, summary, body, cover, description and photographer. Add gallery photos, describe each and drag or use arrows to reorder. You can also create a standalone gallery. A guest byline or external credit can be entered without creating an account.
- Wait for **Draft saved** before navigating away. Ordinary titled drafts autosave after a short pause. Use manual controls for work in review or scheduled. Preview inside Studio, then submit for review.
- Back in the admin window, refresh and open **Review queue**. Editors and admins can return work, publish locally or schedule it. Scheduled content updates on a request after the due time. Check Articles and Photography for the same published review with its gallery.
- Use Editorial calendar for publication planning and Concerts for reader-facing dates.

## Photos and storage

Upload JPEG, PNG or WebP up to 20 MB each, with up to 24 gallery images plus a cover. The local database stores your originals and resized WebP copies for display. Homepage treatments leave the original intact.

A clean install starts a new local database. Keep the whole folder, including the hidden .noetik/editorial.sqlite file. From this folder run `bash backup.sh` to save a dated copy under .noetik/backups. Backups exclude sessions and invitation codes. Keep a private copy outside the project too.

## Phase 4.2

Photography and in-story galleries now use three equal columns on desktop and mobile. Open any tile for the full image. Swipe, use the arrow keys or tap the arrows. Escape closes the viewer. Common credits appear once and individual credits stay with the image. Hakkında links to Team, copyright, künye and editorial principles. İletişim remains directly accessible. KVKK links to the cookie notice.

## Phase 4

- Admins and editors can open **Homepage**. Select a featured story, then change its display headline and cover treatment without changing the article. Publish homepage applies it locally. The preview shows the planned selection. Columns, the latest Venue Spotlight and the concert calendar have permanent slots. Cover selection can use freshness, editorial priority and seven-day views. Latest and Photography have limits. Trending stays hidden until there are eligible views. The archive uses 10 stories per page.
- A clean installation contains 29 example articles including 3 reviews with galleries, 5 more standalone galleries, and 9 demo dates. These test layouts use the existing concept images. They are not news or licensed event coverage. In Settings, hide samples first or remove all with confirmation. Removal includes changes to samples. Use **New content** for real stories.
- **Search & sharing** shows advisory checks and editable previews. Add artist, genre, venue, location and tags. Suggested links appear when related published pieces exist. The article URL locks after publication. Duplicate slugs receive a suffix. The public site includes metadata, structured data, robots rules and a sitemap. Local indexing is disabled and the sitemap remains empty until an HTTPS NOETIK_SITE_URL is set. A future host can supply NOETIK_GOOGLE_VERIFICATION with the Search Console HTML tag token. Verify ownership manually after deployment. Search engines choose the final snippets.
- **Integrations** has an optional local counter. It starts off. Once enabled, use Cookie preferences at the foot of the reader site to opt in. Test on a real post you created. Samples are excluded. Performance shows article loads, including reloads, from consenting browsers during the last seven UTC dates. Turning the feature off clears active counts. Backups may retain previous data. External dashboards remain shortcuts. No AI calls, Google Analytics scripts or paid services.
- Changed or withdrawn published non-sample stories are copied into the local editions table. This helps with revision history. It is not an immutable legal archive. Keep independent backups of data, static assets and source. Restore into a new unstarted copy with `bash restore.sh "/absolute/path/to/backup.sqlite"`.

## Before a public launch

This build runs locally. No services are provisioned. Read SECURITY.md and LEGAL.md before hosting, including the Turkish press status question. Update the draft notices in app/stories.ts after confirming ownership, hosting, processing, consent and retention details. Remove samples and check usage rights. Test without demo material before indexing.

The simplest infrastructure for this version is one Node process with a persistent private disk for SQLite and photos, TLS, separate encrypted backups and restore drills. Avoid ephemeral storage. For multiple servers migrate the database and media to shared persistent services first. Decide on provider, data region and costs before any deployment. The Studio origin guard currently permits local HTTP only. Public hosting requires a reviewed HTTPS configuration, secured owner setup, account recovery, abuse controls and another security review. Never publish the hidden .noetik folder.
