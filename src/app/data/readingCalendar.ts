import type { IndexedReading } from "./archive";

// Archive items are newest first. Months without readings don't need navigation stops.
export function readingMonths(items: IndexedReading[]) {
  return [...new Set(items.map(item => item.month))];
}

export function monthOfReadings(items: IndexedReading[], month: string, selectedKey?: string) {
  const byDay = new Map<number, IndexedReading>();
  for (const item of items) {
    const day = Number(item.day);
    if (item.month === month && !byDay.has(day)) byDay.set(day, item);
  }
  const readings = [...byDay.values()];
  if (!readings.length) return null;
  const selected = readings.find(item => item.key === selectedKey) ?? readings[0];
  const date = new Date(selected.timestamp);
  const year = date.getFullYear();
  const index = date.getMonth();
  // Local calendar arithmetic keeps Monday in column one, including across clock changes.
  const offset = (new Date(year, index, 1).getDay() + 6) % 7;
  const days = new Date(year, index + 1, 0).getDate();
  const weeks = Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, column) => {
      const day = week * 7 + column - offset + 1;
      return day < 1 || day > days ? null : { day, item: byDay.get(day) };
    }),
  );
  const returning = readings.filter(item =>
    item.entry.cardId === selected.entry.cardId && item.key !== selected.key,
  ).reverse();
  return { selected, weeks, returning, count: byDay.size };
}
