export type Levels = { ambience: number; cards: number };
export const defaults: Levels = { ambience: 40, cards: 65 };
export const volumeKey = "lumen_sound_levels";

export function readLevels(value: string | null): Levels {
  try {
    const { ambience, cards } = JSON.parse(value ?? "null");
    if ([ambience, cards].every(n => Number.isInteger(n) && n >= 0 && n <= 100)) {
      return { ambience, cards };
    }
  } catch { /* Missing or malformed preferences use the initial mix. */ }
  return defaults;
}

// One file, fetched only on opt-in. The ambience has a half-second handle on each side.
const loopStart = 0.5;
const loopEnd = 28.5;
const effects = {
  mix: [29, .77, 1],
  spread: [30, .5, .88],
  lift: [30.6, .33, 1],
  turn: [30, .5, .59],
  reveal: [31, 2.54, .82],
} as const;
export type Cue = keyof typeof effects;

// Blend the decoded tail into the head so MP3 encoder padding never falls at the seam.
export function joinLoop(buffer: AudioBuffer) {
  if (buffer.duration < 33.6) throw new Error("Incomplete sound file");
  const a = Math.round(loopStart * buffer.sampleRate);
  const b = Math.round(loopEnd * buffer.sampleRate);
  const length = Math.round(.1 * buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const t = .5 - .5 * Math.cos(Math.PI * i / (length - 1));
      samples[a + i] = samples[b + i] * (1 - t) + samples[a + i] * t;
    }
  }
}

function createGraph() {
  const context = new AudioContext();
  const ambience = context.createGain();
  const cards = context.createGain();
  const master = context.createGain();
  master.gain.value = 0;
  ambience.gain.value = 0;
  cards.gain.value = 0;
  ambience.connect(master);
  cards.connect(master);
  master.connect(context.destination);
  return { context, ambience, cards, master };
}

export class RitualSound {
  private graph?: ReturnType<typeof createGraph>;
  private buffer?: AudioBuffer;
  private pending?: Promise<void>;
  private pauseTimer?: ReturnType<typeof setTimeout>;
  private voices = new Set<AudioBufferSourceNode>();
  private active = false;
  private lastLift = -Infinity;
  private quiet = false;

  constructor(private url: string, private levels: Levels) {}

  private async prepare(graph: ReturnType<typeof createGraph>) {
    const response = await fetch(this.url);
    if (!response.ok) throw new Error("Could not load sound");
    const buffer = await graph.context.decodeAudioData(await response.arrayBuffer());
    if (this.graph !== graph) return;
    joinLoop(buffer);
    const bed = graph.context.createBufferSource();
    bed.buffer = buffer;
    // Slow just the night layer by a fourth. The paper and glass keep their original pitch.
    bed.playbackRate.value = .75;
    bed.loop = true;
    bed.loopStart = loopStart;
    bed.loopEnd = loopEnd;
    const warmth = graph.context.createBiquadFilter();
    warmth.type = "highshelf";
    warmth.frequency.value = 205;
    warmth.gain.value = -10;
    bed.connect(warmth);
    warmth.connect(graph.ambience);
    bed.start(0, loopStart);
    this.buffer = buffer;
  }

  // Must run in the activating user gesture, before any asynchronous loading.
  async start() {
    clearTimeout(this.pauseTimer);
    const graph = this.graph ??= createGraph();
    const resumed = graph.context.resume();
    this.active = true;
    if (!this.buffer && !this.pending) {
      this.pending = this.prepare(graph).finally(() => { this.pending = undefined; });
    }
    await Promise.all([resumed, this.pending]);
    if (this.active && this.graph === graph) {
      // Let the background settle in over two seconds, even after a slow download.
      this.applyMix(.65);
      graph.master.gain.setTargetAtTime(1, graph.context.currentTime, .18);
    }
  }

  setLevels(levels: Levels) {
    this.levels = levels;
    this.applyMix(.15);
  }

  private applyMix(ambienceSmoothing: number) {
    const graph = this.graph;
    if (!graph || !this.buffer) return;
    const time = graph.context.currentTime;
    const bedGain = this.levels.ambience * .0032 * (this.quiet ? .5 : 1);
    graph.ambience.gain.setTargetAtTime(bedGain, time, ambienceSmoothing);
    graph.cards.gain.setTargetAtTime(this.levels.cards * .0086, time, .025);
  }

  writing(quiet: boolean) {
    this.quiet = quiet;
    this.setLevels(this.levels);
  }

  cue(name: Cue, variation = 0) {
    if (!this.active || !this.graph || !this.buffer || !this.levels.cards) return;
    const { context, cards } = this.graph;
    if (context.state !== "running") return;
    const time = context.currentTime;
    if (name === "lift") {
      if (time - this.lastLift < .085) return;
      this.lastLift = time;
    }
    const [offset, duration, level] = effects[name];
    const voice = context.createBufferSource();
    const gain = context.createGain();
    voice.buffer = this.buffer;
    voice.playbackRate.value = 1 + variation * .02;
    gain.gain.value = level;
    voice.connect(gain);
    gain.connect(cards);
    this.voices.add(voice);
    voice.onended = () => {
      this.voices.delete(voice);
      voice.disconnect();
      gain.disconnect();
    };
    voice.start(time, offset, duration);
  }

  pause() {
    this.active = false;
    const graph = this.graph;
    if (!graph) return;
    graph.master.gain.setTargetAtTime(0, graph.context.currentTime, .018);
    this.voices.forEach(voice => voice.stop(graph.context.currentTime + .095));
    clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => {
      if (!this.active) void graph.context.suspend().catch(() => {});
    }, 140);
  }

  dispose() {
    this.active = false;
    clearTimeout(this.pauseTimer);
    this.voices.clear();
    void this.graph?.context.close().catch(() => {});
    this.graph = undefined;
    this.buffer = undefined;
  }
}
