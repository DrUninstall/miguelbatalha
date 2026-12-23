import type { ClipSource } from "@/components/work/clip";

const media = (id: string, themes: ("light" | "dark")[] = ["light", "dark"]) => ({
  src: Object.fromEntries(themes.map((t) => [t, `/work/effort-keeper/moments/${id}-${t}.mp4`])) as ClipSource,
  poster: Object.fromEntries(themes.map((t) => [t, `/work/effort-keeper/moments/${id}-${t}.webp`])) as ClipSource,
});

export type Moment = {
  id: string;
  title: string;
  text: string;
  label: string;
  /** Width over height of the frame on the case study. */
  ratio: string;
  /** Which part the square frame on the home page shows. */
  focus: string;
} & ReturnType<typeof media>;

export const moments: Record<"goal" | "trim" | "name" | "days" | "buy" | "island", Moment> = {
  goal: {
    id: "goal-lands",
    title: "A goal lands",
    text: "The bar fills, the row gets its stamp and moves out of the way. The celebration used to play somewhere else on the screen. Now it plays on the row you just finished, and a log that doesn't meet the goal gets a smaller one.",
    label: "Logging 15 minutes of reading meets the goal: the bar fills, the row is stamped Done and moves down.",
    ratio: "880 / 1120",
    focus: "50% 70%",
    ...media("goal-lands"),
  },
  trim: {
    id: "timer-stop",
    title: "Trim a session",
    text: "You forgot to stop the timer. Drag the end back to when you really stopped. It asks what happened to the other 10 minutes, and you can skip the question.",
    label: "The end of a 38 minute session is dragged back to 28 minutes, then logged.",
    ratio: "880 / 1120",
    focus: "50% 100%",
    ...media("timer-stop"),
  },
  name: {
    id: "missing-name",
    title: "Name it first",
    text: "There's no red error text. Press Next without a name and the key walks up to the empty field.",
    label: "Next is pressed without a name, and the key turns into a small ghost in the empty name field.",
    ratio: "880 / 1912",
    focus: "50% 8%",
    ...media("missing-name"),
  },
  days: {
    id: "days-picture",
    title: "A picture of your days",
    text: "One flower for each day the goal was met. Drag the paw through the days, then take the photo.",
    label: "A bunny in a field that fills with flowers as the days go by, then a photo of it.",
    ratio: "880 / 1912",
    focus: "50% 62%",
    ...media("days-picture"),
  },
  buy: {
    id: "hold-to-buy",
    title: "Hold to buy",
    text: "This one works, try it. Hold the key and the coins pour in. Let go early and they come back.",
    label: "Coins fly from the balance into the item while the key is held.",
    ratio: "390 / 672",
    focus: "50% 0%",
    ...media("hold-to-buy"),
  },
  island: {
    id: "island",
    title: "The island",
    text: "A place for every Effort. This one works too. Push the island and it rocks in the water, or press a place to go closer.",
    label: "An island with a small house for every Effort.",
    ratio: "1080 / 600",
    focus: "50% 50%",
    ...media("island", ["light"]),
  },
};
