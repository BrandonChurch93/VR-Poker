// MONEY (kit/03-METHOD.md, Cards and money; settled S10): banded stacks and rolls. What a stack and a roll
// are worth is the config's (game.stackValue, game.rollValue) and is never written on the thing. A stack
// that is pushed drags over the felt and stops like paper: its slowing is the stack's own drag (kinds.ts)
// times gravity, so from a hand's push it stops within a few centimetres. Money moved by the game (a man's
// bet, the pot to the winner) goes along a computed path, as a dealt card does.
import type { ClockNumbers } from "../../core/tick";
import type { Quat, Thing, ThingsSlice } from "../../core/world";
import type { ManName, SeatName } from "../../game/events";
import { config } from "../../core/config";
import { valueAt } from "../../core/random";
import { LINE, RESERVE, REST_CLEAR_M, SEATS, TABLE, moneySpots, pileSpots, type Flat } from "./layout";
import { footprintOf, gapBetween } from "./landing";
import { kindOf, qLying, yawOf } from "./kinds";
import { isLow, layAt, makeThing, stacksMeet } from "./things";
import { clearPathBend, holdPointOf, PATH, pathAt, pathEnd, startPath } from "./cards";
import { ownBreakIsByHand, stampGroup, stampMove, stampTop, STEPS, unstampMove, type MoveBy, type OwnBreakShape } from "./handsteps";
import { hyp2 } from "./hyp";
import { HEAP, HEAP_PLACES, HEAP_SEARCH, KEYS_PLACE, NO_KEYS_PLACE, inHeapRoom, rankingCardOutline, restsOn, searchedPlace, stackOutline, type HeapPiece } from "./potheap";

const game = config.game;

export const isMoney = (t: Thing): boolean => t.kind === "stack" || t.kind === "roll";
/** What a thing is worth in stacks: a roll is game.rollValue / game.stackValue of them. */
export const stacksWorth = (t: Thing): number => (t.kind === "stack" ? 1 : t.kind === "roll" ? game.rollValue / game.stackValue : 0);
export const dollarsWorth = (t: Thing): number => stacksWorth(t) * game.stackValue;

/** Where a piece of money is in the game: in a seat's "pile", in the "pot", or "gone" (a roll that was broken). */
export type MoneySpot = "pile" | "pot" | "gone";
export const moneySpotOf = (t: Thing): MoneySpot => t.data.spot as MoneySpot;
/**
 * A roll the game has broken, from that tick until it is out of the world: no money of anyone's and no hand's to
 * take (the lead's B8733, Dec 16, 2026: "a surrendered roll cannot be picked up from the moment it is committed
 * through removal"). MEASURED before, tests/table.rollbreak case 6, the table's own input of a hand closing on it:
 * it was held on 60 of 120 ticks and never went away, a roll worth nothing left in the world.
 */
export const isBrokenRoll = (t: Readonly<Thing> | undefined | null): boolean => !!t && t.kind === "roll" && t.data?.spot === "gone";
export const moneyOf = (things: ThingsSlice, seat: SeatName): Thing[] => things.list.filter((t) => isMoney(t) && t.owner === seat && moneySpotOf(t) === "pile");
export const potOf = (things: ThingsSlice): Thing[] => things.list.filter((t) => isMoney(t) && moneySpotOf(t) === "pot");
export const worthOf = (list: readonly Thing[]): number => list.reduce((sum, t) => sum + stacksWorth(t), 0);

/**
 * The order a heap is taken apart in: a piece comes before every piece it lies on. One on its way lies on all
 * that lie, a later one on an earlier; of those that lie, the higher first. Fewer than all the pot's pieces
 * chosen in this order leave none over a gap. MEASURED before it, night.first seed 5: the one stack slid back
 * at tick 48064 was the floor's, chosen by its id, and three lay on over its place, the lowest 6 mm up.
 */
export const fromTheTop = (a: Thing, b: Thing): number => {
  const lands = (t: Thing): number => (t.data.path === true ? Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide) : -1);
  return lands(b) - lands(a) || b.p[1] - a.p[1];
};

/** True when a place is past the line: nearer the table's centre than the stitched ring. The same rule for every seat. */
export const isPastTheLine = (at: Flat): boolean => hyp2(at[0], at[1]) < LINE.radius;

/**
 * True when a place is across ONE seat's line from that seat: inside the ring, or beyond the table's centre
 * from the seat (the far half of the felt). What lies beside the ring on the seat's own half (his money,
 * his glass) has not crossed. This is the rule the count of "what crossed the line" uses, and the one the
 * hands unit's stand-in used for the player. By it T's discard pile lies across the line of the player and
 * of Vince, and on the own half of Sal (he deals; the pile is by his deck) and of Donnie.
 */
export const isPastLineOf = (seat: SeatName, at: Flat): boolean => {
  if (hyp2(at[0], at[1]) < LINE.radius) return true;
  const f = SEATS[seat].facing;
  return -f[0] * at[0] - f[1] * at[1] < 0;
};

const STACK = kindOf("stack");
const ROLL = kindOf("roll");
const GLASS = kindOf("glass");

/**
 * A tumbler can stand between a pile and the pot. Take only a blocked throw around
 * it, not above the stacks following it. Plan once, after the delay and the landing
 * place are known: picking up the tumbler in mid-throw cannot jerk the cash back.
 */
const clearStandingGlasses = (things: ThingsSlice, t: Thing): void => {
  if (t.kind !== "stack") return;
  const d = t.data;
  const x = Number(d.fromX), z = Number(d.fromZ);
  const dx = Number(d.toX) - x, dz = Number(d.toZ) - z;
  const far2 = dx * dx + dz * dz;
  if (far2 < 1e-12) return;
  const hx = STACK.size[0] / 2, hz = STACK.size[2] / 2, corner = hyp2(hx, hz);
  const radius = GLASS.size[0] / 2;
  const stands = (g: Thing) => g.kind === "glass" && g.where === "table" && g.heldBy === null && !g.data.path && !g.data.tip;
  // Cheap rejection for the many unobstructed pushes. Check *all* standing glasses
  // on a detour, even ones outside the original throw's envelope.
  if (!things.list.some(g => {
    if (!stands(g)) return false;
    const vx = g.p[0] - x, vz = g.p[2] - z;
    const u = Math.max(0, Math.min(1, (vx * dx + vz * dz) / far2));
    return hyp2(vx - u * dx, vz - u * dz) <= radius + corner;
  })) return;
  const glasses = things.list.filter(stands);
  const first = Number(d.pathT0), last = pathEnd(t);
  // The path as stepped, including the skid. Check the rotating rectangle at
  // subinterval midpoints, dilated by a bound on every corner's displacement.
  const blocked = (margin: number): Thing | "step" | null => {
    let p = pathAt(things.list, t, first).p, angle = Number(d.fromYaw);
    for (let tick = first + 1; tick <= last; tick++) {
      const at = pathAt(things.list, t, tick);
      const vx = at.p[0] - p[0], vy = at.p[1] - p[1], vz = at.p[2] - p[2];
      const yaw = yawOf(at.q), diff = yaw - angle, turn = Math.atan2(Math.sin(diff), Math.cos(diff));
      const horizontal = hyp2(vx, vz);
      if (margin && hyp2(horizontal, vy) > STEPS.stepMostM) return "step";
      const travel = horizontal + corner * Math.abs(turn);
      for (const g of glasses) {
        const half = (GLASS.size[1] + STACK.size[1]) / 2 + margin;
        const gx = g.p[0] - p[0], gz = g.p[2] - p[2];
        if (Math.min(p[1], at.p[1]) > g.p[1] + half || hyp2(gx, gz) > radius + margin + corner + horizontal) continue;
        const n = Math.max(1, Math.ceil(travel / 0.001));
        for (let j = 0; j < n; j++) {
          const u = (j + 0.5) / n;
          if (Math.abs(p[1] + u * vy - g.p[1]) > half + Math.abs(vy) / (2 * n)) continue;
          const a = angle + turn * u, c = Math.cos(a), s = Math.sin(a);
          const rx = gx - vx * u, rz = gz - vz * u;
          if (hyp2(Math.max(0, Math.abs(c * rx - s * rz) - hx),
            Math.max(0, Math.abs(s * rx + c * rz) - hz)) <= radius + margin + travel / (2 * n)) return g;
        }
      }
      p = at.p;
      angle = yaw;
    }
    return null;
  };
  const obstacle = blocked(0);
  if (!obstacle || obstacle === "step") return;
  const along = Math.abs(dx) >= Math.abs(dz) ? 0 : 2;
  const span = along === 0 ? dx : dz;
  const cross = (obstacle.p[along] - (along === 0 ? x : z)) / span;
  const side = along === 0 ? z + dz * cross - obstacle.p[2] : x + dx * cross - obstacle.p[0];
  const distance = Math.abs(span);
  const before = distance * Math.max(0, Math.min(1, cross)), after = distance - before;
  // One common offset for the parallel pieces of a payout. A bet going the
  // other way need only move its near corner past the rim at the crossing.
  const needed = Math.max(REST_CLEAR_M, radius + corner + 0.023 - Math.abs(side));
  const shift = moneySpotOf(t) === "pile" ? PATH.slideM : needed;
  const sign = side < 0 ? -1 : 1;
  d.bendAxis = along;
  for (const width of [2 * radius, radius, 0]) {
    d.bendIn = Math.max(Math.min(distance / 3, 0.025), before - width);
    d.bendOut = Math.max(Math.min(distance / 3, 0.025), after - width);
    for (const amount of [shift, needed, needed + radius, -Math.abs(side) - corner - radius - 0.023]) {
      d.bendM = sign * amount;
      if (!blocked(REST_CLEAR_M)) return;
    }
  }
  // Never substitute an unchecked detour or change who gets paid and when.
  clearPathBend(t);
};
/**
 * How far from a pile's own spot the next stack may lie, any way, so a pile looks set down by a hand and not
 * ruled. 3 mm in a round (Dec 15, 2026; before, 4 mm each way, 5.7 at the corners): the player's two piles
 * have 7 mm of room about them between his keys, his cards, his roll and the felt's edge (layout.ts).
 */
const PILE_SCATTER_M = 0.003;

/**
 * The spot of a seat's pile where the next stack goes: the lowest of its open piles. T's two are always open;
 * a reserve pile (layout.ts, RESERVE) is open once every pile before it holds RESERVE.openAt stacks, and only
 * while it holds a stack or its place on the rail is free of everything else that lies there. With all open
 * piles as high as one another, the first. (Before: the lower of T's two, however high: Donnie's 80 stacks
 * stood 40 to a pile, 240 mm.) No stack is refused or put away: with no reserve place free, T's two grow.
 */
