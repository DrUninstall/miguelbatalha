"use client";

import { useEffect } from "react";
import { asset } from "@/lib/asset";
import { themeMove } from "@/lib/theme-move";
import type { Point } from "@/components/theme-toggle";
import styles from "./claw-theme.module.css";

/**
 * On the home and Effort Keeper pages the theme switch does what it does in the app: a buddy claws the
 * light page open to the dark one, and going back the sun comes up out of the
 * switch. The new theme is a view transition snapshot cut to --claw; the torn
 * edge and the buddy are a layer above it.
 */
export function ClawTheme() {
  useEffect(() => {
    const pictures = new Map<string, HTMLImageElement>();
    const fetchPictures = () => {
      for (const pose of ["peek", "rip", "happy"]) {
        const image = new Image();
        image.src = asset(`/work/effort-keeper/buddies/claw-${pose}.webp`);
        pictures.set(pose, image);
      }
    };
    const idle = window.setTimeout(fetchPictures, 1200);
    let busy = false;

    themeMove.current = (theme, origin, apply) => {
      if (busy) return true;
      const ready = pictures.size === 3 && [...pictures.values()].every((p) => p.complete && p.naturalWidth);
      if (theme === "dark" && !ready) return false;
      busy = true;
      play(theme === "dark" ? claws(origin, pictures) : sunrise(origin), apply).finally(() => {
        busy = false;
      });
      return true;
    };
    return () => {
      window.clearTimeout(idle);
      themeMove.current = null;
    };
  }, []);

  return null;
}

type Scene = {
  layer: HTMLElement;
  /** Draws the scene inside the transition. */
  open: () => Promise<void>;
  /** What's left once the page can be used again. */
  after?: () => Promise<void>;
};

async function play({ layer, open, after }: Scene, apply: () => void) {
  const root = document.documentElement;
  root.dataset.claw = "";
  root.style.setProperty("--claw", "inset(0 0 100% 0)");
  const transition = document.startViewTransition(() => {
    apply();
    document.body.append(layer);
  });
  try {
    await transition.ready;
    await open();
  } catch {
    // The browser dropped the transition (a hidden tab, a resize). The theme has changed.
  }
  root.style.setProperty("--claw", "none");
  layer.querySelector("canvas")?.remove();
  transition.skipTransition();
  await transition.finished.catch(() => {});
  delete root.dataset.claw;
  root.style.removeProperty("--claw");
  await after?.();
  layer.remove();
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const quart = (t: number) => 1 - (1 - t) ** 4;
const inOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
const linear = (t: number) => t;

function tween(ms: number, draw: (t: number, raw: number) => void, ease = quart) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const step = (now: number) => {
      const t = clamp((now - start) / ms, 0, 1);
      draw(ease(t), t);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

type Shape = [number, number][];

const toPath = (shapes: Shape[]) =>
  shapes.map((s) => `M${s.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`).join("");

/** The layer, and a canvas that paints a band around a hole. */
function stage() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const layer = document.createElement("div");
  layer.className = styles.layer;
  layer.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  const scale = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = width * scale;
  canvas.height = height * scale;
  layer.append(canvas);
  const g = canvas.getContext("2d");
  const fill = (shapes: Shape[], colour: string, dx = 0, dy = 0) => {
    if (!g) return;
    g.fillStyle = colour;
    g.beginPath();
    for (const shape of shapes) {
      shape.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
      g.closePath();
    }
    g.fill();
  };
  const paint = (hole: Shape[], bands: { shapes: Shape[]; colour: string; dx?: number; dy?: number }[]) => {
    document.documentElement.style.setProperty("--claw", `path("${toPath(hole)}")`);
    if (!g) return;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, width, height);
    for (const band of bands) fill(band.shapes, band.colour, band.dx, band.dy);
    g.globalCompositeOperation = "destination-out";
    fill(hole, "#000");
  };
  return { layer, paint, width, height };
}

