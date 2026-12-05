// What lies where on the table, as the hands measure it: the thing a strike landed on, and a spot of bare felt
// for a knock. The reader of the knock (system.ts) and the sources that knock by a key or a script line use the
// one measure, so a knock by key is put where the reader will take it for one.

import type { ShowcaseConfig } from "../core/config";
import type { HandSide, Vec3, World } from "../core/world";
import { qConj, qSafe, rot, sub } from "./math";
import { CURLS, knockPose } from "./poses";
import type { TablePort, ThingShape } from "./port";
import { HAND, handPoints } from "./skeleton";

/** A thing that lies flat on the felt no higher than this is as thin as a card. */
export const THIN_M = 0.002;

const finite3 = (v: Vec3 | undefined): v is Vec3 => Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(n) && Math.abs(n) < 1e4);

/** Is this point of the room over a thing that lies or stands on the table, `pad` metres allowed round its outline? */
export const overThing = (s: ThingShape, at: Vec3, pad: number): boolean => {
  if (!finite3(s.p) || !Number.isFinite(s.radius) || s.where !== "table") return false;
  if (!s.flat) return Math.hypot(at[0] - s.p[0], at[2] - s.p[2]) <= s.radius + pad;
  const off = rot(qConj(qSafe(s.q)), sub(at, s.p));
  // a card is longer than wide; the row of five taken as one thing is round
  return s.halfLength !== undefined ? Math.abs(off[0]) <= s.radius + pad && Math.abs(off[2]) <= s.halfLength + pad : Math.hypot(off[0], off[2]) <= s.radius + pad;
};

/** The player's cards that lie on the felt in nobody's hand, each with its shape. */
export const lyingCards = (port: TablePort, world: Readonly<World>): ThingShape[] => {
  const out: ThingShape[] = [];
  for (const c of port.playerCards(world)) {
    if (!c.onFelt || c.heldBy !== null) continue;
    const s = port.shape(world, c.id);
    if (s) out.push(s);
  }
  return out;
};

/**
 * What is allowed round a thing for a strike to have landed on it. The striking knuckle or tip is round
 * (`HAND.tipRadius`): beside a thing that stands up from the felt it meets the thing's side from that far; a card
 * lies flat (no higher than `THIN_M`) and is struck only when the point is over it.
 */
export const landPad = (s: ThingShape, feltY: number): number => (s.flat && s.p[1] - feltY <= THIN_M ? 0 : HAND.tipRadius);

/** The thing a strike at this point of the felt landed on, null on bare felt or rail. */
export const struckThing = (port: TablePort, world: Readonly<World>, cards: readonly ThingShape[], at: Vec3): string | null => {
  const feltY = port.layout(world).feltY;
  for (const c of cards) if (overThing(c, at, landPad(c, feltY))) return c.id;
  for (const s of port.all(world)) if (overThing(s, at, landPad(s, feltY))) return s.id;
  return null;
};

/** How far round every thing a knock by key or script keeps its knuckles and folded fingers, beyond what counts as landing on it. */
const KEY_KNOCK_CLEAR_M = 0.006;
const STEP_M = 0.01;
const REACH_STEPS = 20;
/** The spots tried, a centimetre apart, nearest first (whole numbers, so the order is the same on every machine). */
const OFFSETS: ReadonlyArray<readonly [number, number]> = (() => {
  const out: Array<[number, number, number, number]> = [];
  let n = 0;
  for (let i = -REACH_STEPS; i <= REACH_STEPS; i++) for (let j = -REACH_STEPS; j <= REACH_STEPS; j++) out.push([i, j, i * i + j * j, n++]);
  out.sort((a, b) => a[2] - b[2] || a[3] - b[3]);
  return out.map(([i, j]) => [i, j] as const);
})();

/**
 * The spot nearest `at` (within 20 cm, `within` true of it) where a fist brought down by `knockPose` strikes bare
 * felt: none of its knuckles or folded fingertips over a thing or a lying card of his. `at` itself when it is
 * bare, or when no bare spot is found.
 */
export const bareSpotNear = (port: TablePort, world: Readonly<World>, side: HandSide, c: ShowcaseConfig, at: Vec3, within: (p: Vec3) => boolean): Vec3 => {
  const feltY = port.layout(world).feltY;
  const reach = REACH_STEPS * STEP_M * Math.SQRT2 + 0.15;
  const things = [...lyingCards(port, world), ...port.all(world)].filter((s) => s.where === "table" && finite3(s.p) && Math.hypot(s.p[0] - at[0], s.p[2] - at[2]) <= reach + s.radius + (s.halfLength ?? 0));
  if (things.length === 0) return at;
  // the fist's knuckles and folded fingertips about the knuckle that is put on the spot (the turn of the hand is
  // taken at `at`; over 20 cm it changes little, and the room kept round every thing covers it)
  const pose = knockPose(side, c, at, 0);
  const pts = handPoints(side, { p: pose.p, q: pose.q }, 0, CURLS.knock);
  const about: Vec3[] = [...pts.knuckles, ...pts.tips.slice(1)].map((p) => [p[0] - at[0], 0, p[2] - at[2]]);
  for (const [i, j] of OFFSETS) {
    const spot: Vec3 = [at[0] + i * STEP_M, at[1], at[2] + j * STEP_M];
    if (!(i === 0 && j === 0) && !within(spot)) continue;
    const clear = about.every((o) => {
      const p: Vec3 = [spot[0] + o[0], feltY, spot[2] + o[2]];
      return things.every((s) => !overThing(s, p, landPad(s, feltY) + KEY_KNOCK_CLEAR_M));
    });
    if (clear) return spot;
  }
  return at;
};