const nextPile = (things: ThingsSlice, seat: SeatName): number => {
  const spots = pileSpots(seat);
  const mine = moneyOf(things, seat);
  const counts = spots.map((_, i) => mine.filter((t) => t.kind === "stack" && t.data.pile === i).length);
  let least = 0;
  for (let i = 1; i < counts.length; i++) {
    if (i >= 2) {
      let full = true;
      for (let k = 0; k < i; k++) if (counts[k] < RESERVE.openAt) full = false;
      if (!full) break;
      if (counts[i] === 0 && !reserveFree(things, seat, i)) continue;
    }
    if (counts[i] < counts[least]) least = i;
  }
  return least;
};
/** Is a reserve pile's place free: nothing at rest on the table within REST_CLEAR_M of its outline? */
const reserveFree = (things: ThingsSlice, seat: SeatName, pile: number): boolean => {
  const spot = pileSpots(seat)[pile];
  const own = cornersAt(spot.at, spot.yaw);
  for (const g of things.list) {
    if (!g || g.where !== "table" || g.heldBy !== null) continue;
    if (hyp2(g.p[0] - spot.at[0], g.p[2] - spot.at[1]) > 0.3) continue;
    const theirs = footprintOf(g);
    if (theirs.length > 0 && gapBetween(own, theirs) < REST_CLEAR_M) return false;
  }
  return true;
};
/**
 * THE HALF TURN OF THE PLAYER'S STACKS (the lead's B4436 (1) and B4459 (1), Dec 8, 2026). In the built files
 * the band on the stack's long side whose way out is the stack's own +z does not stand under the band on its
 * top: its colour stands in two patches beside a bare strip (MEASURED, tests/table.stackband.test.ts: share
 * of the top band's run 0.114 on film and 0.000 on rough; on the -z side 1.000 and 0.944). At T's turns the
 * player's piles show his seat that +z side. One blind reader of a sheet measured on the approved picture
 * R5 H5 the side band straight under the top band (0.92). So a stack laid at the player's piles is laid half
 * a turn round about its own upright axis and shows the seat its -z side. Its place and its outline are those
 * of before: the outline is a rectangle about its own middle. T's places in layout.ts stay as read from T.
 * The three men's piles are laid as before: their fault is the built file's and is mended there (the lead:
 * a turn would only hide it from the seat). With the turn the bill on the top turns half a turn too; the
 * approved picture does not tell its way up (the same reader: no letter can be read in it). Headset: UNKNOWN.
 */
const HALF_TURN: Record<SeatName, number> = { You: Math.PI, Sal: 0, Vince: 0, Donnie: 0 };
/** The turn of a seat's pile as its stacks are laid: T's turn of the spot and the half turn above. Given in two places: the piles here, and a stack's home (queries.ts, homeOf). */
export const pileTurnOf = (seat: SeatName, pile: number): number => pileSpots(seat)[pile].yaw + HALF_TURN[seat];
/** The four corners of a stack lying at a spot, seen from above (the kind's box, turned as `qLying` turns it). */
const cornersAt = (at: Flat, yaw: number): Flat[] => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const hx = STACK.size[0] / 2;
  const hz = STACK.size[2] / 2;
  return [[hx, hz], [hx, -hz], [-hx, -hz], [-hx, hz]].map(([x, z]) => [at[0] + x * c + z * s, at[1] - x * s + z * c] as Flat);
};
/**
 * THE WAY A SEAT'S TWO PILES ARE APART (the lead's B8025 item 4 (i), Dec 15, 2026: no pile stands in another).
 * Of the four sides of the two spots' outlines, the one across which the two lie furthest apart: its way out,
 * from pile 0 to pile 1, and the gap across it, metres (under 0: the spots' outlines meet). A stack's scatter
 * about its spot never goes against this way (`pileAt`), so the piles are never nearer than the spots are,
 * but for the stack's own small turn. MEASURED before, T's spots as read (tests/table.pilesapart, night.first
 * seed 2): 112 pairs of stacks of one seat at rest in one another, at every seat, from the first tick on.
 */
export const pilesApart = (seat: SeatName): { way: Flat; gapM: number } => {
  const spots = moneySpots(seat).stacks;
  const a = cornersAt(spots[0].at, spots[0].yaw);
  const b = cornersAt(spots[1].at, spots[1].yaw);
  let best: { way: Flat; gapM: number } = { way: [0, 0], gapM: -Infinity };
  for (const poly of [a, b]) {
    for (let i = 0; i < 2; i++) {
      const ex = poly[i + 1][0] - poly[i][0];
      const ez = poly[i + 1][1] - poly[i][1];
      const len = hyp2(ex, ez);
      for (const sign of [1, -1]) {
        const way: Flat = [(sign * ez) / len, (-sign * ex) / len];
        const gapM = Math.min(...b.map((p) => p[0] * way[0] + p[1] * way[1])) - Math.max(...a.map((p) => p[0] * way[0] + p[1] * way[1]));
        if (gapM > best.gapM) best = { way, gapM };
      }
    }
  }
  return best;
};
const pileAt = (seat: SeatName, pile: number, n: number): { at: Flat; yaw: number } => {
  const spot = pileSpots(seat)[pile];
  let dx = (valueAt(config.seed, pile, n, 1) - 0.5) * 2 * PILE_SCATTER_M;
  let dz = (valueAt(config.seed, pile, n, 2) - 0.5) * 2 * PILE_SCATTER_M;
  // No further than PILE_SCATTER_M any way (a round scatter, not a square one: the corners were 5.7 mm out).
  const out = hyp2(dx, dz);
  if (out > PILE_SCATTER_M) {
    dx *= PILE_SCATTER_M / out;
    dz *= PILE_SCATTER_M / out;
  }
  // The scatter never goes towards the seat's other pile: its part along the piles' parting way is turned round.
  // (A reserve pile lies alone on the rail: its scatter is as drawn.)
  const { way } = pilesApart(seat);
  const along = pile >= 2 ? 0 : (dx * way[0] + dz * way[1]) * (pile === 0 ? 1 : -1);
  if (along > 0) {
    dx -= 2 * along * way[0] * (pile === 0 ? 1 : -1);
    dz -= 2 * along * way[1] * (pile === 0 ? 1 : -1);
  }
  return { at: [spot.at[0] + dx, spot.at[1] + dz], yaw: pileTurnOf(seat, pile) + (valueAt(config.seed, pile, n, 3) - 0.5) * 0.08 };
};

/**
 * Where the next stack that comes to a seat's piles goes, and in which pile: the `n`-th of one move (as `potTo`
 * counts them). For money that changes seats outside the pot (owed.ts).
 */
export const nextPilePlace = (things: ThingsSlice, seat: SeatName, n: number): { pile: number; at: Flat; yaw: number } => {
  const pile = nextPile(things, seat);
  const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
  return { pile, at: spot.at, yaw: spot.yaw };
};

/** Sets a seat's money down at T's places: the stacks in two piles, the rolls standing beside them. */
export const makeMoney = (things: ThingsSlice, seat: SeatName, stacks: number, rolls: number) => {
  for (let n = 0; n < stacks; n++) {
    const pile = nextPile(things, seat);
    const made = things.made[`stack.${seat}`] ?? 0;
    things.made[`stack.${seat}`] = made + 1;
    const spot = pileAt(seat, pile, made);
    const t = makeThing(things, "stack", [spot.at[0], TABLE.feltY, spot.at[1]], { id: `stack.${seat}.${made}`, owner: seat, data: { spot: "pile", pile } });
    // Laid by the rule every flat thing rests by: on the felt and on whatever stacks already lie under its middle.
    layAt(things, t, spot.at[0], spot.at[1], qLying(spot.yaw));
  }
  const rollSpot = moneySpots(seat).roll;
  for (let n = 0; n < rolls; n++) {
    const made = things.made[`roll.${seat}`] ?? 0;
    things.made[`roll.${seat}`] = made + 1;
    makeThing(things, "roll", [rollSpot.at[0] + n * (ROLL.size[0] + 0.004), TABLE.feltY + ROLL.size[1] / 2, rollSpot.at[1]], {
      id: `roll.${seat}.${made}`,
      owner: seat,
      data: { spot: "pile", pile: -1 },
    });
  }
};

/**
 * THE POT'S PLACES ARE THE HEAP'S ROW (the lead's B8037 item 4, Dec 15, 2026; potheap.ts has the rules and
 * pot-heap.json the row). Before (B8025 item 4 (i)) the pot was four squared piles round the middle, a piece
 * on what lay under its MIDDLE: 0 pairs in one another, and the lead on the picture: "four squared piles read
 * tidier than T, whose pot is a loose heap". Now a pot stack rests on the highest pot stack its OUTLINE lies
 * over (things.ts, `stacksMeet`), so the n-th piece may lie anywhere across the ones before it: the n-th place
 * of the row, the same on every night; after the row's last place the first again, on top.
 */
export const potPlace = (n: number): { at: Flat; yaw: number } => {
  const place = HEAP_PLACES[Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)) % HEAP_PLACES.length]!;
  return { at: [place.at[0], place.at[1]], yaw: place.yaw };
};

/** New stacks for a seat, brought into the world through its own hand (a man pulls out more money; Sal breaks a roll). */
export const bringStacks = (things: ThingsSlice, seat: SeatName, from: SeatName, count: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind">, at?: Readonly<[number, number, number]>, column?: number): Thing[] => {
  const out: Thing[] = [];
  // (`at`: where his hand has them from instead of his hold point: the place of a roll he breaks himself; B9047.)
  const hold = at ?? holdPointOf(from);
  for (let n = 0; n < count; n++) {
    const pile = column ?? nextPile(things, seat);
    const made = things.made[`stack.${seat}`] ?? 0;
    things.made[`stack.${seat}`] = made + 1;
    const spot = pileAt(seat, pile, made);
    const t = makeThing(things, "stack", [hold[0], hold[1], hold[2]], { id: `stack.${seat}.${made}`, owner: seat, where: "man", data: { spot: "pile", pile } });
    startPath(t, spot.at, qLying(spot.yaw), tick, clock, { delayTicks: 1 + n * 4, waitsWith: "man", ...(by ? { by: { ...by, nth: n, of: count } } : {}) });
    out.push(t);
  }
  if (by) stampTop(out);
  return out;
};

/**
 * Writes on a stamped piece that it is of a man's own break (handsteps.ts, HandMove `ownBreak`, `ownRoll`,
 * `ownLying`): the break's tick, where the roll lay, and how many stacks of his lay in his piles on that tick.
 * `lieAt` (HandMove `ownLieAt`; the lead's B9601, Dec 16, 2026): where the first of those stacks lay, or null with
 * none lying. Read by a giver alone; the table reads it nowhere.
 */
const markOwn = (t: Thing, tick: number, lay: Readonly<[number, number, number]>, lying: number, lieAt: Readonly<[number, number, number]> | null): void => {
  t.data.mvOwn = tick;
  t.data.mvOwnX = lay[0];
  t.data.mvOwnY = lay[1];
  t.data.mvOwnZ = lay[2];
  t.data.mvOwnLying = lying;
  if (lieAt && lieAt.every((v) => Number.isFinite(v))) {
    t.data.mvOwnLieX = lieAt[0];
    t.data.mvOwnLieY = lieAt[1];
    t.data.mvOwnLieZ = lieAt[2];
  }
};
/** What `markOwn` wrote of where his first lying stack lay, read back off a piece (null: none was written). */
const ownLieOf = (t: Readonly<Thing>): [number, number, number] | null =>
  typeof t.data.mvOwnLieX === "number" && typeof t.data.mvOwnLieY === "number" && typeof t.data.mvOwnLieZ === "number" ? [t.data.mvOwnLieX, t.data.mvOwnLieY, t.data.mvOwnLieZ] : null;

