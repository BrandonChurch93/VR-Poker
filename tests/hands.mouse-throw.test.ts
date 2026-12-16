// A THING THROWN AT A MAN BY THE MOUSE ALONE (the lead's B8530: "finish firecracker throw"; B8047: the unassisted
// mouse does the gags the script does). The shop hears a thrown thing when it hits a man (src/shop/hears.ts,
// actOfThrownThing). MEASURED before this, mouse and keys only: a cracker let go with the fastest flick went 0.9 m
// flat and stopped on the felt 0.45 m short of Sal; the ball and a dart were laid; the cracker in the hand, the
// pointer on Sal, was carried with the wrist 1.42 m from its shoulder. Now (src/hands/sources/mouse.ts, THROW):
// the button let go with the pointer on a man, the hand draws back and throws it at him by a stroke inside the
// arm, never over the stroke's top speed. Nothing is put at him: it flies by the table's own rule. Every bar is
// by ticks; metres, millimetres and metres a second are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { STROKE, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
type Man = "Sal" | "Vince" | "Donnie";
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string) => {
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
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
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
  expect(id, `the ${item} is served`).not.toBeNull();
  /** The wrist from its leaned shoulder at its most, the largest step of a wrist in a tick: both hands, every tick from here. */
  const read = { wristMost: 0, stepMost: 0 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        read.wristMost = Math.max(read.wristMost, dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
        const was = last[side];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        last[side] = [p[0], p[1], p[2]];
      }
    }
  };
  let x = 0;
  let y = -0.2;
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
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  // the pointer on what Sal served, E, a press takes it, E up: he sits back with it
  step(120);
  point(at(id!)!.p, 24);
  step(10);
  key("lean", true);
  step(60);
  point(at(id!)!.p, 18);
  step(10);
  point(at(id!)!.p, 6);
  step(10);
  down();
  for (let i = 0; i < 120 && holder(id!) === null; i++) step(1);
  expect(holder(id!), "a hand took it").not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const headOf = (man: Man): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  const all = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event);
  const uses = (): string[] => all().filter((e) => e.startsWith("use."));
  /** T pulls one cracker off the held string, the button's up lays the string, a press takes the cracker: its id. */
  const cracker = (): string => {
    point([0.1, 0.78, 0.35], 20);
    step(30);
    key("tip", true);
    step(20);
    key("tip", false);
    step(60);
    up();
    step(120);
    const made = world.things.list.find((t) => t.kind === "firecracker");
    expect(made, "T pulled a cracker off the string").toBeDefined();
    point(made!.p, 24);
    step(10);
    down();
    for (let i = 0; i < 120 && holder(made!.id) === null; i++) step(1);
    expect(holder(made!.id), "a hand took the cracker").not.toBeNull();
    step(60);
    return made!.id;
  };
  /** The button's up, and what the thing did over the next `ticks`: the tick it left the hand (from the up), its speed then, its least way from the man's head. */
  const letGo = (thing: string, man: Man | null, ticks = 300) => {
    const hand = holder(thing)!;
    up();
    const out = { left: -1, speed: 0, least: Infinity, hand };
    for (let i = 1; i <= ticks; i++) {
      step(1);
      const t = at(thing);
      if (out.left < 0 && world.hands[hand].holds !== thing) {
        out.left = i;
        out.speed = t ? Math.hypot(t.v[0], t.v[1], t.v[2]) : 0;
      }
      if (t && man) out.least = Math.min(out.least, dist(t.p, headOf(man)));
    }
    return out;
  };
  return { world, id: id!, step, point, key, up, down, holder, at, headOf, uses, all, cracker, letGo, read };
};

beforeAll(async () => {
  await readTheList();
});

