// THE LIVE LAYER (kit/14-FACES.md, section 6). What runs every tick for every man on top of a line
// or an action: blinks, eye darts, where he looks, listening, breathing, his tell and his temper.
// All of it is a function of the night's seed, the man, the tick and the world. Nothing is random
// at run time, and nothing is kept between ticks: the memos below hold only what the seed gives again.
import { clockNumbers } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import { createRandom, valueAt } from "../core/random";
import type { Vec3 } from "../core/world";
import type { ManName } from "../game/events";
import { MEN } from "./names";
import type { Accent, BodyFace, FaceWorld, HeadNumbers, Performance, Seat, Turn } from "./types";

/**
 * The numbers of the live layer that the config does not hold yet. STATED starting numbers, none of
 * them measured against a picture. They belong in `faces.live` of config/showcase.json under these
 * same names; the config is the lead's to edit (CONTRACT, section 10, request 4).
 */
export const LIVE = {
  /** faces.live.blinkParts: the shares of a blink spent closing and held shut; the rest opens. */
  blinkCloseShare: 1 / 3,
  blinkShutTicks: 2,
  /** faces.live.bigLookDegrees: a look that turns further than this brings a blink with it. */
  bigLookDegrees: 35,
  /** faces.live.lookBlinkDelaySeconds: how long after the look begins that blink starts. */
  lookBlinkDelaySeconds: 0.05,
  /** faces.live.eyeSeconds, headDelaySeconds, headSeconds, shoulderDelaySeconds, shoulderSeconds: the eyes lead, the head follows, the shoulders last. */
  eyeSeconds: 0.13,
  headDelaySeconds: 0.1,
  headSeconds: 0.5,
  shoulderDelaySeconds: 0.25,
  shoulderSeconds: 0.9,
  /** faces.live.headShare: the share of a look the head takes; the eyes take the rest, up to eyeComfortDegrees. */
  headShare: 0.6,
  eyeComfortDegrees: { yaw: 22, up: 14, down: 18 },
  headMaxDegrees: { yaw: 60, up: 20, down: 28 },
  /** faces.live.shoulders: past fromDegrees of yaw the shoulders take `share` of the rest, up to maxDegrees. */
  shoulderFromDegrees: 30,
  shoulderShare: 0.35,
  shoulderMaxDegrees: 20,
  /** faces.live.eyeUse: the most of an eyeLook shape a look may use, so the iris never leaves the lids. */
  eyeUse: 0.9,
  /** faces.live.dartDegrees: the size of a small dart of the eyes. Every second dart comes back. */
  dartDegrees: { yaw: 4, pitch: 2.5 },
  /** faces.live.glanceAway: after holdSeconds on the player he looks off for awaySeconds. */
  glanceHoldSeconds: [3.5, 7] as [number, number],
  glanceAwaySeconds: [0.4, 1] as [number, number],
  glanceDegrees: { yaw: 11, pitch: 5 },
  /** faces.live.listen: when a man reacts to a line of another, and for how long. */
  listenDelaySeconds: [0.4, 1.5] as [number, number],
  listenRiseSeconds: 0.3,
  listenHoldSeconds: 1.0,
  listenFallSeconds: 0.5,
  listenShakeDegrees: 4,
  /** faces.live.laughBreath: how much deeper he breathes after a laugh, and for how long. */
  laughBreath: 0.6,
  laughBreathSeconds: 4,
  /** faces.live.lineEaseSeconds: the way from the last frame of a line to the face between lines. */
  lineEaseSeconds: 0.2,
  /** faces.live.accentSettle: the small settle after a nod, as a share of the nod. */
  accentSettle: 0.15,
  /** faces.live.listenMixes: the small faces of a man who listens. */
  listenMixes: [
    {},
    { mouthSmileLeft: 0.25, cheekSquintLeft: 0.15 },
    { browOuterUpLeft: 0.3, browOuterUpRight: 0.2, browInnerUp: 0.15 },
    { eyeSquintLeft: 0.3, eyeSquintRight: 0.3, mouthPressLeft: 0.15, mouthPressRight: 0.15 },
    { mouthFrownLeft: 0.15, mouthFrownRight: 0.15 },
  ] as Record<string, number>[],
  /** faces.live.temper: the face at the top temper step; a lower step shows its share. */
  temperMix: { browDownLeft: 0.6, browDownRight: 0.6, eyeSquintLeft: 0.3, eyeSquintRight: 0.3, noseSneerLeft: 0.25, noseSneerRight: 0.25, mouthFrownLeft: 0.3, mouthFrownRight: 0.3, mouthPressLeft: 0.25, mouthPressRight: 0.25 } as Record<string, number>,
  /** faces.live.tells: what each tell of game.men puts in the face. Small. */
  tellMixes: {
    sal_puffs_faster: { cheekSquintLeft: 0.15, cheekSquintRight: 0.15, eyeSquintLeft: 0.12, eyeSquintRight: 0.12 },
    vince_toothpick_stops: { mouthPressLeft: 0.25, mouthPressRight: 0.25, eyeSquintLeft: 0.15, eyeSquintRight: 0.15 },
    donnie_grins: { mouthSmileLeft: 0.35, mouthSmileRight: 0.35, cheekSquintLeft: 0.25, cheekSquintRight: 0.25 },
    donnie_goes_quiet: { mouthPressLeft: 0.3, mouthPressRight: 0.3, browInnerUp: 0.2 },
  } as Record<string, Record<string, number>>,
  /** faces.live.stillTells: tells under which the eyes stop darting. */
  stillTells: ["vince_toothpick_stops", "donnie_goes_quiet"],
  /** faces.live.bodyMixes: what the scene's body numbers put in the face at 1. */
  puffMix: { mouthPucker: 0.5, cheekSquintLeft: 0.2, cheekSquintRight: 0.2 } as Record<string, number>,
  smileMix: { mouthSmileLeft: 0.7, mouthSmileRight: 0.7, cheekSquintLeft: 0.4, cheekSquintRight: 0.4 } as Record<string, number>,
  browUpMix: { browInnerUp: 0.6, browOuterUpLeft: 0.6, browOuterUpRight: 0.6 } as Record<string, number>,
  browDownMix: { browDownLeft: 0.7, browDownRight: 0.7 } as Record<string, number>,
};

