import assert from "node:assert/strict";
import { test } from "node:test";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { dealHand, HAND_SIZE, nearestCard, nextShufflePhase } from "../src/app/data/deck";
import { recordReading, startReading } from "../src/app/data/history";

test("the first tap must mix and deal before the five cards can be selected", () => {
  const first = nextShufflePhase("stacked", false);
  assert.equal(first, "mix");
  const spreading = nextShufflePhase(first, false);
  assert.equal(spreading, "deal");
  assert.equal(nextShufflePhase(spreading, false), "open");
});

test("holding keeps the deck together until release, including on a reshuffle", () => {
  assert.equal(nextShufflePhase("stacked", true), "mix");
  assert.equal(nextShufflePhase("open", true), "gather");
  assert.equal(nextShufflePhase("gather", true), "mix");
  assert.equal(nextShufflePhase("mix", true), "mix");
  assert.equal(nextShufflePhase("mix", false), "deal");
});

test("the hand contains five distinct cards and leaves the original deck in ID order", () => {
  const ids = MAJOR_ARCANA.map(card => card.id);
  for (const sample of [0, 0.13, 0.5, 0.74, 0.99999]) {
    const hand = dealHand(() => sample);
    assert.equal(hand.length, 5);
    assert.equal(new Set(hand.map(card => card.id)).size, 5);
    assert.ok(hand.every(card => MAJOR_ARCANA[card.id] === card));
  }
  assert.deepEqual(MAJOR_ARCANA.map(card => card.id), ids);
});

test("any of the 22 arcana can land in any of the five positions", () => {
  // Leave the deck in order except for a single swap at a chosen step.
  for (let slot = 0; slot < HAND_SIZE; slot++) {
    for (let id = 0; id < MAJOR_ARCANA.length; id++) {
      let i = MAJOR_ARCANA.length - 1;
      const hand = dealHand(() => {
        const j = i === Math.max(id, slot) ? Math.min(id, slot) : i;
        return (j + 0.5) / (i-- + 1);
      });
      assert.equal(hand[slot].id, id);
    }
  }
});

test("a swipe follows the closest card, including the outer edges of a narrow screen", () => {
  const centers = [68, 114, 160, 206, 252];
  assert.deepEqual([2, 94, 157, 221, 316].map(x => nearestCard(x, centers)), [0, 1, 2, 3, 4]);
  assert.equal(nearestCard(137, centers), 1);
});

test("a reshuffle cannot mutate an earlier hand or change an already recorded choice", () => {
  const hand = dealHand(() => 0.5);
  const before = hand.map(card => card.id);
  const sign = "Pisces";
  const reading = startReading(hand[3], sign, new Date(2026, 11, 24).toDateString());
  const saved = recordReading({ today: null, history: [], sign }, reading);
  const next = dealHand(() => 0);
  assert.notDeepEqual(next.map(card => card.id), before);
  assert.deepEqual(hand.map(card => card.id), before);
  assert.equal(saved.today?.cardId, before[3]);
  assert.equal(saved.history.length, 1);
});
