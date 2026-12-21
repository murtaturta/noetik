"use client";

import { useMemo, useState } from "react";
import { Search, Share2, Plus, Check, Lightbulb } from "lucide-react";
import type { Story } from "../model";
import { clean } from "../stories";
import { titleFor, descriptionFor, slugify } from "../snippet";
import "./search-assistant.css";

function normal(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
}

function concepts(s: Story) {
  return [s.artist, s.venue, s.location, s.genre, ...(s.tags || "").split(",")]
    .map((value) => normal(value || ""))
    .filter(Boolean);
}

const fields = [
  ["artist", "Artist or band"],
  ["genre", "Genre"],
  ["location", "City or region"],
] as const;

export default function SearchAssistant({
  s,
  original,
  fixed,
  stories,
  html,
  patch,
  insert,
  photographer,
  writer,
}: {
  s: Story;
  original?: string;
  fixed: boolean;
  stories: Story[];
  html: string;
  patch: (changes: Partial<Story>) => void;
  insert: (story: Story) => void;
  photographer: string;
  writer: string;
}) {
  const [social, setSocial] = useState(false);
  const title = titleFor(s);
  const description = descriptionFor(s);
  const slug = slugify(s.slug) || slugify(s.title) || "story";
  const path =
    (s.kind === "Photo gallery" ? "/photography/" : "/articles/") + slug;
  const archive = useMemo(() => {
    const items = stories.filter((item) => item.slug !== original);
    return {
      slugs: new Set(items.map((item) => item.slug)),
      titles: new Set(items.map((item) => normal(titleFor(item)))),
      links: items
        .filter(
          (item) =>
            (!item.sample || s.sample) &&
            /^\/(articles|photography)\/[\w-]+$/.test(item.url),
        )
        .map((item) => ({ item, topics: [...new Set(concepts(item))] })),
    };
  }, [stories, original, s.sample]);
  const linked = useMemo(
    () => new Set(Array.from(html.matchAll(/href="([^"]+)"/gi), (m) => m[1])),
    [html],
  );
  const terms = new Set(concepts(s));
  const suggestions = archive.links
    .filter(({ item }) => !linked.has(item.url))
    .map(({ item, topics }) => ({
      item,
      weight:
        3 * topics.filter((value) => terms.has(value)).length +
        Number(item.section === s.section),
    }))
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  const tips: string[] = [];
  if (!title) tips.push("Give your story a headline.");
  else if (archive.titles.has(normal(title)))
    tips.push(
      "Another published story uses this title. Add a detail that sets yours apart.",
    );
  if (!description)
    tips.push("Give readers a reason to open the story in the summary.");
  if (!fixed && archive.slugs.has(slug))
    tips.push(
      "This web address is already in use. You can customise the last part below.",
    );
  if (!s.alt.trim() || s.photos.some((photo) => !photo.alt.trim()))
    tips.push("Describe what’s visible in the cover and each gallery image.");
  if (!writer.trim() || !photographer.trim())
    tips.push("Check the writer and photography credits.");
  if (s.kind !== "Photo gallery") {
    if (
      html
        .replace(/<[^>]*>/g, " ")
        .trim()
        .split(/\s+/).length > 350 &&
      !/<h2\b/i.test(html)
    )
      tips.push(
        "Help readers navigate this longer piece with a section heading.",
      );
    if (/<h3\b/i.test(html) && !/<h2\b/i.test(html))
      tips.push("Use Heading for the first section before adding subheadings.");
    if (
      html.split(/<\/(?:p|div)>|<br\s*\/?>/i).some(
        (p) =>
          p
            .replace(/<[^>]*>/g, "")
            .trim()
            .split(/\s+/).length > 150,
      )
    )
      tips.push("Consider splitting a long paragraph where the idea changes.");
  }
  if (!terms.size)
    tips.push(
      "Add an artist, venue, place or genre so we can suggest related reading.",
    );

  return (
    <section className="panel search-assistant">
      <h2>Search & sharing</h2>
      <p>
        We use your headline and summary automatically. These suggestions are
        optional.
      </p>
      <div className="snippet-switch">
        <button
          type="button"
          aria-pressed={!social}
          onClick={() => setSocial(false)}
        >
          <Search size={15} />
          Search
        </button>
        <button
          type="button"
          aria-pressed={social}
          onClick={() => setSocial(true)}
        >
          <Share2 size={15} />
          Social
        </button>
      </div>
      <div className={social ? "snippet social-card" : "snippet"}>
        {social && <img loading="lazy" src={s.image} alt={s.alt} />}
        <small>{social ? "NOETIK" : "Noetik  ·  " + path}</small>
        <strong>{title || "Your headline"}</strong>
        <span>{description || "Your summary will appear here."}</span>
      </div>
      <small>
        Example only. Search engines and social apps may change the preview.
      </small>
      <details>
        <summary>Customise title, description and URL</summary>
        <label>
          Search title
          <input
            maxLength={180}
            value={s.seoTitle || ""}
            placeholder={clean(s.title) || "Use headline"}
            onChange={(e) => patch({ seoTitle: e.target.value })}
          />
        </label>
        <small>
          {title.length} characters · Put important names near the start.
        </small>
        <label>
          Meta description
          <textarea
            maxLength={320}
            rows={3}
            value={s.description || ""}
            placeholder={s.intro || s.alt || "Use summary"}
            onChange={(e) => patch({ description: e.target.value })}
          />
        </label>
        <small>
          {description.length} characters · Aim for a clear sentence or two.
        </small>
        <label>
          Article URL ending
          <input
            maxLength={100}
            readOnly={fixed}
            value={s.slug}
            placeholder={slugify(s.title) || "From headline"}
            onChange={(e) => patch({ slug: e.target.value })}
            onBlur={() => {
              if (!fixed && s.slug !== slugify(s.slug))
                patch({ slug: slugify(s.slug) });
            }}
          />
        </label>
        <small>
          {fixed
            ? "Published links stay the same so existing shares keep working."
            : "We simplify punctuation and spaces. The address may change if another story already uses it."}
        </small>
      </details>
      <h3>What’s this story about?</h3>
      <div className="topic-grid">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              maxLength={120}
              value={s[key] || ""}
              onChange={(e) => patch({ [key]: e.target.value })}
            />
          </label>
        ))}
        {s.kind === "Article" && (
          <label>
            Venue
            <input
              value={s.venue}
              onChange={(e) => patch({ venue: e.target.value })}
            />
          </label>
        )}
      </div>
      <label>
        Tags
        <input
          maxLength={400}
          placeholder="Separate topics with commas"
          value={s.tags || ""}
          onChange={(e) => patch({ tags: e.target.value })}
        />
      </label>
      <div className="tip-list">
        {tips.length ? (
          tips.map((tip) => (
            <div key={tip}>
              <Lightbulb size={16} />
              {tip}
            </div>
          ))
        ) : (
          <div>
            <Check size={16} />
            No further suggestions right now.
          </div>
        )}
      </div>
      <h3>Related reading</h3>
      {suggestions.length ? (
        <>
          <p>
            These stories share a topic or section. Add one at the end if it
            helps the reader.
          </p>
          {suggestions.map(({ item }) => (
            <button
              className="link-pick"
              key={item.url}
              type="button"
              onClick={() => insert(item)}
            >
              <Plus size={16} />
              {clean(item.title)}
            </button>
          ))}
        </>
      ) : (
        <p>
          We’ll suggest links as you publish more stories on related topics.
        </p>
      )}
      {archive.links
        .filter(({ item }) => linked.has(item.url))
        .map(({ item }) => (
          <div className="link-added" key={item.url}>
            <Check size={16} />
            Linked · {clean(item.title)}
          </div>
        ))}
    </section>
  );
}
