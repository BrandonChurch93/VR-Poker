// THE FAN'S ROW RULE (the lead's B1271, 2, Dec 5, 2026): "B528's 60 mm a tick DOES apply to the home rule, and
// to the fan's row rule: a thing the player lets go does not jump."
//
// The rule (queries.ts, release): the player's fan let go gently over the felt is laid in a row, on his own
// row's places when it is let go near them, else where it was let go. Before, every card lay in the row on the
// tick it was let go: one step of the whole way from his hand. Now each card goes there on a way home
// (cards.ts, startHomeWay), all five in the same ticks.
// Nothing is drawn. The numbers the cases print are read from the run (MEASURED), in Node, not in a headset.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import { Game } from "../src/game/game";
import { tablePort } from "../src/hands/table-port";
import {
  FAN_ID, HAND, HOME_WAY, ROWS, SEAT_NAMES, TABLE, cardOfThing, cardsAt, dealHands, deckCards, grabbable, hold, isFree, kindOf, qAxis, qLying, qMul, release, rowPlace,
  spotOf, system,
} from "../src/scenes/table";

const clock = clockNumbers();
const BAR_MM = 60;
const handsOf = (deck: readonly Card[]): Record<SeatName, Card[]> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
/** A night with the five cards dealt and lying in every row. */
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  const end = dealHands(world.things, handsOf(deckCards(world.things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
  step(end + 2);
  return { world, step };
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, q: Quat = [0, 0, 0, 1]) => {
  const o = HAND.gripOffset;
  const turned = turn(q, o);
  world.hands[side].wrist = { p: [grip[0] - turned[0], grip[1] - turned[1], grip[2] - turned[2]], q };
  world.hands[side].holds = holds;
};
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const turnBetween = (a: Quat, b: Quat): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;
const playersCards = (world: World): Thing[] =>
  world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && (spotOf(t) === "fan" || spotOf(t) === "row")).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
const onWay = (t: Thing) => t.data.path === true;
// A scheduled path does not prove the card has left the grip.
const firstFreeStep = (cards: Thing[], step: () => void) => {
  const start = cards.map(t => [...t.p] as Vec3);
  step();
  for (const [i, t] of cards.entries()) {
    const mm = Math.hypot(...t.p.map((a, j) => a - start[i]![j]!)) * 1000;
    expect(mm, `${t.id} starts moving when the grip is gone`).toBeGreaterThan(1);
    expect(mm, `${t.id} moves without jumping`).toBeLessThanOrEqual(BAR_MM);
  }
};

/** The wrist's turns the fan is let go at: its faces to the player, tipped back face up, turned to the men, and rolled. */
const TURNS: { name: string; q: Quat }[] = [
  { name: "faces to the player", q: [0, 0, 0, 1] },
  { name: "tipped back, faces up", q: qAxis([1, 0, 0], -Math.PI / 2) },
  { name: "turned to the men", q: qAxis([0, 1, 0], Math.PI) },
  { name: "rolled 0.8 rad and tipped 0.5 rad", q: qMul(qAxis([0, 0, 1], 0.8), qAxis([1, 0, 0], -0.5)) },
];
/** Where the grip is when he lets go, over the felt: by his own row, and elsewhere over the felt. */
const PLACES: [number, number][] = [
  [0, 0.42], [0.08, 0.4], [-0.1, 0.36], [0, 0.3], [0.22, 0.3], [-0.24, 0.26], [0, 0.12], [0.2, 0.05], [-0.18, -0.02], [0, -0.14],
];
const OVER_M = [0.14, 0.22, 0.45];

describe("the player's fan let go over the felt goes down to its row, and does not jump (B1271, 2)", () => {
  it(`THE BAR (B528): ${PLACES.length * OVER_M.length * TURNS.length} let-goes, no card steps over ${BAR_MM} mm in a tick from the hand to the row; all five lie on the same tick, in the row, turned as the row lies`, () => {
    const n = night();
    const things = n.world.things;
    let longestMm = 0;
    let greatestTurn = 0;
    let leastTicks = Infinity;
    let mostTicks = 0;
    let farthestMm = 0;
    let letGoes = 0;
    let ownRows = 0;
    let faceUps = 0;
    let onThings = 0;
    for (const [x, z] of PLACES) {
      for (const over of OVER_M) {
        for (const { name, q } of TURNS) {
          const what = `let go at [${x}, ${z}], ${over} m over the felt, ${name}`;
          const grip: Vec3 = [x, TABLE.feltY + over, z];
          setHand(n.world, "left", grip, FAN_ID, q);
          // Held still long enough that the hand's own way to this place is no throw (queries.ts, throwOf).
          n.step(8);
          const cards = playersCards(n.world);
          expect(cards.length, what).toBe(5);
          for (const t of cards) expect(t.heldBy, `${what}: ${t.id} is in his hand`).toBe("left");
          const mid: [number, number] = [cards.reduce((s, t) => s + t.p[0], 0) / 5, cards.reduce((s, t) => s + t.p[2], 0) / 5];
          if (Math.hypot(mid[0], mid[1]) > TABLE.feltRadius - 0.02) continue;
          const facesUp = cards.reduce((s, t) => s + turn(t.q, [0, 1, 0])[1], 0) / 5 > 0.6;
          const from = cards.map((t) => ({ p: [...t.p] as Vec3, q: [...t.q] as Quat }));
          let was = from.map((f) => ({ p: [...f.p] as Vec3, q: [...f.q] as Quat }));
          setHand(n.world, "left", grip, null, q);
          let ticks = 0;
          let landedAt: number[] = cards.map(() => -1);
          for (; ticks < 80 && landedAt.some((v) => v < 0); ) {
            n.step();
            ticks++;
            cards.forEach((t, i) => {
              const stepMm = Math.hypot(t.p[0] - was[i]!.p[0], t.p[1] - was[i]!.p[1], t.p[2] - was[i]!.p[2]) * 1000;
              const turned = turnBetween(was[i]!.q, t.q);
              expect(stepMm, `${what}: ${t.id}'s step in tick ${ticks} after the let-go, mm`).toBeLessThanOrEqual(BAR_MM);
              expect(turned, `${what}: ${t.id}'s turn in tick ${ticks} after the let-go, degrees`).toBeLessThanOrEqual(HOME_WAY.turnDegrees);
              longestMm = Math.max(longestMm, stepMm);
              greatestTurn = Math.max(greatestTurn, turned);
              was[i] = { p: [...t.p] as Vec3, q: [...t.q] as Quat };
              // which side he lays up is said at once, and not changed on the way
              expect(t.data.faceUp === true, `${what}: ${t.id} says which side is up, tick ${ticks}`).toBe(facesUp);
              expect(spotOf(t), `${what}: ${t.id} is of his row, tick ${ticks}`).toBe("row");
              expect(t.heldBy, `${what}: ${t.id} is in no hand, tick ${ticks}`).toBe(null);
              if (landedAt[i]! < 0 && !onWay(t)) landedAt[i] = ticks;
            });
          }
          expect(landedAt.every((v) => v === landedAt[0] && v > 0), `${what}: all five lie on the same tick (${landedAt.join(", ")})`).toBe(true);
          expect(landedAt[0]!, `${what}: the ticks of the way down`).toBeGreaterThanOrEqual(HOME_WAY.leastTicks);
          leastTicks = Math.min(leastTicks, landedAt[0]!);
          mostTicks = Math.max(mostTicks, landedAt[0]!);
          const ownRow = Math.hypot(mid[0] - ROWS.You.at[0], mid[1] - ROWS.You.at[1]) < 0.15;
          const lying = qLying(ROWS.You.yaw, facesUp);
          cards.forEach((t, i) => {
            farthestMm = Math.max(farthestMm, Math.hypot(t.p[0] - from[i]!.p[0], t.p[1] - from[i]!.p[1], t.p[2] - from[i]!.p[2]) * 1000);
            expect(t.where, `${what}: ${t.id} lies on the table`).toBe("table");
            expect(isFree(t), `${what}: ${t.id} lies free`).toBe(true);
            expect("homeN" in t.data, `${what}: ${t.id} keeps no number of the way`).toBe(false);
            expect(turnBetween(t.q, lying), `${what}: ${t.id} lies as the row lies, degrees off`).toBeLessThan(0.01);
            // on the felt, or on what lies there (his money): as before, the row is laid over it
            onThings += t.p[1] - TABLE.feltY > 0.01 ? 1 : 0;
            expect(t.p[1] - TABLE.feltY, `${what}: ${t.id} lies over the felt, m`).toBeGreaterThan(0);
            expect(Math.hypot(t.p[0], t.p[2]), `${what}: ${t.id} lies on the felt, m from the middle`).toBeLessThanOrEqual(TABLE.feltRadius - kindOf("card").size[2] / 2 + 1e-9);
            if (ownRow) {
              const at = rowPlace("You", Number(t.data.slot));
              expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1]) * 1000, `${what}: ${t.id} lies at its own place in his row, mm off`).toBeLessThan(0.001);
            }
          });
          // In slot order along the row: each next card further along it.
          for (let i = 1; i < 5; i++) expect(cards[i]!.p[0], `${what}: the row keeps its order`).toBeGreaterThan(cards[i - 1]!.p[0]);
          letGoes++;
          if (ownRow) ownRows++;
          if (facesUp) faceUps++;
          n.step(2);
        }
      }
    }
    console.log(
      `the fan's row rule, ${letGoes} let-goes (${ownRows} by his own row, ${faceUps} laid face up): longest step of a card ${longestMm.toFixed(1)} mm (bar ${BAR_MM}), greatest turn in a tick ${greatestTurn.toFixed(1)} degrees, ` +
        `${leastTicks} to ${mostTicks} ticks, the longest way of a card ${farthestMm.toFixed(1)} mm; ${onThings} cards came to lie on a thing that lay there`,
    );
    expect(letGoes, "let-goes read").toBeGreaterThanOrEqual(100);
    expect(ownRows, "of them by his own row").toBeGreaterThanOrEqual(10);
    expect(faceUps, "of them laid face up").toBeGreaterThanOrEqual(10);
    expect(longestMm).toBeLessThanOrEqual(BAR_MM);
  });

  it("a hand takes the fan out of the air on its way down: all five come up again as one fan from where they are; let go again they go down anew; thrown, they fly", () => {
    const n = night();
    const things = n.world.things;
    const grip = { p: [0.05, TABLE.feltY + 0.3, 0.38] as Vec3, q: [0, 0, 0, 1] as Quat };
    expect(hold(things, FAN_ID, "left", grip)).toBe(true);
    const cards = playersCards(n.world);
    expect(cards.length).toBe(5);
    release(things, FAN_ID, [0, 0, 0]);
    for (const t of cards) expect(onWay(t), `${t.id} is on its way down`).toBe(true);
    n.step(3);
    for (const t of cards) {
      expect(onWay(t), `${t.id} is still on its way after 3 ticks`).toBe(true);
      expect(t.where).toBe("air");
      expect(t.p[1] - TABLE.feltY, `${t.id} is over the felt, m`).toBeGreaterThan(0.05);
    }
    // A hand at any card of it is offered the fan, once, and no single card of it.
    for (const t of cards) {
      const near = grabbable(things, t.p);
      expect(near.filter((g) => g.id === FAN_ID).length, `at ${t.id}: the fan is offered once`).toBe(1);
      expect(near.some((g) => cards.some((c) => c.id === g.id)), `at ${t.id}: no single card of it is offered`).toBe(false);
    }
    const before = cards.map((t) => [...t.p] as Vec3);
    const again = { p: [0.02, TABLE.feltY + 0.2, 0.4] as Vec3, q: [0, 0, 0, 1] as Quat };
    expect(hold(things, FAN_ID, "right", again), "the hand takes the fan out of the air").toBe(true);
    for (const t of cards) {
      expect(spotOf(t)).toBe("fan");
      expect(t.heldBy).toBe("right");
      expect(t.where).toBe("hand");
      expect("homeN" in t.data, `${t.id} keeps no number of the way`).toBe(false);
      expect(t.data.path === true, `${t.id} is on no way`).toBe(false);
    }
    const held = cards.map((t) => [...t.p] as Vec3);
    n.step(4);
    cards.forEach((t, i) => expect(Math.hypot(t.p[0] - held[i]![0], t.p[1] - held[i]![1], t.p[2] - held[i]![2]), `${t.id} stays in the hand`).toBeLessThan(1e-9));
    expect(before.length).toBe(5);
    // Let go again, gently: down anew, to the row.
    release(things, FAN_ID, [0, 0, 0]);
    let ticks = 0;
    for (; ticks < 80 && cards.some(onWay); ticks++) n.step();
    expect(ticks).toBeGreaterThanOrEqual(HOME_WAY.leastTicks);
    for (const t of cards) {
      expect(spotOf(t)).toBe("row");
      expect(t.where).toBe("table");
      const at = rowPlace("You", Number(t.data.slot));
      expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1]) * 1000, `${t.id} lies at its place in his row, mm off`).toBeLessThan(0.001);
    }
    // Taken up and thrown: each card flies as any thing, with no number of a way on it.
    expect(hold(things, FAN_ID, "left", grip)).toBe(true);
    release(things, FAN_ID, [0, 2, -3]);
    for (const t of cards) {
      expect(spotOf(t)).toBe("loose");
      expect("homeN" in t.data).toBe(false);
      expect(t.data.path === true).toBe(false);
      expect(Math.hypot(t.v[0], t.v[1], t.v[2]), `${t.id} flies`).toBeGreaterThan(1);
    }
  });

  it.each(["player_showed_after_win", "hand_shown"] as const)("%s while the row is coming down: every card goes on from where it is and comes to lie face up, no step over 60 mm", (kind) => {
    const n = night();
    const things = n.world.things;
    expect(hold(things, FAN_ID, "left", { p: [0, TABLE.feltY + 0.25, 0.42], q: [0, 0, 0, 1] })).toBe(true);
    const cards = playersCards(n.world);
    release(things, FAN_ID, [0, 0, 0]);
    n.step(3);
    for (const t of cards) {
      expect(onWay(t)).toBe(true);
      expect(t.data.faceUp === true, `${t.id} was let go face down`).toBe(false);
    }
    let was = cards.map((t) => ({ p: [...t.p] as Vec3, q: [...t.q] as Quat }));
    n.world.game.happenings = [kind === "hand_shown" ? { kind, seat: "You" } as GameEvent : { kind, tick: n.world.tick, hand: 1, handKind: "high_card", lessThanAPair: true }];
    let ticks = 0;
    let longestMm = 0;
    let greatestTurn = 0;
    const landedAt = cards.map(() => -1);
    for (; ticks < 80 && landedAt.some((v) => v < 0); ) {
      n.step();
      n.world.game.happenings = [];
      ticks++;
      cards.forEach((t, i) => {
        const stepMm = Math.hypot(t.p[0] - was[i]!.p[0], t.p[1] - was[i]!.p[1], t.p[2] - was[i]!.p[2]) * 1000;
        const turned = turnBetween(was[i]!.q, t.q);
        expect(stepMm, `${t.id}'s step in tick ${ticks} after the show, mm`).toBeLessThanOrEqual(BAR_MM);
        expect(turned, `${t.id}'s turn in tick ${ticks} after the show, degrees`).toBeLessThanOrEqual(HOME_WAY.turnDegrees);
        longestMm = Math.max(longestMm, stepMm);
        greatestTurn = Math.max(greatestTurn, turned);
        was[i] = { p: [...t.p] as Vec3, q: [...t.q] as Quat };
        expect(t.data.faceUp === true, `${t.id} is shown from the tick of the show`).toBe(true);
        if (landedAt[i]! < 0 && !onWay(t)) landedAt[i] = ticks;
      });
    }
    expect(landedAt.every((v) => v === landedAt[0] && v > 0), `all five lie on the same tick (${landedAt.join(", ")})`).toBe(true);
    const up = qLying(ROWS.You.yaw, true);
    for (const t of cards) {
      expect(spotOf(t)).toBe("row");
      expect(t.where).toBe("table");
      expect(turnBetween(t.q, up), `${t.id} lies face up as the row lies, degrees off`).toBeLessThan(0.01);
      expect(turn(t.q, [0, 1, 0])[1], `${t.id}'s face looks up`).toBeGreaterThan(0.99);
      const at = rowPlace("You", Number(t.data.slot));
      expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1]) * 1000, `${t.id} lies at its place in his row, mm off`).toBeLessThan(0.001);
    }
    console.log(`shown on its way down: longest step ${longestMm.toFixed(1)} mm, greatest turn in a tick ${greatestTurn.toFixed(1)} degrees, lying ${landedAt[0]} ticks after the show`);
  });

  it("only the current X clears a held fan and a pinched card, face down and without a stale grip", () => {
    for (const current of [false, true]) {
      const n = night();
      const { things, hands, game } = n.world;
      const cards = playersCards(n.world);
      const single = cards[3]!;
      const left: Vec3 = [-.08, TABLE.feltY + .21, .48];
      const right: Vec3 = [.2, TABLE.feltY + .18, .35];
      expect(hold(things, FAN_ID, "left", { p: left, q: [0, 0, 0, 1] })).toBe(true);
      expect(hold(things, single.id, "right", { p: right, q: [0, 0, 0, 1] })).toBe(true);
      setHand(n.world, "left", left, FAN_ID);
      setHand(n.world, "right", right, single.id);
      things.handWas.left.holds = FAN_ID;
      things.handWas.right.holds = single.id;
      const tick = n.world.tick;
      hands.more.reader.shortcutFoldTick = current ? tick : tick - 1;
      game.happenings = [{
        kind: "move", seat: "You", round: "before_draw", move: "fold", tick, hand: 1,
        stacks: 0, dollars: 0, allIn: false, lastRaiseAllowed: false, raisedWhose: null,
        foldedWhenCheckWasFree: true, stacksSlidBack: 0, why: null,
      }];
      n.step();
      game.happenings = [];
      expect(cardsAt(things, "row").filter(t => t.data.seat !== "You")).toHaveLength(15);
      if (!current) {
        expect(cards.filter(t => t.heldBy !== null)).toHaveLength(5);
        expect(tablePort.shape(n.world, single.id)).not.toBeNull();
        continue;
      }
      expect(cards.every(t => t.heldBy === null && spotOf(t) === "discards" && onWay(t))).toBe(true);
      expect(tablePort.shape(n.world, FAN_ID)).toBeNull();
      expect(tablePort.shape(n.world, single.id)).toBeNull();
      // The hands reader lets go when its shape disappears. A later release
      // must not interrupt any flight or pick up another player's cards.
      hands.left.holds = hands.right.holds = null;
      firstFreeStep(cards, n.step);
      n.step(119);
      expect(cardsAt(things, "discards")).toHaveLength(5);
      for (const t of cards) {
        expect(t.heldBy).toBeNull();
        expect(onWay(t)).toBe(false);
        expect(turn(t.q, [0, 1, 0])[1]).toBeLessThan(-.99);
      }
    }
  });

  it("a held draw sends 1, 3 and 5 off together, keeps 2 and 4 in the grip and deals exactly three new cards", () => {
    const n = night();
    const { things, game } = n.world;
    const left: Vec3 = [-.08, TABLE.feltY + .21, .48];
    setHand(n.world, "left", left, FAN_ID);
    n.step(8);
    const cards = playersCards(n.world);
    expect(cards.filter(t => t.heldBy === "left")).toHaveLength(5);
    const leaving = [cards[0]!, cards[2]!, cards[4]!];
    const kept = [cards[1]!, cards[3]!];
    const fresh = deckCards(things).reverse().slice(0, 3);
    const want = [fresh[0]!, kept[0]!, fresh[1]!, kept[1]!, fresh[2]!];
    const view = new Game({ seed: config.seed }).view();
    game.view = { ...view, seats: { ...view.seats, You: { ...view.seats.You, cards: want.map(cardOfThing) } } };
    game.happenings = [{ kind: "cards_swapped", seat: "You", count: 3, tick: n.world.tick, hand: 1, why: null }];
    n.step();
    game.happenings = [];
    expect(leaving.every(t => t.heldBy === null && spotOf(t) === "discards" && onWay(t))).toBe(true);
    firstFreeStep(leaving, n.step);
    for (let i = 0; i < 150; i++) {
      expect(kept.every(t => t.heldBy === "left" && spotOf(t) === "fan")).toBe(true);
      n.step();
    }
    expect(playersCards(n.world).map(t => t.id)).toEqual(want.map(t => t.id));
    expect(leaving.every(t => !onWay(t) && turn(t.q, [0, 1, 0])[1] < -.99)).toBe(true);
    expect(cardsAt(things, "discards")).toHaveLength(3);
  });

  it("the optional S lays the fan and the other hand's single card up together, changing no opponent's row", () => {
    const n = night();
    const { things, hands, game } = n.world;
    const cards = playersCards(n.world);
    const positions = () => cards.map(t => [...t.p] as Vec3);
    const otherRows = () => cardsAt(things, "row").filter(t => t.data.seat !== "You").map(t => [t.id, t.data.faceUp]);
    const before = otherRows();
    expect(before.length).toBe(15);
    expect(hold(things, FAN_ID, "left", { p: [-.08, TABLE.feltY + .21, .48], q: [0, 0, 0, 1] })).toBe(true);
    expect(hold(things, cards[3]!.id, "right", { p: [.2, TABLE.feltY + .18, .35], q: [0, 0, 0, 1] })).toBe(true);
    hands.more.reader.shortcutShowTick = n.world.tick;
    game.happenings = [{ kind: "player_showed_after_win", tick: n.world.tick, hand: 1, handKind: "high_card", lessThanAPair: true }];
    let was = positions();
    let landed = false;
    for (let k = 0; k < 80 && !landed; k++) {
      n.step();
      game.happenings = [];
      for (const [i, t] of cards.entries()) {
        expect(t.heldBy).toBeNull();
        expect(t.data.faceUp).toBe(true);
        expect(spotOf(t)).toBe("row");
        expect(Math.hypot(...t.p.map((a, j) => a - was[i]![j]!)) * 1000).toBeLessThanOrEqual(BAR_MM);
        expect(onWay(t)).toBe(onWay(cards[0]!));
      }
      was = positions();
      landed = !cards.some(onWay);
    }
    expect(landed).toBe(true);
    expect(otherRows()).toEqual(before);
    for (const t of cards) expect(turn(t.q, [0, 1, 0])[1]).toBeGreaterThan(.99);
  });

  it("the row on its way down is not there for the men's game to turn or take until it lies: a card on the way is no card lying in the row", () => {
    const n = night();
    const things = n.world.things;
    expect(hold(things, FAN_ID, "left", { p: [0, TABLE.feltY + 0.25, 0.42], q: [0, 0, 0, 1] })).toBe(true);
    release(things, FAN_ID, [0, 0, 0]);
    n.step(2);
    const row = cardsAt(things, "row", "You");
    expect(row.length).toBe(5);
    for (const t of row) {
      expect(onWay(t)).toBe(true);
      expect(isFree(t), `${t.id} on its way is not free`).toBe(false);
    }
    let ticks = 2;
    for (; ticks < 80 && row.some(onWay); ticks++) n.step();
    for (const t of row) expect(isFree(t), `${t.id} lies free after ${ticks} ticks`).toBe(true);
  });
});
