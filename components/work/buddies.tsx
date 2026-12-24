"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import styles from "./buddies.module.css";

type Name = "tabby" | "puppy" | "bunny";
type Mood = "calm" | "held" | "happy" | "sleepy";

const picture = (name: Name, mood: Mood) => asset(`/work/effort-keeper/buddies/${name}-${mood}.webp`);

/**
 * Buddies standing on a line. Pick one up, throw it, and it hops home. Nothing
 * moves until then. With asleep, they nap until poked and nod off again.
 */
export function Buddies({ names, asleep, className }: { names: Name[]; asleep?: boolean; className?: string }) {
  return (
    <div className={`${styles.line} ${className ?? ""}`}>
      {names.map((name) => (
        <Buddy key={name} name={name} rest={asleep ? "sleepy" : "calm"} />
      ))}
    </div>
  );
}

const GRAVITY = 2600;

function Buddy({ name, rest }: { name: Name; rest: "calm" | "sleepy" }) {
  const button = useRef<HTMLButtonElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const body = useRef({ x: 0, y: 0, r: 0, sx: 1, sy: 1 });
  const frame = useRef(0);
  const grip = useRef<{ x: number; y: number; vx: number; vy: number; t: number; moved: boolean } | null>(null);
  const loaded = useRef(false);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function load() {
    if (loaded.current) return;
    loaded.current = true;
    for (const mood of ["calm", "held", "happy"] as const) new Image().src = picture(name, mood);
  }

  function mood(next: Mood) {
    if (image.current) image.current.src = picture(name, next);
  }

  function draw() {
    const { x, y, r, sx, sy } = body.current;
    if (image.current) image.current.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`;
  }

  /** Runs step with seconds passed until it returns true. */
  function run(step: (dt: number, elapsed: number) => boolean) {
    return new Promise<void>((resolve) => {
      cancelAnimationFrame(frame.current);
      let last = performance.now();
      const start = last;
      const tick = (now: number) => {
        const over = step(Math.min(0.032, (now - last) / 1000), (now - start) / 1000);
        last = now;
        draw();
        if (over) resolve();
        else frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    });
  }

  /** One hop to x. The feet squash before and after. */
  async function hop(to: number, height: number) {
    const b = body.current;
    const from = b.x;
    const time = 2 * Math.sqrt((2 * height) / GRAVITY);
    await run((_, t) => {
      const k = Math.min(1, t / 0.09);
      b.sx = 1 + 0.12 * k;
      b.sy = 1 - 0.14 * k;
      return k === 1;
    });
    await run((_, t) => {
      const k = Math.min(1, t / time);
      b.x = from + (to - from) * k;
      b.y = -4 * height * k * (1 - k);
      b.r = (to > from ? 1 : to < from ? -1 : 0) * 8 * Math.sin(k * Math.PI);
      b.sx = 1 - 0.06 * Math.sin(k * Math.PI);
      b.sy = 1 + 0.08 * Math.sin(k * Math.PI);
      return k === 1;
    });
    await settle(0.16);
  }

  function settle(depth: number) {
    const b = body.current;
    return run((_, t) => {
      const k = Math.min(1, t / 0.32);
      const wave = Math.sin(k * Math.PI * 2.2) * (1 - k) ** 2 * depth;
      b.sx = 1 + wave;
      b.sy = 1 - wave;
      b.r *= 0.8;
      return k === 1;
    });
  }

  async function home() {
    const b = body.current;
    mood("happy");
    // A long throw is a few big hops, so nobody waits for the walk back.
    const stride = Math.max(110, Math.abs(b.x) / 4);
    while (Math.abs(b.x) > 1) {
      const step = Math.sign(-b.x) * Math.min(Math.abs(b.x), stride);
      await hop(b.x + step, 22 + stride * 0.06);
    }
    b.x = 0;
    b.r = 0;
    draw();
    await run((_, t) => t > 0.7);
    if (rest === "sleepy") {
      mood("calm");
      await run((_, t) => t > 2.4);
    }
    mood(rest);
  }

  async function poke() {
    if (reduced()) {
      mood("happy");
      window.setTimeout(() => mood(rest), 900);
      return;
    }
    mood("happy");
    await hop(body.current.x, 44);
    await home();
  }

  async function fall(vx: number, vy: number) {
    const b = body.current;
    const box = button.current?.getBoundingClientRect();
    const left = box ? -box.left + 4 : -200;
    const right = box ? document.documentElement.clientWidth - box.right - 4 : 200;
    let bounces = 0;
    await run((dt) => {
      vy += GRAVITY * dt;
      b.x += vx * dt;
      b.y += vy * dt;
      b.r += (vx * 0.02 - b.r) * Math.min(1, dt * 8);
      if (b.x < left || b.x > right) {
        b.x = Math.max(left, Math.min(right, b.x));
        vx *= -0.5;
      }
      if (b.y >= 0 && vy > 0) {
        b.y = 0;
        vx *= 0.5;
        if (vy < 260 || bounces++ > 1) return true;
        vy *= -0.32;
      }
      return false;
    });
    await settle(0.24);
    await home();
  }

  return (
    <button
      ref={button}
      type="button"
      className={styles.buddy}
      aria-label={`${rest === "sleepy" ? "Wake" : "Poke"} the ${name === "tabby" ? "kitten" : name}`}
      onPointerEnter={load}
      onFocus={load}
      onClick={(event) => {
        // Pointers are handled below; this is Enter and Space.
        if (event.detail === 0) poke();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        load();
        event.currentTarget.setPointerCapture(event.pointerId);
        cancelAnimationFrame(frame.current);
        grip.current = {
          x: event.clientX - body.current.x,
          y: event.clientY - body.current.y,
          vx: 0,
          vy: 0,
          t: event.timeStamp,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const g = grip.current;
        if (!g || reduced()) return;
        const x = event.clientX - g.x;
        const y = Math.min(0, event.clientY - g.y);
        const b = body.current;
        if (!g.moved && Math.hypot(x - b.x, y - b.y) < 4) return;
        if (!g.moved) mood("held");
        g.moved = true;
        const dt = Math.max(4, event.timeStamp - g.t) / 1000;
        g.vx = g.vx * 0.5 + ((x - b.x) / dt) * 0.5;
        g.vy = g.vy * 0.5 + ((y - b.y) / dt) * 0.5;
        g.t = event.timeStamp;
        Object.assign(b, { x, y, sx: 0.96, sy: 1.05, r: Math.max(-24, Math.min(24, g.vx * 0.02)) });
        draw();
      }}
      onPointerUp={(event) => {
        const g = grip.current;
        grip.current = null;
        if (!g) return;
        if (!g.moved) {
          poke();
          return;
        }
        // A pause before letting go means it's put down, not thrown.
        const thrown = event.timeStamp - g.t < 80;
        const limit = (v: number) => Math.max(-1600, Math.min(1600, v));
        fall(thrown ? limit(g.vx) : 0, thrown ? limit(g.vy) : 0);
      }}
      onPointerCancel={() => {
        if (grip.current) fall(0, 0);
        grip.current = null;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={image} src={picture(name, rest)} alt="" width={400} height={400} draggable={false} />
    </button>
  );
}
