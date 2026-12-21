import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Thing } from "../../src/core/world";
import { stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import { askBallCatch, BALL_CATCH, ballCatchHand, ballInHandAt, ballStep, heldBallAt, newBallMemory, placeHeldBallsInList } from "../../src/shop/ballback";
import { drawnThings, MAX_DRAWN_THINGS as cap } from "../../src/shop/things";

const clock = clockNumbers();
const caughtAt = 101;
const backAt = caughtAt + Math.round(BALL_CATCH.holdSeconds * clock.tickHz);
const ids = (rows: Thing[]) => rows.map(t => t.id);

// Construct the crowd and idle hand only. Use the shop's catch decision,
// table's usedUp/back transitions and the same draw ordering as syncThings.
function caught() {
  const w = emptyWorld(config, 1987);
  const all = w.things.list;
  const mem = newBallMemory();
  const step = (tick: number) => ballStep(w, tick, clock.tickHz, mem, TABLE.feltY, TABLE.feltRadius);
  w.men.Vince.handR = [-.55, .79, .17];
  const ball = makeThing(w.things, "ball", [-.64, .87, .11], {
    id: "bought.1", where: "air", owner: "You", data: { bought: "bought.1", item: "ball" },
  });
  ball.asleep = false;
  const hand = ballCatchHand(w, "Vince", ball.p);
  expect(hand).toEqual(w.men.Vince.handR);
  askBallCatch(mem, ball.id, "Vince", hand!);
  w.shop.usedUp = step(caughtAt - 1).ask;
  expect(w.shop.usedUp).toEqual([ball.id]);
  stepBought(w, caughtAt, clock);
  delete w.shop.usedUp;
  expect(ball.where).toBe("away");
  expect(step(caughtAt).caught).toEqual([{ id: ball.id, man: "Vince", hand }]);
  const coins = Array.from({ length: cap - 1 }, (_, i) => {
    const id = "made." + i;
    return makeThing(w.things, "quarter", [.03 * (i % 8), TABLE.feltY, .03 * Math.floor(i / 8)],
      { id, data: { made: id } });
  });
  const grip = makeThing(w.things, "lighter", [.1, 1, .3], {
    id: "bought.2", where: "hand", data: { bought: "bought.2" },
  });
  grip.heldBy = "left";
  expect(drawnThings(all)).toHaveLength(cap);
  return { w, ball, mem, all, coins, grip, step };
}

it("keeps the exact catch over loose change, follows the carry and hands off to one table ball", () => {
  const { w, ball, mem, all, coins, grip, step } = caught();
  const start = ballInHandAt("Vince", w.men.Vince.handR!, "handR");
  for (let tick = caughtAt; tick <= backAt; tick++) {
    if (tick > caughtAt) {
      const { back } = step(tick);
      expect(back).toHaveLength(tick === backAt ? 1 : 0);
      if (tick === backAt) Object.assign(w.shop, { back });
    }
    const row = mem.held[0]!;
    const before = structuredClone({ all, row });
    const list = drawnThings(all);
    expect(placeHeldBallsInList(list, mem.held, all, cap, tick), "tick " + tick).toBe(1);
    expect(ids(list)).toEqual([...ids(coins.slice(0, -1)), grip.id, ball.id]);
    expect(new Set(ids(list)).size).toBe(cap);
    const drawn = list.at(-1)!;
    expect(drawn).not.toBe(ball);
    expect(drawn.p).toEqual(tick === caughtAt ? start : tick === backAt ? row.back!.p : heldBallAt(row, tick));
    expect(placeHeldBallsInList(list, mem.held, all, cap, tick)).toBe(0);
    expect({ all, row }).toEqual(before);
  }
  expect(mem.held[0]!.backTick).toBe(backAt);
  const release = mem.held[0]!.back!;
  expect(release.p).not.toEqual(start);
  stepBought(w, backAt + 1, clock);
  expect(ball.where).toBe("air");
  expect(ball.p).toEqual(release.p);
  const list = drawnThings(all);
  expect(placeHeldBallsInList(list, mem.held, all, cap, backAt + 1)).toBe(0);
  expect(list.filter(t => t.id === ball.id)).toEqual([ball]);
  expect(list).toHaveLength(cap);
  step(backAt + 1);
  expect(mem.held).toEqual([]);
});

it("uses the purchased priority above moving made rows, not a forced last slot", () => {
  const { all, coins, grip, ball, mem } = caught();
  for (const coin of coins) { coin.where = "air"; coin.asleep = false; }
  const list = drawnThings(all);
  expect(placeHeldBallsInList(list, mem.held, all, cap, caughtAt)).toBe(1);
  expect(ids(list)).toEqual([...ids(coins.slice(0, -1)), grip.id, ball.id]);
});

it("never takes an equal purchase, print or grip, or exceeds a caller's smaller limit", () => {
  const { all, coins, mem } = caught();
  for (const most of [0, 1, cap - 1]) {
    const list = drawnThings(all).slice(0, most);
    const before = list.slice();
    expect(placeHeldBallsInList(list, mem.held, all, most, caughtAt)).toBe(0);
    expect(list).toEqual(before);
  }
  for (const coin of coins) {
    coin.kind = "lighter";
    coin.data = { bought: coin.id };
  }
  coins[0]!.kind = "print";
  coins[0]!.data = { made: coins[0]!.id };
  const list = drawnThings(all);
  const before = list.slice();
  expect(list).toHaveLength(cap);
  expect(placeHeldBallsInList(list, mem.held, all, cap, caughtAt)).toBe(0);
  expect(list).toEqual(before);
});

it("cannot invent an overlay for a missing, wrong, unpurchased or already returned row at capacity", () => {
  const { all, ball, mem } = caught();
  const list = drawnThings(all);
  const before = list.slice();
  const alternatives: Thing[][] = [[], [{ ...ball, id: "other" }], [{ ...ball, kind: "lighter" }],
    [{ ...ball, data: {} }], [{ ...ball, where: "air" }]];
  for (const source of alternatives) {
    expect(placeHeldBallsInList(list, mem.held, source, cap, caughtAt)).toBe(0);
    expect(list).toEqual(before);
  }
});