/** A roll is broken into stacks: the roll goes to the dealer's hand and out of the game, the stacks come from it. */
export const breakRoll = (things: ThingsSlice, seat: SeatName, tick: number, clock: ClockNumbers, forPush?: Pick<MoveBy, "seat" | "kind"> & { shape: Omit<OwnBreakShape, "worth" | "rollAt"> }, wholePrice = false): Thing[] => {
  const rolls = moneyOf(things, seat).filter((t) => t.kind === "roll");
  // WHICH ROLL OF THE PLAYER'S (the game says only that one is broken): one that lies past his line (the one he
  // pushed) before one that lies at his place, and either before one in his hand or on a way (the lead's B8259:
  // "don't steal held cash"); with none that lies, the first, as before. Before: the first made, wherever it was.
  const lies = (t: Thing): boolean => t.where === "table" && t.heldBy === null && t.data.path !== true;
  const roll = seat === "You" ? (rolls.find((t) => lies(t) && isPastLineOf(seat, [t.p[0], t.p[2]])) ?? rolls.find(lies) ?? rolls[0]) : rolls[0];
  if (!roll) return [];
  const worth = stacksWorth(roll);
  roll.data.spot = "gone";
  const breaker: SeatName = seat === "You" ? (game.dealer as SeatName) : seat;
  const hold = holdPointOf(breaker);
  // A MAN'S OWN ROLL, BROKEN FOR A PUSH OF HIS, IS HIS HAND'S MOVE WHERE A GIVER'S OWNER HAS REGISTERED IT (the lead's
  // B9038 and B9047, Dec 16, 2026: "three hidden placeholders can't appear at his hand while spent roll still drawn
  // nor jump 264 mm across a puppet step ... no double display / honest accounting, no clock or threshold
  // relaxation"; "roll_in, 2 change_out, 3 mvFromHand from actual roll; one other stack stays live until touch").
  // MEASURED before (the wrist's builder's trace, night.first seed 2, Vince's raise sent 32284; the same raise on
  // tests/table.awardride SEED=2, sent 32283): nothing of his break is stamped. The roll goes to his hold point
  // alone until +31; the five stacks are made at his hold point, 264 mm from where the roll lay, their ways from +1,
  // +5, +9, +13, +17; the push stamps three of them from there, the other two fly to his piles alone from +13, +17.
  // NOW, for a registered seat and kind (handsteps.ts, registerOwnBreak; with none registered all is as before): the
  // roll is stamped "roll_in" as HIS OWN move from where it lies, its way waiting as the dealer's does, so it lies
  // there until his hand's touch and is away after that hand's let go (rollways.ts); the stacks are made in his
  // hand AT THE ROLL'S PLACE, stamped "change_out" as his own from there, not out until his hand's touch; all carry
  // the break's tick (`mvOwn`). The push then takes its stacks of them as it did (pushToPot). No amount, owner,
  // spot, id or tick of the game is touched.
  if (seat !== "You" && forPush && forPush.seat === seat && roll.where === "table" && roll.heldBy === null && roll.data.path !== true && ownBreakIsByHand(seat, forPush.kind, { ...forPush.shape, worth, rollAt: [roll.p[0], roll.p[1], roll.p[2]] })) {
    const lay: [number, number, number] = [roll.p[0], roll.p[1], roll.p[2]];
    const self = seat as ManName;
    startPath(roll, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away", delayTicks: rollInWaitTicks(clock), by: { seat: self, kind: "roll_in", nth: 0, of: 1 } });
    const own = bringStacks(things, seat, breaker, worth, tick, clock, { seat: self, kind: "change_out" }, lay);
    for (const t of [roll, ...own]) {
      markOwn(t, tick, lay, forPush.shape.lying, forPush.shape.lyingAt[0] ?? null);
      t.data.brokeAt = tick;
    }
    return own;
  }
  // THE PLAYER'S ROLL IS BROKEN BY THE DEALER'S HAND (the lead's B8694, Dec 16, 2026). The roll and its change are
  // the dealer's moves, written on them (handsteps.ts, "roll_in" and "change_out"): the roll lies where it lay
  // until his hand is at it and is out of the game when that hand lets it go (rollways.ts); the stacks are not
  // out until his hand brings them (`mvFromHand`). The game's tick, the counts and the owners are as before: the
  // roll is no money of the player's from this tick, the stacks are his from this tick. With no hand's steps for
  // them (no man built, an action of his that does not come) they go as before, the roll `ROLL_IN_WAIT` later.
  // THE ROLL IN THE PLAYER'S HAND WHEN A PAYMENT OF HIS BREAKS IT (the lead's B8733, Dec 16, 2026: "remove only that
  // roll's hold and start the transfer immediately at its last held transform, no wait, no duplicate and no grab
  // from the other hand ... [do not] mask the lost contact as a reach"). It leaves his hand on this tick from where
  // he held it and goes to the dealer's hold alone: it is not written as the dealer's hand's move, since no hand of
  // his is at it there, and it does not wait for one. Its change is the dealer's as ever. MEASURED before,
  // tests/table.rollbreak case 5: its way began 5 ticks later, the roll standing in the air where his hand had been.
  // SINCE THE LEAD'S B8953 AND B8958 (Dec 16, 2026: "genuine handoff to Sal or require release before he takes it",
  // "no detaching cash from someone still holding it") THAT IS NO LONGER SO. The roll he holds STAYS in his hand on
  // this tick, held and carried as before, no way begun: it is written as the dealer's hand's move from where he
  // holds it (`handOff`, this tick), and rollways.ts (handOffHeldRolls) gives it to the dealer's hand on that
  // hand's touch tick if it is still there, or sends it alone once the player has let it go himself. It is no
  // money of his from this tick and no hand can take it anew (isBrokenRoll), as before; the counts are the game's.
  const inHisHand = roll.heldBy !== null || roll.where === "hand";
  const by = seat === "You" && breaker !== "You" ? (breaker as ManName) : null;
  if (inHisHand && seat === "You") {
    if (by) stampMove(roll, { seat: by, kind: "roll_in", nth: 0, of: 1 }, tick);
    else unstampMove(roll);
    roll.data.handOff = tick;
    // Whose hand it is for, kept through a stamp taken off (rollways.ts: a miss, and the stamp anew; B8982).
    if (by) roll.data.handOffBy = by;
  } else startPath(roll, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away", ...(by ? { delayTicks: rollInWaitTicks(clock), by: { seat: by, kind: "roll_in" as const, nth: 0, of: 1 } } : {}) });
  // A single physical column at the first clear pile; the normal stamp, scatter, timing and ownership apply.
  const column = wholePrice && seat === "You" && by && rolls.length === 1 && !moneyOf(things, seat).length &&
    roll.where === "table" && roll.heldBy === null && !isPastLineOf(seat, [roll.p[0], roll.p[2]]) &&
    reserveFree(things, seat, 0) ? 0 : undefined;
  const change = bringStacks(things, seat, breaker, worth, tick, clock, by ? { seat: by, kind: "change_out" } : undefined, undefined, column);
  // Which break each piece is of (handsteps.ts, breakOf: one "break a roll" of his is one roll's; B8788).
  if (by) for (const t of [roll, ...change]) t.data.brokeAt = tick;
  return change;
};

/**
 * How long the world's way of a roll the dealer breaks waits before it begins, in ticks: one tick more than the
 * stamp waits for his action (index.ts gives `stampMen` a puppet step), so the way has not begun when the stamp is
 * written and rollways.ts can set it by his hand.
 */
export const rollInWaitTicks = (clock: ClockNumbers): number => Math.ceil(clock.tickHz / clock.puppetStepHz) + 1;

/** The stamp of a stack of a roll's change that is not out of the dealer's hand yet, to be written again on a new way of it. */
const changeByOf = (t: Readonly<Thing>): MoveBy | undefined =>
  t.kind === "stack" && t.where === "man" && t.data.path === true && t.data.mvKind === "change_out" && typeof t.data.mvSeat === "string"
    ? { seat: t.data.mvSeat as ManName, kind: "change_out", nth: Number(t.data.mvNth), of: Number(t.data.mvOf) }
    : undefined;

/**
 * A seat puts `stacks` in the pot (a man's ante, bet, call or raise): they go from the top of his piles to
 * the middle along a computed path. If he has too few loose stacks a roll of his is broken first, and if
 * he still has too few he pulls out more: the table shows what the game says, it does not decide it.
 */
export const pushToPot = (things: ThingsSlice, seat: SeatName, stacks: number, tick: number, clock: ClockNumbers,
  by?: Pick<MoveBy, "seat" | "kind">, match?: { forKeys: true }): Thing[] => {
  const loose = () => moneyOf(things, seat).filter((t) => t.kind === "stack");
  // (A man's own break for this push may be his hand's move: breakRoll, `forPush`; B9047. `ownLay`: where that roll lay.)
  let ownLay: [number, number, number] | null = null;
  let ownLying = 0;
  let ownLie: [number, number, number] | null = null;
  while (loose().length < stacks && moneyOf(things, seat).some((t) => t.kind === "roll")) {
    const has = loose();
    const lying = has.filter((t) => !onItsWay(t));
    // Match only the break predicate. Don't add anything to the move stamped on the money.
    const made = breakRoll(things, seat, tick, clock, by ? { ...by, shape: {
      ...match, stacks, lying: lying.length, loose: has.length, lyingAt: lying.map((t) => [t.p[0], t.p[1], t.p[2]]),
    } } : undefined);
    if (made[0] && made[0].data.mvOwn === tick) {
      // (With two rolls broken for one push, of the last, as the roll's place is.)
      ownLay = [Number(made[0].data.mvOwnX), Number(made[0].data.mvOwnY), Number(made[0].data.mvOwnZ)];
      ownLying = Number(made[0].data.mvOwnLying);
      ownLie = ownLieOf(made[0]);
    }
  }
  // What he has too few of he pulls out, as before; the game's own top up of this step is in the world already.
  const pulled = loose().length < stacks ? bringStacks(things, seat, seat, stacks - loose().length, tick, clock) : [];
  // A PUSH TAKES WHAT LIES, AND AFTER A TOP UP WHAT THE TOP UP LAID (the lead's B8233 and B8244, Dec 15, 2026).
  // Until this it took the highest of all his stacks, and one not yet on his pile is the highest: at his hold
  // point. MEASURED before, a made world, 15 stacks lying and a top up of 20 with an ante of 4 on one step: the
  // ante took the top up's first four where they were made, so they went from the top up's hand to the pot and
  // the ante's own clip pushed nothing; and (the joiner's 71881adb205b, night.later of seed 1987) a stack
  // thrown at Vince and going down to his pile was taken by his ante 35 ticks before it lay there.
  //   - With no top up of his under way: from the top of the stacks that LIE, the highest first; one on its
  //     way (`onItsWay`) only when too few lie, and those at once from where they are, as before.
  //   - With a top up of his under way (`toppingUp`): the top of his piles as they WILL lie, which is the top
  //     up's last stacks first and then what lies, the highest first. Each is the pot's from this tick (its
  //     spot, its owner, the counts) and goes to the pot when the top up is over (`stepPotWaits`): it is laid
  //     on his pile with the top up and pushed from there by the push's own hand.
  //   - A stack that is his by count and not on his pile yet (`potThen`: his share of a pot pushed while it still
  //     waited on another seat's top up, `potTo`) is taken last of all, when nothing else of his is left, and
  //     is then the pot's again where it is: it goes on waiting as the payment it was (`sendBackToItsPush`).
  //   - A MAN'S PUSH IS FROM WHERE ONE HAND IS (the lead's B8338, Dec 16, 2026: "real bone contact at the stacks,
  //     including simultaneous stacks"). His stacks lie in three places a hand's breadth or more apart: T's two
  //     piles on the felt (his thumb and his middle finger are on the two at once), the reserve pile on the rail
  //     on his right, and the one on his left (layout.ts, RESERVE). Of the stacks that lie, the push takes from
  //     the first of those three, in that order, that holds all it needs of them, the highest first; with none
  //     that does, from the three in that order. Every stack taken is still the top of its pile when it goes.
  //     Until this the highest of all his lying stacks went, wherever it lay. MEASURED before, tests/table.topuppay,
  //     night.first seed 1987, the three bodies drawn, on the touch tick: Vince's 3 stacks taken from the rail in
  //     one push with stacks of his felt piles had no bone of a hand nearer than 203.3 to 206.4 mm (his hand was
  //     on the felt piles, 300 mm off); the 20 stacks he and Donnie paid from the rail on their left, 70.3 to
  //     222.8 mm. The player's own push is as before. No count, no owner and no tick is changed by this.
  const waits = toppingUp(things, seat, tick);
  // A STACK IN A HAND IS TAKEN AFTER EVERY OTHER THAT CAN PAY (the lead's B9045, Dec 16, 2026: "push stealing the
  // player's held cash ... prefer freely payable nonheld stack"; B8259: "don't steal held cash"). Until this a held
  // stack counted as one "on its way" (`onItsWay`), so among those the highest went first, and a stack carried in a
  // hand is the highest. MEASURED before (tests/table.heldpush, a made world, the hand through the table's input):
  // with the change of a roll of his on its way and a stack in his left hand, a push of 1 took the held stack out
  // of his hand (548 mm from his grip, the pot's) and left all the change. Now it ranks after the lying ones, the
  // pulled ones and the ones on a way (and is not the first while a top up is under way), before only the one
  // already owed to another push. If he is all in, the last stack must pay. Once the table takes it,
  // the hands port revokes the old grip (tests/hands.last-stack), not a later grab of the same piece.
  const rank = (t: Thing): number => (owedOn(t) ? 4 : t.heldBy !== null ? 3.5 : pulled.includes(t) ? 2 : onItsWay(t) ? (waits ? 0 : 3) : 1);
  const all = loose();
  const placeOf = (t: Thing): number => (seat === "You" ? 0 : Math.max(0, Number(t.data.pile ?? 0) - 1));
  const lying = all.filter((t) => rank(t) === 1);
  const before = all.filter((t) => rank(t) < 1).length;
  const need = Math.min(lying.length, Math.max(0, stacks - before));
  let whole = -1;
  for (let g = 0; g < 3 && whole < 0; g++) if (lying.filter((t) => placeOf(t) === g).length >= need) whole = g;
  const hand = (t: Thing): number => (placeOf(t) === whole ? -1 : placeOf(t));
  const chosen = all
    .sort((a, b) => {
      const ar = rank(a);
      const br = rank(b);
      if (ar !== br) return ar - br;
      if (ar === 0) return Number(b.data.pathT0) - Number(a.data.pathT0) || (a.id < b.id ? 1 : -1);
      if (ar === 1 && hand(a) !== hand(b)) return hand(a) - hand(b);
      // Of a roll's change still in the dealer's hand (all at one point): the last made first. It is the top of
      // the pillar he brings (the lower the `nth`, the lower it lies in the hand and in the player's pile), so the
      // push takes from the top and the rest come to lie in the order they are held (the lead's B8313: "topmost
      // first ... no pulling from underneath"). Before: the first made, the one that lands lowest.
      const an = changeByOf(a)?.nth;
      const bn = changeByOf(b)?.nth;
      // (Of a man's OWN break, `mvOwn`: the first made first, the stacks the push took before this, by their ids; B9047: "IDs".)
      if (an !== undefined && bn !== undefined && an !== bn) return typeof a.data.mvOwn === "number" && typeof b.data.mvOwn === "number" ? an - bn : bn - an;
      return b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1);
    })
    .slice(0, stacks);
  const take = chosen.filter((t) => !owedOn(t));
  for (const t of chosen) if (owedOn(t)) sendBackToItsPush(t);
  if (waits) {
    take.forEach((t, n) => {
      t.data.spot = "pot";
      // The pile the top up lays it on (or it lies on): his again there if the pot comes back to him before it goes (`potTo`).
      t.data.potPile = t.data.pile;
      t.data.pile = -1;
      t.owner = null;
      t.data.potWait = by ? by.kind : "";
      t.data.potSeat = by ? by.seat : seat;
      t.data.potNth = n;
      t.data.potOf = take.length;
    });
    return take;
  }
  // A stack of a roll's change that the push takes before the dealer's hand has brought it out (the player's bet out
  // of a roll he pushed: the game takes one, the roll is broken for it) keeps the dealer's stamp on its way to the
  // pot: it comes out of his hand with the others, and goes to the pot from there.
  const change = by ? [] : take.filter((t) => changeByOf(t));
  take.forEach((t, n) => toPot(things, t, tick, clock, n * 3, by ? { ...by, nth: n, of: take.length } : changeByOf(t)));
  if (by) stampTop(take);
  // Every stack of a push that broke a roll of his own by his hand says so: the ones of the roll, and the ones that lie.
  if (by && ownLay) for (const t of take) markOwn(t, tick, ownLay, ownLying, ownLie);
  if (!by && change.length > 0) {
    const first = change[0]!.data.mvFirst;
    stampTop(things.list.filter((t) => t && t.kind === "stack" && t.data.mvKind === "change_out" && t.data.mvFirst === first));
  }
  return take;
};

/** Is a stack of his not lying yet: on a way (out of his hand, going down to his pile) or in a hand. */
const onItsWay = (t: Readonly<Thing>): boolean => t.data.path === true || t.where !== "table" || t.heldBy !== null;

/**
 * Is a top up of this seat's under way: a stack of it is on its way in the world, or its man is still in the
 * action he pulled it out with (the stamp has no cut and the action's end, `mvUntil`, is not reached). Things
 * alone are read; with no man built the stamp has no action and the way alone says it.
 */
export const toppingUp = (things: ThingsSlice, seat: SeatName, tick: number): boolean => {
  for (const t of things.list) {
    if (!t || t.kind !== "stack" || !t.data || t.data.mvKind !== "top_up" || t.data.mvSeat !== seat || t.where === "away") continue;
    if (t.data.path === true) return true;
    if (typeof t.data.mvSince === "number" && t.data.mvCut === null && typeof t.data.mvUntil === "number" && tick < t.data.mvUntil) return true;
  }
  return false;
};

const forgetPotWait = (t: Thing) => {
  delete t.data.potWait;
  delete t.data.potSeat;
  delete t.data.potNth;
  delete t.data.potOf;
  delete t.data.potPile;
  delete t.data.potThen;
  delete t.data.potFrom;
  delete t.data.potThenBy;
  delete t.data.potThenKind;
  delete t.data.potThenTo;
  delete t.data.potToX;
  delete t.data.potToZ;
  delete t.data.potToYaw;
  delete t.data.potLand;
  delete t.data.potHeld;
  delete t.data.potGoes;
};

/**
 * A STACK THAT WAITS FOR A TOP UP IS NOT TAKEN OUT OF THE CARRY (the lead's B8304, Dec 16, 2026: "no missing or
 * doubled payment on early pot push/new deal or interruption"; "allow the visible payment to arrive later,
 * never change betting timing, accounting or ownership"). Until this the pot's push (`potTo`) took a stack that
 * still waited (`potWait`) like any piece of the heap and sent it to the winner from where the world had it:
 * the place in the air it was made in, 200 mm over the felt, or the payer's pile, under the pot's stamp. MEASURED
 * before (tests/table.topupearly, night.first seed 1987, Donnie's top up, the pot pushed to Vince 40 ticks into
 * the wait): four stacks stamped "pot" from y 0.940. Not reached in that night as played (the least from a
 * payment to the pot's push is 673 ticks; a wait is 109 to 162).
 * Now: it is the winner's by count on the tick, as before (its owner, its spot, a pile of his), and it stays
 * where it is: on the top up's way to the payer's pile. `potThen` says whose it is; `potFrom` whose top up it
 * waits for; `potSeat` is taken off (it is no push of the payer's any more: the men's `pushWaits` reads that).
 * When the top up is over it goes from the payer's pile to the winner's under the stamp the pot's push gave
 * (`stepPotWaits`). Is it one of these.
 */
const owedOn = (t: Readonly<Thing>): boolean => typeof t.data.potWait === "string" && typeof t.data.potThen === "string";

/** One of those is needed for a payment of its new owner's before it has come: it is the pot's again, and waits as the push it was. */
const sendBackToItsPush = (t: Thing) => {
  t.data.spot = "pot";
  t.data.pile = -1;
  t.owner = null;
  // One still on its way to the pot (`potLand`) waited as no push: it is a piece of the pot again and lies there.
  if (t.data.potLand === true) {
    forgetPotWait(t);
    return;
  }
  t.data.potSeat = t.data.potFrom;
  delete t.data.potThen;
  delete t.data.potFrom;
  delete t.data.potThenBy;
  delete t.data.potThenKind;
  delete t.data.potThenTo;
  delete t.data.potToX;
  delete t.data.potToZ;
  delete t.data.potToYaw;
};

/**
 * Each tick, before the tick's stamps are read (`stampMen`): the stacks a push took while its seat's top up was
 * under way (`data.potWait`, the push's kind; `potSeat`, `potNth`, `potOf`) go to the pot on the first tick the
 * top up is over, all of one seat's on one tick, in the push's order, with the push's stamp written on that
 * tick: a push like any other of stacks that lie. One that is no longer the pot's (the pot went to its winner
 * meanwhile), is in a hand or is away waits for nothing more. A tick with none waiting writes nothing.
 */
export const stepPotWaits = (things: ThingsSlice, tick: number, clock: ClockNumbers): void => {
  let go: Thing[] | null = null;
  let of: unknown = null;
  let held: unknown = null;
  let landed: Thing[] | null = null;
  for (const t of things.list) {
    if (!t || !t.data) continue;
    if (typeof t.data.potGoes === "number") {
      // A payment of the pot on its way to its owner's pile (`potTo`). In a hand of the player's before it lay (he took
      // it out of the air): it waits there as one he held when the pot was pushed. Else the mark ends with its way.
      if (t.heldBy !== null && t.owner === t.data.potThen && moneySpotOf(t) === "pile") {
        delete t.data.potGoes;
        t.data.potWait = "";
        t.data.potLand = true;
        t.data.potHeld = true;
      } else if (t.data.path !== true || t.where === "away" || t.owner !== t.data.potThen) forgetPotWait(t);
      continue;
    }
    if (typeof t.data.potWait !== "string") continue;
    if (t.data.potLand === true) {
      // A piece of a pot that was pushed while it was still on its way to the heap (`potTo`): it goes on when it lies.
      // ONE IN A HAND WAITS IN THE HAND (the lead's B9092 and B9112, Dec 16, 2026: "held pot award"; B8958: "no
      // detaching cash from someone still holding it"). Until this the wait was dropped on the first tick a hand had
      // it, so it lay where he let it go, its owner's by count and on no pile of his. MEASURED before
      // (tests/table.heldaward C, a made world): 196 mm in the flat from the nearest stack of its owner's, on the
      // player's own pile. Now it waits while he holds it, and goes on from where it comes to rest on the table
      // after his let go (asleep: no piece is sent out of a fall). One that comes to rest off the table is its
      // owner's and comes home as every stray does (queries.ts, `bringBackStrays`): it waits for nothing more.
      if (t.where === "away" || t.where === "floor") forgetPotWait(t);
      else if (t.heldBy !== null) t.data.potHeld = true;
      else if (!onItsWay(t) && (t.data.potHeld !== true || t.asleep)) (landed ??= []).push(t);
      continue;
    }
    const then = owedOn(t);
    // ONE OWED TO A WINNER THAT A HAND HAS KEEPS ITS WAIT IN THE HAND (the lead's B9120, Dec 16, 2026: "the untested
    // potWait+held path ... crossing an ante while it waits and letting go later"). Until this its wait was dropped
    // like any held one's, and it lay where he let it go. MEASURED before (tests/table.heldaward K and L, a made
    // world, on 17ab388d97): Donnie's by count, 276 mm from Donnie's nearest stack, on the player's side, never sent
    // on. Now it waits as a piece of the pot held when the pot was pushed does (`potLand`, `potHeld`): it goes on to
    // its owner's pile from where it comes to rest after the let go, under the pot push's stamp. It waits on no
    // top up any more (`potFrom`).
    if (then && t.heldBy !== null && t.where !== "away") {
      delete t.data.potFrom;
      delete t.data.potSeat;
      delete t.data.potNth;
      delete t.data.potOf;
      delete t.data.potPile;
      t.data.potWait = "";
      t.data.potLand = true;
      t.data.potHeld = true;
      continue;
    }
    if ((!then && t.data.spot !== "pot") || t.where === "away" || t.heldBy !== null) {
      forgetPotWait(t);
      continue;
    }
    // Whose top up it waits for: the payer's, also when it is another's by count now (`potThen`).
    const seat = then ? t.data.potFrom : t.data.potSeat;
    if (seat === held) continue;
    if (go && of !== seat) continue;
    if (!go && toppingUp(things, seat as SeatName, tick)) {
      held = seat;
      continue;
    }
    (go ??= []).push(t);
    of = seat;
  }
  if (landed) {
    // From the heap to its owner's pile, the highest first, under the stamp the pot's push gave.
    landed.sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
    const stamped: Thing[] = [];
    landed.forEach((t, k) => {
      const to: Flat = [Number(t.data.potToX), Number(t.data.potToZ)];
      const yaw = Number(t.data.potToYaw);
      const bySeat = String(t.data.potThenBy ?? "");
      const kind = String(t.data.potThenKind ?? "");
      // The seat the table wrote for a stack that comes back goes on with it (handsteps.ts, `MoveBy.to`).
      const byTo = typeof t.data.potThenTo === "string" && t.data.potThenTo ? { to: t.data.potThenTo } : {};
      forgetPotWait(t);
      startPath(t, to, qLying(yaw), tick, clock, { delayTicks: k * 3, ...(bySeat && kind ? { by: { seat: bySeat as MoveBy["seat"], kind: kind as MoveBy["kind"], nth: k, of: landed!.length, ...byTo } } : {}) });
      clearStandingGlasses(things, t);
      if (bySeat && kind) stamped.push(t);
    });
    if (stamped.length > 0) stampTop(stamped);
  }
  if (!go) return;
  const pushes = go.filter((t) => !owedOn(t)).sort((a, b) => Number(a.data.potNth) - Number(b.data.potNth));
  if (pushes.length > 0) {
    const kind = String(pushes[0]!.data.potWait);
    const seat = pushes[0]!.data.potSeat as MoveBy["seat"];
    pushes.forEach((t, n) => {
      forgetPotWait(t);
      // It is counted as the pot's already: its heap place is the next after those sent, itself not among them.
      t.data.spot = "pile";
      toPot(things, t, tick, clock, n * 3, kind ? { seat, kind: kind as MoveBy["kind"], nth: n, of: pushes.length } : undefined);
    });
    if (kind) stampTop(pushes);
  }
  // What became another seat's while it waited (`owedOn`): from the payer's pile to its owner's, the highest first, after the pushes.
  const owed = go.filter(owedOn).sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
  const stamped: Thing[] = [];
  owed.forEach((t, k) => {
    const to: Flat = [Number(t.data.potToX), Number(t.data.potToZ)];
    const yaw = Number(t.data.potToYaw);
    const bySeat = String(t.data.potThenBy ?? "");
    const kind = String(t.data.potThenKind ?? "");
    const byTo = typeof t.data.potThenTo === "string" && t.data.potThenTo ? { to: t.data.potThenTo } : {};
    forgetPotWait(t);
    startPath(t, to, qLying(yaw), tick, clock, { delayTicks: (pushes.length + k) * 3, ...(bySeat && kind ? { by: { seat: bySeat as MoveBy["seat"], kind: kind as MoveBy["kind"], nth: k, of: owed.length, ...byTo } } : {}) });
    clearStandingGlasses(things, t);
    if (bySeat && kind) stamped.push(t);
  });
  if (stamped.length > 0) stampTop(stamped);
};

/** A piece of the pot lies at a heap place, or is on its way to one, when it is this near the place across the felt. */
const HEAP_AT_M = 1e-6;
/**
 * THE HEAP PLACE A PIECE GOES TO (the lead's B1829 (1), Dec 6, 2026: "toPot and potPlace take heap places that
 * are free of what lies in the player's ring"). The n-th place of the heap (potPlace), as before, when what the
 * heap did not lay leaves it free; else the next place after it that is free and that no piece of the heap lies
 * at or goes to. Before, the n-th place was taken whatever lay there, and a man's stack came to lie into the
 * pile the player's hands had laid inside the ring (MEASURED on 0e33b7f5 by the hands' row
 * tests/hands.betpile-men: 58 pairs on seeds 1987, 2, 5 and 9).
 * What the heap did not lay: a thing that is no card (nor the ranking card nor the house card), at rest on the
 * table (in no hand, on no path), some of it inside the line's ring, and not at a heap place. A piece of the
 * heap on its way holds the place it goes to. A place a piece goes ON to (not the n-th) is also REST_CLEAR_M
 * clear of the ranking card and the house card: MEASURED without that on night.first, seed 5, a piece that
 * went on came to rest on the ranking card (tests/table.rideover, 68,544 thing-ticks). Free: the piece's outline at the place, turned as it will
 * lie, REST_CLEAR_M or more from each of those.
 * THE N-TH PLACE TOO IS THAT CLEAR OF THE TWO CARDS (Dec 6, 2026). Before, the n-th place was taken whether or
 * not a piece there lay over a card's edge. MEASURED with the ranking card's middle at z 0.161 (the lead's
 * B1897, 2) on night.first, seed 5: stack.You.16 went to the 11th place (-0.0130, 0.0583), its outline reaching
 * z 0.1318, and lay at rest on the card, 11,250 thing-ticks of tests/table.rideover's bar. Of the first 60
 * places 12 put a stack's outline over the ranking card at z 0.170 and 13 at z 0.161.
 * With nothing of the kind in the ring and the n-th place clear of the cards the answer is potPlace(n), unless
 * a piece that went on holds it.
 * WHEN NONE OF THE PLACES READ IS FREE (Dec 6, 2026): the first of them, from the n-th on, that no piece holds
 * and that is REST_CLEAR_M clear of the two cards; the n-th only when there is none. Before, the n-th was taken
 * whatever lay there, a card too. The keys staked lie in the heap's middle as the pot's and are no money: their
 * outline bars most of the heap's places, and once the few left are held every piece fell through to its n-th
 * place. MEASURED before (tests/table.potfree, the keys in the middle, the men push 45 stacks): 5 of 45 sent
 * to a place over a card, 0.0 mm from it; and on night.first, seed 5, with the ranking card's middle at z 0.161:
 * Sal's call, the 11th piece, sent to (-0.0130, 0.0583), lay at rest on the ranking card, its underside 0.80 mm
 * over the felt (tests/table.rideover, ticks 47913 to 47917).
 */
export const freePotPlace = (things: ThingsSlice, t: Thing, n: number): { at: Flat; yaw: number } => {
  const first = potPlace(n);
  const notTheHeaps: Flat[][] = [];
  const lows: Flat[][] = [];
  const heapAt: Flat[] = [];
  // The stacks of the heap as the pot's rule reads them (potheap.ts): those that lie, as they lie; then those
  // on their way, each at its way's end over what is there before it.
  const lying: HeapPiece[] = [];
  const coming: Thing[] = [];
  const stackHigh = kindOf("stack").size[1];
  /** Things of the heap that are no stack and lie in the stacks' room (not the keys at their own place). */
  let others = 0;
  const atKeysPlace = (x: number, z: number): boolean => hyp2(x - KEYS_PLACE.at[0], z - KEYS_PLACE.at[1]) <= HEAP_AT_M;
  const placeOfHeap = (x: number, z: number): boolean => HEAP_PLACES.some((place) => hyp2(x - place.at[0], z - place.at[1]) <= HEAP_AT_M);
  for (const g of things.list) {
    if (!g || g === t || g.kind === "card" || g.heldBy !== null) continue;
    // The ranking card and the house card lie flat and low: no place is taken where the piece would lie nearer
    // than REST_CLEAR_M to one of them (see `free`).
    if (isLow(g.kind)) {
      if (g.where === "table" && g.data.path !== true) lows.push(footprintOf(g));
      continue;
    }
    // A STACK THAT WAITS ON ITS PAYER'S PILE IS NO PIECE OF THE HEAP (the lead's B8375, Dec 16, 2026). It is the pot's
    // by count from the tick of the payment (`potWait`), and it is on the top up's way to his pile or lies there:
    // read as a piece of the heap on its way it held his pile's place as a heap place, and where no felt of the
    // heap's room was free the next payment was sent squarely on it. MEASURED before (tests/table.pilesapart,
    // night.first seed 9, tick 114538): Donnie's raise of 4 went to Sal's piles, onto the four of Sal's call that
    // waited, and stood 12 to 18 mm in the air when those left; tests/table.topupearly, Vince and Sal paying 33
    // while Donnie's four wait: 22 sent to Donnie's piles. One that lands in the heap for its new owner
    // (`potLand`) holds its place there as a piece of the heap does.
    const waits = typeof g.data.potWait === "string" && g.data.potLand !== true;
    const ofPot = !waits && isMoney(g) && (moneySpotOf(g) === "pot" || g.data.potLand === true);
    // on its way (in the air or on the felt): a piece of the heap holds the place it goes to
    if (g.data.path === true) {
      if (ofPot && Number.isFinite(Number(g.data.toX)) && Number.isFinite(Number(g.data.toZ))) {
        heapAt.push([Number(g.data.toX), Number(g.data.toZ)]);
        if (g.kind === "stack") coming.push(g);
        else if (t.kind === "stack") {
          notTheHeaps.push(footprintOf({ ...g, p: [Number(g.data.toX), g.p[1], Number(g.data.toZ)], q: qLying(Number.isFinite(Number(g.data.toYaw)) ? Number(g.data.toYaw) : 0) }));
          if (!atKeysPlace(Number(g.data.toX), Number(g.data.toZ))) others++;
        }
      }
      continue;
    }
    if (g.where !== "table") continue;
    if (ofPot && (placeOfHeap(g.p[0], g.p[2]) || hyp2(g.p[0] - Number(g.data.heapX), g.p[2] - Number(g.data.heapZ)) <= HEAP_AT_M)) {
      heapAt.push([g.p[0], g.p[2]]);
      // what is in the heap and is no stack (a roll, loose bills, the keys with no place of their own): a stack is laid clear of it
      if (g.kind !== "stack" && t.kind === "stack") {
        notTheHeaps.push(footprintOf(g));
        if (!atKeysPlace(g.p[0], g.p[2])) others++;
      }
      if (g.kind === "stack") {
        const bottom = g.p[1] - stackHigh / 2 - TABLE.feltY;
        lying.push({ poly: footprintOf(g), at: [g.p[0], g.p[2]], yaw: yawOf(g.q), bottom, top: bottom + stackHigh });
      }
      continue;
    }
    const outline = footprintOf(g);
    if (isPastTheLine([g.p[0], g.p[2]]) || outline.some((c) => isPastTheLine(c))) notTheHeaps.push(outline);
  }
  const outlineAt = (place: { at: Flat; yaw: number }): Flat[] => footprintOf({ ...t, p: [place.at[0], t.p[1], place.at[1]], q: qLying(place.yaw) });
  const offTheCards = (outline: Flat[]): boolean => {
    for (const other of lows) if (gapBetween(outline, other) < REST_CLEAR_M) return false;
    return true;
  };
  const free = (place: { at: Flat; yaw: number }): boolean => {
    const outline = outlineAt(place);
    for (const other of notTheHeaps) if (gapBetween(outline, other) < REST_CLEAR_M) return false;
    return offTheCards(outline);
  };
  // THE KEYS STAKED HAVE A PLACE OF THEIR OWN (B8037 item 4): the floor's fourth quarter (potheap.ts). No stack's
  // place of the row comes near it, so the heap is laid as it is with the keys there or not. Before, the keys
  // took the heap's n-th place and their outline barred most of the places after it. Not free (a thing of the
  // player's lies there, or a stack of the pot lies or lands in its round): a heap place as before.
  if (t.kind === "keys" && KEYS_PLACE.kept && free(KEYS_PLACE)) {
    const round = outlineAt(KEYS_PLACE);
    let clear = true;
    for (const g of lying) if (gapBetween(round, g.poly) <= 0) clear = false;
    for (const g of coming) if (gapBetween(round, stackOutline([Number(g.data.toX), Number(g.data.toZ)], Number.isFinite(Number(g.data.toYaw)) ? Number(g.data.toYaw) : 0)) <= 0) clear = false;
    if (clear) return { at: [KEYS_PLACE.at[0], KEYS_PLACE.at[1]], yaw: KEYS_PLACE.yaw };
  }
  // A place a piece went on to is held: the next piece's n-th place may be that one.
  const held = (place: { at: Flat }): boolean => heapAt.some((at) => hyp2(place.at[0] - at[0], place.at[1] - at[1]) <= HEAP_AT_M);
  // A STACK IS SENT WHERE IT WILL REST WELL ON WHAT IS THERE (potheap.ts, `restsOn`: on the felt clear of every
  // piece, or carried by the pieces right under it, its middle over one). With the row laid in its order that
  // is the n-th place; it is some other when a piece went on past a thing of the player's, or the pot was
  // pulled apart in part and filled again: the pot's rule alone would then lay a piece on a corner.
  const pieces: HeapPiece[] = lying;
  if (t.kind === "stack") {
    coming.sort((a, b) => Number(a.data.pathT0) + Number(a.data.pathFly) + Number(a.data.pathSlide) - (Number(b.data.pathT0) + Number(b.data.pathFly) + Number(b.data.pathSlide)));
    for (const g of coming) {
      const at: Flat = [Number(g.data.toX), Number(g.data.toZ)];
      const yaw = Number.isFinite(Number(g.data.toYaw)) ? Number(g.data.toYaw) : 0;
      const poly = stackOutline(at, yaw);
      const bottom = restsOn(poly, at, pieces).bottom;
      pieces.push({ poly, at, yaw, bottom, top: bottom + stackHigh });
    }
  }
  /** How high over the felt a stack laid at the place would rest; Infinity where it would not rest well. */
  const restsAt = (place: { at: Flat; yaw: number }): number => {
    if (t.kind !== "stack") return 0;
    const rests = restsOn(stackOutline(place.at, place.yaw), place.at, pieces);
    return rests.ok ? rests.bottom : Infinity;
  };
  const restsWell = (place: { at: Flat; yaw: number }): boolean => restsAt(place) < Infinity;
  const count = HEAP_PLACES.length;
  if (t.kind === "stack") {
    // THE ROW WHOLE, OR LOOSE PILES. While the heap's stacks are the row's first pieces and no more, the next
    // takes the row's next place: the made heap, each piece across those under it. Where that place does not
    // serve, and from then on (a thing of the player's lies in the ring; the pot was pulled apart in part and
    // filled again), a stack takes THE LOWEST of: the felt where it is free in the heap's room, and squarely
    // on a piece that has none over it. MEASURED with the row's next free place instead (tests/table.potfree,
    // a stack of the player's at (0, 0.09) barring 23 of the 48 places): the men's 15 stacks stood on 14
    // levels, one tower, each across the one under it; a piece laid across covers its neighbours' tops and
    // every piece after it goes on it.
    const m = pieces.length;
    const per: number[] = [];
    for (let i = 0; i < count; i++) per.push(0);
    let whole = others === 0;
    for (const g of pieces) {
      const i = HEAP_PLACES.findIndex((place) => hyp2(g.at[0] - place.at[0], g.at[1] - place.at[1]) <= HEAP_AT_M);
      if (i < 0) whole = false;
      else per[i]!++;
    }
    for (let i = 0; i < count && whole; i++) if (per[i] !== Math.floor(m / count) + (i < m % count ? 1 : 0)) whole = false;
    const next = HEAP_PLACES[m % count]!;
    if (whole && free(next) && restsWell(next)) return next;
    let lowest: { at: Flat; yaw: number } | null = null;
    let lowestAt = Infinity;
    const card = rankingCardOutline();
    // The keys' own place is kept clear by the MADE row. Off the row a stack may lie in that quarter: the keys
    // are staked on an empty pot, and where they lie they bar the place themselves (`free`). MEASURED with the
    // quarter kept from the search too (tests/table.potfree, his stack at (0.11, 0.045)): 15 stacks, one tower.
    // the felt: the row's own places first (each a place and a turn of the made heap), then places looked for
    for (let j = 0; j < count + HEAP_SEARCH.samples && lowestAt > HEAP.sameM; j++) {
      const place = j < count ? HEAP_PLACES[j]! : searchedPlace(j - count);
      if (!inHeapRoom(stackOutline(place.at, place.yaw), place.at, card, NO_KEYS_PLACE) || !free(place)) continue;
      if (restsAt(place) > HEAP.sameM) continue;
      lowest = place;
      lowestAt = 0;
    }
    // squarely on a piece: the lowest such
    for (const g of pieces) {
      if (g.top >= lowestAt - HEAP.sameM) continue;
      const place = { at: g.at, yaw: g.yaw };
      if (!free(place)) continue;
      const bottom = restsAt(place);
      if (bottom < lowestAt - HEAP.sameM) {
        lowest = place;
        lowestAt = bottom;
      }
    }
    if (lowest) return lowest;
  }
  if (!held(first) && free(first) && restsWell(first)) return first;
  // The next place of the row after the n-th that is free, that no piece holds and where it rests well; when
  // every place is held (the row is full), the first held one it rests well on.
  for (let k = 1; k < count; k++) {
    const place = potPlace(n + k);
    if (!held(place) && free(place) && restsWell(place)) return place;
  }
  for (let k = 0; k < count; k++) {
    const place = k === 0 ? first : potPlace(n + k);
    if (free(place) && restsWell(place)) return place;
  }
  // None is free of what the heap did not lay: the first that no piece holds and that is clear of the two cards.
  for (let k = 0; k < count; k++) {
    const place = k === 0 ? first : potPlace(n + k);
    if (!held(place) && offTheCards(outlineAt(place)) && restsWell(place)) return place;
  }
  for (let k = 0; k < count; k++) {
    const place = k === 0 ? first : potPlace(n + k);
    if (!held(place) && offTheCards(outlineAt(place))) return place;
  }
  return first;
};

/**
 * THE HEAP IS LAID IN THE ORDER IT IS SENT (the table's first builder, Dec 15, 2026, for the lead's B8037 item
 * 4). How many ticks later a stack's way to the pot must end so that every pot stack on its way whose outline,
 * where it will lie, meets its own has landed before it: those were sent before it and the row lays it ON
 * them. Without it a stack sent later may land first: one that slides the whole way (the last of a pile) takes
 * 96 ticks a metre, one thrown 30 ticks up to 470 mm, and the stacks of one bet start 3 ticks apart. MEASURED
 * without, the men's 45 stacks of tests/table.potheap: the row's piece 39 landed before piece 38, lay on a
 * corner (0.07 of it carried), and 38 then landed on it, two levels up.
 */
export const lateForTheHeap = (things: ThingsSlice, t: Thing): number => {
  if (t.kind !== "stack" || t.data.path !== true) return 0;
  const end = Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide);
  if (!Number.isFinite(end)) return 0;
  let late = 0;
  for (const g of things.list) {
    if (!g || g === t || g.kind !== "stack" || g.data.path !== true || g.data.spot !== "pot" || g.heldBy !== null || typeof g.data.potWait === "string") continue;
    const gEnd = Number(g.data.pathT0) + Number(g.data.pathFly) + Number(g.data.pathSlide);
    if (!Number.isFinite(gEnd) || gEnd < end - late) continue;
    if (!stacksMeet(Number(t.data.toX), Number(t.data.toZ), Number(t.data.toYaw), Number(g.data.toX), Number(g.data.toZ), Number(g.data.toYaw))) continue;
    late = Math.max(late, gEnd + 1 - end);
  }
  return late;
};

