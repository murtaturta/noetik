"use client";
import { useState, useRef, useEffect } from "react";
import type { Photo } from "./model";

export default function Gallery({
  photos,
  credit,
}: {
  photos: Photo[];
  credit: string;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<[number, number] | null>(null);
  const active = photos[index];
  const move = (delta: number) =>
    setIndex((i) => (i + delta + photos.length) % photos.length);
  useEffect(() => {
    setIndex(0);
  }, [photos]);
  if (!photos.length) return null;
  const common = photos[0].credit || credit;
  const uniform = photos.every((p) => (p.credit || credit) === common);
  return (
    <section id="gallery" aria-label="Photography">
      <h2>Photography</h2>
      {uniform && common && <div className="sheetCredit">{common}</div>}
      <div
        className="contactSheet"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "clamp(5px, 1.2vw, 20px)",
        }}
      >
        {photos.map((photo, i) => (
          <figure key={i} style={{ minWidth: 0, margin: 0 }}>
            <button
              style={{
                display: "block",
                position: "relative",
                padding: 0,
                width: "100%",
                aspectRatio: "4 / 3",
                overflow: "hidden",
                border: 0,
              }}
              type="button"
              aria-label={
                "Open photo " +
                (i + 1) +
                " of " +
                photos.length +
                " · " +
                photo.alt
              }
              onClick={() => {
                setIndex(i);
                setOpen(true);
                dialog.current?.showModal();
              }}
            >
              <img
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
                src={photo.image}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
              />
            </button>
            {!uniform && <figcaption>{photo.credit || credit}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        className="viewer"
        ref={dialog}
        aria-label="Photo viewer"
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="viewerBody">
          <div className="viewerBar">
            <span className="viewerTitle">NOETIK / Photography</span>
            <button
              aria-label="Close photo"
              onClick={() => dialog.current?.close()}
            >
              ✕
            </button>
          </div>
          <div
            className="viewerImage"
            onTouchStart={(e) => {
              let t = e.touches[0];
              origin.current =
                e.touches.length === 1 ? [t.clientX, t.clientY] : null;
            }}
            onTouchCancel={() => (origin.current = null)}
            onTouchEnd={(e) => {
              if (!origin.current) return;
              let t = e.changedTouches[0],
                dx = t.clientX - origin.current[0],
                dy = t.clientY - origin.current[1];
              origin.current = null;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4)
                move(dx < 0 ? 1 : -1);
            }}
          >
            {open && active && (
              <img src={active.image} alt={active.alt} draggable={false} />
            )}
          </div>
          <div className="viewerBar">
            {photos.length > 1 && (
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                ←
              </button>
            )}
            <div aria-live="polite" aria-atomic="true">
              {active?.credit || credit}
              <span className="srOnly"> {active?.alt}</span>
            </div>
            {photos.length > 1 && (
              <button aria-label="Next photo" onClick={() => move(1)}>
                →
              </button>
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}
