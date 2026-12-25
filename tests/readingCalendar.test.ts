import assert from "node:assert/strict";
import { test } from "node:test";
import { indexReadings } from "../src/app/data/archive";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { startReading } from "../src/app/data/history";
import { monthOfReadings, readingMonths } from "../src/app/data/readingCalendar";

function draw(year: number, month: number, day: number, id = 17) {
  return startReading(MAJOR_ARCANA[id], "Pisces", new Date(year, month - 1, day).toDateString());
}

test("months skip gaps, retain the year, and never invent a reading for an empty archive", () => {
  const items = indexReadings([draw(2025, 12, 4), draw(2026, 12, 4), draw(2026, 12, 18), draw(2026, 3, 10)]);
  assert.deepEqual(readingMonths(items), ["December 2026", "March 2026", "December 2025"]);
  assert.deepEqual(readingMonths([]), []);
  assert.equal(monthOfReadings([], "December 2026"), null);
  assert.equal(monthOfReadings(items, "November 2026"), null);
  const december = monthOfReadings(items, "December 2026", items.at(-1)!.key)!;
  assert.equal(december.selected, items[0]);
  assert.equal(december.count, 2);
});

test("Monday-first calendars cover four, five and six weeks, leap days and clock changes", () => {
  for (const [year, month, size, offset] of [
    [2021, 2, 28, 0], [2024, 2, 29, 3], [2026, 3, 31, 6], [2026, 10, 31, 3], [2026, 11, 30, 6],
  ]) {
    const items = indexReadings([draw(year, month, 1), draw(year, month, size)]);
    const { weeks } = monthOfReadings(items, items[0].month)!;
    const days = weeks.flat();
    assert.equal(weeks.length, Math.ceil((size + offset) / 7));
    assert.ok(weeks.every(week => week.length === 7));
    assert.equal(days[offset]?.item, items[1]);
    assert.equal(days[offset + size - 1]?.item, items[0]);
    assert.deepEqual(days.filter(Boolean).map(cell => cell!.day), Array.from({ length: size }, (_, i) => i + 1));
    assert.equal(days.filter(day => day?.item).length, 2);
  }
});

test("a returning card links only to other dates in the same month and keeps the selected question", () => {
  const items = indexReadings([
    draw(2026, 11, 27), draw(2026, 12, 25), { ...draw(2026, 12, 15), question: "Which moment stayed with you?" },
    draw(2026, 12, 4), draw(2026, 12, 13, 1),
  ]);
  const snapshot = structuredClone(items);
  const month = monthOfReadings(items, "December 2026", items[1].key)!;
  assert.equal(month.selected.entry.question, "Which moment stayed with you?");
  assert.deepEqual(month.returning.map(item => item.day), ["04", "25"]);
  assert.deepEqual(monthOfReadings(items, "December 2026", items[2].key)!.returning, []);
  assert.deepEqual(items, snapshot);
});

test("a legacy duplicate stays on one date and an updated reading replaces the pending preview", () => {
  const entry = draw(2026, 12, 15);
  const initial = indexReadings([entry, entry]);
  const month = monthOfReadings(initial, initial[0].month)!;
  assert.equal(month.count, 1);
  assert.deepEqual(month.returning, []);
  const updated = indexReadings([{ ...entry, question: "How will you rest?" }]);
  assert.equal(monthOfReadings(updated, initial[0].month, month.selected.key)?.selected.entry.question, "How will you rest?");
});