/** One piece of money becomes the pot's and goes to its place in the middle. */
export const toPot = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, delayTicks = 0, by?: MoveBy) => {
  const n = potOf(things).length;
  const place = freePotPlace(things, t, n);
  const was = t.where;
  // where the heap sent it: lying there it is a piece of the heap, one the next may rest on (`freePotPlace`)
  t.data.heapX = place.at[0];
  t.data.heapZ = place.at[1];
  t.data.spot = "pot";
  t.data.pile = -1;
  t.owner = null;
  startPath(t, place.at, qLying(place.yaw), tick, clock, { slideOnly: true, delayTicks, ...(by ? { by } : {}) });
  // The heap is laid in the order it is sent (`lateForTheHeap`): the same way, started that many ticks later.
  const late = lateForTheHeap(things, t);
  if (late > 0) {
    t.where = was;
    startPath(t, place.at, qLying(place.yaw), tick, clock, { slideOnly: true, delayTicks: delayTicks + late, ...(by ? { by } : {}) });
  }
  clearStandingGlasses(things, t);
};

/** Money of the player's that lies past the line becomes the pot's where it lies (the game has taken the move). */
export const takeWhereItLies = (things: ThingsSlice, seat: SeatName, stacks: number): number => {
  let left = stacks;
  // Keep the order of the ring. When it runs short, the hand reader also
  // counted the player's settled money beyond centre, outside the ring.
  // Take it where it lies before asking for another stack from his pile.
  const offered = moneyOf(things, seat).filter(t => t.where === "table" && t.heldBy === null);
  const ring = (t: Thing) => isPastTheLine([t.p[0], t.p[2]]);
  const lying = offered.filter(ring);
  if (seat === "You") {
    // A surplus comes off the top, not out from under a stack the pot just
    // took. Keep the original list order for pieces at the same height.
    const far = offered.filter(t => !t.data.path && t.asleep && !ring(t) && isPastLineOf(seat, [t.p[0], t.p[2]]));
    lying.push(...far.sort((a, b) => a.p[1] - b.p[1]));
  }
  for (const t of lying) {
    if (left <= 0) break;
    // A stack of his that is going back to him (the extra of an earlier move, a return: stamped take_back and not
    // landed) does not lie there: it waits for the dealer's hand or rides under it, and is no part of a new push
    // (the lead's B8550). MEASURED before, tests/table.extraspend, a made step on seed 1: his roll laid past the
    // line beside an extra of three still on its way and the table told to take its worth, 5: it took two stacks
    // of the extra (2 of 5) and left the roll his, past the line.
    if (t.data.path === true && t.data.mvKind === "take_back") continue;
    if (stacksWorth(t) > left) continue;
    t.data.spot = "pot";
    t.data.pile = -1;
    t.owner = null;
    left -= stacksWorth(t);
  }
  return stacks - left;
};

