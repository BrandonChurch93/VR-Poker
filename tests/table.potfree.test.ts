/**
 * THE HEAP'S PLACES ARE FREE OF WHAT LIES IN THE PLAYER'S RING (the lead's B1829 (1), Dec 6, 2026: "The men's
 * stacks on the player's pile: the whole mend is the table's. toPot and potPlace take heap places that are free
 * of what lies in the player's ring.").
 *
 * Before, `toPot` sent each piece to potPlace(n), the n-th place of the heap, whatever lay there: a man's stack
 * came to lie into a stack the player had laid past his line.
 * What is read here: a table is set up; one stack of the player's is laid at rest inside the ring, at (0, 0.090)
 * and at (0.110, 0.045), where the hands' made-up player lays his pile (tests/hands.betpile-men, MEASURED there);
 * the three men each push five stacks; the table steps until every piece lies. Each piece's outline, as it
 * lies, is then read against the player's stack's. The same with the stack taken by the game where it lies
 * (owner null, spot "pot": the pot's, and not at a place of the heap).
 * Row 1 says what does not change: with nothing of the kind in the ring, each piece goes to potPlace(n).
 *
 * THE HEAP LAYS NO PIECE OVER THE RANKING CARD OR THE HOUSE CARD (Dec 6, 2026). The bar is tests/table.rideover's
 * "on no tick of the night does a thing lie at rest on the ranking card or the house card". MEASURED with the
 * ranking card's middle at z 0.161 (the lead's B1897, 2) on night.first, seed 5: stack.You.16 was sent to the
 * heap's 11th place (-0.0130, 0.0583), its outline reaching z 0.1318, and lay at rest on the card, its underside
 * 0.80 mm over the felt, 11,250 thing-ticks. With the card at z 0.170 the same stack went to the same place,
 * 14.3 mm over the card's edge, and lay 21 mm up on other pieces: that night passed by what lay under it. Of
 * the heap's first 60 places 12 put a stack's outline over the ranking card at z 0.170 and 13 at z 0.161.
 * So the n-th place is free only REST_CLEAR_M or more from the two cards too, as a place gone on to already
 * was. Row 1 is restated with it: each piece goes to the first place of the heap, from its own on, that is
 * that clear of the two cards and that no piece before it took. The last two rows are new and fail before.
 *
 * THE POT AS LOOSE PILES (a trial; the lead's B4795 (2), Dec 9, 2026; the mail of 1:56 AM that day names each
 * change here with its old and new number). A stack sent to the pot is laid on a pile or opens one (money.ts,
 * potPilePlace), so three things said here of the heap's places are said of the piles instead:
 *  (A) Row 1. Before: 15 of 15 pieces within 1e-9 m of a heap place (11 their own, 4 a later one). With the
 *      piles: the first only (0.00 mm); the other 14 lie 15.42 to 147.53 mm from it, 12 on pile 0 and 3 on
 *      pile 1. Now: the first at potPlace(n); each other carries a pile's mark and opened a pile or has 0.8 of
 *      its outline on the stack laid before it in that pile; no pile over the cap; each 3 mm from the two cards.
 *  (B) The last four rows, "was sent to a place of the heap". Before: 15 of 15. With the piles: the first only.
 *      Now: each carries a pile's mark. The rows' own bar, 3 mm from the player's stack, is as it was.
 *  (C) The last four rows, "no two sent to one place" (over 0.1 mm between two places). Before: the least
 *      3.556 mm. With the piles: 0.066 mm, two stacks of ONE pile drawn in beside his stack. Now: no two stacks
 *      of different piles nearer than 1 mm by outline, and none of the fifteen in one another at rest.
 * The lead's B4820 adds to each, read in every row that pushes (readLaying, askLaying below):
 *  (A) each piece's place at rest is the place the laying gave it, within 1e-9 m (read 0.000 um);
 *  (B) the piles' counts add to the marked stacks of the pot (15 of 15; 16 of 16 with his taken stack) and no
 *      pile is over the cap (12 and 3). The keys' row leaves no place: there 9 lie over the cap (15, 15, 15),
 *      each counted by the laying as its last resort, and the row asks that the two counts agree;
 *  (C) of ONE pile, as its stacks lie: each lies on the one under it, underside at its top within 0.01 mm
 *      (read 0.000 um), 0.8 of its outline on it (least 0.802), the lowest on the felt. Not by the order of
 *      asking: 4 of 13 lie under a stack asked for before them, since three men push at once.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { POT_PILE_CAP, REST_CLEAR_M, SEAT_NAMES, footprintOf, freePotPlace, gapBetween, groundAt, halfOf, isPastTheLine, kindOf, potOf, potPlace, pushToPot, qLying, stacksWorth, system, takeWhereItLies } from "../src/scenes/table";

const clock = clockNumbers();
const MEN = (SEAT_NAMES as readonly SeatName[]).filter((s) => s !== "You");
const setUp = (seed: number) => {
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
  return { world, things: world.things, step, tick: () => tick };
};
/** The men push five stacks each; the destinations as sent; then the table steps until every piece lies. */
const push = (n: ReturnType<typeof setUp>) => {
  const sent: Thing[] = [];
  for (const man of MEN) sent.push(...pushToPot(n.things, man, 5, n.tick(), clock));
  const to = sent.map((t): [number, number] => [Number(t.data.toX), Number(t.data.toZ)]);
  for (let i = 0; i < 600 && sent.some((t) => t.data.path === true); i++) n.step();
  expect(sent.some((t) => t.data.path === true), "a piece still on its way after 600 ticks").toBe(false);
  return { sent, to };
};
/** One stack of the player's laid at rest at (x, z), turned by `yaw`. */
const layHis = (n: ReturnType<typeof setUp>, x: number, z: number, yaw: number): Thing => {
  const his = n.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0]!;
  his.q = qLying(yaw);
  his.p = [x, groundAt(x, z).y + halfOf(his), z];
  his.v = [0, 0, 0];
  his.w = [0, 0, 0];
  return his;
};
const mm = (m: number) => (m * 1000).toFixed(1);
/** The two cards that lie flat and low on this table, as they lie. */
const lowCards = (things: World["things"]): Thing[] => things.list.filter((t) => (t.kind === "ranking_card" || t.kind === "house_card") && t.where === "table");
/** The least gap from the outline of `t` laid at the place, turned as the heap turns it, to the two cards' outlines, metres. */
const fromTheCards = (things: World["things"], t: Thing, place: { at: readonly [number, number]; yaw: number }): number => {
  const outline = footprintOf({ ...t, p: [place.at[0], t.p[1], place.at[1]], q: qLying(place.yaw) });
  return Math.min(...lowCards(things).map((card) => gapBetween(outline, footprintOf(card))));
};
type Pt = readonly [number, number];
const STACK_TALL = kindOf("stack").size[1];
const STACK_AREA = kindOf("stack").size[0] * kindOf("stack").size[2];
/** How much of two convex outlines lies in both, m2 (the first cut by each edge of the second). */
const shared = (a: readonly Pt[], b: readonly Pt[]): number => {
  let out: Pt[] = a.slice();
  const way = Math.sign((b[1]![0] - b[0]![0]) * (b[2]![1] - b[1]![1]) - (b[1]![1] - b[0]![1]) * (b[2]![0] - b[1]![0])) || 1;
  for (let i = 0; i < b.length && out.length; i++) {
    const e0 = b[i]!, e1 = b[(i + 1) % b.length]!;
    const side = (p: Pt) => way * ((e1[0] - e0[0]) * (p[1] - e0[1]) - (e1[1] - e0[1]) * (p[0] - e0[0]));
    const next: Pt[] = [];
    for (let j = 0; j < out.length; j++) {
      const p = out[j]!, q = out[(j + 1) % out.length]!;
      const sp = side(p), sq = side(q);
      if (sp >= 0) next.push(p);
      if (sp >= 0 !== sq >= 0) next.push([p[0] + ((q[0] - p[0]) * sp) / (sp - sq), p[1] + ((q[1] - p[1]) * sp) / (sp - sq)]);
    }
    out = next;
  }
  let sum = 0;
  for (let i = 0; i < out.length; i++) sum += out[i]![0] * out[(i + 1) % out.length]![1] - out[(i + 1) % out.length]![0] * out[i]![1];
  return out.length < 3 ? 0 : Math.abs(sum) / 2;
};
/** The pot as loose piles, of pieces at rest: stacks of different piles 1 mm apart by outline, and none in another. */
const readPiles = (sent: readonly Thing[]): { apart: number; inOneAnother: number } => {
  let apart = Infinity;
  let inOneAnother = 0;
  const outlines = sent.map((t) => footprintOf(t));
  sent.forEach((a, i) =>
    sent.slice(i + 1).forEach((b, j) => {
      if (a.data.heap !== b.data.heap) apart = Math.min(apart, gapBetween(outlines[i]!, outlines[i + 1 + j]!));
      if (Math.abs(a.p[1] - b.p[1]) < STACK_TALL - 1e-6 && shared(outlines[i]!, outlines[i + 1 + j]!) > 1e-8) inOneAnother++;
    }),
  );
  return { apart, inOneAnother };
};

