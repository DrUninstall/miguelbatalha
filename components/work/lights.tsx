"use client";

import { useTheme } from "next-themes";
import { revealOrigin, setThemeWithReveal, useIsClient } from "@/components/theme-toggle";
import styles from "./lights.module.css";

/** Runs the page's own theme switch, which on this page is the buddy's. */
export function Lights() {
  const client = useIsClient();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = client && resolvedTheme === "dark";
  return (
    <button
      type="button"
      className={styles.lights}
      onClick={(event) => setThemeWithReveal(dark ? "light" : "dark", revealOrigin(event), setTheme)}
    >
      {dark ? "Turn the lights on" : "Turn the lights off"}
    </button>
  );
}
