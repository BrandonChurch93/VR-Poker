// THE LIVE LAYER (kit/14-FACES.md, section 6). What runs every tick for every man on top of a line
// or an action: blinks, eye darts, where he looks, listening, breathing, his tell and his temper.
// All of it is a function of the night's seed, the man, the tick and the world. Nothing is random
// at run time, and nothing is kept between ticks: the memos below hold only what the seed gives again.
import { clockNumbers } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import { staringBack } from "../core/stare";
import { createRandom, valueAt } from "../core/random";
import type { Vec3 } from "../core/world";
import type { ManName } from "../game/events";
import { MEN } from "./names";
import { BREATH_EXHALE_ROW_IDS, LAUGH_TAIL_EASE_SECONDS, laughSoundAt, wordlessLaughAt, wordlessStartOf, type LaughSound, type WordlessStart } from "./laugh-sound";
import type { Accent, AppliedLook, BodyFace, FaceWorld, HeadNumbers, Performance, Seat, Turn } from "./types";

/** A mix of shapes: a value for each shape name it moves. */
type Mix = Record<string, number>;

/**
 * THE NUMBERS OF THE LIVE LAYER: `faces.live` of config/showcase.json, and nowhere else.
 * Until Dec 2, 2026 the last 37 of them stood in this file as `LIVE`; they went to the config under
 * the same names, value for value (kit/REQUESTS.md, row 4; Decision B76). Each one's unit and reason
 * is in `faces.live.notes` of the config. All are STATED starting numbers: none measured against a
 * picture, none judged by a reviewer.
 */
export interface LiveNumbers {
  blinkEverySeconds: [number, number];
  blinkSeconds: number;
  eyeDartEverySeconds: [number, number];
  breathsPerMinute: Record<string, number>;
  blinkCloseShare: number;
  blinkShutTicks: number;
  bigLookDegrees: number;
  lookBlinkDelaySeconds: number;
  eyeSeconds: number;
  headDelaySeconds: number;
  headSeconds: number;
  shoulderDelaySeconds: number;
  shoulderSeconds: number;
  headShare: number;
  eyeComfortDegrees: { yaw: number; up: number; down: number };
  headMaxDegrees: { yaw: number; up: number; down: number };
  shoulderFromDegrees: number;
  shoulderShare: number;
  shoulderMaxDegrees: number;
  eyeUse: number;
  dartDegrees: { yaw: number; pitch: number };
  glanceHoldSeconds: [number, number];
  glanceAwaySeconds: [number, number];
  glanceDegrees: { yaw: number; pitch: number };
  listenDelaySeconds: [number, number];
  listenRiseSeconds: number;
  listenHoldSeconds: number;
  listenFallSeconds: number;
  listenShakeDegrees: number;
  laughBreath: number;
  laughBreathSeconds: number;
  lineEaseSeconds: number;
  /** 0 to 1: how much of the head's turn the bone `neck` takes (Decision B96). Read by `bodyOf` (body.ts), not by `faceAt`: it changes no face. */
  neckShare: number;
  accentSettle: number;
  listenMixes: Mix[];
  temperMix: Mix;
  tellMixes: Record<string, Mix>;
  stillTells: string[];
  puffMix: Mix;
  smileMix: Mix;
  browUpMix: Mix;
  browDownMix: Mix;
  laughEaseSeconds?: number;
  laughHoldMix?: Mix;
  laughPulseMix?: Mix;
  laughByMan?: Partial<Record<ManName, { hold: number; pulse: number }>>;
}

/**
 * The 37 names that came from `LIVE`, then `neckShare` (Decision B96, on main since join 27).
 * The engine's start-up check holds them too (src/core/required-keys.json).
 */
export const LIVE_KEYS = [
  "blinkCloseShare", "blinkShutTicks", "bigLookDegrees", "lookBlinkDelaySeconds", "eyeSeconds", "headDelaySeconds", "headSeconds",
  "shoulderDelaySeconds", "shoulderSeconds", "headShare", "eyeComfortDegrees", "headMaxDegrees", "shoulderFromDegrees", "shoulderShare",
  "shoulderMaxDegrees", "eyeUse", "dartDegrees", "glanceHoldSeconds", "glanceAwaySeconds", "glanceDegrees", "listenDelaySeconds",
  "listenRiseSeconds", "listenHoldSeconds", "listenFallSeconds", "listenShakeDegrees", "laughBreath", "laughBreathSeconds",
  "lineEaseSeconds", "accentSettle", "listenMixes", "temperMix", "tellMixes", "stillTells", "puffMix", "smileMix", "browUpMix", "browDownMix",
  "neckShare",
] as const;

const checked = new WeakMap<object, LiveNumbers>();
/**
 * The live layer's numbers of a config. A config that lacks one of them is refused at the first face,
 * with the key's name: a number is never made up here.
 */
export const liveOf = (c: ShowcaseConfig): LiveNumbers => {
  const live = c.faces.live as unknown as LiveNumbers;
  let ok = checked.get(live);
  if (!ok) {
    for (const name of LIVE_KEYS) {
      if ((live as unknown as Record<string, unknown>)[name] === undefined) throw new Error(`config/showcase.json lacks faces.live.${name}: the live layer reads its numbers from the config and holds none itself`);
    }
    ok = live;
    checked.set(live, ok);
  }
  return ok;
};

/** STATED in config/look.json and pipeline/blender/look: the head file does not carry these yet (CONTRACT, section 10). */
export const HEAD_NUMBERS_STATED: HeadNumbers = {
  eyeTurnDegrees: { in: 30, out: 32, up: 22, down: 26 },
  blinkShutAt: { left: 1, right: 1 },
};

/**
 * B2869 (1) / B3309: Per-man lateral eye-turn bounds (degrees before L.eyeUse = 0.9), measured from
 * each man's own lid openings on rough and film so both painted discs' middles stay within [20%, 80%]
 * of the horizontal lid opening at their widest glances. Sal keeps HEAD_NUMBERS_STATED (30/32) so
 * rough whole-blink occlusion holds at 0 px (B2123 (2) / B3309). Vertical bounds (up/down) untouched.
 */
