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
//   - clippers, the tonic, the flare and the camera are carried on the arm the same way; T closes the finger on each
//     (the source's pinch 0 on the settled hold, 1 with the key down, 0 again) and the shop hears it: the clippers
//     switch on and off, the tonic opens, the flare is struck, the camera takes a picture. MEASURED before (Dec 16,
//     2026, 4:15 AM MT, the mouse alone): pinch 0 at every tick on the clippers, the tonic and the camera and 1 on the
//     flare, and the shop heard no use of any of them by any key.
// By ticks, never by seconds. Numbers are printed as measures.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Quat, Thing, Vec3 } from "../src/core/world";
import { BROUGHT_KINDS, isAimed } from "../src/hands/grips";
import { dist, qConj, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf, sleeveAim } from "../src/hands/sleeve";
import { AIM, BROUGHT, MOUSE_LEAN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import donnieHead from "../src/scenes/donnie/built/head.json";
import { DONNIE_HEAD_NODE_Z_M, DONNIE_MUSTACHE_BOX_M } from "../src/shop/hears";
import { workingEnd } from "../src/shop/things";
import { readTheList } from "../src/sound/testing/listread";
import { aimAtHead, HAIR_AIM, lookUpHolding } from "./helpers/aim-at-head";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
/** The two wrists are kept this far apart, metres (src/hands/sources/mouse.ts, APART_M). */
const KEEP_OFF_M = 0.2;
/** The longest step of a wrist in a tick, metres (mouse.ts, the hand's step: 2.2 m a second). */
const TOP_STEP_M = 2.2 / config.clock.tickHz;
/** The shop's aimed stream (src/shop/stream.ts, the lead's B8380) is on this tree: then what the shop hears by T is held too. */
const STREAM_ON_TREE = existsSync(fileURLToPath(new URL("../src/shop/stream.ts", import.meta.url)));
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI;
const off = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const turnDeg = (a: Quat, b: Quat) => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string, hand: HandSide = "right") => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  /** A second thing bought on the next tick (the same press the first is bought by). */
  let buyNext: string | null = null;
  const pinch = { left: 0, right: 0 };
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      if (buyNext !== null) i.presses.push(`shop.buy:${buyNext}`);
      buyNext = null;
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
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    go(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  if (hand === "left") {
    // the other hand is taken by its key (Tab), as a player takes it
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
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
  return { world, mouse, side: s, id: id!, thing, inHand, step, point, go, key, read, pinch, headOf, uses, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }), buy: (what: string) => void (buyNext = what) };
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

  /** What the shop is to have heard after T at each of the three men, by the sound's id or the event's name, and how often. */
  const HEARD: Record<string, Record<string, number>> = {
    clippers: { "clip.on": 2, "clip.off": 1 },
    tonic: { "tonic.open": 1 },
    flare: { "use.flare.strike": 1 },
    // (three keys 132 ticks apart; the shop's own rule lets one picture in config.shop.cameraRechargeSeconds: the second key is inside it)
    camera: { "camera.shot": 2 },
  };
  for (const item of ["clippers", "tonic", "flare", "camera"] as const) {
    it(`the ${item}: carried with the pointer on each man the wrist stays on the arm, T closes the finger on it and the shop hears it, the button's up throws nothing`, () => {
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
        console.log(`${item} at ${man} (tick ${world.tick}): the thing ${dist(n.inHand().p, n.headOf(man)).toFixed(3)} m from the middle of his head; pinch ${open.toFixed(2)} before T, ${held.toFixed(2)} with T held, ${n.pinch[side].toFixed(2)} after`);
        expect(open, "the finger is off it before the key").toBe(0);
        expect(held, "the finger is closed with the key down").toBe(1);
        expect(n.pinch[side], "the finger is off it again").toBe(0);
        expect(world.hands[side].holds).toBe(n.id);
      }
      const heard = [...n.uses(), ...world.sound.events.filter((e) => e.action === "play").map((e) => e.id)];
      for (const [name, times] of Object.entries(HEARD[item]!)) {
        const got = heard.filter((h) => h === name).length;
        console.log(`${item}: the shop heard ${name} ${got} times by T at the three men`);
        expect(got, name).toBe(times);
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

describe("the lighter of the table, held by the mouse (B8047)", () => {
  it("taken with E and a press, T flicks it: the finger 0, 1 with the key down, 0 again, the flame up once, and the lid shuts when the button lets it go", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const v1 = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]] });
    const pinch = { left: 0, right: 0 };
    night.setSource({
      name: mouse.name,
      at(tick, w) {
        const i = mouse.at(tick, w);
        pinch.left = i.hands.left?.pinch ?? 0;
        pinch.right = i.hands.right?.pinch ?? 0;
        return i;
      },
    });
    const step = (k: number) => night.engine.step(k);
    const lighter = world.things.list.find((t) => t.kind === "lighter")!;
    const point = () => {
      const at = mouse.screenOf([lighter.p[0], lighter.p[1], lighter.p[2]])!;
      mouse.push(world.tick, { type: "move", x: at[0], y: at[1] });
    };
    const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
    step(120);
    point();
    step(20);
    key("lean", true);
    step(60);
    point();
    step(20);
    mouse.push(world.tick, { type: "down" });
    step(120);
    key("lean", false);
    step(60);
    const side: HandSide | null = world.hands.right.holds === lighter.id ? "right" : world.hands.left.holds === lighter.id ? "left" : null;
    expect(side).not.toBeNull();
    const flames = () => world.sound.events.filter((e) => e.id === "lighter.flame" && e.action === "play").length;
    const open = pinch[side!];
    expect(world.shop?.lighterLit).not.toBe(true);
    key("tip", true);
    step(20);
    const held = pinch[side!];
    const lit = world.shop?.lighterLit;
    key("tip", false);
    step(30);
    console.log(`the lighter in the ${side} hand (tick ${world.tick}): pinch ${open.toFixed(2)} before T, ${held.toFixed(2)} with T held, ${pinch[side!].toFixed(2)} after; lit ${lit}; lighter.flame played ${flames()} times`);
    expect(open).toBe(0);
    expect(held).toBe(1);
    expect(pinch[side!]).toBe(0);
    expect(lit).toBe(true);
    expect(flames()).toBe(1);
    expect(world.hands[side!].holds).toBe(lighter.id);
    mouse.push(world.tick, { type: "up" });
    step(120);
    expect(world.hands[side!].holds).toBeNull();
    expect(world.shop?.lighterLit).not.toBe(true);
  }, 120_000);
});