/** STATED in config/look.json and pipeline/blender/look: the head file does not carry these yet (CONTRACT, section 10). */
export const HEAD_NUMBERS_STATED: HeadNumbers = {
  eyeTurnDegrees: { in: 30, out: 32, up: 22, down: 26 },
  blinkShutAt: { left: 1, right: 1 },
};

const RAD = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => {
  const t = clamp(k, 0, 1);
  return t * t * (3 - 2 * t);
};

// ---- the seed of a man ----
const seeds = new Map<string, number>();
/** One whole number for a man and a night, from the stream `faces.<man>` of the night's seed. */
export const manSeed = (seed: number, man: ManName): number => {
  const key = `${seed}:${man}`;
  let s = seeds.get(key);
  if (s === undefined) {
    s = Math.floor(createRandom(seed).stream(`faces.${man}`).next() * 4294967296) | 0;
    seeds.set(key, s);
  }
  return s;
};

// ---- blinks ----
export const blinkTicks = (c: ShowcaseConfig): number => Math.max(3, Math.round(c.faces.live.blinkSeconds * c.clock.tickHz));

/** How shut the lids are `t` ticks into a blink: closes fast, stays shut, opens slower. */
export const blinkShape = (t: number, ticks: number): number => {
  if (t < 0 || t >= ticks) return 0;
  const close = Math.max(1, Math.round(ticks * LIVE.blinkCloseShare));
  const shut = LIVE.blinkShutTicks;
  if (t < close) return (t + 1) / close;
  if (t < close + shut) return 1;
  const open = ticks - close - shut;
  return Math.max(0, 1 - (t - close - shut + 1) / (open + 1));
};