export const EYE_LATERAL_TURN_BY_MAN: Record<ManName, { in: number; out: number }> = {
  Sal: { in: 30, out: 32 },
  Vince: { in: 21, out: 25 },
  Donnie: { in: 20, out: 22 },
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
export const blinkShape = (t: number, ticks: number, c: ShowcaseConfig): number => {
  if (t < 0 || t >= ticks) return 0;
  const L = liveOf(c);
  const close = Math.max(1, Math.round(ticks * L.blinkCloseShare));
  const shut = L.blinkShutTicks;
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
  const L = liveOf(c);
  if (angleBetween(m.lookPoint, m.lookFromPoint, eyes) < L.bigLookDegrees * RAD) return null;
  const b = blinkTicks(c);
  const rank = MEN.indexOf(man);
  // Each man has his own places on a grid of the night's ticks, one blink's length and a tick apart,
  // so the look-blinks of two men can never fall together, whenever their looks began.
  const cell = MEN.length * (b + 1);
  const first = m.lookSince + Math.round(L.lookBlinkDelaySeconds * c.clock.tickHz);
  const at = Math.ceil((first - rank * (b + 1)) / cell) * cell + rank * (b + 1);
  for (const other of MEN) {
    if (Math.abs(nearest(blinkStarts(world.seed, other, at + b, c), at) - at) <= b) return null;
  }
  return at;
};

// ---- the lids of a row the script names (the lead's B8084, Dec 15, 2026) ----
// script/lines.json, `detail`: C11.08 "2nd time; he stares back and never blinks"; C11.05 "he blinks first".
// "open": no blink of his shows from the row's first tick to its last. "blink": one blink, slow, begins on the
// row's first tick, and no other of his shows in the row. Read from his row in the world alone (`lineId`,
// `lineSince`, `lineUntil`): nothing is kept, no random number is drawn. What comes before a row or holds after
// it is not known here: the men's line acts say it with `lids` and `browOne` of the body's numbers (BodyFace).
export const ROW_LIDS: Readonly<Record<string, { man: ManName; lids: "open" | "blink" }>> = {
  "C11.08": { man: "Vince", lids: "open" },
  "C11.05": { man: "Sal", lids: "blink" },
};
/** The blink a row names lasts this many times his own (0.15 s): 18 ticks at 60, the lids shut on 6 of them. */
export const ROW_BLINK_SLOW = 2;

/** How shut the lids are by the row he says, or null where his row names no lids (then his own blinks stand). */
export const rowBlinkAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): number | null => {
  const m = world.men[man] as { lineId?: string | null; lineSince?: number; lineUntil?: number } | undefined;
  const id = m?.lineId;
  if (!id) return null;
  const row = ROW_LIDS[id];
  if (!row || row.man !== man) return null;
  const since = m!.lineSince;
  if (typeof since !== "number" || !Number.isFinite(since) || tick < since) return null;
  if (typeof m!.lineUntil === "number" && Number.isFinite(m!.lineUntil) && tick >= m!.lineUntil) return null;
  if (row.lids === "open") return 0;
  return blinkShape(Math.floor((tick - since) / ROW_BLINK_SLOW), blinkTicks(c), c);
};

/** One eyebrow alone: the keys of the brow-up mix on his left (the side C11.06's own file lifts). */
export const oneBrowMixOf = (browUpMix: Readonly<Record<string, number>>): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const k in browUpMix) if (k.endsWith("Left")) out[k] = browUpMix[k]!;
  return out;
};