describe("a tool is brought to a man's head by E, the pointer and T, the mouse alone (B8499)", () => {
  /** How far out of his head as drawn a place is: 1 on the skin, over 1 outside. */
  const outOf = (n: ReturnType<typeof served>, man: (typeof MEN)[number], at: Readonly<Vec3>): number => {
    const egg = tablePort.headEggOf!(n.world, man)!;
    const d = rot(qConj(egg.q), off(at, egg.p));
    return Math.hypot(d[0] / egg.half[0], d[1] / egg.half[1], d[2] / egg.half[2]);
  };
  /** E goes down with the pointer on the man, the pointer stays on his head as it is drawn, T twice; then E up. */
  const bring = (n: ReturnType<typeof served>, man: (typeof MEN)[number], target?: Readonly<Vec3>) => {
    const { world, side } = n;
    const point = () => target ? aimAtHead(world, man, target) : n.headOf(man);
    if (target) lookUpHolding(n, man);
    expect(n.point(point(), 20), `${man}'s head is in the picture`).toBe(true);
    n.step(10);
    const before = dist(n.inHand().p, n.headOf(man));
    const usesBefore = n.uses().length;
    const soundsBefore = world.sound.events.length;
    n.key("lean", true);
    let skin = Infinity;
    let nearestMustache = Infinity;
    let leastSideGapInReach = Infinity;
    let nearestEdge = Infinity;
    let running = false;
    let cursor = soundsBefore;
    const track = (ticks: number) => {
      const stride = target ? 1 : 5;
      for (let i = 0; i < ticks; i += stride) {
        expect(n.point(point(), stride), `${man} on screen at tick ${world.tick}`).toBe(true);
        skin = Math.min(skin, outOf(n, man, n.inHand().p));
        if (man === "Donnie" && target) {
          for (; cursor < world.sound.events.length; cursor++) {
            const row = world.sound.events[cursor]!;
            if (row.id === "clip.buzz") running = row.action === "play";
          }
          if (running) {
            const { q, p } = world.men.Donnie.headDrawn!;
            const own = rot(qConj(q), off(n.inHand().p, p));
            const node = own.map((x, j) => x + donnieHead.middleOwn[j]! - (j === 2 ? DONNIE_HEAD_NODE_Z_M : 0));
            const { min, max } = DONNIE_MUSTACHE_BOX_M;
            const gap = node.map((x, j) => Math.max(0, min[j]! - x, x - max[j]!));
            // Reach and lateral clearance must be measured on the same tick.
            // While the tool approaches, either alone can put it on the lip.
            const reach = Math.hypot(...gap);
            nearestMustache = Math.min(nearestMustache, reach);
            if (reach <= 0.06) leastSideGapInReach = Math.min(leastSideGapInReach, gap[0]!);
            const halfTeeth = 0.17 * 18 / 103;
            nearestEdge = Math.min(nearestEdge, Math.hypot(gap[0]! / halfTeeth, gap[1]! / 0.06, gap[2]! / 0.06));
          }
        }
      }
    };
    track(120);
    const leaned = dist(world.hands.head.p, seatHead);
    const near = dist(n.inHand().p, n.headOf(man));
    const way = off(world.hands.head.p, seatHead);
    for (let k = 0; k < 2; k++) {
      n.key("tip", true);
      track(20);
      n.key("tip", false);
      track(40);
    }
    const holds = world.hands[side].holds === n.id;
    n.key("lean", false);
    n.step(90);
    const heard = [...n.uses().slice(usesBefore), ...world.sound.events.slice(soundsBefore).filter((e) => e.action === "play").map((e) => e.id)];
    console.log(`${n.thing().kind} in the ${side} hand at ${man} (tick ${world.tick}): the thing ${before.toFixed(3)} m from the middle of his head before E, ${near.toFixed(3)} m leaned ${leaned.toFixed(3)} m; least ${skin.toFixed(2)} of his head's half sizes (1 is the skin); heard ${heard.join(", ") || "nothing"}`);
    return { before, near, leaned, way, skin, heard, holds, nearestMustache, leastSideGapInReach, nearestEdge, back: dist(world.hands.head.p, seatHead) };
  };
  const bounds = (n: ReturnType<typeof served>) => {
    console.log(`  wrist at most ${n.read.wristMost.toFixed(3)} m from the leaned shoulder (arm ${ARM_M} m), eyes at most ${n.read.headMost.toFixed(3)} m from the seat (most ${MOUSE_LEAN.mostM} m)`);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.headMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 0.001);
  };

  it("the two tools of the shop that are worked at a head are the ones brought", () => {
    expect([...BROUGHT_KINDS].sort()).toEqual(["clippers", "tonic"]);
    expect(BROUGHT.skinM).toBeGreaterThan(0);
  });

  it("the clippers in the left hand (Tab) at Vince: the lean follows the pointer to his head, T cuts his hair, the thing never in his head, he sits back with them", () => {
    const n = served("clippers", "left");
    expect(n.side).toBe("left");
    const got = bring(n, "Vince", HAIR_AIM.Vince);
    expect(got.near).toBeLessThan(got.before - 0.3);
    expect(got.way[0], "he leans toward Vince").toBeLessThan(-0.1);
    expect(got.skin, "the thing's middle stays out of his head").toBeGreaterThan(1);
    expect(got.heard).toContain("clip.on");
    expect(got.heard).toContain("clip.cut");
    expect(got.heard).toContain("use.clippers.hair.vince");
    expect(n.world.shop.hair.vinceHairCut).toBe(true);
    expect(got.holds).toBe(true);
    expect(got.back, "E up: he sits back").toBeLessThan(0.001);
    expect(n.world.hands[n.side].holds).toBe(n.id);
    bounds(n);
  }, 300_000);

  it("the clippers in the right hand at Donnie, then the pointer goes to Sal with E held: T cuts at Donnie, the lean goes over with the pointer", () => {
    const n = served("clippers");
    expect(n.side).toBe("right");
    const got = bring(n, "Donnie", HAIR_AIM.Donnie);
    expect(got.way[0], "he leans toward Donnie").toBeGreaterThan(0.1);
    expect(got.skin).toBeGreaterThan(1);
    expect(got.heard).toContain("use.clippers.mullet.donnie");
    expect(got.heard).toContain("clip.cut");
    expect(n.world.shop.hair.donnieMulletCut).toBe(true);
    expect(n.world.shop.hair.donnieMustacheWhole).toBe(true);
    // E held, the pointer from one man to the other: the lean follows it
    const { world } = n;
    n.point(n.headOf("Donnie"), 20);
    n.key("lean", true);
    for (let i = 0; i < 12; i++) n.point(n.headOf("Donnie"), 5);
    const toDonnie = world.hands.head.p[0] - seatHead[0];
    // (leaned to Donnie's side Vince is out of the picture; Sal is in it)
    let seen = true;
    for (let i = 0; i < 36; i++) seen = n.point(n.headOf("Sal"), 5) && seen;
    const toSal = world.hands.head.p[0] - seatHead[0];
    n.key("lean", false);
    n.step(90);
    console.log(`  E held: eyes ${toDonnie.toFixed(3)} m aside with the pointer on Donnie, ${toSal.toFixed(3)} m with it on Sal (his head in the picture: ${seen})`);
    expect(seen).toBe(true);
    expect(toDonnie).toBeGreaterThan(0.1);
    expect(Math.abs(toSal)).toBeLessThan(0.1);
    expect(world.hands[n.side].holds).toBe(n.id);
    bounds(n);
  }, 300_000);

  it.each([
    // Follow the near cheek as he turns. Aiming through the middle of the
    // head brings the blade across his mustache when he faces the player.
    ["right", "Donnie", [0.6, 0.12, 0.7]],
    ["right", "Donnie", [0.82, 0.12, 0.53]],
    ["right", "Donnie", [0.68, 0.28, 0.66]],
    ["left", "Vince", [0, 0, 0]],
    ["left", "Vince", [0.6, -0.3, 0.7]],
    ["left", "Vince", [-0.6, -0.3, 0.7]],
  ] as const)("clippers in the %s hand on %s's face at %j: the motor runs, but bare skin cuts nothing", (side, man, target) => {
    const n = served("clippers", side);
    const got = bring(n, man, target);
    if (man === "Donnie" && target[0] === 0.6) {
      // Keep the failing route: inside BOTH the 60 mm sphere and half the
      // casing width on the same tick, but outside the rounded cutting edge.
      expect(got.nearestMustache).toBeLessThan(0.06);
      expect(got.leastSideGapInReach).toBeLessThan(0.032);
      expect(got.nearestEdge).toBeGreaterThan(1);
    }
    expect(got.heard.filter(h => h.startsWith("use.clippers."))).toEqual([`use.clippers.skin.${man.toLowerCase()}`]);
    expect(got.heard).toContain("clip.buzz");
    expect(got.heard).not.toContain("clip.cut");
    expect(n.world.shop.hair.donnieMustacheWhole).toBe(true);
    expect(n.world.shop.hair.donnieMulletCut).toBe(false);
    expect(n.world.shop.hair.vinceHairCut).toBe(false);
    expect(got.holds).toBe(true);
    expect(got.skin).toBeGreaterThan(1);
    bounds(n);
  }, 120_000);

  it("clippers in the right hand at Donnie's mustache: the mustache, not the mullet", () => {
    const n = served("clippers", "right");
    const got = bring(n, "Donnie", [0, -0.058 / 0.198, 0.123 / 0.142]);
    expect(got.nearestMustache).toBeLessThan(0.032);
    expect(got.leastSideGapInReach).toBe(0);
    expect(got.nearestEdge).toBeLessThan(1);
    expect(got.heard).toContain("use.clippers.mustache.donnie");
    expect(got.heard).toContain("clip.cut");
    expect(n.world.shop.hair.donnieMustacheWhole).toBe(false);
    expect(n.world.shop.hair.donnieMulletCut).toBe(false);
    expect(got.skin).toBeGreaterThan(1);
    bounds(n);
  }, 120_000);

  it("the tonic in the left hand (Tab) at Vince: T opens it and it is shaken on him", () => {
    const n = served("tonic", "left");
    const got = bring(n, "Vince");
    expect(got.near).toBeLessThan(0.4);
    expect(got.skin).toBeGreaterThan(1);
    expect(got.heard).toContain("tonic.open");
    expect(got.heard).toContain("tonic.splash");
    expect(got.heard.some((h) => h.startsWith("use.tonic.") && h.endsWith(".vince")), got.heard.join(",")).toBe(true);
    expect(got.holds).toBe(true);
    bounds(n);
  }, 300_000);

  /**
   * SAL, ACROSS THE TABLE (the lead's B8508: "Preserve the limits ... check ... the parts of the stroke that put him
   * in legal reach ... Do not force a touch, enlarge the hit region, or alter the player's view"). In his chair the
   * middle of his head is 1.631 m from either shoulder over the seat and the arm and the lean together do not come
   * to it (MEASURED below, printed). He comes over the felt himself when he serves a thing bought and when he takes
   * the money for it (src/hands/head-ball.ts, HEAD_GATE_LEAN): then the tool held out to him is at his head.
   */
  for (const [item, heardOf] of [["tonic", "use.tonic."], ["clippers", "use.clippers."]] as const) {
    it(`Sal: in his chair he is not reached with the ${item}; as he leans over the felt to serve and to take the money for a second thing, T works it on him`, () => {
      const n = served(item);
      const { world, side } = n;
      const sat = bring(n, "Sal");
      expect(sat.near).toBeLessThan(sat.before);
      expect(sat.skin).toBeGreaterThan(1);
      expect(sat.heard.some((h) => h.startsWith(heardOf) && h.endsWith(".sal")), "in his chair he is not reached").toBe(false);
      // a second thing is bought: he serves it and takes the money, leaning over the felt
      expect(n.point(n.headOf("Sal"), 20)).toBe(true);
      n.key("lean", true);
      for (let i = 0; i < 24; i++) n.point(n.headOf("Sal"), 5);
      const usesBefore = n.uses().length;
      n.buy("flare");
      let least = Infinity;
      let leastAt = -1;
      let skin = Infinity;
      let doing = "";
      for (let k = 0; k < 150; k++) {
        if (k % 12 === 0) n.key("tip", true);
        if (k % 12 === 4) n.key("tip", false);
        n.point(n.headOf("Sal"), 5);
        const d = dist(n.inHand().p, n.headOf("Sal"));
        skin = Math.min(skin, outOf(n, "Sal", n.inHand().p));
        if (d < least) {
          least = d;
          leastAt = world.tick;
          doing = String((world.men.Sal as { action?: unknown }).action);
        }
      }
      n.key("tip", false);
      n.key("lean", false);
      n.step(90);
      const heard = n.uses().slice(usesBefore);
      console.log(`${item} at Sal: in his chair ${sat.near.toFixed(3)} m from the middle of his head; as he leans over the felt ${least.toFixed(3)} m at tick ${leastAt} ("${doing}"), least ${skin.toFixed(2)} of his head's half sizes; heard ${heard.join(", ")}`);
      expect(least).toBeLessThan(0.3);
      expect(skin, "the thing's middle stays out of his head").toBeGreaterThan(1);
      expect(heard.some((h) => h.startsWith(heardOf) && h.endsWith(".sal")), heard.join(",")).toBe(true);
      expect(world.hands[side].holds).toBe(n.id);
      expect(dist(world.hands.head.p, seatHead), "E up: he sits back").toBeLessThan(0.001);
      bounds(n);
    }, 300_000);
  }

  /**
   * EITHER HAND, READ ON EVERY TICK, AS HIS HEAD COMES ON (the lead's B9179). MEASURED before the mend (Dec 16, 2026,
   * night.later, seed 1987): the clippers in the right hand held out to Sal as he leans over the felt to take the
   * money, the thing's middle stood 0.995 of his head's half sizes from its middle on tick 1515 (the row above, read
   * once in 5 ticks). His head as drawn is written once in 4 ticks and comes on 17 to 25 mm a write; the hand went
   * back by a share of the way a tick. Held now, in either hand and on every tick: the thing's middle is never in his
   * head, the wrist is on the arm and steps no farther than the top step, and T still works the thing on him.
   */
  for (const hand of ["right", "left"] as const) {
    for (const [item, heardOf] of [["tonic", "use.tonic."], ["clippers", "use.clippers."]] as const) {
      it(`Sal comes over the felt to the ${item} held out in the ${hand} hand${hand === "left" ? " (Tab)" : ""}: on every tick its middle is out of his head, the wrist on the arm and no step over the top step; T works it on him`, () => {
        const n = served(item, hand);
        const { world, side } = n;
        expect(side).toBe(hand);
        expect(n.point(n.headOf("Sal"), 20)).toBe(true);
        n.key("lean", true);
        for (let i = 0; i < 24; i++) n.point(n.headOf("Sal"), 5);
        const usesBefore = n.uses().length;
        n.buy("flare");
        let skin = Infinity;
        let skinAt = -1;
        let least = Infinity;
        let strideMost = 0;
        let stepMost = 0;
        let seen = true;
        let headWas = tablePort.headEggOf!(world, "Sal")!.p;
        for (let k = 0; k < 750; k++) {
          if (k % 60 === 0) n.key("tip", true);
          if (k % 60 === 20) n.key("tip", false);
          const was: Vec3 = [world.hands[side].wrist.p[0], world.hands[side].wrist.p[1], world.hands[side].wrist.p[2]];
          seen = n.point(n.headOf("Sal"), 1) && seen;
          stepMost = Math.max(stepMost, dist(world.hands[side].wrist.p, was));
          const head = tablePort.headEggOf!(world, "Sal")!.p;
          strideMost = Math.max(strideMost, dist(head, headWas));
          headWas = head;
          const out = outOf(n, "Sal", n.inHand().p);
          if (out < skin) {
            skin = out;
            skinAt = world.tick;
          }
          least = Math.min(least, dist(n.inHand().p, n.headOf("Sal")));
        }
        n.key("tip", false);
        n.key("lean", false);
        n.step(90);
        const heard = n.uses().slice(usesBefore);
        console.log(
          `${item} in the ${side} hand at Sal as he comes over the felt, read on each of 750 ticks: least ${skin.toFixed(3)} of his head's half sizes (tick ${skinAt}), nearest ${least.toFixed(3)} m from its middle; ` +
            `his head as the table reads it moved at most ${(strideMost * 1000).toFixed(1)} mm in a tick; the wrist's longest step ${(stepMost * 1000).toFixed(2)} mm (top ${(TOP_STEP_M * 1000).toFixed(2)}); heard ${heard.join(", ") || "nothing"}`,
        );
        expect(seen, "his head stays in the picture").toBe(true);
        expect(strideMost, "his head did come on by strides").toBeGreaterThan(0.015);
        expect(skin, "the thing's middle stays out of his head on every tick").toBeGreaterThan(1);
        expect(least).toBeLessThan(0.3);
        expect(stepMost, "no step of the wrist over the top step").toBeLessThanOrEqual(TOP_STEP_M + 1e-6);
        expect(heard.some((h) => h.startsWith(heardOf) && h.endsWith(".sal")), heard.join(",")).toBe(true);
        expect(world.hands[side].holds).toBe(n.id);
        expect(dist(world.hands.head.p, seatHead), "E up: he sits back").toBeLessThan(0.001);
        bounds(n);
      }, 300_000);
    }
  }
});