function claws(origin: Point, pictures: Map<string, HTMLImageElement>): Scene {
  const { layer, paint, width: W, height: H } = stage();
  const size = clamp(W * 0.2, 150, 240);
  const cat = document.createElement("div");
  cat.className = styles.cat;
  cat.style.width = `${size}px`;
  layer.append(cat);
  const pose = (name: string) => {
    const image = pictures.get(name);
    if (image) cat.replaceChildren(image);
  };
  const at = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };
  // x and y are where the feet are: 89% down the drawing.
  const put = (next: Partial<typeof at>) => {
    Object.assign(at, next);
    cat.style.transform = `translate(${at.x - size / 2}px, ${at.y - size * 0.89}px) rotate(${at.r}deg) scale(${at.sx}, ${at.sy})`;
  };

  // Three tears from the switch down to the left. Each is bowed, with a ragged edge that's fixed for the whole tear.
  const POINTS = 44;
  const gap = clamp(W * 0.16, 96, 190);
  const slant = clamp(W * 0.4, 130, 460);
  const startX = Math.min(origin.x - gap * 0.2, W - 40);
  const tears = [0, 1, 2].map((k) => ({
    from: startX - k * gap,
    to: startX - k * gap - slant,
    bow: 34 + k * 8,
    edge: [0, 1].map(() =>
      Array.from({ length: POINTS + 1 }, () => (Math.random() * 2 - 1) * (Math.random() < 0.25 ? 1.8 : 0.8))
    ),
  }));
  const top = -60;
  const bottom = H + 60;
  const shapes = (length: number, open: number, pad: number): Shape[] =>
    tears.map((tear, k) => {
      const left: Shape = [];
      const right: Shape = [];
      for (let i = 0; i <= POINTS; i++) {
        const s = (i / POINTS) * length;
        const x = lerp(tear.from, tear.to, s) + Math.sin(s * Math.PI) * tear.bow;
        const y = lerp(top, bottom, s);
        const taper = Math.sin((i / POINTS) * Math.PI) ** 0.55;
        const slit = 14 * taper * (k === 1 ? 1.25 : 1);
        const wide = clamp(open * 1.5 - Math.abs(s - 0.45) * 0.6, 0, 1);
        const outer = W + slant;
        const l = slit + wide * (k === 2 ? outer : gap * 0.7);
        const r = slit + wide * (k === 0 ? outer : gap * 0.7);
        const ragged = Math.min(1, (slit + wide * 40) / 12) * taper * (4 + pad * 0.4);
        left.push([x - l - pad * taper - tear.edge[0][i] * ragged, y]);
        right.push([x + r + pad * taper + tear.edge[1][i] * ragged, y]);
      }
      return left.concat(right.reverse());
    });
  const tearTo = (length: number, open: number) => {
    const paper = shapes(length, open, 7);
    paint(shapes(length, open, 0), [
      { shapes: paper, colour: "rgb(0 0 0 / 0.24)", dx: 3, dy: 7 },
      { shapes: paper, colour: "#fffaf0" },
    ]);
  };

  const start = { x: Math.min(origin.x, W - size * 0.36), y: size * 0.95 };
  const land = { x: clamp(startX - gap - slant * 0.7, size * 0.5, W - size * 0.5), y: H - 28 };

  return {
    layer,
    async open() {
      pose("peek");
      await tween(200, (t) => put({ x: start.x, y: lerp(-4, start.y, t), r: -12 }));
      await tween(
        200,
        (_, t) =>
          put({
            x: start.x + Math.sin(t * Math.PI * 4) * 5,
            y: start.y - 12 * Math.sin((t * Math.PI) / 2),
            sx: 1 + 0.08 * t,
            sy: 1 - 0.1 * t,
          }),
        linear
      );
      pose("rip");
      await tween(
        340,
        (t, raw) => {
          const y = lerp(start.y - 12, land.y, t);
          put({
            x: lerp(start.x, land.x, t) + Math.sin(t * Math.PI) * 40,
            y,
            r: lerp(-12, 0, t) - 24 * Math.sin(t * Math.PI),
            sx: 1 - 0.1 * Math.sin(raw * Math.PI),
            sy: 1 + 0.2 * Math.sin(raw * Math.PI),
          });
          tearTo(clamp((y - size * 0.3 - top) / (bottom - top), 0.001, 1), 0);
        },
        (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)
      );
      pose("happy");
      const reach = clamp((land.y - size * 0.3 - top) / (bottom - top), 0.001, 1);
      await tween(140, (t) => {
        tearTo(lerp(reach, 1, t), 0);
        put({ sx: 1 + 0.14 * (1 - t), sy: 1 - 0.16 * (1 - t) });
      });
      await tween(480, (t) => tearTo(1, t), inOut);
    },
    async after() {
      await tween(500, () => {});
      await tween(110, (t) => put({ sx: 1 + 0.08 * t, sy: 1 - 0.1 * t }));
      const from = { ...at };
      await tween(
        420,
        (t) =>
          put({
            x: from.x - 40 * t,
            y: from.y + (size + 40) * t * t - 220 * t * (1 - t),
            r: -10 * t,
            sx: 1,
            sy: 1,
          }),
        linear
      );
    },
  };
}

function sunrise(origin: Point): Scene {
  const { layer, paint, width: W, height: H } = stage();
  const reach = Math.hypot(Math.max(origin.x, W - origin.x), Math.max(origin.y, H - origin.y)) * 1.35;
  const sun = (radius: number, turn: number, rays: number, depth: number): Shape =>
    Array.from({ length: rays * 20 }, (_, i) => {
      const angle = (i / (rays * 20)) * Math.PI * 2;
      const r = radius * (1 - depth * (0.5 + 0.5 * Math.cos(angle * rays)));
      return [origin.x + Math.cos(angle + turn) * r, origin.y + Math.sin(angle + turn) * r];
    });
  const rise = (r: number, turn: number) =>
    paint([sun(r, turn, 14, 0.22)], [
      { shapes: [sun(r * 1.3 + 18, -turn * 0.7, 12, 0.3)], colour: "rgb(255 227 166 / 0.3)" },
      { shapes: [sun(r * 1.14 + 10, turn, 14, 0.26)], colour: "#ffc95e" },
    ]);
  return {
    layer,
    async open() {
      await tween(220, (t) => rise(28 * t, -0.3 + t * 0.3));
      await tween(620, (t) => rise(28 + reach * t, t * 0.6), (t) => t * t * (3 - 2 * t));
    },
  };
}