/** How shut his lids are at a tick from blinks alone, 0 to 1. No blink starts inside a laugh's first 0.4 s (B551). */
export const blinkAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, seat?: Seat, laughSince?: number | null): number => {
  const named = rowBlinkAt(world, man, tick, c);
  if (named !== null) return named;
  const b = blinkTicks(c);
  const starts = blinkStarts(world.seed, man, tick, c);
  const m = world.men[man] as { action?: string; actionSince?: number } | undefined;
  const lStart = laughSince ?? (m?.action === "laugh" && typeof m.actionSince === "number" ? m.actionSince : null);
  const laughNoBlinkUntil = lStart !== null ? lStart + Math.round(0.4 * c.clock.tickHz) : -Infinity;
  const blocked = (start: number): boolean => lStart !== null && start >= lStart && start < laughNoBlinkUntil;
  let v = 0;
  // The blink that began last at or before this tick.
  let a = 0;
  let z = starts.length;
  while (a < z) {
    const mid = (a + z) >> 1;
    if (starts[mid]! <= tick) a = mid + 1;
    else z = mid;
  }
  if (a > 0) {
    const s = starts[a - 1]!;
    if (!blocked(s)) v = blinkShape(tick - s, b, c);
  }
  const extra = lookBlinkStart(world, man, c, seat);
  if (extra !== null && !blocked(extra)) v = Math.max(v, blinkShape(tick - extra, b, c));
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
  const L = liveOf(c);
  return {
    yaw: (valueAt(ms, 3, index) * 2 - 1) * L.dartDegrees.yaw * RAD,
    pitch: (valueAt(ms, 4, index) * 2 - 1) * L.dartDegrees.pitch * RAD,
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

/** B1744 (7) u1 FIRM: the head takes half of the upward angle to the seat. */
export const UPWARD_HEAD_SHARE = 0.5;

/** B1771 (3) / B1811 (4): Cap the head's whole downward pitch (body pose + our look) to <= 30.0 deg below level. */
export const MAX_DOWN_HEAD_PITCH_DEG = 30.0;

/**
 * B1868 (1), (3), (5), (6): Fixed player seat eye point [0, 1.32, 0.90] (does not follow headset pose;
 * no new input into faces.live) and seat-relative horizontal head-turn cap.
 * 60 deg still left Donnie's far iris at 0 px on rough in F1.33 voiced frame 97 (both 70 deg 1x and
 * 26.286 deg 3x); per B1868 (6) we move to 55 deg, which keeps both irises visible (>= 2 px at 70 deg 1x,
 * >= 16 px at 26.286 deg 3x) in every non-blink voiced frame of C6.21 and F1.33.
 */
export const SEAT_EYE_POINT: Vec3 = [0, 1.32, 0.9];
export const MAX_SEAT_HEAD_YAW_DEG = 55.0;

const SEAT_CAP_EASE_START_DEG = 48.0;
const SEAT_CAP_EASE_END_DEG = 68.0;

/**
 * Allowed [lo, hi] horizontal total yaw (head.yaw + shoulders.yaw, rad, in the trunk's frame)
 * so the head's forward axis stays within MAX_SEAT_HEAD_YAW_DEG of SEAT_EYE_POINT.
 * Smoothly eases weight from 1 (|seatYaw| <= 48 deg, all rest trunks) to 0 (|seatYaw| >= 68 deg)
 * so body actions that turn the trunk past 55 deg (e.g. Vince's sip) never cause a one-tick yaw jump.
 */
export const seatHeadYawBounds = (seat: Seat): { lo: number; hi: number; weight: number } | null => {
  const seatYaw = turnTo(seat, SEAT_EYE_POINT).yaw;
  const absDeg = Math.abs(seatYaw) / RAD;
  if (absDeg >= SEAT_CAP_EASE_END_DEG) return null;
  const capRad = MAX_SEAT_HEAD_YAW_DEG * RAD;
  let weight = 1;
  if (absDeg > SEAT_CAP_EASE_START_DEG) {
    const t = (absDeg - SEAT_CAP_EASE_START_DEG) / (SEAT_CAP_EASE_END_DEG - SEAT_CAP_EASE_START_DEG);
    weight = 1 - t * t * (3 - 2 * t);
  }
  return { lo: seatYaw - capRad, hi: seatYaw + capRad, weight };
};

/**
 * B1815 (3): Per-man downward head-pitch cap (whole pitch = body + head, deg) while a laugh's jaw is open.
 * Sal's scene's builder MEASURED -2.0 deg (2.0 deg above level) at jawOpen=0.55 for <= 12.0 mm collar/tie
 * yield on both rough and film. Eased smoothly by jawOpen / jawRef (0.45 = Sal's laugh peak) so rest and
 * jawOpen=0 keep MAX_DOWN_HEAD_PITCH_DEG (30.0 deg) while peak laugh jaw lifts the head to -2.0 deg.
 */
export const LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN: Partial<
  Record<ManName, { capDeg: number; jawRef: number }>
> = {
  // B3163 (3): Sal laugh peak jawOpen lowered 0.45 -> 0.24 (m125 J24).
  Sal: { capDeg: -2.0, jawRef: 0.24 },
};
/** B1959 (3): Ease Sal's laugh head-pitch cap over 16 ticks (4 drawn steps, 0.267 s) so no drawn step exceeds 0.30 rad. */
export const LAUGH_PITCH_CAP_EASE_TICKS = 16;

export const downHeadPitchCapDeg = (
  man: ManName,
  jawOpen: number,
  laughActive: boolean,
  laughEase?: number,
): number => {
  if (!laughActive) return MAX_DOWN_HEAD_PITCH_DEG;
  const rule = LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN[man];
  if (!rule) return MAX_DOWN_HEAD_PITCH_DEG;
  const t = laughEase !== undefined ? clamp(laughEase, 0, 1) : jawOpen > 0 ? clamp(jawOpen / rule.jawRef, 0, 1) : 0;
  if (t <= 0) return MAX_DOWN_HEAD_PITCH_DEG;
  return MAX_DOWN_HEAD_PITCH_DEG + (rule.capDeg - MAX_DOWN_HEAD_PITCH_DEG) * t;
};

const headShareOf = (g: number, comfort: number, max: number, share: number): number => {
  const mag = Math.abs(g);
  return Math.sign(g) * Math.min(max, Math.max(share * mag, mag - comfort));
};

/**
 * B3271 (2)(a): m134 (0.80 headShare, 10 deg eyeComfortDegrees.yaw) was Donnie's sheet looking at You;
 * Sal and Vince keep config faces.live.headShare (0.60) and eyeComfortDegrees.yaw (22) for non-You looks.
 */
export const HEAD_SHARE_BY_MAN: Partial<Record<ManName, { headShare: number; eyeComfortYawDeg: number }>> = {
  Donnie: { headShare: 0.8, eyeComfortYawDeg: 10 },
};

/**
 * B3234 (3) & B3278 (1): When a seated man holds his look directly on the player ("You"),
 * turning the head the full remaining yaw (headShare = 1.0, eyeComfortYaw = 0 deg) eliminates
 * the 8-15 deg sidelong eye turn that shifts both discs asymmetrically inside their openings
 * (Donnie picture-right drift, Vince far-eye inward drift). Non-You looks (e.g. Cards, Table)
 * are untouched.
 */
export const YOU_LOOK_HEAD_SHARE = 0.96;
export const YOU_LOOK_EYE_COMFORT_YAW_DEG = 2;

export interface LookOut {
  eyes: { left: Turn; right: Turn };
  /** Each eyeball's own angle the aim takes off (radians); only when a look is laid and the head carries them. */
  eyesOwn?: { left: Turn; right: Turn };
  head: { yaw: number; pitch: number };
  shoulders: { yaw: number };
  point: Vec3;
  held: boolean;
  away: boolean;
}

/** The three points a look's parts aim at, in the room. */
export interface LookAims {
  eyes: Vec3;
  head: Vec3;
  shoulders: Vec3;
}

/**
 * A man's slice with the two from-points the engine writes beside `lookFromPoint` (CONTRACT.md, section 7):
 * where his eyes and his shoulders aimed when the look began. `lookFromPoint` is then where his head aimed.
 * Left out or null: the slice is of the old kind, and the three parts all start from `lookFromPoint`.
 */
type LookSlice = { lookPoint?: Vec3; lookFromPoint?: Vec3; lookSince?: number; lookVariant?: number; lookFromEyes?: Vec3 | null; lookFromShoulders?: Vec3 | null };

const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/**
 * B2177 (1): Turns up to this many degrees keep `faces.live.headSeconds` (0.5 s); wider turns lengthen the
 * head's ease proportionally so no 4-tick drawn step stands over the 0.24 rad pin.
 */
const HEAD_TURN_EASE_REF_DEG = 49.5;

/** Nominal seated eye position for a man from config.seat (same geometry as plainSeatedHead). */
const nominalSeatEyes = (man: ManName, c: ShowcaseConfig): Vec3 => {
  const r = c.seat.tableDiameterM / 2 + 0.259;
  const h = c.seat.vinceStandingM * (c.seat.heightsRelativeToVince[man] ?? 1);
  const y = c.seat.seatHeightM + 0.495 * h;
  if (man === "Sal") return [0, y, -r];
  if (man === "Vince") return [-r, y, 0];
  return [r, y, 0];
};

/**
 * B2177 (1): Head ease duration for a look from `from` to `to`. Never shorter than `L.headSeconds`;
 * lengthens linearly with the look's angular turn above HEAD_TURN_EASE_REF_DEG.
 */
const headSecondsForLook = (man: ManName, from: Vec3, to: Vec3, c: ShowcaseConfig): number => {
  const L = liveOf(c);
  const eyes = nominalSeatEyes(man, c);
  const ax = from[0] - eyes[0], ay = from[1] - eyes[1], az = from[2] - eyes[2];
  const bx = to[0] - eyes[0], by = to[1] - eyes[1], bz = to[2] - eyes[2];
  const la = Math.hypot(ax, ay, az);
  const lb = Math.hypot(bx, by, bz);
  if (la < 1e-6 || lb < 1e-6) return L.headSeconds;
  const turnRad = Math.acos(clamp((ax * bx + ay * by + az * bz) / (la * lb), -1, 1));
  return L.headSeconds * Math.max(1, turnRad / (HEAD_TURN_EASE_REF_DEG * RAD));
};

/** The puppet chooses once per new target. A normal eye lead, a coordinated turn, or a
 * lingering glance before the head catches up. No part travels faster than its own ease.
 * The drawn face and the from-points at a cut use exactly the same three clocks. */
const lookShares = (since: number, c: ShowcaseConfig, headSeconds: number, variant = 0): { eyes: number; head: number; shoulders: number } => {
  const hz = c.clock.tickHz;
  const L = liveOf(c);
  const together = variant === 1;
  const delay = together ? 0 : variant === 2 ? 2 * L.headDelaySeconds : L.headDelaySeconds;
  const shoulders = together ? 0 : variant === 2 ? L.shoulderDelaySeconds + L.headDelaySeconds : L.shoulderDelaySeconds;
  return {
    eyes: ease(since / Math.max(1, (together ? Math.max(L.eyeSeconds, headSeconds) : L.eyeSeconds) * hz)),
    head: ease((since - delay * hz) / Math.max(1, headSeconds * hz)),
    shoulders: ease((since - shoulders * hz) / Math.max(1, L.shoulderSeconds * hz)),
  };
};

/**
 * WHERE THE THREE PARTS OF HIS LOOK AIM AT A TICK: each on the straight line from its own from-point to
 * `lookPoint`, as far along as its own seconds of the config have brought it. A plain function of his
 * slice and the tick: no seat, no memory.
 *
 * The engine calls it when a new look begins, BEFORE it writes the new look, and writes the answer as the
 * new look's three from-points (`lookFromEyes`, `lookFromPoint` for the head, `lookFromShoulders`). Then
 * every part starts the new look from where it is, and no look can turn a part further in one tick than
 * its seconds allow, however soon it follows the look before. A face keeps no memory of its own (a frame
 * drawn alone equals the frame in a run), so the slice is the only place this can be kept.
 */
export const lookFromNow = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): LookAims => {
  const m = world.men[man] as LookSlice | undefined;
  const to: Vec3 = m?.lookPoint ?? [0, 0, 0];
  const head: Vec3 = m?.lookFromPoint ?? to;
  const k = lookShares(tick - (m?.lookSince ?? 0), c, headSecondsForLook(man, head, to, c), m?.lookVariant);
  return { eyes: lerp3(m?.lookFromEyes ?? head, to, k.eyes), head: lerp3(head, to, k.head), shoulders: lerp3(m?.lookFromShoulders ?? head, to, k.shoulders) };
};

/** The eyes, the head and the shoulders of a look at a tick. The eyes lead, the head follows, the shoulders last. */
/**
 * B2369 (2) / B1868: Apply a seat head-yaw bound to (headYaw, shYaw) by laying the difference
 * `delta = targetTotal - totalYaw` onto the two parts in shares that add to 1, never by a quotient
 * `targetTotal / totalYaw`. Neither part ever moves further from its unbounded value than `|delta|`.
 */
export const applySeatYawBound = (
  headYaw: number,
  shYaw: number,
  seatBounds: { lo: number; hi: number; weight: number },
  headYawLim: number,
  shYawLim: number,
): { headYaw: number; shYaw: number; delta: number } => {
  const totalYaw = headYaw + shYaw;
  if (totalYaw >= seatBounds.lo && totalYaw <= seatBounds.hi) {
    return { headYaw, shYaw, delta: 0 };
  }
  const clamped = clamp(totalYaw, seatBounds.lo, seatBounds.hi);
  const targetTotal = totalYaw + (clamped - totalYaw) * seatBounds.weight;
  const delta = targetTotal - totalYaw;
  if (headYaw * shYaw > 0 && totalYaw * delta < 0) {
    // Same sign, bound pulls total toward/past 0: lay `delta` in non-negative shares summing to 1.
    const magSum = Math.abs(headYaw) + Math.abs(shYaw);
    const wHead = magSum > 0 ? Math.abs(headYaw) / magSum : 1;
    const newHead = clamp(headYaw + delta * wHead, -headYawLim, headYawLim);
    const rem = delta - (newHead - headYaw);
    const newSh = clamp(shYaw + rem, -shYawLim, shYawLim);
    return { headYaw: newHead, shYaw: newSh, delta };
  }
  if (headYaw * shYaw < 0 && shYaw * delta < 0) {
    // B2120 (2): Opposite signs where shoulders carry the total past the bound — take the cut from
    // shoulders first (only shrinking toward 0, never amplifying), then any remainder from head.
    const shCut = Math.sign(delta) * Math.min(Math.abs(delta), Math.abs(shYaw));
    const newSh = clamp(shYaw + shCut, -shYawLim, shYawLim);
    const rem = delta - (newSh - shYaw);
    const newHead = clamp(headYaw + rem, -headYawLim, headYawLim);
    return { headYaw: newHead, shYaw: newSh, delta };
  }
  // Opposite signs where head carries the total past the bound (or total already on bound's side of 0):
  // take the cut from head first, leaving shoulders untouched unless head hits its limit.
  const newHead = clamp(headYaw + delta, -headYawLim, headYawLim);
  const rem = delta - (newHead - headYaw);
  const newSh = clamp(shYaw + rem, -shYawLim, shYawLim);
  return { headYaw: newHead, shYaw: newSh, delta };
};

export const lookAtTick = (
  world: Readonly<FaceWorld>,
  man: ManName,
  tick: number,
  c: ShowcaseConfig,
  seat: Seat | undefined,
  numbers: HeadNumbers,
  applied?: AppliedLook | null,
): LookOut => {
  const m = world.men[man];
  const hz = c.clock.tickHz;
  const L = liveOf(c);
  const none: LookOut = { eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } }, head: { yaw: 0, pitch: 0 }, shoulders: { yaw: 0 }, point: [0, 0, 0], held: true, away: false };
  const contest = m?.lookAt === "You" && staringBack(man, m, tick, c);
  const still = contest || (m?.tells ?? []).some((t) => L.stillTells.includes(t));
  const dart = still ? { yaw: 0, pitch: 0 } : dartAt(world.seed, man, tick, c);
  const lim = numbers.eyeTurnDegrees;
  const lat = EYE_LATERAL_TURN_BY_MAN[man];
  const limIn = Math.min(lim.in, lat.in);
  const limOut = Math.min(lim.out, lat.out);
  const eyeOf = (yaw: number, pitch: number, left: boolean): Turn => {
    // Yaw to his left is "out" for the left eye and "in" for the right.
    const outward = left ? yaw > 0 : yaw < 0;
    const top = (outward ? limOut : limIn) * RAD * L.eyeUse;
    return { yaw: clamp(yaw, -top, top), pitch: clamp(pitch, -lim.up * RAD * L.eyeUse, lim.down * RAD * L.eyeUse) };
  };
  if (!m || !seat || !m.lookPoint) {
    return { ...none, eyes: { left: eyeOf(dart.yaw, dart.pitch, true), right: eyeOf(dart.yaw, dart.pitch, false) } };
  }
  const since = tick - (m.lookSince ?? 0);
  const g1 = turnTo(seat, m.lookPoint);
  const g0 = m.lookFromPoint ? turnTo(seat, m.lookFromPoint) : g1;
  const { eyes: ke, head: kh, shoulders: ks } = lookShares(since, c, headSecondsForLook(man, m.lookFromPoint ?? m.lookPoint, m.lookPoint, c), m.lookVariant);
  const shouldersOf = (yaw: number) => {
    const over = Math.abs(yaw) - L.shoulderFromDegrees * RAD;
    return over > 0 ? Math.sign(yaw) * Math.min(L.shoulderMaxDegrees * RAD, over * L.shoulderShare) : 0;
  };
  const bodyDownPitch = Math.atan2(-seat.forward[1], Math.hypot(seat.forward[0], seat.forward[2]));
  const maxHeadDown = Math.min(L.headMaxDegrees.down * RAD, Math.max(0, MAX_DOWN_HEAD_PITCH_DEG * RAD - bodyDownPitch));
  const manShare = HEAD_SHARE_BY_MAN[man];
  const baseHeadShare = manShare ? manShare.headShare : L.headShare;
  const baseComfortYaw = (manShare ? manShare.eyeComfortYawDeg : L.eyeComfortDegrees.yaw) * RAD;
  const headPitchShare = baseHeadShare;
  // B3234 (3) & B3278 (1): Smooth spatial blend in [0, 1] around the player's eye point
  // ([0, eyeHeightM, tableR + 0.30]). Continuous in BOTH directions (looking to AND away
  // from "You") so no tick ever has a step discontinuity on a look change.
  // B3577 (1): During a sip, ease the extra You head-yaw share smoothly to 0.5 over the first
  // 16 ticks (1 -> 0.5) and back over the final 16 ticks (0.5 -> 1) so the extra share never
  // stacks onto a sip's fast release steps (keeping every release step < 0.24 rad), while the
  // 0.5 floor guarantees even an early cut sip stays well below the 0.1047 rad/tick look bound
  // and steady-state non-sip You looks stay 100% unchanged.
  const sipYouScale = (() => {
    if (m.action !== "sip") return 1;
    const rampTicks = 16;
    const fromStart = clamp(1 - (tick - m.actionSince) / rampTicks, 0, 1);
    const toEnd = clamp(1 - (m.actionUntil - tick) / rampTicks, 0, 1);
    const s = Math.max(fromStart, toEnd);
    return 0.5 + 0.5 * s * s * (3 - 2 * s);
  })();
  const youBlendAt = (p: Vec3): number => {
    const youZ = c.seat.tableDiameterM * 0.5 + 0.3;
    const d = Math.hypot(p[0], p[1] - c.seat.eyeHeightM, p[2] - youZ);
    const t = clamp((0.85 - d) / 0.5, 0, 1);
    return t * t * (3 - 2 * t) * sipYouScale;
  };
  const headOf = (g: Turn, aimPoint: Vec3) => {
    const yb = youBlendAt(aimPoint);
    const headShare = lerp(baseHeadShare, YOU_LOOK_HEAD_SHARE, yb);
    const eyeComfortYaw = lerp(baseComfortYaw, YOU_LOOK_EYE_COMFORT_YAW_DEG * RAD, yb);
    const s = shouldersOf(g.yaw);
    return {
      yaw: headShareOf(g.yaw - s, eyeComfortYaw, L.headMaxDegrees.yaw * RAD, headShare),
      pitch: g.pitch >= 0 ? headShareOf(g.pitch, L.eyeComfortDegrees.down * RAD, maxHeadDown, headPitchShare) : headShareOf(g.pitch, L.eyeComfortDegrees.up * RAD, L.headMaxDegrees.up * RAD, UPWARD_HEAD_SHARE),
    };
  };
  let shoulders: { yaw: number };
  let head: { yaw: number; pitch: number };
  let gy: number;
  let gp: number;
  const slice = m as LookSlice;
  if (slice.lookFromEyes && slice.lookFromShoulders) {
    // The slice holds a from-point for each part (the engine wrote them from lookFromNow): each part turns
    // to where its own point is now, so a look that begins inside the look before throws nothing.
    const aims = lookFromNow(world, man, tick, c);
    const gE = turnTo(seat, aims.eyes);
    shoulders = { yaw: shouldersOf(turnTo(seat, aims.shoulders).yaw) };
    head = headOf(turnTo(seat, aims.head), aims.head);
    gy = gE.yaw;
    gp = gE.pitch;
  } else {
    // A slice of the old kind, with one from-point: the three parts all start from it.
    const h0 = headOf(g0, m.lookFromPoint ?? m.lookPoint);
    const h1 = headOf(g1, m.lookPoint);
    shoulders = { yaw: lerp(shouldersOf(g0.yaw), shouldersOf(g1.yaw), ks) };
    head = { yaw: lerp(h0.yaw, h1.yaw, kh), pitch: lerp(h0.pitch, h1.pitch, kh) };
    gy = lerp(g0.yaw, g1.yaw, ke);
    gp = lerp(g0.pitch, g1.pitch, ke);
  }
  // B1868 (1), (2), (6) / B2369 (2): Keep the head's forward axis within MAX_SEAT_HEAD_YAW_DEG of SEAT_EYE_POINT
  // when the trunk is near rest; lay the difference onto head and shoulders in shares summing to 1 (never a quotient).
  const seatBounds = seatHeadYawBounds(seat);
  if (seatBounds) {
    const bound = applySeatYawBound(head.yaw, shoulders.yaw, seatBounds, L.headMaxDegrees.yaw * RAD, L.shoulderMaxDegrees * RAD);
    head = { yaw: bound.headYaw, pitch: head.pitch };
    shoulders = { yaw: bound.shYaw };
  }
  // He looks away again: nobody stares at the player all night.
  let away = false;
  if (m.lookAt === "You" && !contest && since > 0) {
    const ms = manSeed(world.seed, man);
    const hold = lerp(L.glanceHoldSeconds[0], L.glanceHoldSeconds[1], valueAt(ms, 5, m.lookSince)) * hz;
    const off = lerp(L.glanceAwaySeconds[0], L.glanceAwaySeconds[1], valueAt(ms, 6, m.lookSince)) * hz;
    const round = Math.floor(since / (hold + off));
    if (since - round * (hold + off) >= hold) {
      away = true;
      gy += (valueAt(ms, 7, m.lookSince, round) < 0.5 ? -1 : 1) * L.glanceDegrees.yaw * RAD;
      gp += L.glanceDegrees.pitch * RAD;
    }
  }
  // B2125 (3) / B2093 (4): When the caller passes the applied yaw/pitch of the drawn head and
  // shoulders (e.g. after a glass-hold / sip eases them), count with those drawn angles so the
  // eyes aim at the target from the head that is actually drawn.
  if (applied) {
    head = { yaw: applied.headYaw, pitch: applied.headPitch ?? head.pitch };
    shoulders = { yaw: applied.shouldersYaw };
  }
  const ey = gy - head.yaw - shoulders.yaw + dart.yaw;
  const ep = gp - head.pitch + dart.pitch;
  // Each eye aims at the point itself, so the two turn in toward a near thing.
  // Use the 3D distance projected into the eye's pitched XZ plane and each eye's +/-half offset
  // so the two gaze lines converge at the target's true distance even on steep downward looks (B2031 (5)).
  const half = seat.eyeHalfM ?? 0.04;
  const dist3d = Math.hypot(
    m.lookPoint[0] - seat.eyes[0],
    m.lookPoint[1] - seat.eyes[1],
    m.lookPoint[2] - seat.eyes[2],
  );
  const clampedEp = clamp(ep, -lim.up * RAD * L.eyeUse, lim.down * RAD * L.eyeUse);
  let yawL = ey;
  let yawR = ey;
  if (dist3d > 1e-6) {
    const r = dist3d * Math.cos(clampedEp);
    const px = r * Math.sin(ey);
    const pz = r * Math.cos(ey);
    yawL = Math.atan2(px - half, pz);
    yawR = Math.atan2(px + half, pz);
  }
  let left = eyeOf(yawL, ep, true);
  let right = eyeOf(yawR, ep, false);
  // If one eye clamps at its yaw limit, shift the other eye by the same clamp delta so the
  // two gaze lines preserve their vergence angle and still meet at the target's distance (B2031 (5)).
  const dL = left.yaw - yawL;
  const dR = right.yaw - yawR;
  if (Math.abs(dR) > 1e-6 && Math.abs(dL) <= 1e-6) {
    left = eyeOf(yawL + dR, ep, true);
  } else if (Math.abs(dL) > 1e-6 && Math.abs(dR) <= 1e-6) {
    right = eyeOf(yawR + dL, ep, false);
  }
  // B2174 (1): a look is laid, so each ball is aimed by its own forward: its own angle at rest goes with the
  // look for applyFace to take off. `left` and `right` stay the turn from the head's forward (the lids follow those).
  const ownDeg = numbers.eyeOwnDegrees;
  const eyesOwn = ownDeg
    ? { left: { yaw: ownDeg.left.yaw * RAD, pitch: ownDeg.left.pitch * RAD }, right: { yaw: ownDeg.right.yaw * RAD, pitch: ownDeg.right.pitch * RAD } }
    : undefined;
  return {
    eyes: { left, right },
    ...(eyesOwn ? { eyesOwn } : {}),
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
  const L = liveOf(c);
  const ms = manSeed(world.seed, man);
  const which = Math.floor(valueAt(ms, 8, line.startTick) * (L.listenMixes.length + 1));
  const begin = line.startTick + lerp(L.listenDelaySeconds[0], L.listenDelaySeconds[1], valueAt(ms, 9, line.startTick)) * hz;
  const t = tick - begin;
  const rise = L.listenRiseSeconds * hz;
  const hold = L.listenHoldSeconds * hz;
  const fall = L.listenFallSeconds * hz;
  if (t < 0 || t > rise + hold + fall) return nothing;
  const amount = t < rise ? ease(t / rise) : t < rise + hold ? 1 : 1 - ease((t - rise - hold) / fall);
  if (which >= L.listenMixes.length) {
    // A slow shake of the head: two swings.
    return { mix: {}, amount, headYaw: Math.sin((t / (rise + hold + fall)) * Math.PI * 4) * amount * L.listenShakeDegrees * RAD };
  }
  return { mix: L.listenMixes[which]!, amount, headYaw: 0 };
};

