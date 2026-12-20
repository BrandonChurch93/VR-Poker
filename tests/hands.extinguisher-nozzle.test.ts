import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { nozzleOf, streamRead } from "../src/shop/stream";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

it("finger purchase of the extinguisher: pin alone, squeeze and release, set down and ante", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  n.setSource(h);
  const taps: string[] = [], spent: unknown[] = [];
  let ante = 0;
  const step = () => {
    engine.step(1);
    const input = engine.lastInputs!;
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("expected fingers and joints only");
    const touch = n.set.shop.cardTouch();
    for (const press of touch.presses) {
      if (press.startsWith("shop.hover:")) continue;
      taps.push(press);
      const finger = touch.fingers.find(f => f.touching);
      expect(finger?.side).toBe("right");
      if (press !== "shop.card.pick") expect(finger?.hit.press).toBe(press);
    }
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") spent.push([e.what, e.to, e.dollars]);
      if (e.kind === "ante_paid" && e.seat === "You") ante += e.stacks;
    }
  };
  const run = (...steps: ScriptStep[]) => {
    h.add(steps);
    for (let i = 0; i < 1200 && !h.idle(); i++) step();
    expect(h.idle()).toBe(true);
    expect(h.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  const work = () => n.set.shop.heardByHands().filter(e => e.by === "work" && e.what.startsWith("extinguisher."));
  const hits = () => n.set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher."));
  for (let i = 0; i < 1800 && w.game.pending?.actor !== "You"; i++) step();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  run(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  expect(taps).toEqual(["shop.card.pick", "shop.category:Bad ideas", "shop.tile:extinguisher", "shop.buy", "shop.back"]);
  for (let i = 0; i < SERVED_BY_TICKS && !w.shop.bought.length; i++) step();
  expect(w.shop.bought).toHaveLength(1);
  expect(spent).toEqual([["extinguisher", "house", 40]]);
  const { uid } = w.shop.bought[0];
  step();
  const item = w.things.list.find(t => t.id === uid)!;
  expect(item).toMatchObject({ kind: "extinguisher", where: "table", heldBy: null });
  const at: [number, number] = [item.p[0], item.p[2]];
  const hand = item.p[0] < 0 ? "left" : "right";
  const read = (pose: string) => {
    expect(item.heldBy).toBe(hand);
    expect(w.hands[hand].holds).toBe(uid);
    const held = w.hands.more[hand].thing!;
    const tool = { kind: item.kind, p: held.p, q: held.q };
    const rows = streamRead(w, tool);
    console.log(pose, JSON.stringify({ tick: w.tick, hand, nozzle: nozzleOf(tool), rows }));
    return rows.filter(row => row.inside).map(row => row.man);
  };
  const squeeze = (aim: string[]) => {
    h.add([{ do: "squeeze", hand, seconds: 0.25 }]);
    for (let i = 0; i < 90 && !h.idle(); i++) {
      const before = work().length;
      step();
      expect(item.heldBy).toBe(hand);
      if (work().length > before && work()[before].what !== "extinguisher.release")
        expect(read(work()[before].what)).toEqual(aim);
    }
    expect(h.idle()).toBe(true);
    expect(h.skipped).toEqual([]);
  };
  run({ do: "take", hand, thing: uid }, { do: "wait", seconds: 0.3 });
  expect(work()).toEqual([]);
  const before = { ...w.shop.temper };
  const frost = () => [w.shop.marks.Sal.frostUntil, w.shop.marks.Vince.frostUntil, w.shop.marks.Donnie.frostUntil];
  // The horn points at Sal as delivered into the hand; no wrist or target supplied by the test.
  squeeze(["Sal"]);
  expect(work().map(e => e.what)).toEqual(["extinguisher.pull_pin"]);
  expect(w.shop.blast).toBeNull();
  expect(hits()).toEqual([]);
  expect(frost()).toEqual([null, null, null]);
  expect(w.shop.temper).toEqual(before);
  squeeze(["Sal"]);
  console.log("blast", JSON.stringify({ work: work(), hits: hits(), blast: w.shop.blast, frost: frost(), before, after: w.shop.temper }));
  expect(work().map(e => e.what)).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.release"]);
  expect(w.shop.blast!.until!).toBeGreaterThan(w.shop.blast!.since);
  expect(hits().map(e => e.event)).toEqual(["use.extinguisher.blast.sal"]);
  expect(w.shop.marks.Sal.frostUntil).toBeGreaterThan(w.tick);
  expect(frost().slice(1)).toEqual([null, null]);
  expect(w.shop.temper).toEqual({ ...before, Sal: before.Sal + 1 });
  // The same hand, now turned up to look: another spray but no second hit.
  run({ do: "look", hand }, { do: "wait", seconds: 0.3 });
  const end = w.shop.blast!.until!;
  squeeze([]);
  console.log("away", JSON.stringify({ work: work(), hits: hits(), blast: w.shop.blast, frost: frost() }));
  expect(work().map(e => e.what)).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.release",
    "extinguisher.squeeze", "extinguisher.release"]);
  expect(w.shop.blast!.since).toBeGreaterThan(end);
  expect(w.shop.blast!.until!).toBeGreaterThan(w.shop.blast!.since);
  expect(hits().map(e => e.event)).toEqual(["use.extinguisher.blast.sal"]);
  expect(w.shop.temper).toEqual({ ...before, Sal: before.Sal + 1 });
  expect(frost().slice(1)).toEqual([null, null]);
  run({ do: "put", hand, at }, { do: "rest", hand });
  expect(item.heldBy).toBeNull();
  run(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
  for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step();
  console.log("ante", JSON.stringify({ ante, tick: w.tick, spent, pending: w.game.pending }));
  expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
  expect(ante).toBe(1);
  expect(spent).toHaveLength(1);
}, 60000);
