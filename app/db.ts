import { scryptSync, randomBytes } from "node:crypto";
import { demoStories, demoGigs } from "./demo";
import { parsePlacement } from "./placement";
export function placement(d: DatabaseSync) {
  return parsePlacement(
    String(
      d.prepare("SELECT value FROM options WHERE key='homepage'").get()
        ?.value || "{}",
    ),
  );
}
export function counting(d: DatabaseSync) {
  return (
    d.prepare("SELECT value FROM options WHERE key='counting'").get()?.value ===
    "on"
  );
}
export function week() {
  return new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
}
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { cookies } from "next/headers";
import { cache } from "react";
import { stories, sections } from "./stories";
import { blank, Story, Entry, Member, Gig } from "./model";

export const testMode =
  process.env.NOETIK_LOCAL_DEMO === "yes" && !process.env.NOETIK_SITE_URL;
export const sessionName = testMode ? "studioDemo42" : "studio31";
const sampleSpotify: Record<string, string> = {
  "radiohead-creep": "https://open.spotify.com/track/6b2oQwSGFkzsMtQruIWm2p",
  "slowdive-paris": "https://open.spotify.com/track/38ZKbVHXf2HcJ0KyIc92FW",
  "three-songs": "https://open.spotify.com/track/2fuPt7hvDeEv8JmcyxwQEu",
};
function demoCredits(s: Story): Story {
  if (!s.sample) return s;
  const number = Array.from(s.slug).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) % 997,
    0,
  );
  const isPlaceholder = (v: string) =>
    !v || /^Noetik (· illustrative demo artwork|concept artwork)$/i.test(v);
  return {
    ...s,
    spotify: s.spotify || sampleSpotify[s.slug] || "",
    external: s.external || (s.author ? "" : "Writer" + (1 + (number % 6))),
    credit:
      !s.photographer && isPlaceholder(s.credit)
        ? "Photographer" + (1 + (number % 4))
        : s.credit,
    photos: s.photos.map((p) =>
      isPlaceholder(p.credit) ? { ...p, credit: "" } : p,
    ),
  };
}
export function db() {
  mkdirSync(".noetik", { recursive: true, mode: 0o700 });
  const d = new DatabaseSync(
    testMode ? ".noetik/test42.sqlite" : ".noetik/editorial.sqlite",
  );
  d.exec(`PRAGMA journal_mode=WAL;
 PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,password TEXT,email TEXT UNIQUE,name TEXT,role TEXT,bio TEXT DEFAULT '',avatar TEXT DEFAULT '',active INTEGER DEFAULT 1);
 CREATE TABLE IF NOT EXISTS invites(token TEXT PRIMARY KEY,email TEXT UNIQUE,role TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS concerts(id TEXT PRIMARY KEY,artist TEXT,venue TEXT,day TEXT);
 CREATE TABLE IF NOT EXISTS links(name TEXT PRIMARY KEY,url TEXT);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
 CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,owner INTEGER,original BLOB,display BLOB);
 CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,owner INTEGER,status TEXT,version INTEGER,draft TEXT,live TEXT,due INTEGER,note TEXT);
 CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,samples INTEGER);
 INSERT OR IGNORE INTO settings VALUES(1,1);`);
  d.exec(`CREATE TABLE IF NOT EXISTS options(key TEXT PRIMARY KEY,value TEXT);
 CREATE TABLE IF NOT EXISTS counts(day TEXT,slug TEXT,views INTEGER,PRIMARY KEY(day,slug));
 CREATE TABLE IF NOT EXISTS editions(post TEXT,version INTEGER,stored TEXT,content TEXT,PRIMARY KEY(post,version));
 CREATE TRIGGER IF NOT EXISTS archive_public BEFORE UPDATE ON posts
 WHEN old.live IS NOT NULL AND old.live IS NOT new.live AND json_extract(old.live,'$.sample')=0
 BEGIN INSERT OR IGNORE INTO editions VALUES(old.id,old.version,datetime('now'),old.live); END;`);
  if (
    testMode &&
    process.env.NOETIK_TEST_PASSWORD &&
    !d.prepare("SELECT 1 FROM users LIMIT 1").get()
  ) {
    const salt = randomBytes(24).toString("hex");
    const digest = scryptSync(process.env.NOETIK_TEST_PASSWORD, salt, 64, {
      N: 32768,
      maxmem: 67108864,
    }).toString("hex");
    d.prepare(
      "INSERT OR IGNORE INTO users(password,email,name,role) VALUES(?,?,?,?)",
    ).run(salt + ":" + digest, "test@noetik.test", "Test Admin", "Admin");
  }
  if (!d.prepare("SELECT 1 FROM options WHERE key='phase4'").get()) {
    d.exec("BEGIN IMMEDIATE");
    if (
      d.prepare("INSERT OR IGNORE INTO options VALUES('phase4','1')").run()
        .changes
    ) {
      if (!d.prepare("SELECT 1 FROM posts LIMIT 1").get()) {
        d.prepare("INSERT OR IGNORE INTO concerts VALUES(?,?,?,?)").run(
          "demo-5sos",
          "[Demo] 5 Seconds of Summer",
          "KüçükÇiftlik Park · İstanbul",
          "2027-07-13",
        );
        stories.forEach((s, i) => {
          const v = JSON.stringify({
            ...blank,
            ...s,
            topic: s.topic || "Music",
            section: [8, 7, 1, 5, 6, 2, 3, 8, 4][i],
            image: "/" + s.image + ".webp",
            alt: s.tag + " artwork",
            credit: "Noetik concept artwork",
            sample: true,
          });
          d.prepare(
            "INSERT OR IGNORE INTO posts VALUES(?,?,'Published',1,?,?,0,'')",
          ).run(s.slug, s.author, v, v);
        });
      }
      d.exec("UPDATE OR IGNORE concerts SET id='demo-5sos' WHERE id='demo'");
      for (const g of demoGigs)
        d.prepare("INSERT OR IGNORE INTO concerts VALUES(?,?,?,?)").run(
          g.id,
          g.artist,
          g.venue,
          g.day,
        );
      for (const sample of demoStories) {
        const v = JSON.stringify(sample);
        d.prepare(
          "INSERT OR IGNORE INTO posts VALUES(?,0,'Published',1,?,?,0,'')",
        ).run(sample.slug, v, v);
      }
    }
    d.exec("COMMIT");
  }
  return d;
}
export function refresh(d: DatabaseSync) {
  d.prepare(
    "UPDATE posts SET live=draft,status='Published',due=0,version=version+1 WHERE status='Scheduled' AND due<=?",
  ).run(Date.now());
}
export async function user(d: DatabaseSync) {
  const token = (await cookies()).get(sessionName)?.value || "";
  return d
    .prepare(
      "SELECT uid FROM sessions JOIN users ON users.id=uid WHERE active=1 AND token=? AND expires>?",
    )
    .get(token, Date.now())?.uid as number | undefined;
}
export function samples(d: DatabaseSync) {
  return !!d.prepare("SELECT samples FROM settings").get()?.samples;
}
export function entries(d: DatabaseSync, uid: number) {
  return d
    .prepare(
      "SELECT id,owner,status,version,draft,live IS NOT NULL as live,due,note FROM posts WHERE owner=? OR ? ORDER BY rowid DESC",
    )
    .all(uid, +canEdit(d, uid))
    .map((r) => ({
      ...r,
      draft: demoCredits(JSON.parse(String(r.draft))),
      live: !!r.live,
    })) as Entry[];
}
export function visible(d: DatabaseSync) {
  refresh(d);
  const demo = samples(d);
  const views = new Map(
    counting(d)
      ? d
          .prepare(
            "SELECT slug,sum(views) AS n FROM counts WHERE day>=? GROUP BY slug",
          )
          .all(week())
          .map((x) => [String(x.slug), Number(x.n)] as const)
      : [],
  );
  return d
    .prepare(
      "SELECT live FROM posts WHERE live IS NOT NULL ORDER BY rowid DESC",
    )
    .all()
    .map((r) => demoCredits(JSON.parse(String(r.live)) as Story))
    .filter((s) => demo || !s.sample)
    .map((s) => ({ ...s, views: views.get(s.slug) || 0 }))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
export const catalog = cache(() => {
  const d = db();
  try {
    const members = people(d),
      events = gigs(d),
      demo = samples(d);
    const list = visible(d).map((s) => ({
      ...s,
      byline:
        s.external || members.find((m) => m.id === s.author)?.name || "Noetik",
      credit: members.find((m) => m.id === s.photographer)?.name || s.credit,
    }));
    const groups = sections.map(
      ([key, name, idx]) =>
        [
          key,
          name,
          list.flatMap((s, i) =>
            (key === "articles" && s.kind !== "Photo gallery") ||
            (s.kind === "Live review" && ["live", "reviews"].includes(key)) ||
            s.section === sections.findIndex((x) => x[0] === key) ||
            idx.some((j) => stories[j].slug === s.slug)
              ? [i]
              : [],
          ),
        ] as [string, string, number[]],
    );
    return { list, groups, members, events, demo };
  } finally {
    d.close();
  }
});

export function people(d: DatabaseSync, admin = false) {
  return d
    .prepare(
      "SELECT id,name,role,bio,avatar,active" +
        (admin ? ",email" : "") +
        " FROM users ORDER BY id",
    )
    .all()
    .map((x) => ({ ...x })) as Member[];
}
export function canEdit(d: DatabaseSync, id?: number) {
  return (
    id !== undefined &&
    !!d
      .prepare(
        "SELECT 1 FROM users WHERE id=? AND active=1 AND role IN ('Admin','Editor')",
      )
      .get(id)
  );
}
export function gigs(d: DatabaseSync) {
  return d
    .prepare(
      "SELECT * FROM concerts WHERE ? OR id NOT LIKE 'demo-%' ORDER BY day",
    )
    .all(+samples(d))
    .map((x) => ({ ...x })) as Gig[];
}
