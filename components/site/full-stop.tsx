"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./full-stop.module.css";

const HITS = 5;
/** Radius of the target, and the room it keeps from the edges. */
const EDGE = 28;

// The target is gone before the finger lifts, so the tap's click would land on
// whatever is under it, which can be a link.
function swallowClick() {
  const stop = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener("click", stop, { capture: true, once: true });
  window.setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 400);
}

/**
 * The full stop after KovaaK Games is an aim trainer. Hit it and it jumps five
 * times around the intro, then goes home and leaves the time. It's a toy for a
 * pointer: hidden from screen readers and out of the tab order.
 */
export function FullStop() {
  const home = useRef<HTMLSpanElement>(null);
  const start = useRef(0);
  const [hits, setHits] = useState<number | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState<string | null>(null);

  const playing = hits !== null;

  // Left alone, it goes home without a time.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setHits(null);
      setAt({ x: 0, y: 0 });
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [playing, hits]);

  useEffect(() => {
    if (!time) return;
    const timer = window.setTimeout(() => setTime(null), 5000);
    return () => window.clearTimeout(timer);
  }, [time]);

  function jump() {
    const dot = home.current?.getBoundingClientRect();
    const area = home.current?.closest("section")?.getBoundingClientRect();
    if (!dot || !area) return;
    const x0 = dot.left + dot.width / 2;
    const y0 = dot.top + dot.height / 2;
    const right = document.documentElement.clientWidth - EDGE;
    const left = Math.max(area.left, EDGE);
    const top = Math.max(area.top, EDGE);
    const bottom = Math.max(top + 1, Math.min(area.bottom, window.innerHeight - EDGE));
    const width = Math.min(area.right, right) - left;
    const next = { x: 0, y: 0 };
    // Far enough from the last place to need a flick.
    for (let i = 0; i < 20; i++) {
      next.x = left + Math.random() * width - x0;
      next.y = top + Math.random() * (bottom - top) - y0;
      if (Math.hypot(next.x - at.x, next.y - at.y) > width * 0.3) break;
    }
    setAt(next);
  }

  function hit(event: React.PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    swallowClick();
    if (hits === null) {
      start.current = event.timeStamp;
      setTime(null);
      setHits(0);
      jump();
    } else if (hits + 1 < HITS) {
      setHits(hits + 1);
      jump();
    } else {
      setHits(null);
      setAt({ x: 0, y: 0 });
      setTime(`${HITS} hits, ${((event.timeStamp - start.current) / 1000).toFixed(2)} s`);
    }
  }

  return (
    <span ref={home} className={styles.stop}>
      <span className={styles.text}>.</span>
      <span
        className={styles.target}
        data-playing={playing}
        style={{ translate: `${at.x}px ${at.y}px` }}
        onPointerDown={hit}
        aria-hidden="true"
      >
        <span key={hits} className={styles.dot} />
      </span>
      {time && (
        <span className={styles.time} aria-hidden="true">
          {time}
        </span>
      )}
    </span>
  );
}
