// THE ROLL OF QUARTERS CRACKED ON THE RAIL BY THE MOUSE ALONE (the lead's B8591: "split the roll"; kit/13-SHOP.md,
// section 5: "Crack the paper roll on the table edge"). The table says a held thing was struck on the rail when its
// lowest point comes down to the rail's top no slower than 0.5 m/s (src/scenes/table/queries.ts, readStruck), and
// the roll then breaks into loose quarters. MEASURED before this, mouse and keys only: lowered by the Down arrow from
// four notches up it met the rail at 0.2 m/s and no row was written; T tipped it. Now (src/hands/sources/mouse.ts,
// STRIKE): the roll carried over the leather, T: the hand lifts it and brings it down on the rail inside the arm.
// A loose quarter is then taken by a press and, let go with the pointer on a man, thrown at him. Every bar is by
// ticks and the table's own rows; metres and metres a second are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { STRIKE, STROKE, STRUCK_KINDS, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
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


/** A place on the leather at the player's right that is in the seat's picture, and one on the felt beside it. */
const RAIL: Vec3 = [0.385, 0.76, 0.427];
const FELT: Vec3 = [0.2, 0.74, 0.4];

describe("the roll of quarters is cracked on the rail by T, the mouse alone (B8591)", () => {
  it("the roll is the thing struck on the rail, and a loose quarter is one of the things thrown", () => {
    expect([...STRUCK_KINDS]).toEqual(["quarters"]);
    expect(THROWN_KINDS).toContain("quarter");
  });

  /** T held for 40 ticks and let go; the table's rows that say a thing was struck, and the fastest the roll came down. */
  const tip = (n: ReturnType<typeof served>) => {
    const rows: { id: string; on: string; speed: number }[] = [];
    let down = 0;
    let last = n.at(n.id)!.p[1];
    n.key("tip", true);
    for (let i = 0; i < 100; i++) {
      if (i === 40) n.key("tip", false);
      n.step(1);
      for (const r of n.world.things.happened as { what: string; id?: string; on?: string; speed?: number }[]) if (r.what === "struck") rows.push({ id: String(r.id), on: String(r.on), speed: Number(r.speed) });
      const t = n.at(n.id);
      if (t && n.holder(n.id)) {
        down = Math.max(down, (last - t.p[1]) * config.clock.tickHz);
        last = t.p[1];
      }
    }
    return { rows, down };
  };

  it("carried over the leather, T: struck on the rail, the roll breaks into loose quarters, the hand on its arm", () => {
    const n = served("quarters");
    expect(n.at(n.id)!.kind).toBe("quarters");
    expect(n.point(RAIL, 30), "the rail at his right is in the picture").toBe(true);
    n.step(30);
    const hand = n.holder(n.id);
    const at = n.at(n.id)!.p;
    const layout = tablePort.layout(n.world);
    const from = Math.hypot(at[0], at[2]);
    expect(from).toBeGreaterThan(layout.feltRadius! + STRIKE.inM);
    expect(from).toBeLessThan(layout.tableRadius - STRIKE.inM);
    const got = tip(n);
    const loose = n.world.things.list.filter((t) => t.kind === "quarter");
    console.log(`the roll in the ${hand} hand ${from.toFixed(3)} m from the table's middle (leather ${layout.feltRadius} to ${layout.tableRadius}): rows ${got.rows.map((r) => `${r.id} on ${r.on} at ${r.speed.toFixed(2)} m/s`).join("; ") || "none"}; ${loose.length} loose quarters; wrist at most ${n.read.wristMost.toFixed(3)} m from its leaned shoulder (arm ${ARM_M}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`);
    expect(got.rows.length).toBe(1);
    expect(got.rows[0]).toMatchObject({ id: n.id, on: "rail" });
    expect(got.rows[0]!.speed).toBeGreaterThanOrEqual(0.5);
    expect(loose.length).toBeGreaterThan(0);
    expect(n.holder(n.id), "the roll is in no hand").toBeNull();
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("carried over the felt, T: not struck, the roll whole and in the hand", () => {
    const n = served("quarters");
    expect(n.point(FELT, 30)).toBe(true);
    n.step(30);
    const got = tip(n);
    console.log(`the roll over the felt: rows ${got.rows.length}; loose quarters ${n.world.things.list.filter((t) => t.kind === "quarter").length}; in the ${n.holder(n.id)} hand`);
    expect(got.rows).toEqual([]);
    expect(n.world.things.list.filter((t) => t.kind === "quarter").length).toBe(0);
    expect(n.holder(n.id), "still held").not.toBeNull();
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`a loose quarter taken by a press, the pointer on ${man}, the button's up: thrown at him, and the shop hears it`, () => {
      const n = served("quarters");
      n.point(RAIL, 30);
      n.step(30);
      expect(tip(n).rows.length).toBe(1);
      n.up();
      n.step(60);
      const S = shoulderOf("right", config);
      const quarter = n.world.things.list.filter((t) => t.kind === "quarter").sort((a, b) => dist(a.p, S) - dist(b.p, S))[0]!;
      expect(n.point(quarter.p, 24), "a quarter is in the picture").toBe(true);
      n.step(10);
      n.key("lean", true);
      n.step(60);
      n.point(quarter.p, 10);
      n.step(10);
      n.down();
      for (let i = 0; i < 120 && n.holder(quarter.id) === null; i++) n.step(1);
      expect(n.holder(quarter.id), "a hand took the quarter").not.toBeNull();
      n.key("lean", false);
      n.step(60);
      n.read.wristMost = 0;
      expect(n.point(n.headOf(man), 30), `${man} is in the picture`).toBe(true);
      n.step(20);
      const got = n.letGo(quarter.id, man);
      console.log(`a quarter at ${man}: left the ${got.hand} hand ${got.left} ticks after the up at ${got.speed.toFixed(2)} m/s; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm; least ${got.least.toFixed(3)} m from the middle of his head; heard ${n.uses().join(", ")}`);
      expect(n.uses()).toContain(`use.quarters.hit.${man.toLowerCase()}`);
      expect(got.left).toBeGreaterThan(STROKE.ticks);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    }, 300_000);
  }
});
