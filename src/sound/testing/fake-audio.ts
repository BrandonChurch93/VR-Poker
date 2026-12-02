// A made-up AudioContext for tests: it stands in for the browser's (src/sound/audio-types.ts), with
// no sound device and no wall time. Its clock moves only when a test moves it. It writes down what
// was built, connected, started and stopped, so a test can read what would have sounded.
//
// Made-up sound files: a few bytes of text, "FAKE <format> <seconds> <channels>". The made-up decoder
// decodes a format only while that format is in `decodes`; a test takes one out to make the decode fail.
import type { AnalyserLike, AudioLike, BufferLike, ConvolverLike, FilterLike, GainLike, ListenerLike, NodeLike, PannerLike, ParamLike, SourceLike, ShaperLike } from "../audio-types";

export const fakeFile = (format: string, seconds: number, channels = 1): ArrayBuffer => {
  const bytes = new TextEncoder().encode(`FAKE ${format} ${seconds} ${channels}`);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
};

export class FakeParam implements ParamLike {
  value: number;
  /** Every call, in order: the kind, the value and the time on the made-up clock. */
  calls: { kind: "set" | "ramp" | "cancel"; value: number; time: number }[] = [];
  constructor(value: number) {
    this.value = value;
  }
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.calls.push({ kind: "set", value, time });
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.value = value;
    this.calls.push({ kind: "ramp", value, time });
  }
  cancelScheduledValues(time: number) {
    this.calls.push({ kind: "cancel", value: this.value, time });
  }
}

export class FakeNode implements NodeLike {
  readonly outputs: (NodeLike | ParamLike)[] = [];
  connected = true;
  constructor(readonly kind: string) {}
  /** Which output each connection left by, in the order of `outputs` (0 unless said). */
  readonly outputOf: number[] = [];
  connect(to: NodeLike | ParamLike, output = 0) {
    this.outputs.push(to);
    this.outputOf.push(output);
  }
  disconnect(from?: NodeLike) {
    if (from) {
      // Only the connections to that one node.
      for (let i = this.outputs.length - 1; i >= 0; i--) {
        if (this.outputs[i] !== from) continue;
        this.outputs.splice(i, 1);
        this.outputOf.splice(i, 1);
      }
      return;
    }
    this.connected = false;
    this.outputs.length = 0;
    this.outputOf.length = 0;
  }
  /** True when sound from this node can reach `end` through what is connected. */
  reaches(end: NodeLike, seen = new Set<NodeLike>()): boolean {
    if (this === end) return true;
    if (seen.has(this)) return false;
    seen.add(this);
    return this.outputs.some((o) => o === end || (o instanceof FakeNode && o.reaches(end, seen)));
  }
}

export class FakeBuffer implements BufferLike {
  private data: Float32Array[];
  constructor(
    readonly numberOfChannels: number,
    readonly length: number,
    readonly sampleRate: number,
    readonly format = "made",
  ) {
    this.data = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
  }
  get duration() {
    return this.length / this.sampleRate;
  }
  getChannelData(channel: number) {
    return this.data[channel];
  }
}

export class FakeGain extends FakeNode implements GainLike {
  readonly gain = new FakeParam(1);
  channelCount = 2;
  channelCountMode = "max";
  channelInterpretation = "speakers";
  constructor() {
    super("gain");
  }
}
export class FakeSource extends FakeNode implements SourceLike {
  buffer: BufferLike | null = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  readonly playbackRate = new FakeParam(1);
  onended: ((this: never, ev: never) => unknown) | null = null;
  started: { when: number; offset: number } | null = null;
  stopped: number | null = null;
  constructor(private readonly context: FakeAudio) {
    super("source");
  }
  start(when = 0, offset = 0) {
    if (this.started) throw new Error("a source starts once");
    this.started = { when, offset };
    this.context.starts.push(this);
  }
  stop(when = 0) {
    if (!this.started) throw new Error("a source that never started cannot stop");
    this.stopped = when;
  }
}
export class FakePanner extends FakeNode implements PannerLike {
  panningModel = "equalpower";
  distanceModel = "inverse";
  refDistance = 1;
  rolloffFactor = 1;
  readonly positionX = new FakeParam(0);
  readonly positionY = new FakeParam(0);
  readonly positionZ = new FakeParam(0);
  constructor() {
    super("panner");
  }
  get at(): [number, number, number] {
    return [this.positionX.value, this.positionY.value, this.positionZ.value];
  }
}
export class FakeFilter extends FakeNode implements FilterLike {
  type = "lowpass";
  readonly frequency = new FakeParam(350);
  readonly Q = new FakeParam(1);
  constructor() {
    super("filter");
  }
}
export class FakeShaper extends FakeNode implements ShaperLike {
  curve: Float32Array | null = null;
  oversample = "none";
  constructor() {
    super("shaper");
  }
}
/** Reads nothing by itself: a test writes into `heard` what ran through it last. */
export class FakeAnalyser extends FakeNode implements AnalyserLike {
  fftSize = 2048;
  heard = new Float32Array(0);
  constructor() {
    super("analyser");
  }
  /** The newest samples last, as the browser gives them; what was never heard is silence. */
  getFloatTimeDomainData(into: Float32Array) {
    into.fill(0);
    const n = Math.min(into.length, this.heard.length);
    into.set(this.heard.subarray(this.heard.length - n), into.length - n);
  }
}
export class FakeConvolver extends FakeNode implements ConvolverLike {
  buffer: BufferLike | null = null;
  normalize = true;
  // The browser's own first values for a convolver.
  channelCount = 2;
  channelCountMode = "clamped-max";
  channelInterpretation = "speakers";
  constructor() {
    super("convolver");
  }
}
export class FakeListener implements ListenerLike {
  readonly positionX = new FakeParam(0);
  readonly positionY = new FakeParam(0);
  readonly positionZ = new FakeParam(0);
  readonly forwardX = new FakeParam(0);
  readonly forwardY = new FakeParam(0);
  readonly forwardZ = new FakeParam(-1);
  readonly upX = new FakeParam(0);
  readonly upY = new FakeParam(1);
  readonly upZ = new FakeParam(0);
}

