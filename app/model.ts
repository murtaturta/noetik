export type Photo = { image: string; credit: string; alt: string };
export type Story = {
  seoTitle?: string;
  description?: string;
  artist?: string;
  genre?: string;
  location?: string;
  tags?: string;
  spotify?: string;
  priority?: number;
  views?: number;
  kind: string;
  venue: string;
  day: string;
  external: string;
  photographer: number;
  byline: string;
  rich: string;
  photos: Photo[];
  title: string;
  slug: string;
  url: string;
  topic: string;
  tag: string;
  section: number;
  author: number;
  date: string;
  updated: string;
  heading: string;
  text: string;
  body: string[];
  intro: string;
  image: string;
  credit: string;
  alt: string;
  effect: string;
  color: string;
  grain: boolean;
  lead: boolean;
  sample: boolean;
};
export type Entry = {
  id: string;
  owner: number;
  status: string;
  version: number;
  draft: Story;
  live: boolean;
  due: number;
  note: string;
};
export const effects = ["Original", "Monochrome", "Red duotone", "Custom tint"];
export type Member = {
  id: number;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  active: number;
  email?: string;
};
export type Gig = { id: string; artist: string; venue: string; day: string };
export const types = ["Article", "Live review", "Photo gallery"];
export const roles = ["Admin", "Editor", "Writer"];
export const blank: Story = {
  kind: "Article",
  venue: "",
  day: "",
  external: "",
  photographer: 0,
  byline: "",
  rich: "",
  photos: [],
  title: "",
  slug: "",
  url: "",
  topic: "Music",
  tag: "",
  section: 7,
  author: 0,
  date: "",
  updated: "",
  heading: "",
  text: "",
  body: [],
  intro: "",
  image: "/stage.webp",
  credit: "",
  alt: "",
  effect: effects[0],
  color: "#b8231c",
  grain: false,
  lead: false,
  sample: false,
};
export const dateLabel = (v: string) =>
  v.includes("T")
    ? new Date(v).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "Europe/Istanbul",
      })
    : v;
