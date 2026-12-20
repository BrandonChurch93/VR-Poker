// kit/13-SHOP §§4–5. A direct Buy press through the live shop, not a menu or headset test.
// Only inputs change. Keep the player at his first ante so poker does not spend his money.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandInput, Thing } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { gripPointOf, VINCE_BOWL } from "../../src/scenes/table";
import { insideReach } from "../../src/scenes/table/layout";
import { peanutsLeft } from "../../src/scenes/table/peanut";

const cases = [
  ["dice", "die", 10], ["whiskey_bottle", "whiskey_bottle", 20],
  ["glass", "glass", 10], ["beer", "beer_bottle", 10],
  ["lighter", "lighter", 10], ["peanuts", "peanut_bowl", 10],
] as const;

function play() {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const presses: string[] = [];
  let steer: ((hand: HandInput) => void) | undefined;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      input.presses.push(...presses.splice(0));
      steer?.(input.hands.right);
      return input;
    },
  });
  const asks: string[] = [];
  const spends: string[] = [];
  const debitTicks: number[] = [];
  const touches: { tick: number; spent: number; item: string; stacks: number }[] = [];
  const sales: string[] = [];
  const stages = new Map<string, Map<string, number>>();
  const orders = new Map<string, string>();
  let touched = -1;
  const step = (ticks: number, until?: () => boolean) => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      for (const p of w.shop.spends) asks.push([p.what, p.to, p.stacks].join(":"));
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") {
          spends.push([e.what, e.to, e.stacks, e.dollars].join(":"));
          debitTicks.push(e.tick);
        }
        if (e.kind === "thing_done" && e.name.startsWith("buy.")) sales.push(e.name);
      }
      for (const o of shop.buying.queue) {
        if (orders.has(o.orderId) && orders.get(o.orderId) !== o.uid) throw Error("order changed uid");
        orders.set(o.orderId, o.uid);
        const row = stages.get(o.uid) ?? new Map<string, number>();
        if (!row.has(o.phase)) row.set(o.phase, w.tick);
        if (o.paid && !row.has("paid")) row.set("paid", w.tick);
        stages.set(o.uid, row);
      }
      const first = w.things.owedTaken;
      if (first && first.tick !== touched) {
        touched = first.tick;
        for (const t of w.things.owedTakes ?? [first]) {
          if (t.hand === "Sal" && t.kind === "purchase")
            touches.push({ tick: w.tick, spent: t.spent, item: t.what, stacks: t.things.length });
        }
      }
      if (until?.()) break;
    }
  };
  step(30);
  const dollars = () => w.game.view!.seats.You.dollars;
  const start = dollars();
  const group = (uid: string) => w.things.list.filter(t => t.data.bought === uid);
  const buy = (item: string, kind: string, price: number, count: number) => {
    const before = touches.length;
    presses.push("shop.buy:" + item);
    step(5400, () => w.shop.bought.length === count);
    expect(w.shop.bought.map(b => b.item)).toEqual(Array(count).fill(item));
    const { uid, tick } = w.shop.bought[count - 1];
    step(60);
    const row = stages.get(uid)!;
    const paid = row.get("paid")!;
    const reach = row.get("reaching_under")!;
    const slide = row.get("sliding")!;
    const taken = touches.slice(before);
    console.log(item, uid, [...orders.keys()], { paid, taken, reach, slide, tick });
    expect(debitTicks).toHaveLength(count);
    expect(taken.reduce((n, t) => n + t.stacks, 0)).toBe(price / config.game.stackValue);
    for (const t of taken) {
      expect(t.spent).toBe(debitTicks[count - 1]);
      expect(t.item).toBe(item);
      expect(t.tick).toBeGreaterThan(paid);
      expect(t.tick).toBeLessThan(reach);
    }
    expect(slide).toBeGreaterThan(reach);
    expect(tick).toBeGreaterThan(slide);
    expect(start - dollars()).toBe(count * price);
    expect([...orders.values()]).toEqual(w.shop.bought.map(b => b.uid));
    expect([...orders.keys()].every(id => !!id)).toBe(true);
    expect(new Set(orders.values()).size).toBe(count);
    const units = group(uid);
    expect(units.map(t => t.id)).toEqual(item === "dice" ? [uid, uid + ".2"] : [uid]);
    for (const t of units) {
      expect(t).toMatchObject({ kind, where: "table", owner: "You", heldBy: null, asleep: true });
      expect(t.data.path).not.toBe(true);
      expect(t.data.broken).not.toBe(true);
      if (item === "glass") expect(t.data.fill).toBe(0.5);
      if (item === "whiskey_bottle" || item === "beer") expect(t.data.fill).toBe(1);
      if (item === "beer") expect(t.data.sealed).not.toBe(true);
      if (item === "peanuts") expect(peanutsLeft(t)).toBe(config.shop.peanutsPerBowl);
    }
    return units;
  };
  const hold = (units: Thing[]) => {
    hands.add([{ do: "take", hand: "right", thing: units[0].id }]);
    step(300, () => hands.idle());
    expect(hands.skipped).toEqual([]);
    expect(units.map(t => t.heldBy)).toEqual(units.map(() => "right"));
  };
  // A normal scripted toss (1.15–1.3 m/s) is a safe put-down for a glass.
  // Lift clear, sweep right at 4.8 m/s through the opening of the grip, return.
  // letgo.ts applies its own 3 m/s threshold to the last four samples.
  const throwGlass = () => {
    const [x, y, z] = w.hands.right.wrist.p;
    let i = 0;
    steer = hand => {
      ++i;
      const travel = Math.min(1, i / 26, (65 - i) / 30);
      const swing = Math.min(9, Math.max(0, i - 26));
      hand.wrist.p = [x + travel * (-0.32 + swing * 0.08), y + travel * 0.18, z + travel * (0.62 - z)];
      hand.joints = null;
    };
    step(30);
    hands.add([{ do: "drop", hand: "right" }]);
    step(35);
    steer = undefined;
    hands.add([{ do: "rest", hand: "right" }]);
  };
  // Real finger closure: do not tell the hand it is holding a peanut.
  const draw = (bowl: Thing) => {
    const wrist = w.hands.right.wrist;
    const from = [...wrist.p];
    const grip = gripPointOf(wrist);
    let i = 0;
    steer = hand => {
      const u = Math.min(1, ++i / 50);
      hand.wrist.p = [from[0] + u * (bowl.p[0] - grip[0]), from[1] + u * (bowl.p[1] + 0.02 - grip[1]), from[2] + u * (bowl.p[2] - grip[2])];
      hand.joints = null;
      delete hand.holds;
      if (i > 50) { hand.curl = [1, 1, 1, 1, 1]; hand.pinch = 1; }
    };
    step(65);
    expect(peanutsLeft(bowl)).toBe(config.shop.peanutsPerBowl - 1);
    expect(w.things.list.find(t => t.id === w.hands.right.holds)).toMatchObject({ kind: "peanut", data: { from: bowl.id } });
  };
  return { w, shop, hands, step, buy, hold, throwGlass, draw, presses, asks, spends, sales, orders, dollars, start };
}

