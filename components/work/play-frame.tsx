"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { useSiteTheme } from "@/lib/use-site-theme";
import styles from "./play-frame.module.css";

/**
 * A working piece of the app, in its own document. It loads when it's close to
 * the screen, over a picture of itself (<poster>-<theme>.webp).
 */
export function PlayFrame({
  src,
  title,
  poster,
  again,
  first,
  phone,
}: {
  src: string;
  title: string;
  poster: string;
  again?: boolean;
  /** On the first screen: its picture is fetched with the page. */
  first?: boolean;
  /** The frame has another shape on phones, which get their own picture (<poster>-phone-<theme>.webp). */
  phone?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const theme = useSiteTheme();
  // The address keeps the theme it started with; later switches are messages.
  const [address, setAddress] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !theme || address) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setAddress(`${asset(src)}#${theme}`);
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src, theme, address]);

  useEffect(() => {
    if (theme && ready) frame.current?.contentWindow?.postMessage({ theme }, "*");
  }, [theme, ready]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data?.play === "ready") {
        // It may have started before the last theme switch.
        frame.current?.contentWindow?.postMessage(
          { theme: document.documentElement.classList.contains("dark") ? "dark" : "light" },
          "*"
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div
      ref={box}
      className={styles.box}
      style={
        {
          "--poster-light": `url("${asset(`${poster}-light.webp`)}")`,
          "--poster-dark": `url("${asset(`${poster}-dark.webp`)}")`,
          ...(phone && {
            "--phone-light": `url("${asset(`${poster}-phone-light.webp`)}")`,
            "--phone-dark": `url("${asset(`${poster}-phone-dark.webp`)}")`,
          }),
        } as CSSProperties
      }
    >
      {first &&
        (["light", "dark"] as const).flatMap((scheme) =>
          (phone
            ? [
                { file: `${poster}-${scheme}.webp`, width: " and (min-width: 720px)" },
                { file: `${poster}-phone-${scheme}.webp`, width: " and (max-width: 719px)" },
              ]
            : [{ file: `${poster}-${scheme}.webp`, width: "" }]
          ).map(({ file, width }) => (
            <link
              key={file}
              rel="preload"
              as="image"
              fetchPriority="high"
              href={asset(file)}
              media={`(prefers-color-scheme: ${scheme})${width}`}
            />
          ))
        )}
      {address && (
        <iframe
          ref={frame}
          className={styles.frame}
          data-ready={ready}
          src={address}
          title={title}
          sandbox="allow-scripts"
          onLoad={() => setReady(true)}
        />
      )}
      {again && (
        <button
          type="button"
          className={styles.again}
          onClick={() => frame.current?.contentWindow?.postMessage({ again: true }, "*")}
        >
          Start over
        </button>
      )}
    </div>
  );
}
