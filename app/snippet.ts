import type { Story } from "./model";
import { clean } from "./stories";

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replaceAll("ı", "i")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 100)
    .replace(/^-+|-+$/g, "");
}

export function titleFor(story: Story) {
  return clean(story.seoTitle?.trim() || story.title.trim());
}

export function descriptionFor(story: Story) {
  return story.description?.trim() || story.intro.trim() || story.alt.trim();
}
