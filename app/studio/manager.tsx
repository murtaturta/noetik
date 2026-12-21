"use client";
import { useState, useEffect } from "react";
import { request } from "./studio";
import { effects, type Gig, type Story } from "../model";
import { clean } from "../stories";
import { Cover } from "../cover";
import {
  arrange,
  parsePlacement,
  type Block,
  type Placement,
} from "../placement";
import "./manager.css";

export default function Manager({
  config,
  stories,
  events = [],
}: {
  config: Placement;
  stories: Story[];
  events?: Gig[];
}) {
  const [draft, change] = useState(config);
  const [message, say] = useState(""),
    [saving, wait] = useState(false);
  const dirty = JSON.stringify(config) !== JSON.stringify(draft);
  useEffect(() => {
    if (!dirty || saving) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, saving]);
  const preview = arrange(stories, draft, events);
  const choices = stories.filter((s) => s.kind !== "Photo gallery");
  function edit(changes: Partial<Placement>) {
    change({ ...draft, ...changes });
    say("");
  }
  function picker(
    label: string,
    value: string,
    update: (value: string) => void,
  ) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => update(e.target.value)}>
          <option value="">Automatic</option>
          {value && !choices.some((s) => s.slug === value) && (
            <option value={value}>Unavailable · automatic fallback</option>
          )}
          {choices.map((s) => (
            <option key={s.slug} value={s.slug}>
              {clean(s.title)} · {s.tag}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function move(i: number, direction: number) {
    const order = [...draft.order];
    const [block] = order.splice(i, 1);
    order.splice(i + direction, 0, block);
    edit({ order });
  }
  const weight = (key: "fresh" | "engagement" | "priority", label: string) => (
    <label>
      {label} · {draft[key]}
      <input
        type="range"
        min="0"
        max="100"
        value={draft[key]}
        onChange={(e) => edit({ [key]: +e.target.value })}
      />
    </label>
  );
  function limit(
    key: "latest" | "slides" | "trending" | "photography" | "gigs",
    name: string,
    n: number,
  ) {
    return (
      <label>
        {name}
        <select
          value={draft[key]}
          onChange={(e) => edit({ [key]: +e.target.value })}
        >
          {Array.from({ length: n }, (_, i) => (
            <option key={i}>{i + 1}</option>
          ))}
        </select>
      </label>
    );
  }
  const picks = [
    draft.feature,
    draft.hero,
    ...draft.pinned.slice(0, draft.latest),
  ].filter(Boolean);
  async function publish() {
    if (saving) return;
    wait(true);
    try {
      await request("homepage", {
        config: JSON.stringify(parsePlacement(JSON.stringify(draft))),
      });
      location.replace("/studio?tab=Homepage");
    } catch (err) {
      say(err instanceof Error ? err.message : "Unable to save");
      wait(false);
    }
  }
  function tiles(items: (Story | undefined)[]) {
    return (
      <div className="planTiles">
        {items.map(
          (s, i) =>
            s && (
              <div key={i}>
                <Cover s={s} />
                <span>{clean(s.title)}</span>
              </div>
            ),
        )}
      </div>
    );
  }
  function strip(block: Block) {
    if (draft.hidden.includes(block)) return null;
    const items =
      block === "Feature"
        ? [preview.banner]
        : block === "Latest"
          ? preview.feeds[0]
          : block === "Trending"
            ? preview.trending
            : preview.photography;
    return (
      <div key={block}>
        <h3>{block}</h3>
        {items.some(Boolean) ? (
          tiles(items)
        ) : (
          <p>
            {block === "Trending"
              ? "Hidden until eligible stories have views this week."
              : "Hidden until there’s eligible content."}
          </p>
        )}
      </div>
    );
  }
  return (
    <div data-dirty={dirty} className="manager">
      <div className="heading">
        <h1>Homepage</h1>
        <div>
          <button disabled={!dirty || saving} onClick={() => edit(config)}>
            Discard changes
          </button>
          <button
            className="primary"
            disabled={!dirty || saving}
            onClick={publish}
          >
            {saving ? "Saving…" : "Publish homepage"}
          </button>
        </div>
      </div>
      {message && <p role="alert">{message}</p>}
      <div className="managerGrid">
        <div>
          <section className="panel">
            <h2>Featured banner</h2>
            <p>
              Choose the wide story below Latest. Automatic uses the H3nce demo
              when available, then the newest Emerging Artists story.
            </p>
            {picker("Featured article", draft.feature, (feature) =>
              edit({ feature, headline: "", effect: "" }),
            )}
            {draft.feature && (
              <>
                <label>
                  Display headline
                  <input
                    placeholder="Use the article title"
                    maxLength={80}
                    value={draft.headline}
                    onChange={(e) => edit({ headline: e.target.value })}
                  />
                </label>
                <label>
                  Banner treatment
                  <select
                    value={draft.effect}
                    onChange={(e) => edit({ effect: e.target.value })}
                  >
                    <option value="">Use the article treatment</option>
                    {effects.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                {draft.effect === "Custom tint" && (
                  <label>
                    Tint
                    <input
                      type="color"
                      value={draft.tint}
                      onChange={(e) => edit({ tint: e.target.value })}
                    />
                  </label>
                )}
              </>
            )}
            {draft.hidden.includes("Feature") && (
              <p role="alert">Feature is hidden in Section order.</p>
            )}
          </section>
          <section className="panel">
            <h2>Cover rotation</h2>
            {picker("First story", draft.hero, (hero) => edit({ hero }))}
            {limit("slides", "Maximum stories", 5)}
            <details>
              <summary>Automatic ranking</summary>
              <p>
                Adjust relative weights. Freshness halves after one week. Weekly
                views have no effect without data. Stories tied on score sort
                newest first.
              </p>
              {weight("fresh", "Freshness")}
              {weight("engagement", "Weekly views")}
              {weight("priority", "Editorial priority")}
            </details>
          </section>
          <section className="panel">
            <h2>Latest articles</h2>
            {limit("latest", "Maximum articles", 4)}
            <details>
              <summary>Pin articles to individual slots</summary>
              {Array.from({ length: draft.latest }, (_, i) => (
                <div key={i}>
                  {picker(
                    "Position " + (i + 1),
                    draft.pinned[i] || "",
                    (slug) => {
                      const pinned = [...draft.pinned];
                      pinned[i] = slug;
                      edit({ pinned });
                    },
                  )}
                </div>
              ))}
            </details>
          </section>
          <section className="panel">
            <h2>Section order</h2>
            {draft.order.map((b, i) => (
              <div key={b}>
                {i === 2 && (
                  <p className="lockedSlots">
                    Fixed · Columns, Venue Spotlight &amp; Concert Calendar
                  </p>
                )}
                <div className="shift">
                  <label>
                    <input
                      type="checkbox"
                      checked={!draft.hidden.includes(b)}
                      onChange={(e) =>
                        edit({
                          hidden: e.target.checked
                            ? draft.hidden.filter((h) => h !== b)
                            : [...draft.hidden, b],
                        })
                      }
                    />{" "}
                    {b}
                  </label>
                  <button
                    disabled={!i}
                    aria-label={"Move " + b + " up"}
                    onClick={() => move(i, -1)}
                  >
                    ↑
                  </button>
                  <button
                    disabled={i === 3}
                    aria-label={"Move " + b + " down"}
                    onClick={() => move(i, 1)}
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
            {limit("photography", "Maximum galleries", 3)}
            {limit("trending", "Maximum trending articles", 4)}
            {limit("gigs", "Maximum upcoming concerts", 5)}
            <button onClick={() => edit(parsePlacement("{}"))}>
              Restore automatic settings
            </button>
          </section>
        </div>
        <section className="panel planPreview">
          <p className="kicker">
            {dirty ? "Unsaved preview" : "Current homepage"}
          </p>
          <h2>Story lineup</h2>
          {new Set(picks).size < picks.length && (
            <p role="alert">
              Repeated picks use the banner first, then the cover, then Latest.
              Other slots fill automatically.
            </p>
          )}
          <h3>Cover</h3>
          {preview.heroes.length ? (
            tiles(preview.heroes)
          ) : (
            <p>No eligible cover story</p>
          )}
          {draft.order.slice(0, 2).map(strip)}
          <h3>Columns</h3>
          {tiles(preview.columns)}
          <h3>Venue Spotlight · newest</h3>
          {preview.venue ? (
            tiles([preview.venue])
          ) : (
            <p>Awaiting a venue article</p>
          )}
          <h3>Concert Calendar</h3>
          {preview.gigs.length ? (
            preview.gigs.map((g) => (
              <div key={g.id}>
                {g.day} · {g.artist}
              </div>
            ))
          ) : (
            <p>No upcoming dates</p>
          )}
          {draft.order.slice(2).map(strip)}
        </section>
      </div>
    </div>
  );
}
