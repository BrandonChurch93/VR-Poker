// B13837. The pointer's lay fits the arm, but the table's free place does not.
// Follow the wrist through opening and through the return from E, not just to first rest.
import { createHash } from "node:crypto";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it
 *  (the same steps as `served` of tests/hands.aim-served.test.ts). */
const served = (item: string, hand: HandSide, mode: "live" | "null" | "unsupported" | "floor" = "live") => {
  const floor = mode === "floor";
  const buys = !floor ? [item] : hand === "left" ? ["whiskey_bottle", item, item] : ["whiskey_bottle", item];
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const calls: { tick: number; id: string; reply: [number, number] | null }[] = [];
  const named: { tick: number; at: [number, number] }[] = [];
  const mouse = mouseHands(config, {
    ...tablePort,
    letGoTakesPlace: mode !== "unsupported" && tablePort.letGoTakesPlace,
    freePlace(w, key, at) {
      const reply = mode === "null" ? null : tablePort.freePlace!(w, key, at);
      calls.push({ tick: w.tick, id: key, reply: reply && [...reply] });
      return reply;
    },
  }, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      const at = i.hands[hand].sentTo;
      if (at) named.push({ tick, at: [...at] });
      const index = (n - 30) / 10;
      if (Number.isInteger(index) && buys[index]) i.presses.push(`shop.buy:${buys[index]}`);
      n++;
      return i;
    },
  });
  const orders = () => world.things.list.filter(t => typeof t.data?.bought === "string");
  let id: string | null = null;
  for (let i = 0; i < 2400 * buys.length && id === null; i++) {
    night.engine.step(1);
    const all = orders();
    if (all.length === buys.length && all.every(t => t.asleep) && (!floor || !world.shop.serve)) id = all.at(-1)!.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const step = (k: number) => night.engine.step(k);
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
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    go(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(floor ? 60 : 120);
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  if (floor) {
    // The two floor pickups from hands.mouse-floor-lift-furniture, continued through release.
    expect(thing().where).toBe("floor");
    const sign = hand === "left" ? -1 : 1;
    go(-0.9 * sign, 0.95, 5);
    down();
    step(2);
    go(0.9 * sign, -0.95, 20);
    up();
    step(5);
    const [x, y, z] = thing().p;
    const top: Vec3 = [x, y + kindOf(thing().kind).size[1] / 2, z];
    const screen = mouse.screenOf(top)!;
    go(screen[0], screen[1], 20);
    step(10);
    key("lean", true);
    step(60);
    const leaned = mouse.screenOf(top);
    if (leaned) go(leaned[0], leaned[1], 6);
    step(20);
    down();
    step(120);
    key("lean", false);
    go(0, 1 - 520 / 720 * 2, 20);
    step(320);
  } else {
    expect(thing().where).toBe("table");
    expect(point(thing().p, 24)).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(thing().p, 18);
    step(10);
    point(thing().p, 6);
    step(10);
    down();
    for (let i = 0; i < 120 && world.hands[hand].holds !== id; i++) step(1);
    key("lean", false);
    step(90);
  }
  expect(world.hands[hand].holds).toBe(id);

  /** The wrist from its shoulder on this tick, the shoulder going with the head. */
  const reach = () => {
    const head = world.hands.head.p;
    const S = shoulderOf(hand, config);
    return dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
  };
  return { world, id: id!, thing, step, point, key, reach, calls, named, up };
};

beforeAll(async () => {
  await readTheList();
});

// Table collider envelopes, not mesh distances. A projected overlap is
// allowed only if the entire oriented box passes above the neighbour.
const halfY = (t: Thing) => {
  const [x, y, z] = kindOf(t.kind).size;
  return (Math.abs(rot(t.q, [x, 0, 0])[1]) + Math.abs(rot(t.q, [0, y, 0])[1]) + Math.abs(rot(t.q, [0, 0, z])[1])) / 2;
};

for (const [item, x, lean] of [["camera", -0.18, false], ["clippers", -0.30, true]] as const) {
  it(`a slow left-hand ${item} release names the table's own place without reaching after it`, () => {
    const n = served(item, "left");
    const { world, id, calls, named } = n;
    expect(n.point([x, tablePort.layout(world).feltY, 0.29], 30)).toBe(true);
    n.step(20);
    if (lean) {
      n.key("lean", true);
      n.step(70);
    }
    const up = world.tick;
    const hand = () => world.hands.left;
    expect(hand().holds).toBe(id);
    expect(n.reach()).toBeLessThanOrEqual(ARM_M);
    const beside = new Map(world.things.list.filter(t => t.id !== id && t.where === "table").map(t => [t.id, [...t.p] as Vec3]));
    const felt = tablePort.layout(world).feltY;
    let clear = Infinity, floor = Infinity, firstStep = 0, air = 0;
    n.up();
    let held = n.reach(), empty = 0, opened = 0, wristStep = 0, propStep = 0, moved = 0;
    for (let i = 1; i <= 210; i++) {
      if (lean && i === 41) n.key("lean", false);
      const wrist: Vec3 = [...hand().wrist.p], prop: Vec3 = [...n.thing().p];
      n.step(1);
      if (hand().holds === id) held = Math.max(held, n.reach());
      else {
        if (!opened) opened = i;
        empty = Math.max(empty, n.reach());
      }
      wristStep = Math.max(wristStep, dist(wrist, hand().wrist.p));
      const now = n.thing();
      if (i === 1) firstStep = dist(prop, now.p);
      propStep = Math.max(propStep, dist(prop, now.p));
      if (now.where === "air") air++;
      const outline = footprintOf(now), low = now.p[1] - halfY(now);
      floor = Math.min(floor, low - felt);
      for (const t of world.things.list) {
        const p = beside.get(t.id);
        if (!p) continue;
        moved = Math.max(moved, dist(p, t.p));
        const gap = gapBetween(outline, footprintOf(t));
        clear = Math.min(clear, gap || low - t.p[1] - halfY(t));
      }
    }
    const t = n.thing();
    console.log({ item, up, opened, held, empty, wristStep, propStep, firstStep, clear, floor, air, moved, calls, named, rest: t.p });
    expect(held).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(empty).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(wristStep).toBeLessThanOrEqual(2.2 / config.clock.tickHz + 1e-6);
    expect(air).toBeGreaterThan(1);
    expect(firstStep).toBeLessThan(0.01);
    expect(propStep).toBeLessThan(0.05);
    expect(clear).toBeGreaterThan(0);
    expect(floor).toBeGreaterThanOrEqual(-1e-6);
    expect(moved).toBeLessThan(1e-6);
    expect(opened).toBe(1);
    expect(calls).toHaveLength(1);
    const at = calls[0].reply!;
    expect(at).not.toBeNull();
    expect(calls[0]).toMatchObject({ tick: up, id });
    expect(named).toEqual([{ tick: up, at }]);
    expect(hand().holds).toBeNull();
    expect(t.where).toBe("table");
    expect(t.asleep).toBe(true);
    expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1])).toBeLessThan(1e-6);
    expect(dist(world.hands.head.p, seatHead)).toBeLessThan(0.001);
  }, 90000);
}