/**
 * Money of the player's that lies past the line and that the game did not take (he pushed more than the round
 * allows: `stacksSlidBack` of his move) goes back to his piles from where it lies, under the name `by` gives
 * (the dealer slides it back). Called after `takeWhereItLies`, so what the pot took is no longer his. Nothing of
 * the pot's is touched: the pot holds what the game took and no more, so the money on the table stays the game's
 * count. Returns the worth sent. It is short of `stacks` where the extra was a roll the game broke: the roll's
 * change is in his pile already (`breakRoll`), and nothing more is his to get back (B8152, B8172).
 * A PIECE WORTH MORE THAN THE EXTRA (a roll of five pushed where the round took two and the game paid them from
 * his loose stacks, no roll broken) is still his whole and still lies past the line: it goes back whole
 * (MEASURED before, seed 1, after the draw: the roll lay past his line 300 ticks on and for the rest of the hand).
 */
export const backWhereItLies = (things: ThingsSlice, seat: SeatName, stacks: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind" | "to">): number => {
  const lying = moneyOf(things, seat)
    // Not one that is going back already (as `takeWhereItLies`): it keeps its stamp and its dealer's gesture.
    // MEASURED before, tests/table.extraspend, a made step: one more stack laid there and one sent back: a stack of
    // the first extra was stamped again and the stack laid stayed past the line.
    .filter((t) => {
      if (t.where !== "table" || t.heldBy !== null || (t.data.path === true && t.data.mvKind === "take_back")) return false;
      const at: Flat = [t.p[0], t.p[2]];
      return isPastTheLine(at) || (seat === "You" && t.asleep && !t.data.path && isPastLineOf(seat, at));
    })
    .sort((a, b) => stacksWorth(b) - stacksWorth(a) || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
  return sendBack(things, seat, lying, stacks, tick, clock, by);
};

// A refusal is not an accepted bet with change. Match the hands' whole crossing
// area, including the far half. Leave rolls to letgo.ts and never borrow the
// dealer's gesture or start a second path for money already on its way.
export const returnRefusedStacks = (things: ThingsSlice, tick: number, clock: ClockNumbers): number => {
  const refused = moneyOf(things, "You").filter(t =>
    t.kind === "stack" && t.where === "table" && t.asleep && t.heldBy === null &&
    !t.data.path && !("goN" in t.data) && !("homeN" in t.data) && typeof t.data.takeSince !== "number" &&
    isPastLineOf("You", [t.p[0], t.p[2]])
  ).sort(fromTheTop);
  return sendBack(things, "You", refused, refused.length, tick, clock);
};

/** Only the selected pieces can go back. Share pile choice and landing order, not eligibility. */
const sendBack = (things: ThingsSlice, seat: SeatName, lying: readonly Thing[], stacks: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind" | "to">): number => {
  let left = stacks;
  let n = 0;
  const went: Thing[] = [];
  const sends: { t: Thing; to: [number, number]; q: Quat }[] = [];
  const send = (t: Thing): void => {
    const worth = stacksWorth(t);
    if (t.kind === "roll") {
      const spot = moneySpots(seat).roll;
      const have = moneyOf(things, seat).filter((x) => x.kind === "roll" && x !== t && !lying.includes(x)).length;
      t.data.pile = -1;
      sends.push({ t, to: [spot.at[0] + have * (ROLL.size[0] + 0.004), spot.at[1]], q: qLying(0) });
    } else {
      // It left its pile in his hand: it is counted in none while the lowest open pile is found.
      t.data.pile = -1;
      const pile = nextPile(things, seat);
      t.data.pile = pile;
      const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
      sends.push({ t, to: [spot.at[0], spot.at[1]], q: qLying(spot.yaw) });
    }
    went.push(t);
    left = Math.max(0, left - worth);
    n++;
  };
  for (const t of lying) {
    if (left <= 0) break;
    if (stacksWorth(t) <= left) send(t);
  }
  // What is still owed back and lies there in a piece worth more than it: that piece, whole.
  for (const t of lying) {
    if (left <= 0) break;
    if (!went.includes(t)) send(t);
  }
  // THE STACKS OF ONE PILE GO BACK IN THE ORDER THEY LAY (the lead's B8625, Dec 16, 2026: "keep ... pile-order").
  // Which stacks go is chosen from the top down, above, and each was given the lowest open place as it was
  // chosen: the top stack of a pile got the lowest place and landed first, UNDER the one it had lain on.
  // MEASURED before (tests/table.awardride, BYHANDS=1, seed 1, the extra of three sent on tick 11219 from one
  // pile at (-115, 40) mm, heights 749 / 755 / 761 mm): stack.You.11, the top, landed at 767 mm and
  // stack.You.10, from under it, on it at 773 mm; under the dealer's hand the three leave together, and
  // stack.You.11 was drawn at 783 mm over stack.You.10 on one tick and at 767 mm under it on the next.
  // Now the places the stacks of one pile were given are dealt among them from the lowest that lay up: one
  // that lay lower gets the earlier place, so two of them that come to one pile lie there as they lay. The
  // places, the piles' counts and the worth sent are the same; no other piece's place is changed.
  const pileOf = (t: Thing): string => `${Math.round(t.p[0] * 1000)},${Math.round(t.p[2] * 1000)}`;
  const piles = new Map<string, typeof sends>();
  for (const s of sends) {
    if (s.t.kind !== "stack") continue;
    const k = pileOf(s.t);
    piles.set(k, [...(piles.get(k) ?? []), s]);
  }
  const several = [...piles.values()].filter((g) => g.length > 1).map((g) => [...g].sort((x, y) => x.t.p[1] - y.t.p[1]));
  for (const up of several) {
    const places = piles.get(pileOf(up[0]!.t))!.map((s) => ({ to: s.to, q: s.q, pile: s.t.data.pile }));
    up.forEach((s, i) => {
      s.to = places[i]!.to;
      s.q = places[i]!.q;
      s.t.data.pile = places[i]!.pile;
    });
  }
  // The highest goes first, as the pot's pieces do (`potTo`).
  // A wager laid beyond the ring can be across another seat's roll. A
  // flat push already reaches the roll before the dealer lets go. Plan
  // one common lift for this gesture, from the undisturbed table; don't
  // re-plan when the physical path settles ahead of the drawn hand.
  let lift = 0;
  if (seat === "You" && by?.kind === "take_back") for (const { t, to } of sends) {
    const [x, y, z] = t.p;
    if (isPastTheLine([x, z])) continue;
    const dx = to[0] - x, dz = to[1] - z;
    const len = hyp2(dx, dz);
    if (len < 1e-6) continue;
    const [w, h, l] = kindOf(t.kind).size;
    const reach = hyp2(w, l) / 2 + ROLL.size[0] / 2 + 0.01;
    for (const other of things.list) {
      if (other.kind !== "roll" || other.where !== "table" || other.heldBy !== null || other.data.path || went.includes(other)) continue;
      const vx = other.p[0] - x, vz = other.p[2] - z;
      const along = Math.max(0, Math.min(len, 0.16, (vx * dx + vz * dz) / len));
      if (hyp2(vx - along * dx / len, vz - along * dz / len) > reach) continue;
      lift = Math.max(lift, other.p[1] + (ROLL.size[1] + h) / 2 + 0.006 - y);
    }
  }
  const byHeight = sends.map((s, i) => ({ s, i })).sort((a, b) => b.s.t.p[1] - a.s.t.p[1] || a.i - b.i);
  byHeight.forEach(({ s }, k) => startPath(s.t, s.to, s.q, tick, clock, { delayTicks: k * 3, ...(by ? { by: { ...by, nth: k, of: 0 } } : {}) }));
  for (const { t } of sends) clearStandingGlasses(things, t);
  // And of two of one pile that come to one pile the one that lay lower lands first (a stack is laid on what
  // lies at its place on the tick it arrives, things.ts `layAt`): the upper one's way begins as many ticks
  // later as that asks. The world's own way only: under a hand they are drawn on its steps.
  const endOf = (t: Thing): number => Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide);
  for (const up of several) {
    const last = new Map<number, number>();
    for (const s of up) {
      const pile = Number(s.t.data.pile);
      const before = last.get(pile);
      if (before !== undefined && endOf(s.t) <= before) s.t.data.pathT0 = Number(s.t.data.pathT0) + before + 1 - endOf(s.t);
      last.set(pile, endOf(s.t));
    }
  }
  if (by) for (const t of went) {
    t.data.mvOf = went.length;
    if (lift > 0) t.data.mvReturnLift = Math.min(lift, 0.08);
  }
  if (by) stampTop(went);
  return stacks - left;
};

