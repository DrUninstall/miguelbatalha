"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const noop = () => () => {};

/** The theme once it's known. null during prerender and the first client render, so both match. */
export function useSiteTheme(): "light" | "dark" | null {
  const { resolvedTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
  if (!hydrated) return null;
  return resolvedTheme === "dark" ? "dark" : resolvedTheme === "light" ? "light" : null;
}
