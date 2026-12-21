# Studio security and launch checklist

## Local testing

Keep Studio on your own computer. The first person to open an unconfigured copy can create its administrator account. Use the provided startup script and stay on one address, either 127.0.0.1 or localhost. Do not use a public tunnel or share the database.

- Studio checks the loopback host, exact browser origin, a custom request header and same-origin fetch metadata when available. It accepts multipart forms with a known length up to 22 MiB. Unauthenticated forms have a smaller limit.
- Passwords use salted scrypt. A local 5-minute window allows 8 attempts per email and 50 total for setup, login and joining. A successful sign-in clears the email counter. If Studio asks you to wait, try again after the displayed interval.
- Sessions expire after 12 hours. Studio sets an HttpOnly, SameSite=Strict cookie, replaces the current session on successful sign-in and revokes the target account's sessions when an administrator updates access. Invitations expire after seven days. Protect each unused code like a password.
- Writers can submit their own work. Editors and administrators can review submissions and publish, including photos from other team members. Rich text is filtered on the server. The browser policy blocks framing and embedded objects and restricts form submissions and base URLs.
- Each account can submit 80 uploads per 5-minute window. The server checks file signatures and decodes still JPEG, PNG or WebP images up to 20 MiB and 50 million pixels. It creates resized WebP copies without the original metadata. The media endpoint serves only display copies. Published images and active profile photos are public on the reader site.
- Original photos, account records, drafts and private notes remain in SQLite. Original photo metadata can include location information. The database and its backups are sensitive and are not encrypted by this application. Use encrypted storage and private backups. Keep the hidden .noetik directory out of any archives you share.

## Before any public deployment

1. Keep the development server private. Provision the owner before exposing any endpoint. Disable public first-run setup, configure an exact HTTPS origin and trusted proxy rules, and enable Secure cookies and HTTPS policy after testing TLS.
2. Add verified account recovery, verification for email changes, reauthentication for sensitive actions and multifactor authentication for privileged users. Protect active invitation and session tokens at rest.
3. Replace local-only limits with shared per-account and per-client protections. Enforce request sizes at the network boundary and add image processing concurrency limits, storage quotas and retention rules.
4. Maintain least-privilege storage and database permissions. Test a restore, restrict backup access, log administrative changes without secrets and prepare an incident response process.
5. Review dependency updates and run role, privacy, upload and publishing tests against a private staging environment. Extend the current partial content security policy with a tested nonce-based script policy. Review any new analytics or third-party scripts before enabling them.

This checklist records local safeguards and remaining work. It does not certify a deployed system.

## Guidance

- [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [OWASP cross-site request forgery prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP HTTP headers guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
