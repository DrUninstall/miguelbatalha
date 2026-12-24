"use client";

import { useEffect } from "react";
import { useSiteTheme } from "@/lib/use-site-theme";

// --background-base in each theme.
const themeColours = { light: "#ffffff", dark: "#12131a" };

/** Keeps the browser's bar on the site's theme when it isn't the system's. */
export function ThemeColour() {
  const theme = useSiteTheme();
  useEffect(() => {
    if (!theme) return;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]'))
      meta.setAttribute("content", themeColours[theme]);
  }, [theme]);
  return null;
}
