import assert from "node:assert/strict";
import { test } from "node:test";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { CARD_GUIDE } from "../src/app/data/cardGuide";
import { readingParagraphs } from "../src/app/data/readingParagraphs";

test("each illustration has its own meaning and a detail distinct from the daily reflection", () => {
  assert.deepEqual(Object.keys(CARD_GUIDE).map(Number), MAJOR_ARCANA.map(card => card.id));
  const guides = Object.values(CARD_GUIDE);
  assert.equal(new Set(guides.map(note => note.detail)).size, MAJOR_ARCANA.length);
  assert.equal(new Set(guides.map(note => note.meaning)).size, MAJOR_ARCANA.length);
  for (const card of MAJOR_ARCANA) {
    const { meaning, symbol, detail } = CARD_GUIDE[card.id];
    assert.ok(meaning.trim() && symbol.trim() && detail.trim(), card.name);
    assert.notEqual(meaning, card.reflection);
  }
  assert.equal(CARD_GUIDE[2].symbol, "The two pillars");
  assert.equal(CARD_GUIDE[17].symbol, "The two streams");
});

test("short reflections and existing paragraph breaks are preserved", () => {
  for (const { reflection } of MAJOR_ARCANA) {
    assert.deepEqual(readingParagraphs(reflection), [reflection]);
  }
  assert.deepEqual(readingParagraphs("A first thought.\r\n\r\nA second one."), ["A first thought.", "A second one."]);
});

test("a long reflection breaks between sentences without dropping or rewriting content", () => {
  const first = "The park still has a little light left at the end of the day. Take a walk before you pick up the phone to return those messages.";
  const second = "Last time you went that way, you noticed the birds in the trees. Today you might notice something else entirely.";
  const original = first + " " + second;
  assert.ok(original.length > 235);
  const paragraphs = readingParagraphs(original);
  assert.deepEqual(paragraphs, [first, second]);
  assert.equal(paragraphs.join(" "), original);
});

test("a very long sentence stays together", () => {
  const single = "A thought " + "with another clause ".repeat(20) + "comes to a close.";
  assert.deepEqual(readingParagraphs(single), [single]);
});
