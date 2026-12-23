/**
 * Clips take turns. Only one plays at a time: when it reaches its end, the next
 * one on screen starts. Pointing at a clip or pressing play gives it the turn.
 */
export type Player = {
  el: HTMLVideoElement;
  /** False after the viewer paused it, and under reduced motion until they press play. */
  willing: () => boolean;
};

const onScreen = new Set<Player>();
let current: Player | null = null;

const inOrder = () =>
  [...onScreen].sort((a, b) =>
    a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );

export function take(player: Player) {
  if (current && current !== player) current.el.pause();
  current = player;
  if (player.el.ended) player.el.currentTime = 0;
  player.el.play().catch(() => {});
}

/** When several clips come into view together, the first on the page starts. */
let pending = 0;

function start() {
  window.clearTimeout(pending);
  pending = window.setTimeout(() => {
    if (current) return;
    const first = inOrder().find((p) => p.willing());
    if (first) take(first);
  }, 80);
}

export function enter(player: Player) {
  onScreen.add(player);
  start();
}

export function leave(player: Player) {
  onScreen.delete(player);
  player.el.pause();
  if (current !== player) return;
  current = null;
  start();
}

export function ended(player: Player) {
  const order = inOrder().filter((p) => p.willing());
  if (!order.length) return;
  take(order[(order.indexOf(player) + 1) % order.length]);
}

/** The viewer paused it: nothing else starts on its own until they press play or it scrolls away. */
export function rest(player: Player) {
  player.el.pause();
}
