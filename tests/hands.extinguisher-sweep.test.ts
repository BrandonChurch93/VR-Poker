// One uninterrupted squeeze. Only the input wrist turns; the table owns the tank,
// the shop reads the held horn, and the men supply their own moving heads.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Quat, Vec3 } from "../src/core/world";
import { add, cross, dot, norm, qAxis, qMul, qNorm, qSlerp, rot, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { jointsOf } from "../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { MARK_HOLD } from "../src/shop/markhold";
import { manInStream, nozzleOf } from "../src/shop/stream";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

it("sweeps a live blast from empty air across three men once each, then releases and plays", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const source = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let side: "left" | "right" = "right";
  let turn: Quat | null = null;
  night.setSource({
    name: source.name,
    at(tick, world) {
      const inputs = source.at(tick, world);
      if (turn) {
        const h = inputs.hands[side];
        h.wrist = { p: h.wrist.p, q: qMul(turn, h.wrist.q) };
        h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
      }
      return inputs;
    },
  });
  const spent: number[] = [];
  let ante = 0;
  const step = () => {
    engine.step(1);
    const { hands, presses } = engine.lastInputs!;
    if (presses.length || hands.left.holds !== undefined || hands.right.holds !== undefined)
      throw Error("only fingers and wrists may drive this test");
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") spent.push(e.dollars);
      if (e.kind === "ante_paid" && e.seat === "You") ante += e.stacks;
    }
  };
  const wait = (ready: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ready(); i++) step();
    expect(ready()).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => {
    source.add(steps);
    wait(() => source.idle(), 1200);
    expect(source.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.actor === "You", 1800);
  play(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1, SERVED_BY_TICKS);
  step();
  const { uid } = w.shop.bought[0];
  const tank = w.things.list.find(t => t.id === uid)!;
  const at: [number, number] = [tank.p[0], tank.p[2]];
  side = tank.p[0] < 0 ? "left" : "right";
  play({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: 0.3 }, { do: "squeeze", hand: side });
  const tool = () => ({ kind: tank.kind, ...w.hands.more[side].thing! });
  const on = () => manInStream(w, tool());
  const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher."));
  const heard = () => shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what);
  expect(heard()).toEqual(["extinguisher.pull_pin"]);
  expect(w.shop.blast).toBeNull();
  expect(hits()).toEqual([]);
  const before = { ...w.shop.temper };
  const neutral: Quat = [0, 0, 0, 1];
  const sky = qAxis([1, 0, 0], 0.7);
  const wrist = w.hands[side].wrist.p.slice() as Vec3;
  const nozzle = nozzleOf(tool())!;
  const offset = sub(nozzle.from, wrist);
  // Rotate about the wrist, including the offset of the nozzle from the palm.
  const toward = (point: Vec3) => {
    let q = neutral;
    for (let i = 0; i < 4; i++) {
      const u = rot(q, nozzle.along), v = norm(sub(point, add(wrist, rot(q, offset))));
      q = qMul(qNorm([...cross(u, v), 1 + dot(u, v)]), q);
    }
    return q;
  };
  const seen = new Map<string, number>();
  const move = (to: Quat, ticks: number, live = true) => {
    const from = turn ?? neutral;
    for (let i = 1; i <= ticks; i++) {
      turn = qSlerp(from, to, i / ticks);
      step();
      expect(w.hands[side].holds).toBe(uid);
      if (live) {
        expect(w.shop.blast?.until).toBeNull();
        expect(engine.lastInputs!.hands[side].pinch).toBeGreaterThan(0.9);
        const man = on();
        if (man && !seen.has(man)) seen.set(man, w.tick);
      }
    }
  };
  move(sky, 32, false);
  expect(on()).toBeNull();
  source.add([{ do: "squeeze", hand: side, seconds: 5 }]);
  wait(() => w.shop.blast?.until === null, 60);
  const since = w.shop.blast!.since;
  expect(on()).toBeNull();
  expect(hits()).toEqual([]);
  for (let i = 0; i < 10; i++) step();
  const men = ["Sal", "Vince", "Donnie"] as const;
  for (const man of [...men, "Sal"] as const) {
    const aim = toward(w.men[man].headDrawn!.p);
    move(aim, 32);
    move(aim, 18);
    expect(on()).toBe(man);
  }
  move(sky, 32);
  expect(on()).toBeNull();
  wait(() => source.idle(), 120);
  const sound = w.sound.events.filter(e => /^ext\.(start|blast|end)$/.test(e.id) && e.action !== "set")
    .map(e => [e.id, e.action]);
  console.log("sweep", JSON.stringify({ since, seen: [...seen], hits: hits(), heard: heard(), sound, spent, temper: w.shop.temper }));
  expect([...seen.keys()]).toEqual(men);
  expect(hits().map(e => [e.event, e.moment])).toEqual(men.map((man, i) =>
    ["use.extinguisher.blast." + man.toLowerCase(), "G4.m" + (14 + i)]));
  expect(heard()).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze",
    "extinguisher.sweep", "extinguisher.sweep", "extinguisher.sweep", "extinguisher.release"]);
  for (const man of men) {
    expect(w.shop.marks[man].frostUntil).toBeGreaterThan(w.tick);
    expect(w.shop.temper[man]).toBe(before[man] + 1);
  }
  expect(sound).toEqual([["ext.start", "play"], ["ext.blast", "play"], ["ext.blast", "stop"], ["ext.end", "play"]]);
  expect(w.shop.blast?.since).toBe(since);
  expect(w.shop.blast?.until).toBeGreaterThan(since);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  move(neutral, 32, false);
  turn = null;
  play({ do: "put", hand: side, at }, { do: "rest", hand: side });
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn", 3000);
  expect(ante).toBe(1);
  expect(spent).toEqual([40]);
  expect(hits()).toHaveLength(3);
  expect(w.shop.blast).toBeNull();
  wait(() => men.every(man => w.shop.marks[man].frostUntil === null),
    MARK_HOLD.waitTicks + MARK_HOLD.maxLineTicks + config.shop.frostThawSeconds * config.clock.tickHz);
  console.log("clear", JSON.stringify({ tick: w.tick, ante, spent, pending: w.game.pending, hits: hits().length }));
}, 60000);
