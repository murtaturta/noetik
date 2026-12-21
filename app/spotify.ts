export type SpotifyItem = {
  kind: "track" | "album" | "playlist" | "episode";
  id: string;
  canonicalUrl: string;
  embedUrl: string;
};

const URL_RE =
  /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(?:embed\/)?(track|album|playlist|episode)\/([A-Za-z0-9]{10,40})(?:[/?#].*)?$/i;
const URI_RE = /^spotify:(track|album|playlist|episode):([A-Za-z0-9]{10,40})$/i;

export function parseSpotify(raw?: string): SpotifyItem | null {
  const value = (raw || "").trim();
  if (!value) return null;
  const match = value.match(URL_RE) || value.match(URI_RE);
  if (!match) return null;
  const kind = match[1].toLowerCase() as SpotifyItem["kind"];
  const id = match[2];
  return {
    kind,
    id,
    canonicalUrl: `https://open.spotify.com/${kind}/${id}`,
    embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
  };
}