interface Plan {
  /** The ticks his blinks begin, in order, as far as they have been worked out. */
  starts: number[];
  /** The tick the next blink would begin before it is kept clear of the other men. */
  next: number;
  count: number;
}
const plans = new Map<string, Plan>();
const MAX_PLANS = 64;

const planOf = (seed: number, man: ManName, c: ShowcaseConfig): Plan => {
  const key = `${seed}:${man}:${c.clock.tickHz}:${c.faces.live.blinkSeconds}:${c.faces.live.blinkEverySeconds.join("-")}`;
  let p = plans.get(key);
  if (!p) {
    if (plans.size >= MAX_PLANS) plans.clear();
    const [, high] = c.faces.live.blinkEverySeconds as [number, number];
    p = { starts: [], next: Math.floor(valueAt(manSeed(seed, man), 1, 0) * high * c.clock.tickHz), count: 0 };
    plans.set(key, p);
  }
  return p;
};

/**
 * The ticks at which a man's own blinks begin, up to and past `until`.
 * The gaps are uneven and lie inside faces.live.blinkEverySeconds. A blink that would begin within
 * one blink's length of a blink of a man named before him (Sal, Vince, Donnie) begins just after
 * it instead, so no two men ever blink together. The room for that is taken off both ends of the gap.
 */
export const blinkStarts = (seed: number, man: ManName, until: number, c: ShowcaseConfig): number[] => {
  const p = planOf(seed, man, c);
  const b = blinkTicks(c);
  const room = 2 * (b + 1);
  const [low, high] = c.faces.live.blinkEverySeconds as [number, number];
  const lo = low * c.clock.tickHz + room;
  const hi = Math.max(lo, high * c.clock.tickHz - room);
  const before = MEN.slice(0, MEN.indexOf(man));
  const ms = manSeed(seed, man);
  while (p.next <= until + b) {
    let t = p.next;
    for (let again = true; again; ) {
      again = false;
      for (const other of before) {
        for (const e of blinkStarts(seed, other, t + 2 * room, c)) {
          if (Math.abs(t - e) <= b) {
            t = e + b + 1;
            again = true;
          }
        }
      }
    }
    p.starts.push(t);
    p.count += 1;
    p.next += Math.round(lerp(lo, hi, valueAt(ms, 1, p.count)));
  }
  return p.starts;
};

const nearest = (starts: readonly number[], tick: number): number => {
  // The start nearest to the tick. The list is in order.
  let a = 0;
  let z = starts.length - 1;
  while (a < z) {
    const m = (a + z) >> 1;
    if (starts[m]! < tick) a = m + 1;
    else z = m;
  }
  const after = starts[a] ?? Infinity;
  const beforeIt = a > 0 ? starts[a - 1]! : -Infinity;
  return tick - beforeIt <= after - tick ? beforeIt : after;
};

const angleBetween = (a: Vec3, b: Vec3, from: Vec3): number => {
  const u: Vec3 = [a[0] - from[0], a[1] - from[1], a[2] - from[2]];
  const v: Vec3 = [b[0] - from[0], b[1] - from[1], b[2] - from[2]];
  const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const n = Math.hypot(...u) * Math.hypot(...v);
  return n > 1e-9 ? Math.acos(clamp(d / n, -1, 1)) : 0;
};

/**
 * The tick the blink that comes with a big look begins, or null. "More often after a big look"
 * (kit/14, section 6). It is dropped when it would fall on any man's own blink, and it sits on the man's own places of a
 * grid of ticks: never in step with another man.
 */