/**
 * The lead's three bars on the piles (B4820), read of pieces at rest. `sent` and `to` as push() gives them;
 * `all` is every stack of the pot that carries a pile's mark (the stacks a piece may lie on).
 *  (A) each piece's place at rest is the place the laying gave it (data.toX, data.toZ as sent), within 1e-9 m;
 *  (B) each carries a pile's mark; the marks' counts add to the pieces; no pile over the cap;
 *  (C) stacks of different piles 1 mm apart by outline; none in one another; of two stacks of ONE pile the
 *      higher lies on the one under it: its underside at that one's top within 0.01 mm, 0.8 of its outline on
 *      it; a pile's lowest stack lies on the felt within 0.01 mm.
 */
const readLaying = (things: World["things"], sent: readonly Thing[], to: readonly (readonly [number, number])[]) => {
  const all = things.list.filter((t) => t.kind === "stack" && t.data.spot === "pot" && t.where === "table" && Number.isInteger(t.data.heap));
  let off = 0;
  sent.forEach((t, k) => (off = Math.max(off, Math.hypot(t.p[0] - to[k]![0], t.p[2] - to[k]![1]))));
  const counts = new Map<number, number>();
  for (const t of all) counts.set(Number(t.data.heap), (counts.get(Number(t.data.heap)) ?? 0) + 1);
  const marked = sent.filter((t) => Number.isInteger(t.data.heap)).length;
  // Of ONE pile, as its stacks lie, the lowest first: each lies on the one under it. (The order of asking,
  // data.heapN, is not the order of lying: three men push at once and a stack asked for later may come to rest
  // first. MEASURED: by heapN a stack's underside was up to 60 mm from the top of the one asked for before it.)
  let step = 0;
  let held = 1;
  let onOne = 0;
  let foot = 0;
  let notAsAsked = 0;
  const lone: string[] = [];
  for (const pile of counts.keys()) {
    const stacks = all.filter((t) => Number(t.data.heap) === pile).sort((x, y) => x.p[1] - y.p[1]);
    foot = Math.max(foot, Math.abs(stacks[0]!.p[1] - STACK_TALL / 2 - groundAt(stacks[0]!.p[0], stacks[0]!.p[2]).y));
    for (let i = 1; i < stacks.length; i++) {
      const t = stacks[i]!, before = stacks[i - 1]!;
      onOne++;
      if (Number(t.data.heapN) < Number(before.data.heapN)) notAsAsked++;
      step = Math.max(step, Math.abs(t.p[1] - STACK_TALL / 2 - (before.p[1] + STACK_TALL / 2)));
      held = Math.min(held, shared(footprintOf(t), footprintOf(before)) / STACK_AREA);
    }
  }
  const { apart, inOneAnother } = readPiles(all);
  return { off, marked, counts, most: Math.max(0, ...counts.values()), sum: [...counts.values()].reduce((a, b) => a + b, 0), all: all.length, onOne, lone, step, held, foot, notAsAsked, apart, inOneAnother };
};
const askLaying = (what: string, things: World["things"], sent: readonly Thing[], to: readonly (readonly [number, number])[], lastResort = false) => {
  const r = readLaying(things, sent, to);
  const over = [...r.counts.values()].reduce((a, c) => a + Math.max(0, c - POT_PILE_CAP), 0);
  const counted = things.made["pot.overcap"] ?? 0;
  console.log(`[potfree] ${what}: (A) the farthest piece from the place the laying gave it ${(r.off * 1e6).toFixed(3)} um; (B) ${r.marked} of ${sent.length} carry a pile's mark, the piles' stacks ${[...r.counts.values()].join(" and ")} (sum ${r.sum} of ${r.all} marked in the pot), the cap ${POT_PILE_CAP}, over it ${over}, counted as laid by the last resort ${counted}; (C) stacks of different piles ${mm(r.apart)} mm apart at the least, in one another ${r.inOneAnother}; ${r.onOne} lie on the stack under them in their pile, underside from its top ${(r.step * 1e6).toFixed(3)} um at the most, held ${r.held.toFixed(3)} at the least; a pile's lowest from the felt ${(r.foot * 1e6).toFixed(3)} um at the most; lying under a stack asked for before them ${r.notAsAsked}`);
  expect(r.off, "(A) a piece at rest from the place the laying gave it, metres").toBeLessThan(1e-9);
  expect(r.marked, "(B) pieces that carry a pile's mark").toBe(sent.length);
  expect(r.sum, "(B) the piles' counts add to the marked stacks of the pot").toBe(r.all);
  // The last resort (the lead's B4795 (2): "a stack with no place goes onto the lowest pile, over the cap,
  // counted"): only the row that leaves no place (the keys staked in the middle, 45 stacks) may read a pile
  // over the cap, and then each stack over it is one the laying counted.
  if (!lastResort) expect(r.most, "(B) the most stacks in one pile").toBeLessThanOrEqual(POT_PILE_CAP);
  expect(over, "(B) stacks over the cap against those the laying counted as its last resort").toBe(counted);
  expect(r.apart, "(C) stacks of different piles, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
  expect(r.inOneAnother, "(C) pairs in one another at rest").toBe(0);
  expect(r.foot, "(C) a pile's lowest stack's underside from the felt, metres").toBeLessThanOrEqual(1e-5);
  expect(r.step, "(C) a stack's underside from the top of the stack under it in its pile, metres").toBeLessThanOrEqual(1e-5);
  expect(r.held, "(C) the share of a stack's outline on the stack under it in its pile").toBeGreaterThanOrEqual(0.8 - 1e-9);
  return r;
};

describe("the heap's places are free of what lies in the player's ring (the lead's B1829, 1)", () => {
  it("with nothing of the player's in the ring the first piece goes to potPlace(n), and each piece after it is laid on a pile by 0.8 of its outline or opens one, no pile over the cap", () => {
    const n = setUp(7);
    n.step(5);
    const n0 = potOf(n.things).length;
    expect(fromTheCards(n.things, n.things.list.find((t) => t.kind === "stack")!, potPlace(n0)), "the heap's own place is clear of the two cards (else this row reads another place)").toBeGreaterThanOrEqual(REST_CLEAR_M);
    const { sent, to } = push(n);
    expect(sent.length).toBe(15);
    const first = potPlace(n0).at;
    expect(Math.hypot(to[0]![0] - first[0], to[0]![1] - first[1]), `piece 0 (${sent[0]!.id}) from potPlace(${n0})`).toBeLessThan(1e-9);
    const piles = new Map<number, number>();
    let opened = 0;
    sent.forEach((t, k) => {
      expect(Number.isInteger(t.data.heap), `piece ${k} (${t.id}) carries a pile's mark`).toBe(true);
      piles.set(Number(t.data.heap), (piles.get(Number(t.data.heap)) ?? 0) + 1);
      if (t.data.heapN === 0) {
        opened++;
        return;
      }
      const before = sent.find((o) => o.data.heap === t.data.heap && o.data.heapN === Number(t.data.heapN) - 1);
      expect(before, `piece ${k} (${t.id}): the stack laid before it in its pile`).toBeDefined();
      expect(shared(footprintOf(t), footprintOf(before!)) / STACK_AREA, `piece ${k} (${t.id}) on ${before!.id}, the share of its outline`).toBeGreaterThanOrEqual(0.8 - 1e-9);
    });
    askLaying("row 1", n.things, sent, to);
    const { apart, inOneAnother } = readPiles(sent);
    console.log(`[potfree] 15 pieces from the heap's place ${n0} on: the first at its own place potPlace(n); ${opened} opened a pile, ${15 - opened} were laid on one; the piles' stacks ${[...piles.values()].join(" and ")}; stacks of different piles ${mm(apart)} mm apart at the least; in one another ${inOneAnother}`);
    expect(Math.max(...piles.values()), "the most stacks in one pile").toBeLessThanOrEqual(POT_PILE_CAP);
    expect(apart, "stacks of different piles, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
    expect(inOneAnother, "pairs of the fifteen in one another at rest").toBe(0);
    for (const t of sent) expect(fromTheCards(n.things, t, { at: [t.p[0], t.p[2]], yaw: Number(t.data.toYaw) }), `${t.id} from the two cards, metres`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
  });

  it("no piece is sent to a place where it would lie nearer than 3 mm to the ranking card or the house card: the heap's first 60 places asked for a stack", () => {
    const n = setUp(7);
    n.step(5);
    expect(lowCards(n.things).map((t) => t.kind).sort()).toEqual(["house_card", "ranking_card"]);
    const piece = n.things.list.find((t) => t.kind === "stack" && t.owner === "Vince" && t.where === "table")!;
    let over = 0;
    let least = Infinity;
    const near: string[] = [];
    for (let k = 0; k < 60; k++) {
      if (fromTheCards(n.things, piece, potPlace(k)) < REST_CLEAR_M) over++;
      const place = freePotPlace(n.things, piece, k);
      const gap = fromTheCards(n.things, piece, place);
      least = Math.min(least, gap);
      if (gap < REST_CLEAR_M - 1e-9) near.push(`place ${k} (${place.at[0].toFixed(4)}, ${place.at[1].toFixed(4)}) ${mm(gap)} mm`);
    }
    console.log(`[potfree] of the heap's first 60 places ${over} put a stack's outline nearer than 3 mm to one of the two cards; asked, ${near.length} of the 60 answers are that near; the least gap of an answer ${mm(least)} mm`);
    expect(over, "places of the first 60 that lie over a card (else this row reads nothing)").toBeGreaterThan(0);
    expect(near, "answers nearer than 3 mm to a card").toEqual([]);
  });

  it("the men's fifteen stacks pushed on the table as it is set up: none is sent to a place nearer than 3 mm to either card, and no two to one place", () => {
    const n = setUp(7);
    n.step(5);
    const { sent, to } = push(n);
    const gaps = sent.map((t, k) => fromTheCards(n.things, t, { at: to[k]!, yaw: 2 * Math.atan2(t.q[1], t.q[3]) }));
    const said = sent.map((t, k) => `${t.id} ${mm(gaps[k]!)}`).join(", ");
    console.log(`[potfree] each piece's outline where it was sent, from the nearer of the two cards, mm: ${said}`);
    expect(Math.min(...gaps), `the least gap from a piece's outline to a card's, metres (${said})`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
    to.forEach((at, k) => to.slice(k + 1).forEach((other, j) => expect(Math.hypot(other[0] - at[0], other[1] - at[1]), `${sent[k]!.id} and ${sent[k + 1 + j]!.id} sent to one place`).toBeGreaterThan(1e-4)));
    askLaying("as set up", n.things, sent, to);
  });

  // The keys staked lie in the heap's middle as the pot's (index.ts, keys_staked: toPot). They are no money, so
  // they are read as what the heap did not lay, and their outline bars most of the heap's places. When none of
  // the places read is free the n-th was taken whatever lay there, a card too: MEASURED on night.first, seed 5,
  // with the ranking card's middle at z 0.161: Sal's call, the 11th piece, went to (-0.0130, 0.0583) and lay at
  // rest on the ranking card, its underside 0.80 mm over the felt (tests/table.rideover, ticks 47913 to 47917).
  it("with the keys staked in the heap's middle and no place free of them, no piece is sent nearer than 3 mm to the ranking card or the house card: the men push 45 stacks", () => {
    const n = setUp(7);
    n.step(5);
    const keys = n.things.list.find((t) => t.id === "keys")!;
    keys.p = [0, groundAt(0, 0).y + halfOf(keys), 0];
    keys.v = [0, 0, 0];
    keys.w = [0, 0, 0];
    keys.where = "table";
    keys.heldBy = null;
    keys.owner = null;
    keys.data.spot = "pot";
    n.step(30);
    expect(Math.hypot(keys.p[0], keys.p[2]), "the keys lie in the heap's middle, metres").toBeLessThan(0.005);
    const near: string[] = [];
    let least = Infinity;
    let sentAll = 0;
    for (let round = 0; round < 3; round++) {
      const { sent, to } = push(n);
      askLaying(`the keys staked, round ${round}`, n.things, sent, to, true);
      sentAll += sent.length;
      sent.forEach((t, k) => {
        const gap = fromTheCards(n.things, t, { at: to[k]!, yaw: 2 * Math.atan2(t.q[1], t.q[3]) });
        least = Math.min(least, gap);
        if (gap < REST_CLEAR_M - 1e-9) near.push(`${t.id} sent to (${to[k]![0].toFixed(4)}, ${to[k]![1].toFixed(4)}), ${mm(gap)} mm from a card`);
      });
    }
    console.log(`[potfree] the keys staked in the middle, ${sentAll} stacks pushed by the men: ${near.length} sent nearer than 3 mm to one of the two cards${near.length ? " (" + near.join("; ") + ")" : ""}; the least gap ${mm(least)} mm`);
    expect(sentAll).toBe(45);
    expect(near, "pieces sent nearer than 3 mm to a card").toEqual([]);
  });

  for (const [x, z] of [[0, 0.09], [0.11, 0.045]] as const)
    for (const taken of [false, true])
    it(`no man's stack comes to lie into a stack of the player's that lies in the ring at (${x}, ${z})${taken ? " and is the pot's where it lies" : ""}`, () => {
      const n = setUp(7);
      n.step(5);
      const his = layHis(n, x, z, 0);
      expect(isPastTheLine([his.p[0], his.p[2]]), "his stack lies inside the ring").toBe(true);
      if (taken) expect(takeWhereItLies(n.things, "You", stacksWorth(his)), "his stack taken where it lies").toBe(stacksWorth(his));
      const at = [...his.p];
      const { sent, to } = push(n);
      expect(sent.length).toBe(15);
      n.step(30);
      expect(Math.hypot(his.p[0] - at[0]!, his.p[1] - at[1]!, his.p[2] - at[2]!), "his stack moved, metres").toBeLessThan(1e-9);
      const outline = footprintOf(his);
      const gaps = sent.map((t) => gapBetween(footprintOf(t), outline));
      const said = sent.map((t, k) => `${t.id} ${mm(gaps[k]!)}`).join(", ");
      console.log(`[potfree] ${taken ? "taken where it lies" : "his own"}: his ${his.id} at (${mm(his.p[0])}, ${mm(his.p[2])}) mm; each piece's outline from his, mm: ${said}`);
      // (D) His own stack is a thing the pot did not lay: REST_CLEAR_M, as it was. Taken where it lies clear on
      // the felt it is a pile of the pot's (money.ts markWhereItLies): a man's stack is of its pile, or lies the
      // piles' 1 mm from it. Before the mark both rows asked 3 mm of it (least read 3.7 mm and 3.0 mm); with the
      // mark the least read is 1.2 mm and 1.1 mm. The lead was mailed the old and the new numbers first.
      if (taken) {
        expect(Number.isInteger(his.data.heap), "his stack taken where it lies carries a pile's mark").toBe(true);
        const others = sent.filter((t) => t.data.heap !== his.data.heap).map((t) => gapBetween(footprintOf(t), outline));
        expect(Math.min(...others), `the least gap from a stack of another pile to his stack's outline, metres (${said})`).toBeGreaterThanOrEqual(0.001 - 1e-9);
        const withHis = readPiles([...sent, his]);
        expect(withHis.apart, "stacks of different piles with his, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
        expect(withHis.inOneAnother, "pairs of the sixteen in one another at rest").toBe(0);
      } else expect(Math.min(...gaps), `the least gap from a piece's outline to his stack's, metres (${said})`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
      // each piece is a pile's (B), stacks of different piles lie 1 mm apart and none of the fifteen is in another (C)
      askLaying(`his stack at (${x}, ${z})${taken ? ", taken" : ""}`, n.things, sent, to);
      expect(to.length).toBe(15);
      for (const t of sent) expect(Number.isInteger(t.data.heap), `${t.id} carries a pile's mark`).toBe(true);
      const { apart, inOneAnother } = readPiles(sent);
      console.log(`[potfree] ${taken ? "taken where it lies" : "his own"}: stacks of different piles ${mm(apart)} mm apart at the least; in one another ${inOneAnother}`);
      expect(apart, "stacks of different piles, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
      expect(inOneAnother, "pairs of the fifteen in one another at rest").toBe(0);
    });
});