/**
 * THE NOZZLE'S LINE IS READ IN THE ROOM, IN EITHER HAND, ALSO WHERE THE OTHER WRIST STANDS IN THE WAY (the lead's
 * B9179). MEASURED before the mend (Dec 16, 2026, night.later, seed 1987): the hairspray in the right hand, the
 * pointer on Donnie's head as drawn, the wrist asked across his chest came inside the keep-off of the left wrist and
 * was put 0.2000 m from it, and the line out of the nozzle passed 4.03 degrees off the middle of his head (the row
 * above); in the left hand at Vince, the mirror of it, 5.33 degrees. The turn had been made for the place asked.
 * Held now for each hand: at every man the line out of the nozzle (the shop's workingEnd of the thing as the hand
 * holds it, in the room's own frame, not as his eyes see it) lies on the middle of his head as drawn; the row in
 * which the other wrist stands in the way is among them; the wrists stay apart and the wrist on the arm, no step
 * of the wrist is over the top step, and T is heard by the shop at that man. The whole bend at the wrist (the solved
 * sleeve's line off the hand's own, src/hands/sleeve.ts) is printed for every row and held for the spray can.
 */
describe("an aimed thing in either hand, where the other wrist stands in its way (B9179)", () => {
  const bendDeg = (side: HandSide, wrist: { p: Readonly<Vec3>; q: Readonly<Quat> }): number =>
    (Math.acos(Math.max(-1, Math.min(1, rot(sleeveAim(side, { p: [wrist.p[0], wrist.p[1], wrist.p[2]], q: [wrist.q[0], wrist.q[1], wrist.q[2], wrist.q[3]] }).q, [0, 0, 1])[2]))) * 180) / Math.PI;
  /** The man at whom the other wrist stands in the way of the hand's place, by hand (MEASURED: the wrists 0.2000 m apart there). */
  const IN_THE_WAY = { right: "Donnie", left: "Vince" } as const;
  for (const [item, hand] of [["hairspray", "right"], ["hairspray", "left"], ["extinguisher", "left"]] as const) {
    it(`the ${item} in the ${hand} hand${hand === "left" ? " (Tab)" : ""}: its nozzle's line on each man's head as drawn, read in the room; the wrists apart, the wrist on the arm, T heard at each man`, () => {
      const n = served(item, hand);
      const { world, side } = n;
      expect(side).toBe(hand);
      expect(isAimed({ kind: n.thing().kind })).toBe(true);
      const other: HandSide = side === "left" ? "right" : "left";
      const seen = { stepMost: 0, turnMost: 0, apartLeast: Infinity };
      /** One thing done (a tick with the pointer moved, or a tick with it still), the wrists read before and after. */
      const watched = <T>(go: () => T): T => {
        const w = world.hands[side].wrist;
        const wasP: Vec3 = [w.p[0], w.p[1], w.p[2]];
        const wasQ: Quat = [w.q[0], w.q[1], w.q[2], w.q[3]];
        const got = go();
        const now = world.hands[side].wrist;
        seen.stepMost = Math.max(seen.stepMost, dist(now.p, wasP));
        seen.turnMost = Math.max(seen.turnMost, turnDeg(wasQ, now.q));
        seen.apartLeast = Math.min(seen.apartLeast, dist(now.p, world.hands[other].wrist.p));
        return got;
      };
      const order = item === "extinguisher" ? ([...MEN, "Sal"] as const) : MEN;
      const heard: string[][] = [];
      const inTheWay: string[] = [];
      let bendMost = 0;
      let from = n.headOf(order[0]);
      expect(n.point(from, 30)).toBe(true);
      for (const man of order) {
        // the pointer goes over to him in 30 ticks (straight through the room from where it was), stands 40, is put on
        // his head as drawn again in 4 and stands 20: the pointer of the rows above, every tick read
        const to = n.headOf(man);
        for (let i = 1; i <= 30; i++) expect(watched(() => n.point([from[0] + ((to[0] - from[0]) * i) / 30, from[1] + ((to[1] - from[1]) * i) / 30, from[2] + ((to[2] - from[2]) * i) / 30], 1)), `the way to ${man} is in the picture`).toBe(true);
        for (let i = 0; i < 40; i++) watched(() => n.step(1));
        for (let i = 0; i < 4; i++) watched(() => n.point(n.headOf(man), 1));
        for (let i = 0; i < 20; i++) watched(() => n.step(1));
        from = n.headOf(man);
        const t = n.inHand();
        const end = workingEnd(t)!;
        const head = n.headOf(man);
        const line = off(head, end.at);
        const offDeg = deg(line, end.toward);
        const alongM = line[0] * end.toward[0] + line[1] * end.toward[1] + line[2] * end.toward[2];
        const eyes = world.hands.head.p;
        const sight = off(head, eyes);
        const wristOff = deg(sight, off(world.hands[side].wrist.p, eyes));
        const thingOff = deg(sight, off(t.p, eyes));
        const apart = dist(world.hands[side].wrist.p, world.hands[other].wrist.p);
        const bend = bendDeg(side, world.hands[side].wrist);
        const kept = apart < KEEP_OFF_M + 5e-4;
        if (kept) inTheWay.push(man);
        bendMost = Math.max(bendMost, bend);
        console.log(
          `${item} in the ${side} hand at ${man} (tick ${world.tick}): nozzle ${offDeg.toFixed(2)} deg off the middle of his head as drawn, ${alongM.toFixed(3)} m along; the wrists ${apart.toFixed(4)} m apart` +
            `${kept ? " (the other wrist in the way)" : ""}; from the eyes the wrist is ${wristOff.toFixed(1)} deg and the thing ${thingOff.toFixed(1)} deg off the line to him; the wrist's whole bend ${bend.toFixed(1)} deg`,
        );
        expect(world.hands[side].holds).toBe(n.id);
        expect(offDeg, `the nozzle's line at ${man}`).toBeLessThan(2);
        expect(alongM).toBeGreaterThan(0.5);
        expect(alongM).toBeLessThan(1.6);
        expect(wristOff).toBeGreaterThan(20);
        expect(thingOff).toBeGreaterThan(20);
        expect(apart).toBeGreaterThanOrEqual(KEEP_OFF_M - 1e-4);
        // T: the shop hears it at the man the line is on
        const usesBefore = n.uses().length;
        n.key("tip", true);
        for (let i = 0; i < 12; i++) watched(() => n.step(1));
        n.key("tip", false);
        for (let i = 0; i < 20; i++) watched(() => n.step(1));
        expect(world.hands[side].holds).toBe(n.id);
        heard.push(n.uses().slice(usesBefore));
      }
      console.log(
        `${item} in the ${side} hand: by T at ${order.join(", ")} the shop heard ${heard.map((h) => h.join(" ") || "nothing").join(" | ")}; the other wrist in the way at ${inTheWay.join(", ") || "no man"}; ` +
          `over all ticks the wrists at least ${seen.apartLeast.toFixed(4)} m apart, the wrist's longest step ${(seen.stepMost * 1000).toFixed(2)} mm (top ${(TOP_STEP_M * 1000).toFixed(2)}) and largest turn ${seen.turnMost.toFixed(2)} deg in a tick, ` +
          `at most ${n.read.wristMost.toFixed(3)} m from the shoulder (arm ${ARM_M} m); the whole bend at most ${bendMost.toFixed(1)} deg (SLEEVE.wristBendMostDeg ${SLEEVE.wristBendMostDeg})`,
      );
      if (STREAM_ON_TREE) {
        if (item === "hairspray") expect(heard).toEqual(order.map((man) => [`use.hairspray.spray.${man.toLowerCase()}`]));
        else expect(heard).toEqual([[], ["use.extinguisher.blast.vince"], ["use.extinguisher.blast.donnie"], ["use.extinguisher.blast.sal"]]);
      }
      // the row the mend is for is among the rows read: the spray can's place across his chest is inside the other wrist's keep-off
      if (item === "hairspray") expect(inTheWay).toContain(IN_THE_WAY[hand]);
      expect(seen.apartLeast, "the wrists apart on every tick").toBeGreaterThanOrEqual(KEEP_OFF_M - 1e-4);
      expect(seen.stepMost, "no step of the wrist over the top step").toBeLessThanOrEqual(TOP_STEP_M + 1e-6);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.headMost).toBeLessThan(0.001);
      if (item === "hairspray") expect(bendMost, "the spray can: the whole bend at the wrist, degrees").toBeLessThanOrEqual(SLEEVE.wristBendMostDeg);
    }, 300_000);
  }
});
