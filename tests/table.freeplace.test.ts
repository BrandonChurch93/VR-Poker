/**
 * WHERE THE HAND LAYS A THING DOWN (the lead's B1545, 3, Dec 6, 2026): "A thing laid down where another stands
 * is laid at the nearest free place beside it, and the standing thing moves 0 mm."
 *
 * The hand chooses the place; the table says where the laid thing is set: `freePlaceNear(things, id, [x, z])`
 * gives the asked place itself when it is free, else the nearest place where the thing's outline is LAY_CLEAR_M
 * (5 mm, the lead's B1603 (2): "the bar stands at 5 mm clear") clear of every standing thing and wholly on the
 * felt. FAN_ID stands for the player's cards as one. The fan's row is kept free of every other thing (B1603, 4)
 * and no answer lies partly off the felt (B1606, 3).
 * The rows lay the thing by the table's own hold, carry and release, in a world of the night's first tick,
 * and read how far each standing thing moved. Nothing is drawn. The numbers the rows print are read from the
 * run (MEASURED), in Node, not in a headset.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type ThingsSlice, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import {
  FAN_ID, HAND, LANDING, LAY_CLEAR_M, LINE, ROWS, blockersOf, fanRowOutline, SEAT_NAMES, TABLE, cardOfThing, carry, dealHands, deckCards, footprintOf, freePlaceNear, gapBetween, hasKind, hold, homeOf, kindOf, moneyOf,
  LET_GO, groundAt, halfOf, qLying, release, restOfLetGo, spotOf, system, thingById, yawOf,
} from "../src/scenes/table";
import { hyp2 } from "../src/scenes/table/hyp";
import { cornerBeyond, farthestCorner, freeBesideStanding } from "../src/scenes/table/letgo";
import { checkSettledGuide } from "./helpers/guide-return";

const clock = clockNumbers();
type Flat = [number, number];
const FLAT_Q: Quat = [0, 0, 0, 1];
const makeWorld = (seed: number, dealt = false) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  if (dealt) {
    const deck = deckCards(world.things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
    step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  }
  return { world, things: world.things, step };
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: FLAT_Q };
  world.hands[side].holds = holds;
};
/** The things that stand on the table: not flat, not held. */
const standing = (things: ThingsSlice): Thing[] => things.list.filter((t) => hasKind(t.kind) && !kindOf(t.kind).flat && t.where === "table" && t.heldBy === null);
/** The two cards of words: no thing ends at rest over either. */
const LOW = ["ranking_card", "house_card"];
/** What bars a laid thing: the standing things and the two cards of words. */
const barring = (things: ThingsSlice): Thing[] => [...standing(things), ...things.list.filter((t) => LOW.includes(t.kind) && t.where === "table" && t.heldBy === null)];
/** The stacks and the piles: flat things whose tops are LET_GO.pileM or more over the felt. They bar a laid thing that is not flat (B1849, 2). */
const piles = (things: ThingsSlice): Thing[] => things.list.filter((t) => hasKind(t.kind) && kindOf(t.kind).flat && !LOW.includes(t.kind) && t.where === "table" && t.heldBy === null && t.p[1] + halfOf(t) - TABLE.feltY >= LET_GO.pileM);
/**
 * The other men's piles: money that lies as a pile before a seat that is not the thing's own. They bar a laid thing
 * that lies flat (the lead's B1951, 4: "a stack named among a man's money does not come down inside a pile; the
 * let-go's answer counts the men's piles as taken"; B2061, Dec 6, 2026: "freePlaceNear takes the same keep-out").
 */
const menPilesFor = (things: ThingsSlice, t: Thing): Thing[] => piles(things).filter((g) => g.owner !== null && g.owner !== (t.owner ?? "You") && g.data.spot === "pile");
/**
 * HIS SIDE OF HIS LINE, BY THIS FILE'S OWN READING (the lead's B11376, Dec 18, 2026: "independently restrict
 * rays/grid to legal landings for own stack, roll and keys when aimed on the line or short; explicitly assert
 * same-side and nearest, retain every case, tolerance and all unaffected pins"; B11369: "A placement on the line is
 * not an instruction to bet."). The player sits at +z: a place is on his side when it is no nearer the table's
 * middle than LINE.radius and not on the far half of the felt. Read here from the layout's one number, not from
 * the table's isPastLineOf, so that the two are held against each other.
 */
const onHisSide = (p: readonly [number, number]): boolean => Math.hypot(p[0], p[1]) >= LINE.radius && p[1] >= 0;
/** A stack, the roll or the car keys of the player's, asked a place on his line or short of it: only a place on his side is a legal landing. */
const keepsHisSide = (t: Thing, asked: readonly [number, number]): boolean => (t.kind === "stack" || t.kind === "roll" || t.kind === "keys") && (t.owner ?? "You") === "You" && onHisSide(asked);
const placesOf = (list: readonly Thing[]): Map<string, Vec3> => new Map(list.map((t) => [t.id, [...t.p] as Vec3]));
/** How far the one of `list` that moved the most has moved since `before`, in mm, and which. */
const mostMoved = (list: readonly Thing[], before: Map<string, Vec3>): { mm: number; id: string } => {
  let out = { mm: 0, id: "" };
  for (const t of list) {
    const b = before.get(t.id)!;
    const mm = Math.hypot(t.p[0] - b[0], t.p[1] - b[1], t.p[2] - b[2]) * 1000;
    if (mm > out.mm) out = { mm, id: t.id };
  }
  return out;
};
/** The least gap, in mm, between the thing's outline with its middle at `at` and the outlines of the standing things and the two cards of words. */
const gapAt = (things: ThingsSlice, t: Thing, at: Flat, others: Flat[][] = barring(things).filter((g) => g !== t).map((g) => footprintOf(g))): number => {
  const poly = footprintOf({ ...t, p: [at[0], t.p[1], at[1]], q: qLying(yawOf(t.q)) });
  return Math.min(...others.map((o) => gapBetween(poly, o))) * 1000;
};
/**
 * The nearest free place by a reading of its own: 360 headings from `at`, each walked out in steps of 0.5 mm to its first free point (the fan's row is kept free: B1603, 4).
 * For a thing that lies flat, free is off the other men's piles too (B1951, 4; B2061).
 * `also`, for one of the five let-go things: the let-go's own reading of the thing as it would lie (B1658, 1).
 */
const nearestByRays = (things: ThingsSlice, t: Thing, at: Flat, also?: (there: Thing) => boolean): number => {
  const reach = Math.hypot(...kindOf(t.kind).size) / 2 + 0.25;
  const others = [...barring(things), ...(kindOf(t.kind).flat ? menPilesFor(things, t) : [])].filter((g) => g !== t && Math.hypot(g.p[0] - at[0], g.p[2] - at[1]) < reach + 0.2).map((g) => footprintOf(g));
  others.push(fanRowOutline());
  let least = 0.25;
  for (let h = 0; h < 360; h++) {
    const a = (h / 360) * 2 * Math.PI;
    for (let d = 0.0005; d < least; d += 0.0005) {
      const p: Flat = [at[0] + d * Math.cos(a), at[1] + d * Math.sin(a)];
      const poly = footprintOf({ ...t, p: [p[0], t.p[1], p[1]], q: qLying(yawOf(t.q)) });
      if (poly.some((c) => Math.hypot(c[0], c[1]) > TABLE.feltRadius)) continue;
      if (gapAt(things, t, p, others) >= LAY_CLEAR_M * 1000 && (!also || also({ ...t, p: [p[0], t.p[1], p[1]], q: qLying(yawOf(t.q)) }))) { least = d; break; }
    }
  }
  return least * 1000;
};
/** The left hand takes the thing, carries it over `at` 60 mm over the felt, lets go with no speed; `ticks` more are stepped. */
const layAt = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, ticks = 240): void => setDown(n, id, at, takeUp(n, id, at), ticks);
/** The left hand takes the thing and holds it 200 mm over `at`, turned as it lay (the call counts it "turned about the upright axis as it is now"). The turn it is held by. */
const takeUp = (n: ReturnType<typeof makeWorld>, id: string, at: Flat): Quat => {
  const turned: Quat = id === FAN_ID ? FLAT_Q : [...(thingById(n.things, id)?.q ?? FLAT_Q)] as Quat;
  const grip = { p: [at[0], TABLE.feltY + 0.2, at[1]] as Vec3, q: turned };
  setHand(n.world, "left", grip.p, id);
  expect(hold(n.things, id, "left", grip), `the left hand takes ${id}`).toBe(true);
  n.step(1);
  return turned;
};
/** The left hand carries the thing it holds over `at`, down to 20 mm over the felt, lets go with no speed; `ticks` more are stepped. */
const setDown = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, turned: Quat, ticks = 240): void => {
  const grip = (y: number) => ({ p: [at[0], y, at[1]] as Vec3, q: turned });
  for (let y = 0.2; y >= 0.02; y -= 0.02) {
    setHand(n.world, "left", grip(TABLE.feltY + y).p, id);
    carry(n.things, id, "left", grip(TABLE.feltY + y));
    n.step(1);
  }
  release(n.things, id, [0, 0, 0]);
  setHand(n.world, "left", [-0.3, TABLE.feltY + 0.3, 0.7], null);
  n.step(ticks);
};
const CASES: { what: string; at: Flat; by: string }[] = [
  { what: "at the player's glass", at: [0.2, 0.3], by: "glass.You" },
  { what: "at the bottle", at: [0.3, 0.2], by: "whiskey_bottle" },
];

