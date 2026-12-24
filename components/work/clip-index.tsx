"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, Link2, X } from "lucide-react";
import { clipGroups, clips, type ClipInfo } from "@/app/work/effort-keeper/_data/clips";
import { Clip } from "./clip";
import styles from "./clip-index.module.css";

const files = (clip: ClipInfo, type: "mp4" | "webp") =>
  Object.fromEntries(
    clip.themes.map((theme) => [theme, `/work/effort-keeper/clips/${clip.id}-${theme}.${type}`])
  );

/** Every clip as a line of text, with one player. Beside the list on a wide screen, over the page on a phone. */
export function ClipIndex() {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const clip = clips[index];

  function show(next: number, address = true) {
    const to = (next + clips.length) % clips.length;
    setIndex(to);
    if (address) {
      try {
        history.replaceState(null, "", `#clip-${clips[to].id}`);
      } catch {
        // Some embedded views don't allow it. The clip still plays.
      }
    }
    if (window.matchMedia("(max-width: 859px)").matches) {
      flushSync(() => setOpen(true));
      if (!dialog.current?.open) dialog.current?.showModal();
    }
  }

  // A link to #clip-<id> opens that clip.
  const follow = useEffectEvent(() => {
    const id = location.hash.replace(/^#clip-/, "");
    const at = location.hash.startsWith("#clip-") ? clips.findIndex((c) => c.id === id) : -1;
    if (at < 0) return;
    const fold = root.current?.closest("details");
    if (fold) fold.open = true;
    root.current?.scrollIntoView({ block: "start" });
    show(at, false);
  });
  useEffect(() => {
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);

  const player = (
    <Clip
      key={clip.id}
      src={files(clip, "mp4")}
      poster={files(clip, "webp")}
      name={clip.title}
      label={`${clip.title}. ${clip.line}`}
      ratio="880 / 1912"
    />
  );

  const about = (
    <div className={styles.about}>
      <div className={styles.text} aria-live="polite">
        <p className={styles.name}>{clip.title}</p>
        <p className={styles.line}>{clip.line}</p>
      </div>
      <div className={styles.tools}>
        <button type="button" className={styles.tool} aria-label="Previous clip" onClick={() => show(index - 1)}>
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" className={styles.tool} aria-label="Next clip" onClick={() => show(index + 1)}>
          <ChevronRight aria-hidden />
        </button>
        <CopyLink key={clip.id} id={clip.id} />
      </div>
    </div>
  );

  return (
    <div ref={root} className={styles.index}>
      <div className={styles.groups}>
        {clipGroups.map((group) => (
          <section key={group.name} className={styles.group}>
            <h3 className={styles.heading}>{group.name}</h3>
            <ul className={styles.names}>
              {group.clips.map((item) => {
                const at = clips.indexOf(item);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={styles.pick}
                      aria-current={at === index ? "true" : undefined}
                      onClick={() => show(at)}
                    >
                      {item.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className={styles.side}>
        {player}
        {about}
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={clip.title}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {open && (
          <div className={styles.sheet}>
            <button
              type="button"
              className={`${styles.tool} ${styles.close}`}
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
            {player}
            {about}
          </div>
        )}
      </dialog>
    </div>
  );
}

function CopyLink({ id }: { id: string }) {
  const [said, setSaid] = useState("Copy link");
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${location.href.split("#")[0]}#clip-${id}`);
      setSaid("Copied");
    } catch {
      setSaid("Couldn't copy");
    }
  }
  return (
    <button type="button" className={`${styles.tool} ${styles.copy}`} onClick={copy}>
      <Link2 aria-hidden />
      <span aria-live="polite">{said}</span>
    </button>
  );
}
