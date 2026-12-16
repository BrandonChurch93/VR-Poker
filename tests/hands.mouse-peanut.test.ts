// A PEANUT BY THE MOUSE ALONE (the lead's B8591: "reach a peanut by looking with normal controls"; B8047). The bowl
// of peanuts stands on the side table at the player's right, out of the seat's picture. MEASURED before this: the
// pointer could not be put on it, so no peanut was taken. Now: a press on empty space and a drag turns the eyes (the
// look the mouse always had, mouse-keys.json numbers.lookYawDegrees), the bowl is in the picture, E leans him to it
// and a press in the bowl takes one peanut. Carried, the button let go with the pointer on a man, it is thrown at him
// (src/hands/sources/mouse.ts, THROWN_KINDS) and the shop hears hands.peanut.<man>; turned to him (F) and tipped (T)
// it is eaten and the shop says peanut.eat. Vince is not in the picture that has the bowl in it: the peanut is laid
// on the felt, the eyes turned back, the peanut taken again and thrown. Every bar is by ticks; metres are printed.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MOUSE_LEAN, REACH_LEAN_M, STROKE, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
type Man = "Sal" | "Vince" | "Donnie";
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
/** How far the pointer is dragged to look at the bowl: 0.75 of half the picture's width, 45 degrees of the 60 the look has. */
const LOOK = 0.75;

/** A night at the table, the mouse and its keys alone: nothing bought, nothing given. */
const seat = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource({ name: mouse.name, at: (tick, w) => mouse.at(tick, w) });
  /** The wrist from its leaned shoulder at its most, the head from its place over the seat at its most, the largest step of a wrist in a tick. */
  const read = { wristMost: 0, headMost: 0, stepMost: 0 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const head = world.hands.head.p;
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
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
  /** The pointer goes to a place of the picture (-1..1 each way) over `ticks`. */
  const to = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  /** Where a place of the room is in the picture, or null where it is not in it. */
  const seen = (p: Readonly<Vec3>): [number, number] | null => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1 ? s : null;
  };
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = seen(p);
    if (!s) return false;
    to(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const looking = (): boolean => (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true;
  /** A look: a press on empty space high in the picture, the pointer dragged `by` across, the button let go. False where no press there was a look. */
  const look = (by: number): boolean => {
    for (const [sx, sy] of [[-by / 2 - 0.1, 0.9], [-by / 2, 0.95], [-by / 2 + 0.1, 0.8]] as const) {
      to(sx, sy, 20);
      step(5);
      down();
      step(2);
      if (!looking()) {
        up();
        step(20);
        continue;
      }
      to(sx + by, sy, 40);
      step(5);
      up();
      step(20);
      return true;
    }
    return false;
  };
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  const bowl = () => world.things.list.find((t) => t.kind === "peanut_bowl" && t.where === "table")!;
  const headOf = (man: Man): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  const all = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event);
  /** The eyes turned to the bowl, E, a press in it: the peanut's id, he sits back with it carried (the button still down). */
  const takeNut = (): string | null => {
    if (!look(LOOK)) return null;
    const b = bowl();
    const top: Vec3 = [b.p[0], b.p[1] + 0.03, b.p[2]];
    if (!point(top, 24)) return null;
    step(10);
    key("lean", true);
    step(60);
    point(top, 12);
    step(10);
    down();
    let nut: string | null = null;
    for (let i = 0; i < 240 && nut === null; i++) {
      step(1);
      for (const side of ["right", "left"] as const) {
        const id = world.hands[side].holds;
        if (id && at(id)?.kind === "peanut") nut = id;
      }
    }
    key("lean", false);
    step(60);
    return nut;
  };
  /** The button's up, and what the thing did over the next `ticks`. */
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
  step(120);
  return { world, step, to, point, seen, key, up, down, look, holder, at, bowl, headOf, all, takeNut, letGo, read };
};

beforeAll(async () => {
  await readTheList();
});

