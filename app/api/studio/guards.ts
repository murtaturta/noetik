import type { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";

const minutes = 5;
const period = minutes * 60_000;
export const MB = 1024 * 1024;

export function reject(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

// Studio is intentionally local. Trust neither forwarded hosts nor origins
// inferred from a URL supplied by the browser.
export function checkRequest(req: Request) {
  const host = req.headers.get("host") || "";
  const site = req.headers.get("sec-fetch-site");
  if (
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
    req.headers.get("origin") !== "http://" + host ||
    req.headers.get("x-noetik") !== "studio" ||
    (site !== null && site !== "same-origin")
  )
    return reject("Open Studio on this computer.", 403);
  if (!/^multipart\/form-data;/i.test(req.headers.get("content-type") || ""))
    return reject("Send a Studio form.", 415);
  const bytes = Number(req.headers.get("content-length"));
  if (!Number.isSafeInteger(bytes) || bytes <= 0)
    return reject("Send a form with a known size.", 411);
  if (bytes > 22 * MB) return reject("The form is too large.", 413);
}

export function checkFields(data: FormData) {
  const seen = new Set<string>();
  for (const [key, value] of data) {
    if (seen.size >= 100 || seen.has(key) || key.length > 64)
      return reject("Unexpected form fields.", 400);
    seen.add(key);
    if (typeof value !== "string") {
      if (key !== "file" || data.get("action") !== "upload")
        return reject("Unexpected attachment.", 400);
      continue;
    }
    const limit = ["rich", "body", "text", "photos"].includes(key)
      ? 500_000
      : 16_000;
    if (value.length > limit)
      return reject("Shorten the " + key + " field.", 413);
  }
}

export function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validDate(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(+parsed) && parsed.toISOString().startsWith(value);
}

// This instance listens only on loopback. An IP-based budget would treat
// every account as the same user. Keep a per-account and a local total instead.
export function authKey(email: string) {
  return "auth:" + createHash("sha256").update(email).digest("hex");
}

export function reserve(d: DatabaseSync, budgets: [string, number][]) {
  const now = Date.now();
  d.exec(`CREATE TABLE IF NOT EXISTS studio_limits (
    bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL
  )`);
  d.exec("BEGIN IMMEDIATE");
  try {
    d.prepare("DELETE FROM studio_limits WHERE expires<=?").run(now);
    for (const [bucket, max] of budgets) {
      const row = d
        .prepare("SELECT hits, expires FROM studio_limits WHERE bucket=?")
        .get(bucket);
      if (row && Number(row.hits) >= max) {
        const wait = Math.max(1, Math.ceil((Number(row.expires) - now) / 1000));
        d.exec("ROLLBACK");
        return Response.json(
          {
            error:
              "Too many attempts. Try again in " +
              Math.ceil(wait / 60) +
              " min.",
          },
          { status: 429, headers: { "Retry-After": String(wait) } },
        );
      }
      d.prepare(
        `INSERT INTO studio_limits(bucket,hits,expires) VALUES(?,1,?)
        ON CONFLICT(bucket) DO UPDATE SET hits=hits+1`,
      ).run(bucket, now + period);
    }
    d.exec("COMMIT");
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

// Screen bytes before invoking any decoder. Sharp still verifies the decoded
// format, dimensions and page count before making the public display copy.
export function imageFormat(bytes: Buffer) {
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
    return "png";
  if (
    bytes.subarray(0, 4).toString() === "RIFF" &&
    bytes.subarray(8, 12).toString() === "WEBP"
  )
    return "webp";
}
