// VINCE TAKES THE THING AND KEEPS IT TILL THE HAND IS OVER (kit/13-SHOP.md, section 6: "Vince takes the thing out of
// the player's hand and keeps it until the hand is over"; the lead's B8118, B8145 and B8161, Dec 15, 2026).
//
// BEFORE THIS the take was a mark alone (LooseShopItem.confiscatedByVince, src/shop/engine.ts): no use of the thing
// was taken while he had it, and the thing itself stayed in the player's hand in the world.
//
// THE SHOP'S HALF. On the tick of his step 3 with a thing he can take (src/shop/temper.ts, vince_take_item) the
// order is named for ONE tick in world.shop.gone and each thing of it that is in the world in world.shop.usedUp
// beside it: the table's own words of today (src/scenes/table/bought.ts, stepBought: an order named gone goes, and a
// thing of it in a hand goes too when usedUp names it: the hand is let go). The same ids stand for that tick in
// world.shop.taken (the men's cue of the instant). While he has them a row each stands in world.shop.kept,
// `{ id, man: "Vince", since, away, source, p, slot }`: the shop's drawer shows the thing at keptAt(row, tick)
// (src/shop/kept.ts: from where it was, by his hand, to its rest on the rail at his far side) and the men's solver
// aims his hand at the same point. On the tick the hand is over
// (the game's hand_ended; coolTempersOnHandEnd gives his things back) they are said in world.shop.back, one every
// KEEP.betweenTicks ticks, each for ONE tick with the place and the speed it leaves him with: the ball's own road
// (src/shop/ballback.ts, ballBackOf: his roll over the felt where a way is free, his throw where none is).
// NOT HERE: no arm of his moves for the take or the return (the men's). A new night clears it (newKeepMemory).
import type { Thing, Vec3, World } from "../core/world";
import { ballBackOf, feltThingsOf, type BallBack, type FeltKinds } from "./ballback";
import { keptRestOf } from "./kept";
import { CUTTER, heldCutter, keptCutter } from "./stockcutter";
import { BOUGHT, hasKind, kindOf } from "../scenes/table/kinds";
import { clockNumbers } from "../core/config";
import { TABLE } from "../scenes/table/layout";
import { halfOf, headsOf, SIM, stepFreeThings, wake } from "../scenes/table/things";
import { orderUidOfThing, thingIdsOfOrder } from "./buying";
import { boughtUidOf, drawnThings, madeRowOf, MAX_DRAWN_THINGS, stableOverflow } from "./things";

/** Ticks between two things given back: no two are set in the air in one another. */
export const KEEP = { betweenTicks: 12, awayWithinTicks: 3 } as const;

/**
 * One thing he has: its id in world.things, since which tick; `away`: the table has set it away; `dueAt`: the tick it
 * is given back on. `source`: where the thing was on the tick he took it; `p`: where it rests while he has it; `slot`:
 * which place of rest (src/shop/kept.ts: keptAt(row, tick) is where it is drawn on a tick, from `source` to `p`).
 */
export interface VinceKept {
  id: string;
  man: "Vince";
  since: number;
  away: boolean;
  dueAt?: number;
  source: Vec3;
  p: Vec3;
  slot: number;
  overflow?: Overflow;
}
interface Overflow {
  id: string;
  kind: string;
  made: string;
}
export interface VinceBack extends BallBack {
  overflow?: Overflow;
  returnedAt?: number;
}

// Compare ordinary allocation with and without the physical purchase. Carry
// forward only the identity already out of view, never a drawer index. The
// purchase must win even without the player's higher grip priority.
const overflowAt = (world: Readonly<World>, id: string, taking: boolean, all = world.things.list): Overflow | undefined => {
  if (all.length <= MAX_DRAWN_THINGS || !Array.isArray(world.shop?.bought)) return;
  const uid = orderUidOfThing(id);
  const sources = all.filter(t => t?.id === id);
  const t = sources[0];
  if (!uid || !t || sources.length !== 1 || boughtUidOf(t) !== uid || t.data.path || t.data.broken ||
      t.kind === "ball" || t.kind === CUTTER) return;
  if (taking ? t.where !== "hand" || !t.heldBy || world.hands[t.heldBy]?.holds !== id
             : t.where !== "away" || t.heldBy !== null) return;
  const orders = world.shop.bought.filter(o => o?.uid === uid);
  const item = orders.length === 1 && orders[0] && BOUGHT[orders[0].item];
  if (!item || item.kind !== t.kind || !thingIdsOfOrder(uid, item.count).includes(id)) return;
  const others = drawnThings(all.filter(x => x !== t));
  if (others.length !== MAX_DRAWN_THINGS) return;
  const purchase: Thing = { ...t, where: "floor", heldBy: null };
  const winners = drawnThings(all.map(x => x === t ? purchase : x));
  if (!winners.includes(purchase)) return;
  const omitted = others.find(x => !winners.includes(x));
  if (!omitted || !stableOverflow(omitted) || all.filter(x => x?.id === omitted.id).length !== 1 ||
      world.hands.left.holds === omitted.id || world.hands.right.holds === omitted.id) return;
  if (taking) {
    const grip = drawnThings(all);
    if (!grip.includes(t) || grip.includes(omitted)) return;
  }
  return { id: omitted.id, kind: omitted.kind, made: madeRowOf(omitted)! };
};

