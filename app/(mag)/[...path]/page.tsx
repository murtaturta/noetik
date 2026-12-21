import Gallery from "../../gallery";
import SpotifyEmbed from "../../spotify-embed";
import { notFound } from "next/navigation";
import { clean, sections, info, titleLang } from "../../stories";
import { Search } from "../../site";
import { ReadCount } from "../../consent";
import { catalog } from "../../db";
import { dateLabel, type Story } from "../../model";
import { descriptionFor } from "../../snippet";
import {
  metadataFor,
  iso,
  topics,
  topicKey,
  topicPath,
  storyData,
  absolute,
} from "../../seo";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<{ page?: string | string[] }>;
};
const pagePath = (key: string, page: number) =>
  "/" + key + (page > 1 ? "?page=" + page : "");
const staticTitles = new Map<string, string>([
  ["team", "Our team"],
  ["calendar", "Concert calendar"],
  ["photography", "Photography"],
  ["search", "Search"],
  ["columns", "Columns"],
]);
function photography(s: Story) {
  return s.kind === "Photo gallery" || s.photos.length > 0;
}
async function resolve({ params, searchParams }: Props) {
  const path = (await params).path,
    key = path.join("/");
  const { list: stories, groups, members, events } = catalog();
  const section = groups.find((g) => g[0] === key);
  const story = stories.find((s) => s.url === "/" + key);
  const author = members.find((m) => m.active && key === "authors/" + m.id);
  const details = info.find((s) => s[0] === key);
  const concert = events.find((g) => key === "concerts/" + g.id);
  const matchTopic = (t: string) =>
    topicKey(t) === path[1] || encodeURIComponent(topicKey(t)) === path[1];
  const topic =
    path.length === 2 && path[0] === "topics" && path[1]
      ? stories.flatMap(topics).find(matchTopic)
      : undefined;
  const title = story
    ? clean(story.title)
    : concert
      ? concert.artist
      : section?.[1] ||
        details?.[1] ||
        author?.name ||
        topic ||
        staticTitles.get(key);
  if (!title) notFound();
  const items = section
    ? section[2].map((i) => stories[i])
    : author
      ? stories.filter(
          (s) =>
            (!s.external && s.author === author.id) ||
            s.photographer === author.id,
        )
      : topic
        ? stories.filter((s) => topics(s).some(matchTopic))
        : key === "photography"
          ? stories.filter(photography)
          : undefined;
  items?.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const count = items?.length ?? (key === "calendar" ? events.length : 0);
  const size = 10,
    pages = Math.max(1, Math.ceil(count / size)),
    raw = (await searchParams).page ?? "1";
  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw) || Number(raw) > pages)
    notFound();
  const page = Number(raw),
    offset = (page - 1) * size;
  return {
    key,
    title,
    section,
    story,
    author,
    details,
    concert,
    topic,
    page,
    pages,
    items: items?.slice(offset, offset + size),
    gigs: events.slice(offset, offset + size),
  };
}
export async function generateMetadata(props: Props) {
  const { key, title, story, concert, author, page, details, items, gigs } =
    await resolve(props);
  const caption = page > 1 ? title + " · Page " + page : title;
  const description = story
    ? descriptionFor(story)
    : concert
      ? [concert.artist, concert.venue, concert.day].join(" · ")
      : author?.bio ||
        details?.[2] ||
        (key === "calendar"
          ? "Explore concert dates and venues from the Noetik live music calendar."
          : caption +
            " from Noetik, an independent music and culture magazine based in Türkiye.");
  const ready =
    key !== "search" &&
    (!details || key === "about") &&
    (!items || items.some((s) => !s.sample) || !!author?.bio) &&
    (!concert || !concert.id.startsWith("demo")) &&
    (key !== "calendar" || gigs.some((g) => !g.id.startsWith("demo")));
  return metadataFor(pagePath(key, page), caption, description, ready, story);
}
function LinkedData({ value }: { value: object }) {
  const data = JSON.stringify({
    "@context": "https://schema.org",
    ...value,
  }).replaceAll("<", "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: data }}
    />
  );
}
function List({ items }: { items: Story[] }) {
  if (!items.length)
    return <p className="note">No stories published here yet.</p>;
  return (
    <div className="index">
      {items.map((s, n) => (
        <a key={s.url} href={s.url}>
          <img
            alt={s.alt}
            loading={n > 1 ? "lazy" : "eager"}
            decoding="async"
            src={s.image}
          />
          <div className="read-card">
            <em>
              {s.sample ? "Demo · " : ""}
              {s.tag}
            </em>
            <h2 lang={titleLang(s.title)}>{clean(s.title)}</h2>
            <p>{s.intro}</p>
            <small>
              {s.byline} · {dateLabel(s.date)}
            </small>
          </div>
          <span aria-hidden>↗</span>
        </a>
      ))}
    </div>
  );
}
function Directory() {
  return (
    <div className="directory">
      {catalog()
        .members.filter((m) => m.active)
        .map(({ name, role, id, avatar }) => (
          <a key={id} href={"/authors/" + id}>
            {avatar && <img className="avatar" src={avatar} alt="" />}
            {name} ↗<small>{role}</small>
          </a>
        ))}
    </div>
  );
}
export default async function Page(props: Props) {
  const {
    key,
    title,
    story,
    section,
    topic,
    author,
    details,
    concert,
    items,
    gigs,
    page,
    pages,
  } = await resolve(props);
  const { list: stories, members } = catalog();
  if (story) {
    const s = story;
    const links = topics(s).filter((t) => topicKey(t));
    const overlap = (other: Story) =>
      topics(other).filter((t) => links.includes(t)).length * 3 +
      Number(other.section === s.section);
    const related = stories
      .filter((t) => t.url !== s.url)
      .sort((a, b) => overlap(b) - overlap(a))
      .slice(0, 2);
    return (
      <main className="inside">
        {!s.sample && (
          <>
            <ReadCount slug={s.slug} />
            <LinkedData value={storyData(s, members)} />
          </>
        )}
        <article className="story">
          <div className="spread">
            <div>
              <SpotifyEmbed url={s.spotify} />
              <a className="rubric" href={"/" + sections[s.section][0]}>
                {s.sample ? "Demo · " : ""}
                {s.tag} ↗
              </a>
              <h1 lang={titleLang(title)}>{title}</h1>
              <p>{s.intro}</p>
              <div className="credit">
                <span>
                  By{" "}
                  {s.external ||
                  !catalog().members.some(
                    (m) => m.active && m.id === s.author,
                  ) ? (
                    s.byline
                  ) : (
                    <a href={"/authors/" + s.author}>{s.byline}</a>
                  )}
                </span>
                {s.venue && (
                  <small>
                    {s.venue} · {s.day}
                  </small>
                )}
                <small>
                  Published{" "}
                  <time dateTime={iso(s.date)}>{dateLabel(s.date)}</time>
                </small>
                {s.updated && (
                  <small>
                    Updated{" "}
                    <time dateTime={iso(s.updated)}>
                      {dateLabel(s.updated)}
                    </time>
                  </small>
                )}
                {s.photos.length > 0 && <a href="#gallery">View gallery ↓</a>}
              </div>
            </div>
            <figure>
              <img fetchPriority="high" src={s.image} alt={s.alt} />
              <figcaption>
                {s.credit}
                {s.sample ? " · Sample story and byline" : ""}
              </figcaption>
            </figure>
          </div>
          <div className="copy">
            {s.rich ? (
              <div
                className="rich"
                dangerouslySetInnerHTML={{ __html: s.rich }}
              />
            ) : (
              <>
                <p>{s.text}</p>
                {s.heading && <h2>{s.heading}</h2>}
                {s.body.map((p, k) => (
                  <p key={k}>{p}</p>
                ))}
              </>
            )}
            <Gallery photos={s.photos} credit={s.credit} />
            {links.length > 0 && (
              <div className="read-tags">
                {links.map((t) => (
                  <a key={t} href={topicPath(t)}>
                    {t}
                  </a>
                ))}
              </div>
            )}
            <a
              className="more"
              href={
                s.section === 3 || s.section === 8 ? "/calendar" : "/articles"
              }
            >
              {s.section === 3 || s.section === 8
                ? "Concert calendar"
                : "All articles"}{" "}
              ↗
            </a>
          </div>
        </article>
        {stories.length > 1 && (
          <>
            <h2 className="next">Read next</h2>
            <List items={related} />
          </>
        )}
      </main>
    );
  }
  return (
    <main className="inside">
      <a
        className="crumb"
        href={
          concert
            ? "/calendar"
            : author
              ? "/team"
              : topic || (section && key !== "articles")
                ? "/articles"
                : "/"
        }
      >
        ←{" "}
        {concert
          ? "Concert calendar"
          : author
            ? "Team"
            : topic || (section && key !== "articles")
              ? "All articles"
              : "Noetik"}
      </a>
      <h1 lang={titleLang(title)}>{title}</h1>
      {section && items && <List items={items} />}
      {topic && items && <List items={items} />}
      {key === "columns" &&
        sections.slice(1, 6).map(([slug, name]) => (
          <a className="result" key={slug} href={"/" + slug}>
            {name} ↗
          </a>
        ))}
      {key === "search" && <Search stories={stories} />}
      {key === "team" && <Directory />}

      {author && items && (
        <>
          <LinkedData
            value={{
              "@type": "ProfilePage",
              mainEntity: {
                "@type": "Person",
                name: author.name,
                url: absolute("/" + key),
                description: author.bio || undefined,
                image: author.avatar ? absolute(author.avatar) : undefined,
              },
            }}
          />
          {author.avatar && (
            <img className="avatar" src={author.avatar} alt="" />
          )}
          <p className="lead">
            {author.role}
            {author.bio ? " · " + author.bio : ""}
          </p>
          <List items={items} />
        </>
      )}
      {key === "photography" &&
        items &&
        (items.length ? (
          <div className="albums">
            {items.map((s, n) => (
              <a key={s.url} href={s.url}>
                <img
                  src={s.image}
                  alt={s.alt}
                  loading={n > 1 ? "lazy" : "eager"}
                />
                <h2 lang={titleLang(s.title)}>{clean(s.title)} ↗</h2>
                <small>
                  {s.sample ? "Demo · " : ""}
                  {s.credit}
                </small>
              </a>
            ))}
          </div>
        ) : (
          <p className="note">No galleries published yet.</p>
        ))}
      {key === "calendar" && (
        <>
          {gigs.map((g) => (
            <div key={g.id} className="gig">
              <div>
                {g.id.startsWith("demo") ? "Demo · " : ""}
                <time dateTime={g.day}>{g.day}</time>
              </div>
              <a href={"/concerts/" + g.id} className="event-name">
                {g.artist} ↗
              </a>
              <p>{g.venue}</p>
              <a href={"/events/" + g.id} download>
                Save date ↓
              </a>
            </div>
          ))}
          {!gigs.length && <p>More dates coming soon.</p>}
        </>
      )}
      {concert && (
        <>
          {concert.id.startsWith("demo") ? (
            <p className="note">Demo concert · Illustrative date only</p>
          ) : (
            <LinkedData
              value={{
                "@type": "MusicEvent",
                name: concert.artist,
                url: absolute("/" + key),
                startDate: concert.day,
                location: { "@type": "Place", name: concert.venue },
              }}
            />
          )}
          <p className="concert-date">
            <time dateTime={concert.day}>{concert.day}</time>
          </p>
          <p className="lead">{concert.venue}</p>
          <a className="more" href={"/events/" + concert.id} download>
            Save date ↓
          </a>
        </>
      )}
      {pages > 1 && (
        <div
          className="read-pages"
          role="navigation"
          aria-label="Archive pages"
        >
          {page > 1 && (
            <a rel="prev" href={pagePath(key, page - 1)}>
              ← Previous
            </a>
          )}
          <span aria-current="page">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <a rel="next" href={pagePath(key, page + 1)}>
              Next →
            </a>
          )}
        </div>
      )}
      {details && (
        <>
          <div className="prose">
            {key !== "about" && <em>Draft template · Pending review</em>}
            <p>{details[2]}</p>
            <p>{details[3]}</p>
          </div>
          <div className="legalLinks">
            {key === "privacy" || key === "cookies" ? (
              <>
                <a href="/privacy">KVKK</a>
                <a href="/cookies">Cookies</a>
              </>
            ) : (
              <>
                <a href="/kunye">Künye</a>
                <a href="/copyright">Copyright</a>
                <a href="/principles">Editorial principles</a>
              </>
            )}
          </div>
          {key === "about" ? (
            <>
              <h2 className="next">
                <a href="/team">Our team ↗</a>
              </h2>
              <Directory />
            </>
          ) : (
            <a className="more" href="/about">
              Hakkında ↗
            </a>
          )}
        </>
      )}
    </main>
  );
}