// ---- accents ----
/** How far into an accent a frame is: up quickly, down, and a small settle the other way. */
export const accentAt = (a: Accent, frame: number, c: ShowcaseConfig): number => {
  const L = liveOf(c);
  const t = frame - a.frame;
  if (t <= -a.rise || t >= a.fall * 1.5) return 0;
  if (t <= 0) return ease(1 + t / Math.max(1, a.rise));
  if (t <= a.fall) return 1 - ease(t / Math.max(1, a.fall)) * (1 + L.accentSettle);
  return -L.accentSettle * (1 - ease((t - a.fall) / Math.max(1, a.fall * 0.5)));
};

// ---- breathing ----
/** chest: -1 out to 1 in, at faces.live.breathsPerMinute, each man on his own beat. depth: deeper after a laugh. */
export const breathAt = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig, laughLine: Performance | null | undefined): { chest: number; depth: number; beat: number } => {
  const hz = c.clock.tickHz;
  const L = liveOf(c);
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
      if (after >= 0 && after < L.laughBreathSeconds) depth = Math.max(depth, 1 + L.laughBreath * a.amount * (1 - after / L.laughBreathSeconds));
      beat = Math.max(beat, a.amount * Math.max(0, accentAt(a, frame, c)));
    }
  }
  return { chest, depth, beat };
};

