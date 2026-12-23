import assert from "node:assert/strict";
import { test } from "node:test";
import { MAJOR_ARCANA, findCard } from "../src/app/data/cards";
import { changeSign, loadSession, recordReading, saveSession, startReading } from "../src/app/data/history";
import { getZodiacSign, isValidBirthday } from "../src/app/data/zodiac";

const day = new Date(2026, 11, 23).toDateString();
const tomorrow = new Date(2026, 11, 24).toDateString();
const saved = { date: day, cardId: 17, reflection: "A saved thought.", question: "Keep it?" };

function memory() {
  const values = new Map<string, string>([["tarot_sign", "Leo"], ["tarot_onboarded", "true"]]);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
}

test("all 22 stable IDs have an original reflection and a question", () => {
  assert.deepEqual(MAJOR_ARCANA.map(card => card.id), Array.from({ length: 22 }, (_, i) => i));
  assert.equal(new Set(MAJOR_ARCANA.map(card => card.reflection)).size, 22);
  for (const card of MAJOR_ARCANA) {
    assert.ok(card.reflection.trim());
    assert.match(card.question, /\?$/);
  }
  assert.equal(findCard(8)?.name, "Strength");
  assert.equal(findCard(10)?.name, "Wheel of Fortune");
  assert.equal(findCard(20)?.name, "Judgement");
  assert.equal(findCard("0"), undefined);
});

test("validates real month lengths without requiring a birth year", () => {
  for (const [d, m] of [[31, 2], [30, 2], [31, 4], [31, 11], [1, 13], [0, 1], [1, 0], [1.5, 2]]) {
    assert.equal(isValidBirthday(d, m), false);
  }
  for (const [d, m] of [[29, 2], [31, 12], [30, 4], [1, 1]]) assert.ok(isValidBirthday(d, m));
  assert.equal(getZodiacSign(29, 2), "Pisces");
  assert.equal(getZodiacSign(20, 3), "Pisces");
  assert.equal(getZodiacSign(21, 3), "Aries");
});

test("a complete legacy reading is ready immediately, even when offline", () => {
  const db = memory();
  db.setItem("tarot_today", JSON.stringify(saved));
  const session = loadSession(day, db);
  assert.equal(session.today?.status, "ready");
  assert.equal(session.today?.reflection, saved.reflection);
  assert.equal(session.history[0].question, saved.question);
  assert.equal(session.today?.cardName, "The Star");
});

test("a pending draw survives reload, finishes once and rolls over on a new local day", () => {
  const db = memory();
  db.setItem("tarot_today", JSON.stringify({ date: day, cardId: 0 }));
  const session = loadSession(day, db);
  assert.equal(session.today?.status, "pending");
  assert.equal(session.today?.cardName, "The Fool");
  assert.ok(saveSession(session, db));
  const restored = loadSession(day, db);
  assert.equal(restored.today?.status, "pending");
  const ready = recordReading(restored, { ...restored.today!, status: "ready", reflection: "New text" });
  assert.ok(saveSession(ready, db));
  assert.equal(loadSession(day, db).today?.reflection, "New text");
  const next = loadSession(tomorrow, db);
  assert.equal(next.sign, "Leo");
  assert.equal(next.today, null);
  assert.equal(next.history.length, 1);
  assert.equal(next.history[0].reflection, "New text");
});

test("after a returning user changes sign, the new draw replaces only today's entry", () => {
  const db = memory();
  const older = startReading(MAJOR_ARCANA[8], "Leo", new Date(2026, 11, 22).toDateString());
  db.setItem("tarot_history", JSON.stringify([older]));
  db.setItem("tarot_today", JSON.stringify(saved));
  const session = loadSession(day, db);
  assert.equal(changeSign(session, "Leo"), session);
  const next = changeSign(session, "Aries");
  assert.equal(next.today, null);
  assert.ok(saveSession(next, db));
  assert.equal(loadSession(day, db).today, null);
  const card = startReading(MAJOR_ARCANA[18], "Aries", day);
  const result = recordReading(next, { ...card, status: "fallback" });
  assert.ok(saveSession(result, db));
  const restored = loadSession(day, db);
  assert.equal(restored.today?.sign, "Aries");
  assert.equal(restored.today?.cardName, "The Moon");
  assert.equal(restored.today?.status, "fallback");
  assert.deepEqual(restored.history.map(r => r.cardId), [8, 18]);
});

test("invalid saved data cannot invent a card or prevent valid history from loading", () => {
  const db = memory();
  const entry = startReading(MAJOR_ARCANA[0], "Leo", day);
  db.setItem("tarot_history", JSON.stringify([null, {}, entry]));
  for (const raw of ["{", "null", '{"cardId":4}', JSON.stringify({ ...saved, cardId: 90 }),
    JSON.stringify({ ...saved, sign: "Aquarius" })]) {
    db.setItem("tarot_today", raw);
    assert.deepEqual(loadSession(day, db), { sign: "Leo", today: null, history: [entry] });
  }
  db.setItem("tarot_history", "{}");
  db.setItem("tarot_sign", "constructor");
  assert.deepEqual(loadSession(day, db), { sign: null, today: null, history: [] });
});

test("blocked storage or an exhausted quota leaves the in-memory reading usable", () => {
  const db = memory();
  const session = recordReading(loadSession(day, null), startReading(MAJOR_ARCANA[0], "Leo", day));
  assert.equal(saveSession(session, null), false);
  db.setItem = () => { throw new Error("Quota exceeded"); };
  assert.equal(saveSession(session, db), false);
  assert.equal(session.today?.cardName, "The Fool");
});
