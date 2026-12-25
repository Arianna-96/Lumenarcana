import { MAJOR_ARCANA } from "./cards";
import type { HistoryEntry } from "./history";

const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const date = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" });

export function readingKey(entry: HistoryEntry) {
  // A change of sign can replace a day's card. Its bookmark should not transfer.
  return JSON.stringify([entry.date, entry.cardId]);
}

export function indexReadings(history: HistoryEntry[]) {
  return history.map(entry => {
    const day = new Date(entry.date);
    const label = date.format(day);
    return {
      entry, key: readingKey(entry), label, month: month.format(day), timestamp: day.getTime(),
      day: String(day.getDate()).padStart(2, "0"), weekday: weekday.format(day),
      search: [entry.cardName, label, entry.reflection, entry.question].join(" ").toLowerCase(),
    };
  }).sort((a, b) => b.timestamp - a.timestamp);
}

export type IndexedReading = ReturnType<typeof indexReadings>[number];

export function filterReadings(items: IndexedReading[], query: string, month: string, saved?: Set<string>) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return items.filter(item => (!month || item.month === month)
    && (!saved || saved.has(item.key)) && words.every(word => item.search.includes(word)));
}

export type Order = "arcana" | "recent" | "frequent";

export function collectionOf(items: IndexedReading[], order: Order) {
  const byCard = new Map<number, IndexedReading[]>();
  for (const item of items) {
    const id = item.entry.cardId;
    const readings = byCard.get(id) ?? [];
    readings.push(item);
    byCard.set(id, readings);
  }
  const deck = MAJOR_ARCANA.map(card => ({ card, readings: byCard.get(card.id) ?? [] }));
  if (order === "arcana") return deck;
  return deck.sort((a, b) => {
    if (order === "frequent" && a.readings.length !== b.readings.length) {
      return b.readings.length - a.readings.length;
    }
    const lastA = a.readings[0]?.timestamp ?? -Infinity;
    const lastB = b.readings[0]?.timestamp ?? -Infinity;
    return lastA === lastB ? a.card.id - b.card.id : lastB - lastA;
  });
}

const STORAGE_KEY = "tarot_bookmarks";
type BookmarkStore = Pick<Storage, "getItem" | "setItem">;

export function loadBookmarks(storage: BookmarkStore): Set<string> {
  const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
  if (!Array.isArray(parsed) || !parsed.every(key => typeof key === "string")) {
    throw new Error("Unreadable bookmarks");
  }
  return new Set(parsed);
}

export function saveBookmarks(storage: BookmarkStore, keys: Set<string>) {
  storage.setItem(STORAGE_KEY, JSON.stringify([...keys]));
}
