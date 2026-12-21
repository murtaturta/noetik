import type { MetadataRoute } from "next";
import { catalog } from "./db";
import { origin, iso } from "./seo";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  const { list, members, groups, events } = catalog();
  const stories = list.filter((s) => !s.sample);
  const pages = [
    "/",
    "/about",
    "/team",
    "/columns",
    ...groups
      .filter((g) => g[2].some((i) => !list[i].sample))
      .map((g) => "/" + g[0]),
  ];
  if (stories.some((s) => s.photos.length || s.kind === "Photo gallery"))
    pages.push("/photography");
  const gigs = events.filter((g) => !g.id.startsWith("demo"));
  if (gigs.length) pages.push("/calendar");
  return [
    ...pages.map((path) => ({ url: origin + path })),
    ...stories.map((s) => ({
      url: origin + s.url,
      lastModified: iso(s.updated || s.date),
      images: [s.image, ...s.photos.map((p) => p.image)].map(
        (src) => origin + src,
      ),
    })),
    ...members
      .filter((m) => m.active)
      .map((m) => ({ url: origin + "/authors/" + m.id })),
    ...gigs.map((g) => ({ url: origin + "/concerts/" + g.id })),
  ];
}
