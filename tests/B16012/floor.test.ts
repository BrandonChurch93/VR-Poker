// P, one served dart released over the right floor. The expected point is
// the table's impact, never the commanded wrist or the resting dart.
import { it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { gameNumbers } from "../../src/game/numbers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { NOISE } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

it("B16012: the first floor clatter is where the released dart lands", async () => {
  const log = (kind: string, data: unknown) => console.log(kind, JSON.stringify(data));
  log("timing", await readTheList());
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const e = night.engine, w = e.world;
  const hands = scriptedHands(config, tablePort, e.ctx.random, []);
  const presses: string[] = [];
  let wrist: Vec3 | undefined;
  night.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    const press = presses.shift();
    if (press) {
      log("press", { tick, press });
      input.presses.push(press);
    }
    if (wrist) input.hands.right.wrist = { p: [...wrist], q: input.hands.right.wrist.q };
    return input;
  } });
  let paid = 0, ante = 0, deal = -1;
  const step = () => {
    e.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent" && h.what === "darts") {
        log("purchase", h);
        paid += h.stacks ?? 0;
      }
      if (h.kind === "ante_paid" && h.seat === "You") {
        log("accepted", h);
        ante++;
      }
      if (h.kind === "deal_started") {
        log("deal", h);
        deal = h.tick;
      }
    }
  };
  const run = (n: number) => { for (let i = 0; i < n; i++) step(); };
  const wait = (n: number, ok: () => boolean, reason: string) => {
    for (let i = 0; i < n && !ok(); i++) step();
    expect(ok(), reason + " at " + w.tick).toBe(true);
  };
  run(30);
  const before = new Set(w.things.list.map(t => t.id));
  const fresh = () => w.things.list.filter(t => !before.has(t.id) && t.kind === "dart" && t.data.bought);
  presses.push("shop.buy:darts");
  wait(2400, () => fresh().length === 3 && fresh().every(t => t.asleep), "three delivered");
  run(120);
  expect(paid).toBe(2);
  const id = fresh().reduce((a,b) => a.p[0] > b.p[0] ? a : b).id;
  const dart = () => w.things.list.find(t => t.id === id)!;
  log("served", { tick: w.tick, id, darts: fresh().map(t => [t.id,t.data.bought,t.p]) });
  hands.add([{ do: "take", hand: "right", thing: id }]);
  run(150);
  expect(w.hands.right.holds).toBe(id);
  const from = [...w.hands.right.wrist.p] as Vec3;
  const aim: Vec3 = [1.15, 1, .9];
  const held = w.hands.more.right;
  const target = aim.map((v,j) => v - (held.thing!.p[j]! - held.real.p[j]!)) as Vec3;
  const lead = (a: Vec3, b: Vec3, n: number) => {
    for (let k = 1; k <= n; k++) {
      wrist = a.map((v,j) => v + (b[j]! - v) * k/n) as Vec3;
      step();
      expect(w.hands.right.holds).toBe(id);
    }
  };
  const up: Vec3 = [from[0], 1.15, from[2]];
  lead(from, up, 30);
  lead(up, target, 90);
  run(30);
  log("held", { tick: w.tick, aim, id, wrist, p: dart().p, v: dart().v });
  expect(w.hands.right.holds).toBe(id);
  hands.add([{ do: "drop", hand: "right" }]);
  let impact: { tick: number; at: Vec3; speed: number } | undefined;
  const firstSound = w.sound.events.length;
  for (let i = 0; i < 240 && !impact; i++) {
    const tick = w.tick;
    step();
    for (const h of w.things.happened) {
      if (h.id !== id || h.what !== "landed" || h.on !== "floor" || h.speed < NOISE.dropSpeedMps) continue;
      impact = { tick, at: [...h.at], speed: h.speed };
      log("contact", { ...impact, id, read: w.tick, actual: dart().p, hand: w.hands.right.holds });
    }
  }
  if (!impact) throw Error("No qualifying floor landing: " + JSON.stringify([id, dart().where, dart().p]));
  expect(w.hands.right.holds).toBeNull();
  expect(impact.at[0]).toBeGreaterThan(0);
  const rows = w.sound.events.slice(firstSound).filter(s => s.id === "darts.bounce" && s.action === "play");
  log("first impact audio", rows);
  const at = rows[0]?.at;
  if (at) log("error metres", Math.hypot(...at.map((v,j) => v - impact!.at[j]!)));
  wait(1600, () => w.game.pending?.actor === "You" && w.game.pending.what === "ante", "ante");
  const prior = w.game.stepNumber;
  presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks: gameNumbers().anteStacks }));
  wait(2000, () => ante > 0 && deal >= 0 && w.game.stepNumber > prior, "continued poker");
  log("return", { prior, next: w.game.stepNumber, ante, deal, tick: w.tick });
  expect(ante).toBe(1);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ source: "floor", tick: impact.tick });
  expect(at, "darts.bounce must start at the original table contact").toEqual(impact.at);
}, 180000);