/** `stacks` worth of the pot goes to a seat's piles (the pot pushed to the winner, or stacks slid back). */
export const potTo = (things: ThingsSlice, seat: SeatName, stacks: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind" | "to">): number => {
  let left = stacks;
  let n = 0;
  // The stamp's count is of the pieces that go, known only when all are chosen: written after the loop.
  const went: Thing[] = [];
  // Where each chosen piece goes; they are sent after the loop, the highest first (see there).
  const sends: { t: Thing; to: [number, number]; q: Quat; yaw: number }[] = [];
  // Rolls first while they fit, then stacks from the heap's top down (`fromTheTop`): none is taken from under one that stays.
  // A stack that still waits for its payer's top up (`potWait`) is no piece of the heap yet: it is taken after the heap's.
  const waiting = (t: Readonly<Thing>): number => (typeof t.data.potWait === "string" ? 1 : 0);
  // A PAYMENT STILL IN THE AIR IS NOT SENT ON FROM THE AIR (the lead's B8369, Dec 16, 2026; B8304: "no missing or
  // doubled payment on early pot push"). A stack on its way to the heap (a man's payment the pot's push overtakes)
  // was taken like a piece that lies and sent to the winner from where it was on that tick. MEASURED before
  // (tests/table.topupearly on the lead's 3f8f95a736, night.first seed 1987, the pot pushed to Vince 104 ticks
  // after Donnie's top up, 19 ticks after his call of 4 left his pile): four stacks stamped "pot" from y 0.873,
  // 0.813, 0.797 and 0.797, 57 to 133 mm over the felt. Not reached in that night as played.
  // Now: it is taken after the pieces that lie; it is the winner's by count on this tick as before (its owner, its
  // spot, a pile of his), it goes its way to the heap to the end, and on the first tick it lies it goes on to his
  // pile under this push's stamp (`potLand`; `stepPotWaits`).
  const flying = (t: Readonly<Thing>): number => (t.kind === "stack" && !waiting(t) && t.data.path === true ? 1 : 0);
  // A PIECE OF THE POT IN A HAND IS NOT TAKEN OUT OF THE HAND (the lead's B9092 and B9112, Dec 16, 2026: "held pot
  // award"; B8958: "no detaching cash from someone still holding it"; B8730: "Do not ... grab from it"). Until this
  // a piece of the heap the player held was sent like one that lies: out of his hand, to the winner's pile. MEASURED
  // before (tests/table.heldaward B, a made world, the hand through the table's input, the same on 61dca31919): on
  // the tick held by null, in the air, on a way; 392 mm from his grip at the end. Now it is the winner's by count
  // on this tick as before (its owner, its spot, a pile of his) and it stays in the hand; it goes on to his pile
  // from where it comes to rest after the let go, under this push's stamp (`potLand`, `potHeld`; `stepPotWaits`).
  // Taken after every piece that lies or flies: when the pot is not pushed whole it is the one left. The player's own
  // (the pot comes to him) is his in his hand and waits for nothing.
  const inHand = (t: Readonly<Thing>): number => (!waiting(t) && t.heldBy !== null ? 1 : 0);
  const pot = potOf(things).sort((a, b) => stacksWorth(b) - stacksWorth(a) || waiting(a) - waiting(b) || inHand(a) - inHand(b) || flying(a) - flying(b) || fromTheTop(a, b) || (a.id < b.id ? -1 : 1));
  for (const t of pot) {
    const worth = stacksWorth(t);
    if (worth > left) continue;
    if (inHand(t) && seat === "You") {
      t.data.spot = "pile";
      t.owner = seat;
      t.data.pile = t.kind === "roll" ? -1 : nextPile(things, seat);
      left -= worth;
      if (left <= 0) break;
      continue;
    }
    if (flying(t) || inHand(t)) {
      t.data.spot = "pile";
      t.owner = seat;
      let spot: { at: readonly number[]; yaw: number };
      if (t.kind === "roll") {
        const rolls = moneySpots(seat).roll;
        const have = moneyOf(things, seat).filter((x) => x.kind === "roll" && x !== t).length;
        t.data.pile = -1;
        spot = { at: [rolls.at[0] + have * (ROLL.size[0] + 0.004), rolls.at[1]], yaw: 0 };
      } else {
        const pile = nextPile(things, seat);
        t.data.pile = pile;
        spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
      }
      t.data.potWait = "";
      t.data.potLand = true;
      if (inHand(t)) t.data.potHeld = true;
      t.data.potThen = seat;
      t.data.potThenBy = by ? by.seat : "";
      t.data.potThenKind = by ? by.kind : "";
      if (by && typeof by.to === "string") t.data.potThenTo = by.to;
      t.data.potToX = spot.at[0];
      t.data.potToZ = spot.at[1];
      t.data.potToYaw = spot.yaw;
      n++;
      left -= worth;
      if (left <= 0) break;
      continue;
    }
    if (waiting(t)) {
      // His by count on this tick, and it stays on the top up's way (see `owedOn`); it goes on when the top up is over.
      const payer = t.data.potSeat as SeatName;
      t.data.spot = "pile";
      t.owner = seat;
      if (payer === seat) {
        // The payer's own again: it lies on his pile where the top up lays it, and waits for nothing.
        const pile = typeof t.data.potPile === "number" ? t.data.potPile : nextPile(things, seat);
        const inAHand = t.heldBy !== null && seat !== "You";
        forgetPotWait(t);
        t.data.pile = pile;
        if (inAHand) {
          // In the player's hand on this tick: it comes to its owner's pile after the let go (`potHeld`; `stepPotWaits`).
          const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
          t.data.potWait = "";
          t.data.potLand = true;
          t.data.potHeld = true;
          t.data.potThen = seat;
          t.data.potThenBy = by ? by.seat : "";
          t.data.potThenKind = by ? by.kind : "";
          if (by && typeof by.to === "string") t.data.potThenTo = by.to;
          t.data.potToX = spot.at[0];
          t.data.potToZ = spot.at[1];
          t.data.potToYaw = spot.yaw;
          n++;
        }
      } else {
        const pile = nextPile(things, seat);
        t.data.pile = pile;
        const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
        t.data.potThen = seat;
        t.data.potFrom = payer;
        t.data.potThenBy = by ? by.seat : "";
        t.data.potThenKind = by ? by.kind : "";
        if (by && typeof by.to === "string") t.data.potThenTo = by.to;
        t.data.potToX = spot.at[0];
        t.data.potToZ = spot.at[1];
        t.data.potToYaw = spot.yaw;
        delete t.data.potSeat;
        n++;
      }
      left -= worth;
      if (left <= 0) break;
      continue;
    }
    t.data.spot = "pile";
    t.owner = seat;
    if (t.kind === "roll") {
      const spot = moneySpots(seat).roll;
      const have = moneyOf(things, seat).filter((x) => x.kind === "roll" && x !== t).length;
      t.data.pile = -1;
      sends.push({ t, to: [spot.at[0] + have * (ROLL.size[0] + 0.004), spot.at[1]], q: qLying(0), yaw: 0 });
    } else {
      const pile = nextPile(things, seat);
      t.data.pile = pile;
      const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
      sends.push({ t, to: [spot.at[0], spot.at[1]], q: qLying(spot.yaw), yaw: spot.yaw });
    }
    went.push(t);
    left -= worth;
    n++;
    if (left <= 0) break;
  }
  // The heap is taken from its top down: the highest piece goes first (as a push takes from the top of his
  // piles), so none is taken from under one that still lies there. Which pieces go and where is as chosen
  // above; only the order of going is by height. With a hand's steps that do not come earlier for a later
  // piece, no stack then stands drawn in the air over a gap (the lead's B844, 2).
  const byHeight = sends.map((s, i) => ({ s, i })).sort((a, b) => b.s.t.p[1] - a.s.t.p[1] || a.i - b.i);
  // A POT SHARED IS TAKEN FROM ITS TOP DOWN ACROSS ITS WINNERS (the lead's B8406, Dec 16, 2026: "all-pot splitting
  // faults"; B8313: "no pulling from underneath"). The table is told a shared pot one winner after another on one
  // tick (index.ts, pot_pushed); each winner's pieces went from that tick on, three ticks apart, so the second
  // winner's, which lie under the first's, left with them. MEASURED before (tests/table.potsplit, night.first seed
  // 1987, the third pot of 33 said as shared by two, no man's body): stack.You.6 left y 0.773 on +3 from under
  // stack.You.7, the first winner's, whose way began 39 ticks later; two such in a share of two, four of three.
  // Now a winner's pieces follow the last piece the same hand sent by the same kind of move on this tick. Whose each
  // piece is, the count and the tick it is his are as before; one winner alone is as before to the tick.
  let after = 0;
  if (by) for (const t of things.list) if (t && (t.kind === "stack" || t.kind === "roll") && t.data.path === true && t.data.mvSeat === by.seat && t.data.mvKind === by.kind && Number(t.data.mvFirst) === tick) after = Math.max(after, Number(t.data.pathT0) - tick + 3);
  byHeight.forEach(({ s }, k) => startPath(s.t, s.to, s.q, tick, clock, { delayTicks: after + k * 3, ...(by ? { by: { ...by, nth: k, of: 0 } } : {}) }));
  for (const { t } of sends) clearStandingGlasses(things, t);
  if (by) for (const t of went) t.data.mvOf = went.length;
  if (by) stampTop(went);
  // A PAYMENT THE PLAYER TAKES OUT OF THE AIR STILL COMES TO ITS OWNER (the lead's B9112: "regrip of a payout"). Each
  // piece that goes to another seat's pile carries, to the end of its way, where it goes and whose push sent it
  // (`potGoes`); in a hand before it lies it waits as one held when the pot was pushed (`stepPotWaits`). His own
  // (a pot or a return that comes to him) is his to lay where he likes: no mark.
  if (seat !== "You") for (const s of sends) {
    s.t.data.potGoes = tick;
    s.t.data.potThen = seat;
    s.t.data.potThenBy = by ? by.seat : "";
    s.t.data.potThenKind = by ? by.kind : "";
    if (by && typeof by.to === "string") s.t.data.potThenTo = by.to;
    s.t.data.potToX = s.to[0];
    s.t.data.potToZ = s.to[1];
    s.t.data.potToYaw = s.yaw;
  }
  // A return of more than one: each stack carries where all of them lay, for the one hand that takes them (B8528).
  // More than the dealer's hand takes at once (BACK_CARRY_MOST): carries, each its own group and its own landing.
  if (by?.kind === "take_back" && typeof by.to === "string") stampGroup(went, (t) => sends.find((s) => s.t === t)?.to, stacksWorth);
  return stacks - left;
};
