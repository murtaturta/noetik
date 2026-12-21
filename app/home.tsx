"use client";
import { useEffect, useState } from "react";
import { clean, sections, titleLang, urlFor } from "./stories";
import { topics, type Slots, type Block } from "./placement";
import "./homepage.css";

import { Story, dateLabel } from "./model";
import { Cover } from "./cover";

function Arrow({ rotate = 0 }) {
  return (
    <svg
      width="1.6em"
      height="1.25em"
      viewBox="0 0 28 22"
      style={{ transform: "rotate(" + rotate + "deg)" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden
    >
      <path d="M2 11h23m-8-8 8 8-8 8" />
    </svg>
  );
}
function Lines({ value }: { value: string }) {
  return value.split("|").map((line, i) => <span key={i}>{line} </span>);
}
function Deck({ items, label }: { items: Story[]; label: string }) {
  return (
    <section className="cards" aria-label={label}>
      {items.map((s) => (
        <a key={s.slug} href={s.url}>
          <div className="photo">
            <Cover s={s} />
            <strong>{s.tag}</strong>
          </div>
          <h3 lang={titleLang(s.title)}>{clean(s.title)}</h3>
          <p>{s.intro}</p>
          <time>{dateLabel(s.date)}</time>
        </a>
      ))}
    </section>
  );
}
export default function Home({ slots }: { slots: Slots }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [topic, setTopic] = useState("All");
  const {
    heroes,
    feeds,
    banner,
    columns,
    venue,
    gigs,
    trending,
    photography,
    order,
  } = slots;
  const count = heroes.length;
  const hero = heroes[slide] || heroes[0];
  const nextHero = count > 1 ? heroes[(slide + 1) % count] : undefined;
  const feed = feeds[topics.indexOf(topic)];
  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setSlide((prev) => (prev + 1) % count),
      8000,
    );
    return () => window.clearInterval(id);
  }, [count, paused, slide]);
  function block(name: Block) {
    switch (name) {
      case "Latest":
        return feeds.some((f) => f.length) ? (
          <div key={name}>
            <div className="latest">
              <h2>Latest</h2>
              <i />
              <div>
                {topics.map((t) => (
                  <button
                    key={t}
                    aria-pressed={topic === t}
                    onClick={() => setTopic(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {feed.length ? (
              <Deck items={feed} label="Latest articles" />
            ) : (
              <p className="emptyTopic">
                No new stories here.{" "}
                <a href="/articles">Browse all articles →</a>
              </p>
            )}
          </div>
        ) : null;
      case "Feature":
        return banner ? (
          <div key={name} className="bannerSlot">
            {" "}
            <a className="banner" href={banner.url}>
              <Cover s={banner} />
              <div>
                {banner.tag}
                <h2
                  lang={titleLang(banner.title)}
                  className={banner.title.length > 12 ? "long-banner" : ""}
                >
                  {clean(banner.title)}
                </h2>
                <p>{banner.intro}</p>
                <span className="read">
                  Read feature <Arrow />
                </span>
              </div>
              <svg
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                aria-hidden
              >
                <path d="M20 96 63 6 5 48 99 30 48 43 30 5 31 75 61 24 85 78 9 49" />
              </svg>
            </a>
          </div>
        ) : null;
      default: {
        const items = name === "Photography" ? photography : trending;
        return items.length ? (
          <div
            key={name}
            className={
              name === "Photography" ? "galleryShelf" : "trendingShelf"
            }
          >
            <div className="latest">
              <h2>
                {name === "Photography" ? (
                  <a href="/photography">Photography</a>
                ) : (
                  "Trending"
                )}
              </h2>
              <i />
              {name === "Trending" && <span>Last 7 days</span>}
            </div>
            <Deck items={items} label={name} />
          </div>
        ) : null;
      }
    }
  }
  return (
    <main className="homepage">
      {hero ? (
        <>
          {" "}
          <section
            className="hero"
            aria-label="Featured stories"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setPaused(false);
            }}
          >
            <aside>
              <div className="heroCounter" aria-label={`Slide ${slide + 1} of ${count}`}>
                <span>0{slide + 1}</span>
                <i aria-hidden />
                <small>0{count}</small>
              </div>
              {count > 1 && (
                <div className="slideDots" role="tablist" aria-label="Choose featured story">
                  {heroes.map((h, i) => (
                    <button
                      key={h.slug}
                      type="button"
                      role="tab"
                      aria-selected={i === slide}
                      aria-label={`Slide ${i + 1}: ${clean(h.title)}`}
                      className={i === slide ? "active" : ""}
                      onClick={() => setSlide(i)}
                    />
                  ))}
                </div>
              )}
              {count > 1 &&
                [-1, 1].map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-label={d === 1 ? "Next story" : "Previous story"}
                    onClick={() => setSlide((slide + d + count) % count)}
                  >
                    <Arrow rotate={d === 1 ? 0 : 180} />
                  </button>
                ))}
            </aside>
            <a
              className="portrait"
              href={hero.url}
              aria-label={clean(hero.title)}
            >
              <Cover s={hero} eager />
            </a>
            <article aria-live="polite">
              <b>{hero.tag}</b>
              <h1
                lang={titleLang(hero.title)}
                className={
                  hero.slug === "alternative-romanticism" ? "" : "newtitle"
                }
              >
                <a href={hero.url}>
                  <Lines value={hero.title} />
                </a>
              </h1>
              <p>{hero.intro}</p>
              <a className="read" href={hero.url}>
                Read more <Arrow />
              </a>
            </article>
            {nextHero ? (
              <a
                className="nextHero"
                href={nextHero.url}
                aria-label={`Next story: ${clean(nextHero.title)}`}
              >
                <Cover s={nextHero} />
                <span className="nextHeroMeta">
                  <small>Next</small>
                  <strong>{clean(nextHero.title)}</strong>
                </span>
              </a>
            ) : (
              <img className="flower" alt="" src="/flower.webp" />
            )}
          </section>
        </>
      ) : (
        <h1 className="noHero">Noetik</h1>
      )}
      <div className="page">
        {order.slice(0, 2).map(block)}
        <section className="bottom">
          <div className="columns">
            <h2>
              <a href="/columns">Columns</a>
            </h2>
            {columns.map((s, i) => {
              const n = [4, 1, 5][i];
              return (
                <a key={n} href={s?.url || urlFor(n)}>
                  {sections[n][1]} <Arrow rotate={-45} />
                  <small>{s ? clean(s.title) : "Coming soon"}</small>
                </a>
              );
            })}
          </div>
          {venue ? (
            <a className="venue" href={venue.url}>
              Venue Spotlight
              <div>
                <Cover s={venue} />
                <div>
                  <h3 lang={titleLang(venue.title)}>
                    <Lines value={venue.title} />
                  </h3>
                  <p>{venue.intro}</p>
                  <span className="read">
                    Read <Arrow />
                  </span>
                </div>
              </div>
            </a>
          ) : (
            <a href="/venue-spotlight" className="venue">
              Venue Spotlight<p>Our first venue guide is coming soon.</p>
            </a>
          )}
          <a className="calendar" href="/calendar">
            <span>
              Concert Calendar <Arrow rotate={-45} />
            </span>
            <ul>
              {gigs.map((g) => (
                <li key={g.id}>
                  <time dateTime={g.day}>
                    {g.day.slice(-2)}{" "}
                    {
                      [
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                        "Oct",
                        "Nov",
                        "Dec",
                      ][+g.day.slice(5, 7) - 1]
                    }
                  </time>
                  <span>{g.artist}</span>
                </li>
              ))}
              {!gigs.length && <li>New dates coming soon</li>}
            </ul>
          </a>
        </section>
        {order.slice(2).map(block)}
      </div>
    </main>
  );
}