export const stillReserved = (world: Readonly<World>, row: { id: string; overflow?: Overflow }): boolean => {
  if (!row.overflow) return false;
  const now = overflowAt(world, row.id, false);
  return !!now && now.id === row.overflow.id && now.kind === row.overflow.kind && now.made === row.overflow.made;
};
export interface KeepMemory {
  kept: VinceKept[];
  // Private history, never a draw claim or part of a kept row.
  wake?: {
    id: string; since: number; boughtAt: number; owner: Thing["owner"];
    member: Overflow; memberOwner: Thing["owner"];
    seen: number; clear: boolean;
  };
}
export const newKeepMemory = (): KeepMemory => ({ kept: [] });

// A canceled reservation stays canceled. Only watch an isolated wake: the
// same single, if still sleeping at that instant, must have remained the
// ordinary omission. No substitution on loss of ownership or a missed tick.
const observeWake = (world: Readonly<World>, tick: number, mem: KeepMemory, k: VinceKept): Overflow | undefined => {
  const prev = mem.wake;
  delete mem.wake;
  const member = prev?.member ?? k.overflow;
  const kept = vinceKeptOf(world);
  const published = kept[0];
  if (!member || mem.kept.length !== 1 || !k.away || k.man !== "Vince" || k.since >= tick ||
      kept.length !== 1 || !published?.away || published.man !== k.man ||
      published.id !== k.id || published.since !== k.since || published.slot !== k.slot ||
      world.shop.ballHeld?.length || world.shop.dartHeld?.length ||
      (world.shop as { back?: BallBack[] }).back?.length) return;
  const all = world.things.list;
  const source = all.find(t => t?.id === k.id);
  const single = all.find(t => t?.id === member.id);
  const uid = orderUidOfThing(k.id);
  const order = world.shop.bought?.find(o => o?.uid === uid);
  if (!source || !order || !single || single.kind !== member.kind || madeRowOf(single) !== member.made ||
      !finite3(single.v) || !finite3(single.w) || !finite3(single.p) ||
      single.heldBy !== null || (single.where !== "table" && single.where !== "floor") ||
      single.data.path || boughtUidOf(single) || world.hands.left.holds === k.id || world.hands.right.holds === k.id) return;
  if (prev) {
    if (published.overflow || prev.seen !== tick - 1 || prev.id !== k.id || prev.since !== k.since ||
        prev.boughtAt !== order.tick || prev.owner !== source.owner || prev.memberOwner !== single.owner) return;
  } else if (single.asleep !== false || published.overflow?.id !== member.id ||
             published.overflow.kind !== member.kind || published.overflow.made !== member.made ||
             !stableOverflow({ ...single, asleep: true })) return;

  // During motion check identity and priority only. A moving member can
  // never count as clear. Both clear observations use the actual list.
  const clear = stableOverflow(single);
  if (!clear && single.asleep !== false) return;
  const rows = clear ? all : all.map((t): Thing =>
    t === single ? { ...t, asleep: true, v: [0, 0, 0], w: [0, 0, 0] } : t);
  const now = overflowAt(world, k.id, false, rows);
  if (!now || now.id !== member.id || now.kind !== member.kind || now.made !== member.made) return;
  mem.wake = { id: k.id, since: k.since, boughtAt: order.tick, owner: source.owner,
    member: { ...member }, memberOwner: single.owner, seen: tick, clear };
  return clear && prev?.clear ? now : undefined;
};

export interface KeepOfTick {
  /** The orders named gone on this tick (world.shop.gone). */
  orders: readonly string[];
  /** The things said to the table on this tick: let go and set away (world.shop.usedUp, world.shop.taken). */
  taken: readonly string[];
  /** Given back on this tick (world.shop.back). */
  back: readonly VinceBack[];
  /** The list of what he has is other than it was. */
  changed: boolean;
}
const NO_IDS: readonly string[] = [];
const NO_BACKS: readonly BallBack[] = [];
const NOTHING: KeepOfTick = { orders: NO_IDS, taken: NO_IDS, back: NO_BACKS, changed: false };

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** The hand of his it is given back from: world.men.Vince.handR, else handL, as his own system writes them; none written: null. */
export const vinceGivingHand = (world: Readonly<World>): Vec3 | null => {
  const row = (world.men as unknown as Record<string, { handL?: unknown; handR?: unknown } | undefined> | undefined)?.Vince;
  if (!row) return null;
  if (finite3(row.handR)) return [row.handR[0], row.handR[1], row.handR[2]];
  if (finite3(row.handL)) return [row.handL[0], row.handL[1], row.handL[2]];
  return null;
};

