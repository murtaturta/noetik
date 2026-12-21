import { parseSpotify } from "./spotify";

export default function SpotifyEmbed({ url }: { url?: string }) {
  const item = parseSpotify(url);
  if (!item) return null;
  const height = item.kind === "track" || item.kind === "episode" ? 152 : 352;
  return (
    <section className="spotifyDeck" aria-label="Spotify preview">
      <iframe
        src={item.embedUrl}
        width="100%"
        height={height}
        loading="lazy"
        title="Spotify audio player"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </section>
  );
}
