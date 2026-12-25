import assert from "node:assert/strict";
import { test } from "node:test";
import { filterReadings, indexNotes, indexReadings } from "../src/app/data/archive";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { startReading } from "../src/app/data/history";
import { noteKey, readNotes, updateNote } from "../src/app/data/notes";

const first = startReading(MAJOR_ARCANA[17], "Pisces", new Date(2026, 10, 10).toDateString());
const second = { ...first, date: new Date(2026, 11, 25).toDateString() };

function memory() {
  const values = new Map([["tarot_history", JSON.stringify([first, second])], ["tarot_bookmarks", "[]"]]);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

test("a note saves only the prompt, card ID, date and text and can be edited and removed", () => {
  const store = memory();
  const original = store.getItem("tarot_history");
  updateNote(store, first, undefined, "  A first line.\nAnother line.  ");
  const saved = readNotes(store).get(noteKey(first));
  assert.deepEqual(saved, {
    cardId: 17, date: first.date, question: first.question, text: "A first line.\nAnother line.",
  });
  updateNote(store, first, saved.text, "New answer");
  assert.equal(readNotes(store).get(noteKey(first))?.text, "New answer");
  updateNote(store, first, "New answer", null);
  assert.equal(readNotes(store).size, 0);
  assert.equal(store.getItem("tarot_history"), original);
  assert.equal(store.getItem("tarot_bookmarks"), "[]");
});

test("repeat draws and a new question for the same day keep separate answers", () => {
  const store = memory();
  const retry = { ...second, question: "What do you miss?" };
  updateNote(store, first, undefined, "The sea");
  updateNote(store, second, undefined, "Sunflowers");
  updateNote(store, retry, undefined, "Morning walks");
  const notes = readNotes(store);
  assert.equal(notes.size, 3);
  assert.equal(notes.get(noteKey(first))?.text, "The sea");
  assert.equal(notes.get(noteKey(second))?.text, "Sunflowers");
  assert.equal(notes.get(noteKey(retry))?.text, "Morning walks");
  assert.ok(!notes.has(noteKey({ ...retry, cardId: 0 })));
});

test("personal answers are searchable only in the notes index", () => {
  const store = memory();
  updateNote(store, second, undefined, "Watercolours by the window");
  updateNote(store, first, undefined, "Reading by the window");
  const notes = indexNotes(readNotes(store));
  assert.deepEqual(notes.map(item => item.entry.date), [second.date, first.date]);
  assert.deepEqual(filterReadings(notes, " STAR  window ", "November 2026"), [notes[1]]);
  assert.deepEqual(filterReadings(indexReadings([second, first]), "watercolours", ""), []);
});

test("blank input, stale tabs, invalid data and quota errors never silently overwrite notes", () => {
  const store = memory();
  assert.throws(() => updateNote(store, first, undefined, "  "), /Empty/);
  updateNote(store, first, undefined, "One");
  assert.throws(() => updateNote(store, first, undefined, "Two"), /another tab/);
  assert.throws(() => updateNote(store, first, "Old", null), /another tab/);
  const full = { ...store, setItem: () => { throw new Error("quota"); } };
  assert.throws(() => updateNote(full, first, "One", "Two"), /quota/);
  assert.equal(readNotes(store).get(noteKey(first))?.text, "One");
  for (const raw of ["{", "[null]", '[{"cardId":22}]']) {
    store.setItem("tarot_notes", raw);
    assert.throws(() => updateNote(store, second, undefined, "Hello"));
    assert.equal(store.getItem("tarot_notes"), raw);
  }
});
