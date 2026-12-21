import { effects, type Story, type Gig } from "./model";

export const blocks = ["Latest", "Feature", "Trending", "Photography"] as const;
export type Block = (typeof blocks)[number];
export type Placement = {
  hero: string;
  feature: string;
  headline: string;
  effect: string;
  tint: string;
  order: Block[];
  hidden: Block[];
  pinned: string[];
  slides: number;
  latest: number;
  trending: number;
  photography: number;
  gigs: number;
  fresh: number;
  engagement: number;
  priority: number;
};

export function parsePlacement(raw: string): Placement {
  let obj: Partial<Placement> = {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") obj = parsed;
  } catch {}
  const text = (s: unknown) =>
    typeof s === "string" ? s.trim().slice(0, 200) : "";
  const int = (v: unknown, fallback: number, max = 100, min = 0) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(min, Math.min(max, Math.round(v)))
      : fallback;
  const names = (list: unknown) =>
    Array.isArray(list) ? blocks.filter((x) => list.includes(x)) : [];
  const order = Array.isArray(obj.order)
    ? obj.order.filter((n) => blocks.includes(n))
    : [];
  return {
    hero: text(obj.hero),
    feature: text(obj.feature),
    headline: text(obj.headline).slice(0, 80),
    effect: obj.effect && effects.includes(obj.effect) ? obj.effect : "",
    tint: /^#[0-9a-f]{6}$/i.test(text(obj.tint)) ? text(obj.tint) : "#b8231c",
    hidden: names(obj.hidden),
    order: [...new Set([...order, ...blocks])],
    pinned: Array.isArray(obj.pinned) ? obj.pinned.slice(0, 4).map(text) : [],
    slides: int(obj.slides, 5, 5, 1),
    latest: int(obj.latest, 4, 4, 1),
    gigs: int(obj.gigs, 5, 5, 1),
    trending: int(obj.trending, 4, 4, 1),
    photography: int(obj.photography, 3, 3, 1),
    fresh: int(obj.fresh, 50),
    engagement: int(obj.engagement, 30),
    priority: int(obj.priority, 20),
  };
}

export const topics = ["All", "Music", "Culture", "Opinion"];
export const istanbulDay = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(
    new Date(),
  );
const time = (s: Story) => Date.parse(s.date) || 0;
const views = (s: Story) => Math.max(0, s.views || 0);
export function arrange(
  stories: Story[],
  cfg: Placement,
  events: Gig[] = [],
  today = istanbulDay(),
) {
  const enabled = (block: Block) => !cfg.hidden.includes(block);
  const sorted = [...stories].sort((a, b) => time(b) - time(a));
  const articles = sorted.filter((s) => s.kind !== "Photo gallery");
  const maxViews = articles.reduce((best, s) => Math.max(best, views(s)), 0);
  const now = Date.parse(today);
  function score(s: Story) {
    const days = Math.max(0, (now - time(s)) / 86400000);
    const priority = Math.max(
      0,
      Math.min(100, s.priority ?? (s.lead ? 100 : 0)),
    );
    return (
      cfg.fresh / (1 + days / 7) +
      (cfg.priority * priority) / 100 +
      (maxViews
        ? (cfg.engagement * Math.log1p(views(s))) / Math.log1p(maxViews)
        : 0)
    );
  }
  const ranked = [...articles].sort(
    (a, b) => score(b) - score(a) || time(b) - time(a),
  );
  const used = new Set<string>();
  const free = (s: Story) => !used.has(s.slug);
  const take = (s: Story | undefined) => {
    if (s) used.add(s.slug);
    return s;
  };
  function select(pool: Story[], n: number) {
    const result = pool.filter(free).slice(0, n);
    result.forEach(take);
    return result;
  }
  // A venue always owns its fixed slot, even if a manual pick references it.
  const venue = take(articles.find((s) => s.section === 3));
  const feature = enabled("Feature")
    ? take(articles.find((s) => s.slug === cfg.feature))
    : undefined;
  const hero = take(articles.find((s) => s.slug === cfg.hero && free(s)));
  const pins = enabled("Latest")
    ? cfg.pinned
        .slice(0, cfg.latest)
        .map((slug) => take(articles.find((s) => s.slug === slug && free(s))))
    : [];
  const banner = enabled("Feature")
    ? feature ||
      take(
        articles.find((s) => s.slug === "h3nce" && s.sample && free(s)) ||
          articles.find((s) => s.section === 2 && free(s)),
      )
    : undefined;
  const columns = [4, 1, 5].map((section) =>
    articles.find((s) => s.section === section && free(s)),
  );
  const cover =
    hero ||
    take(
      ranked.find((s) => free(s) && !columns.includes(s)) || ranked.find(free),
    );
  columns.forEach(take);
  const latest: Story[] = [];
  if (enabled("Latest"))
    for (let i = 0; i < cfg.latest; i++) {
      const item = pins[i] || take(articles.find(free));
      if (item) latest.push(item);
    }
  const photography = enabled("Photography")
    ? select(
        sorted.filter((s) => s.kind === "Photo gallery" || s.photos.length),
        cfg.photography,
      )
    : [];
  const trending = enabled("Trending")
    ? select(
        articles
          .filter((s) => views(s) > 0)
          .sort((a, b) => views(b) - views(a)),
        cfg.trending,
      )
    : [];
  const heroes = cover ? [cover, ...select(ranked, cfg.slides - 1)] : [];
  const feeds = topics.map((t) =>
    !enabled("Latest") || t === "All"
      ? latest
      : articles
          .filter((s) => s.topic === t && (latest.includes(s) || free(s)))
          .slice(0, cfg.latest),
  );
  const gigs = events
    .filter((e) => e.day >= today)
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, cfg.gigs);
  const styled =
    banner && feature
      ? {
          ...banner,
          title: cfg.headline || banner.title,
          effect: cfg.effect || banner.effect,
          color: cfg.effect === "Custom tint" ? cfg.tint : banner.color,
        }
      : banner;
  return {
    heroes,
    feeds,
    venue,
    banner: styled,
    columns,
    gigs,
    trending,
    photography,
    order: cfg.order,
  };
}
export type Slots = ReturnType<typeof arrange>;