it("rejects cards, money, keys and noncatalog names without a request, order or debit", () => {
  const n = play();
  const bad = ["card", "cards", "fan.You", "money", "stack", "roll", "keys", "car_keys", "die", "peanut_bowl", "bogus", "constructor", ""];
  for (const id of bad) {
    n.presses.push("shop.buy:" + id);
    n.step(2);
    expect(n.w.shop.serve, id).toBeNull();
    expect(n.w.shop.orders, id).toEqual([]);
  }
  n.step(300);
  expect(n.orders.size).toBe(0);
  expect([n.asks, n.spends, n.sales, n.shop.buying.queue, n.w.shop.bought]).toEqual([[], [], [], [], []]);
  expect(n.dollars()).toBe(n.start);
});

it.each(cases)("replaces lost %s with one new paid order", (item, kind, price) => {
  const n = play();
  const old = n.buy(item, kind, price, 1);
  n.hold(old);
  if (item === "glass") n.throwGlass();
  else n.hands.add([{ do: "toss", hand: "right", toward: [1.4, 1.1] }, { do: "rest", hand: "right" }]);
  n.step(480);
  expect(n.hands.skipped).toEqual([]);
  const fragile = item === "glass" || item === "whiskey_bottle" || item === "beer";
  const lost = (t: Thing) => t.heldBy === null && (fragile
    ? t.where === "shards" && t.data.broken === true
    : t.where === "floor" && !insideReach([t.p[0], t.p[2]]));
  console.log(item, "after toss", old.map(t => [t.where, t.data.broken, t.p]));
  expect(old.every(lost)).toBe(true);
  const fresh = n.buy(item, kind, price, 2);
  // Broken pieces may have been swept away since the second order was placed.
  expect(old.every(t => lost(t) || t.where === "away")).toBe(true);
  if (item === "peanuts") {
    // Vince's late E4.08 offer is not played here (table.vincebowl-night).
    // Check the reserved name and the actual side bowl, not three bowls in play.
    const side = n.w.things.list.find(t => t.id === "peanut_bowl")!;
    expect(new Set([fresh[0].id, side.id, VINCE_BOWL.id, old[0].id]).size).toBe(4);
    n.draw(fresh[0]);
    expect(peanutsLeft(side)).toBe(config.shop.peanutsPerBowl);
  } else n.hold(fresh);
  const stacks = price / config.game.stackValue;
  expect(n.asks).toEqual(Array(2).fill([item, "house", stacks].join(":")));
  expect(n.spends).toEqual(Array(2).fill([item, "house", stacks, price].join(":")));
  expect(n.sales).toEqual(["buy.card", "buy." + item, "buy.again"]);
  expect(n.orders.size).toBe(2);
  expect(n.w.shop.bought).toHaveLength(2);
  expect(n.shop.buying.queue).toEqual([]);
  expect(n.w.shop.serve).toBeNull();
  expect(n.w.shop.orders).toEqual([]);
});