// The ball's chest pass goes beyond the rim. For a single purchased can,
// keep the release and vertical arc; try first contacts on the player's
// half. Only the full fall, bounce AND slide can approve a velocity.
const canToss = (world: Readonly<World>, tick: number, id: string, p: Vec3, up: number, reach: NonNullable<FeltKinds["inReach"]>): Vec3 | undefined => {
  const { shop, things, hands } = world;
  const order = shop.bought?.filter(o => o?.uid === id);
  const sources = things.list.filter(t => t?.id === id || boughtUidOf(t) === id);
  const t = sources[0];
  if (orderUidOfThing(id) !== id || order?.length !== 1 || order[0]?.item !== "hairspray" ||
      sources.length !== 1 || !t || t.id !== id || boughtUidOf(t) !== id || t.kind !== "hairspray" ||
      t.data.item !== t.kind || t.data.path || t.data.tip || t.data.broken || t.where !== "away" ||
      t.heldBy !== null || t.owner !== "You" || !Array.isArray(t.q) || !(Math.abs(Math.hypot(...t.q)-1) < .001) ||
      hands?.left?.holds || hands?.right?.holds || shop.ballHeld?.length || shop.dartHeld?.length ||
      shop.serve || shop.jolt?.length || (shop as { back?: BallBack[] }).back?.length) return;

  // No prediction for active props (including those invisible to the
  // ball's lane test). Bound arbitrary rotations by half diagonals.
  const obstacles: { p: Vec3; r: number }[] = [];
  const radius = Math.hypot(...kindOf(t.kind).size)/2;
  for (const b of things.list) {
    if (!b || b.heldBy !== null || b.data?.path) return;
    if (b.where === "away") continue;
    if (!b.asleep || (b.where !== "table" && b.where !== "floor") || !hasKind(b.kind) || !finite3(b.p)) return;
    obstacles.push({ p: b.p, r: Math.hypot(...kindOf(b.kind).size)/2 });
  }
  const heads = headsOf(world.men);
  for (const h of heads) if (h) {
    if (!finite3(h.p) || !finite3(h.halfM)) return;
    obstacles.push({ p: h.p, r: Math.max(h.radiusM ?? 0, ...h.halfM) });
  }
  const clock = clockNumbers();
  const flight = (up + Math.sqrt(up*up + 2*SIM.gravity*(p[1]-TABLE.feltY-halfOf(t)))) / SIM.gravity;
  if (!(flight > .3 && flight < .9)) return;
  for (const [x,z] of [[.07,.19], [.03,.28], [-.09,.21]]) {
    const v: Vec3 = [(x-p[0])/flight, up, (z-p[2])/flight];
    const copy = structuredClone(things);
    const can = copy.list.find(b => b.id === id)!;
    can.where = "air" as Thing["where"]; // stepFreeThings changes this in place
    can.p = [...p];
    can.v = [...v];
    can.w = [0,0,0];
    wake(can);
    for (let n = 1; n <= 2*clock.tickHz; n++) {
      // Pad by a whole tick of travel, including gravity, plus 5 mm.
      const pad = radius + .005 + (Math.hypot(...can.v) + SIM.gravity/clock.tickHz)/clock.tickHz;
      const [a,b,c] = can.p;
      if (obstacles.some(o => !(Math.hypot(a-o.p[0],b-o.p[1],c-o.p[2]) > o.r+pad))) break;
      copy.happened.length = 0;
      stepFreeThings(copy, clock, tick+n, heads);
      if (copy.happened.some(e => e.what !== "landed" || e.id !== id || e.on !== "felt") ||
          can.data.tip || !finite3(can.p) || copy.list.some(o => o !== can && o.where !== "away" && !o.asleep)) break;
      if (!can.asleep) continue;
      const [u,y,w] = can.p;
      if (can.where === "table" && can.data.on === "felt" && Math.abs(y-TABLE.feltY-halfOf(can)) < 1e-6 &&
          Math.hypot(u,w)+radius+.005 < TABLE.feltRadius && w > radius &&
          reach(u,w) && reach(u-radius,w-radius) && reach(u+radius,w-radius)) return v;
      break;
    }
  }
};

/**
 * One tick of what Vince keeps. `took`: the orders (uids) or stock cutter id he asked for this tick; `handOver`: the hand's end
 * gave his things back on this tick (both the engine's). Reads the world and `mem`; writes only `mem`.
 */