// ---- the tell, the temper and the body ----
const add = (out: Record<string, number>, mix: Readonly<Record<string, number>>, amount: number) => {
  if (amount === 0) return;
  for (const name in mix) out[name] = (out[name] ?? 0) + mix[name]! * amount;
};

const smooth01 = (x: number): number => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Smooth 0 -> 1 -> 0 envelope for a body laugh action, easing in and out over easeTicks (>= 0.2 s). */
export const laughEnvelope = (tick: number, since: number, until: number, easeTicks: number): number => {
  if (!Number.isFinite(since) || !Number.isFinite(until) || until <= since) return 0;
  if (tick <= since || tick >= until) return 0;
  const e = Math.max(1, easeTicks);
  return Math.min(smooth01((tick - since) / e), smooth01((until - tick) / e));
};

/**
 * B673 (2) / B686 (3): per-man laugh hold and pulse mixes, tuned against the built film heads
 * (`public/assets/men/{vince,donnie,sal}-head.film.glb`) and approved sheets F1/F2/F3 so the upper lid,
 * lower lid/cheek, and mouth height land on each man's sheet targets.
 */
export const LAUGH_MIX_BY_MAN: Record<ManName, { hold: Mix; pulse: Mix }> = {
  Vince: {
    hold: {
      // B1438 (2) / B1460 (2): mouthSmile 1.00 keeps film C6.21 corner rise >= 0.190 with mouthLowerDown.
      mouthSmileLeft: 1.00,
      mouthSmileRight: 1.00,
      // B3234 (1) / m141: V1 working laugh widens corners via mouthStretch 0.45 (mouthDimple kept off shapesLeftOut).
      mouthStretchLeft: 0.45,
      mouthStretchRight: 0.45,
      // B1580 (7)(b): Vince laugh eyeSquint sum 0.57 (0.37 hold + 0.20 pulse).
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.37,
      eyeSquintRight: 0.37,
      cheekSquintLeft: 0.32,
      cheekSquintRight: 0.32,
      browOuterUpLeft: 0.0,
      browOuterUpRight: 0.0,
      // B1771 (2): Vince's laugh takes browInnerUp 0.90 (level inner brow, not lowered).
      browInnerUp: 0.90,
      // B1340 (3): browDown in the laugh goes to 0 for Sal and Vince as a step (not the end).
      browDownLeft: 0.0,
      browDownRight: 0.0,
      noseSneerLeft: 0.11,
      noseSneerRight: 0.11,
    },
    pulse: {
      // B3234 (1) / m141 V1 working laugh + B3653 (1) / B3670 (2) (jawOpen 0.28 -> 0.36; mouthLowerDown 0.20, mouthUpperUp 0.14, mouthStretch 0.45).
      jawOpen: 0.36,
      mouthLowerDownLeft: 0.20,
      mouthLowerDownRight: 0.20,
      mouthUpperUpLeft: 0.14,
      mouthUpperUpRight: 0.14,
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.20,
      eyeSquintRight: 0.20,
      cheekSquintLeft: 0.18,
      cheekSquintRight: 0.18,
    },
  },
  Donnie: {
    // B819 (2) / B2266 (1) / B2307 (4) / B2312 (5)(b) / B4383 (1) / B4405 (b): peak matches m23 middle cell
    // (jawOpen 0.60, mouthUpperUp 0.25, mouthSmile 1.0, cheekSquint 0.75, mouthLowerDown 1.0). Per B4383 (1)
    // and B4405 (b), hold carries jawOpen 0.60 and mouthUpperUp 0.22 so the mouth stays open between bursts
    // while pulse carries mouthUpperUp 0.03, mouthLowerDown 0.60, mouthSmile 0.25, cheekSquint 0.25 (jawOpen 0).
    hold: {
      jawOpen: 0.60,
      mouthSmileLeft: 0.75,
      mouthSmileRight: 0.75,
      cheekSquintLeft: 0.50,
      cheekSquintRight: 0.50,
      mouthLowerDownLeft: 0.40,
      mouthLowerDownRight: 0.40,
      mouthUpperUpLeft: 0.22,
      mouthUpperUpRight: 0.22,
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.0,
      eyeSquintRight: 0.0,
      // B1349 (4) / B1429 (5): Donnie's laugh lifts his brows into F3's band under the brow-hair reader.
      browOuterUpLeft: 0.34,
      browOuterUpRight: 0.38,
      browInnerUp: 0.36,
      noseSneerLeft: 0.0,
      noseSneerRight: 0.0,
    },
    pulse: {
      jawOpen: 0.0,
      mouthSmileLeft: 0.25,
      mouthSmileRight: 0.25,
      cheekSquintLeft: 0.25,
      cheekSquintRight: 0.25,
      mouthLowerDownLeft: 0.60,
      mouthLowerDownRight: 0.60,
      mouthUpperUpLeft: 0.03,
      mouthUpperUpRight: 0.03,
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.0,
      eyeSquintRight: 0.0,
    },
  },
  Sal: {
    hold: {
      mouthSmileLeft: 0.78,
      mouthSmileRight: 0.78,
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.0,
      eyeSquintRight: 0.0,
      cheekSquintLeft: 0.6,
      cheekSquintRight: 0.6,
      // B1438 (4): Sal's laugh brow lift set to F1's rise (L +0.086 ± 0.02, R +0.024 ± 0.02) on both tiers.
      browOuterUpLeft: 0.52,
      browOuterUpRight: 0.11,
      browInnerUp: 0.12,
      // B1340 (3): browDown in the laugh goes to 0 for Sal and Vince as a step (not the end).
      browDownLeft: 0.0,
      browDownRight: 0.0,
      noseSneerLeft: 0.14,
      noseSneerRight: 0.14,
      sal_laughUpperLip: 0.65,
    },
    pulse: {
      // B3163 (3) (m125 J24) lowered jawOpen 0.45 -> 0.24, mouthLowerDown 0.16 -> 0.04;
      // B3829 (2) (m260) & B4048: jawOpen 0.30, mouthLowerDownLeft/Right 0.08 / 0.08 (dafddb6a's values;
      // stays inside B797 (2) <= 0.20 bar on tests/faces.laugh-squeeze line 433).
      // B4661 (1) / B4689 (2): A1 with mouthLowerDownLeft halved to 0.22 (rough cigar gap <= 2.17px, both mouthGap >= 0.19 IOD).
      jawOpen: 0.22,
      mouthLowerDownLeft: 0.22,
      mouthLowerDownRight: 0.25,
      mouthUpperUpLeft: 0.50,
      mouthUpperUpRight: 0.50,
      sal_laughUpperLip: 0.35,
      eyeBlinkLeft: 0.0,
      eyeBlinkRight: 0.0,
      eyeSquintLeft: 0.0,
      eyeSquintRight: 0.0,
      cheekSquintLeft: 0.0,
      cheekSquintRight: 0.0,
    },
  },
};

