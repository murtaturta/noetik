"use client";
import { Preferences } from "./consent";
import { useState, useEffect, useRef } from "react";
import { sections, urlFor, clean } from "./stories";

export function Header() {
  const [menu, toggle] = useState(false),
    [expanded, expand] = useState(false);
  const parent = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function close(e: Event) {
      if (!parent.current?.contains(e.target as Node)) {
        toggle(false);
        expand(false);
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  return (
    <header
      id="top"
      ref={parent}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (expanded) {
            expand(false);
            trigger.current?.focus();
          } else toggle(false);
        }
      }}
    >
      <a href="/" aria-label="Noetik home">
        <img className="logo" src="/logo.webp" alt="NOETIK" />
      </a>
      <div className="tagline">
        Independent
        <br />
        Music &amp;
        <br />
        Culture
      </div>
      <button
        className="menu"
        aria-expanded={menu}
        onClick={() => {
          toggle(!menu);
          expand(false);
        }}
      >
        {menu ? "Close" : "Menu"}
      </button>
      <nav aria-label="Main" className={menu ? "visible" : ""}>
        <div
          className="sub"
          onMouseEnter={() => {
            if (matchMedia("(hover:hover) and (min-width:761px)").matches)
              expand(true);
          }}
          onMouseLeave={() => expand(false)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) expand(false);
          }}
        >
          <button
            ref={trigger}
            aria-expanded={expanded}
            onClick={(e) => {
              if (
                e.detail > 0 &&
                matchMedia("(hover:hover) and (min-width:761px)").matches
              )
                expand(true);
              else expand(!expanded);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                expand(true);
                requestAnimationFrame(() =>
                  trigger.current?.nextElementSibling
                    ?.querySelector("a")
                    ?.focus(),
                );
              }
            }}
          >
            Articles <span aria-hidden>⌄</span>
          </button>
          {expanded && (
            <div className="dropdown">
              {sections.slice(0, 6).map((s, i) => (
                <a key={i} href={urlFor(i)}>
                  {s[1]}
                </a>
              ))}
              <a href="/columns">All columns</a>
            </div>
          )}
        </div>
        {[
          "Reviews",
          "Features",
          "Live",
          "Photography",
          "Calendar",
          "About",
        ].map((x) => (
          <a
            lang={x === "About" ? "tr" : "en"}
            key={x}
            href={"/" + x.toLowerCase()}
          >
            {x === "About" ? "Hakkında" : x}
          </a>
        ))}
      </nav>
      <a className="search" href="/search" aria-label="Search">
        <svg
          viewBox="0 0 32 32"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        >
          <circle cx="13" cy="13" r="10" />
          <path d="m20 20 10 10" />
        </svg>
      </a>
    </header>
  );
}
export function Footer({ enabled = false }: { enabled?: boolean }) {
  return (
    <footer>
      <a href="/">Noetik / İstanbul</a>
      <div className="footLinks">
        <a lang="tr" href="/about">
          Hakkında
        </a>
        <a lang="tr" href="/contact">
          İletişim
        </a>
        <a href="/privacy">KVKK &amp; Cookies</a>
        <Preferences enabled={enabled} />
      </div>
      <a href="#top">Top ↑</a>
    </footer>
  );
}
export function Search({ stories }: { stories: import("./model").Story[] }) {
  const [limit, more] = useState(20);
  const [q, set] = useState("");
  const norm = (v: string) =>
    v
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll("ı", "i");
  const matches = stories.filter((s) =>
    norm(
      [
        clean(s.title),
        s.tag,
        s.intro,
        s.byline,
        s.venue,
        s.genre,
        s.tags,
        s.location,
        s.artist,
        s.text,
      ].join(" "),
    ).includes(norm(q.trim())),
  );
  return (
    <>
      <input
        type="search"
        autoFocus
        aria-label="Search the archive"
        placeholder="Artist, writer, venue or story"
        value={q}
        onChange={(e) => {
          set(e.target.value);
          more(20);
        }}
      />
      {matches.slice(0, limit).map((s) => (
        <a className="result" key={s.slug} href={s.url}>
          {clean(s.title)} <span>↗</span>
        </a>
      ))}
      {matches.length > limit && (
        <button onClick={() => more(limit + 20)}>More stories ↓</button>
      )}
      {!matches.length && (
        <p role="status">No matching stories. Try another name.</p>
      )}
    </>
  );
}
