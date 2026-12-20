// THE AIMED STREAM OF THE HAIRSPRAY AND THE EXTINGUISHER (the lead's B8380, Dec 16, 2026).
//
// Before this both were "at a man" by the nearness rule of every worked thing: the thing's middle within 0.4 m of
// the middle of his head (hears.ts, HEAD_REACH_M). MEASURED by the capture builder: from the seat no honest hand
// brings either that near Sal, and the rule knew no nozzle. Now, for these two kinds alone:
//
//   THE STREAM is a cone that begins at the thing's working end (src/shop/things.ts, workingEnd: the point the mist
//   and the blast are drawn from) and goes along its own axis, turned as the hand holds the thing, for `rangeM`.
//   Its half width at `t` metres along is t x tan(halfDeg).
//
//   A MAN IS IN IT when the point of the axis nearest the middle of his head AS DRAWN (world.men.<man>.headDrawn),
//   taken no nearer than the nozzle and no farther than the range, is inside his head's ellipsoid grown by the
//   stream's half width there. So: aimed away, nobody; beside him by more than the cone, nobody; past the range,
//   nobody; behind the nozzle, nobody, unless the nozzle itself is inside his bare head.
//
//   OF SEVERAL, THE FIRST ALONG THE AXIS, and no other: the stream stops at a head.
//
// No name is asked, no reach of any other kind is changed, no head is moved. Pure: the world's men and the thing's
// kind, place and turn; nothing is written, nothing is made but the answer. A man who writes no drawn head has, as
// for the nearness rule (manAt), a ball of HEAD_BALL_M about his eyes of the layout.
import type { Quat, Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";
import { eyesOf } from "../scenes/table/layout";
import { workingEnd } from "./things";

/** How far each stream goes and how wide it opens. See the measures beside tests/shop.stream.test.ts. */
export const STREAM: Readonly<Record<"hairspray" | "extinguisher", { readonly rangeM: number; readonly halfDeg: number }>> = {
  hairspray: { rangeM: 1.6, halfDeg: 6 },
  extinguisher: { rangeM: 2.0, halfDeg: 8 },
};
/** The burst emits for 0.2 s, then its last puffs drift. Only a longer press needs a sustained voice. */
export const SPRAY_BURST_SECONDS = 0.6;
export const SPRAY_EMIT_SECONDS = SPRAY_BURST_SECONDS / 3;
/** How wide each stream is at the end of its range, metres across (what is drawn of it ends that wide: src/shop/uses.ts). */
export const STREAM_WIDE_M: Readonly<Record<"hairspray" | "extinguisher", number>> = {
  hairspray: 2 * STREAM.hairspray.rangeM * Math.tan((STREAM.hairspray.halfDeg * Math.PI) / 180),
  extinguisher: 2 * STREAM.extinguisher.rangeM * Math.tan((STREAM.extinguisher.halfDeg * Math.PI) / 180),
};
/** The head of a man who writes none as drawn: a ball of this radius about his eyes of the layout, metres. */
export const HEAD_BALL_M = 0.1;

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const num3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const hasStream = (kind: unknown): kind is "hairspray" | "extinguisher" => kind === "hairspray" || kind === "extinguisher";

/** The nozzle of a hairspray can or the horn of an extinguisher in the room, and the way it sends its stream (a unit vector); null for every other kind and for a thing with no place. */
export const nozzleOf = (thing: Readonly<Pick<Thing, "kind" | "p" | "q">> | null | undefined): { from: Vec3; along: Vec3 } | null => {
  if (!thing || !hasStream(thing.kind) || !num3(thing.p)) return null;
  const end = workingEnd(thing as Thing);
  if (!end || !num3(end.at) || !num3(end.toward)) return null;
  const n = Math.hypot(end.toward[0], end.toward[1], end.toward[2]);
  if (!(n > 1e-9)) return null;
  return { from: end.at, along: [end.toward[0] / n, end.toward[1] / n, end.toward[2] / n] };
};

/** One man against a stream. */
export interface StreamRow {
  man: ManName;
  /** How far along the axis the point nearest the middle of his head is, metres; under 0 behind the nozzle. Not clamped. */
  alongM: number;
  /** The angle at the nozzle between the axis and the middle of his head, degrees. */
  offDeg: number;
  /** How far the middle of his head is from the nozzle, metres. */
  farM: number;
  /** Whether he is in the stream. */
  inside: boolean;
}

/** How far out of a head's ellipsoid, grown by `margin` on every axis, a place is: under 1 inside (as hears.ts, outOfHead). */
export const outOf = (p: Vec3, q: Quat, half: Vec3, at: Vec3, margin: number): number => {
  const [x, y, z, w] = q;
  const v: Vec3 = [at[0] - p[0], at[1] - p[1], at[2] - p[2]];
  const u: Vec3 = [-x, -y, -z];
  const c1: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const c2: Vec3 = [u[1] * c1[2] - u[2] * c1[1], u[2] * c1[0] - u[0] * c1[2], u[0] * c1[1] - u[1] * c1[0]];
  const d: Vec3 = [v[0] + 2 * (w * c1[0] + c2[0]), v[1] + 2 * (w * c1[1] + c2[1]), v[2] + 2 * (w * c1[2] + c2[2])];
  return Math.hypot(d[0] / (half[0] + margin), d[1] / (half[1] + margin), d[2] / (half[2] + margin));
};
const NO_TURN: Quat = [0, 0, 0, 1];
const BALL: Vec3 = [HEAD_BALL_M, HEAD_BALL_M, HEAD_BALL_M];

/** Every man against the stream of `thing`, in the order Sal, Vince, Donnie; empty for a thing that has no stream. For measures and for `manInStream`. */
export const streamRead = (world: Readonly<World>, thing: Readonly<Pick<Thing, "kind" | "p" | "q">> | null | undefined): StreamRow[] => {
  const nozzle = nozzleOf(thing);
  if (!nozzle || !thing || !hasStream(thing.kind)) return [];
  const { rangeM, halfDeg } = STREAM[thing.kind];
  const widen = Math.tan((halfDeg * Math.PI) / 180);
  const { from, along } = nozzle;
  const out: StreamRow[] = [];
  for (const man of MEN) {
    const h = world?.men?.[man]?.headDrawn;
    const drawn = h && num3(h.p) && num3(h.halfM) && h.halfM.every((n) => n > 0) && Array.isArray(h.q) && h.q.length === 4 && h.q.every((n) => typeof n === "number" && Number.isFinite(n));
    const p: Vec3 = drawn ? h.p : eyesOf(man);
    const v: Vec3 = [p[0] - from[0], p[1] - from[1], p[2] - from[2]];
    const farM = Math.hypot(v[0], v[1], v[2]);
    const alongM = v[0] * along[0] + v[1] * along[1] + v[2] * along[2];
    const t = Math.min(rangeM, Math.max(0, alongM));
    const at: Vec3 = [from[0] + along[0] * t, from[1] + along[1] * t, from[2] + along[2] * t];
    const inside = outOf(p, drawn ? (h.q as Quat) : NO_TURN, drawn ? h.halfM : BALL, at, t * widen) <= 1;
    out.push({ man, alongM, offDeg: farM > 1e-9 ? (Math.acos(Math.min(1, Math.max(-1, alongM / farM))) * 180) / Math.PI : 0, farM, inside });
  }
  return out;
};

/** The man the stream of a held hairspray can or extinguisher is on: the first along its axis of those in it, or null. */
export const manInStream = (world: Readonly<World>, thing: Readonly<Pick<Thing, "kind" | "p" | "q">> | null | undefined): ManName | null => {
  let best: ManName | null = null;
  let least = Infinity;
  for (const row of streamRead(world, thing)) {
    if (!row.inside) continue;
    const t = Math.max(0, row.alongM);
    if (t < least) {
      least = t;
      best = row.man;
    }
  }
  return best;
};