/** B1151 (3): Per-man flag for whether the laugh's downward head-shake carries into pitchLid (false = laugh mix owns the upper lid). */
export const LAUGH_SHAKE_PITCH_LID_BY_MAN: Record<ManName, boolean> = {
  Sal: true,
  Vince: false,
  Donnie: true,
};

/** B1580 (1): Per-man lower-lid lift (`eyeSquint`) at performance laugh beats (`kind === "beat"`). */
export const LAUGH_BEAT_SQUINT_BY_MAN: Record<ManName, { left: number; right: number }> = {
  Sal: { left: 0.425, right: 0.350 },
  Vince: { left: 0, right: 0 },
  Donnie: { left: 0, right: 0 },
};

const DEFAULT_LAUGH_HOLD: Mix = LAUGH_MIX_BY_MAN.Sal.hold;
const DEFAULT_LAUGH_PULSE: Mix = LAUGH_MIX_BY_MAN.Sal.pulse;

export interface LaughLineContext {
  file: Performance | null;
  values: Record<string, number> | null;
  ease: number;
  at: number;
}

/** B718 (d): Per-man closed-mouth smile mixes tuned on the built film heads against F1, F2, and F3. */
const SMILE_MIX_BY_MAN: Record<ManName, Mix> = {
  // B3212 (3) / m126 ruling: Kind A (mouthSmile 0.90, jaw 0.24, upperUp 0.20; working smile, Phase 3 stays open).
  Sal: {
    mouthSmileLeft: 0.90,
    mouthSmileRight: 0.90,
    jawOpen: 0.24,
    mouthUpperUpLeft: 0.20,
    mouthUpperUpRight: 0.20,
    cheekSquintLeft: 0.65,
    cheekSquintRight: 0.65,
    eyeSquintLeft: 0.10,
    eyeSquintRight: 0.10,
    eyeWideLeft: 0.35,
    eyeWideRight: 0.30,
    // B1388 (8): uneven smile brows (R low, L arched high; passes smile-scowl & opening-shape on both tiers).
    browOuterUpLeft: 0.40,
    browOuterUpRight: 0.14,
    browInnerUp: 0.10,
  },
  Vince: {
    mouthSmileLeft: 0.65,
    mouthSmileRight: 0.65,
    cheekSquintLeft: 0.42,
    cheekSquintRight: 0.42,
    eyeSquintLeft: 0.20,
    eyeSquintRight: 0.20,
    browOuterUpLeft: 0.10,
    browOuterUpRight: 0.10,
    browInnerUp: 0.08,
  },
  Donnie: {
    mouthSmileLeft: 0.74,
    mouthSmileRight: 0.74,
    cheekSquintLeft: 0.48,
    cheekSquintRight: 0.48,
  },
};

