import { db, user, visible, canEdit } from "../../db";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const d = db();
  try {
    const uid = await user(d);
    const owner = d.prepare("SELECT owner FROM media WHERE id=?").get(id);
    if (
      !owner ||
      !(
        canEdit(d, uid) ||
        d
          .prepare("SELECT 1 FROM users WHERE avatar=? AND active=1")
          .get("/media/" + id) ||
        uid === owner.owner ||
        visible(d).some(
          (s) =>
            s.image === "/media/" + id ||
            s.photos.some((p) => p.image === "/media/" + id),
        )
      )
    )
      return new Response(null, { status: 404 });
    const bytes = d.prepare("SELECT display FROM media WHERE id=?").get(id)!
      .display as Uint8Array;
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Disposition": "inline",
        Vary: "Cookie",
        "Cache-Control": "private, no-store",
      },
    });
  } finally {
    d.close();
  }
}
