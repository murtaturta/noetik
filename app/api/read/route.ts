import { counting, db, week } from "../../db";
export function POST(req: Request) {
  const origin = req.headers.get("origin"),
    host = req.headers.get("host");
  const slug = new URL(req.url).searchParams.get("article") || "";
  if (
    !host ||
    !origin ||
    new URL(req.url).protocol + "//" + host !== origin ||
    req.headers.get("x-noetik") !== "allow" ||
    !slug ||
    slug.length > 130
  )
    return new Response(null, { status: 403 });
  const d = db();
  try {
    if (counting(d)) {
      d.exec("BEGIN IMMEDIATE");
      d.prepare("DELETE FROM counts WHERE day<?").run(week());
      d.prepare(
        `INSERT INTO counts(day,slug,views) SELECT date('now'),?,1 WHERE EXISTS(SELECT 1 FROM posts WHERE json_extract(live,'$.slug')=? AND json_extract(live,'$.sample')=0) ON CONFLICT(day,slug) DO UPDATE SET views=views+1`,
      ).run(slug, slug);
      d.exec("COMMIT");
    }
    return new Response(null, { status: 204 });
  } finally {
    d.close();
  }
}
