// WHAT THE PLAYER DOES WITH A THING, SAID ONCE AS A ROW (the lead's B8053, B8056, B8063, Dec 15, 2026; the
// contract of edf502d71a: `what: "activity"` with a `cue`, `on` the one it is done to). The rows are read by the
// game's core (src/talk) and by the sound (src/sound/things.ts, stepActivities). Each cue is a plain string on a
// line that holds the word cue.
//
// TAKEN BY A HAND (sayTaken, from index.ts on the tick the player's hand takes a thing; not from a copy of the
// world that a hand plays ahead):
//   cue "pot.take"       a piece of the pot (its `data.spot` is "pot": a stack, a roll, the keys) is taken.
//                        `id` the piece, `on` "pot". Once a taking. Whether it is a theft is the core's to say.
//   cue "bottle.pickup"  the whiskey bottle is taken. `on` "You". Once a taking.
//   cue "beer.take"      a beer whose cap is on (`data.sealed`) is taken for the first time. `on` "You". Once a bottle.
//
// BROKEN (things.ts, breakOn, says the row and sets `data.broken`; stepBroken here does the rest):
//   cue "glass.smash" | "bottle.smash" | "beer.smash"   on the tick of the hit or landing that broke it.
//   Kit 13 §§5–7: a new player vessel is a purchase, not a stray. A man's own glass is his to replace.
//   Until tidied between hands, brokendraw.ts draws the pieces, even for purchases.
import type { ClockNumbers } from "../../core/tick";
import type { Pose, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { hyp4 } from "./hyp";
import { kindOf, qTurn, qUnit } from "./kinds";
import { wetRadiusOf, wetSpotsOf } from "./pour";
import { comeBack, isMans } from "./queries";

const at3 = (t: Thing): Vec3 => [t.p[0], t.p[1], t.p[2]];
const byId = (things: ThingsSlice, id: string): Thing | undefined => things.list.find((t) => t && t.id === id);

/** The player's hand has taken the thing `id` on this tick. */
export const sayTaken = (things: ThingsSlice, id: string, tick: number): void => {
  const t = byId(things, id);
  if (!t || t.heldBy === null || !t.data) return;
  if (t.data.spot === "pot" && (t.kind === "stack" || t.kind === "roll" || t.kind === "keys")) {
    const cue = "pot.take";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "pot" });
  }
  if (t.kind === "whiskey_bottle") {
    const cue = "bottle.pickup";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "You" });
  }
  if (t.kind === "beer_bottle" && t.data.sealed === true && typeof t.data.takenTick !== "number") {
    t.data.takenTick = tick;
    const cue = "beer.take";
    things.happened.push({ what: "activity", cue, id: t.id, at: at3(t), speed: 0, on: "You" });
  }
};

export const BROKEN = {
  /** Earliest cleanup, seconds after impact. */
  cleanSeconds: 3,
  /** What a thing that comes back whole holds. */
  fill: { glass: 0 },
} as const;

/** Require the entire debris field behind the eyes, not just a centre outside a guessed field of view.
 * brokendraw.ts: spread <= 185 mm + scaled shard < 40 mm; include lift, stereo and pose margin.
 * A missing/bad sample can leave a plausible fallback on the hands. Require both readings. */
const unseen = (things: ThingsSlice, t: Thing, head: Pose | undefined): boolean => {
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || head.p.length !== 3 || head.q.length !== 4 ||
      !head.p.every(Number.isFinite) || !head.q.every(Number.isFinite) ||
      !(Math.abs(hyp4(head.q[0], head.q[1], head.q[2], head.q[3]) - 1) < 0.01)) return false;
  const [a, b, c] = qTurn(qUnit(head.q), [0, 0, 1]);
  const behind = (x: number, y: number, z: number, r: number) =>
    a * (x - head.p[0]) + b * (y - head.p[1]) + c * (z - head.p[2]) > r + 0.06;
  const ground = t.p[1] - kindOf(t.kind).size[t.data.tip === true ? 0 : 1] / 2;
  if (!behind(t.p[0], ground, t.p[2], 0.24)) return false;
  // Setting the vessel away also removes any earlier pours it recorded, possibly across the room.
  let clear = true;
  if (typeof t.data.wet0L === "number") wetSpotsOf(things, (x, y, z, l, _tick, _on, from) => {
    if (from === t && !behind(x, y, z, wetRadiusOf(l))) clear = false;
  });
  return clear;
};

/** One tick of what is broken, after the free things have stepped and before the strays are brought back. */
export const stepBroken = (world: World, head: Pose | undefined, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  for (const t of things.list) {
    if (!t || !t.data || t.data.broken !== true) continue;
    if ("fill" in t.data && t.data.fill !== 0) t.data.fill = 0;
    if (t.where === "away" || t.where === "man" || t.heldBy !== null || t.data.path === true) continue;
    // Preserve every physical landing and the final ground. At rest no invisible upright collider remains.
    if (t.asleep && (t.where === "table" || t.where === "floor")) t.where = "shards";
    const since = typeof t.data.brokeTick === "number" ? tick - t.data.brokeTick : Infinity;
    if (since < Math.round(BROKEN.cleanSeconds * clock.tickHz)) continue;
    if (t.kind !== "glass" || !isMans(t)) {
      const view = world.game.view;
      if (t.where === "shards" && view?.stage === "none" && view.handNumber > 0 &&
          unseen(things, t, head) && unseen(things, t, world.hands?.head)) t.where = "away";
      continue;
    }
    if (!comeBack(things, t, tick, clock)) continue;
    delete t.data.broken;
    delete t.data.brokeTick;
    delete t.data.brokeOn;
    delete t.data.brokeFill;
    t.data.fill = BROKEN.fill.glass;
  }
};
