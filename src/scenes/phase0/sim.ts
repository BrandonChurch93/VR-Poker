// The Phase 0 test scene's small simulation. It is not the game: it exists so that the take, the tick
// clock, scripted hands, sound events and smoke disturbances are all exercised by something real.
// One loose thing (a poker chip thrown by a scripted hand) is stepped with fixed ticks and substeps;
// everything else on the page is a closed-form function of the tick and the seed.
import { config } from "../../core/config";
import { createRandom, valueAt } from "../../core/random";
import type { ClockNumbers } from "../../core/tick";
import { faceStep, puppetStep } from "../../core/tick";
import { q, q3, type Disturbance, type HandMove, type SoundEvent, type Take, type TakeInputs, type Vec3 } from "../../capture/take";

const seat = config.seat;
export const tableY = seat.tableHeightM;
export const tableR = seat.tableDiameterM / 2;
export const eye: Vec3 = [0, seat.eyeHeightM, 0];
export const tableCentre: Vec3 = [0, tableY, -(tableR + 0.16)];

const chipHalf = 0.0017;
const chipRadius = 0.0195;
const gravity = -9.81;
const restLeft: Vec3 = [-0.2, tableY + 0.05, tableCentre[2] + tableR - 0.12];
const restRight: Vec3 = [0.2, tableY + 0.05, tableCentre[2] + tableR - 0.12];

/** The script a take uses when it names none: the right hand lifts a chip and throws it across the felt. */
export const defaultHands = (clock: ClockNumbers): HandMove[] => {
  const s = clock.tickHz;
  return [
    { tick: Math.round(0.2 * s), hand: "right", to: [0.22, tableY + 0.2, tableCentre[2] + tableR - 0.1], ticks: Math.round(0.5 * s) },
    { tick: Math.round(0.9 * s), hand: "right", to: [0.05, tableY + 0.16, tableCentre[2] + 0.05], ticks: Math.round(0.35 * s), release: true },
    { tick: Math.round(1.0 * s), hand: "left", to: [-0.12, tableY + 0.07, tableCentre[2] + 0.25], ticks: Math.round(0.8 * s) },
    { tick: Math.round(1.6 * s), hand: "right", to: restRight, ticks: Math.round(0.7 * s) },
  ];
};

/** The player's eyes at a tick: seated, drifting a few millimetres, looking across the felt. Closed form. */
export const headAt = (seed: number, clock: ClockNumbers, tick: number): number[] => {
  const t = tick / clock.tickHz;
  const phase = (n: number) => valueAt(seed, 41, n) * Math.PI * 2;
  return [
    eye[0] + 0.006 * Math.sin(t * 0.7 + phase(0)),
    eye[1] + 0.004 * Math.sin(t * 1.1 + phase(1)),
    eye[2] + 0.005 * Math.sin(t * 0.5 + phase(2)),
    0.05 * Math.sin(t * 0.23 + phase(3)),
    1.06 + 0.03 * Math.sin(t * 0.31 + phase(4)),
    tableCentre[2] - tableR - 0.3,
  ];
};

interface HandState {
  at: Vec3;
  from: Vec3;
  move: HandMove | null;
}

export class Phase0Sim {
  tick = 0;
  readonly hands: Record<"left" | "right", HandState> = {
    left: { at: [...restLeft], from: [...restLeft], move: null },
    right: { at: [...restRight], from: [...restRight], move: null },
  };
  chip = { p: [restRight[0], restRight[1] + 0.03, restRight[2]] as Vec3, v: [0, 0, 0] as Vec3, quat: [0, 0, 0, 1], spin: [0, 0, 0] as Vec3, held: true, resting: false };
  readonly events: SoundEvent[] = [];
  readonly disturbances: Disturbance[] = [];
  readonly tracks: Record<string, { width: number; rows: number[] }> = {
    left: { width: 3, rows: [] },
    right: { width: 3, rows: [] },
    chip: { width: 7, rows: [] },
    // The player's eyes: where they are and what they look at. A little natural head movement, from the seed.
    head: { width: 6, rows: [] },
  };
  private script: HandMove[] = [];
  private readonly throwSpin: Vec3;
  private readonly throwLift: number;

