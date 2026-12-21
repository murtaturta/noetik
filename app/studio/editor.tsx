"use client";
import { useState, useRef, useEffect } from "react";
import { blank, Member, Entry, Story, types, effects } from "../model";
import { sections, clean } from "../stories";
import { Cover } from "../cover";
import { request } from "./studio";
import SearchAssistant from "./search-assistant";
import DOMPurify from "dompurify";

export default function Editor({
  me,
  members,
  entry,
  images,
  stories,
  back,
}: {
  me: Member;
  members: Member[];
  entry?: Entry;
  images: string[];
  stories: Story[];
  back: () => void;
}) {
  const manager = me.role !== "Writer",
    locked = !manager && ["Review", "Scheduled"].includes(entry?.status || "");
  const [s, set] = useState<Story>(entry?.draft || { ...blank, author: me.id });
  const [media, library] = useState(images),
    [note, comment] = useState(entry?.note || ""),
    [due, when] = useState(""),
    [feedback, tell] = useState(""),
    [preview, show] = useState(false),
    [dirty, mark] = useState(false),
    [busy, wait] = useState(false),
    [pick, choose] = useState("");
  const div = useRef<HTMLDivElement>(null),
    id = useRef(entry?.id || ""),
    version = useRef(entry?.version || 0),
    drag = useRef(-1);
  const rich = useRef(
    s.rich ||
      [s.text, s.heading, ...s.body]
        .filter(Boolean)
        .map(
          (t) =>
            "<p>" + t.replaceAll("&", "&amp;").replaceAll("<", "&lt;") + "</p>",
        )
        .join(""),
  );
  const [revision, bump] = useState(0),
    saving = useRef(false);
  const photographer =
    members.find((m) => m.id === s.photographer)?.name || s.credit;
  const writer =
    s.external || members.find((m) => m.id === s.author)?.name || "Noetik";
  function patch(p: Partial<Story>) {
    set((prev) => ({ ...prev, ...p }));
    mark(true);
    bump((n) => n + 1);
  }
  useEffect(() => {
    if (div.current) div.current.innerHTML = DOMPurify.sanitize(rich.current);
  }, []);
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty && !saving.current) e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (
      !dirty ||
      locked ||
      !s.title.trim() ||
      busy ||
      entry?.status === "Scheduled" ||
      entry?.status === "Review"
    )
      return;
    const t = setTimeout(() => save("Draft", true), 2200);
    return () => clearTimeout(t);
  }, [revision, busy, dirty]);
  async function save(action: string, auto = false) {
    if (saving.current) return;
    if (action === "Unpublish" && !confirm("Remove the published version?"))
      return;
    saving.current = true;
    if (!auto) wait(true);
    tell("Saving…");
    try {
      const key = await request(action, {
        ...s,
        rich: rich.current,
        note,
        photos: JSON.stringify(s.photos),
        id: id.current,
        version: version.current,
        due: new Date(due).getTime(),
      });
      id.current = key;
      version.current++;
      if (!auto) {
        location.replace("/studio?tab=Dashboard");
        return;
      }
      tell("Draft saved");
      mark((old) => (counter.current === revision ? false : old));
    } catch (e) {
      tell((e as Error).message);
    } finally {
      saving.current = false;
      wait(false);
    }
  }
  const counter = useRef(0);
  counter.current = revision;
  async function upload(files: File[], cover = false) {
    if (!files.length || busy) return;
    if (!cover && s.photos.length + files.length > 24) {
      tell("Choose up to 24 gallery photos in total.");
      return;
    }
    wait(true);
    tell("Uploading…");
    try {
      const urls = [];
      for (const file of files) {
        const url = await request("upload", { file });
        urls.push(url);
        library((old) => [url, ...old]);
      }
      if (cover) patch({ image: urls[0], alt: "" });
      else
        patch({
          photos: [
            ...s.photos,
            ...urls.map((image) => ({ image, credit: "", alt: "" })),
          ],
        });
      tell("");
    } catch (e) {
      tell(String(e));
    } finally {
      wait(false);
    }
  }
  function insertLink(item: Story) {
    const body = div.current;
    if (
      !body ||
      locked ||
      busy ||
      !/^\/(articles|photography)\/[\w-]+$/.test(item.url)
    )
      return;
    const paragraph = document.createElement("p");
    const link = document.createElement("a");
    link.href = item.url;
    link.textContent = clean(item.title);
    paragraph.appendChild(link);
    body.appendChild(paragraph);
    rich.current = body.innerHTML;
    patch({});
  }
  function move(i: number, j: number) {
    const photos = s.photos.slice();
    if (i < 0 || j < 0 || j >= photos.length) return;
    photos.splice(j, 0, ...photos.splice(i, 1));
    patch({ photos });
  }
  function memberOptions() {
    return members
      .filter((m) => m.active || m.id === s.author || m.id === s.photographer)
      .map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ));
  }
  const fixed = Boolean(entry?.live || entry?.draft.date);
  return (
    <div data-dirty={dirty}>
      <div className="heading">
        <h1>{locked ? "In review" : entry ? "Edit story" : "New content"}</h1>
        <button onClick={() => show(!preview)}>
          {preview ? "Back to editor" : "Preview"}
        </button>
      </div>
      {preview && (
        <section className="proof">
          <div className="kicker">
            {s.kind} · {s.venue} {s.day}
          </div>
          <h1>{clean(s.title)}</h1>
          <p>{s.intro}</p>
          <p>
            By {writer} · Photography by {photographer}
          </p>
          <img src={s.image} alt={s.alt} />
          <div
            className="rich"
            onClick={(e) => e.preventDefault()}
            onAuxClick={(e) => e.preventDefault()}
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(rich.current, {
                FORBID_TAGS: ["form", "img", "iframe", "style"],
              }),
            }}
          />
          {s.photos.map((p, i) => (
            <figure key={i}>
              <img src={p.image} alt={p.alt} />
              <figcaption>{p.credit || photographer}</figcaption>
            </figure>
          ))}
        </section>
      )}
      <fieldset className="compose" disabled={locked || busy} hidden={preview}>
        <div>
          <section className="panel">
            <label>
              Format
              <select
                value={s.kind}
                onChange={(e) =>
                  patch({
                    kind: e.target.value,
                    section: e.target.value === "Live review" ? 8 : s.section,
                  })
                }
              >
                {types.map((t) => (
                  <option
                    key={t}
                    disabled={
                      fixed &&
                      (t === "Photo gallery") !==
                        (entry?.draft.kind === "Photo gallery")
                    }
                  >
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Headline
              <input
                value={s.title}
                maxLength={180}
                onChange={(e) => patch({ title: e.target.value })}
                placeholder="Give your story a title"
              />
            </label>
            {s.kind !== "Article" && (
              <div className="pair">
                <label>
                  Venue
                  <input
                    value={s.venue}
                    onChange={(e) => patch({ venue: e.target.value })}
                  />
                </label>
                <label>
                  Concert date
                  <input
                    type="date"
                    value={s.day}
                    onChange={(e) => patch({ day: e.target.value })}
                  />
                </label>
              </div>
            )}
            <label>
              Summary
              <textarea
                value={s.intro}
                onChange={(e) => patch({ intro: e.target.value })}
              />
            </label>
            <div className="tools">
              {[
                ["bold", "Bold"],
                ["italic", "Italic"],
                ["formatBlock", "Heading", "h2"],
                ["formatBlock", "Paragraph", "p"],
                ["formatBlock", "Quote", "blockquote"],
                ["insertUnorderedList", "List"],
                ["unlink", "Unlink"],
                ["removeFormat", "Clear"],
              ].map(([cmd, t, val]) => (
                <button
                  key={t}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    div.current?.focus();
                    document.execCommand(cmd, false, val);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div
              role="textbox"
              aria-label="Story body"
              ref={div}
              className="editbox"
              onClick={(e) => {
                if ((e.target as Element).closest("a")) e.preventDefault();
              }}
              onAuxClick={(e) => e.preventDefault()}
              contentEditable={!locked && !busy}
              onDrop={(e) => e.preventDefault()}
              onPaste={(e) => {
                e.preventDefault();
                document.execCommand(
                  "insertText",
                  false,
                  e.clipboardData.getData("text/plain"),
                );
              }}
              onInput={(e) => {
                rich.current = e.currentTarget.innerHTML;
                patch({});
              }}
            />
          </section>
          <SearchAssistant
            s={s}
            original={entry?.draft.slug}
            fixed={fixed}
            stories={stories}
            html={rich.current}
            patch={patch}
            insert={insertLink}
            writer={writer}
            photographer={photographer}
          />
          <section className="panel">
            <h2>Gallery · {s.photos.length}/24</h2>
            <label
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!locked) upload(Array.from(e.dataTransfer.files));
              }}
            >
              Drop photos here or choose multiple files
              <input
                multiple
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => upload(Array.from(e.target.files || []))}
              />
            </label>
            <button
              disabled={s.photos.length >= 24}
              onClick={() => choose("gallery")}
            >
              Add from library
            </button>
            {s.photos.map((photo, i) => (
              <div
                key={photo.image + i}
                className="shot"
                draggable={!locked}
                onDragStart={() => (drag.current = i)}
                onDragEnd={() => (drag.current = -1)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!locked) move(drag.current, i);
                }}
              >
                <img src={photo.image} alt={photo.alt} />
                <div>
                  <label>
                    Description {i + 1}
                    <input
                      value={photo.alt}
                      onChange={(e) =>
                        patch({
                          photos: s.photos.map((p, k) =>
                            k === i ? { ...p, alt: e.target.value } : p,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Credit override
                    <input
                      value={photo.credit}
                      placeholder={photographer || "Use photographer credit"}
                      onChange={(e) =>
                        patch({
                          photos: s.photos.map((p, k) =>
                            k === i ? { ...p, credit: e.target.value } : p,
                          ),
                        })
                      }
                    />
                  </label>
                  <button disabled={!i} onClick={() => move(i, i - 1)}>
                    ↑
                  </button>
                  <button
                    disabled={i === s.photos.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    onClick={() =>
                      patch({ photos: s.photos.filter((_, k) => i !== k) })
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
        <div>
          <section className="panel">
            <h2>Cover</h2>
            <div className="pair compare">
              <div>
                Original
                <img src={s.image} alt="Article cover" />
              </div>
              <div>
                Homepage
                <Cover s={s} />
              </div>
            </div>
            <div className="coverActions">
              <label className="fileBtn">
                Upload cover
                <input
                  type="file"
                  className="srOnlyFile"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    upload(Array.from(e.target.files || []), true)
                  }
                />
              </label>
              <button type="button" onClick={() => choose("cover")}>
                Choose from library
              </button>
            </div>
            <label>
              Cover description
              <input
                value={s.alt}
                onChange={(e) => patch({ alt: e.target.value })}
              />
            </label>
            <label>
              Treatment
              <select
                value={s.effect}
                onChange={(e) => patch({ effect: e.target.value })}
              >
                {effects.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            {s.effect === "Custom tint" && (
              <label>
                Tint colour
                <div className="colorRow">
                  <input
                    type="color"
                    aria-label="Custom colour"
                    value={s.color}
                    onChange={(e) => patch({ color: e.target.value })}
                  />
                  <code>{s.color.toUpperCase()}</code>
                </div>
              </label>
            )}
            <label>
              <input
                type="checkbox"
                checked={s.grain}
                onChange={(e) => patch({ grain: e.target.checked })}
              />{" "}
              Grain
            </label>
          </section>
          <section className="panel">
            <h2>Credits & filing</h2>
            <label>
              Writer
              <select
                disabled={!manager}
                value={s.author}
                onChange={(e) => patch({ author: +e.target.value })}
              >
                {!s.author && <option value={0}>Noetik</option>}
                {memberOptions()}
              </select>
            </label>
            <label>
              Guest byline override
              <input
                value={s.external}
                onChange={(e) => patch({ external: e.target.value })}
              />
            </label>
            <label>
              Photographer
              <select
                value={s.photographer}
                onChange={(e) => patch({ photographer: +e.target.value })}
              >
                <option value={0}>External credit</option>
                {memberOptions()}
              </select>
            </label>
            {!s.photographer && (
              <label>
                Photo credit
                <input
                  value={s.credit}
                  onChange={(e) => patch({ credit: e.target.value })}
                />
              </label>
            )}
            <label>
              Section
              <select
                value={s.section}
                onChange={(e) => patch({ section: +e.target.value })}
              >
                {sections.slice(1).map((a, i) => (
                  <option key={i} value={i + 1}>
                    {a[1]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Topic
              <select
                value={s.topic}
                onChange={(e) => patch({ topic: e.target.value })}
              >
                {["Music", "Opinion", "Culture"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Spotify link (optional)
              <input
                type="url"
                value={s.spotify || ""}
                placeholder="https://open.spotify.com/track/..."
                onChange={(e) => patch({ spotify: e.target.value })}
              />
            </label>
            {manager && (
              <>
                <label>
                  Homepage priority · {s.priority ?? (s.lead ? 100 : 0)}
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    aria-label="Homepage priority"
                    value={s.priority ?? (s.lead ? 100 : 0)}
                    onChange={(e) =>
                      patch({
                        priority: +e.target.value,
                        lead: +e.target.value === 100,
                      })
                    }
                  />
                </label>
                <label>
                  Schedule in local time
                  <input
                    type="datetime-local"
                    value={due}
                    onChange={(e) => when(e.target.value)}
                  />
                </label>
              </>
            )}
            <label>
              Editorial feedback
              <textarea
                readOnly={!manager}
                value={note}
                onChange={(e) => {
                  comment(e.target.value);
                  patch({});
                }}
              />
            </label>
          </section>
        </div>
      </fieldset>
      {pick && (
        <div className="picker panel">
          <button onClick={() => choose("")}>Close ×</button>
          <div className="photos">
            {media.map((url) => (
              <button
                key={url}
                onClick={() => {
                  patch(
                    pick === "cover"
                      ? { image: url, alt: "" }
                      : {
                          photos: [
                            ...s.photos,
                            { image: url, alt: "", credit: "" },
                          ],
                        },
                  );
                  choose("");
                }}
              >
                <img src={url} alt="Select photo" />
              </button>
            ))}
          </div>
          {!media.length && <p>Upload a photo first.</p>}
        </div>
      )}
      <div className="actions">
        <span role="status">
          {feedback ||
            (locked ? "With editor" : dirty ? "Unsaved changes" : "")}
        </span>
        {locked ? (
          <button onClick={back}>Back</button>
        ) : (
          <fieldset disabled={busy}>
            <button onClick={() => save("Draft")}>Save draft</button>
            {manager ? (
              <>
                {entry && (
                  <button onClick={() => save("Return")}>
                    Request changes
                  </button>
                )}
                {entry?.live && (
                  <button onClick={() => save("Unpublish")}>Unpublish</button>
                )}{" "}
                {due && (
                  <button onClick={() => save("Schedule")}>Schedule</button>
                )}
                <button className="primary" onClick={() => save("Publish")}>
                  Publish locally
                </button>
              </>
            ) : (
              <button className="primary" onClick={() => save("Review")}>
                Submit for review
              </button>
            )}
          </fieldset>
        )}
      </div>
    </div>
  );
}
