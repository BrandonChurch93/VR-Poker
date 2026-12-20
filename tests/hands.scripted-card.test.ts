import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { add, dist, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { shoulderOf } from "../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

beforeAll(async () => { await readTheList(); });
const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"], hand: "left" | "right" = "right"): ScriptStep =>
  ({ do: "tap_card", hand, target });
const tile = tap({ item: "lighter" });

const night = () => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  n.setSource(h);
  const home: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const presses: string[] = [], spent: unknown[] = [], trace: unknown[] = [];
  let arm = 0, lean = 0, lit = false, paid = 0;
  const step = () => {
    engine.step(1);
    const inputs = engine.lastInputs!;
    if (inputs.presses.length || inputs.hands.left.holds !== undefined || inputs.hands.right.holds !== undefined)
      throw Error("expected fingers and joints only");
    const seen = n.set.shop.cardTouch();
    for (const press of seen.presses) {
      if (press.startsWith("shop.hover:")) continue;
      presses.push(press);
      const finger = seen.fingers.find(f => f.touching);
      trace.push([w.tick, press, seen.pose?.how, finger?.side, finger?.hit.press, finger?.gapM]);
      if (press !== "shop.card.pick" && press !== "shop.card.put") expect([finger?.side, finger?.hit.press]).toEqual(["right", press]);
      if (press === "shop.card.pick" && !seen.pose?.heldBy) expect(finger?.touching).toBe(true);
    }
    if (h.doing()?.do === "tap_card" || h.doing()?.do === "squeeze") {
      const by = sub(w.hands.head.p, home);
      for (const side of ["left", "right"] as const)
        arm = Math.max(arm, dist(w.hands[side].wrist.p, add(shoulderOf(side), by)));
      lean = Math.max(lean, dist(w.hands.head.p, home));
    }
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") { spent.push([e.what, e.to, e.dollars]); trace.push([w.tick, "spent", e.dollars]); }
      if (e.kind === "ante_paid" && e.seat === "You") paid += e.stacks;
    }
    if (w.shop.lighterLit && !lit) trace.push([w.tick, "lit"]);
    lit ||= w.shop.lighterLit;
  };
  const run = (...steps: ScriptStep[]) => {
    h.add(steps);
    for (let i = 0; i < 1200 && !h.idle(); i++) step();
    expect(h.idle()).toBe(true);
  };
  const report = () => console.log("CARD", JSON.stringify({ trace, arm, lean, spent, bought: w.shop.bought, lit, paid,
    pending: w.game.pending, tick: w.tick, skipped: h.skipped, left: w.hands.left.holds, right: w.hands.right.holds }));
  for (let i = 0; i < 1800 && w.game.pending?.actor !== "You"; i++) step();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  return { n, w, h, presses, spent, run, step, report, trace, metrics: () => ({ arm, lean, paid, lit }) };
};

it("felt card: cancel, purchase, squeeze the delivered lighter, release and play the ante", () => {
  const { n, w, h, presses, spent, run, step, report, trace, metrics } = night();
  try {
    run(tap("open"), tile, tap("back"));
    expect(presses).toEqual(["shop.card.pick", "shop.tile:lighter", "shop.back"]);
    expect([spent, w.shop.orders, w.shop.bought]).toEqual([[], [], []]);
    run(tile, tap("buy"), tap("back"));
    expect(presses.slice(3)).toEqual(["shop.tile:lighter", "shop.buy", "shop.back"]);
    for (let i = 0; i < SERVED_BY_TICKS && !w.shop.bought.length; i++) step();
    expect(w.shop.bought).toHaveLength(1);
    expect(spent).toEqual([["lighter", "house", 10]]);
    const { uid } = w.shop.bought[0];
    step();
    const delivered = w.things.list.filter(t => t.id === uid);
    expect(delivered).toHaveLength(1);
    const item = delivered[0];
    expect(item).toMatchObject({ kind: "lighter", where: "table", heldBy: null });
    const at: [number, number] = [item.p[0], item.p[2]];
    const hand = item.p[0] < 0 ? "left" : "right";
    trace.push([w.tick, "delivery", uid, item.p, hand]);
    run({ do: "take", hand, thing: uid }, { do: "look", hand }, { do: "wait", seconds: 0.3 });
    expect(item.heldBy).toBe(hand);
    expect(w.shop.lighterLit).toBe(false);
    h.add([{ do: "squeeze", hand, seconds: 0.25 }]);
    for (let i = 0; i < 90 && !h.idle(); i++) {
      step();
      expect(item.heldBy).toBe(hand);
      expect(w.hands[hand].holds).toBe(uid);
    }
    expect(h.idle()).toBe(true);
    expect(w.shop.lighterLit).toBe(true);
    expect(n.set.shop.dispatchedEvents().filter(e => e.event === "lighter.flick")).toHaveLength(1);
    run({ do: "put", hand, at }, { do: "rest", hand });
    expect(item.heldBy).toBeNull();
    expect(w.shop.lighterLit).toBe(false);
    trace.push([w.tick, "released", item.p]);
    run(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
    for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step();
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect(metrics().paid).toBe(1);
    expect(metrics().arm).toBeLessThanOrEqual(0.56);
    expect(h.skipped).toEqual([]);
    expect(spent).toHaveLength(1);
  } finally { report(); }
}, 60000);

it("held card: only the other index can select and cancel; bad targets and timings skip", () => {
  const { w, h, run, presses, spent, report, metrics } = night();
  try {
    run(tap("buy"), tap({ item: "missing" }), { do: "squeeze", hand: "right", seconds: -1 });
    expect(h.skipped).toHaveLength(3);
    expect(presses).toEqual([]);
    run({ do: "take", hand: "left", thing: "house_card" }, { do: "look", hand: "left" }, { do: "wait", seconds: 0.4 });
    expect(w.hands.left.holds).toBe("house_card");
    run(tap({ item: "lighter" }, "left"), tap({ item: "missing" }), tap("buy"));
    expect(h.skipped).toHaveLength(6);
    expect(presses).toEqual(["shop.card.pick"]);
    run(tile, tap("back"));
    expect(presses).toEqual(["shop.card.pick", "shop.tile:lighter", "shop.back"]);
    expect(w.hands.left.holds).toBe("house_card");
    expect(metrics().arm).toBeLessThanOrEqual(0.56);
    run({ do: "put", hand: "left", at: [0.005, 0.286] }, { do: "rest", hand: "left" });
    expect(w.hands.left.holds).toBeNull();
    expect(presses.at(-1)).toBe("shop.card.put");
    expect([spent, w.shop.orders, w.shop.bought]).toEqual([[], [], []]);
  } finally { report(); }
}, 60000);