describe("where the hand lays a thing down (B1545, 3)", () => {
  for (const c of CASES) {
    it(`a stack asked for a place ${c.what} (${c.at[0]}, ${c.at[1]}) is laid at the nearest free place beside it and no standing thing moves`, () => {
      const lines: string[] = [];
      let rays: number | undefined;
      for (const seed of [1987, 2, 5, 9]) {
        // The control: laid where it was asked for, in a world of its own.
        const old = makeWorld(seed);
        const oldStack = moneyOf(old.things, "You").find((t) => t.kind === "stack")!;
        const oldBefore = placesOf(standing(old.things));
        layAt(old, oldStack.id, c.at);
        const pushed = mostMoved(standing(old.things), oldBefore);

        const n = makeWorld(seed);
        const stack = moneyOf(n.things, "You").find((t) => t.kind === "stack")!;
        expect(gapAt(n.things, stack, c.at), "the asked place is taken").toBeLessThan(LAY_CLEAR_M * 1000);
        const answer = freePlaceNear(n.things, stack.id, c.at)!;
        expect(answer, "an answer").not.toBeNull();
        const far = Math.hypot(answer[0] - c.at[0], answer[1] - c.at[1]) * 1000;
        const gap = gapAt(n.things, stack, answer);
        // The reading by rays is the same in each night (the things lie the same at the night's start): read once.
        rays ??= nearestByRays(n.things, stack, c.at);
        expect(far, "the answer is not the asked place").toBeGreaterThan(0);
        expect(gap, "the answer is 5 mm clear of every standing thing and of the two cards of words").toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
        expect(far, "and no farther from the asked place than the nearest free place read by rays, to 1 mm").toBeLessThanOrEqual(rays + 1);
        const again = freePlaceNear(n.things, stack.id, answer)!;
        expect(again, "asked again for the answer, the answer is itself").toEqual(answer);
        const before = placesOf(standing(n.things));
        layAt(n, stack.id, answer);
        const moved = mostMoved(standing(n.things), before);
        const off = Math.hypot(stack.p[0] - answer[0], stack.p[2] - answer[1]) * 1000;
        expect(moved.mm, `${moved.id} moved`).toBe(0);
        expect(off, "the stack lies where it was laid, to 1 mm").toBeLessThanOrEqual(1);
        expect(stack.where).toBe("table");
        lines.push(`seed ${seed}: answer (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far.toFixed(2)} mm from the asked place (by rays ${rays.toFixed(2)}), ${gap.toFixed(2)} mm clear; laid there the standing thing that moved the most moved ${moved.mm.toFixed(3)} mm and the stack lies ${off.toFixed(2)} mm from the answer; laid at the asked place ${pushed.id || "none"} moved ${pushed.mm.toFixed(2)} mm`);
        expect(pushed.mm, "the control: laid at the asked place, a standing thing is moved").toBeGreaterThan(1);
        if (c.by) expect(pushed.id).toBe(c.by);
      }
      console.log(`a stack asked for a place ${c.what}:\n  ` + lines.join("\n  "));
    });
  }

  it("a free place asked for is the answer itself; what lies flat and the fixed places do not bar it (a stack into the pot, a stack onto his other stacks, beside the roll that stands there); the house card does", () => {
    const n = makeWorld(1987);
    const money = moneyOf(n.things, "You").filter((t) => t.kind === "stack");
    const stack = money[0]!;
    const other = money.find((t) => Math.hypot(t.p[0] - stack.p[0], t.p[2] - stack.p[2]) > 0.03)!;
    const house = n.things.list.find((t) => t.kind === "house_card")!;
    // His other stack's place, with this stack's own turn, is 4.96 mm from his roll, which stands: under 5 mm.
    // The answer there is the nearest free place, no more than the search's 1 mm beside it, on his other stack.
    const onOther: Flat = [other.p[0], other.p[2]];
    const beside = freePlaceNear(n.things, stack.id, onOther)!;
    const besideMm = Math.hypot(beside[0] - onOther[0], beside[1] - onOther[1]) * 1000;
    console.log(`a stack asked onto his other stack's place: ${gapAt(n.things, stack, onOther).toFixed(2)} mm from what stands there; the answer is ${besideMm.toFixed(2)} mm beside it and ${gapAt(n.things, stack, beside).toFixed(2)} mm clear`);
    expect(besideMm).toBeLessThanOrEqual(1 + 1e-6);
    expect(gapAt(n.things, stack, beside)).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    expect(gapBetween(footprintOf({ ...stack, p: [beside[0], stack.p[1], beside[1]], q: qLying(yawOf(stack.q)) }), footprintOf(other)), "it lies on his other stack").toBe(0);
    const free: Flat[] = [[0, 0.02], [0.15, 0.02]];
    for (const at of free) {
      expect(gapAt(n.things, stack, at), `(${at[0]}, ${at[1]}) is clear of what stands and of the two cards`).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000);
      expect(freePlaceNear(n.things, stack.id, at), `(${at[0]}, ${at[1]})`).toEqual(at);
    }
    const on: Flat = [house.p[0], house.p[2]];
    const off = freePlaceNear(n.things, stack.id, on)!;
    const far = Math.hypot(off[0] - on[0], off[1] - on[1]) * 1000;
    const rays = nearestByRays(n.things, stack, on);
    expect(gapAt(n.things, stack, off), "asked onto the house card: the answer is 5 mm clear of it").toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    expect(far).toBeLessThanOrEqual(rays + 1);
    const before = placesOf(barring(n.things));
    layAt(n, stack.id, off);
    const moved = mostMoved(barring(n.things), before);
    const lies = Math.hypot(stack.p[0] - off[0], stack.p[2] - off[1]) * 1000;
    console.log(`a stack asked onto the house card's middle: answer ${far.toFixed(2)} mm from it (by rays ${rays.toFixed(2)}), ${gapAt(n.things, stack, off).toFixed(2)} mm clear; laid there it lies ${lies.toFixed(2)} mm from the answer and the thing that moved the most moved ${moved.mm.toFixed(3)} mm`);
    expect(moved.mm, `${moved.id} moved`).toBe(0);
    expect(lies).toBeLessThanOrEqual(1);
    expect(freePlaceNear(n.things, "no such thing", [0, 0])).toBeNull();
    const list = JSON.stringify(n.things.list);
    freePlaceNear(n.things, stack.id, [0.2, 0.3]);
    expect(JSON.stringify(n.things.list), "nothing is moved or remembered by the asking").toBe(list);
  });

  it("the player's glass asked for a place at the bottle stands beside it; a die asked for a place in the ashtray lies beside it", () => {
    const n = makeWorld(1987);
    const lines: string[] = [];
    for (const [id, target] of [["glass.You", "whiskey_bottle"], ["die", "ashtray"]] as const) {
      const t = id === "die" ? n.things.list.find((g) => g.kind === "die" && g.where === "table")! : thingById(n.things, id)!;
      const by = n.things.list.find((g) => g.kind === target && g.where === "table")!;
      const at: Flat = [by.p[0], by.p[2]];
      const answer = freePlaceNear(n.things, t.id, at)!;
      const far = Math.hypot(answer[0] - at[0], answer[1] - at[1]) * 1000;
      const gap = gapAt(n.things, t, answer);
      // The player's glass is one of the five let-go things: a place is free for it only where the let-go leaves it
      // (B1658, 1): LANDING.clearM clear of every thing, the pot's disc and the card places (landing.ts, blockersOf).
      const around = blockersOf(n.things.list, false, new Set([t.id]));
      const rays = nearestByRays(n.things, t, at, id === "glass.You" ? (there) => around.every((b) => gapBetween(footprintOf(there), b.poly) >= LANDING.clearM - 1e-6) : undefined);
      expect(gap).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
      expect(far).toBeLessThanOrEqual(rays + 1);
      lines.push(`${t.id} asked for the ${target}'s middle: answer ${far.toFixed(2)} mm from it (by rays ${rays.toFixed(2)}), ${gap.toFixed(2)} mm clear`);
    }
    console.log(lines.join("\n"));
  });

  it("the fan asked for its own row's middle: the row's middle when the row is free; with the player's glass standing in the row, another place, and laid there the glass moves 0 mm", () => {
    const n = makeWorld(1987, true);
    const things = n.things;
    const mid: Flat = [ROWS.You.at[0], ROWS.You.at[1]];
    const grip = { p: [0.05, TABLE.feltY + 0.3, 0.45] as Vec3, q: FLAT_Q };
    setHand(n.world, "left", grip.p, FAN_ID);
    expect(hold(things, FAN_ID, "left", grip)).toBe(true);
    n.step(2);
    expect(freePlaceNear(things, FAN_ID, mid), "the row is free").toEqual(mid);
    // His glass is stood in the row.
    const glass = thingById(things, "glass.You")!;
    glass.p = [mid[0], glass.p[1], mid[1]];
    n.step(2);
    const answer = freePlaceNear(things, FAN_ID, mid)!;
    expect(answer, "an answer").not.toBeNull();
    const far = Math.hypot(answer[0] - mid[0], answer[1] - mid[1]) * 1000;
    expect(far, "the row is not free: the answer is not the row's middle").toBeGreaterThan(0);
    const before = placesOf(barring(things));
    // The hand is put so that the middle of the held cards is over the answer (release lays the row about that middle).
    const held = things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan");
    const at = { p: [answer[0], TABLE.feltY + 0.12, answer[1]] as Vec3, q: FLAT_Q };
    for (let i = 0; i < 3; i++) {
      setHand(n.world, "left", at.p, FAN_ID);
      carry(things, FAN_ID, "left", at);
      at.p = [at.p[0] + answer[0] - held.reduce((s, t) => s + t.p[0], 0) / held.length, at.p[1], at.p[2] + answer[1] - held.reduce((s, t) => s + t.p[2], 0) / held.length];
    }
    setHand(n.world, "left", at.p, FAN_ID);
    carry(things, FAN_ID, "left", at);
    n.step(1);
    release(things, FAN_ID, [0, 0, 0]);
    setHand(n.world, "left", [-0.3, TABLE.feltY + 0.3, 0.7], null);
    n.step(240);
    const cards = things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "row");
    expect(cards.length, "his five cards lie in a row").toBe(5);
    const moved = mostMoved(barring(things), before);
    const gap = Math.min(...cards.map((t) => Math.min(...barring(things).map((g) => gapBetween(footprintOf(t), footprintOf(g)))))) * 1000;
    const midNow: Flat = [cards.reduce((s, t) => s + t.p[0], 0) / 5, cards.reduce((s, t) => s + t.p[2], 0) / 5];
    const off = Math.hypot(midNow[0] - answer[0], midNow[1] - answer[1]) * 1000;
    console.log(`the fan asked for its own row's middle with the glass standing there: answer (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far.toFixed(2)} mm from the row's middle; laid there the row's middle lies ${off.toFixed(2)} mm from the answer, the cards' least gap to a standing thing or a card of words ${gap.toFixed(2)} mm, the thing that moved the most moved ${moved.mm.toFixed(3)} mm`);
    expect(moved.mm, `${moved.id} moved`).toBe(0);
    expect(gap).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    expect(off).toBeLessThanOrEqual(1);
  });
  it("the number is 5 mm and stands in one place (B1603, 2)", () => {
    expect(LAY_CLEAR_M).toBe(0.005);
  });

  // One row for each kind of thing on the table (B1603, 4): asked for the row's middle, the answer lies outside the row.
  const KINDS = [...new Set(makeWorld(1987).things.list.filter((t) => hasKind(t.kind) && t.where === "table" && t.heldBy === null).map((t) => t.kind))].sort();
  it("the kinds of thing on the table are the 18 the rows below ask with", () => {
    expect(KINDS.length).toBe(18);
  });
  for (const kind of KINDS) {
    it(`the fan's row is kept free (B1603, 4): a ${kind} asked for the row's middle is answered outside the row with 5 mm about it`, () => {
      const row = fanRowOutline();
      const mid: Flat = [ROWS.You.at[0], ROWS.You.at[1]];
      const n = makeWorld(1987);
      const t = n.things.list.find((g) => g.kind === kind && g.where === "table" && g.heldBy === null)!;
      const answer = freePlaceNear(n.things, t.id, mid);
      expect(answer, "an answer").not.toBeNull();
      const laid: Thing = { ...t, p: [answer![0], t.p[1], answer![1]], q: qLying(yawOf(t.q)), data: { ...t.data, tip: false } };
      const gap = gapBetween(footprintOf(laid), row) * 1000;
      console.log(`${kind} (${t.id}) asked for the row's middle: the answer lies ${(Math.hypot(answer![0] - mid[0], answer![1] - mid[1]) * 1000).toFixed(1)} mm from it, ${gap.toFixed(2)} mm outside the row`);
      expect(gap).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    });
  }

  it("the house card can still bar the row where the flat of the hand has shoved it: within 5 mm of the row the fan is answered another place (B1606, 2)", () => {
    const n = makeWorld(1987, true);
    const things = n.things;
    const mid: Flat = [ROWS.You.at[0], ROWS.You.at[1]];
    const row = fanRowOutline();
    const house = things.list.find((t) => t.kind === "house_card")!;
    const home: Vec3 = [...house.p];
    const grip = { p: [0.05, TABLE.feltY + 0.3, 0.45] as Vec3, q: FLAT_Q };
    setHand(n.world, "left", grip.p, FAN_ID);
    expect(hold(things, FAN_ID, "left", grip)).toBe(true);
    n.step(2);
    const atHome = gapBetween(footprintOf(house), row) * 1000;
    expect(freePlaceNear(things, FAN_ID, mid), "the fan is answered its own row; the house card at its place does not bar it").toEqual(mid);
    let first = -1;
    for (let mm = 0; mm <= 40 && first < 0; mm++) {
      house.p = [home[0], home[1], home[2] + mm / 1000];
      const a = freePlaceNear(things, FAN_ID, mid)!;
      if (a[0] !== mid[0] || a[1] !== mid[1]) first = mm;
    }
    const gapThen = gapBetween(footprintOf(house), row) * 1000;
    console.log(`the house card at its place is ${atHome.toFixed(2)} mm from the row; moved ${first} mm toward the player (${gapThen.toFixed(2)} mm from the row) the fan asked for its row's middle is answered another place`);
    expect(first, "it bars the row once it is nearer than 5 mm").toBeGreaterThan(0);
    expect(gapThen).toBeLessThan(LAY_CLEAR_M * 1000);
    // With the house card at (0.000, 0.281) (the lead's B1899, 2) the millimetre before reads 4.9999999999999485
    // + ... = 5 less the arithmetic's last bits: the file's own 1e-6 mm is allowed here as in the line below.
    expect(gapThen + 1).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    // The house card itself, asked for the row's middle, is answered outside the row (it is not the fan).
    house.p = home;
    const a = freePlaceNear(things, house.id, mid)!;
    const laid: Thing = { ...house, p: [a[0], house.p[1], a[1]], q: qLying(yawOf(house.q)) };
    expect(gapBetween(footprintOf(laid), row) * 1000).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
  });

  it("a place not wholly on the felt is answered the nearest free place wholly on the felt (B1606, 3)", () => {
    const n = makeWorld(1987);
    const lines: string[] = [];
    const stack = moneyOf(n.things, "You").find((t) => t.kind === "stack")!;
    const die = n.things.list.find((t) => t.kind === "die" && t.where === "table")!;
    for (const t of [stack, die]) {
      for (const out of [0.47, 0.52, 0.56, 0.63, 0.9]) {
        const at: Flat = [-out * Math.sin(0.6), out * Math.cos(0.6)];
        const answer = freePlaceNear(n.things, t.id, at);
        expect(answer, `${t.kind} asked ${out} m out: an answer`).not.toBeNull();
        const laid: Thing = { ...t, p: [answer![0], t.p[1], answer![1]], q: qLying(yawOf(t.q)), data: { ...t.data, tip: false } };
        const far = Math.max(...footprintOf(laid).map((p) => Math.hypot(p[0], p[1])));
        expect(far, `${t.kind} asked ${out} m out: its farthest corner at the answer`).toBeLessThanOrEqual(TABLE.feltRadius);
        const moved = Math.hypot(answer![0] - at[0], answer![1] - at[1]) * 1000;
        // No free place wholly on the felt is nearer by more than 1 mm: read along the ray to the table's middle.
        // (Free, for a thing that is not flat, is off the stacks and piles too: the lead's B1849, 2, Dec 6, 2026.)
        const others = [...barring(n.things), ...(kindOf(t.kind).flat ? [] : piles(n.things))].filter((g) => g !== t).map((g) => footprintOf(g));
        // (And off the fan's row, which is kept free of every laid thing, B1603, 4, as `nearestByRays` above reads
        // it. Not read here until Dec 15, 2026: with the player's second pile at T's spot the ray at 0.47 m crosses
        // a pocket 2 mm deep between the felt's edge and his roll, 6.2 mm from the roll and in the row's 5 mm.)
        others.push(fanRowOutline());
        let nearer = false;
        for (let d = 0; d < moved - 1 && !nearer; d += 0.5) {
          const k = 1 - d / 1000 / out;
          const p: Flat = [at[0] * k, at[1] * k];
          const g: Thing = { ...laid, p: [p[0], t.p[1], p[1]] };
          nearer = Math.max(...footprintOf(g).map((c) => Math.hypot(c[0], c[1]))) <= TABLE.feltRadius - 0.001 && gapAt(n.things, t, p, others) >= LAY_CLEAR_M * 1000;
        }
        expect(nearer, `${t.kind} asked ${out} m out: a place more than 1 mm nearer along the ray to the middle`).toBe(false);
        lines.push(`${t.kind} ${(out * 1000).toFixed(0)} out: answer ${moved.toFixed(1)} mm off, farthest corner ${(far * 1000).toFixed(1)}`);
      }
    }
    // Laid at the answer the stack lies there on the felt.
    const at: Flat = [-0.52 * Math.sin(0.6), 0.52 * Math.cos(0.6)];
    const answer = freePlaceNear(n.things, stack.id, at)!;
    layAt(n, stack.id, answer);
    const lies = Math.hypot(stack.p[0] - answer[0], stack.p[2] - answer[1]) * 1000;
    const corner = Math.max(...footprintOf(stack).map((p) => Math.hypot(p[0], p[1])));
    console.log(`${lines.join("; ")}; the stack laid at its answer for 520 out lies ${lies.toFixed(2)} mm from it, farthest corner ${(corner * 1000).toFixed(1)} mm out (felt ${(TABLE.feltRadius * 1000).toFixed(0)})`);
    expect(lies).toBeLessThanOrEqual(1);
    expect(corner).toBeLessThanOrEqual(TABLE.feltRadius);
  });
  // The layout had the two cards of words 5.000 mm apart until the lead's B2219 and B2240 (Dec 7, 2026) took the
  // house card from (0.000, 0.281) to (0.005, 0.286), 10.00 mm from the ranking card, for the ashtray's room. The
  // tie is still the case this row and the two after it hold, so they lay the ranking card and its home 5.000 mm
  // from the house card where it lies now, toward it (the ranking card at (0, 0.166); nothing else is within 5 mm
  // of it there).
  const cardsATieApart = (list: readonly Thing[]): void => {
    const house = list.find((t) => t.kind === "house_card")!;
    const ranking = list.find((t) => t.kind === "ranking_card")!;
    const far = gapBetween(footprintOf(house), footprintOf(ranking)) - LAY_CLEAR_M;
    ranking.p = [ranking.p[0], ranking.p[1], ranking.p[2] + far];
    ranking.data.homeX = ranking.p[0];
    ranking.data.homeZ = ranking.p[2];
  };
  it("the house card and the ranking card, laid 5.000 mm apart as the layout had them, asked over their own places are answered their own places (a tie is not under the bar)", () => {
    const n = makeWorld(1987);
    cardsATieApart(n.things.list);
    const house = n.things.list.find((t) => t.kind === "house_card")!;
    const ranking = n.things.list.find((t) => t.kind === "ranking_card")!;
    const apart = gapBetween(footprintOf(house), footprintOf(ranking)) * 1000;
    console.log(`the house card at its place and the ranking card laid at (${ranking.p[0].toFixed(3)}, ${ranking.p[2].toFixed(3)}) lie ${apart.toFixed(6)} mm apart`);
    expect(Math.abs(apart - LAY_CLEAR_M * 1000), "the gap is the bar's number").toBeLessThan(1e-6);
    for (const t of [house, ranking]) {
      const at: Flat = [t.p[0], t.p[2]];
      expect(freePlaceNear(n.things, t.id, at), `${t.id} over its own place`).toEqual(at);
    }
  });
  // The lead's B1630 (5), Dec 6, 2026: "a thing's own home is free for itself. Asked over its own place a thing
  // is answered its own place, 0 mm off, while each neighbour within 5 mm stands at its own home too; the 5 mm
  // count against a thing that is away from its home." The layout had the roll and the ashtray 4.29 mm apart and
  // had the two cards of words 5.00 mm apart. The lead's B1897 (3) and B1931 (2) took the ashtray to (-0.163, 0.184),
  // 5.68 mm from the roll, and B2219 and B2240 to (-0.152, 0.182), 9.79 mm from it: for the first two rows the
  // ashtray and its home are laid 4.29 mm from the roll, along the line of the two middles, as the layout had
  // them. For the last two the ranking card and its home are laid 5.00 mm from the house card, as far apart as the
  // layout had them (see `cardsATieApart`).
  for (const [who, neighbour] of [["roll.You.0", "ashtray"], ["ashtray", "roll.You.0"], ["house_card", "ranking_card"], ["ranking_card", "house_card"]] as const) {
    it(`${who} asked over its own place is answered its own place, 0 mm off, while ${neighbour} stands at its own home; with ${neighbour} 1 mm off its home toward it, the 5 mm count`, () => {
      const find = (n: ReturnType<typeof makeWorld>, name: string): Thing => n.things.list.find((g) => g.id === name || g.kind === name)!;
      const n = makeWorld(1987);
      const t = find(n, who);
      const g = find(n, neighbour);
      expect(t, who).toBeTruthy();
      expect(g, neighbour).toBeTruthy();
      if (who === "house_card" || neighbour === "house_card") cardsATieApart(n.things.list);
      if (who === "ashtray" || neighbour === "ashtray") {
        const ash = find(n, "ashtray");
        const roll = find(n, "roll.You.0");
        const far = gapBetween(footprintOf(ash), footprintOf(roll)) - 0.00429;
        const line = Math.hypot(roll.p[0] - ash.p[0], roll.p[2] - ash.p[2]);
        ash.p = [ash.p[0] + ((roll.p[0] - ash.p[0]) / line) * far, ash.p[1], ash.p[2] + ((roll.p[2] - ash.p[2]) / line) * far];
        ash.data.homeX = ash.p[0];
        ash.data.homeZ = ash.p[2];
      }
      const at: Flat = [t.p[0], t.p[2]];
      const apart = gapBetween(footprintOf(t), footprintOf(g)) * 1000;
      const answer = freePlaceNear(n.things, t.id, at)!;
      const off = Math.hypot(answer[0] - at[0], answer[1] - at[1]) * 1000;
      // The neighbour away from its home: 1 mm nearer, along the line of the two middles.
      const d = Math.hypot(t.p[0] - g.p[0], t.p[2] - g.p[2]);
      g.p = [g.p[0] + ((t.p[0] - g.p[0]) / d) * 0.001, g.p[1], g.p[2] + ((t.p[2] - g.p[2]) / d) * 0.001];
      const nearer = gapBetween(footprintOf(t), footprintOf(g)) * 1000;
      const then = freePlaceNear(n.things, t.id, at)!;
      const thenOff = Math.hypot(then[0] - at[0], then[1] - at[1]) * 1000;
      console.log(`${who} at its place, ${apart.toFixed(2)} mm from ${neighbour} at its home: answered ${off.toFixed(2)} mm off its place; with ${neighbour} 1 mm off its home (${nearer.toFixed(2)} mm apart): answered ${thenOff.toFixed(2)} mm off`);
      expect(apart, "the layout has them no more than 5 mm apart").toBeLessThanOrEqual(LAY_CLEAR_M * 1000 + 1e-6);
      expect(off, "over its own place: its own place").toBe(0);
      expect(nearer, "the neighbour, away from its home, is under 5 mm from it").toBeLessThan(LAY_CLEAR_M * 1000);
      expect(thenOff, "the 5 mm count against a thing away from its home").toBeGreaterThan(0);
    });
  }
  it("the ranking card held near its own place is answered its own place, where release lays it turned as it lay; no other thing moves", () => {
    const n = makeWorld(1987);
    const t = n.things.list.find((g) => g.kind === "ranking_card")!;
    const home: Flat = [t.p[0], t.p[2]];
    const yaw = yawOf(t.q);
    const over: Flat = [home[0] + 0.03, home[1] - 0.02];
    const grip = (y: number) => ({ p: [over[0], TABLE.feltY + y, over[1]] as Vec3, q: FLAT_Q });
    setHand(n.world, "left", grip(0.2).p, t.id);
    expect(hold(n.things, t.id, "left", grip(0.2)), "the left hand takes the ranking card").toBe(true);
    n.step(1);
    for (let y = 0.2; y >= 0.02; y -= 0.02) {
      setHand(n.world, "left", grip(y).p, t.id);
      carry(n.things, t.id, "left", grip(y));
      n.step(1);
    }
    const heldTurn = Math.abs(yawOf(t.q) - yaw) * 180 / Math.PI;
    expect(heldTurn, "the hand holds it turned otherwise than it lay (degrees)").toBeGreaterThan(45);
    const answer = freePlaceNear(n.things, t.id, over)!;
    const off = Math.hypot(answer[0] - home[0], answer[1] - home[1]) * 1000;
    const others = barring(n.things).filter((g) => g !== t);
    const before = placesOf(others);
    release(n.things, t.id, [0, 0, 0]);
    setHand(n.world, "left", [-0.3, TABLE.feltY + 0.3, 0.7], null);
    n.step(240);
    const lies = Math.hypot(t.p[0] - answer[0], t.p[2] - answer[1]) * 1000;
    const moved = mostMoved(others, before);
    console.log(`the ranking card held ${heldTurn.toFixed(0)} degrees from its turn, 36.1 mm from its place: the answer lies ${off.toFixed(2)} mm from its place; let go, it lies ${lies.toFixed(2)} mm from the answer, turned ${(Math.abs(yawOf(t.q) - yaw) * 180 / Math.PI).toFixed(2)} degrees from its turn; the thing that moved the most (${moved.id}) moved ${moved.mm.toFixed(3)} mm`);
    expect(answer, "the answer is its own place").toEqual(home);
    expect(lies, "let go, it lies at the answer").toBeLessThanOrEqual(1);
    expect(moved.mm, `${moved.id} moved`).toBe(0);
  });
});

