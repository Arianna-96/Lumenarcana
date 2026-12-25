import assert from "node:assert/strict";
import { test } from "node:test";
import { defaults, joinLoop, readLevels, RitualSound } from "../src/app/services/sound";

function buffer(rate = 1000) {
  const channels = [new Float32Array(34 * rate), new Float32Array(34 * rate)];
  return {
    duration: 34, sampleRate: rate, numberOfChannels: 2,
    getChannelData: (i: number) => channels[i],
  } as AudioBuffer;
}

test("sound preferences preserve independent mute levels and reject invalid input", () => {
  for (const raw of [null, "{", "[]", '{"ambience":2}', '{"ambience":-1,"cards":101}', '{"ambience":null,"cards":"40"}']) {
    assert.deepEqual(readLevels(raw), defaults);
  }
  assert.deepEqual(readLevels('{"ambience":0,"cards":95,"enabled":true}'), { ambience: 0, cards: 95 });
  assert.deepEqual(readLevels('{"ambience":78,"cards":0}'), { ambience: 78, cards: 0 });
});

test("loop joins both channels at the decoded sample rate and leaves the cues alone", () => {
  for (const rate of [44100, 48000]) {
    const sound = buffer(rate);
    for (const i of [0, 1]) {
      sound.getChannelData(i).fill(.25, 0, rate);
      sound.getChannelData(i).fill(i + 1, rate * 28, rate * 29);
      sound.getChannelData(i).fill(.5, rate * 29);
    }
    joinLoop(sound);
    for (const i of [0, 1]) {
      const samples = sound.getChannelData(i);
      assert.equal(samples[rate / 2], i + 1);
      assert.equal(samples[rate * .6 - 1], .25);
      assert.equal(samples[rate * 30], .5);
    }
  }
  assert.throws(() => joinLoop({ duration: 12 } as AudioBuffer), /Incomplete/);
});

function mockAudio(t: import("node:test").TestContext) {
  const starts: number[][] = [];
  const levels: number[] = [];
  const rates: number[] = [];
  const shelf = { type: "", frequency: { value: 0 }, gain: { value: 0 }, connect() {} };
  let stopped = 0;
  let closed = 0;
  class Context {
    currentTime = 0;
    state = "running";
    resume = async () => { this.state = "running"; };
    suspend = async () => { this.state = "suspended"; };
    close = async () => { closed++; };
    decodeAudioData = async () => buffer();
    createGain() {
      const i = levels.length;
      levels.push(0);
      return {
        gain: { value: 0, setTargetAtTime: (level: number) => { levels[i] = level; } },
        connect() {}, disconnect() {},
      };
    }
    createBiquadFilter() { return shelf; }
    createBufferSource() {
      const playbackRate = { value: 1 };
      return {
        playbackRate, connect() {}, disconnect() {},
        start: (...args: number[]) => { starts.push(args); rates.push(playbackRate.value); },
        stop: () => { stopped++; },
      };
    }
  }
  const old = Object.getOwnPropertyDescriptor(globalThis, "AudioContext");
  Object.defineProperty(globalThis, "AudioContext", { configurable: true, value: Context });
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "AudioContext", old);
    else Reflect.deleteProperty(globalThis, "AudioContext");
  });
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(new Uint8Array(1)));
  const player = new RitualSound("ritual.mp3", defaults);
  return { player, starts, levels, rates, shelf, fetch, stopped: () => stopped, closed: () => closed };
}

test("only the night layer plays lower and softer, including with previously saved levels", async t => {
  const { player, levels, rates, shelf } = mockAudio(t);
  player.setLevels({ ambience: 40, cards: 65 });
  await player.start();
  assert.equal(shelf.type, "highshelf");
  assert.equal(shelf.frequency.value, 205);
  assert.equal(shelf.gain.value, -10);
  assert.equal(levels[0], .128);
  assert.equal(levels[1], 65 * .0086);
  player.cue("mix");
  player.cue("reveal");
  assert.deepEqual(rates, [.75, 1, 1]);
  player.writing(true);
  assert.equal(levels[0], .064);
  player.setLevels({ ambience: 0, cards: 65 });
  assert.equal(levels[0], 0);
  assert.equal(levels[1], 65 * .0086);
  player.dispose();
});

test("no autoplay, one shared download, no duplicate bed, quiet writing and muted effects", async t => {
  const { player, starts, levels, fetch, stopped, closed } = mockAudio(t);
  player.cue("mix");
  assert.equal(fetch.mock.callCount(), 0);
  await Promise.all([player.start(), player.start()]);
  assert.equal(fetch.mock.callCount(), 1);
  assert.deepEqual(starts, [[0, .5]]);
  const normal = levels[0];
  player.writing(true);
  assert.equal(levels[0], normal / 2);
  player.writing(false);
  assert.equal(levels[0], normal);
  player.cue("mix");
  player.cue("spread");
  player.cue("lift");
  player.cue("lift");
  assert.equal(starts.length, 4);
  player.setLevels({ ambience: 34, cards: 0 });
  player.cue("reveal");
  assert.equal(starts.length, 4);
  player.setLevels(defaults);
  player.pause();
  assert.equal(stopped(), 3);
  assert.equal(levels[2], 0);
  player.cue("turn");
  assert.equal(starts.length, 4);
  await player.start();
  player.cue("reveal");
  assert.equal(starts.length, 5);
  assert.equal(fetch.mock.callCount(), 1);
  player.dispose();
  assert.equal(closed(), 1);
});

test("muting while the sound downloads keeps it muted when decoding completes", async t => {
  const { player, levels, starts } = mockAudio(t);
  const started = player.start();
  player.pause();
  await started;
  assert.equal(levels[2], 0);
  player.cue("mix");
  assert.equal(starts.length, 1);
  player.dispose();
});

test("unavailable audio can be retried on demand", async t => {
  const { player, fetch } = mockAudio(t);
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }));
  await assert.rejects(player.start(), /Could not load sound/);
  player.pause();
  await player.start();
  assert.equal(fetch.mock.callCount(), 2);
  player.dispose();
});
