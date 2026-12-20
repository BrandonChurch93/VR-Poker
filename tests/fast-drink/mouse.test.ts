import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { add, dist, rot, sub } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, STROKE } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { GLASS_THROW } from "../../src/scenes/table/letgo";
import { START_FILL } from "../../src/scenes/table/setup";
import { SIM, SPLASH } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

type Aim = "Vince" | "Donnie" | "felt";
function release(aim: Aim, travel: number, pause: number) {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, aspect = 16 / 9, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(v.aim, v.from),
  });
  n.setSource(mouse);
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const hits: [number, string, number][] = [], spills: [number, string, number][] = [];
  const held = () => HAND_SIDES.find(side => w.hands[side].holds === glass.id);
  let reach = 0, largest = 0, glassStep = 0, up = -1, left = -1, speed = 0, wristSpeed = 0;
  let air = 0, x = 0, y = -0.2;
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, from: Vec3 = [...glass.p], hand = held();
      const was = HAND_SIDES.map(s => [...w.hands[s].wrist.p] as Vec3);
      n.engine.step(1);
      assert(!w.hands.autoplay && !n.engine.lastInputs!.presses.length);
      assert(!w.hands.moves.some(m => m.do !== "thing"));
      if (up < 0 && !hand) continue;
      HAND_SIDES.forEach((side, j) => {
        const p = w.hands[side].wrist.p;
        reach = Math.max(reach, dist(p, add(shoulderOf(side, config), sub(w.hands.head.p, eye))));
        largest = Math.max(largest, dist(p, was[j]));
      });
      glassStep = Math.max(glassStep, dist(from, glass.p));
      if (up < 0) continue;
      if (left < 0 && hand && !held()) {
        left = tick;
        speed = Math.hypot(...glass.v);
        wristSpeed = dist(w.hands[hand].wrist.p, was[HAND_SIDES.indexOf(hand)]) * config.clock.tickHz;
      }
      if (glass.where === "air" && !held()) air++;
      for (const r of w.things.happened) {
        if (r.id !== glass.id || !["Vince", "Donnie", "Sal"].includes(String(r.on))) continue;
        if (r.what === "hit") hits.push([tick, String(r.on), Number(r.speed)]);
        if (r.what === "spill") spills.push([tick, String(r.on), Number(r.speed)]);
      }
    }
  };
  const point = (p: Vec3, ticks: number) => {
    const xy = mouse.screenOf(p);
    assert(xy && xy.every(k => Math.abs(k) <= 1), "off screen " + xy);
    const [a,b] = [x,y];
    for (let i = 1; i <= ticks; i++) {
      x = a + (xy[0] - a) * i / ticks;
      y = b + (xy[1] - b) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y }); step(1);
    }
  };
  for (let i = 0; i < 3000 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  const stake = () => [w.game.pending?.actor, w.game.pending?.what, w.game.view!.potDollars,
    w.game.view!.seats.You.dollars, w.game.view!.seats.You.putInThisHandStacks];
  const before = stake();
  point(glass.p, 24);
  mouse.push(w.tick, { type: "key", code: "KeyE", down: true }); step(60);
  point(glass.p, 18); step(10);
  mouse.push(w.tick, { type: "down" });
  for (let i = 0; i < 120 && !held(); i++) step(1);
  assert(held(), "failed pickup");
  mouse.push(w.tick, { type: "key", code: "KeyE", down: false }); step(90);
  point([0.08, 0.74, 0.35], 24); step(30);
  expect(glass.owner).toBe("You");
  expect(glass.data.fill).toBe(START_FILL.glass);
  const start = n.set.shop.dispatchedEvents().length;
  const sounds = w.sound.events.length;
  const from = [x,y];
  point(aim === "felt" ? [-0.18, 0.74, 0.31] : w.men[aim].headDrawn!.p, travel);
  step(pause);
  assert(held(), "lost while aiming");
  up = w.tick;
  mouse.push(up, { type: "up" });
  step(180);
  const events = n.set.shop.dispatchedEvents().slice(start).map(e => e.event).filter(e => e.startsWith("hands."));
  const thrown = w.sound.events.slice(sounds).filter(e => e.action === "play" && e.id === "liquid.thrown").length;
  const wet = aim === "felt" ? null : w.shop.marks[aim].wetUntil;
  console.log(JSON.stringify({ aim, travel, pause, from, to: [x,y], up, left, air, speed, wristSpeed, reach, largest,
    glassStep, hits, spills, events, thrown, wet, before, after: stake(), fill: glass.data.fill, where: glass.where }));
  expect(stake()).toEqual(before);
  expect(left).toBeGreaterThanOrEqual(up);
  expect(held()).toBeUndefined();
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
  expect(largest).toBeLessThanOrEqual(0.055 + 1e-9);
  expect(glassStep).toBeLessThanOrEqual(SIM.letGoSpeed / config.clock.tickHz + 1e-6);
  if (aim !== "felt" && travel === 4 && !pause) {
    expect(wristSpeed).toBeGreaterThanOrEqual(GLASS_THROW.mps);
    expect(wristSpeed).toBeLessThanOrEqual(STROKE.mostSpeed + 1e-5);
    expect(air).toBeGreaterThan(1);
    expect(hits[0]?.[1]).toBe(aim);
    expect(hits[0][0]).toBeGreaterThan(left);
    expect(hits[0][2]).toBeGreaterThanOrEqual(SPLASH.mps);
    expect(spills).toEqual([[hits[0][0], aim, START_FILL.glass]]);
    expect(events).toEqual(["hands.drink." + aim.toLowerCase()]);
    expect(thrown).toBe(1);
    expect(wet).toBe(hits[0][0] + config.shop.dryOffSeconds * config.clock.tickHz);
    expect(glass.data.fill).toBe(0);
  } else {
    expect([hits, spills, events, thrown, wet]).toEqual([[], [], [], 0, null]);
    expect(glass.data.fill).toBe(START_FILL.glass);
    expect(glass.where).toBe("table");
    expect(rot(glass.q, [0, 1, 0])[1]).toBeCloseTo(1, 5);
  }
}

for (const man of ["Vince", "Donnie"] as const) {
  it("a flick onto " + man + " throws the player's drink", () => release(man, 4, 0));
  it("pausing over " + man + " keeps the drink", () => release(man, 4, 20));
  it("a slow approach to " + man + " keeps the drink", () => release(man, 60, 0));
}
it("a quick drag onto clear felt does not target a man", () => release("felt", 4, 0));
