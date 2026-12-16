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
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { REST_CLEAR_M, SEAT_NAMES, TABLE, footprintOf, freePotPlace, gapBetween, groundAt, halfOf, isPastTheLine, kindOf, potOf, potPlace, pushToPot, qLying, stacksWorth, system, takeWhereItLies } from "../src/scenes/table";
import type { Flat } from "../src/scenes/table/layout";
import { sharedArea } from "../src/scenes/table/potheap";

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
/**
 * How the stacks sent lie on one another at rest, by tests/table.pilesapart's definitions: IN one another is two
 * that share more than 0.5 mm of height and more than 4 mm2 from above; a stack off the felt is carried by the
 * share of its outline that lies on stacks whose top is within 0.5 mm of its underside.
 */
const howTheyLie = (sent: readonly Thing[]) => {
  const high = kindOf("stack").size[1];
  const outlines = sent.map((t) => footprintOf(t).map((c) => [c[0], c[1]] as Flat));
  const inPairs: string[] = [];
  let levels = 0;
  let leastCarried = 1;
  const area = high === 0 ? 0 : kindOf("stack").size[0] * kindOf("stack").size[2];
  sent.forEach((s, a) => {
    const under = s.p[1] - high / 2;
    levels = Math.max(levels, Math.round((under - TABLE.feltY) / high) + 1);
    let carried = 0;
    sent.forEach((o, b) => {
      if (a === b) return;
      const shared = sharedArea(outlines[a]!, outlines[b]!);
      if (b > a && Math.abs(s.p[1] - o.p[1]) <= high - 0.0005 && shared > 4e-6) inPairs.push(`${s.id} in ${o.id}`);
      if (Math.abs(o.p[1] + high / 2 - under) <= 0.0005) carried += shared;
    });
    if (under - TABLE.feltY > 0.0005) leastCarried = Math.min(leastCarried, carried / area);
  });
  return { inPairs, levels, leastCarried };
};
/** The two cards that lie flat and low on this table, as they lie. */
const lowCards = (things: World["things"]): Thing[] => things.list.filter((t) => (t.kind === "ranking_card" || t.kind === "house_card") && t.where === "table");
/** The least gap from the outline of `t` laid at the place, turned as the heap turns it, to the two cards' outlines, metres. */
const fromTheCards = (things: World["things"], t: Thing, place: { at: readonly [number, number]; yaw: number }): number => {
  const outline = footprintOf({ ...t, p: [place.at[0], t.p[1], place.at[1]], q: qLying(place.yaw) });
  return Math.min(...lowCards(things).map((card) => gapBetween(outline, footprintOf(card))));
};

describe("the heap's places are free of what lies in the player's ring (the lead's B1829, 1)", () => {
  it("with nothing of the player's in the ring each piece goes to potPlace(n), or from there on to the first place clear of the two low cards that no piece before it took", () => {
    const n = setUp(7);
    n.step(5);
    const n0 = potOf(n.things).length;
    const { sent, to } = push(n);
    expect(sent.length).toBe(15);
    // The places in the heap's own order, read here without the table's call.
    let next = n0;
    let own = 0;
    to.forEach((at, k) => {
      let at0 = Math.max(next, n0 + k);
      while (fromTheCards(n.things, sent[k]!, potPlace(at0)) < REST_CLEAR_M) at0++;
      next = at0 + 1;
      if (at0 === n0 + k) own++;
      const place = potPlace(at0).at;
      expect(Math.hypot(at[0] - place[0], at[1] - place[1]), `piece ${k} (${sent[k]!.id}) from potPlace(${at0})`).toBeLessThan(1e-9);
    });
    console.log(`[potfree] 15 pieces from the heap's place ${n0} on: ${own} went to their own place potPlace(n), ${15 - own} to a later one`);
    expect(own, "pieces that went to their own place").toBeGreaterThan(0);
  });

  it("no piece is sent to a place where it would lie nearer than 3 mm to the ranking card or the house card: the heap's first 60 places asked for a stack", () => {
    const n = setUp(7);
    n.step(5);
    expect(lowCards(n.things).map((t) => t.kind).sort()).toEqual(["house_card", "ranking_card"]);
    const piece = n.things.list.find((t) => t.kind === "stack" && t.owner === "Vince" && t.where === "table")!;
    // The pot's four piles (B8025 4 i, money.ts POT_PILES) are clear of the ranking card at T's place, so there
    // this row would read nothing. The card is laid 41 mm nearer the middle here, under the two piles on the
    // player's side: the row reads what it read before, places over a card and answers clear of it.
    const ranking = lowCards(n.things).find((t) => t.kind === "ranking_card")!;
    ranking.p = [ranking.p[0], ranking.p[1], ranking.p[2] - 0.041];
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
      expect(Math.min(...gaps), `the least gap from a piece's outline to his stack's, metres (${said})`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
      // RESTATED Dec 15, 2026 (the lead's B8037 item 4: "a stack may rest ON another and never IN it"). Before:
      // "each piece was sent to a place of the heap, and no two to one place"; that held on the pot's four
      // piles, where a place was a pile's n-th and two were one place 0.1 mm apart. With his stack in the ring
      // the heap's row does not serve and the pieces lie as loose piles (money.ts, `freePotPlace`): on the felt
      // where it is free, then squarely ON a piece. So: each lies where it was sent, none IN another, each
      // off the felt carried whole or nearly, and the piles no higher than 8 stacks (MEASURED: 5 and 8 levels;
      // with the row's next free place instead, 14 and 12, one tower).
      sent.forEach((t, k) => expect(Math.hypot(t.p[0] - to[k]![0], t.p[2] - to[k]![1]), `${t.id} lies where it was sent, metres`).toBeLessThan(1e-6));
      const lie = howTheyLie(sent);
      console.log(`[potfree] ${taken ? "taken where it lies" : "his own"} at (${mm(x)}, ${mm(z)}) mm: the 15 stacks lie on ${lie.levels} levels; in one another ${lie.inPairs.length} pairs; off the felt the least share carried ${lie.leastCarried.toFixed(2)}`);
      expect(lie.inPairs, "pairs in one another").toEqual([]);
      expect(lie.leastCarried, "the least share carried of a stack off the felt").toBeGreaterThanOrEqual(0.6);
      expect(lie.levels, "levels").toBeLessThanOrEqual(8);
    });
});