/** B718 (d): Per-man scowl (temper) mixes tuned on the built film heads against F1, F2, and F3 bottom-left. */
const SCOWL_MIX_BY_MAN: Record<ManName, Mix> = {
  Sal: {
    browDownLeft: 0.78,
    browDownRight: 0.78,
    eyeSquintLeft: 0.32,
    eyeSquintRight: 0.32,
    noseSneerLeft: 0.06,
    noseSneerRight: 0.06,
    mouthFrownLeft: 0.72,
    mouthFrownRight: 0.72,
    mouthPressLeft: 0.25,
    mouthPressRight: 0.25,
  },
  Vince: {
    browDownLeft: 0.98,
    browDownRight: 0.98,
    eyeSquintLeft: 0.05,
    eyeSquintRight: 0.05,
    noseSneerLeft: 0.05,
    noseSneerRight: 0.05,
    mouthFrownLeft: 0.78,
    mouthFrownRight: 0.78,
    mouthPressLeft: 0.28,
    mouthPressRight: 0.28,
  },
  Donnie: {
    browDownLeft: 0.85,
    browDownRight: 0.85,
    eyeSquintLeft: 0.28,
    eyeSquintRight: 0.28,
    noseSneerLeft: 0.04,
    noseSneerRight: 0.04,
    mouthFrownLeft: 0.82,
    mouthFrownRight: 0.82,
    mouthPressLeft: 0.25,
    mouthPressRight: 0.25,
  },
};

const mixScale = (mix: Mix, key: string, ref: number): number => {
  const v = mix[key];
  return typeof v === "number" && ref > 0 ? v / ref : 1;
};