  constructor(
    readonly seed: number,
    readonly clock: ClockNumbers,
  ) {
    // The chip's own stream: a new draw elsewhere never changes how it flies.
    const chipStream = createRandom(seed).stream("phase0.chip");
    this.throwSpin = [chipStream.range(-25, 25), chipStream.range(-6, 6), chipStream.range(-25, 25)];
    this.throwLift = chipStream.range(0.6, 1.1);
    this.record();
  }

  setScript(moves: readonly HandMove[]) {
    this.script = moves.map((m) => ({ ...m, to: [...m.to] as Vec3 })).sort((a, b) => a.tick - b.tick || (a.hand < b.hand ? -1 : 1));
  }

  /** One tick, always the same length, with clock.physicsSubsteps physics steps. */
  step() {
    const { tickHz, physicsSubsteps } = this.clock;
    const dt = 1 / tickHz;
    const tick = this.tick + 1;
    for (const name of ["left", "right"] as const) {
      const hand = this.hands[name];
      const before: Vec3 = [...hand.at];
      for (const m of this.script) {
        if (m.hand === name && m.tick === tick - 1) {
          hand.move = m;
          hand.from = [...hand.at];
        }
      }
      const m = hand.move;
      if (m) {
        const f = Math.min(1, (tick - m.tick) / Math.max(1, m.ticks));
        const ease = f * f * (3 - 2 * f);
        hand.at = [0, 1, 2].map((i) => hand.from[i] + (m.to[i] - hand.from[i]) * ease) as Vec3;
        const velocity = [0, 1, 2].map((i) => (hand.at[i] - before[i]) * tickHz) as Vec3;
        if (name === "right" && this.chip.held && m.release && tick - m.tick >= Math.floor(m.ticks / 2)) {
          this.chip.held = false;
          this.chip.v = [velocity[0], velocity[1] + this.throwLift, velocity[2]];
          this.chip.spin = [...this.throwSpin];
        }
        const speed = Math.hypot(...velocity);
        if (speed > 0.5 && tick % 4 === 0) this.disturbances.push({ tick, at: q3(hand.at), push: q3(velocity.map((v) => v * 0.1)) });
        if (f >= 1) hand.move = null;
      }
    }
    const c = this.chip;
    if (c.held) {
      c.p = [this.hands.right.at[0], this.hands.right.at[1] + 0.03, this.hands.right.at[2]];
    } else if (!c.resting) {
      const h = dt / physicsSubsteps;
      for (let s = 0; s < physicsSubsteps; s++) {
        c.v[1] += gravity * h;
        c.p = [c.p[0] + c.v[0] * h, c.p[1] + c.v[1] * h, c.p[2] + c.v[2] * h];
        const overFelt = Math.hypot(c.p[0] - tableCentre[0], c.p[2] - tableCentre[2]) < tableR - chipRadius;
        const ground = (overFelt ? tableY : 0) + chipHalf;
        if (c.p[1] < ground) {
          c.p[1] = ground;
          const impact = -c.v[1];
          if (impact > 0.35) {
            this.events.push({ tick, id: overFelt ? "phase0.chip.felt" : "phase0.chip.floor", at: q3(c.p), gain: q(Math.min(1, impact / 3)) });
            this.disturbances.push({ tick, at: q3(c.p), push: [0, q(impact * 0.05), 0] });
            c.v = [c.v[0] * 0.7, impact * 0.3, c.v[2] * 0.7];
            c.spin = [c.spin[0] * 0.5, c.spin[1] * 0.8, c.spin[2] * 0.5];
          } else {
            c.v = [c.v[0] * 0.9, 0, c.v[2] * 0.9];
            c.spin = [0, c.spin[1] * 0.9, 0];
            if (Math.hypot(c.v[0], c.v[2]) < 0.01) {
              c.v = [0, 0, 0];
              c.spin = [0, 0, 0];
              c.resting = true;
            }
          }
        }
        // Turn the chip by its spin over this substep.
        const [x, y, z, w] = c.quat;
        const [sx, sy, sz] = c.spin;
        const k = 0.5 * h;
        const nq = [x + k * (sx * w + sy * z - sz * y), y + k * (sy * w + sz * x - sx * z), z + k * (sz * w + sx * y - sy * x), w - k * (sx * x + sy * y + sz * z)];
        const len = Math.hypot(...nq) || 1;
        c.quat = nq.map((v) => v / len);
      }
    }
    this.tick = tick;
    this.record();
  }