for (const hand of ["left", "right"] as const) {
  it(`a camera lifted from the floor on the ${hand} keeps its original floor return despite a free felt answer`, () => {
    const n = served("camera", hand, "floor");
    const { world, calls, named } = n;
    const path: number[][] = [];
    let opened = 0, rest = 0, most = 0;
    n.up();
    for (let i = 1; i <= 360; i++) {
      n.step(1);
      const h = world.hands[hand], t = n.thing();
      most = Math.max(most, n.reach());
      if (!opened && h.holds === null) opened = i;
      if (!rest && opened && t.asleep) rest = i;
      path.push([...h.wrist.p, ...h.wrist.q, ...t.p, ...t.q].map(x => Math.round(x * 1e6)));
    }
    // b5fff2251: every tick of the return, both poses rounded to six places.
    const digest = createHash("sha256").update(JSON.stringify(path)).digest("hex");
    console.log({ hand, opened, rest, most, digest, calls, named, at: n.thing().p });
    expect(calls).toHaveLength(1);
    expect(calls[0].reply).not.toBeNull();
    expect(named).toEqual([]);
    expect(opened).toBe(65);
    expect(rest).toBe(88);
    expect(most).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.thing().where).toBe("floor");
    expect(n.thing().asleep).toBe(true);
    expect(n.thing().p).toEqual([hand === "left" ? -0.1916569 : 0.1916569, 0.0475, 0.9360486]);
    expect(digest).toBe(hand === "left"
      ? "b649ba977b486ad69fc4d1ba30fb3a185878bdf0b5e7030d0be62443c311f22c"
      : "8353e8974f38d5ca6f48bb28345879ec40c42003ce321a11b0445d0c0633a6e9");
  }, 120000);
}

for (const mode of ["null", "unsupported"] as const) {
  it(`does not name a place when the table gives no answer or cannot accept it: ${mode}`, () => {
    const n = served("camera", "left", mode);
    expect(n.point([-0.18, tablePort.layout(n.world).feltY, 0.29], 30)).toBe(true);
    n.step(20);
    n.up();
    n.step(210);
    expect(n.calls).toHaveLength(1);
    expect(n.calls[0].reply === null).toBe(mode === "null");
    expect(n.named).toEqual([]);
    expect(n.world.hands.left.holds).toBeNull();
    expect(n.thing().asleep).toBe(true);
  }, 90000);
}