/**
 * THE CALL SAYS WHERE RELEASE LAYS THE FIVE LET-GO THINGS (the lead's B1658 (1), Dec 6, 2026): "for the five
 * let-go things the call answers only a place where the let-go lets the thing stay, and a place asked within
 * 1 mm of home is home." The five: the player's glass, his roll, the keys, the house card, the ranking card
 * (letgo.ts). Before, the call read 5 mm clear of what stands and the let-go read 10 mm clear of every thing,
 * the pot's disc and the card places, so a thing laid at the answer went on to another place.
 */
const LET_GO_IDS = (things: ThingsSlice): { name: string; id: string }[] => [
  { name: "the player's glass", id: "glass.You" },
  { name: "the player's roll", id: things.list.find((t) => t.kind === "roll" && t.owner === "You")!.id },
  { name: "the keys", id: things.list.find((t) => t.kind === "keys")!.id },
  { name: "the house card", id: things.list.find((t) => t.kind === "house_card")!.id },
  { name: "the ranking card", id: things.list.find((t) => t.kind === "ranking_card")!.id },
];
/** Every thing on the table but `t`, in no hand. */
const allBut = (things: ThingsSlice, t: Thing): Thing[] => things.list.filter((g) => g !== t && hasKind(g.kind) && g.where === "table" && g.heldBy === null);
/**
 * The hand takes the thing up over its own place, asks the call for `at` with the thing in the hand, and lays
 * it at the answer. Measure a guide on its first rest, before a man brings it
 * back. Keep watching the other things through the return as well.
 */
