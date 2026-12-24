import { MAJOR_ARCANA } from "./cards";

export const HAND_SIZE = 5;

// Shuffle a copy of the complete deck before the user chooses a position.
// The illustrations and saved readings rely on the original ID order.
export function dealHand(random: () => number = Math.random) {
  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, HAND_SIZE);
}

export function nearestCard(x: number, centers: number[]) {
  return centers.reduce((best, center, index) =>
    Math.abs(center - x) < Math.abs(centers[best] - x) ? index : best, 0);
}