describe("a peanut out of the bowl on the side table, the mouse alone (B8591)", () => {
  it("a peanut is one of the things thrown at a man", () => {
    expect(THROWN_KINDS).toContain("peanut");
  });

  it("the bowl is out of the seat's picture; a drag on empty space turns the eyes to it, and E and a press in it take one peanut", () => {
    const n = seat();
    const b = n.bowl();
    expect(n.seen(b.p), "the bowl is not in the picture he sits down to").toBeNull();
    const before = n.world.things.list.filter((t) => t.kind === "peanut").length;
    const eyes: Vec3 = [...n.world.hands.head.p] as Vec3;
    const nut = n.takeNut();
    console.log(`the bowl at (${b.p.map((v) => v.toFixed(3)).join(", ")}); a peanut in the ${nut ? n.holder(nut) : "no"} hand; head at most ${n.read.headMost.toFixed(3)} m from its place (lean ${MOUSE_LEAN.mostM}); wrist at most ${n.read.wristMost.toFixed(3)} m from its leaned shoulder (arm ${ARM_M}, and ${REACH_LEAN_M} of the shoulder); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`);
    expect(nut, "a peanut is in a hand").not.toBeNull();
    expect(n.world.things.list.filter((t) => t.kind === "peanut").length).toBe(before + 1);
    expect(n.bowl().p, "the bowl stands where it stood").toEqual(b.p);
    expect(n.read.headMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 0.002);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + REACH_LEAN_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
    expect(dist(n.world.hands.head.p, eyes), "he sits back where he sat").toBeLessThan(0.005);
  }, 300_000);

  for (const man of ["Sal", "Donnie"] as const) {
    it(`the peanut carried, the pointer on ${man}, the button's up: thrown at him, and the shop hears it`, () => {
      const n = seat();
      const nut = n.takeNut();
      expect(nut).not.toBeNull();
      n.read.wristMost = 0;
      expect(n.point(n.headOf(man), 30), `${man} is in the picture that has the bowl in it`).toBe(true);
      n.step(20);
      const got = n.letGo(nut!, man);
      console.log(`a peanut at ${man}: left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; least ${got.least.toFixed(3)} m from the middle of his head; heard ${n.all().filter((e) => /peanut/.test(e)).join(", ")}`);
      expect(n.all()).toContain(`hands.peanut.${man.toLowerCase()}`);
      expect(got.left).toBeGreaterThan(STROKE.ticks);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    }, 300_000);
  }

  it("the peanut laid on the felt, the eyes turned back, taken again, the pointer on Vince, the button's up: thrown at him, and the shop hears it", () => {
    const n = seat();
    const nut = n.takeNut();
    expect(nut).not.toBeNull();
    expect(n.seen(n.headOf("Vince")), "Vince is not in the picture that has the bowl in it").toBeNull();
    const felt: Vec3 = [0.18, tablePort.layout(n.world).feltY, 0.4];
    expect(n.point(felt, 30), "the felt before him is in it").toBe(true);
    n.step(30);
    n.letGo(nut!, null, 120);
    const lay: Vec3 = [...n.at(nut!)!.p] as Vec3;
    expect(n.holder(nut!), "laid").toBeNull();
    expect(n.at(nut!)!.where, "it lies on the table").toBe("table");
    expect(Math.hypot(lay[0] - felt[0], lay[2] - felt[2])).toBeLessThan(0.12);
    expect(n.look(-LOOK), "the eyes turn back").toBe(true);
    expect(n.point(lay, 24), "the peanut on the felt is in the picture").toBe(true);
    n.step(10);
    n.down();
    for (let i = 0; i < 120 && n.holder(nut!) === null; i++) n.step(1);
    expect(n.holder(nut!), "a hand took the peanut off the felt").not.toBeNull();
    n.step(40);
    n.read.wristMost = 0;
    expect(n.point(n.headOf("Vince"), 30)).toBe(true);
    n.step(20);
    const got = n.letGo(nut!, "Vince");
    console.log(`a peanut at Vince by the felt: it lay at (${lay.map((v) => v.toFixed(3)).join(", ")}); left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m; least ${got.least.toFixed(3)} m from the middle of his head; heard ${n.all().filter((e) => /peanut/.test(e)).join(", ")}`);
    expect(n.all()).toContain("hands.peanut.vince");
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the peanut turned to him (F) and tipped (T): eaten, and the shop says peanut.eat", () => {
    const n = seat();
    const nut = n.takeNut();
    expect(nut).not.toBeNull();
    n.key("turn", true);
    n.step(2);
    n.key("turn", false);
    n.step(60);
    n.key("tip", true);
    n.step(90);
    n.key("tip", false);
    n.step(120);
    const t = n.at(nut!);
    console.log(`a peanut eaten: it is ${t ? t.where : "gone"}; heard ${n.all().filter((e) => /peanut/.test(e)).join(", ")}; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`);
    expect(n.all()).toContain("peanut.eat");
    expect(n.holder(nut!), "no hand holds it").toBeNull();
    expect(t === undefined || t.where === "away").toBe(true);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);
});
