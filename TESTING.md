# Noetik 4 acceptance checks

Use a fresh local copy and fictional test accounts. Never clear a database containing work you want to keep.

## Local checks performed

- Built the Next application and ran the release server in an isolated directory.
- Started with 34 sample publications, including three live reviews with embedded galleries and five standalone galleries. Opened the homepage manager, changed the featured story and headline, and confirmed the reader banner updated.
- Saved and published a Turkish headline, checked the transliterated URL and custom HTML title and description. In a separate local simulation with a reserved example domain, checked the canonical, social title, linked data, verification token, sitemap inclusion and Studio exclusion.
- Verified the counter stayed empty before reader consent, incremented after permission, and stopped on withdrawal.
- Checked 155 internal page and asset URLs. Tested an archive with 250 additional entries and empty states. Checked widths at 390 pixels for the homepage, manager, article, gallery archive, calendar and notices.
- Removed demo content while preserving a non-demo story. Created a database backup, restored it into an empty directory, and confirmed a second restore refused to overwrite it.
- Checked local authentication, file upload and private photo access during development. These checks do not constitute a professional security audit.

## Checks to repeat before launch

1. On macOS Safari and your phone, review the longest articles, navigation, keyboard focus, consent options, gallery ordering and image descriptions. Test with a screen reader.
2. Invite a writer in a second browser, submit a new story, request edits, resubmit, then schedule it. Confirm the publication time and writer credits. Check access after account deactivation.
3. With the actual approved domain and HTTPS configuration, verify search ownership, structured data, redirects, social image previews, sitemap and robots. Measure page speed with real uploads.
4. Verify the hosting configuration, privacy notices and legal checklist against the actual services. Rehearse recovery on a separate machine and confirm originals and archived editions can be retrieved.

## 4.1 gallery checks

Chromium emulation at 320, 390, 430, 768 and 1366 CSS pixels. Checked reader home, album archive, live review and a 24-frame gallery made from repeated sample artwork in a disposable copy. Tested tap, next, wraparound, arrow keys, Escape and close. Also simulated a horizontal swipe at 390 pixels. Check on an actual iPhone before launch.

## 4.2 local checks

Started an isolated copy with bash demo.sh. Tested sign-in to the admin dashboard in Playwright WebKit and Chromium. Measured the Kırmızı Defter review's photo grid at 320, 390, 768 and 1200 CSS pixels. Three equal-width 4:3 thumbnails per row at each width. Checked the header, byline, footer, standalone gallery and viewer navigation. No physical Mac or phone was used. The normal database is separate.