describe("a thing is thrown at the man the pointer is on, the mouse alone, the hand on its arm (B8530)", () => {
  it("the things that are thrown are the cracker, the dart, the ball, the die, a peanut and a loose quarter", () => {
    expect([...THROWN_KINDS].sort()).toEqual(["ball", "dart", "die", "firecracker", "glass", "peanut", "quarter"]);
  });

  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`a cracker pulled off the string by T, the pointer on ${man}, the button's up: thrown, it hits him and the shop hears it`, () => {
      const n = served("firecrackers");
      const id = n.cracker();
      expect(n.point(n.headOf(man), 24), `${man} is in the picture`).toBe(true);
      n.step(20);
      const got = n.letGo(id, man);
      console.log(`cracker at ${man}: left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m from its leaned shoulder (arm ${ARM_M}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; least ${got.least.toFixed(3)} m from his head; heard ${n.uses().join(", ")}`);
      expect(got.left).toBeGreaterThan(STROKE.ticks);
      expect(got.left).toBeLessThanOrEqual(60);
      expect(n.uses()).toContain(`use.firecrackers.single.${man.toLowerCase()}`);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    }, 300_000);
  }

  for (const [item, man, heard] of [
    ["ball", "Sal", /^use\.ball\.[a-z_]+\.sal$/],
    ["ball", "Donnie", /^use\.ball\.[a-z_]+\.donnie$/],
    ["darts", "Vince", /^use\.darts\.hit\.vince$/],
    ["darts", "Sal", /^use\.darts\.hit\.sal$/],
  ] as const) {
    it(`the ${item}, the pointer on ${man}, the button's up: thrown at him, and the shop hears it`, () => {
      const n = served(item);
      expect(n.point(n.headOf(man), 24)).toBe(true);
      n.step(20);
      const got = n.letGo(n.id, man);
      console.log(`${item} at ${man}: left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; least ${got.least.toFixed(3)} m from his head; heard ${n.uses().join(", ")}`);
      expect(n.uses().some((e) => heard.test(e)), `heard ${n.uses().join(", ")}`).toBe(true);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    }, 300_000);
  }

  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`a die, the pointer on ${man}, the button's up: thrown at him, and the shop hears the throw`, () => {
      const n = served("dice");
      expect(n.point(n.headOf(man), 24)).toBe(true);
      n.step(20);
      const got = n.letGo(n.id, man);
      const heard = n.all();
      console.log(`a die at ${man}: left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; least ${got.least.toFixed(3)} m from his head; heard ${heard.join(", ")}`);
      expect(heard, `heard ${heard.join(", ")}`).toContain(`hands.throw.${man.toLowerCase()}`);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    }, 300_000);
  }

  for (const man of ["Vince", "Donnie"] as const) {
    it(`the lighter lit by T, E and the pointer on ${man}: the flame is brought to his head inside the arm, and the shop hears it`, () => {
      const n = served("lighter");
      n.point([0.15, 0.85, 0.4], 20);
      n.step(20);
      n.key("tip", true);
      n.step(20);
      n.key("tip", false);
      n.step(40);
      const pointed = n.point(n.headOf(man), 20);
      n.step(10);
      const seated = dist(n.at(n.id)!.p, n.headOf(man));
      n.key("lean", true);
      for (let i = 0; i < 180; i += 5) n.point(n.headOf(man), 5) || n.step(5);
      const leaned = dist(n.at(n.id)!.p, n.headOf(man));
      const heard = n.uses();
      console.log(`the lit lighter at ${man}: pointer on him ${pointed}; ${seated.toFixed(3)} m from the middle of his head seated, ${leaned.toFixed(3)} m leaned; in the ${n.holder(n.id)} hand; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; heard ${heard.join(", ")}`);
      expect(n.holder(n.id), "still held").not.toBeNull();
      expect(heard, `heard ${heard.join(", ")}`).toContain(`use.lighter.flame.${man.toLowerCase()}`);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
    }, 300_000);
  }

  for (const item of ["firecrackers", "ball"] as const) {
    it(`the ${item === "firecrackers" ? "cracker" : "ball"}, the pointer on the felt and on no man, the button's up: laid, not thrown, and the shop hears no use of it on a man`, () => {
      const n = served(item);
      const id = item === "firecrackers" ? n.cracker() : n.id;
      // a place on the felt the right hand lays at on its arm
      expect(n.point([0.1, tablePort.layout(n.world).feltY, 0.36], 24)).toBe(true);
      n.step(30);
      const got = n.letGo(id, null, 240);
      const t = n.at(id)!;
      console.log(`${item} over the felt: left the hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; it lies at (${t.p.map((v) => v.toFixed(3)).join(", ")}); heard ${n.uses().join(", ")}`);
      expect(got.left).toBeGreaterThan(0);
      expect(got.speed).toBeLessThan(0.35);
      expect(Math.hypot(t.p[0] - 0.1, t.p[2] - 0.36)).toBeLessThan(0.12);
      expect(n.uses().filter((e) => /\.(sal|vince|donnie)$/.test(e))).toEqual([]);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    }, 300_000);
  }
});
