// THE BOOMBOX BY THE MOUSE ALONE (the lead's B8499, B8530: "Bring boombox within reach and sight by the seat without
// teleporting ... Keep all actual reach bars"). The table serves it by the floor, beside his chair
// (src/scenes/table/landing.ts): from the seat it is out of the picture. Nothing here moves it or the eyes: the
// player's own look (a drag on empty space, to its own limits) brings it into the picture, E leans him to it, a
// press takes it, T works it, and the button's up puts it back where it stood. Every bar is by ticks; metres and
// millimetres are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { waitForBoombox } from "./helpers/wait-for-boombox";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MOUSE_LEAN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
/** The most a held thing may go in one tick (the lead's B1455, 2: no wrist step over 55 mm). */
const STEP_MOST_M = 0.055;

const bought = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push("shop.buy:boombox");
      n++;
      return i;
    },
  });
  const box = () => world.things.list.find((t) => t.kind === "boombox");
  const read = { stepMost: 0, stepAt: -1, wristMost: 0, wristAt: -1, headMost: 0 };
  let last: Vec3 | null = null;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const t = box();
      if (!t) continue;
      const side = world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
      const inHand = side ? moreOf(world)[side].thing : null;
      const p: Vec3 = inHand ? [inHand.p[0], inHand.p[1], inHand.p[2]] : [t.p[0], t.p[1], t.p[2]];
      if (last && t.asleep !== undefined) {
        const d = dist(p, last);
        if (side && d > read.stepMost) {
          read.stepMost = d;
          read.stepAt = world.tick;
        }
      }
      last = p;
      const head = world.hands.head.p;
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      for (const hand of ["left", "right"] as const) {
        const S = shoulderOf(hand, config);
        const far = dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
        if (side === hand && far > read.wristMost) {
          read.wristMost = far;
          read.wristAt = world.tick;
        }
      }
    }
  };
  let x = -0.9;
  let y = 0.95;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const top = (): Vec3 => {
    const t = box()!;
    return [t.p[0], t.p[1] + 0.149, t.p[2]];
  };
  const inPicture = (at: Vec3): boolean => {
    const s = mouse.screenOf(at);
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  const sounds = (): string[] => world.sound.events.filter((e) => e.action === "play").map((e) => e.id);
  waitForBoombox(world, step);
  return { world, mouse, step, go, key, top, box, inPicture, uses, sounds, read, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits. */
const lookAtIt = (n: ReturnType<typeof bought>) => {
  n.go(-0.9, 0.95, 5);
  n.down();
  n.step(2);
  n.go(0.9, -0.95, 20);
  n.up();
  n.step(5);
};
/** The pointer on it, E, the press: the hand that took it. */
const take = (n: ReturnType<typeof bought>) => {
  const s = n.mouse.screenOf(n.top())!;
  n.go(s[0], s[1], 20);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  const leaned = n.mouse.screenOf(n.top());
  if (leaned) n.go(leaned[0], leaned[1], 6);
  n.step(20);
  n.down();
  n.step(120);
  const id = n.box()!.id;
  return n.world.hands.right.holds === id ? ("right" as const) : n.world.hands.left.holds === id ? ("left" as const) : null;
};

beforeAll(async () => {
  await readTheList();
});

describe("the boombox by the mouse alone, from the seat (B8499, B8530)", () => {
  it("served by the floor it is out of the picture from the seat; the look's own limits bring it in, and the eyes stay over the seat", () => {
    const n = bought();
    const stood = n.box()!;
    expect(stood.asleep).toBe(true);
    expect(stood.p[1]).toBeLessThan(tablePort.layout(n.world).feltY - 0.3);
    expect(n.inPicture(n.top())).toBe(false);
    lookAtIt(n);
    const s = n.mouse.screenOf(n.top())!;
    console.log(`the boombox stands at (${stood.p.map((v) => v.toFixed(3)).join(", ")}); looked right and down to the look's limits its top is at (${s[0].toFixed(2)}, ${s[1].toFixed(2)}) of the picture`);
    expect(n.inPicture(n.top())).toBe(true);
    expect(dist(n.world.hands.head.p, seatHead)).toBeLessThan(0.001);
  }, 300_000);

  it("E and a press take it with no jump, T plays the tape and T stops it, the button's up puts it back where it stood, the wrist on the arm throughout", () => {
    const n = bought();
    const { world } = n;
    const stood: Vec3 = [n.box()!.p[0], n.box()!.p[1], n.box()!.p[2]];
    lookAtIt(n);
    const side = take(n);
    expect(side, "a hand took it").not.toBeNull();
    n.key("tip", true);
    n.step(20);
    n.key("tip", false);
    n.step(60);
    expect(n.uses()).toContain("use.boombox.play");
    expect(n.sounds()).toContain("tape.buttons");
    expect(world.shop?.boomboxPlaying).toBe(true);
    n.key("tip", true);
    n.step(20);
    n.key("tip", false);
    n.step(60);
    expect(n.uses()).toContain("use.boombox.stop");
    expect(world.shop?.boomboxPlaying).toBe(false);
    n.up();
    n.step(150);
    const t = n.box()!;
    console.log(`taken by the ${side} hand; its largest step ${(n.read.stepMost * 1000).toFixed(1)} mm in a tick (tick ${n.read.stepAt}); wrist at most ${n.read.wristMost.toFixed(3)} m from the leaned shoulder (arm ${ARM_M} m, tick ${n.read.wristAt}); eyes at most ${n.read.headMost.toFixed(3)} m from the seat; put back ${(dist(t.p, stood) * 1000).toFixed(1)} mm from where it stood; heard ${n.uses().join(", ")}`);
    expect(world.hands[side!].holds).toBeNull();
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.headMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 0.001);
    expect(dist(t.p, stood)).toBeLessThan(0.03);
    expect(t.asleep).toBe(true);
    n.key("lean", false);
    n.step(90);
    expect(dist(world.hands.head.p, seatHead), "E up: he sits back").toBeLessThan(0.001);
  }, 300_000);

  it("he sits back with it (E up) and lets it go: the wrist stays on the arm and it goes down by the floor, not onto the felt", () => {
    const n = bought();
    const { world } = n;
    const stood: Vec3 = [n.box()!.p[0], n.box()!.p[1], n.box()!.p[2]];
    lookAtIt(n);
    const side = take(n);
    expect(side).not.toBeNull();
    n.key("lean", false);
    n.step(90);
    expect(world.hands[side!].holds).toBe(n.box()!.id);
    n.up();
    n.step(240);
    const t = n.box()!;
    console.log(`sat back with it and let go: wrist at most ${n.read.wristMost.toFixed(3)} m from the leaned shoulder (tick ${n.read.wristAt}); it lies at (${t.p.map((v) => v.toFixed(3)).join(", ")}), ${(dist(t.p, stood) * 1000).toFixed(0)} mm from where it stood; largest step in the hand ${(n.read.stepMost * 1000).toFixed(1)} mm`);
    expect(world.hands[side!].holds).toBeNull();
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
    expect(t.p[1], "it is not on the felt").toBeLessThan(tablePort.layout(world).feltY - 0.3);
  }, 300_000);
});
