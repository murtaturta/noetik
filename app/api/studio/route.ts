import { parsePlacement } from "../../placement";
import { parseSpotify } from "../../spotify";
import { slugify } from "../../snippet";
import {
  authKey,
  checkFields,
  checkRequest,
  imageFormat,
  MB,
  reject,
  reserve,
  validDate,
  validEmail,
} from "./guards";
import { sessionName, db, refresh, user, canEdit } from "../../db";
import { sections } from "../../stories";
import { effects, blank, Story, roles, types } from "../../model";
import { cookies } from "next/headers";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import sanitize from "sanitize-html";
import sharp from "sharp";
const error = (message: string) =>
  Response.json({ error: message }, { status: 400 });
const ok = (id = "") => Response.json({ id });
function hash(p: string, salt = randomBytes(24).toString("hex")) {
  return (
    salt +
    ":" +
    scryptSync(p, salt, 64, { N: 32768, maxmem: 67108864 }).toString("hex")
  );
}
export async function POST(req: Request) {
  const blocked = checkRequest(req);
  if (blocked) return blocked;
  const d = db();
  try {
    if (
      Number(req.headers.get("content-length")) > 16_384 &&
      (await user(d)) === undefined
    )
      return reject("Please sign in again.", 401);
    const data = await req.formData();
    const invalid = checkFields(data);
    if (invalid) return invalid;
    const val = (key: string) => String(data.get(key) ?? "");
    const action = val("action"),
      target = Number(val("target")),
      password = val("password"),
      jar = await cookies(),
      uid = await user(d);
    const editor = canEdit(d, uid),
      admin =
        uid !== undefined &&
        d.prepare("SELECT role FROM users WHERE id=?").get(uid)?.role ===
          "Admin";
    const email = val("email").trim().toLowerCase(),
      role = val("role"),
      name = val("name").trim(),
      code = val("code").trim();
    if (action === "logout") {
      d.prepare("DELETE FROM sessions WHERE token=?").run(
        jar.get(sessionName)?.value || "",
      );
      jar.delete(sessionName);
      return ok();
    }
    if (["setup", "join", "login"].includes(action)) {
      if (!validEmail(email) || password.length < 12 || password.length > 256)
        return error("Enter an email and a password of 12–256 characters.");
      const throttle = reserve(d, [
        ["local-auth", 50],
        [authKey(email), 8],
      ]);
      if (throttle) return throttle;
      d.exec("BEGIN IMMEDIATE");
      let id;
      if (action === "login") {
        const row = d
          .prepare("SELECT * FROM users WHERE email=? AND active=1")
          .get(email);
        const stored = String(row?.password || "");
        // Also perform the password derivation for unknown and inactive accounts.
        const calculated = hash(
          password,
          stored.split(":")[0] || "0".repeat(48),
        );
        if (
          !stored ||
          !timingSafeEqual(Buffer.from(stored), Buffer.from(calculated))
        )
          return reject("Check your email and password.", 401);
        id = Number(row!.id);
      } else {
        if (!name || name.length > 80) return error("Enter your display name.");
        let assigned = "Admin";
        if (action === "setup") {
          if (d.prepare("SELECT 1 FROM users").get())
            return error("Studio has already been set up.");
        } else {
          const invite = d
            .prepare(
              "SELECT role FROM invites WHERE token=? AND email=? AND expires>?",
            )
            .get(code, email, Date.now());
          if (!invite)
            return error(
              "Invitation invalid or expired. Check your email and code.",
            );
          assigned = String(invite.role);
          d.prepare("DELETE FROM invites WHERE token=?").run(code);
        }
        id = Number(
          d
            .prepare(
              "INSERT INTO users(email,name,password,role) VALUES(?,?,?,?)",
            )
            .run(email, name, hash(password), assigned).lastInsertRowid,
        );
      }
      const token = randomBytes(32).toString("hex");
      d.prepare("DELETE FROM studio_limits WHERE bucket=?").run(authKey(email));
      d.prepare("DELETE FROM sessions WHERE expires<=? OR token=?").run(
        Date.now(),
        jar.get(sessionName)?.value || "",
      );
      d.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
        token,
        id,
        Date.now() + 43200000,
      );
      d.exec("COMMIT");
      jar.set(sessionName, token, {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: 43200,
      });
      return ok();
    }
    if (uid === undefined) return reject("Please sign in again.", 401);
    if (
      ["invite", "cancel", "access", "link", "samples"].includes(action) &&
      !admin
    )
      return reject("Administrator access required.", 403);
    if (admin && action === "invite") {
      if (
        !roles.includes(role) ||
        !validEmail(email) ||
        d.prepare("SELECT 1 FROM users WHERE email=?").get(email)
      )
        return error("Choose a valid, unused email.");
      const token = randomBytes(24).toString("hex");
      d.prepare("INSERT OR REPLACE INTO invites VALUES(?,?,?,?)").run(
        token,
        email,
        role,
        Date.now() + 7 * 86400000,
      );
      return ok(token);
    }
    if (admin && action === "cancel") {
      d.prepare("DELETE FROM invites WHERE token=?").run(code);
      return ok();
    }
    if (
      admin &&
      action === "access" &&
      target !== uid &&
      roles.includes(role)
    ) {
      if (
        !Number.isSafeInteger(target) ||
        !["true", "false"].includes(val("active"))
      )
        return error("Select an account and access level.");
      d.exec("BEGIN IMMEDIATE");
      d.prepare("UPDATE users SET role=?,active=? WHERE id=?").run(
        role,
        +(val("active") === "true"),
        target,
      );
      d.prepare("DELETE FROM sessions WHERE uid=?").run(target);
      d.exec("COMMIT");
      return ok();
    }
    if (action === "profile") {
      const avatar = val("avatar");
      if (!name || name.length > 80 || !validEmail(email))
        return error("Enter your name and email.");
      if (
        avatar &&
        !d
          .prepare("SELECT 1 FROM media WHERE owner=? AND id=?")
          .get(uid, avatar.slice(7))
      )
        return error("Choose your uploaded portrait.");
      if (avatar && !avatar.startsWith("/media/"))
        return error("Invalid portrait.");
      if (
        d.prepare("SELECT 1 FROM users WHERE email=? AND id<>?").get(email, uid)
      )
        return error("That email is already registered.");
      d.prepare(
        "UPDATE users SET name=?,email=?,bio=?,avatar=? WHERE id=?",
      ).run(name, email, val("bio").slice(0, 1500), avatar, uid);
      return ok();
    }
    if (editor && action === "concert") {
      if (
        !val("artist").trim() ||
        !val("venue").trim() ||
        !validDate(val("day")) ||
        (val("id") && !/^[A-Za-z0-9_-]{1,100}$/.test(val("id")))
      )
        return error("Add the date, artist and venue.");
      d.prepare("INSERT OR REPLACE INTO concerts VALUES(?,?,?,?)").run(
        val("id") || randomUUID(),
        val("artist"),
        val("venue"),
        val("day"),
      );
      return ok();
    }
    if (editor && action === "remove") {
      d.prepare("DELETE FROM concerts WHERE id=?").run(val("id"));
      return ok();
    }
    if (admin && action === "link") {
      const url = val("url").trim();
      if (url) {
        if (!URL.canParse(url))
          return error("Enter a valid dashboard address.");
        const parsed = new URL(url);
        if (parsed.protocol !== "https:" || parsed.username || parsed.password)
          return error("Use an HTTPS address without credentials.");
      }
      d.prepare("INSERT OR REPLACE INTO links VALUES(?,?)").run(name, url);
      return ok();
    }
    if (editor && action === "homepage") {
      const config = parsePlacement(val("config"));
      d.prepare("INSERT OR REPLACE INTO options VALUES('homepage',?)").run(
        JSON.stringify(config),
      );
      return ok();
    }
    if (admin && action === "counting") {
      const on = val("show") === "true";
      d.exec("BEGIN IMMEDIATE");
      d.prepare("INSERT OR REPLACE INTO options VALUES('counting',?)").run(
        on ? "on" : "off",
      );
      if (!on) d.exec("DELETE FROM counts");
      d.exec("COMMIT");
      return ok();
    }
    if (admin && action === "purge") {
      d.exec(`BEGIN IMMEDIATE;
 DELETE FROM counts WHERE slug IN (SELECT json_extract(draft,'$.slug') FROM posts WHERE json_extract(draft,'$.sample')=1);
 DELETE FROM posts WHERE json_extract(draft,'$.sample')=1;
 DELETE FROM concerts WHERE id LIKE 'demo-%';
 UPDATE settings SET samples=0;
 COMMIT;`);
      return ok();
    }
    if (action === "samples" && admin) {
      d.prepare("UPDATE settings SET samples=?").run(+(val("show") === "true"));
      return ok();
    }
    if (action === "upload") {
      const file = data.get("file");
      if (!(file instanceof File) || !file.size || file.size > 20 * MB)
        return error("Choose a photo up to 20 MB.");
      const throttle = reserve(d, [[`upload:${uid}`, 80]]);
      if (throttle) return throttle;
      const bytes = Buffer.from(await file.arrayBuffer());
      const expected = imageFormat(bytes);
      if (!expected) return error("Choose JPEG, PNG or WebP.");
      const im = sharp(bytes, {
        limitInputPixels: 50_000_000,
        failOn: "warning",
      });
      const info = await im.metadata();
      if (
        info.format !== expected ||
        (info.pages || 1) > 1 ||
        !info.width ||
        !info.height
      )
        return error("Choose a still JPEG, PNG or WebP photo.");
      const display = await im
        .rotate()
        .resize({
          width: 2400,
          height: 2400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 92 })
        .toBuffer();
      if ((await user(d)) !== uid) return error("Session expired.");
      const id = randomUUID();
      d.prepare("INSERT INTO media VALUES(?,?,?,?)").run(
        id,
        uid,
        bytes,
        display,
      );
      return ok("/media/" + id);
    }
    if (
      ![
        "Draft",
        "Review",
        "Return",
        "Publish",
        "Schedule",
        "Unpublish",
      ].includes(action) ||
      (!editor && !["Draft", "Review"].includes(action))
    )
      return reject("Editor access required.", 403);
    refresh(d);
    const id = val("id"),
      row = d.prepare("SELECT * FROM posts WHERE id=?").get(id);
    if (
      id &&
      (!row ||
        (!editor &&
          (row.owner !== uid ||
            ["Review", "Scheduled"].includes(String(row.status)))))
    )
      return reject("This article is locked.", 403);
    if (row && row.version !== Number(val("version")))
      return reject("This story changed. Reload before editing.", 409);
    const prev: Story = row ? JSON.parse(String(row.draft)) : blank;
    const live: Story | null = row?.live ? JSON.parse(String(row.live)) : null;
    const section = Number(val("section")),
      author = editor ? Number(val("author")) : uid;
    if (
      !sections[section] ||
      section === 0 ||
      (!(author === 0 && prev.sample) &&
        !d.prepare("SELECT 1 FROM users WHERE id=?").get(author))
    )
      return error("Choose a section and author.");
    const title = val("title").trim(),
      image = val("image");
    if (!title || title.length > 180)
      return error("Add a title up to 180 characters.");
    if (
      image !== prev.image &&
      (!/^\/media\/[a-z0-9-]+$/.test(image) ||
        !d
          .prepare("SELECT 1 FROM media WHERE id=? AND (owner=? OR ?)")
          .get(image.replace(/^\/media\//, ""), uid, +editor))
    )
      return error("Choose a photo from your library.");
    if (
      !/^#[0-9a-f]{6}$/i.test(val("color")) ||
      !effects.includes(val("effect"))
    )
      return error("Invalid treatment.");
    const kind = val("kind"),
      photographer = Number(val("photographer"));
    if (
      !types.includes(kind) ||
      !Number.isSafeInteger(photographer) ||
      (photographer &&
        !d.prepare("SELECT 1 FROM users WHERE id=?").get(photographer))
    )
      return error("Choose a publication format and a valid photographer.");
    const rich = sanitize(val("rich"), {
      allowedTags: [
        "p",
        "div",
        "br",
        "strong",
        "b",
        "i",
        "em",
        "u",
        "h2",
        "h3",
        "blockquote",
        "ol",
        "ul",
        "li",
        "a",
      ],
      allowedAttributes: { a: ["href"] },
      allowedSchemes: ["https", "http"],
      allowProtocolRelative: false,
    });
    const ready = ["Publish", "Schedule", "Review"].includes(action);
    if (
      ready &&
      kind === "Live review" &&
      (!val("venue").trim() || !validDate(val("day")))
    )
      return error("Include a venue and concert date.");
    const photos = JSON.parse(val("photos") || "[]");
    if (!Array.isArray(photos) || photos.length > 24)
      return error("Add up to 24 additional photos.");
    const gallery = [];
    for (const photo of photos) {
      if (
        typeof photo?.image !== "string" ||
        (!/^\/media\/[a-z0-9-]+$/.test(photo.image) &&
          !(prev.sample && prev.photos.some((p) => p.image === photo.image))) ||
        typeof photo.alt !== "string" ||
        typeof photo.credit !== "string"
      )
        return error("Invalid photo.");
      if (
        !prev.photos.some((p) => p.image === photo.image) &&
        !d
          .prepare("SELECT 1 FROM media WHERE id=? AND (owner=? OR ?)")
          .get(photo.image.slice(7), uid, +editor)
      )
        return error("Select an available photo.");
      if (
        ["Publish", "Schedule", "Review"].includes(action) &&
        (!photo.alt.trim() ||
          !(photographer || photo.credit.trim() || val("credit").trim()))
      )
        return error("Add a credit and description to each additional photo.");
      gallery.push({
        image: photo.image,
        alt: photo.alt,
        credit: photo.credit,
      });
    }
    const key = id || randomUUID();
    const base = slugify(val("slug")) || slugify(title) || "story";
    let slug = prev.date ? prev.slug : base;
    if (
      !prev.date &&
      d
        .prepare(
          "SELECT 1 FROM posts WHERE id<>? AND (json_extract(draft,'$.slug')=? OR json_extract(live,'$.slug')=?)",
        )
        .get(key, slug, slug)
    )
      slug = base.slice(0, 90).replace(/-+$/, "") + "-" + key.slice(0, 8);
    if (
      prev.date &&
      (prev.kind === "Photo gallery") !== (kind === "Photo gallery")
    )
      return error(
        "A published URL must stay in its original collection. Create a new story for a format change.",
      );
    const parts = sanitize(rich, { allowedTags: [], allowedAttributes: {} })
        .trim()
        .split(/\n\s*\n/),
      text = parts.shift() || "";
    const due = action === "Schedule" ? Number(val("due")) : 0;
    if (action === "Schedule" && (!Number.isFinite(due) || due <= Date.now()))
      return error("Pick a future date and time.");
    const stamp = new Date(due || Date.now()).toISOString();
    const rawSpotify = val("spotify").trim();
    const parsedSpotify = rawSpotify ? parseSpotify(rawSpotify) : null;
    if (rawSpotify && !parsedSpotify)
      return error(
        "Enter a valid Spotify track, album, playlist or episode link.",
      );
    const s: Story = {
      ...prev,
      seoTitle: val("seoTitle").trim().slice(0, 180),
      description: val("description").trim().slice(0, 320),
      artist: val("artist").trim().slice(0, 120),
      genre: val("genre").trim().slice(0, 120),
      location: val("location").trim().slice(0, 120),
      tags: val("tags").trim().slice(0, 400),
      spotify: parsedSpotify ? parsedSpotify.canonicalUrl : "",
      priority: editor
        ? Math.max(0, Math.min(100, Number(val("priority")) || 0))
        : prev.priority || 0,
      kind,
      rich,
      photographer,
      venue: val("venue"),
      day: val("day"),
      external: val("external").trim(),
      photos: gallery,
      title,
      slug,
      url: (kind === "Photo gallery" ? "/photography/" : "/articles/") + slug,
      topic: val("topic"),
      author,
      section,
      tag: sections[section][1],
      image,
      credit: val("credit"),
      alt: val("alt"),
      effect: val("effect"),
      grain: val("grain") === "true",
      color: val("color"),
      text,
      body: parts,
      heading: val("heading"),
      intro: val("intro"),
      lead: editor ? val("lead") === "true" : prev.lead,
    };
    if (
      ["Publish", "Schedule", "Review"].includes(action) &&
      ((kind !== "Photo gallery" && (!text || !s.intro.trim())) ||
        !s.alt.trim() ||
        (!photographer && !s.credit.trim()))
    )
      return error("Include a summary, body, photo credit and alt text.");
    if (["Publish", "Schedule"].includes(action)) {
      s.date =
        live?.date || (row?.status !== "Scheduled" && prev.date) || stamp;
      s.updated = s.date !== stamp ? stamp : "";
    }
    const draft = JSON.stringify(s),
      status =
        (
          {
            Publish: "Published",
            Schedule: "Scheduled",
            Return: "Changes requested",
            Unpublish: "Draft",
          } as Record<string, string>
        )[action] || action;
    const published =
      action === "Publish"
        ? draft
        : action === "Unpublish"
          ? null
          : (row?.live ?? null);
    const note = editor ? val("note") : String(row?.note || "");
    if (row) {
      if (
        !d
          .prepare(
            "UPDATE posts SET owner=?,draft=?,live=?,status=?,note=?,version=version+1,due=? WHERE id=? AND version=?",
          )
          .run(
            author,
            draft,
            published,
            status,
            note,
            due,
            id,
            Number(row.version),
          ).changes
      )
        return error("Reload to see newer edits.");
    } else
      d.prepare("INSERT INTO posts VALUES(?,?,?,1,?,?,?,?)").run(
        key,
        author,
        status,
        draft,
        published,
        due,
        note,
      );
    return ok(key);
  } catch {
    return error("Could not save. Check the file format or reload Studio.");
  } finally {
    if (d.isTransaction) d.exec("ROLLBACK");
    d.close();
  }
}
