// A handful is still individual quarters. The hand names only the first; the others
// stay in the table list, so collisions, glass and Donnie's gathering keep their ids.
import type { HandInput, HandSide, Pose, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { isFist } from "../../hands/system";
import { handsTuning } from "../../hands/tuning";
import { hyp3 } from "./hyp";
import { kindOf, qTurn } from "./kinds";
import { hold, reachOf, release, releaseTo } from "./queries";
import { thingById, type HeadsSaid } from "./things";

const loose = (t: Thing) => t.kind === "quarter" && t.owner === "You" && typeof t.data.made === "string" &&
  (t.where === "table" || t.where === "floor") && t.asleep && t.heldBy === null &&
  !t.data.path && !t.data.broken && typeof t.data.takeSince !== "number";

// Before hold moves the first. Never chain the reach from one neighbour to the next.
export const quartersNear = (world: World, side: HandSide, id: string, input: HandInput, grip: Pose): Thing[] => {
  const first = thingById(world.things, id);
  if (!first || !loose(first) || !input?.tracked) return [];
  if (input.holds === undefined ? !isFist(input) : input.holds !== id || input.quarterFist !== id) return [];
  const other = world.hands[side === "left" ? "right" : "left"].holds;
  const reach = handsTuning.grabReachM;
  const distance = (a: Vec3, b: Vec3) => hyp3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return world.things.list.filter(t => t !== first && t.id !== other && t.where === first.where && loose(t) &&
    distance(t.p, first.p) <= reach && reachOf(t, grip.p) <= reach);
};

// -1 is an explicit non-flight: don't fall back to an old lastHeld after a regrip or loss.
const clearFlight = (t: Thing): void => {
  delete t.data.quarterThrow;
  t.data.quarterAt = -1;
};

export const takeQuarters = (things: ThingsSlice, id: string, side: HandSide, grip: Pose, near: Thing[]): void => {
  const first = thingById(things, id);
  if (first?.kind !== "quarter" || first.heldBy !== side) return;
  delete first.data.quarterWith;
  clearFlight(first);
  for (const t of near) {
    if (!loose(t) || !hold(things, t.id, side, grip)) continue;
    clearFlight(t);
    t.data.quarterWith = id;
  }
};

export const carryQuarters = (things: ThingsSlice, id: string, side: HandSide): void => {
  const first = thingById(things, id);
  if (first?.kind !== "quarter" || first.heldBy !== side) return;
  let n = 0;
  for (const t of things.list) {
    if (t.kind !== "quarter" || t.data.quarterWith !== id || t.heldBy !== side || t.where !== "hand") continue;
    const offset = qTurn(first.q, [0, ++n * kindOf("quarter").size[1], 0]);
    t.p = [first.p[0] + offset[0], first.p[1] + offset[1], first.p[2] + offset[2]];
    t.q = [...first.q];
  }
};

// Called before the ordinary release of the first. Sent placements and tracking loss
// aren't throws. Each free member goes through the same release as a single quarter.
export const releaseQuarters = (things: ThingsSlice, id: string, side: HandSide, sent: readonly [number, number] | null,
  v: Vec3, w: Vec3, heads: HeadsSaid, tick?: number): void => {
  const first = thingById(things, id);
  if (first?.kind !== "quarter" || first.heldBy !== side) return;
  first.data.quarterAt = tick ?? -1;
  for (const t of things.list) {
    if (t.kind !== "quarter" || t.data.quarterWith !== id || t.heldBy !== side || t.where !== "hand") continue;
    delete t.data.quarterWith;
    if (sent && releaseTo(things, t.id, sent, heads)) continue;
    release(things, t.id, v, w, heads);
    if (tick !== undefined) {
      first.data.quarterThrow = t.data.quarterThrow = id;
      t.data.quarterAt = tick;
    }
  }
};

export const stepQuarters = (world: World): void => {
  const things = world.things;
  for (const t of things.list) {
    if (t.kind !== "quarter") continue;
    if (typeof t.data.quarterAt === "number" && t.data.quarterAt >= 0 &&
        (t.asleep || t.heldBy !== null || t.where === "away" || t.where === "man" || t.data.path)) clearFlight(t);
    const id = t.data.quarterWith;
    if (typeof id !== "string") continue;
    const side = t.heldBy;
    const first = thingById(things, id);
    if (side && t.where === "hand" && first?.kind === "quarter" && first.where === "hand" &&
        first.heldBy === side && world.hands[side].holds === id) continue;
    delete t.data.quarterWith;
    if (side && t.where === "hand" && world.hands[side].holds !== t.id) release(things, t.id, [0, 0, 0]);
  }
};
