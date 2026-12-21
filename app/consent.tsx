"use client";
import { useEffect, useRef, useState } from "react";
export function ReadCount({ slug }: { slug: string }) {
  return <span hidden data-read={slug} />;
}
export function Preferences({ enabled }: { enabled: boolean }) {
  const [choice, pick] = useState(""),
    panel = useRef<HTMLDialogElement>(null),
    sent = useRef("");
  useEffect(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem("noetik-preference") || "null",
      );
      if (data?.until > Date.now()) pick(data.choice);
      else localStorage.removeItem("noetik-preference");
    } catch {}
  }, []);
  useEffect(() => {
    const slug =
      document.querySelector<HTMLElement>("[data-read]")?.dataset.read;
    if (!enabled || choice !== "yes" || !slug || sent.current === slug) return;
    sent.current = slug;
    fetch("/api/read?article=" + encodeURIComponent(slug), {
      method: "POST",
      headers: { "X-Noetik": "allow" },
      credentials: "omit",
    }).catch(() => {});
  }, [choice, enabled]);
  function save(v: string) {
    try {
      localStorage.setItem(
        "noetik-preference",
        JSON.stringify({ choice: v, until: Date.now() + 90 * 86400000 }),
      );
    } catch {}
    pick(v);
    panel.current?.close();
  }
  return (
    <>
      <button className="prefLink" onClick={() => panel.current?.showModal()}>
        Cookie preferences
      </button>
      <dialog ref={panel} className="consent" aria-labelledby="prefTitle">
        <h2 id="prefTitle">Reader privacy</h2>
        <p>
          {enabled
            ? "With your permission we count visits to each article to help select trending stories. We store daily totals for seven days, without reader IDs."
            : "Optional view counting is disabled by the publisher."}
        </p>
        <p>
          Optional counts are {choice === "yes" && enabled ? "on" : "off"}. Your
          choice stays in this browser for 90 days. Change it here at any time.
          Studio uses a separate sign-in cookie. <a href="/cookies">Details</a>
        </p>
        {enabled && <button onClick={() => save("yes")}>Allow counts</button>}
        <button onClick={() => save("no")}>Decline counts</button>
        <button onClick={() => panel.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
