import type { Point } from "@/components/theme-toggle";

type ThemeMove = (theme: string, origin: Point, apply: () => void) => boolean;

/**
 * A page can register its own way to switch the theme (the Effort Keeper page
 * does). It returns false when it can't run, and the usual circle plays.
 */
export const themeMove: { current: ThemeMove | null } = { current: null };