export const lookBlinkStart = (world: Readonly<FaceWorld>, man: ManName, c: ShowcaseConfig, seat?: Seat): number | null => {
  const m = world.men[man];
  if (!m || !m.lookPoint || !m.lookFromPoint || !(m.lookSince > 0)) return null;
  const eyes = seat?.eyes;
  // Without his seat the size of the turn is not known: no look-blink.
  if (!eyes) return null;
  if (angleBetween(m.lookPoint, m.lookFromPoint, eyes) < LIVE.bigLookDegrees * RAD) return null;
  const b = blinkTicks(c);
  const rank = MEN.indexOf(man);
  // Each man has his own places on a grid of the night's ticks, one blink's length and a tick apart,
  // so the look-blinks of two men can never fall together, whenever their looks began.
  const cell = MEN.length * (b + 1);
  const first = m.lookSince + Math.round(LIVE.lookBlinkDelaySeconds * c.clock.tickHz);
  const at = Math.ceil((first - rank * (b + 1)) / cell) * cell + rank * (b + 1);
  for (const other of MEN) {
    if (Math.abs(nearest(blinkStarts(world.seed, other, at + b, c), at) - at) <= b) return null;
  }
  return at;
};

/** How shut his lids are at a tick from blinks alone, 0 to 1. */
export const blinkAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, seat?: Seat): number => {
  const b = blinkTicks(c);
  const starts = blinkStarts(world.seed, man, tick, c);
  let v = 0;
  // The blink that began last at or before this tick.
  let a = 0;
  let z = starts.length;
  while (a < z) {
    const mid = (a + z) >> 1;
    if (starts[mid]! <= tick) a = mid + 1;
    else z = mid;
  }
  if (a > 0) v = blinkShape(tick - starts[a - 1]!, b);
  const extra = lookBlinkStart(world, man, c, seat);
  if (extra !== null) v = Math.max(v, blinkShape(tick - extra, b));
  return v;
};

// ---- darts ----
interface Darts {
  at: number[];
}
const dartPlans = new Map<string, Darts>();
const dartOf = (seed: number, man: ManName, tick: number, c: ShowcaseConfig): { index: number; since: number } => {
  const key = `${seed}:${man}:${c.clock.tickHz}:${c.faces.live.eyeDartEverySeconds.join("-")}`;
  let p = dartPlans.get(key);
  if (!p) {
    if (dartPlans.size >= MAX_PLANS) dartPlans.clear();
    p = { at: [0] };
    dartPlans.set(key, p);
  }
  const [low, high] = c.faces.live.eyeDartEverySeconds as [number, number];
  const ms = manSeed(seed, man);
  while (p.at[p.at.length - 1]! <= tick) {
    const k = p.at.length;
    p.at.push(p.at[k - 1]! + Math.max(1, Math.round(lerp(low, high, valueAt(ms, 2, k)) * c.clock.tickHz)));
  }
  let a = 0;
  let z = p.at.length - 1;
  while (a < z) {
    const mid = (a + z + 1) >> 1;
    if (p.at[mid]! <= tick) a = mid;
    else z = mid - 1;
  }
  return { index: a, since: p.at[a]! };
};

/** The small offset of the eyes at a tick: a dart every faces.live.eyeDartEverySeconds; every second one comes back. */
export const dartAt = (seed: number, man: ManName, tick: number, c: ShowcaseConfig): Turn => {
  const { index } = dartOf(seed, man, tick, c);
  if (index % 2 === 0) return { yaw: 0, pitch: 0 };
  const ms = manSeed(seed, man);
  return {
    yaw: (valueAt(ms, 3, index) * 2 - 1) * LIVE.dartDegrees.yaw * RAD,
    pitch: (valueAt(ms, 4, index) * 2 - 1) * LIVE.dartDegrees.pitch * RAD,
  };
};

// ---- where he looks ----
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