const laidAtAnswer = (seed: number, name: string, at: Flat) => {
  const n = makeWorld(seed);
  const id = LET_GO_IDS(n.things).find((g) => g.name === name)!.id;
  const t = thingById(n.things, id)!;
  const before = placesOf(allBut(n.things, t));
  const turned = takeUp(n, id, [t.p[0], t.p[2]]);
  const answer = freePlaceNear(n.things, id, at);
  expect(answer, `${name} asked for (${at[0]}, ${at[1]}), seed ${seed}: an answer`).not.toBeNull();
  const guide = LOW.includes(t.kind);
  setDown(n, id, answer!, turned, guide ? 0 : 240);
  if (guide) {
    for (let k = 0; !t.asleep && k < 240; k++) {
      const [x, y, z] = t.p;
      n.step();
      expect(n.things.happened.some(e => e.id === id && e.what === "came_back"), "no pickup before rest").toBe(false);
      expect(Math.hypot(t.p[0] - x, t.p[1] - y, t.p[2] - z) * 1000, "mm per tick to first rest").toBeLessThanOrEqual(60);
    }
  }
  const moved = mostMoved(allBut(n.things, t), before);
  const landing = { answer: answer!, far: Math.hypot(answer![0] - at[0], answer![1] - at[1]) * 1000, off: Math.hypot(t.p[0] - answer![0], t.p[2] - answer![1]) * 1000, moved, where: t.where };
  const returned = guide ? checkSettledGuide(n.things, t, n.step) : null;
  if (guide) expect(mostMoved(allBut(n.things, t), before).mm, "other things after return").toBe(0);
  return { ...landing, returned };
};
const ASKED: { what: string; name: string; at: Flat }[] = [
  { what: "the player's glass over the middle of his row", name: "the player's glass", at: [ROWS.You.at[0], ROWS.You.at[1]] },
  { what: "the keys at (0.44, 0)", name: "the keys", at: [0.44, 0] },
  { what: "the player's roll at (0.44, 0)", name: "the player's roll", at: [0.44, 0] },
];
describe("the call says where release lays the five let-go things (B1658, 1)", () => {
  for (const c of ASKED) {
    it(`${c.what}: laid at the answer it lies there to 1 mm and no other thing moves`, () => {
      const lines: string[] = [];
      for (const seed of [1987, 2, 5, 9]) {
        const r = laidAtAnswer(seed, c.name, c.at);
        lines.push(`seed ${seed}: answer (${r.answer[0].toFixed(4)}, ${r.answer[1].toFixed(4)}), ${r.far.toFixed(2)} mm from the asked place; laid there it lies ${r.off.toFixed(2)} mm from the answer; the other thing that moved the most moved ${r.moved.mm.toFixed(3)} mm`);
        expect(r.where, `seed ${seed}`).toBe("table");
        expect(r.off, `seed ${seed}: it lies at the answer, to 1 mm`).toBeLessThanOrEqual(1);
        expect(r.moved.mm, `seed ${seed}: ${r.moved.id} moved`).toBe(0);
      }
      console.log(`${c.what}:\n  ` + lines.join("\n  "));
    });
  }

  for (const name of ["the player's glass", "the player's roll", "the keys", "the house card", "the ranking card"]) {
    it(`${name} asked for 16 places about the felt: laid at each answer it lies there to 1 mm and no other thing moves`, () => {
      let worst = { off: 0, at: "" };
      let most = { mm: 0, at: "", id: "" };
      let farthest = 0;
      let count = 0;
      let returns = 0, latest = 0, longest = 0;
      for (let i = 0; i < 16; i++) {
        // Two rings of eight: 0.25 m and 0.42 m from the middle.
        const a = (2 * Math.PI * (i >> 1)) / 8 + (i & 1) * 0.3;
        const d = i & 1 ? 0.42 : 0.25;
        const at: Flat = [d * Math.cos(a), d * Math.sin(a)];
        const r = laidAtAnswer(1987, name, at);
        if (r.returned) {
          returns += r.returned.back;
          latest = Math.max(latest, r.returned.arrival);
          longest = Math.max(longest, r.returned.longest);
        }
        const label = `(${at[0].toFixed(3)}, ${at[1].toFixed(3)})`;
        count++;
        farthest = Math.max(farthest, r.far);
        if (r.off > worst.off) worst = { off: r.off, at: label };
        if (r.moved.mm > most.mm) most = { mm: r.moved.mm, at: label, id: r.moved.id };
        expect(r.where, label).toBe("table");
      }
      console.log(`${name}, ${count} asked places: the answer lies ${farthest.toFixed(2)} mm from the asked place at the most; laid at the answer it lies ${worst.off.toFixed(2)} mm from it at the most${worst.at ? " (asked " + worst.at + ")" : ""}; another thing moved ${most.mm.toFixed(3)} mm at the most${most.id ? " (" + most.id + ", asked " + most.at + ")" : ""}`);
      expect(worst.off, `it lies at the answer, to 1 mm (asked ${worst.at})`).toBeLessThanOrEqual(1);
      expect(most.mm, `${most.id} moved (asked ${most.at})`).toBe(0);
      if (name === "the house card" || name === "the ranking card") {
        expect(returns).toBeGreaterThan(0);
        expect(returns).toBeLessThan(count);
        console.log(`${name}: ${returns} returns, ${count - returns} kept in place; latest arrival ${latest} ticks after rest, greatest step ${longest.toFixed(3)} mm`);
      }
    });
  }

  it("a place asked within 1 mm of home is home: each of the five asked 0.66 mm from its own place is answered its own place, 0 mm off", () => {
    const lines: string[] = [];
    for (const seed of [1987, 5]) {
      const n = makeWorld(seed);
      for (const g of LET_GO_IDS(n.things)) {
        const t = thingById(n.things, g.id)!;
        const home = homeOf(n.things, t)!;
        expect(Math.hypot(t.p[0] - home.at[0], t.p[2] - home.at[1]) * 1000, `${g.name} lies at its home`).toBeLessThan(0.1);
        const at: Flat = [home.at[0] + 0.00066 * Math.cos(1), home.at[1] + 0.00066 * Math.sin(1)];
        const answer = freePlaceNear(n.things, g.id, at)!;
        const off = Math.hypot(answer[0] - home.at[0], answer[1] - home.at[1]) * 1000;
        lines.push(`seed ${seed}, ${g.name}: asked 0.66 mm from its place, answered ${off.toFixed(2)} mm from its place`);
        expect(off, `${g.name}, seed ${seed}`).toBe(0);
      }
    }
    console.log("asked within 1 mm of home:\n  " + lines.join("\n  "));
  });
});

