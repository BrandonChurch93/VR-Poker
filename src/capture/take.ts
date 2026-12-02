// A take (kit/05-ARCHITECTURE.md, Determinism): a preset, a seed and a list of inputs, run through once
// without drawing, with what every drawn thing needs at every tick written down, every sound event and
// every disturbance of the smoke. Frames are then drawn from the take, alone and in any order, on any machine.
// Takes are written to out/work/takes/ and never committed.

export type Vec3 = [number, number, number];

/** One scripted hand move: from where the hand is at `tick` to `to`, over `ticks` ticks. */
export interface HandMove {
  tick: number;
  hand: "left" | "right";
  to: Vec3;
  ticks: number;
  /** Let go of what the hand holds at the middle of the move, where the hand is fastest. */
  release?: boolean;
}

export interface TakeInputs {
  preset: string;
  seed: number;
  ticks: number;
  hands: HandMove[];
}

export interface SoundEvent {
  tick: number;
  id: string;
  at: Vec3;
  gain: number;
}

export interface Disturbance {
  tick: number;
  at: Vec3;
  push: Vec3;
}

export interface Take extends TakeInputs {
  format: "vr-poker-take";
  version: 1;
  clock: { tickHz: number; physicsSubsteps: number; captureFps: number; puppetStepHz: number; faceStepHz: number };
  /** Flat rows, one a tick, from tick 0 to tick `ticks`: a name and how many numbers a row holds. */
  tracks: Record<string, { width: number; rows: number[] }>;
  events: SoundEvent[];
  disturbances: Disturbance[];
}

/** Numbers in a take are kept to a hundredth of a millimetre, so the same run writes the same text. */
export const q = (v: number) => {
  const r = Math.round(v * 1e5) / 1e5;
  return r === 0 ? 0 : r;
};
export const q3 = (v: readonly number[]): Vec3 => [q(v[0]), q(v[1]), q(v[2])];

export const takeText = (take: Take) => JSON.stringify(take) + "\n";

export const parseTake = (text: string): Take => {
  const take = JSON.parse(text) as Take;
  if (take.format !== "vr-poker-take" || take.version !== 1) throw new Error("Not a take this build can read (format or version).");
  for (const [name, t] of Object.entries(take.tracks)) {
    if (t.rows.length !== t.width * (take.ticks + 1)) throw new Error(`Take track ${name} has ${t.rows.length} numbers; ${t.width * (take.ticks + 1)} expected.`);
  }
  return take;
};

export const sha256Hex = async (text: string) => {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

/** A row of a track at a tick that may fall between two ticks: straight-line between its neighbours. */
export const rowAt = (take: Take, name: string, tick: number): number[] => {
  const t = take.tracks[name];
  const clamped = Math.min(Math.max(tick, 0), take.ticks);
  const a = Math.floor(clamped);
  const b = Math.min(a + 1, take.ticks);
  const f = clamped - a;
  const out = new Array<number>(t.width);
  for (let i = 0; i < t.width; i++) out[i] = t.rows[a * t.width + i] * (1 - f) + t.rows[b * t.width + i] * f;
  return out;
};