export const keepStep = (world: Readonly<World>, tick: number, mem: KeepMemory, took: readonly string[], handOver: boolean, feltY: number, feltRadius: number, kinds?: FeltKinds): KeepOfTick => {
  if (mem.wake && (took.length || mem.kept.length !== 1)) delete mem.wake;
  if (took.length === 0 && mem.kept.length === 0) return NOTHING;
  const list: readonly Thing[] = Array.isArray(world.things?.list) ? world.things.list : [];
  let orders: string[] | null = null;
  let taken: string[] | null = null;
  let back: VinceBack[] | null = null;
  let changed = false;
  let fresh: Overflow | undefined;
  // What the table has set away since it was asked.
  for (const k of mem.kept) {
    const canceled = k.overflow && !stillReserved(world, k);
    if (!took.length && (canceled || mem.wake)) fresh = observeWake(world, tick, mem, k);
    if (canceled) {
      delete k.overflow;
      changed = true;
    }
    if (k.away) continue;
    const t = list.find((x) => x && x.id === k.id);
    if (t && t.where === "away" && (k.id !== CUTTER || keptCutter(world, k.since) === t)) {
      k.away = true;
      changed = true;
    }
  }
  for (const uid of took) {
    if (typeof uid !== "string") continue;
    const stock = uid === CUTTER ? heldCutter(world) : undefined;
    for (const t of list) {
      // Every thing of the order that is in the world: one away already (a stuck dart, a launched rocket) is not his to take.
      if (!t || t.where === "away" || mem.kept.some((k) => k.id === t.id)) continue;
      if (uid === CUTTER ? t !== stock : t.id === CUTTER || t.kind === CUTTER || t.data?.bought !== uid) continue;
      // The first place of rest none of his things has.
      let slot = 0;
      while (mem.kept.some((k) => k.slot === slot)) slot++;
      const rest = keptRestOf(slot, feltY);
      const row: VinceKept = { id: t.id, man: "Vince", since: tick, away: false, source: finite3(t.p) ? [t.p[0], t.p[1], t.p[2]] : rest, p: rest, slot };
      const overflow = overflowAt(world, t.id, true);
      if (overflow) row.overflow = overflow;
      mem.kept.push(row);
      (taken ??= []).push(t.id);
      if (uid !== CUTTER && !(orders ??= []).includes(uid)) orders.push(uid);
      changed = true;
    }
  }
  // The hand is over: each is due, one every KEEP.betweenTicks ticks, the oldest first.
  if (handOver) {
    let n = 0;
    for (const k of mem.kept) if (k.dueAt === undefined) k.dueAt = tick + n++ * KEEP.betweenTicks;
  }
  for (let i = 0; i < mem.kept.length; i++) {
    const k = mem.kept[i]!;
    if (k.id === CUTTER && !k.away && tick - k.since > KEEP.awayWithinTicks) {
      mem.kept.splice(i--, 1);
      changed = true;
      continue;
    }
    if (k.dueAt === undefined || tick < k.dueAt) continue;
    if (!k.away) {
      // Asked of the table a tick or two ago: it is given back once it is away. One the table never took is dropped.
      if (tick - k.since <= KEEP.awayWithinTicks) continue;
      mem.kept.splice(i--, 1);
      changed = true;
      continue;
    }
    mem.kept.splice(i--, 1);
    changed = true;
    const hand = vinceGivingHand(world);
    const overflow = k.overflow ?? fresh;
    delete mem.wake;
    const continuity = overflow ? { overflow, returnedAt: tick } : {};
    // His system writes no hand (a world without the men): it comes down on the felt before the player.
    if (hand === null) {
      (back ??= []).push({ id: k.id, p: [0, feltY + 0.15, feltRadius * 0.4], v: [0, 0, 0], ...continuity });
      continue;
    }
    const { p, v, how } = ballBackOf("Vince", hand, feltY, feltRadius, kinds ? feltThingsOf(world, k.id, feltY, feltRadius, kinds) : [], kinds?.inReach);
    const toss = how === "throw" && kinds?.inReach && !back && !mem.kept.length &&
      feltY === TABLE.feltY && feltRadius === TABLE.feltRadius ? canToss(world, tick, k.id, p, v[1], kinds.inReach) : undefined;
    (back ??= []).push({ id: k.id, p, v: toss ?? v, ...continuity });
  }
  return taken === null && back === null && !changed ? NOTHING : { orders: orders ?? NO_IDS, taken: taken ?? NO_IDS, back: back ?? NO_BACKS, changed };
};

/** What he has, as the world keeps it (world.shop.kept; absent while he has nothing). */
export const vinceKeptOf = (world: Readonly<World>): readonly VinceKept[] => {
  const rows = (world.shop as unknown as { kept?: unknown } | undefined)?.kept;
  return Array.isArray(rows) ? (rows as VinceKept[]) : [];
};