/**
 * A PLACE WITH ROOM ABOUT IT, FOR A THING THAT WILL BE SENT (the lead's B1711 (1) and (2), Dec 6, 2026): "A thing
 * that will be SENT is given a place with room about it; a place under 6 mm long on the stroke's line is no
 * place to send to." "Row first in your own tests: a place answered with a margin m is one where the thing
 * stays at the place and at 8 points on the circle of radius m about it, by restOf, on seeds 2 and 1987, for
 * the keys beside Donnie's piles and for one more thing of your choice."
 * The other thing is the player's roll asked for a place at the bottle: on the player's side of his line, where
 * the let-go's own 10 mm count, as the keys beside Donnie's piles lie past it.
 * "Stays": let go there with no speed 1 mm over the felt, played ahead by the table's own call (ahead.ts,
 * restOfLetGo), it is at rest on the table within 1 mm of where it was let go.
 */
describe("a place with room about it for a thing that will be sent (B1711, 2)", () => {
  const ROOM_M = 0.01;
  const SENT: { what: string; id: string; at: Flat }[] = [
    { what: "the keys beside Donnie's piles", id: "keys", at: [0.44, 0] },
    { what: "the player's roll at the bottle", id: "roll.You.0", at: [0.3, 0.2] },
  ];
  /** How far from each of the place and the 8 points on the circle of `m` about it the thing lies at rest, let go there with no speed, in mm; -1 where it is not at rest on the table. */
  const offAbout = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, m: number): number[] => {
    const t = thingById(n.things, id)!;
    const y = TABLE.feltY + halfOf(t) + 0.001;
    const points: Flat[] = [at, ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Flat => [at[0] + m * Math.cos((k * Math.PI) / 4), at[1] + m * Math.sin((k * Math.PI) / 4)])];
    return points.map((p) => {
      const r = restOfLetGo(n.things, id, [p[0], y, p[1]], [0, 0, 0])!;
      return r.atRest && r.where === "table" ? Math.hypot(r.at[0] - p[0], r.at[2] - p[1]) * 1000 : -1;
    });
  };
  for (const c of SENT) {
    for (const seed of [2, 1987]) {
      it(`${c.what}, seed ${seed}: asked for (${c.at[0]}, ${c.at[1]}) with a margin of 10 mm it is answered a place where it stays, and stays at 8 points on the circle of 10 mm about it`, () => {
        const n = makeWorld(seed, true);
        takeUp(n, c.id, [0.1, 0.25]);
        const before = placesOf(n.things.list);
        const bare = freePlaceNear(n.things, c.id, c.at)!;
        const answer = freePlaceNear(n.things, c.id, c.at, ROOM_M)!;
        expect(bare, "an answer with no margin").not.toBeNull();
        expect(answer, "an answer with the margin").not.toBeNull();
        if (keepsHisSide(thingById(n.things, c.id)!, c.at)) {
          expect(onHisSide(bare), "asked on his line or short of it, the answer with no margin is on his side of it (B11376)").toBe(true);
          expect(onHisSide(answer), "asked on his line or short of it, the answer with the margin is on his side of it (B11376)").toBe(true);
        }
        const offBare = offAbout(n, c.id, bare, ROOM_M);
        const off = offAbout(n, c.id, answer, ROOM_M);
        const far = (p: Flat): number => Math.hypot(p[0] - c.at[0], p[1] - c.at[1]) * 1000;
        const went = (o: number[]): number => o.filter((mm) => mm < 0 || mm > 1).length;
        console.log(
          `${c.what}, seed ${seed}, asked (${c.at[0]}, ${c.at[1]}), MEASURED:\n` +
            `  with no margin: answer (${bare[0].toFixed(4)}, ${bare[1].toFixed(4)}), ${far(bare).toFixed(2)} mm from the asked place; let go at it and at 8 points 10 mm about it, it lies ${offBare.map((mm) => mm.toFixed(1)).join(", ")} mm from where it was let go (${went(offBare)} of 9 do not stay)\n` +
            `  with 10 mm: answer (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far(answer).toFixed(2)} mm from the asked place; it lies ${off.map((mm) => mm.toFixed(3)).join(", ")} mm from where it was let go (${went(off)} of 9 do not stay)`,
        );
        expect(Math.min(...off), "at rest on the table at each of the 9").toBeGreaterThanOrEqual(0);
        expect(Math.max(...off), "it stays at the answer and at the 8 points about it, to 1 mm").toBeLessThanOrEqual(1);
        expect(far(answer), "the answer with room is no nearer the asked place than the answer without").toBeGreaterThanOrEqual(far(bare) - 1e-6);
        expect(freePlaceNear(n.things, c.id, answer, ROOM_M), "asked again for the answer with the same margin, the answer is itself").toEqual(answer);
        expect(mostMoved(n.things.list, before).mm, "asking moves nothing").toBe(0);
      });
      it(`${c.what}, seed ${seed}: the answer with the margin lies no more than 10 mm farther from the asked place than the nearest such place found by a plain search over a 5 mm grid (B1735, 2; B1747, 4)`, () => {
        const n = makeWorld(seed, true);
        takeUp(n, c.id, [0.1, 0.25]);
        const t = thingById(n.things, c.id)!;
        const answer = freePlaceNear(n.things, c.id, c.at, ROOM_M)!;
        const far = (p: Flat): number => Math.hypot(p[0] - c.at[0], p[1] - c.at[1]) * 1000;
        // What bars a place for a thing that will be sent: all that stands, the two cards of words, each stack and pile whose top is LET_GO.pileM or more over the felt, the fan's row.
        const bars = n.things.list.filter((g) => g !== t && hasKind(g.kind) && g.where === "table" && g.heldBy === null && (LOW.includes(g.kind) || g.p[1] + halfOf(g) - TABLE.feltY >= 0.004)).map((g) => footprintOf(g));
        bars.push(fanRowOutline());
        const clear = (LAY_CLEAR_M + ROOM_M) * 1000;
        // B11376: for a thing of his that keeps his side, a place of the grid past his line is no legal landing.
        const sameSide = keepsHisSide(t, c.at);
        if (sameSide) expect(onHisSide(answer), "asked on his line or short of it, the answer is on his side of it (B11376)").toBe(true);
        const grid: Flat[] = [];
        for (let i = -60; i <= 60; i++) for (let k = -60; k <= 60; k++) grid.push([c.at[0] + i * 0.005, c.at[1] + k * 0.005]);
        grid.sort((p, q) => far(p) - far(q));
        let nearest: Flat | null = null;
        let read = 0;
        for (const p of grid) {
          if (far(p) > far(answer) + 10) break;
          if (sameSide && !onHisSide(p)) continue;
          const poly = footprintOf({ ...t, p: [p[0], t.p[1], p[1]], q: qLying(yawOf(t.q)) });
          if (poly.some((v) => Math.hypot(v[0], v[1]) > TABLE.feltRadius - ROOM_M)) continue;
          if (Math.min(...bars.map((o) => gapBetween(poly, o))) * 1000 < clear) continue;
          read++;
          const off = offAbout(n, c.id, p, ROOM_M);
          if (Math.min(...off) >= 0 && Math.max(...off) <= 1) { nearest = p; break; }
        }
        const between = nearest ? Math.hypot(answer[0] - nearest[0], answer[1] - nearest[1]) * 1000 : NaN;
        console.log(
          `${c.what}, seed ${seed}, asked (${c.at[0]}, ${c.at[1]}) with 10 mm, MEASURED: the call answers (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far(answer).toFixed(2)} mm from the asked place; ` +
            (nearest ? `the nearest by the 5 mm grid is (${nearest[0].toFixed(4)}, ${nearest[1].toFixed(4)}), ${far(nearest).toFixed(2)} mm from the asked place (${read} places let go at); the answer is ${(far(answer) - far(nearest)).toFixed(2)} mm farther from the asked place than it (place to place ${between.toFixed(2)} mm, which holds no bar)` : `the 5 mm grid finds no place nearer than the answer's ${far(answer).toFixed(2)} mm + 10 (${read} places let go at)`),
        );
        // The lead's B1747 (4): "it takes the reading by distance from the asked place (the call's answer lies no more than 10 mm farther from the asked place than the grid's nearest). Print the place-to-place number beside it; it holds no bar."
        if (nearest) expect(far(answer) - far(nearest), "the answer lies no more than 10 mm farther from the asked place than the grid's nearest").toBeLessThanOrEqual(10);
      });
      it(`${c.what}, seed ${seed}: the call with the margin reads fewer places than the rings it goes out over, and what 100 calls cost is printed (B1735, 2; B1747, 5)`, () => {
        const n = makeWorld(seed, true);
        takeUp(n, c.id, [0.1, 0.25]);
        // What does not hang on the machine: the places read. The way out is read in rings 1 mm apart; read point by
        // point (about 6 a mm of the way on each ring) the keys' 186 mm were over 100,000 places and 479 ms.
        const tally = { rings: 0, read: 0 };
        const answer = freePlaceNear(n.things, c.id, c.at, ROOM_M, tally)!;
        const far = Math.hypot(answer[0] - c.at[0], answer[1] - c.at[1]) * 1000;
        const ms: number[] = [];
        for (let i = 0; i < 100; i++) {
          const t0 = performance.now();
          freePlaceNear(n.things, c.id, c.at, ROOM_M);
          ms.push(performance.now() - t0);
        }
        const first = ms[0]!;
        ms.sort((a, b) => a - b);
        console.log(
          `${c.what}, seed ${seed}: freePlaceNear with 10 mm, answer ${far.toFixed(2)} mm from the asked place: ${tally.rings} rings gone out over, ${tally.read} places read. ` +
            `100 calls, MEASURED in Node beside whatever else the machine runs: first ${first.toFixed(2)} ms, worst ${ms[99]!.toFixed(2)} ms, median ${ms[49]!.toFixed(2)} ms, least ${ms[0]!.toFixed(2)} ms. Headset: UNKNOWN. (The stroke's bar of B1732 (3) is 2.0 ms; no ms is held here, where other files run beside this one.)`,
        );
        expect(tally.rings, "the rings reach the answer").toBeGreaterThanOrEqual(Math.floor(far));
        expect(tally.read, "fewer places read than rings gone out over").toBeLessThan(tally.rings);
      });
    }
  }
});