/** What the tell, the temper, the listening and the scene's body numbers add to the face. */
export const addsAt = (
  world: Readonly<FaceWorld>,
  man: ManName,
  tick: number,
  c: ShowcaseConfig,
  body: BodyFace | undefined,
  line?: LaughLineContext,
  laughSound?: LaughSound | null,
  wordlessStart?: WordlessStart | null,
): { adds: Record<string, number>; headYaw: number; headPitch: number; laughSoundActive: boolean; laughWeight: number } => {
  const adds: Record<string, number> = {};
  const L = liveOf(c);
  const m = world.men[man];
  if (m) {
    const steps = Math.max(1, c.shop.tempers.steps);
    const scowlScale = mixScale(L.temperMix, "browDownLeft", 0.6);
    add(adds, SCOWL_MIX_BY_MAN[man] ?? L.temperMix, clamp((m.temper ?? 0) / steps, 0, 1) * scowlScale);
    for (const tell of m.tells ?? []) add(adds, L.tellMixes[tell] ?? {}, 1);
  }
  const listen = listenAt(world, man, tick, c);
  add(adds, listen.mix, listen.amount);
  let headYaw = listen.headYaw;
  let headPitch = 0;
  let laughSoundActive = false;
  let laughWeight = 0;
  const tailTicks = Math.ceil(LAUGH_TAIL_EASE_SECONDS * c.clock.tickHz);
  const soundLaughRow = laughSound
    ? world.talk.speaking.find(
        (l) =>
          l.speaker === man &&
          l.cutTick === null &&
          !BREATH_EXHALE_ROW_IDS.has(l.lineId) &&
          l.startTick <= tick &&
          tick <= l.endTick + tailTicks,
      )
    : undefined;
  if (soundLaughRow && laughSound) {
    // B613 / B673 (2): wordless laugh row driven directly by sound's bursts and 30 Hz level, using per-man tuned mixes.
    const tuned = LAUGH_MIX_BY_MAN[man];
    const holdMix = tuned ? tuned.hold : (L.laughHoldMix ?? DEFAULT_LAUGH_HOLD);
    const pulseMix = tuned ? tuned.pulse : (L.laughPulseMix ?? DEFAULT_LAUGH_PULSE);
    const byMan = tuned ? { hold: 1, pulse: 1 } : (L.laughByMan?.[man] ?? { hold: 1, pulse: 1 });
    const tSec = (tick - soundLaughRow.startTick) / c.clock.tickHz;
    const ls = laughSoundAt(laughSound, tSec);
    // B613 / B4530: on wordless sound laughs, any jawOpen carried in holdMix (e.g. Donnie's B4383 hold)
    // follows ls.jaw so silences >= 0.15 s ease jawOpen toward shut while eyes/cheeks hold through < 0.5 s.
    const holdJaw = holdMix.jawOpen;
    if (holdJaw) {
      const { jawOpen: _drop, ...holdRest } = holdMix;
      add(adds, holdRest, ls.hold * byMan.hold);
      add(adds, { jawOpen: holdJaw }, ls.jaw * byMan.hold);
    } else {
      add(adds, holdMix, ls.hold * byMan.hold);
    }
    add(adds, pulseMix, ls.jaw * byMan.pulse);
    headPitch += ls.shake * 3.5 * RAD;
    headYaw += ls.shake * 1.5 * RAD;
    laughSoundActive = true;
    laughWeight = Math.max(laughWeight, clamp(ls.hold, 0, 1));
  }
  if (!laughSoundActive) {
    // B856 (6): spoken line with a wordless laugh start (`timing.wordlessStart` in manifest.json).
    const speakingNow = world.talk.speaking.find(
      (l) => l.speaker === man && l.cutTick === null && l.startTick <= tick && l.endTick > tick,
    );
    if (speakingNow) {
      const ws = wordlessStart !== undefined ? wordlessStart : wordlessStartOf(speakingNow.lineId);
      if (ws) {
        const tSec = (tick - speakingNow.startTick) / c.clock.tickHz;
        const wl = wordlessLaughAt(ws, tSec);
        if (wl) {
          const tuned = LAUGH_MIX_BY_MAN[man];
          const holdMix = tuned ? tuned.hold : (L.laughHoldMix ?? DEFAULT_LAUGH_HOLD);
          const pulseMix = tuned ? tuned.pulse : (L.laughPulseMix ?? DEFAULT_LAUGH_PULSE);
          const byMan = tuned ? { hold: 1, pulse: 1 } : (L.laughByMan?.[man] ?? { hold: 1, pulse: 1 });
          add(adds, holdMix, wl.hold * byMan.hold);
          add(adds, pulseMix, wl.jaw * byMan.pulse);
          headPitch += wl.shake * 3.0 * RAD;
          headYaw += wl.shake * 1.2 * RAD;
          laughSoundActive = true;
          laughWeight = Math.max(laughWeight, clamp(wl.hold, 0, 1));
        }
      }
    }
  }
  if (body) {
    add(adds, L.puffMix, clamp(body.puff ?? 0, 0, 1));
    if (body.laugh && !laughSoundActive) {
      const easeSec = Math.max(0.2, L.laughEaseSeconds ?? 0.25);
      const easeTicks = easeSec * c.clock.tickHz;
      const speakingRow = world.talk.speaking.find(
        (l) => l.speaker === man && l.cutTick === null && l.startTick <= tick && l.endTick > tick,
      );
      if (speakingRow) {
        if (!BREATH_EXHALE_ROW_IDS.has(speakingRow.lineId)) {
          const tuned = LAUGH_MIX_BY_MAN[man];
          const holdMix = tuned ? tuned.hold : (L.laughHoldMix ?? DEFAULT_LAUGH_HOLD);
          const pulseMix = tuned ? tuned.pulse : (L.laughPulseMix ?? DEFAULT_LAUGH_PULSE);
          const byMan = tuned ? { hold: 1, pulse: 1 } : (L.laughByMan?.[man] ?? { hold: 1, pulse: 1 });
          // B582 (2): when a sound row is spoken, the laugh face starts and ends with the sound row.
          const env = laughEnvelope(tick, speakingRow.startTick, speakingRow.endTick, easeTicks);
          if (env > 0) {
            const lineActive = !!(line && line.file && line.values && line.ease < 1);
            let pulse = 0;
            if (lineActive) {
              let beatPulse = 0;
              let hasBeat = false;
              for (const a of line!.file!.accents) {
                if (a.kind === "beat") {
                  hasBeat = true;
                  beatPulse = Math.max(beatPulse, a.amount * Math.max(0, accentAt(a, line!.at, c)));
                }
              }
              pulse = hasBeat ? clamp(beatPulse, 0, 1) : 0;
            } else {
              const bodyScale = man === "Vince" ? 4.2 : 1.0;
              pulse = clamp(body.laugh.open * bodyScale * byMan.pulse, 0, 1);
            }
            add(adds, holdMix, env * byMan.hold);
            add(adds, pulseMix, env * pulse);
            laughWeight = Math.max(laughWeight, clamp(env, 0, 1));
          }
        }
      } else {
        // B582 (2): without a spoken sound row, show pleased smile with mouth shut and a small head shake.
        const env = laughEnvelope(tick, body.laugh.since, body.laugh.until, easeTicks);
        if (env > 0) {
          const { jawOpen: _closedJaw, ...closedSmile } = SMILE_MIX_BY_MAN[man] ?? L.smileMix;
          add(adds, closedSmile, 0.75 * env * mixScale(L.smileMix, "mouthSmileLeft", 0.7));
          const span = Math.max(1, body.laugh.until - body.laugh.since);
          const phase = ((tick - body.laugh.since) / span) * Math.PI * 4;
          headYaw += Math.sin(phase) * 2.5 * RAD * env;
        }
      }
    } else if (!laughSoundActive) {
      add(adds, SMILE_MIX_BY_MAN[man] ?? L.smileMix, clamp(body.smile ?? 0, 0, 1) * mixScale(L.smileMix, "mouthSmileLeft", 0.7));
    }
    const brow = clamp(body.brow ?? 0, -1, 1);
    add(adds, brow >= 0 ? L.browUpMix : L.browDownMix, Math.abs(brow));
    // B8084: one eyebrow alone (script, C11.06: "Before that he only raises an eyebrow").
    const one = clamp(body.browOne ?? 0, 0, 1);
    if (one > 0) add(adds, oneBrowMixOf(L.browUpMix), one);
  }
  return { adds, headYaw, headPitch, laughSoundActive, laughWeight };
};
