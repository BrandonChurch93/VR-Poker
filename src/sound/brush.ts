// THE SLEEVE ON THE FELT (the sound builder, Dec 15, 2026; my call by the lead's rule k: nobody builds the hands
// today, and the row was ruled to them by B234).
//
// sound/sounds.json, felt.brush: "the player's sleeve on the felt; a hand or forearm drags on the felt". No row
// of the world says a drag, but the hands say what it is made of (world.hands, owned by src/hands; nothing of
// theirs is touched): where each solid wrist is, and how far the lowest point of the REAL hand stands over the
// felt's top (`world.hands.more.<side>.heightBefore`, src/hands/state.ts: the number their own knock is read from;
// under 0 when the player's hand is pressed into the table and the solid hand is held on top of it). So:
//   on the felt     the hand is tracked, the lowest point of the real hand is no more than BRUSH.touchM over the
//                   felt's top, and the wrist is inside the felt's edge;
//   dragging        the wrist goes across the felt at BRUSH.dragSpeed or faster, for BRUSH.holdSeconds;
//   one brush       then felt.brush sounds once at the wrist, on the felt's top, harder the faster it goes, and
//                   again every BRUSH.againSeconds (the piece's own length) for as long as the drag goes on.
// A hand that hovers does not brush. MEASURED (tests/sound.brush.test.ts and the record): the made-up player's
// resting hands stand 0.0205 m over the felt and never move; a scripted hand rests 0.046 m over it and a reach
// arcs to 0.16 m; the mouse's idle hand rides 0.08 m over it. None of them sounds.
//
// What is remembered: each hand's last place and how long it has dragged, by the log the rows are written in.
// MEASURED in Node. How it sounds, whether the numbers suit a real arm, and a headset: UNKNOWN.
import type { Ctx, SoundEvent, World } from "../core/world";
import { sounding } from "./log";

export const BRUSH = {
  /** The lowest point of the real hand this near over the felt's top, metres, or under it: the hand is on the felt. */
  touchM: 0.005,
  /** The felt's edge, metres inside the table's outer edge (TABLE.feltRadius of src/scenes/table/layout.ts; tests/sound.brush.test.ts holds the two together). */
  feltInFromEdgeM: 0.083,
  /** Across the felt, metres a second: from here a hand drags. */
  dragSpeed: 0.3,
  /** Slower than this the drag is over. Between the two it neither grows nor ends. */
  restSpeed: 0.1,
  /** Faster than this is no arm but a place that jumped (tracking found again, a hand set down by a script). */
  jumpSpeed: 6,
  /** A drag sounds once it has lasted this long, seconds. */
  holdSeconds: 0.1,
  /** One brush of a hand no sooner than this after its last, seconds: the pieces are 0.87 s long. */
  againSeconds: 0.9,
  /** The speed of a full-force brush, metres a second. */
  fullSpeed: 1.5,
} as const;

type Side = "left" | "right";
interface HandMemory {
  x: number;
  z: number;
  /** Ticks the drag has lasted. */
  run: number;
  /** The tick of this hand's last brush. */
  last: number;
}
const memory = new WeakMap<object, Partial<Record<Side, HandMemory>>>();
const SIDES: readonly Side[] = ["left", "right"];

/** Called once a tick by the sound system. Returns the rows it wrote. */
export const stepBrush = (world: World, ctx: Ctx): SoundEvent[] => {
  const out: SoundEvent[] = [];
  const log = world.sound.events;
  let hands = memory.get(log);
  if (!hands) memory.set(log, (hands = {}));
  const seat = ctx.config.seat;
  const hz = ctx.clock.tickHz;
  const feltY = seat.tableHeightM;
  const feltRadius = seat.tableDiameterM / 2 - BRUSH.feltInFromEdgeM;
  for (const side of SIDES) {
    const hand = world.hands?.[side];
    const p = hand?.wrist?.p;
    if (!hand || hand.tracked !== true || !Array.isArray(p) || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2])) {
      delete hands[side];
      continue;
    }
    const before = hands[side];
    const now: HandMemory = { x: p[0], z: p[2], run: 0, last: before?.last ?? -Infinity };
    hands[side] = now;
    if (!before) continue;
    const speed = Math.hypot(now.x - before.x, now.z - before.z) * hz;
    const height = world.hands.more?.[side]?.heightBefore;
    const onFelt = typeof height === "number" && height <= BRUSH.touchM && Math.hypot(now.x, now.z) <= feltRadius;
    if (!onFelt || speed < BRUSH.restSpeed || speed > BRUSH.jumpSpeed) continue;
    now.run = speed >= BRUSH.dragSpeed ? before.run + 1 : before.run;
    if (speed < BRUSH.dragSpeed || now.run < Math.max(1, Math.round(BRUSH.holdSeconds * hz))) continue;
    if (world.tick - now.last < Math.round(BRUSH.againSeconds * hz)) continue;
    const row = sounding(world, ctx, { id: "felt.brush", source: `hand:${side}`, at: [now.x, feltY, now.z], force: Math.min(1, speed / BRUSH.fullSpeed) });
    if (!row) continue;
    now.last = world.tick;
    out.push(row);
  }
  return out;
};
