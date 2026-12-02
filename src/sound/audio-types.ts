// The few parts of the browser's own audio that the game uses, as plain interfaces, so that a made-up
// context can stand in for the browser's in a test: no sound device and no wall time
// (src/sound/testing/fake-audio.ts). The browser's AudioContext fits these as it is.

export interface ParamLike {
  value: number;
  setValueAtTime(value: number, time: number): unknown;
  linearRampToValueAtTime(value: number, time: number): unknown;
  cancelScheduledValues(time: number): unknown;
  cancelAndHoldAtTime?(time: number): unknown;
}
export interface NodeLike {
  /** `output`: which output of this node, for a node with more than one (a channel splitter). */
  connect(to: NodeLike | ParamLike, output?: number): unknown;
  disconnect(): void;
}
export interface BufferLike {
  readonly duration: number;
  readonly length: number;
  readonly sampleRate: number;
  readonly numberOfChannels: number;
  getChannelData(channel: number): Float32Array;
}
export interface GainLike extends NodeLike {
  readonly gain: ParamLike;
  channelCount: number;
  channelCountMode: string;
  channelInterpretation: string;
}
export interface SourceLike extends NodeLike {
  buffer: BufferLike | null;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  readonly playbackRate: ParamLike;
  onended: ((this: never, ev: never) => unknown) | null;
  start(when?: number, offset?: number): void;
  stop(when?: number): void;
}
export interface PannerLike extends NodeLike {
  panningModel: string;
  distanceModel: string;
  refDistance: number;
  rolloffFactor: number;
  readonly positionX?: ParamLike;
  readonly positionY?: ParamLike;
  readonly positionZ?: ParamLike;
  setPosition?(x: number, y: number, z: number): void;
}
export interface FilterLike extends NodeLike {
  type: string;
  readonly frequency: ParamLike;
  readonly Q: ParamLike;
}
export interface ConvolverLike extends NodeLike {
  buffer: BufferLike | null;
  normalize: boolean;
  channelCount: number;
  channelCountMode: string;
  channelInterpretation: string;
}
/** Reads the last `fftSize` samples that ran through it. It changes nothing. */
export interface AnalyserLike extends NodeLike {
  fftSize: number;
  getFloatTimeDomainData(into: Float32Array): void;
}
export interface ShaperLike extends NodeLike {
  curve: Float32Array | null;
  oversample: string;
}
export interface ListenerLike {
  readonly positionX?: ParamLike;
  readonly positionY?: ParamLike;
  readonly positionZ?: ParamLike;
  readonly forwardX?: ParamLike;
  readonly forwardY?: ParamLike;
  readonly forwardZ?: ParamLike;
  readonly upX?: ParamLike;
  readonly upY?: ParamLike;
  readonly upZ?: ParamLike;
  setPosition?(x: number, y: number, z: number): void;
  setOrientation?(fx: number, fy: number, fz: number, ux: number, uy: number, uz: number): void;
}
export interface AudioLike {
  readonly currentTime: number;
  readonly sampleRate: number;
  readonly state: string;
  readonly destination: NodeLike;
  readonly listener: ListenerLike;
  resume(): Promise<void>;
  suspend(): Promise<void>;
  decodeAudioData(bytes: ArrayBuffer): Promise<BufferLike>;
  createBuffer(channels: number, length: number, sampleRate: number): BufferLike;
  createBufferSource(): SourceLike;
  createGain(): GainLike;
  createPanner(): PannerLike;
  createBiquadFilter(): FilterLike;
  createConvolver(): ConvolverLike;
  createWaveShaper(): ShaperLike;
  /** Only for the guard's count (M37). A context without them plays the same; the count is then not kept. */
  createAnalyser?(): AnalyserLike;
  createChannelSplitter?(outputs: number): NodeLike;
}
