// A SERVED THING HELD BY THE MOUSE FROM THE ACTUAL SEAT (the lead's B8377, B8382, B8385, B8394). Only pointer moves,
// the button and the keys of src/hands/mouse-keys.json are given; the thing is bought by a press and served by Sal.
// MEASURED before the mend (Dec 16, 2026): carried with the pointer on Sal's head the wrist stood 1.320 m from its
// shoulder (the arm as drawn is 0.56 m), no key closed the finger, and the button's up laid the can 1.27 m out.
// Held now:
//   - the wrist never leaves the arm (SLEEVE.upperArmM + SLEEVE.forearmM from the shoulder) and the eyes stay at the seat;
//   - a spray can or the extinguisher: the line out of its nozzle (the shop's workingEnd) lies on the head as drawn of
//     the man the pointer is on, and neither the hand nor the thing is between the eyes and him;
//   - T closes the source's own pinch (the finger the shop reads) and tips nothing; T up lets nothing go;
//   - the button's up with the pointer past the arm throws nothing: the thing is laid within the arm, upright;
//   - clippers and the tonic are carried on the arm the same way, and T squeezes neither.
// By ticks, never by seconds. Numbers are printed as measures.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Quat, Thing, Vec3 } from "../src/core/world";
import { isAimed } from "../src/hands/grips";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { AIM, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { workingEnd } from "../src/shop/things";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
/** The shop's aimed stream (src/shop/stream.ts, the lead's B8380) is on this tree: then what the shop hears by T is held too. */
const STREAM_ON_TREE = existsSync(fileURLToPath(new URL("../src/shop/stream.ts", import.meta.url)));
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI;
const off = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const turnDeg = (a: Quat, b: Quat) => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  const pinch = { left: 0, right: 0 };
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      pinch.left = i.hands.left?.pinch ?? 0;
      pinch.right = i.hands.right?.pinch ?? 0;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const read = { wristMost: 0, headMost: 0, held: true, low: Infinity };
  let side: HandSide | null = null;
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!watch || !side) continue;
      const head = world.hands.head.p;
      const S = shoulderOf(side, config);
      read.wristMost = Math.max(read.wristMost, dist(world.hands[side].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      // the carried thing's body over the felt: its round's lowest point, as the hand holds it on this tick
      const shape = tablePort.shape(world, id!);
      const t = moreOf(world)[side].thing;
      if (shape && t && world.hands[side].holds === id) {
        const up = rot(t.q, [0, 1, 0])[1];
        read.low = Math.min(read.low, t.p[1] - (shape.halfHeight * Math.abs(up) + shape.radius * Math.sqrt(Math.max(0, 1 - up * up))) - tablePort.layout(world).feltY);
      }
    }
  };
  let x = 0;
  let y = -0.2;
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  expect(point(thing().p, 24)).toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(thing().p, 18);
  step(10);
  point(thing().p, 6);
  step(10);
  mouse.push(world.tick, { type: "down" });
  for (let i = 0; i < 120 && side === null; i++) {
    step(1);
    side = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  }
  expect(side).not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const s = side!;
  const headOf = (man: (typeof MEN)[number]): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  /** The thing as the hand holds it on this tick. */
  const inHand = (): Thing => {
    const t = moreOf(world)[s].thing;
    return t ? { ...thing(), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] } : thing();
  };
  /** The events of use the shop has sent out so far in this night ("use...."). */
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  return { world, mouse, side: s, id: id!, thing, inHand, step, point, key, read, pinch, headOf, uses, up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The button let go with the pointer on Sal's head: what became of the thing over the next `ticks`. */
const laid = (n: ReturnType<typeof served>, ticks: number) => {
  expect(n.point(n.headOf("Sal"), 20)).toBe(true);
  n.step(20);
  const from = n.inHand().p;
  n.up();
  let fastest = 0;
  for (let i = 0; i < ticks; i++) {
    const was = n.thing().p;
    n.step(1);
    fastest = Math.max(fastest, dist(n.thing().p, was) * config.clock.tickHz);
  }
  const t = n.thing();
  return { holds: n.world.hands[n.side].holds, asleep: t.asleep === true, upY: rot(t.q, [0, 1, 0])[1], fromShoulder: dist(t.p, shoulderOf(n.side, config)), went: dist(t.p, from), fastest, p: t.p };
};

beforeAll(async () => {
  await readTheList();
});

describe("a served thing held by the mouse from the seat (B8382, B8385)", () => {
  for (const item of ["hairspray", "extinguisher"] as const) {
    it(`the ${item}: on the arm, its nozzle on the man the pointer is on, T squeezes and tips nothing, the button's up throws nothing`, () => {
      const n = served(item);
      const { world, side } = n;
      expect(isAimed({ kind: n.thing().kind })).toBe(true);
      const took = world.hands[side].wrist.q;
      // the extinguisher's first squeeze pulls its pin (src/shop/hears.ts), so Sal is aimed at once more at the end
      const order = item === "extinguisher" ? ([...MEN, "Sal"] as const) : MEN;
      const heard: string[][] = [];
      for (const man of order) {
        expect(n.point(n.headOf(man), 30), `${man}'s head is in the picture`).toBe(true);
        n.step(40);
        n.point(n.headOf(man), 4);
        n.step(20);
        const t = n.inHand();
        const end = workingEnd(t)!;
        const head = n.headOf(man);
        const to = off(head, end.at);
        const offDeg = deg(to, end.toward);
        const alongM = to[0] * end.toward[0] + to[1] * end.toward[1] + to[2] * end.toward[2];
        const eyes = world.hands.head.p;
        const line = off(head, eyes);
        const wristOff = deg(line, off(world.hands[side].wrist.p, eyes));
        const thingOff = deg(line, off(t.p, eyes));
        const fingers = rot(world.hands[side].wrist.q, [0, 0, -1]);
        const turned = turnDeg(took, world.hands[side].wrist.q);
        console.log(`${item} at ${man} (tick ${world.tick}): nozzle ${offDeg.toFixed(2)} deg off the middle of his head as drawn, ${alongM.toFixed(3)} m along; from the eyes the wrist is ${wristOff.toFixed(1)} deg and the thing ${thingOff.toFixed(1)} deg off the line to him; fingers ${deg(fingers, end.toward).toFixed(1)} deg from the nozzle's way; wrist turned ${turned.toFixed(1)} deg from the take's`);
        expect(world.hands[side].holds).toBe(n.id);
        expect(offDeg).toBeLessThan(2);
        expect(alongM).toBeGreaterThan(0.5);
        expect(alongM).toBeLessThan(1.6);
        // not down the barrel: the hand and the thing stand well aside of his line of sight to the man
        expect(wristOff).toBeGreaterThan(20);
        expect(thingOff).toBeGreaterThan(20);
        // T: the finger closes (the source's own pinch), nothing tips, nothing is let go
        const open = n.pinch[side];
        const upBefore = rot(t.q, [0, 1, 0])[1];
        const usesBefore = n.uses().length;
        n.key("tip", true);
        let closedOn = -1;
        let upLeast = 1;
        for (let i = 0; i < 12; i++) {
          n.step(1);
          if (closedOn < 0 && n.pinch[side] === 1) closedOn = i;
          upLeast = Math.min(upLeast, rot(n.inHand().q, [0, 1, 0])[1]);
        }
        n.key("tip", false);
        n.step(3);
        const after = n.pinch[side];
        n.step(17);
        console.log(`  T: pinch ${open.toFixed(2)} -> 1 on tick ${closedOn} -> ${after.toFixed(2)}; the thing's up.y ${upBefore.toFixed(3)} before, least ${upLeast.toFixed(3)} while squeezed`);
        expect(open).toBeLessThan(1);
        expect(closedOn).toBeGreaterThanOrEqual(0);
        expect(closedOn).toBeLessThanOrEqual(2);
        expect(after).toBeLessThan(1);
        expect(upLeast).toBeGreaterThan(upBefore - 0.02);
        expect(world.hands[side].holds).toBe(n.id);
        heard.push(n.uses().slice(usesBefore));
      }
      // WHAT THE SHOP HEARD BY EACH T (the lead's B8409: "buying and aiming at least one spray to each man without a
      // forced event, from the desktop seat"): nothing but the pointer, the button and the keys was given. Held
      // where the shop's stream is on the tree; printed either way.
      console.log(
        `${item}: by T at ${order.join(", ")} the shop heard ${heard.map((h) => h.join(" ") || "nothing").join(" | ")}` +
          `${STREAM_ON_TREE ? "" : " (src/shop/stream.ts is not on this tree: nothing is held of what the shop hears)"}; the carried body's lowest point ${(n.read.low * 1000).toFixed(1)} mm over the felt`,
      );
      if (STREAM_ON_TREE) {
        if (item === "hairspray") expect(heard).toEqual(order.map((man) => [`use.hairspray.spray.${man.toLowerCase()}`]));
        else expect(heard).toEqual([[], ["use.extinguisher.blast.vince"], ["use.extinguisher.blast.donnie"], ["use.extinguisher.blast.sal"]]);
      }
      expect(n.read.low, "the carried body's lowest point over the felt, metres").toBeGreaterThan(0.02);
      const end = laid(n, 120);
      console.log(`${item}: wrist at most ${n.read.wristMost.toFixed(3)} m from the shoulder (arm ${ARM_M} m), eyes at most ${n.read.headMost.toFixed(3)} m from the seat; button up on Sal: laid ${end.fromShoulder.toFixed(3)} m from the shoulder, ${end.went.toFixed(3)} m from the hand, fastest ${end.fastest.toFixed(2)} m/s, up.y ${end.upY.toFixed(3)}`);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.headMost).toBeLessThan(0.001);
      expect(end.holds).toBeNull();
      expect(end.asleep).toBe(true);
      expect(end.upY).toBeGreaterThan(0.99);
      expect(end.went).toBeLessThan(ARM_M);
      expect(end.fromShoulder).toBeLessThan(ARM_M + 0.12);
      expect(AIM.outM).toBeLessThan(ARM_M);
    }, 300_000);
  }

  for (const item of ["clippers", "tonic"] as const) {
    it(`the ${item}: carried with the pointer on each man the wrist stays on the arm, T squeezes nothing, the button's up throws nothing`, () => {
      const n = served(item);
      const { world, side } = n;
      expect(isAimed({ kind: n.thing().kind })).toBe(false);
      for (const man of MEN) {
        expect(n.point(n.headOf(man), 30), `${man}'s head is in the picture`).toBe(true);
        n.step(60);
        const open = n.pinch[side];
        n.key("tip", true);
        n.step(12);
        const held = n.pinch[side];
        n.key("tip", false);
        n.step(30);
        console.log(`${item} at ${man} (tick ${world.tick}): the thing ${dist(n.inHand().p, n.headOf(man)).toFixed(3)} m from the middle of his head; pinch ${open.toFixed(2)} before T, ${held.toFixed(2)} with T held`);
        expect(held).toBe(open);
        expect(world.hands[side].holds).toBe(n.id);
      }
      const end = laid(n, 120);
      console.log(`${item}: wrist at most ${n.read.wristMost.toFixed(3)} m from the shoulder (arm ${ARM_M} m), eyes at most ${n.read.headMost.toFixed(3)} m from the seat; button up on Sal: laid ${end.fromShoulder.toFixed(3)} m from the shoulder, ${end.went.toFixed(3)} m from the hand, fastest ${end.fastest.toFixed(2)} m/s, up.y ${end.upY.toFixed(3)}`);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.headMost).toBeLessThan(0.001);
      expect(end.holds).toBeNull();
      expect(end.asleep).toBe(true);
      expect(end.went).toBeLessThan(ARM_M);
      expect(end.fromShoulder).toBeLessThan(ARM_M + 0.12);
    }, 300_000);
  }
});
