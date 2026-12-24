/* The clips from Effort Keeper. Files: public/work/effort-keeper/clips/<id>-<theme>.mp4 and .webp. */

export type ClipTheme = "light" | "dark";
export type ClipInfo = { id: string; title: string; line: string; themes: ClipTheme[] };

const both: ClipTheme[] = ["light", "dark"];

export const clipGroups: { name: string; clips: ClipInfo[] }[] = [
  {
    name: "The buddy",
    clips: [
      { id: "theme-move", title: "Dark mode, clawed open", line: "The buddy tears the page open. Going back to light, the sun comes up out of the key.", themes: both },
      { id: "buddy-motion", title: "It moves with its whole body", line: "Poke it, stroke it, pick it up and throw it. It hops home.", themes: both },
      { id: "nudge-throw", title: "Throw a nudge", line: "Hold a buddy, pull back to aim, let go and it lands on your friend.", themes: both },
      { id: "missing-name", title: "Name it first", line: "Next without a name, and the key itself walks up to the empty field.", themes: both },
      { id: "delete-bat", title: "Batted off the screen", line: "Deleting an archived Effort. Undo brings it back.", themes: both },
      { id: "dig-reminder", title: "Digging to the hour", line: "Tap the hour for a reminder and the buddy digs its way there while the sky changes.", themes: both },
      { id: "check-in", title: "Energy as buddies", line: "The daily check-in: hold to commit, then wake as many buddies as you have energy.", themes: both },
      { id: "tiny-pet", title: "A tiny pet hatches", line: "Seven days with a goal met, then three taps.", themes: both },
      { id: "paint-throw", title: "Paint gets thrown", line: "Pick a colour for an Effort and it lands on the buddy, then on the rest of the sheet.", themes: both },
      { id: "levels", title: "Levels", line: "Drag the bar to see how the buddy looked on any day.", themes: both },
      { id: "days-picture", title: "A picture of your days", line: "One flower for each day the goal was met, then the photo.", themes: both },
      { id: "hang-picture", title: "Hung on the wall", line: "The finished picture goes in a frame in the room, and swings level.", themes: both },
      { id: "composer", title: "It reads along", line: "The buddy follows the letters of a new name, then flies to its row on Today.", themes: both },
      { id: "morning-sleep", title: "The first log wakes it", line: "A dark room, one log, and it jumps up.", themes: both },
      { id: "sign-in", title: "It looks away", line: "Eyes shut for the password, and a peek when you show it.", themes: both },
      { id: "nap", title: "Napping", line: "Three days without a log and it naps. The next log wakes it.", themes: both },
      { id: "dress-up", title: "Dressing up", line: "Hats, scarves, tops and something to hold.", themes: both },
    ],
  },
  {
    name: "The buddy at work",
    clips: [
      { id: "swipe-rest-park", title: "Swipe to rest or park", line: "Right skips the Effort for today. Left asks, then folds it into the box.", themes: both },
      { id: "last-step", title: "Onto the last tap", line: "Tick the last step and the buddy jumps out of its room onto it.", themes: both },
      { id: "glasses", title: "Water as glasses", line: "Each log pours the next glass.", themes: both },
      { id: "hold-to-buy", title: "Hold to buy", line: "Coins fly over and the colour fills in as you pay.", themes: both },
      { id: "reorder-carry", title: "It carries your Efforts", line: "Tap up to four, then pick where they go.", themes: both },
      { id: "friend-code", title: "A code opens the door", line: "Eight letters, and your friend's buddy walks in.", themes: both },
      { id: "password-lock", title: "It pulls on the lock", line: "Paper tears, wood gives a little, steel doesn't move.", themes: both },
      { id: "sync-wheel", title: "It runs the sync", line: "A wheel while it syncs, asleep when you're offline.", themes: both },
      { id: "account-goodbye", title: "It packs its case", line: "One thing for each letter of DELETE.", themes: both },
      { id: "health-plug", title: "It plugs in your health data", line: "Today's number runs down the cable.", themes: both },
      { id: "new-phone", title: "Moving to a new phone", line: "Your buddies walk in and bring their rows.", themes: both },
      { id: "stats-buddy", title: "It runs the calendar", line: "The month comes in on a rope.", themes: both },
    ],
  },
  {
    name: "Toys and games",
    clips: [
      { id: "toy-machine", title: "Toy machine", line: "Slide the claw over a toy, let go, and it goes down for it.", themes: both },
      { id: "toy-spin", title: "Spin painting", line: "Paint on spinning porcelain.", themes: both },
      { id: "toy-sand", title: "Sand tray", line: "Rake lines in the sand.", themes: both },
      { id: "toy-bubbles", title: "Bubbles", line: "Blow soap bubbles at dusk.", themes: both },
      { id: "toy-scratch", title: "Scratch card", line: "Foil that comes off under your finger.", themes: both },
      { id: "fireworks", title: "Fireworks", line: "Pull a rocket back, let go, and it bursts over the town.", themes: both },
      { id: "egg", title: "The egg", line: "The egg two friends decorated together hatches on Sunday.", themes: both },
      { id: "painting", title: "Our painting", line: "Hold to pour your paint on top of your friend's.", themes: both },
    ],
  },
  {
    name: "Weekly games",
    clips: [
      { id: "game-dominoes", title: "Dominoes", line: "Draw a line, they stand up along it, and you knock them over.", themes: both },
      { id: "game-fishing", title: "Fishing", line: "The last fish you catch is your tiny pet's treat.", themes: both },
      { id: "game-paper", title: "Paper cutting", line: "Snip the folded paper, unfold it and hang it in front of the moon.", themes: both },
      { id: "game-parcel", title: "Parcel", line: "Tear it open, and your buddy can wear what's inside until tomorrow.", themes: both },
      { id: "game-stars", title: "Constellation", line: "Join the stars. The bright ones are goals you met this week.", themes: both },
      { id: "pact-snowball", title: "Snowball fight", line: "Every throw becomes a panel in a comic you read on Sunday.", themes: both },
      { id: "pact-stamp", title: "Carve a stamp", line: "Carve your buddy in a block, ink it and press it.", themes: both },
      { id: "pact-soup", title: "Soup", line: "Everyone puts something in the pot.", themes: both },
      { id: "pact-soup-dinner", title: "Sunday dinner", line: "What there's most of names the soup.", themes: both },
      { id: "came-by", title: "Someone came by", line: "Wipe the window to see who it is.", themes: both },
      { id: "pet-clothes", title: "Clothes for tiny pets", line: "Your tiny pet gets dressed too.", themes: both },
    ],
  },
  {
    name: "Today",
    clips: [
      { id: "goal-lands", title: "A goal lands", line: "The bar fills, the row gets its stamp and moves out of the way.", themes: both },
      { id: "log-tray", title: "The log tray", line: "Hold an icon for a keypad, a ruler and a clock.", themes: both },
      { id: "frost", title: "A limit frosts over", line: "Reach a limit and its row freezes.", themes: both },
      { id: "today-fold", title: "Three Efforts first", line: "The rest wait behind one line.", themes: both },
      { id: "small-day", title: "A small day", line: "A rough check-in, and Today offers smaller goals.", themes: both },
      { id: "typo", title: "A likely typo", line: "155 on a 20 minute Effort, and the extra 5 falls off.", themes: both },
      { id: "checklist", title: "Checklists", line: "Tick the steps and the goal is met.", themes: both },
      { id: "groups", title: "Groups", line: "A morning routine opens from one row.", themes: both },
      { id: "rest-day", title: "A rest day", line: "Rest today and the streak holds.", themes: both },
    ],
  },
  {
    name: "Timer and rooms",
    clips: [
      { id: "timer-walk", title: "A walk to the goal", line: "The buddy walks while the timer runs. The flag is today's goal.", themes: both },
      { id: "timer-stop", title: "Trim a session", line: "Drag the end back to when you really stopped.", themes: both },
      { id: "paused-stop", title: "After a long pause", line: "Stopping a timer that was paused asks what happened.", themes: both },
      { id: "breathe", title: "One minute of breathing", line: "Four seconds in, six out.", themes: both },
      { id: "window-day", title: "A day in the window", line: "Morning to night in three seconds, with the light in the room.", themes: both },
      { id: "island", title: "The island", line: "A place for every Effort.", themes: both },
      { id: "room-edit", title: "Room furniture", line: "A new bed, walls, floor and window.", themes: both },
    ],
  },
  {
    name: "Friends and pacts",
    clips: [
      { id: "envelope", title: "An invite in an envelope", line: "Pull the flap and the letter slides out.", themes: both },
      { id: "seal", title: "Sealed with wax", line: "Slide the seal along the ribbon to join.", themes: both },
      { id: "postcard", title: "A postcard", line: "Turn it over, write a line, send it.", themes: both },
      { id: "friend-pill", title: "A nudge arrives", line: "It grows out of the Friends key and goes back in.", themes: both },
    ],
  },
  {
    name: "Setup",
    clips: [
      { id: "critters", title: "Animals on the first screen", line: "Eight of them fall in, and you can throw them.", themes: both },
      { id: "starters", title: "Pick a starter", line: "A puppy, a kitten or a bunny.", themes: both },
      { id: "kind-chooser", title: "Effort, checklist or group", line: "Each choice opens into a small example.", themes: both },
      { id: "composer-fits", title: "A new Effort on one screen", line: "Tap a question and the answers take its place.", themes: both },
      { id: "reminders", title: "Reminder days", line: "Drag across the week.", themes: both },
      { id: "ask-menu", title: "The menu asks", line: "Leave pact turns into the question, in the same menu.", themes: both },
    ],
  },
];

export const clips = clipGroups.flatMap((group) => group.clips);

/** The ones worth a picture on the page. The rest are in the list by name. */
export const picked = [
  "game-dominoes", "days-picture", "pact-snowball", "theme-move",
  "missing-name", "nudge-throw", "fireworks", "game-fishing",
  "delete-bat", "game-paper", "timer-walk", "toy-machine",
];
export const onHome = picked.slice(0, 4);
