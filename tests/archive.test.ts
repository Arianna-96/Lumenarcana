import assert from "node:assert/strict";
import { test } from "node:test";
import {
  collectionOf, filterReadings, indexReadings, loadBookmarks, readingKey, saveBookmarks,
} from "../src/app/data/archive";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { startReading } from "../src/app/data/history";

function draw(day: number, cardId: number) {
  return startReading(MAJOR_ARCANA[cardId], "Pisces", new Date(2026, 0, day).toDateString());
}

const first = { ...draw(0, 17), reflection: "A familiar voice.", question: "Who called?" };
const second = { ...draw(1, 17), reflection: "A quiet evening.", question: "How will you rest?" };
const last = draw(2, 21);

test("the journal sorts local calendar days across years without changing the saved order", () => {
  const history = [second, first, last];
  const items = indexReadings(history);
  assert.deepEqual(items.map(item => item.label), ["January 2, 2026", "January 1, 2026", "December 31, 2025"]);
  assert.deepEqual(history, [second, first, last]);
  assert.equal(items[1].day, "01");
});

test("search, month and bookmark filters combine across titles, questions, dates and reflections", () => {
  const items = indexReadings([first, second, last]);
  const keys = new Set([readingKey(first), readingKey(last)]);
  assert.deepEqual(filterReadings(items, "  STAR  voice called ", "December 2025", keys), [items[2]]);
  assert.deepEqual(filterReadings(items, "star", "January 2026", keys), []);
  assert.deepEqual(filterReadings(items, "2026 rest", ""), [items[1]]);
  assert.deepEqual(filterReadings(items, "", "", new Set()), []);
  assert.deepEqual(filterReadings(items, "   ", ""), items);
});

test("repeat draws reveal one illustration and retain the original reading for each date", () => {
  const items = indexReadings([second, last, first]);
  const deck = collectionOf(items, "arcana");
  assert.deepEqual(deck.map(entry => entry.card), MAJOR_ARCANA);
  assert.equal(deck.filter(entry => entry.readings.length).length, 2);
  assert.deepEqual(deck[17].readings.map(item => item.entry), [second, first]);
  assert.equal(collectionOf(items, "recent")[0].card.id, 21);
  assert.equal(collectionOf(items, "frequent")[0].card.id, 17);
  assert.equal(collectionOf(items, "recent")[2].card.id, 0);
});

test("an empty collection, frequency ties and a complete deck retain all 22 slots", () => {
  const empty = collectionOf([], "recent");
  assert.equal(empty.length, 22);
  assert.ok(empty.every(entry => !entry.readings.length));
  const all = indexReadings(MAJOR_ARCANA.map(card => draw(card.id + 1, card.id)));
  const deck = collectionOf(all, "frequent");
  assert.equal(deck[0].card.id, 21);
  assert.equal(deck.filter(entry => entry.readings.length === 1).length, 22);
});

test("bookmarks survive a reload independently of history and follow only the original card and date", () => {
  const history = JSON.stringify([first, second]);
  const values = new Map([["tarot_history", history]]);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
  assert.equal(loadBookmarks(storage).size, 0);
  saveBookmarks(storage, new Set([readingKey(first)]));
  const saved = loadBookmarks(storage);
  assert.ok(saved.has(readingKey(first)));
  assert.ok(!saved.has(readingKey(second)));
  assert.ok(!saved.has(readingKey(draw(0, 21))));
  saved.delete(readingKey(first));
  saveBookmarks(storage, saved);
  assert.equal(loadBookmarks(storage).size, 0);
  assert.equal(values.get("tarot_history"), history);
});

test("invalid or blocked bookmark storage signals the hook to switch to session-only mode", () => {
  const storage = { getItem: () => "[1]", setItem: () => { throw new Error("quota"); } };
  assert.throws(() => loadBookmarks(storage), /Unreadable/);
  assert.throws(() => loadBookmarks({ ...storage, getItem: () => "{" }), SyntaxError);
  assert.throws(() => saveBookmarks(storage, new Set()), /quota/);
});