describe("the call's answers are the ones every point read gave (B1747, 5)", () => {
  // MEASURED on 594f0622 (before the mend of the call's cost), seed 2, dealt, the thing held in the left hand over (0.1, 0.25):
  // the thing, the asked place, the margin, the answer. "stack" is the first of the player's stacks.
  // 8 of the 64 were read again on the commit that reads a round thing off a card's corner by its circle (the lead's
  // B1795, 2 and 4, Dec 6, 2026): the house card and the ranking card are answered places off the corners of round
  // things that the square about a circle had barred. Before and after are in that commit's message.
  // 12 were read again on the commit that lays the house card at (0.010, 0.29) (B1768, 4; B1795, 4): the answers
  // about the card move with it. Before and after are in that commit's message.
  // 5 were read again on the commit that reads stacks and piles as standing for a thing that is not flat (the
  // lead's B1849, 2, Dec 6, 2026): the keys, the roll, the ashtray and the bottle asked (0.44, 0) and the bottle
  // asked (-0.09, 0.34), each with no margin, had been answered places over a man's stacks or the player's own.
  // Before and after are in that commit's message.
  // 27 were read again on the commit that lays the ranking card at (0, 0.161), the house card at (0.000, 0.281) and
  // the ashtray at (-0.163, 0.184) (the lead's B1897, B1899 and B1931, Dec 6, 2026): the answers about the three
  // move with them. Before and after are in that commit's message.
  // 14 were read again on the commit that lays the ashtray at (-0.152, 0.182) and the house card at (0.005, 0.286)
  // (the lead's B2219 and B2240, Dec 7, 2026): 12 asked (-0.09, 0.34) or (0, 0.17), by the two, and the house card's
  // own two. Before and after are in that commit's message.
  // 22 were read again on the commit that lays each seat's two piles apart (the lead's B8025 item 4 (i), Dec 15,
  // 2026: layout.ts, moneySpots): the answers by a man's money and by the player's move with the piles (9 of them
  // by more than 100 mm: a pocket opened or closed). Before and after are in that commit's diff of this list.
  // 17 were read again on the commit that lays Donnie's two piles side by side off his resting hand's pads and
  // Vince's 4 mm off his (tests/men.resthands, Dec 15, 2026): 14 asked (0.44, 0), by Donnie's money, where the room
  // his piles left at z -0.03 is now free; 3 asked (0.3, 0.2). Before and after are in that commit's diff of this list.
  // 14 were read again on the commit that reads a seat's roll as the box it is from above (66 by 54 mm), lays
  // Donnie's, Vince's and the player's rolls 5 to 7 mm on, clear of their piles so read, and lays Donnie's two piles
  // 9.5 and 1 mm toward his seat (the peanut bowl's room, tests/table.landing; Dec 15, 2026): 9 asked (0.44, 0),
  // by Donnie's money and roll, 1.2 to 9.6 mm; 2 asked (0.3, 0.2), 2.5 and 15.1 mm; the ashtray's 2 asked
  // (-0.09, 0.34), 2.0 mm, and the stack asked there, laid on the player's second pile, 10.4 mm. Before and after
  // are in that commit's diff of this list.
  // 5 were read again on the commit that lays the player's second pile at T's own spot and turn, the first
  // alongside it and his roll 9 mm nearer T's (layout.ts, Dec 15, 2026), all asked (-0.09, 0.34): his roll with
  // 10 mm answers as on the joined top again (299.8 mm nearer the asked place: the pocket by his cards is open);
  // his glass with no margin 436.0 mm (the pocket between keys and ashtray closed); the stack, on his second pile, 10.4;
  // the ashtray's two 2.1 and 3.0. Before and after are in that commit's diff of this list.
  // 13 were read again for the lead's B11376 (Dec 18, 2026; private trial B11369 v2 of queries.ts, a283958ab9): the
  // player's stack, roll and car keys asked a place on his line or short of it are answered the nearest free place
  // on his side of it; each old answer lay past his line. Old and new are in the diff of this list.
    const BEFORE: [string, Flat, number, Flat][] = [
    ["keys", [0.44, 0], 0, [0.24137492450785136, 0.03677063210958327]],
    ["keys", [0.44, 0], 0.01, [0.23124690791727265, 0.04709720316431135]],
    ["keys", [0.3, 0.2], 0, [0.22969946608974734, 0.22310486814360614]],
    ["keys", [0.3, 0.2], 0.01, [0.21968990938061567, 0.22462294346146064]],
    ["keys", [-0.09, 0.34], 0, [0.1559217972623441, 0.28057383041741113]],
    ["keys", [-0.09, 0.34], 0.01, [0.1659364920893878, 0.24791030450164991]],
    ["keys", [0, 0.17], 0, [0.15289513886441514, 0.2056661816239312]],
    ["keys", [0, 0.17], 0.01, [0.1648463464842173, 0.21154132942992343]],
    ["roll.You.0", [0.44, 0], 0, [0.2536576521567101, 0.024910427540498253]],
    ["roll.You.0", [0.44, 0], 0.01, [0.2436920696933178, 0.0382517515769783]],
    ["roll.You.0", [0.3, 0.2], 0, [0.24151466757801987, 0.2205782868939688]],
    ["roll.You.0", [0.3, 0.2], 0.01, [0.23179099399810066, 0.2230549669319405]],
    ["roll.You.0", [-0.09, 0.34], 0, [-0.1337827486841698, 0.32960428368707434]],
    ["roll.You.0", [-0.09, 0.34], 0.01, [-0.1440727743641218, 0.3190206036176735]],
    ["roll.You.0", [0, 0.17], 0, [0.13517513189284433, 0.19777919577223513]],
    ["roll.You.0", [0, 0.17], 0.01, [0.15026496909374298, 0.20371111186621563]],
    ["glass.You", [0.44, 0], 0, [0.3824426985577829, -0.04157110836494209]],
    ["glass.You", [0.44, 0], 0.01, [0.23755120207284047, 0.043168092589877]],
    ["glass.You", [0.3, 0.2], 0, [0.23551575140225323, 0.22158197587766237]],
    ["glass.You", [0.3, 0.2], 0.01, [0.22611608727568394, 0.22500334858665252]],
    ["glass.You", [-0.09, 0.34], 0, [0.14980715115805823, 0.31605150832607004]],
    ["glass.You", [-0.09, 0.34], 0.01, [0.1598441050662004, 0.307107399560547]],
    ["glass.You", [0, 0.17], 0, [0.14455465069042306, 0.20174827497313513]],
    ["glass.You", [0, 0.17], 0.01, [0.1575646831721853, 0.20764798290544792]],
    // Two of the 64 are read again on the commit by which freePlaceNear takes the let-go's keep-out (B2061): a stack
    // is read against the other men's piles. Asked (0.44, 0), by Donnie's money: was (0.44074938941720143,
    // 0.058995240617370076), 59.0 mm from the asked place and among his piles; the place the let-go took then is the
    // one below, 183.0 mm from the asked place. Asked (0.3, 0.2): was (0.29078421805071725, 0.11550106886437389),
    // 85.0 mm from the asked place; now 87.0 mm. The other 62 are as they were.
    ["stack", [0.44, 0], 0, [0.22542362576830857, 0.013489982267637616]],
    ["stack", [0.44, 0], 0.01, [0.2154352406449411, 0.013988168422083226]],
    ["stack", [0.3, 0.2], 0, [0.20908782723033387, 0.2039971042391197]],
    ["stack", [0.3, 0.2], 0.01, [0.1990605614613767, 0.20349710558998563]],
    ["stack", [-0.09, 0.34], 0, [-0.2518368876578265, 0.35943763857128935]],
    ["stack", [-0.09, 0.34], 0.01, [-0.1524723426704809, 0.0650068975387526]],
    ["stack", [0, 0.17], 0, [0.14495085169784247, 0.09765879049898243]],
    ["stack", [0, 0.17], 0.01, [0.15493740856231245, 0.08651108200488455]],
    ["house_card", [0.44, 0], 0, [0.3110728260925677, -0.2552915663084913]],
    ["house_card", [0.44, 0], 0.01, [0.2683623754322273, -0.25333086237711433]],
    ["house_card", [0.3, 0.2], 0, [0.09314556622899664, 0.28852255774251934]],
    ["house_card", [0.3, 0.2], 0.01, [0.2608007222618305, -0.2533083019588392]],
    ["house_card", [-0.09, 0.34], 0, [0.0017297794977462616, 0.3001798097280429]],
    ["house_card", [-0.09, 0.34], 0.01, [0.16138480486479675, -0.2539955217702307]],
    ["house_card", [0, 0.17], 0, [0.005, 0.286]],
    ["house_card", [0, 0.17], 0.01, [0.16110330630871236, -0.2533848423082734]],
    ["ranking_card", [0.44, 0], 0, [0.2342956294189473, 0.06589166809129222]],
    ["ranking_card", [0.44, 0], 0.01, [0.22437930822101318, 0.07410612172250844]],
    ["ranking_card", [0.3, 0.2], 0, [0.21815193227495103, 0.20498936966718315]],
    ["ranking_card", [0.3, 0.2], 0.01, [0.21442419592698742, 0.09818751669241446]],
    ["ranking_card", [-0.09, 0.34], 0, [0.20380784302198376, 0.20342419182457866]],
    ["ranking_card", [-0.09, 0.34], 0.01, [0.21410618476528506, 0.09903645838529321]],
    ["ranking_card", [0, 0.17], 0, [0, 0.161]],
    ["ranking_card", [0, 0.17], 0.01, [0.2138948395346734, 0.10018597833933075]],
    ["ashtray", [0.44, 0], 0, [0.31011440206034147, -0.07094879454830358]],
    ["ashtray", [0.44, 0], 0.01, [0.2916022800619109, -0.07875351876060213]],
    ["ashtray", [0.3, 0.2], 0, [0.2088298482199462, 0.2183576530199798]],
    ["ashtray", [0.3, 0.2], 0.01, [0.21214421637129077, 0.097499457157606]],
    ["ashtray", [-0.09, 0.34], 0, [-0.15429081663733507, 0.18478823853810372]],
    ["ashtray", [-0.09, 0.34], 0.01, [-0.1584786269935029, 0.17353475544401245]],
    ["ashtray", [0, 0.17], 0, [-0.005746953411148756, 0.033120591298434865]],
    ["ashtray", [0, 0.17], 0.01, [-0.00599592215105305, 0.023122333496346237]],
    ["whiskey_bottle", [0.44, 0], 0, [0.3807259190092655, -0.04430105329113353]],
    ["whiskey_bottle", [0.44, 0], 0.01, [0.34419229929251804, -0.058007624370815095]],
    ["whiskey_bottle", [0.3, 0.2], 0, [0.3, 0.2]],
    ["whiskey_bottle", [0.3, 0.2], 0.01, [0.3024101725479178, 0.20549463995993036]],
    ["whiskey_bottle", [-0.09, 0.34], 0, [0.15207722313967603, 0.2962436514665175]],
    ["whiskey_bottle", [-0.09, 0.34], 0.01, [0.1619746994616912, 0.2612297592285609]],
    ["whiskey_bottle", [0, 0.17], 0, [-0.010723374875132882, 0.05650546607308621]],
    ["whiskey_bottle", [0, 0.17], 0.01, [-0.01196772619339994, 0.04657887729501149]],
  ];
  it(`${BEFORE.length} calls (8 things, 4 asked places, with no margin and with 10 mm) answer the same places to 1e-12 m`, () => {
    let most = 0;
    let read = 0;
    let rings = 0;
    for (const [what, at, room, was] of BEFORE) {
      const n = makeWorld(2, true);
      const id = what === "stack" ? moneyOf(n.things, "You").filter((t) => t.kind === "stack")[0]!.id : what;
      takeUp(n, id, [0.1, 0.25]);
      const tally = { rings: 0, read: 0 };
      const now = freePlaceNear(n.things, id, at, room, tally)!;
      expect(now, `${what} asked (${at[0]}, ${at[1]}) with ${room}`).not.toBeNull();
      if (keepsHisSide(thingById(n.things, id)!, at)) expect(onHisSide(now), `${what} asked (${at[0]}, ${at[1]}) with ${room}: asked on his line or short of it, (${now[0]}, ${now[1]}) is on his side of it (B11376)`).toBe(true);
      const off = Math.hypot(now[0] - was[0], now[1] - was[1]);
      most = Math.max(most, off);
      read += tally.read;
      rings += tally.rings;
      expect(off, `${what} asked (${at[0]}, ${at[1]}) with ${room}: (${now[0]}, ${now[1]}) against (${was[0]}, ${was[1]})`).toBeLessThanOrEqual(1e-12);
    }
    console.log(`the call's answers against the pinned ones, ${BEFORE.length} calls, MEASURED: the most any differs is ${(most * 1000).toExponential(2)} mm; ${rings} rings gone out over in all, ${read} places read`);
  });
});