  private record() {
    this.tracks.left.rows.push(...q3(this.hands.left.at));
    this.tracks.right.rows.push(...q3(this.hands.right.at));
    this.tracks.chip.rows.push(...q3(this.chip.p), ...this.chip.quat.map(q));
    this.tracks.head.rows.push(...headAt(this.seed, this.clock, this.tick).map(q));
  }

  /** The game's state as plain data at the current tick, for tests. */
  state() {
    return {
      tick: this.tick,
      seed: this.seed,
      puppetStep: puppetStep(this.clock, this.tick),
      faceStep: faceStep(this.clock, this.tick),
      hands: { left: q3(this.hands.left.at), right: q3(this.hands.right.at) },
      chip: { at: q3(this.chip.p), quat: this.chip.quat.map(q), held: this.chip.held, resting: this.chip.resting },
      events: this.events.length,
      disturbances: this.disturbances.length,
    };
  }

  /** What has been written down so far, as a take. */
  asTake(preset: string): Take {
    return {
      format: "vr-poker-take",
      version: 1,
      preset,
      seed: this.seed,
      ticks: this.tick,
      hands: this.script,
      clock: {
        tickHz: this.clock.tickHz,
        physicsSubsteps: this.clock.physicsSubsteps,
        captureFps: this.clock.captureFps,
        puppetStepHz: this.clock.puppetStepHz,
        faceStepHz: this.clock.faceStepHz,
      },
      tracks: this.tracks,
      events: this.events,
      disturbances: this.disturbances,
    };
  }
}

/** Runs a take through once without drawing and writes everything down. */
export const makeTake = (inputs: TakeInputs, clock: ClockNumbers): Take => {
  const sim = new Phase0Sim(inputs.seed, clock);
  sim.setScript(inputs.hands);
  for (let i = 0; i < inputs.ticks; i++) sim.step();
  return sim.asTake(inputs.preset);
};

// What needs no stepping: closed-form functions of the tick and the seed.

/** A man's stepped body pose: it changes clock.puppetStepHz times a second and holds in between. */
export const bodyPose = (seed: number, man: number, clock: ClockNumbers, tick: number) => {
  const s = puppetStep(clock, Math.floor(tick));
  return {
    lean: (valueAt(seed, 11, man, s >> 2) - 0.5) * 0.06,
    turn: (valueAt(seed, 12, man, s >> 3) - 0.5) * 0.5,
    nod: (valueAt(seed, 13, man, s >> 1) - 0.5) * 0.12,
  };
};

/** A man's face at a tick: every shape gets a value, stepped faces.stepHz times a second. */
export const faceWeights = (seed: number, man: number, names: readonly string[], clock: ClockNumbers, tick: number): number[] => {
  const f = faceStep(clock, Math.floor(tick));
  const visemes = config.faces.shapes.visemes as readonly string[];
  const speaking = visemes[Math.floor(valueAt(seed, 21, man, f >> 1) * visemes.length)];
  const blink = valueAt(seed, 22, man, f >> 1) < 0.08 ? 1 : 0;
  const cap = config.faces.checks.maxShapeValue;
  return names.map((name, i) => {
    let v = 0.06 * valueAt(seed, 23, man, f, i);
    if (name === "jawOpen") v = 0.12 + 0.4 * valueAt(seed, 24, man, f);
    else if (name === speaking) v = 0.55 + 0.4 * valueAt(seed, 25, man, f);
    else if (name === "eyeBlinkLeft" || name === "eyeBlinkRight") v = blink;
    else if (name === "mouthSmileLeft" || name === "mouthSmileRight") v = 0.5 * valueAt(seed, 26, man, f >> 3);
    else if (name === "browInnerUp") v = 0.6 * valueAt(seed, 27, man, f >> 2);
    return Math.min(cap, v);
  });
};

export const fanAngle = (clock: ClockNumbers, tick: number) => ((tick / clock.tickHz) * 0.9 * Math.PI * 2) % (Math.PI * 2);
export const lampSway = (clock: ClockNumbers, tick: number) => 0.02 * Math.sin((tick / clock.tickHz) * 0.31 * Math.PI * 2);
