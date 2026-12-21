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
import { config } from "../../core/config";
import type { Inputs, Pose, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { secondsToTicks } from "../../shop/catalog";
import { printsOutOf } from "../../shop/printout";
import { litLighterOf } from "../../shop/things";
import { hyp3, hyp4 } from "./hyp";
import { kindOf, qTurn, qUnit } from "./kinds";
import { tidyBrokenPours, tidyIntactPours } from "./pour";
import { glassManOf } from "./glasshold";
import { glassDebris, stepGlassReturn } from "./glass-return";
import { takeAway } from "./bought";
import { available as unclaimedProp, supported } from "./mounted/target";

const at3 = (t: Thing): Vec3 => [t.p[0], t.p[1], t.p[2]];
const byId = (things: ThingsSlice, id: string): Thing | undefined => things.list.find((t) => t && t.id === id);

/** The player's hand has taken the thing `id` on this tick. */
export const sayTaken = (things: ThingsSlice, id: string, tick: number): void => {
  const t = byId(things, id);
  if (!t || t.heldBy === null || !t.data) return;
  // A delivery can go straight to the floor. Only a pickup arms this particular piece.
  if (t.kind === "lighter" || (t.kind === "dart" && typeof t.data.bought === "string")) t.data.takenTick = tick;
  // Keep this receipt separate from takenTick, part of SHOP's flight key.
  if (t.kind === "ball" && t.owner === "You" && t.data.bought === id && t.data.item === "ball") t.data.ballGripTick = tick;
  if (t.kind === "camera" && t.where === "hand" && t.owner === "You" && t.data.bought === id && t.data.item === "camera")
    t.data.cameraGripTick = tick;
  if (t.data.spot === "pot" && (t.kind === "stack" || t.kind === "roll" || t.kind === "keys")) {
    // Only a real pickup arms recovery. Acceptance of a bet is not a pickup.
    if (t.kind !== "keys" && t.owner === null) t.data.potTakeRest = 0;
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

/** Require the entire debris field behind the eyes or below a known desktop view.
 * brokendraw.ts: spread <= 185 mm + scaled shard < 40 mm; include lift, stereo and pose margin.
 * A missing/bad sample can leave a plausible fallback on the hands. Require both readings. */
export const sight = (head: Pose | undefined, fovY?: number) => {
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || head.p.length !== 3 || head.q.length !== 4 ||
      !head.p.every(Number.isFinite) || !head.q.every(Number.isFinite) ||
      !(Math.abs(hyp4(head.q[0], head.q[1], head.q[2], head.q[3]) - 1) < 0.01)) return null;
  const q = qUnit(head.q);
  const back = qTurn(q, [0, 0, 1]);
  // gamescene.aim uses room.v1 rather than a level look for the unturned pose.
  // Never infer a lower edge from that pose or from a headset's common field.
  const turned = q[0] !== 0 || q[1] !== 0 || q[2] !== 0;
  const half = turned && typeof fovY === "number" && fovY > 1 && fovY < 179 ? fovY * Math.PI / 360 : 0;
  const bottom = half ? qTurn(q, [0, -Math.cos(half), Math.sin(half)]) : null;
  const outside = (x: number, y: number, z: number, radius: number) => {
    const dx = x - head.p[0], dy = y - head.p[1], dz = z - head.p[2];
    const beyond = (n: Vec3) => n[0] * dx + n[1] * dy + n[2] * dz > radius + 0.06;
    return beyond(back) || (bottom !== null && beyond(bottom));
  };
  return { outside, bounded: bottom !== null };
};

// A fallen object must clear both views in its entirety, not just by its centre.
function unseenOnFloor(world: World, t: Thing, head?: Pose, fovY?: number) {
  const view = world.game.view;
  if (t.where !== "floor" || view?.stage !== "none" || !(view.handNumber > 0)) return false;
  const radius = hyp3(...kindOf(t.kind).size) / 2;
  return !!sight(head, fovY)?.outside(...t.p, radius) && !!sight(world.hands?.head, fovY)?.outside(...t.p, radius);
}

// A cracked roll is gone already. Its coins share a made row, NOT a retirement:
// leave the other eight, the cap and Donnie's collection receipts to their owners.
function abandonedQuarter(w: World, t: Thing, tick: number, hands?: Inputs["hands"]): boolean {
  const { id, data: d } = t, s = w.shop;
  const { made, from, lastLandTick } = d;
  // takeQuarters arms a handled coin; stepQuarters clears its flight back to -1.
  // A fresh spill from the paper has no such stamp. A stamp alone is not a landing.
  if (w.game.over || w.game.view?.nightOver || t.owner !== "You" || d.quarterAt !== -1 ||
      d.on !== "floor" || d.lastLandOn !== "floor" || typeof lastLandTick !== "number" ||
      !Number.isSafeInteger(lastLandTick) || lastLandTick >= tick || d.path || d.broken ||
      d.takeSince != null || d.inGlass || d.quarterWith || d.quarterThrow || d.jolt != null ||
      d.script || d.scripted || t.v.some(v => v !== 0) || t.w.some(v => v !== 0)) return false;
  if (typeof made !== "string" || !made || (id !== made && !id.startsWith(made + ".")) ||
      typeof from !== "string" || !s.bought.some(b => b.uid === from && b.item === "quarters" &&
        b.tick >= 0 && b.tick < lastLandTick)) return false;
  for (const side of ["left", "right"] as const) {
    const input = hands?.[side];
    if (w.hands[side].holds === id || w.things.handWas?.[side]?.holds === id ||
        w.hands.more?.[side]?.slide?.id === id ||
        input?.holds === id || input?.pendingPickup === id || input?.quarterFist === id) return false;
  }
  // The reach precedes the request, and the recovery pose can outlive it.
  return !s.coinReach?.ids.includes(id) && !s.coinsTaken?.some(row => row.ids.includes(id)) &&
    !s.reservedQuarters?.includes(id) && !s.retireQuarters?.includes(id) && !s.usedUp?.includes(id) &&
    !s.gone.includes(made) && !s.taken?.includes(id) && !s.kept?.some(k => k.id === id) &&
    s.takeOff?.thing !== id && !w.things.mountedReturns?.some(h => h.id === id);
}

// A dropped lighter isn't a free return. A new reach can already be on its way even
// though the fingers haven't closed. Keep the flame's own lighter, not every spare.
function abandonedLighter(world: World, t: Thing, hands?: Inputs["hands"]): boolean {
  const { id, data } = t, shop = world.shop;
  if (t.owner !== "You" || !Number.isFinite(data.takenTick) || data.path || data.open ||
      data.takeSince != null || data.jolt != null || data.scripted || data.script ||
      shop.takeOff?.thing === id || shop.kept?.some(k => k.id === id) || shop.taken?.includes(id)) return false;
  if (data.bought === undefined ? id !== "lighter" : data.bought !== id || data.item !== "lighter") return false;
  for (const side of ["left", "right"] as const) {
    if (world.hands[side].holds === id || hands?.[side].pendingPickup === id || hands?.[side].holds === id) return false;
  }
  return !shop.lighterLit || (shop.lighterThing !== id && litLighterOf(world) !== t);
}

// A missed delivery is not a discarded ball. Match this grip to this order,
// not a sibling. The common prop check owns the serve, take-off, catch,
// confiscation and hand claims. A one-tick return can outlive the catch.
function abandonedBall(w: World, t: Thing, tick: number, hands?: Inputs["hands"]): boolean {
  const { id, data } = t, grip = data.ballGripTick;
  if (typeof grip !== "number" || !Number.isSafeInteger(grip) || grip < 0 || grip >= tick ||
      data.bought !== id || !unclaimedProp(w, t) || !w.shop.bought.some(b => b.uid === id && b.tick <= grip) ||
      t.v.some(v => v !== 0) || t.w.some(v => v !== 0) || w.game.over || w.game.view?.nightOver ||
      w.things.mountedReturns?.some(h => h.id === id)) return false;
  for (const side of ["left", "right"] as const) {
    if (hands?.[side].pendingPickup === id || hands?.[side].holds === id) return false;
  }
  const shop = w.shop as typeof w.shop & { back?: { id: string }[] };
  return !shop.back?.some(row => row.id === id);
}

// A delivery can land on the boards too. Require a new landing AFTER this
// camera's latest grip. Flash and developing paper share the room's clock;
// wait them out, never retire a print or change its receipt.
function abandonedCamera(w: World, t: Thing, tick: number, hands?: Inputs["hands"]): boolean {
  const { id, data } = t, { cameraGripTick: grip, lastLandTick: landed } = data;
  const shop = w.shop as typeof w.shop & { back?: { id: string }[] };
  if (typeof grip !== "number" || !Number.isSafeInteger(grip) || grip < 0 ||
      typeof landed !== "number" || !Number.isSafeInteger(landed) || landed <= grip || landed >= tick ||
      data.lastLandOn !== "floor" || data.bought !== id || !unclaimedProp(w, t) || !supported(t) ||
      !shop.bought.some(b => b.uid === id && Number.isSafeInteger(b.tick) && b.tick >= 0 && b.tick <= grip) ||
      w.game.over || w.game.view?.nightOver || w.things.mountedReturns?.some(h => h.id === id) ||
      shop.back?.some(r => r.id === id) || shop.orders.some(o => o.uid === id) ||
      shop.heldImpact?.pending.some(p => p.home.id === id) || shop.mountedImpact?.pending.some(p => p.home.id === id) ||
      shop.propFrost?.some(f => f.id === id && f.until > tick)) return false;
  for (const side of ["left", "right"] as const) {
    if (hands?.[side].pendingPickup === id || hands?.[side].holds === id ||
        w.things.handWas?.[side]?.holds === id || w.hands.more?.[side]?.slide?.id === id) return false;
  }
  return !shop.made.some(m => m.from === id) && !printsOutOf(w).some(p => p.from === id) &&
    (shop.flashTick === null || tick - shop.flashTick >= secondsToTicks(config.shop.cameraRechargeSeconds)) &&
    shop.prints.every(p => p.developedAt < tick);
}

// The loose ledger names the primary for BOTH dice (shop/buying.ts).
// Retire only the fallen second piece of a completed throw, never its
// order or a floor delivery. takeMateAlong clears both stamps on regrip.
function fallenCompanion(w: World, t: Thing, tick: number, hands?: Inputs["hands"]): boolean {
  const { bought, throwTick, lastLandTick, restTick } = t.data;
  if (typeof bought !== "string" || t.id !== bought + ".2" || t.data.orderN !== 1 ||
      typeof throwTick !== "number" || !Number.isSafeInteger(throwTick) ||
      typeof lastLandTick !== "number" || !Number.isSafeInteger(lastLandTick) ||
      typeof restTick !== "number" || t.data.on !== "floor" || t.data.lastLandOn !== "floor" ||
      lastLandTick <= throwTick || lastLandTick > restTick || w.game.over || w.game.view?.nightOver) return false;
  const first = byId(w.things, bought);
  if (!first || first.kind !== "die" || first.where !== "table" || first.data.on !== "felt" ||
      first.data.orderN !== 0 || !w.shop.bought.some(b => b.uid === bought && b.tick >= 0 && b.tick < throwTick)) return false;
  // Only older, unmarked throws rely on both surviving sets of stamps.
  // False is an explicit individual release, even if the two ticks match.
  const witness = t.data.pairLaunchTick;
  if (witness === undefined ? first.data.throwTick !== throwTick : witness !== throwTick) return false;
  for (const die of [first, t]) {
    const { id, data } = die;
    if (data.bought !== bought || data.pair !== bought || data.orderOf !== 2 ||
        data.thrown || data.with || !die.asleep || !unclaimedProp(w, die) ||
        die.v.some(v => v !== 0) || die.w.some(v => v !== 0) ||
        w.things.mountedReturns?.some(h => h.id === id)) return false;
    // A re-used primary can have no throw (quiet placement), or a later
    // completed one. Its new flight must not erase the second die's history.
    const placed = die === first && witness === throwTick && data.throwTick === undefined && data.restTick === undefined;
    if (!placed && (typeof data.throwTick !== "number" || !Number.isSafeInteger(data.throwTick) ||
        data.throwTick < throwTick || typeof data.restTick !== "number" || !Number.isSafeInteger(data.restTick) ||
        data.restTick <= data.throwTick || data.restTick >= tick)) return false;
    for (const side of ["left", "right"] as const) {
      if (hands?.[side].pendingPickup === id || hands?.[side].holds === id) return false;
    }
  }
  return true;
}

/** Broken and fallen things (kit/13 §7), after the free things step and before the strays come back. */
export const stepBroken = (world: World, head: Pose | undefined, tick: number, clock: ClockNumbers,
  desktopFovY?: number, handsInput?: Inputs["hands"]): void => {
  const things = world.things;
  for (const t of things.list) {
    // Only this fallen dart, not its order. Keep it playable through the hand
    // and while in view; a missing eye sample never means it is safe to tidy.
    if (t?.kind === "dart" && t.where === "floor" && t.asleep && t.heldBy === null &&
        typeof t.data?.bought === "string" && Number.isFinite(t.data.takenTick) && !t.data.path &&
        world.hands.left.holds !== t.id && world.hands.right.holds !== t.id &&
        handsInput?.left.holds !== t.id && handsInput?.right.holds !== t.id &&
        handsInput?.left.pendingPickup !== t.id && handsInput?.right.pendingPickup !== t.id &&
        unseenOnFloor(world, t, head, desktopFovY)) takeAway(t);
    if (!t || !t.data) continue;
    if (t.kind === "quarter" && t.where === "floor" && t.asleep && t.heldBy === null &&
        unseenOnFloor(world, t, head, desktopFovY) && abandonedQuarter(world, t, tick, handsInput)) takeAway(t);
    if (t.kind === "die" && t.where === "floor" && t.asleep && t.heldBy === null &&
        unseenOnFloor(world, t, head, desktopFovY) && fallenCompanion(world, t, tick, handsInput)) takeAway(t);
    if (t.kind === "ball" && t.where === "floor" && t.asleep && t.heldBy === null &&
        unseenOnFloor(world, t, head, desktopFovY) && abandonedBall(world, t, tick, handsInput)) takeAway(t);
    if (t.kind === "camera" && t.where === "floor" && t.asleep && t.heldBy === null &&
        unseenOnFloor(world, t, head, desktopFovY) && abandonedCamera(world, t, tick, handsInput)) takeAway(t);
    if (t.kind === "lighter" && t.where === "floor" && t.asleep && t.heldBy === null &&
        unseenOnFloor(world, t, head, desktopFovY) && abandonedLighter(world, t, handsInput)) takeAway(t);
    if (t.kind === "glass" && t.data.glassDebris && world.game.view?.stage === "none" && world.game.view.handNumber > 0) {
      const input = sight(head, desktopFovY), hands = sight(world.hands?.head, desktopFovY);
      if (input && hands) {
        const old = glassDebris(t);
        const keep = old.filter(({ p: [x, y, z], data }) => {
          const ground = y - kindOf(t.kind).size[data.tip === true ? 0 : 1] / 2;
          return !input.outside(x, ground, z, 0.24) || !hands.outside(x, ground, z, 0.24);
        });
        if (!keep.length) delete t.data.glassDebris;
        else if (keep.length < old.length) t.data.glassDebris = JSON.stringify(keep);
      }
    }
    if (t.data.broken !== true) {
      if (typeof t.data.wet0L === "number" && t.where !== "away" && world.game.view?.stage === "none" && world.game.view.handNumber > 0) {
        const input = sight(head, desktopFovY), hands = sight(world.hands?.head, desktopFovY);
        if (input && hands) tidyIntactPours(t, tick, clock.tickHz, (x, y, z, r) =>
          input.outside(x, y, z, r) && hands.outside(x, y, z, r));
      }
      if (t.kind === "glass") stepGlassReturn(world, t, tick, clock, unseenOnFloor(world, t, head, desktopFovY));
      continue;
    }
    if ("fill" in t.data && t.data.fill !== 0) t.data.fill = 0;
    const swept = t.where === "away";
    if ((swept && t.data.wetPending !== true) || t.where === "man" || t.heldBy !== null || t.data.path === true) continue;
    // Preserve every physical landing and the final ground. At rest no invisible upright collider remains.
    if (t.asleep && (t.where === "table" || t.where === "floor")) t.where = "shards";
    const since = typeof t.data.brokeTick === "number" ? tick - t.data.brokeTick : Infinity;
    if (since < Math.round(BROKEN.cleanSeconds * clock.tickHz)) continue;
    const man = glassManOf(t);
    if (!man || man !== t.owner || t.data.bought) {
      const view = world.game.view;
      if (!t.asleep || (!swept && t.where !== "shards") || !Number.isFinite(since) || view?.stage !== "none" || !(view.handNumber > 0)) continue;
      const input = sight(head, desktopFovY), hands = sight(world.hands?.head, desktopFovY);
      if (!input || !hands) continue;
      const unseen = (x: number, y: number, z: number, r: number) => input.outside(x, y, z, r) && hands.outside(x, y, z, r);
      if (!swept) {
        const ground = t.p[1] - kindOf(t.kind).size[t.data.tip === true ? 0 : 1] / 2;
        if (!unseen(t.p[0], ground, t.p[2], 0.24)) continue;
      }
      // The impact spill belongs to the pieces. A pour made on the way down may be on a different surface.
      if (tidyBrokenPours(t, input.bounded && hands.bounded, unseen)) t.where = "away";
      continue;
    }
    if (!swept) stepGlassReturn(world, t, tick, clock);
  }
};