/** The turn from the trunk's own facing to a point of the room: yaw to his left, pitch down. */
export const turnTo = (seat: Seat, point: Vec3): Turn & { x: number; z: number } => {
  const f = unit(seat.forward);
  const upRaw = seat.up;
  const k = dot(upRaw, f);
  const u = unit([upRaw[0] - f[0] * k, upRaw[1] - f[1] * k, upRaw[2] - f[2] * k]);
  const l = cross(u, f);
  const v = sub(point, seat.eyes);
  const x = dot(v, l);
  const y = dot(v, u);
  const z = dot(v, f);
  return { yaw: Math.atan2(x, z), pitch: Math.atan2(-y, Math.hypot(x, z)), x, z };
};

const headShareOf = (g: number, comfort: number, max: number): number => {
  const mag = Math.abs(g);
  return Math.sign(g) * Math.min(max, Math.max(LIVE.headShare * mag, mag - comfort));
};

export interface LookOut {
  eyes: { left: Turn; right: Turn };
  head: { yaw: number; pitch: number };
  shoulders: { yaw: number };
  point: Vec3;
  held: boolean;
  away: boolean;
}

/** The eyes, the head and the shoulders of a look at a tick. The eyes lead, the head follows, the shoulders last. */
export const lookAtTick = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, seat: Seat | undefined, numbers: HeadNumbers): LookOut => {
  const m = world.men[man];
  const hz = c.clock.tickHz;
  const none: LookOut = { eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } }, head: { yaw: 0, pitch: 0 }, shoulders: { yaw: 0 }, point: [0, 0, 0], held: true, away: false };
  const still = (m?.tells ?? []).some((t) => LIVE.stillTells.includes(t));
  const dart = still ? { yaw: 0, pitch: 0 } : dartAt(world.seed, man, tick, c);
  const lim = numbers.eyeTurnDegrees;
  const eyeOf = (yaw: number, pitch: number, left: boolean): Turn => {
    // Yaw to his left is "out" for the left eye and "in" for the right.
    const outward = left ? yaw > 0 : yaw < 0;
    const top = (outward ? lim.out : lim.in) * RAD * LIVE.eyeUse;
    return { yaw: clamp(yaw, -top, top), pitch: clamp(pitch, -lim.up * RAD * LIVE.eyeUse, lim.down * RAD * LIVE.eyeUse) };
  };
  if (!m || !seat || !m.lookPoint) {
    return { ...none, eyes: { left: eyeOf(dart.yaw, dart.pitch, true), right: eyeOf(dart.yaw, dart.pitch, false) } };
  }
  const since = tick - (m.lookSince ?? 0);
  const g1 = turnTo(seat, m.lookPoint);
  const g0 = m.lookFromPoint ? turnTo(seat, m.lookFromPoint) : g1;
  const ke = ease(since / Math.max(1, LIVE.eyeSeconds * hz));
  const kh = ease((since - LIVE.headDelaySeconds * hz) / Math.max(1, LIVE.headSeconds * hz));
  const ks = ease((since - LIVE.shoulderDelaySeconds * hz) / Math.max(1, LIVE.shoulderSeconds * hz));
  const shouldersOf = (yaw: number) => {
    const over = Math.abs(yaw) - LIVE.shoulderFromDegrees * RAD;
    return over > 0 ? Math.sign(yaw) * Math.min(LIVE.shoulderMaxDegrees * RAD, over * LIVE.shoulderShare) : 0;
  };
  const headOf = (g: Turn) => {
    const s = shouldersOf(g.yaw);
    return {
      yaw: headShareOf(g.yaw - s, LIVE.eyeComfortDegrees.yaw * RAD, LIVE.headMaxDegrees.yaw * RAD),
      pitch: g.pitch >= 0 ? headShareOf(g.pitch, LIVE.eyeComfortDegrees.down * RAD, LIVE.headMaxDegrees.down * RAD) : headShareOf(g.pitch, LIVE.eyeComfortDegrees.up * RAD, LIVE.headMaxDegrees.up * RAD),
    };
  };
  const h0 = headOf(g0);
  const h1 = headOf(g1);
  const shoulders = { yaw: lerp(shouldersOf(g0.yaw), shouldersOf(g1.yaw), ks) };
  const head = { yaw: lerp(h0.yaw, h1.yaw, kh), pitch: lerp(h0.pitch, h1.pitch, kh) };
  let gy = lerp(g0.yaw, g1.yaw, ke);
  let gp = lerp(g0.pitch, g1.pitch, ke);
  // He looks away again: nobody stares at the player all night.
  let away = false;
  if (m.lookAt === "You" && since > 0) {
    const ms = manSeed(world.seed, man);
    const hold = lerp(LIVE.glanceHoldSeconds[0], LIVE.glanceHoldSeconds[1], valueAt(ms, 5, m.lookSince)) * hz;
    const off = lerp(LIVE.glanceAwaySeconds[0], LIVE.glanceAwaySeconds[1], valueAt(ms, 6, m.lookSince)) * hz;
    const round = Math.floor(since / (hold + off));
    if (since - round * (hold + off) >= hold) {
      away = true;
      gy += (valueAt(ms, 7, m.lookSince, round) < 0.5 ? -1 : 1) * LIVE.glanceDegrees.yaw * RAD;
      gp += LIVE.glanceDegrees.pitch * RAD;
    }
  }
  const ey = gy - head.yaw - shoulders.yaw + dart.yaw;
  const ep = gp - head.pitch + dart.pitch;
  // Each eye aims at the point itself, so the two turn in toward a near thing.
  const half = seat.eyeHalfM ?? 0.04;
  const far = Math.hypot(g1.x, g1.z);
  const toe = far > 1e-6 ? Math.atan2(half, far) : 0;
  return {
    eyes: { left: eyeOf(ey - toe, ep, true), right: eyeOf(ey + toe, ep, false) },
    head,
    shoulders,
    point: [m.lookPoint[0], m.lookPoint[1], m.lookPoint[2]],
    held: ke >= 1 && kh >= 1,
    away,
  };
};

