import {
  db,
  testMode,
  user,
  refresh,
  entries,
  people,
  gigs,
  canEdit,
  samples,
  counting,
  placement,
  catalog,
} from "../db";
import Studio from "./studio";
export const dynamic = "force-dynamic";
export const metadata = { title: "Studio / Noetik" };
export default async function Page() {
  const d = db();
  try {
    const uid = await user(d);
    refresh(d);
    const me = uid ? people(d, true).find((m) => m.id === uid) : undefined;
    const admin = me?.role === "Admin";
    return (
      <Studio
        testMode={testMode}
        config={placement(d)}
        counting={!!me && counting(d)}
        verified={!!me && !!process.env.NOETIK_GOOGLE_VERIFICATION}
        stories={
          me
            ? catalog().list.map((x) => ({
                ...x,
                body: [],
                rich: "",
                text: "",
                heading: "",
              }))
            : []
        }
        setup={!d.prepare("SELECT 1 FROM users").get()}
        me={me}
        members={me ? people(d, admin) : []}
        posts={uid ? entries(d, uid) : []}
        demo={samples(d)}
        events={me ? gigs(d) : []}
        images={
          uid
            ? d
                .prepare(
                  "SELECT id FROM media WHERE owner=? OR ? ORDER BY rowid DESC",
                )
                .all(uid, +canEdit(d, uid))
                .map((x) => "/media/" + x.id)
            : []
        }
        invites={
          admin
            ? d
                .prepare("SELECT * FROM invites WHERE expires>?")
                .all(Date.now())
                .map((x) => ({
                  email: String(x.email),
                  role: String(x.role),
                  code: String(x.token),
                }))
            : []
        }
        links={
          me
            ? Object.fromEntries(
                d
                  .prepare("SELECT * FROM links")
                  .all()
                  .map((x) => [x.name, String(x.url)]),
              )
            : {}
        }
      />
    );
  } finally {
    d.close();
  }
}