describe("the last millimetre of a bounded set-down search (B11394)", () => {
  it.each([9, 13, 215])("includes the point at exactly %i mm, never the next ring", (mm) => {
    const radius = mm / 1000;
    const stack = moneyOf(makeWorld(2).things, "You").find((t) => t.kind === "stack")!;
    // Isolate the ring arithmetic: the only opening is at +x on the last ring.
    const lay = ([x, z]: Flat): Thing[] | null => {
      if (x !== radius || z !== 0) return null;
      return [{ ...stack, p: [x, stack.p[1], z] }];
    };
    const search = (withinM: number) => freeBesideStanding([], new Set(), lay, [0, 0], { withinM });
    expect(search(radius)).toEqual([radius, 0]);
    expect(search(radius - 0.000001)).toBeNull();
  });
});

/**
 * The pin by Donnie's money must be the nearest free place on the player's side.
 * Test it independently by rays and a 5 mm grid: the entire outline on the felt
 * and 5 mm clear of standing things, both cards of words, the men's piles and the fan row.
 */
describe("the stack asked by a man's money is answered the nearest place it may lie (B2100, 2)", () => {
  it("seed 2, after the deal, a stack asked (0.44, 0): the answer is no farther than the nearest free place by rays, to 1 mm, and than the nearest of a 5 mm grid", () => {
    const n = makeWorld(2, true);
    const stack = moneyOf(n.things, "You").filter((t) => t.kind === "stack")[0]!;
    takeUp(n, stack.id, [0.1, 0.25]);
    const at: Flat = [0.44, 0];
    const answer = freePlaceNear(n.things, stack.id, at)!;
    expect(answer, "an answer").not.toBeNull();
    const far = Math.hypot(answer[0] - at[0], answer[1] - at[1]) * 1000;
    // B11376: (0.44, 0) is on his line: the rays and the grid read only the places on his side of it.
    const sameSide = keepsHisSide(stack, at);
    expect(sameSide, "the stack is his and the asked place is on his line").toBe(true);
    expect(onHisSide(answer), "asked on his line, the answer is on his side of it (B11376)").toBe(true);
    const rays = nearestByRays(n.things, stack, at, (there) => onHisSide([there.p[0], there.p[2]]));
    const others = [...barring(n.things), ...menPilesFor(n.things, stack)].filter((g) => g !== stack).map((g) => footprintOf(g));
    others.push(fanRowOutline());
    const gap = gapAt(n.things, stack, answer, others);
    let grid = Infinity;
    let gridAt: Flat = [NaN, NaN];
    // A 5 mm grid (Dec 15, 2026, B8025 4 i; before, 10 mm): with each man's two piles laid apart the nearest free
    // place is a pocket by Donnie's second pile that a 10 mm grid steps over (its nearest read 188.7 mm against the
    // answer's and the rays' 163.0). The finer grid reads four times the places and its bar is half as wide.
    for (let i = -104; i <= 104; i++)
      for (let j = -104; j <= 104; j++) {
        const p: Flat = [i / 200, j / 200];
        const d = Math.hypot(p[0] - at[0], p[1] - at[1]);
        if (d >= grid) continue;
        if (!onHisSide(p)) continue;
        const poly = footprintOf({ ...stack, p: [p[0], stack.p[1], p[1]], q: qLying(yawOf(stack.q)) });
        if (poly.some((c) => Math.hypot(c[0], c[1]) > TABLE.feltRadius)) continue;
        if (gapAt(n.things, stack, p, others) >= LAY_CLEAR_M * 1000) { grid = d; gridAt = p; }
      }
    console.log(`MEASURED seed 2, after the deal, a stack asked (0.44, 0) by Donnie's money: answered (${answer[0].toFixed(4)}, ${answer[1].toFixed(4)}), ${far.toFixed(1)} mm from the asked place, ${gap.toFixed(2)} mm clear; the nearest free place by rays ${rays.toFixed(1)} mm; the nearest free place of a 5 mm grid (${gridAt[0]}, ${gridAt[1]}), ${(grid * 1000).toFixed(1)} mm`);
    expect(far, "the answer is not the asked place").toBeGreaterThan(0);
    expect(gap, "the answer is 5 mm clear of what stands, the two cards, the other men's piles and the fan's row").toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);
    expect(far, "no farther than the nearest free place read by rays, to 1 mm").toBeLessThanOrEqual(rays + 1);
    expect(far, "no farther than the nearest free place of the 5 mm grid").toBeLessThanOrEqual(grid * 1000);
    expect(grid * 1000 - far, "and the grid's nearest is within one step of the grid's diagonal of the answer").toBeLessThanOrEqual(5 * Math.SQRT2);
  });
});