/** The eyeLook shapes that go with a turn of each eye: the lids follow the eye through them. */
export const eyeShapes = (eyes: { left: Turn; right: Turn }, numbers: HeadNumbers, out: Record<string, number>): void => {
  const lim = numbers.eyeTurnDegrees;
  for (const [side, turn, left] of [["Left", eyes.left, true], ["Right", eyes.right, false]] as const) {
    const outward = left ? turn.yaw : -turn.yaw;
    const deg = outward / RAD;
    out[`eyeLookOut${side}`] = deg > 0 ? deg / lim.out : 0;
    out[`eyeLookIn${side}`] = deg < 0 ? -deg / lim.in : 0;
    const p = turn.pitch / RAD;
    out[`eyeLookDown${side}`] = p > 0 ? p / lim.down : 0;
    out[`eyeLookUp${side}`] = p < 0 ? -p / lim.up : 0;
  }
};

// ---- listening ----
/** What a man who is not talking does to the line of the one who is: a small face, and a small shake of the head. */
export const listenAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): { mix: Record<string, number>; amount: number; headYaw: number } => {
  const nothing = { mix: {}, amount: 0, headYaw: 0 };
  const line = world.talk.speaking.find((l) => l.speaker !== man && l.cutTick === null && l.startTick <= tick && l.endTick > tick);
  if (!line || world.men[man]?.lineId) return nothing;
  const hz = c.clock.tickHz;
  const ms = manSeed(world.seed, man);
  const which = Math.floor(valueAt(ms, 8, line.startTick) * (LIVE.listenMixes.length + 1));
  const begin = line.startTick + lerp(LIVE.listenDelaySeconds[0], LIVE.listenDelaySeconds[1], valueAt(ms, 9, line.startTick)) * hz;
  const t = tick - begin;
  const rise = LIVE.listenRiseSeconds * hz;
  const hold = LIVE.listenHoldSeconds * hz;
  const fall = LIVE.listenFallSeconds * hz;
  if (t < 0 || t > rise + hold + fall) return nothing;
  const amount = t < rise ? ease(t / rise) : t < rise + hold ? 1 : 1 - ease((t - rise - hold) / fall);
  if (which >= LIVE.listenMixes.length) {
    // A slow shake of the head: two swings.
    return { mix: {}, amount, headYaw: Math.sin((t / (rise + hold + fall)) * Math.PI * 4) * amount * LIVE.listenShakeDegrees * RAD };
  }
  return { mix: LIVE.listenMixes[which]!, amount, headYaw: 0 };
};

