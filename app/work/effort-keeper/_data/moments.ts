import type { ClipSource } from "@/components/work/clip";

export type Moment = { id: string; title: string; text: string; label: string; src: ClipSource; poster: ClipSource };

const media = (id: string) => {
  const files = (type: string): ClipSource => ({
    light: `/work/effort-keeper/moments/${id}-light.${type}`,
    dark: `/work/effort-keeper/moments/${id}-dark.${type}`,
  });
  return { src: files("mp4"), poster: files("webp") };
};

export const goal: Moment = {
  id: "goal-lands",
  title: "A goal lands",
  text: "The bar fills, the row gets its stamp and moves out of the way.",
  label: "Logging 15 minutes of reading meets the goal: the bar fills, the row is stamped Done and moves down.",
  ...media("goal-lands"),
};

export const trim: Moment = {
  id: "timer-stop",
  title: "Trim a session",
  text: "You forgot to stop the timer. Drag the end back to when you really stopped.",
  label: "The end of a 38 minute session is dragged back to 28 minutes, then logged.",
  ...media("timer-stop"),
};
