import type { Metadata } from "next";
import type { Story, Member } from "./model";
import { clean } from "./stories";
import { descriptionFor, titleFor } from "./snippet";

// No host-header-derived canonicals. Search indexing needs an explicit public origin.
function publicOrigin() {
  try {
    const url = new URL(process.env.NOETIK_SITE_URL || "");
    if (
      url.protocol === "https:" &&
      url.pathname === "/" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      !/^(localhost|127\.|\[::1\])/.test(url.hostname)
    )
      return url.origin;
  } catch {}
}
export const origin = publicOrigin();
export const absolute = (path: string) => (origin ? origin + path : undefined);
export const homeDescription =
  "Independent music and culture from Türkiye. Find concert photography, live reviews, emerging artists and guides to the venues behind the music.";

export function metadataFor(
  path: string,
  title: string,
  description: string,
  index = true,
  story?: Story,
): Metadata {
  const url = absolute(path);
  const image = absolute(story?.image || "/stage.webp");
  const images = image
    ? [{ url: image, alt: story?.alt || "Noetik concert artwork" }]
    : undefined;
  const headline = story ? titleFor(story) : title;
  const name = path === "/" ? title : headline + " — NOETIK";
  const social = {
    title: headline,
    description,
    images,
    url,
    siteName: "Noetik",
  };
  const allow = !!url && index && !story?.sample;
  return {
    title: name,
    description,
    robots: { index: allow, follow: true },
    alternates: url ? { canonical: url } : null,
    authors: story ? [{ name: story.byline }] : undefined,
    openGraph:
      story && story.kind !== "Photo gallery"
        ? {
            ...social,
            type: "article",
            publishedTime: iso(story.date),
            modifiedTime: iso(story.updated),
            section: story.tag,
            tags: topics(story),
          }
        : { ...social, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: headline,
      description,
      images,
    },
  };
}
export const iso = (value: string) =>
  Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : undefined;
export const topics = (s: Story) =>
  Array.from(
    new Set(
      [
        s.artist,
        s.genre,
        s.venue,
        s.location,
        ...(s.tags || "").split(","),
      ].flatMap((t) => (t?.trim() ? [t.trim()] : [])),
    ),
  );
export function topicKey(t: string) {
  return t
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}
export const topicPath = (t: string) =>
  "/topics/" + encodeURIComponent(topicKey(t));
export function storyData(s: Story, members: Member[]) {
  const profile =
    !s.external && members.find((m) => m.active && m.id === s.author);
  const author =
    s.author || s.external
      ? {
          "@type": "Person",
          name: s.byline,
          url: profile ? absolute("/authors/" + profile.id) : undefined,
        }
      : publisher;
  const gallery = s.kind === "Photo gallery";
  return {
    "@type": gallery ? "ImageGallery" : "Article",
    url: absolute(s.url),
    mainEntityOfPage: absolute(s.url),
    headline: clean(s.title),
    name: clean(s.title),
    description: descriptionFor(s),
    datePublished: iso(s.date),
    dateModified: iso(s.updated || s.date),
    publisher,
    author,
    keywords: topics(s),
    articleSection: gallery ? undefined : s.tag,
    image: [s.image, ...s.photos.map((p) => p.image)]
      .map(absolute)
      .filter(Boolean),
  };
}
export const publisher = {
  "@type": "Organization",
  name: "Noetik",
  url: absolute("/"),
};