export class FakeAudio implements AudioLike {
  currentTime = 0;
  sampleRate = 48000;
  state = "suspended";
  readonly destination = new FakeNode("destination");
  readonly listener = new FakeListener();
  /** The formats the made-up decoder can decode. */
  readonly decodes = new Set<string>(["opus", "mp3"]);
  /** Every source that was started, in order. */
  readonly starts: FakeSource[] = [];
  readonly made: FakeNode[] = [];
  decoded = 0;
  resumes = 0;
  /** The browser's way to run a program on the sound's thread. A made-up context has none until `giveWorklet` gives it one. */
  audioWorklet?: { addModule(address: string): Promise<unknown> };
  createWorkletNode?: (name: string, options: object) => NodeLike;

  /** Moves the made-up clock on. Nothing else does. */
  advance(seconds: number) {
    this.currentTime += seconds;
  }
  async resume() {
    this.state = "running";
    this.resumes++;
  }
  async suspend() {
    this.state = "suspended";
  }
  async decodeAudioData(bytes: ArrayBuffer): Promise<BufferLike> {
    const text = new TextDecoder().decode(new Uint8Array(bytes));
    const [mark, format, seconds, channels] = text.split(" ");
    if (mark !== "FAKE" || !this.decodes.has(format)) throw new Error(`EncodingError: unable to decode ${format ?? "these bytes"}`);
    this.decoded++;
    return new FakeBuffer(Number(channels) || 1, Math.round(Number(seconds) * this.sampleRate), this.sampleRate, format);
  }
  createBuffer(channels: number, length: number, sampleRate: number) {
    return new FakeBuffer(channels, length, sampleRate);
  }
  private keep<T extends FakeNode>(node: T): T {
    this.made.push(node);
    return node;
  }
  createBufferSource() {
    return this.keep(new FakeSource(this));
  }
  createGain() {
    return this.keep(new FakeGain());
  }
  createPanner() {
    return this.keep(new FakePanner());
  }
  createBiquadFilter() {
    return this.keep(new FakeFilter());
  }
  createConvolver() {
    return this.keep(new FakeConvolver());
  }
  createWaveShaper() {
    return this.keep(new FakeShaper());
  }
  createAnalyser() {
    return this.keep(new FakeAnalyser());
  }
  createChannelSplitter(_outputs: number) {
    return this.keep(new FakeNode("splitter"));
  }
}

/**
 * Gives a made-up context the browser's way to run a program on the sound's thread (the limiter's,
 * src/sound/limiter.ts). `fails`: the program does not load, with these words. `hold`: it loads only
 * when this settles. Answers what was loaded and every node that was made.
 */
export const giveWorklet = (audio: FakeAudio, how: { fails?: string; hold?: Promise<void> } = {}) => {
  const loaded: string[] = [];
  const nodes: { name: string; options: Record<string, unknown>; node: FakeNode }[] = [];
  audio.audioWorklet = {
    async addModule(address: string) {
      loaded.push(address);
      await how.hold;
      if (how.fails) throw new Error(how.fails);
    },
  };
  audio.createWorkletNode = (name: string, options: object) => {
    const node = new FakeNode("worklet");
    audio.made.push(node);
    nodes.push({ name, options: options as Record<string, unknown>, node });
    return node;
  };
  return { loaded, nodes };
};

/** A made-up site: the files it holds by address. A file left out is "not on the site". */
export const fakeSite = (files: Record<string, ArrayBuffer | string>) => {
  const asked: string[] = [];
  const held = new Map<string, Promise<void>>();
  return {
    asked,
    files,
    /** Keeps a file on the way until the function it returns is called. */
    hold(url: string): () => void {
      let let_go: () => void = () => {};
      held.set(url, new Promise<void>((resolve) => (let_go = resolve)));
      return let_go;
    },
    async fetchBytes(url: string): Promise<ArrayBuffer | null> {
      asked.push(url);
      await held.get(url);
      const f = files[url];
      if (f === undefined) return null;
      if (typeof f !== "string") return f;
      const bytes = new TextEncoder().encode(f);
      return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    },
  };
};

/** Lets every promise that can run now run. No wall time passes. */
export const settle = async (turns = 200): Promise<void> => {
  for (let i = 0; i < turns; i++) await Promise.resolve();
};