// What letGoShortAt gives back reads whether a place is on the felt as hyp2 of the place against the felt's
// radius, with nothing made, where it asked groundAt before (tests/table.steady-alloc.test.ts, the twelfth
// row). What is held here is that the two say the same of every place: places drawn over the table and the
// floor about it, places on the felt's edge to the last bit and one step of a number either side of it, and
// places with a number without end or not a number at all.
describe("a place is on the felt by groundAt exactly when it is no farther from the middle than the felt's radius", () => {
  it("for 200,000 drawn places, the edge itself and the numbers next to it", () => {
    const random = { seed: 51207, next(): number { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; } };
    const R = TABLE.feltRadius;
    const step = (v: number, up: boolean): number => {
      const f = new Float64Array([v]);
      const u = new BigUint64Array(f.buffer);
      u[0] = u[0]! + (up === v > 0 ? 1n : -1n);
      return f[0]!;
    };
    let read = 0;
    let onFelt = 0;
    let onEdge = 0;
    const off: string[] = [];
    const one = (x: number, z: number): void => {
      const byGround = groundAt(x, z).name === "felt";
      const byRadius = hyp2(x, z) <= R;
      read++;
      if (byGround) onFelt++;
      if (hyp2(x, z) === R) onEdge++;
      if (byGround !== byRadius && off.length < 20) off.push(`(${x}, ${z}): groundAt ${byGround}, the radius ${byRadius}`);
    };
    for (let i = 0; i < 200_000; i++) {
      // A third of them in a band 0.1 mm wide about the edge, where the two could part.
      const far = i % 3 === 0 ? R + (random.next() - 0.5) * 1e-4 : random.next() * R * 1.6;
      const turn = random.next() * Math.PI * 2;
      one(far * Math.cos(turn), far * Math.sin(turn));
    }
    for (const x of [R, -R, step(R, true), step(R, false), -step(R, true), -step(R, false), 0, -0, Infinity, -Infinity, NaN]) {
      for (const z of [0, -0, R, -R, step(R, true), step(R, false), 1e-300, -1e-300, Infinity, -Infinity, NaN]) {
        one(x, z);
        one(z, x);
      }
    }
    console.log(`MEASURED ${read} places read by groundAt and by hyp2 against the felt's radius: ${off.length} on which the two part; ${onFelt} on the felt, ${onEdge} at the radius to the last bit.`);
    expect(off, "places on which the two part").toEqual([]);
    expect(read, "places read").toBe(200_000 + 11 * 11 * 2);
    expect(onFelt, "places on the felt").toBeGreaterThan(50_000);
    expect(read - onFelt, "places off it").toBeGreaterThan(50_000);
    expect(onEdge, "places at the radius to the last bit").toBeGreaterThan(0);
  });
});

// What letGoShortAt gives back asked of every place whether a corner of the thing's outline lies past the
// felt, with a walk by `for ... of` and hyp2 at each corner. cornerBeyond (letgo.ts) answers it with hyp2's
// steps written in and no walk (tests/table.steady-alloc.test.ts, the thirteenth row). What is held here is
// that it answers what the walk answered: for drawn outlines of 0 to 24 corners about the felt's edge, with
// corners at the bound to the last bit and one step of a number either side of it, and with corners without
// end or not a number at all, in every place of the outline.
describe("whether a corner of an outline lies past a bound from the middle: cornerBeyond answers what the walk with hyp2 answered", () => {
  const walk = (poly: readonly (readonly [number, number])[], most: number): boolean => {
    for (const p of poly) if (hyp2(p[0], p[1]) > most) return true;
    return false;
  };
  it("for 200,000 drawn outlines, and the odd numbers in every place of an outline", () => {
    const random = { seed: 71207, next(): number { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; } };
    const R = TABLE.feltRadius;
    const step = (v: number, up: boolean): number => {
      const f = new Float64Array([v]);
      const u = new BigUint64Array(f.buffer);
      u[0] = u[0]! + (up === v > 0 ? 1n : -1n);
      return f[0]!;
    };
    let read = 0;
    let beyond = 0;
    const off: string[] = [];
    const one = (poly: [number, number][], most: number): void => {
      const a = walk(poly, most);
      const b = cornerBeyond(poly, most);
      read++;
      if (a) beyond++;
      if (a !== b && off.length < 20) off.push(`${JSON.stringify(poly)} against ${most}: the walk ${a}, cornerBeyond ${b}`);
    };
    for (let i = 0; i < 200_000; i++) {
      const n = Math.floor(random.next() * 25);
      const most = i % 4 === 0 ? R - random.next() * 0.02 + 1e-6 : R * (0.2 + random.next());
      const far = most + (random.next() - 0.6) * 0.1;
      const turn = random.next() * Math.PI * 2;
      const cx = far * Math.cos(turn);
      const cz = far * Math.sin(turn);
      const poly: [number, number][] = [];
      for (let k = 0; k < n; k++) {
        const a = (k / Math.max(1, n)) * Math.PI * 2;
        const r = 0.01 + random.next() * 0.05;
        poly.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
      }
      // One in eight has a corner at the bound to the last bit, or one step of a number either side of it.
      if (n > 0 && i % 8 === 0) poly[Math.floor(random.next() * n)] = [[most, 0], [0, -most], [step(most, true), 0], [0, step(most, false)], [-step(most, true), -0]][i % 5]! as [number, number];
      one(poly, most);
    }
    const odd = [0, -0, R, -R, step(R, true), step(R, false), 1e-300, -1e300, Infinity, -Infinity, NaN];
    for (const x of odd) for (const z of odd) for (const most of [R, 0, -1, Infinity, -Infinity, NaN, step(R, true), step(R, false)]) {
      one([[x, z]], most);
      one([[0.1, 0.1], [x, z]], most);
      one([[x, z], [0.1, 0.1], [2, 2]], most);
      one([[NaN, 0], [x, z]], most);
    }
    one([], R);
    console.log(`MEASURED ${read} outlines read by the walk with hyp2 and by cornerBeyond: ${off.length} on which the two part; ${beyond} with a corner past the bound.`);
    expect(off, "outlines on which the two part").toEqual([]);
    expect(read, "outlines read").toBe(200_000 + 11 * 11 * 8 * 4 + 1);
    expect(beyond, "outlines with a corner past the bound").toBeGreaterThan(40_000);
    expect(read - beyond, "outlines with none").toBeGreaterThan(40_000);
  });
});

describe("how far a laid thing's outline reaches and how far it lies out over the felt's edge: the numbers the ring search read before, to the last bit", () => {
  /** What lack had written out for every laid thing at every place (letgo.ts before farthestCorner): both numbers in one walk of the corners. */
  const before = (poly: readonly Flat[], c: Flat, within: number): [number, number] => {
    let r = 0;
    let out = 0;
    for (const p of poly) {
      r = Math.max(r, hyp2(p[0] - c[0], p[1] - c[1]));
      out = Math.max(out, hyp2(p[0], p[1]) - within);
    }
    return [r, out];
  };
  it("200,000 drawn outlines of 0 to 12 corners (some with a corner that is no number, some endless, some of 0 and -0), a drawn middle and a drawn edge, some edges under 0: both numbers the same, and the things of night.first at their places", () => {
    const random = createRandom(20261207).stream("outlines");
    const odd = [NaN, Infinity, -Infinity, 0, -0, 1e-320, 1e300, -1e300];
    let read = 0;
    let off = 0;
    let oddRead = 0;
    let outside = 0;
    let first = "";
    const one = (poly: Flat[], c: Flat, within: number, what: string) => {
      const [r, out] = before(poly, c, within);
      const r2 = farthestCorner(poly, c[0], c[1]);
      // lack's own line for the length out over the edge, as it is written there; that lack answers as it did is held by the 56 calls above.
      const out2 = poly.length === 0 ? 0 : Math.max(0, farthestCorner(poly, 0, 0) - within);
      read++;
      if (out > 0) outside++;
      if (!Object.is(r, r2) || !Object.is(out, out2)) {
        off++;
        if (!first) first = `${what}: reach ${r} against ${r2}, out ${out} against ${out2}`;
      }
    };
    for (let i = 0; i < 200_000; i++) {
      const n = Math.floor(random.next() * 13);
      const poly: Flat[] = [];
      const cx = (random.next() - 0.5) * 1.2;
      const cz = (random.next() - 0.5) * 1.2;
      for (let k = 0; k < n; k++) poly.push([cx + (random.next() - 0.5) * 0.3, cz + (random.next() - 0.5) * 0.3]);
      const isOdd = i % 10 === 0 && n > 0;
      if (isOdd) {
        poly[Math.floor(random.next() * n)]![Math.floor(random.next() * 2)] = odd[Math.floor(random.next() * odd.length)]!;
        oddRead++;
      }
      const within = i % 7 === 0 ? -random.next() : TABLE.feltRadius - random.next() * 0.02;
      one(poly, [cx, cz], within, `drawn ${i}`);
    }
    const n = makeWorld(2, true);
    let things = 0;
    for (const t of n.things.list) {
      const poly = footprintOf(t) as Flat[];
      one(poly, [t.p[0], t.p[2]], TABLE.feltRadius - LET_GO.edgeM, `the thing ${t.id}`);
      one(poly, [t.p[0], t.p[2]], TABLE.feltRadius, `the thing ${t.id}, asked`);
      things++;
    }
    console.log(`MEASURED ${read} outlines read both ways (200,000 drawn, ${oddRead} of them with an odd corner; ${things} things of seed 2 after the deal, twice each): ${off} with a number off by any bit; ${outside} lay out over the edge.${first ? ` The first: ${first}.` : ""}`);
    expect(things, "things read").toBeGreaterThan(20);
    expect(outside, "outlines out over the edge among those read").toBeGreaterThan(1000);
    expect(read - outside, "outlines inside the edge among those read").toBeGreaterThan(1000);
    expect(off, `outlines with a number off by any bit${first ? ` (the first: ${first})` : ""}`).toBe(0);
  });
});