// ---- accents ----
/** How far into an accent a frame is: up quickly, down, and a small settle the other way. */
export const accentAt = (a: Accent, frame: number): number => {
  const t = frame - a.frame;
  if (t <= -a.rise || t >= a.fall * 1.5) return 0;
  if (t <= 0) return ease(1 + t / Math.max(1, a.rise));
  if (t <= a.fall) return 1 - ease(t / Math.max(1, a.fall)) * (1 + LIVE.accentSettle);
  return -LIVE.accentSettle * (1 - ease((t - a.fall) / Math.max(1, a.fall * 0.5)));
};

// ---- breathing ----
/** chest: -1 out to 1 in, at faces.live.breathsPerMinute, each man on his own beat. depth: deeper after a laugh. */
export const breathAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, laughLine: Performance | null | undefined): { chest: number; depth: number; beat: number } => {
  const hz = c.clock.tickHz;
  const perMinute = (c.faces.live.breathsPerMinute as Record<string, number>)[man] ?? 14;
  const start = valueAt(manSeed(world.seed, man), 10, 0);
  const chest = Math.sin(2 * Math.PI * ((tick / hz) * (perMinute / 60) + start));
  let depth = 1;
  let beat = 0;
  const m = world.men[man];
  if (laughLine && m) {
    const frame = ((tick - m.lineSince) * laughLine.hz) / hz;
    for (const a of laughLine.accents) {
      if (a.kind !== "beat") continue;
      const after = (frame - a.frame) / laughLine.hz;
      if (after >= 0 && after < LIVE.laughBreathSeconds) depth = Math.max(depth, 1 + LIVE.laughBreath * a.amount * (1 - after / LIVE.laughBreathSeconds));
      beat = Math.max(beat, a.amount * Math.max(0, accentAt(a, frame)));
    }
  }
  return { chest, depth, beat };
};

// ---- the tell, the temper and the body ----
const add = (out: Record<string, number>, mix: Readonly<Record<string, number>>, amount: number) => {
  if (amount === 0) return;
  for (const name in mix) out[name] = (out[name] ?? 0) + mix[name]! * amount;
};

/** What the tell, the temper, the listening and the scene's body numbers add to the face. */
export const addsAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, body: BodyFace | undefined): { adds: Record<string, number>; headYaw: number } => {
  const adds: Record<string, number> = {};
  const m = world.men[man];
  if (m) {
    const steps = Math.max(1, c.shop.tempers.steps);
    add(adds, LIVE.temperMix, clamp((m.temper ?? 0) / steps, 0, 1));
    for (const tell of m.tells ?? []) add(adds, LIVE.tellMixes[tell] ?? {}, 1);
  }
  const listen = listenAt(world, man, tick, c);
  add(adds, listen.mix, listen.amount);
  if (body) {
    add(adds, LIVE.puffMix, clamp(body.puff ?? 0, 0, 1));
    add(adds, LIVE.smileMix, clamp(body.smile ?? 0, 0, 1));
    const brow = clamp(body.brow ?? 0, -1, 1);
    add(adds, brow >= 0 ? LIVE.browUpMix : LIVE.browDownMix, Math.abs(brow));
  }
  return { adds, headYaw: listen.headYaw };
};
