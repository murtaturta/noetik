"use client";
import { useState, useEffect, FormEvent } from "react";
import {
  LayoutDashboard,
  Files,
  Images,
  Image,
  CalendarDays,
  CalendarClock,
  ClipboardCheck,
  Users,
  Settings,
  ChartNoAxesCombined,
  Plug,
  LogOut,
  Plus,
  ArrowUpRight,
  Menu,
  Check,
} from "lucide-react";
import { Gig, Member, Entry, roles, Story } from "../model";
import { clean, sections } from "../stories";
import Manager from "./manager";
import type { Placement } from "../placement";
import Editor from "./editor";
import "./studio.css";
type Props = {
  testMode: boolean;
  config: Placement;
  stories: Story[];
  counting: boolean;
  verified: boolean;
  me?: Member;
  setup: boolean;
  posts: Entry[];
  images: string[];
  members: Member[];
  events: Gig[];
  demo: boolean;
  invites: { email: string; role: string; code: string }[];
  links: Record<string, string>;
};
const navigation = [
  "Dashboard",
  "Articles",
  "Galleries",
  "Media library",
  "Review queue",
  "Homepage",
  "Editorial calendar",
  "Concerts",
  "Performance",
  "Integrations",
  "Team",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Files,
  Images,
  Image,
  ClipboardCheck,
  LayoutDashboard,
  CalendarClock,
  CalendarDays,
  ChartNoAxesCombined,
  Plug,
  Users,
  Settings,
];
const status = ["Draft", "Review", "Scheduled", "Published"];
const services = [
  "Google Analytics",
  "Search Console",
  "Microsoft Clarity",
  "Instagram Insights",
  "Google Drive",
  "Google Calendar",
];
export async function request(
  action: string,
  fields: Record<string, unknown> = {},
) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields))
    fd.set(k, v instanceof File ? v : String(v));
  fd.set("action", action);
  const res = await fetch("/api/studio", {
    method: "POST",
    headers: { "X-Noetik": "studio" },
    body: fd,
  });
  const body = await res.json();
  if (!res.ok) throw Error(body.error);
  return body.id as string;
}
function fields(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
export default function Studio({
  testMode,
  me,
  config,
  stories,
  counting,
  verified,
  setup,
  posts,
  images,
  members,
  events,
  demo,
  invites,
  links,
}: Props) {
  const [page, setPage] = useState("Dashboard"),
    [join, setJoin] = useState(false),
    [message, msg] = useState(""),
    [busy, wait] = useState(false),
    [open, menu] = useState(false);
  const [q, search] = useState(""),
    [filter, choose] = useState(""),
    [author, by] = useState(""),
    [category, section] = useState(""),
    [current, edit] = useState<Entry>(),
    [avatar, portrait] = useState(me?.avatar || ""),
    [concert, change] = useState<Gig>(),
    [photo, view] = useState("");

  const admin = me?.role === "Admin",
    manager = admin || me?.role === "Editor";
  const name = (n: number) => members.find((x) => x.id === n)?.name || "Noetik";
  useEffect(() => {
    const tab = new URLSearchParams(location.search).get("tab");
    if (tab && navigation.includes(tab) && (manager || tab !== "Homepage"))
      setPage(tab);
    if (location.hash === "#join") setJoin(true);
  }, []);
  function go(tab: string, e?: Entry) {
    if (
      ["Editor", "Homepage"].includes(page) &&
      document.querySelector("[data-dirty=true]") &&
      !confirm("Leave this edit and discard unsaved changes?")
    )
      return;
    if (page === "Editor") {
      location.replace("/studio?tab=" + encodeURIComponent(tab));
      return;
    }
    edit(e);
    setPage(tab);
    search("");
    choose("");
    by("");
    section("");
    msg("");
    menu(false);
    window.scrollTo(0, 0);
    history.replaceState(
      null,
      "",
      "/studio?tab=" + encodeURIComponent(tab === "Editor" ? "Articles" : tab),
    );
  }
  async function run(
    action: string,
    data: Record<string, unknown> = {},
    tab = page,
  ) {
    if (busy) return;
    wait(true);
    msg("");
    try {
      const id = await request(action, data);
      if (action === "upload" && tab === "Settings") {
        portrait(id);
        return;
      }
      location.replace("/studio?tab=" + encodeURIComponent(tab));
    } catch (e) {
      msg((e as Error).message);
    } finally {
      wait(false);
    }
  }
  if (!me)
    return (
      <main className="studio auth">
        <div className="poster">
          <img src="/logo.webp" alt="Noetik" />
        </div>
        <form
          onSubmit={(e) =>
            run(
              setup ? "setup" : join ? "join" : "login",
              fields(e),
              "Dashboard",
            )
          }
        >
          <div className="kicker">Noetik / Studio</div>
          <h1>
            {setup ? "Set up Studio" : join ? "Join the team" : "Sign in"}
          </h1>
          {testMode && (
            <p>Local demo · test@noetik.test · Test password in Terminal</p>
          )}
          {setup && (
            <p>Create the first administrator account on this device.</p>
          )}
          {join && !setup && (
            <label>
              Invitation code
              <input name="code" required />
            </label>
          )}
          {(setup || join) && (
            <label>
              Display name
              <input name="name" maxLength={80} required />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              defaultValue={testMode && !join ? "test@noetik.test" : ""}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              minLength={12}
              required
              placeholder="At least 12 characters"
            />
          </label>
          <button className="primary" disabled={busy}>
            {setup
              ? "Create admin account"
              : join
                ? "Accept invitation"
                : "Sign in"}
          </button>
          {!setup && (
            <button
              type="button"
              onClick={() => {
                setJoin(!join);
                msg("");
              }}
            >
              {join ? "Back to sign in" : "I have an invitation"}
            </button>
          )}
          {message && <p role="alert">{message}</p>}
        </form>
      </main>
    );
  const filtered = posts.filter(
    ({ draft: s, status }) =>
      (page !== "Galleries" ||
        s.kind === "Photo gallery" ||
        s.photos.length > 0) &&
      (page !== "Articles" || s.kind !== "Photo gallery") &&
      (page !== "Review queue" || status === "Review") &&
      (!author || s.author === +author) &&
      (!category || s.section === +category) &&
      (!filter || status === filter) &&
      clean(s.title).toLowerCase().includes(q.toLowerCase()),
  );
  function rows(items: Entry[]) {
    return (
      <div className="rows">
        {items.map((p) => (
          <button className="item" key={p.id} onClick={() => go("Editor", p)}>
            <img src={p.draft.image} alt="" />
            <div>
              <h3>{clean(p.draft.title)}</h3>
              <small>
                {p.draft.sample ? "Sample · " : ""}
                {p.draft.external || name(p.owner)} · {p.draft.tag}
              </small>
            </div>
            <span className="badge" data-state={p.status}>
              {p.status}
              {p.live && p.status !== "Published" ? " · Live" : ""}
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
        {!items.length && <p>No stories here yet.</p>}
      </div>
    );
  }
  return (
    <div className="studio shell">
      <div className={"rail " + (open ? "mobile" : "")}>
        <div className="word">
          NOETIK <small>Studio</small>
        </div>
        {navigation.map((tab, i) => {
          if (!manager && tab === "Homepage") return null;
          const Icon = icons[i];
          return (
            <div key={tab}>
              {[0, 6, 8, 10].includes(i) && (
                <div className="group">
                  {
                    {
                      0: "Editorial",
                      6: "Planning",
                      8: "Insights",
                      10: "Workspace",
                    }[i]
                  }
                </div>
              )}
              <button
                className={page === tab ? "selected" : ""}
                onClick={() => go(tab)}
              >
                <Icon size={17} />
                {tab}
              </button>
            </div>
          );
        })}
        <button
          className="signout"
          onClick={() => {
            if (
              !document.querySelector("[data-dirty=true]") ||
              confirm("Sign out and discard unsaved changes?")
            )
              run("logout", {}, "Dashboard");
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
      <div className="workspace">
        <div className="topline">
          <button
            className="toggle"
            onClick={() => menu(!open)}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <span>Studio / {page}</span>
          <button onClick={() => go("Settings")}>
            {me.avatar ? (
              <img className="face" src={me.avatar} alt="" />
            ) : (
              <span className="initial">{me.name[0]}</span>
            )}
            {me.name} · {me.role}
          </button>
        </div>
        <main className="work">
          {page !== "Editor" && page !== "Homepage" && (
            <div className="heading">
              <div>
                <h1>{page}</h1>
                {page === "Dashboard" && (
                  <p>
                    Welcome back, {me.name}. {testMode && "Local demo"}
                  </p>
                )}
              </div>
              {["Dashboard", "Articles", "Galleries"].includes(page) && (
                <button className="primary" onClick={() => go("Editor")}>
                  <Plus size={17} />
                  New content
                </button>
              )}
            </div>
          )}
          {message && <p role="alert">{message}</p>}
          {page === "Dashboard" && (
            <>
              <div className="metrics">
                {status.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      go("All content");
                      choose(t);
                    }}
                  >
                    <span>{t === "Review" ? "In review" : t}</span>
                    <div>{posts.filter((p) => p.status === t).length}</div>
                  </button>
                ))}
              </div>
              <div className="dash">
                <section>
                  <h2>Recent stories</h2>
                  {rows(posts.slice(0, 6))}
                </section>
                <section>
                  <h2>Coming up</h2>
                  {events.slice(0, 4).map((g) => (
                    <button
                      key={g.id}
                      className="event"
                      onClick={() => go("Concerts")}
                    >
                      <div className="kicker">{g.day}</div>
                      <h3>{g.artist}</h3>
                      {g.venue}
                    </button>
                  ))}
                  <button onClick={() => go("Editorial calendar")}>
                    Editorial calendar ↗
                  </button>
                </section>
              </div>
            </>
          )}
          {["Articles", "Galleries", "Review queue", "All content"].includes(
            page,
          ) && (
            <>
              <div className="filters">
                <input
                  type="search"
                  placeholder="Search titles"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                <select
                  aria-label="Author"
                  value={author}
                  onChange={(e) => by(e.target.value)}
                >
                  <option value="">All authors</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(e) => section(e.target.value)}
                >
                  <option value="">All sections</option>
                  {sections.slice(1).map((s, i) => (
                    <option key={i} value={i + 1}>
                      {s[1]}
                    </option>
                  ))}
                </select>
                {page !== "Review queue" && (
                  <select
                    aria-label="Status"
                    value={filter}
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="">All statuses</option>
                    {[...status, "Changes requested"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                )}
              </div>
              {rows(filtered)}
            </>
          )}
          {page === "Homepage" && manager && (
            <Manager stories={stories} events={events} config={config} />
          )}
          {page === "Editor" && (
            <Editor
              stories={stories}
              me={me}
              members={members}
              entry={current}
              images={images}
              back={() => location.replace("/studio")}
            />
          )}
          {page === "Media library" && (
            <>
              <label>
                Upload photos
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={busy}
                  onChange={async (e) => {
                    wait(true);
                    try {
                      for (const file of Array.from(e.target.files || []))
                        await request("upload", { file });
                      location.reload();
                    } catch (err) {
                      msg(String(err));
                    } finally {
                      wait(false);
                    }
                  }}
                />
              </label>
              {busy && <p>Uploading…</p>}
              {photo && (
                <button className="zoom" onClick={() => view("")}>
                  <img src={photo} alt="Selected photo" />
                  Close ×
                </button>
              )}
              <div className="photos">
                {images.map((src) => (
                  <button key={src} onClick={() => view(src)}>
                    <img src={src} alt="Enlarge photo" />
                  </button>
                ))}
              </div>
            </>
          )}
          {page === "Editorial calendar" && (
            <>
              <h2>Scheduled publications</h2>
              {!posts.some((p) => p.due) && <p>No scheduled stories.</p>}
              {posts
                .filter((p) => p.due)
                .sort((a, b) => a.due - b.due)
                .map((p) => (
                  <div key={p.id}>
                    <div className="kicker">
                      {new Date(p.due).toLocaleString()}
                    </div>
                    {rows([p])}
                  </div>
                ))}
              <h2>Published</h2>
              {posts
                .filter((p) => p.live)
                .map((p) => (
                  <button
                    className="event"
                    key={p.id}
                    onClick={() => go("Editor", p)}
                  >
                    {p.draft.date.slice(0, 10)} · {clean(p.draft.title)}
                  </button>
                ))}
            </>
          )}
          {page === "Concerts" && (
            <>
              {manager && (
                <form
                  className="panel"
                  key={concert?.id || "new"}
                  onSubmit={(e) => run("concert", fields(e))}
                >
                  <input type="hidden" name="id" value={concert?.id || ""} />
                  <label>
                    Artist
                    <input
                      required
                      name="artist"
                      defaultValue={concert?.artist}
                    />
                  </label>
                  <label>
                    Venue and city
                    <input
                      required
                      name="venue"
                      defaultValue={concert?.venue}
                    />
                  </label>
                  <label>
                    Concert date
                    <input
                      name="day"
                      type="date"
                      required
                      defaultValue={concert?.day}
                    />
                  </label>
                  <button className="primary">
                    {concert ? "Update concert" : "Add concert"}
                  </button>
                  {concert && (
                    <button type="button" onClick={() => change(undefined)}>
                      Cancel
                    </button>
                  )}
                </form>
              )}
              {events.map((g) => (
                <div className="event" key={g.id}>
                  <div className="kicker">{g.day}</div>
                  <h3>
                    {g.artist} · {g.venue}
                  </h3>
                  {manager && (
                    <>
                      <button
                        onClick={() => {
                          change(g);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          confirm("Remove concert?") &&
                          run("remove", { id: g.id })
                        }
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
          {page === "Team" && (
            <>
              {admin && (
                <section className="panel">
                  <h2>Invite a contributor</h2>
                  <form onSubmit={(e) => run("invite", fields(e))}>
                    <label>
                      Email
                      <input name="email" type="email" required />
                    </label>
                    <label>
                      Role
                      <select name="role" defaultValue="Writer">
                        {roles.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </label>
                    <button className="primary">Create invitation</button>
                  </form>
                  <p>
                    Share the code privately. It works once on this server and
                    expires in seven days. No email is sent.
                  </p>
                  {invites.map((i) => (
                    <div key={i.code}>
                      {i.email} · {i.role}
                      <input
                        readOnly
                        aria-label="Invitation code"
                        onFocus={(e) => e.target.select()}
                        value={i.code}
                      />
                      <button onClick={() => run("cancel", { code: i.code })}>
                        Revoke
                      </button>
                    </div>
                  ))}
                </section>
              )}
              {members.map((m) => (
                <div className="event" key={m.id}>
                  <h3>
                    {m.name} · {m.role}
                    {!m.active ? " · Inactive" : ""}
                  </h3>
                  {m.email}
                  {admin && m.id !== me.id && (
                    <form
                      onSubmit={(e) => {
                        const data = fields(e);
                        run("access", {
                          ...data,
                          active: data.active === "on",
                          target: m.id,
                        });
                      }}
                    >
                      <select
                        name="role"
                        aria-label="Role"
                        defaultValue={m.role}
                      >
                        {roles.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                      <label>
                        <input
                          name="active"
                          type="checkbox"
                          defaultChecked={!!m.active}
                        />{" "}
                        Active
                      </label>
                      <button>Update access</button>
                    </form>
                  )}
                </div>
              ))}
            </>
          )}
          {page === "Settings" && (
            <>
              <form
                className="panel"
                onSubmit={(e) => run("profile", { ...fields(e), avatar })}
              >
                <h2>My profile</h2>
                {avatar && <img src={avatar} className="face" alt="Portrait" />}
                <label>
                  Profile photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) run("upload", { file });
                    }}
                  />
                </label>
                <label>
                  Public display name
                  <input name="name" defaultValue={me.name} required />
                </label>
                <label>
                  Sign-in email
                  <input
                    name="email"
                    type="email"
                    defaultValue={me.email}
                    required
                  />
                </label>
                <label>
                  Public bio
                  <textarea name="bio" defaultValue={me.bio} />
                </label>
                <button disabled={busy} className="primary">
                  Save profile
                </button>
              </form>
              {admin && (
                <section className="panel">
                  <h2>Demo content</h2>
                  <p>
                    Hide samples to preview your own magazine. Permanently
                    removing them also deletes any edits to the sample stories
                    and events. Your own posts and uploads stay here.
                  </p>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "Permanently remove all sample stories and concerts, including edits to them?",
                        )
                      )
                        run("purge");
                    }}
                  >
                    Remove all demo content
                  </button>
                </section>
              )}
              {admin && (
                <button onClick={() => run("samples", { show: !demo })}>
                  {demo ? "Hide" : "Show"} sample stories and concerts
                </button>
              )}
            </>
          )}
          {page === "Performance" && (
            <>
              <section className="panel">
                <div className="kicker">
                  First-party statistics · Last 7 UTC dates
                </div>
                <h2>
                  {counting
                    ? stories.reduce((sum, x) => sum + (x.views || 0), 0) +
                      " article views"
                    : "View counting is off"}
                </h2>
                <p>
                  Only visits with permission count. Reloads count again. These
                  are page views. Trending uses recent views. The cover can also
                  use freshness and editorial priority.
                </p>
                {counting &&
                  stories
                    .filter((s) => s.views)
                    .sort((a, b) => (b.views || 0) - (a.views || 0))
                    .slice(0, 10)
                    .map((s) => (
                      <div className="event" key={s.slug}>
                        <h3>{clean(s.title)}</h3>
                        <strong>{s.views} views</strong>
                      </div>
                    ))}
                {admin && (
                  <button onClick={() => go("Integrations")}>
                    Manage analytics
                  </button>
                )}
              </section>
            </>
          )}
          {page === "Integrations" && (
            <>
              <section className="panel">
                <h2>Local analytics · {counting ? "On" : "Off"}</h2>
                <p>
                  Readers can opt into article counts under Cookie preferences.
                  Only daily totals by article are stored in this database. No
                  third-party tracking scripts. Turning this off clears all
                  counts.
                </p>
                {admin && (
                  <button
                    onClick={() => {
                      if (
                        !counting ||
                        confirm("Turn off counting and erase the counters?")
                      )
                        run("counting", { show: !counting });
                    }}
                  >
                    {counting
                      ? "Disable and erase counts"
                      : "Enable opt-in counting"}
                  </button>
                )}
                <h2>Search Console</h2>
                <p>
                  {verified
                    ? "Verification token configured. Check ownership in Search Console."
                    : "At launch, set NOETIK_SITE_URL and NOETIK_GOOGLE_VERIFICATION in the host environment. Then verify ownership and submit /sitemap.xml."}
                </p>
              </section>
              <p>
                External dashboard shortcuts only. Save dashboard URLs without
                private keys or tokens.
              </p>
              {services.map((s) => (
                <form
                  className="event"
                  key={s}
                  onSubmit={(e) => run("link", { ...fields(e), name: s })}
                >
                  <h3>{s} · Offline</h3>
                  {admin && (
                    <>
                      <input
                        type="url"
                        name="url"
                        aria-label={s}
                        placeholder="https://"
                        defaultValue={links[s]}
                      />
                      <button>Save shortcut</button>
                    </>
                  )}
                  {links[s] && (
                    <a href={links[s]} target="_blank" rel="noreferrer">
                      Open dashboard ↗
                    </a>
                  )}
                </form>
              ))}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
