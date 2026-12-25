import assert from "node:assert/strict";
import { test } from "node:test";
import { MAJOR_ARCANA } from "../src/app/data/cards";
import { storyContent, type StoryOptions } from "../src/app/data/story";
import { canShareStory, shareStory } from "../src/app/services/storyShare";

const options: StoryOptions = {
  cardId: 17, date: new Date(2026, 11, 25).toDateString(), theme: "Midnight", showDate: true, showVerse: true,
};

test("all 22 stories have distinct two-line verses and names from the original deck", () => {
  const verses = new Set<string>();
  for (const card of MAJOR_ARCANA) {
    const { title, verse } = storyContent({ ...options, cardId: card.id });
    assert.equal(title, card.name);
    assert.ok(verse && verse.length === 2);
    assert.ok(verse.every(line => line.trim().length > 0 && line.length <= 32), title);
    verses.add(verse.join(" "));
  }
  assert.equal(verses.size, MAJOR_ARCANA.length);
  assert.throws(() => storyContent({ ...options, cardId: 99 }), /Unknown card/);
});

test("only public deck content and the optional draw date are used, even with private fields present", () => {
  const reading = {
    ...options, cardName: "custom", reflection: "my reading", question: "my question",
    text: "private note", sign: "Pisces", birthday: "14 March",
  };
  const expected = {
    title: "The Star", verse: ["I’m finding my way back", "to something I love."],
    stamp: "25 December", filename: "lumen-arcana-the-star-25-december-2026-midnight.jpg",
  };
  assert.deepEqual(storyContent(reading), expected);
  assert.deepEqual(storyContent({ ...reading, showVerse: false }), { ...expected, verse: null });
  assert.deepEqual(storyContent({ ...reading, showDate: false, theme: "Dawn" }), {
    ...expected, stamp: "", filename: "lumen-arcana-the-star-dawn.jpg",
  });
});

const file = new File(["sample"], "test.jpg", { type: "image/jpeg" });

test("file sharing requires explicit support, including when a browser only shares links", () => {
  const share = async () => {};
  assert.equal(canShareStory(file, {}), false);
  assert.equal(canShareStory(file, { share }), false);
  assert.equal(canShareStory(file, { share, canShare: () => false }), false);
  assert.equal(canShareStory(file, { share, canShare: () => { throw new Error("blocked"); } }), false);
  assert.equal(canShareStory(file, { share, canShare: data => data?.files?.[0] === file }), true);
});

test("the system receives just the preview file on tap, and cancellation is distinct from failure", async () => {
  let payload: ShareData | undefined;
  const result = shareStory(file, { share: async data => { payload = data; } });
  assert.deepEqual(payload, { files: [file] });
  assert.equal(payload.files?.[0], file);
  assert.equal(await result, "sent");
  const reject = (name: string) => async () => { throw new DOMException("share", name); };
  assert.equal(await shareStory(file, { share: reject("AbortError") }), "cancelled");
  assert.equal(await shareStory(file, { share: reject("NotAllowedError") }), "unavailable");
  assert.equal(await shareStory(file, {}), "unavailable");
});
