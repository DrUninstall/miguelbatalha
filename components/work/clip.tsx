"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { asset } from "@/lib/asset";
import { useSiteTheme } from "@/lib/use-site-theme";
import { ended, enter, leave, rest, take, type Player } from "./turns";
import styles from "./clip.module.css";

export type ClipSource = { light?: string; dark?: string };

/**
 * A looping product clip. The file is only fetched when the clip is close to
 * the screen, it starts muted when it's in view, and sound is opt-in. File and
 * poster follow the site theme; a clip filmed in one theme uses that one.
 */
export function Clip({
  src,
  poster,
  name,
  label,
  ratio,
  position,
  compact,
  children,
}: {
  src: ClipSource;
  poster: ClipSource;
  /** Short name, for the buttons. */
  name: string;
  label: string;
  /** Width over height of the frame. */
  ratio: string;
  /** Which part shows when the clip is taller than the frame. */
  position?: string;
  /** Leaves out the sound key, for small tiles. */
  compact?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const theme = useSiteTheme();
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(true);
  const chosen = useRef<"play" | "pause" | null>(null);
  const player = useRef<Player | null>(null);
  const resume = useRef<{ clip: string; time: number } | null>(null);

  const clip = src.light ?? src.dark ?? "";
  const file = theme ? (src[theme] ?? src.light ?? src.dark) : undefined;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "300px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video || !near || !file) return;
    const self: Player = {
      el: video,
      willing: () =>
        chosen.current
          ? chosen.current === "play"
          : !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
    player.current = self;

    // A theme switch swaps the file; carry on from the same moment.
    const onLoaded = () => {
      if (resume.current?.clip === clip) video.currentTime = resume.current.time;
    };
    video.addEventListener("loadedmetadata", onLoaded, { once: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Half of the clip, or half of a short window for a clip taller than it.
        const seen =
          entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= window.innerHeight * 0.5;
        if (seen) enter(self);
        else leave(self);
      },
      { threshold: [0, 0.25, 0.4, 0.5, 0.6, 0.75] }
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("loadedmetadata", onLoaded);
      resume.current = { clip, time: video.currentTime };
      leave(self);
      player.current = null;
    };
  }, [near, file, clip]);

  const onEnded = useEffectEvent(() => player.current && ended(player.current));
  useEffect(() => {
    const video = ref.current;
    video?.addEventListener("ended", onEnded);
    return () => video?.removeEventListener("ended", onEnded);
  }, []);

  function togglePlay() {
    const self = player.current;
    if (!self) return;
    chosen.current = self.el.paused ? "play" : "pause";
    if (self.el.paused) take(self);
    else rest(self);
  }

  function toggleSound() {
    if (muted && player.current?.el.paused) togglePlay();
    setMuted((m) => !m);
  }

  const posters = {
    "--poster-light": `url("${asset(poster.light ?? poster.dark ?? "")}")`,
    "--poster-dark": `url("${asset(poster.dark ?? poster.light ?? "")}")`,
    "--position": position ?? "center",
    aspectRatio: ratio,
  } as CSSProperties;

  return (
    <div
      className={styles.frame}
      style={posters}
      onPointerEnter={(event) => {
        const self = player.current;
        if (event.pointerType === "mouse" && self?.el.paused && self.willing()) take(self);
      }}
    >
      <video
        ref={ref}
        className={styles.video}
        src={near && file ? asset(file) : undefined}
        muted={muted}
        playsInline
        preload="auto"
        aria-label={label}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      {children}
      <div className={styles.controls}>
        {!compact && (
          <button
            type="button"
            className={styles.control}
            aria-label={`Sound, ${name}`}
            aria-pressed={!muted}
            onClick={toggleSound}
          >
            {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
          </button>
        )}
        <button
          type="button"
          className={styles.control}
          aria-label={`${paused ? "Play" : "Pause"}, ${name}`}
          onClick={togglePlay}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
      </div>
    </div>
  );
}
