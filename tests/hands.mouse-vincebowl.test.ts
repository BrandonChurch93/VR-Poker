// E4.08, the blocked landing: Vince holds his bowl out. Real hands + table;
// the line entry replaces talk, never the offer, the hand, the nut or ownership.
import { describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type Vec3 } from "../src/core/world";
import { handsSystem, tablePort } from "../src/hands";
import { add, qAxis, qMul, rot, sub } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands, mouseKeys, NUT, type MouseDo, type MouseEvent } from "../src/hands/sources/mouse";
import { system, VINCE_BOWL, vinceBowlInHand } from "../src/scenes/table";

const desktop = () => {
  const { aim, from } = gameViews["room.v1"];
  return mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
};

const offer = () => {
  const engine = createEngine({ seed: 1987, systems: [handsSystem(tablePort), system], before: w => { w.ui.screen = "seated"; } });
  const w = engine.world;
  engine.step(40);
  w.talk.speaking = [{ lineId: "E4.08", momentId: "E4.m02", speaker: "Vince", what: "line", startTick: 40, endTick: 92, cutTick: null }];
  engine.step(1);
  const way = w.things.vinceBowl!;
  engine.step(way.downTick + 1 - w.tick);
  const bowl = w.things.list.find(t => t.id === VINCE_BOWL.id)!;
  const start: Vec3 = [...bowl.p];
  const up = () => rot(bowl.q, [0, 1, 0])[1];
  const nuts = () => w.things.made.peanut ?? 0;
  expect(way.held && vinceBowlInHand(w, w.tick - 1)).toBe(true);
  return { engine, w, bowl, way, start, up, nuts };
};

it("watching the offer does not take the bowl or make a nut", () => {
  const { engine, w, bowl, way, start, nuts } = offer();
  engine.setSource(desktop());
  engine.step(150);
  expect(bowl).toMatchObject({ p: start, where: "air", owner: null, heldBy: null });
  expect(vinceBowlInHand(w, w.tick - 1)).toBe(true);
  expect(way.givenTick).toBeNull();
  expect(nuts()).toBe(0);
});

for (const side of ["left", "right"] as const) describe(side, () => {
  for (const aim of ["contents", "rim", "contents without leaning"] as const) it(`mouse: ${aim}, hold and release`, () => {
    const { engine, w, bowl, way, start, up, nuts } = offer();
    const mouse = desktop();
    engine.setSource(mouse);
    const send = (event: MouseEvent, ticks = 1) => { mouse.push(w.tick, event); engine.step(ticks); };
    const key = (what: MouseDo, down: boolean, ticks = 1) =>
      send({ type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0], down }, ticks);
    const point = (p: Vec3, ticks: number) => {
      const [x, y] = mouse.screenOf(p)!;
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
      send({ type: "move", x, y }, ticks);
    };
    if (side === "left") {
      key("switch", true);
      key("switch", false, 22);
    }
    if (aim === "contents" || (aim === "rim" && side === "right")) {
      point(start, 5);
      key("lean", true, 60);
    }
    const offset = aim === "rim" ? (NUT.inM + 0.013) / Math.SQRT2 : 0;
    point(add(start, [offset, tablePort.shape(w, bowl.id)!.halfHeight, offset]), 24);
    send({ type: "down" }, 56);
    const hand = w.hands[side];
    if (aim !== "rim") {
      if (aim === "contents") expect(w.things.list.find(t => t.id === hand.holds)?.kind).toBe("peanut");
      else expect(hand.holds).toBeNull();
      expect(nuts()).toBe(aim === "contents" ? 1 : 0);
      expect(bowl).toMatchObject({ p: start, where: "air", owner: null, heldBy: null });
      expect(way.givenTick).toBeNull();
      expect(vinceBowlInHand(w, w.tick - 1)).toBe(true);
    } else {
      expect(hand.holds).toBe(bowl.id);
      expect(bowl).toMatchObject({ heldBy: side, owner: "You" });
      expect(up()).toBeCloseTo(1, 5);
      expect(vinceBowlInHand(w, w.tick - 1)).toBe(false);
      expect(nuts()).toBe(0);
    }
    send({ type: "up" }, 110);
    expect(w.hands[side].holds).toBeNull();
    expect(bowl.heldBy).toBeNull();
    expect(bowl.where).toBe(aim === "rim" ? "table" : "air");
    expect(nuts()).toBe(aim === "contents" ? 1 : 0);
  });

  it("emulated controller: upright rim pickup, lift, deliberate turn past horizontal, release", () => {
    const { engine, w, bowl, up, nuts } = offer();
    const pose = graspPose(side, config, tablePort.shape(w, bowl.id)!);
    const begin = w.tick;
    const idle = stillInputs(begin, config);
    const other = { grip: null, trigger: 0, squeeze: 0 };
    engine.setSource(controllerHands(tick => {
      const t = tick - begin;
      const rise = Math.max(0, 0.17 * (1 - t / 40)) + 0.12 * Math.max(0, Math.min(1, (t - 57) / 12));
      const turn = 0.75 * Math.PI * Math.max(0, Math.min(1, (t - 70) / 28));
      const q = qMul(qAxis([0, 0, 1], turn), pose.q);
      const p = sub(add(pose.p, [0, rise, 0]), rot(q, GRIP_TO_WRIST));
      const active = { grip: { p, q }, trigger: t >= 50 && t < 115 ? 1 : 0, squeeze: 0 };
      return { head: idle.head, left: side === "left" ? active : other, right: side === "right" ? active : other };
    }, idle));
    engine.step(50);
    expect(bowl.heldBy).toBeNull();
    for (let t = 50; t < 115; t++) {
      engine.step(1);
      expect(bowl.heldBy).toBe(side);
      if (t <= 70) expect(up()).toBeCloseTo(1, 5);
      if (t >= 98) expect(up()).toBeCloseTo(-Math.SQRT1_2, 5);
    }
    engine.step(1);
    expect(w.hands[side].holds).toBeNull();
    expect(bowl.heldBy).toBeNull();
    expect(nuts()).toBe(0);
  });
});
