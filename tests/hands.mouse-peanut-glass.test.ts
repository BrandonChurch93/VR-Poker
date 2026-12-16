// B9068: E and a deliberate aim inside a distant glass. The hand must let
// go well short; the standing glass, never the source, decides the result.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { HandSide, Vec3 } from "../src/core/world";
import { handsSystem, tablePort } from "../src/hands";
import { add, dist, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo, type MouseEvent } from "../src/hands/sources/mouse";
import { makeThing, system } from "../src/scenes/table";
import { wake } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Real seated night for the wire; hands + table alone with the E4.08 line
// as setup for Vince. Neither case places a peanut or a hand.
type Aim = "mouth" | "off-center" | "rim" | "beside" | "seated" | "blocked" | "escape";
const play = (side: HandSide, target = "Sal", aim: Aim = "mouth", bought = false) => {
  const night = bought ? startNight({ preset: "night.later", seed: 1987, byHands: true }) : null;
  const e = night?.engine ?? createEngine({ seed: 1987, systems: [handsSystem(tablePort), system], before: w => { w.ui.screen = "seated"; } });
  const w = e.world;
  const { from, aim: look } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { ahead: sub(look, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  const item = (id: string) => w.things.list.find(t => t.id === id)!;
  if (night) {
    night.setSource({ name: m.name, at(t, world) {
      const i = m.at(t, world);
      if (t === 30) i.presses.push("shop.buy:peanuts");
      return i;
    } });
    for (let j = 0; j < 2400 && item("bought.1")?.where !== "table"; j++) e.step(1);
    while (item("bought.1")?.data.path && w.tick < 2500) e.step(1);
  } else {
    e.setSource(m);
    e.step(40);
    w.talk.speaking = [{ lineId: "E4.08", momentId: "E4.m02", speaker: "Vince", what: "line", startTick: 40, endTick: 92, cutTick: null }];
    e.step(1);
    e.step(w.things.vinceBowl!.downTick + 1 - w.tick);
  }
  const bowl = item(bought ? "bought.1" : "bowl.Vince");
  const send = (event: MouseEvent, ticks: number) => { m.push(w.tick, event); e.step(ticks); };
  const key = (what: MouseDo, down: boolean, ticks: number) =>
    send({ type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0], down }, ticks);
  const point = (p: Vec3, ticks: number) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    send({ type: "move", x, y }, ticks);
  };
  if (side === "left") { key("switch", true, 1); key("switch", false, 22); }
  point(bowl.p, 16);
  key("lean", true, 60);
  point(add(bowl.p, [0, 0.025, 0]), 24);
  send({ type: "down" }, 56);
  const hand = w.hands[side], nut = item(hand.holds!);
  expect(nut?.data.from).toBe(bowl.id);
  key("lean", false, 66);
  const glass = item("glass." + target), was: Vec3 = [...glass.p];
  const { halfHeight, radius } = tablePort.shape(w, glass.id)!;
  const off = aim === "rim" ? radius - 0.002 : aim === "beside" ? radius + 0.01 : aim === "off-center" ? 0.02 : 0;
  const goal = add(was, [off, halfHeight, 0]);
  point(goal, 32);
  if (aim !== "seated") { key("lean", true, 70); point(goal, 44); }
  if (aim === "blocked") makeThing(w.things, "whiskey_bottle", [was[0], tablePort.layout(w).feltY + 0.14, was[2] + 0.14], { where: "table", id: "block" });
  const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const hits: string[] = [], landed: string[] = [], said: string[] = [], told: string[] = [];
  let reach = 0, longest = 0, last = hand.wrist.p, flight = 0, left = 0, near = Infinity;
  // In the live night A1.10 and A1.11 can interleave the six lines:
  // C6.24 starts 1,454 ticks after release and ends at +1,510 on seed 1987.
  const listenTicks = night ? 30 * config.clock.tickHz : 160;
  let replyEnd = -1;
  m.push(w.tick, { type: "up" });
  for (let j = 0; j < listenTicks; j++) {
    e.step(1);
    if (j < 100) {
      reach = Math.max(reach, dist(hand.wrist.p, add(shoulderOf(side), sub(w.hands.head.p, seat))));
      longest = Math.max(longest, dist(hand.wrist.p, last));
      last = hand.wrist.p;
    }
    if (nut.where === "air") {
      flight++;
      if (flight === 1) {
        left = dist(nut.p, goal);
        // A nudge AFTER release: only the glass moves off the line.
        if (aim === "escape") { wake(glass); glass.v = [-1, 0, 0]; }
      }
      expect(nut.heldBy).toBeNull();
      expect(nut.data.path).toBeFalsy();
      near = Math.min(near, dist(nut.p, goal));
    }
    for (const r of w.things.happened) if (r.id === nut.id) {
      if (r.what === "hit") hits.push(String(r.on));
      if (r.what === "landed") landed.push(String(r.on));
    }
    for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name.includes("peanut")) told.push(h.name);
    for (const l of w.talk.started) if (l.momentId === "C6.m05") {
      said.push(l.lineId);
      replyEnd = l.endTick;
    }
  }
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
  expect(longest).toBeLessThanOrEqual(0.055);
  expect(hand.holds).toBeNull();
  expect(bowl.data.peanutsLeft).toBe(29);
  expect(w.things.made.peanut).toBe(1);
  expect(w.things.made["peanut.eaten"] ?? 0).toBe(0);
  const events = night?.set.shop.dispatchedEvents().filter(r => r.event === "peanut.in_glass") ?? [];
  if (aim === "mouth" || aim === "off-center") {
    expect(landed).toEqual([glass.id]);
    expect(nut.where).toBe("away");
    expect(nut.data.inGlass).toBe(glass.id);
    expect(glass.data.peanuts).toBe(1);
    expect(glass.data.tip).not.toBe(true);
    expect(Math.abs(nut.p[0] - goal[0])).toBeLessThan(0.005);
    expect(dist(glass.p, was)).toBeLessThan(0.001);
    if (target === "Sal") { expect(left).toBeGreaterThan(0.2); expect(flight).toBeGreaterThan(5); }
    if (night && target === "Sal") {
      expect(events.map(r => r.man)).toEqual(["Sal"]);
      expect(told).toEqual(["peanut.in_glass"]);
      expect(said).toEqual(["C6.19", "C6.20", "C6.21", "C6.22", "C6.23", "C6.24"]);
      expect(replyEnd).toBeLessThan(w.tick);
    } else if (night) {
      expect([events, told, said]).toEqual([[], [], []]);
    }
  } else {
    expect(glass.data.peanuts ?? 0).toBe(0);
    expect(landed).not.toContain(glass.id);
    expect(nut.data.inGlass).toBeUndefined();
    expect(landed).toContain("felt");
    if (aim === "blocked") expect(hits).toContain("block");
    if (aim === "escape") {
      expect(dist(glass.p, was)).toBeGreaterThan(2 * radius);
      expect(near).toBeLessThan(0.025);
    }
  }
};

for (const side of ["left", "right"] as const) it(`Vince's nut: ${side} aimed toss reaches Sal's glass`, () => play(side));
it("keeps a 20 mm offset inside the opening instead of snapping to its center", () => play("right", "Sal", "off-center"));
for (const aim of ["rim", "beside", "seated", "blocked", "escape"] as const) it(`Vince's nut: ${aim} does not score`, () => play("right", "Sal", aim));
for (const man of ["Sal", "Vince", "Donnie"]) it(`bought nut in ${man}'s glass: only Sal raises C6.m05`, () => play(man === "Vince" ? "left" : "right", man, "mouth", true), 60_000);
