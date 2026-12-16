// A DRINK POURED ON A MAN BY THE MOUSE ALONE (the lead's B8591: "pour on a man"). The shop hears a drink poured on a
// man when the held bottle spills within 0.4 m of his head (src/shop/hears.ts, poursHeard, HEAD_REACH_M). MEASURED
// before this, mouse and keys only: leaned (E) with the pointer on Donnie the bottle stayed 0.589 m from his head and
// T poured it on the felt. Now (src/hands/sources/mouse.ts, BROUGHT_ALSO): a bottle, like the lit lighter, is brought
// to the head the pointer is on while he leans, on his arm; T tips it there. Every bar is by ticks and the shop's own
// rows; metres are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BROUGHT_ALSO, BROUGHT_STANDING, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { HEAD_REACH_M } from "../src/shop/hears";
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


/** The bottle in the hand, the pointer on the man: E held `lean` ticks, then T held 60 with it; what was read. */
const pourOn = (item: string, man: Man, lean = true) => {
  const n = served(item);
  const drinks = () => n.all().filter((e) => e.startsWith("hands.drink."));
  const pointed = n.point(n.headOf(man), 20);
  n.step(10);
  const seated = dist(n.at(n.id)!.p, n.headOf(man));
  if (lean) n.key("lean", true);
  for (let i = 0; i < 120; i += 5) n.point(n.headOf(man), 5) || n.step(5);
  const leaned = dist(n.at(n.id)!.p, n.headOf(man));
  const beforeT = drinks().length;
  n.key("tip", true);
  let tipped = Infinity;
  let rowAt = -1;
  let rowFrom = Infinity;
  for (let i = 1; i <= 60; i++) {
    n.point(n.headOf(man), 1) || n.step(1);
    const d = dist(n.at(n.id)!.p, n.headOf(man));
    tipped = Math.min(tipped, d);
    if (rowAt < 0 && drinks().length > 0) {
      rowAt = i;
      rowFrom = d;
    }
  }
  n.key("tip", false);
  n.step(40);
  if (lean) n.key("lean", false);
  n.step(90);
  return { n, pointed, seated, leaned, tipped, rowAt, rowFrom, beforeT, drinks: drinks(), held: n.holder(n.id) };
};

describe("a drink is poured on a man by E and T, the mouse alone (B8591)", () => {
  it("the two bottles are things brought to the head the pointer is on", () => {
    expect(BROUGHT_ALSO).toContain("beer_bottle");
    expect(BROUGHT_ALSO).toContain("whiskey_bottle");
    expect([...BROUGHT_STANDING].sort()).toEqual(["beer_bottle", "whiskey_bottle"]);
  });

  for (const [item, man] of [
    ["beer", "Donnie"],
    ["beer", "Vince"],
    ["whiskey_bottle", "Donnie"],
  ] as const) {
    it(`${item}: the pointer on ${man}, E, T: the bottle at his head on the arm, the shop hears the drink on him`, () => {
      const r = pourOn(item, man);
      console.log(
        `${item} on ${man}, MEASURED: the bottle from his head ${r.seated.toFixed(3)} m seated, ${r.leaned.toFixed(3)} m leaned, ${r.tipped.toFixed(3)} m at its least with T; the row ${r.rowAt} ticks after T went down, the bottle ${r.rowFrom.toFixed(3)} m from his head then; rows ${r.drinks.join(",")}; the wrist ${r.n.read.wristMost.toFixed(3)} m from its shoulder at the most, the largest step ${(r.n.read.stepMost * 1000).toFixed(1)} mm`,
      );
      expect(r.pointed, "the man is in the seat's picture").toBe(true);
      expect(r.leaned, "leaned, the bottle is at his head").toBeLessThanOrEqual(HEAD_REACH_M);
      expect(r.beforeT, "leaned for 120 ticks and T not yet down: nothing is poured on him").toBe(0);
      // (a full bottle loses drink on the first tick it leans at all: src/scenes/table/glass.ts)
      expect(r.rowAt, "the tick after T went down at which the shop heard it").toBeGreaterThanOrEqual(1);
      expect(r.drinks, "the shop's rows of a drink on a man").toEqual([`hands.drink.${man.toLowerCase()}`]);
      expect(r.rowFrom, "the bottle from his head when the shop heard it").toBeLessThanOrEqual(HEAD_REACH_M);
      expect(r.held, "the bottle is still in the hand").not.toBeNull();
      expect(r.n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
      expect(r.n.read.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(STEP_MOST_M + 1e-9);
    }, 240_000);
  }

  it("sat back (no E), the pointer on Donnie, T: the bottle is not at him and no drink is heard on a man", () => {
    const r = pourOn("beer", "Donnie", false);
    console.log(`beer, sat back, MEASURED: the bottle ${r.leaned.toFixed(3)} m from his head, ${r.tipped.toFixed(3)} m at its least with T; rows ${r.drinks.join(",") || "none"}`);
    expect(r.tipped, "the bottle is not at his head").toBeGreaterThan(HEAD_REACH_M);
    expect(r.drinks).toEqual([]);
    expect(r.n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
  }, 240_000);

  it("Sal, across the table: the arm is not made longer; a drink is heard on him only if the bottle came to his head", () => {
    const r = pourOn("beer", "Sal");
    console.log(`beer on Sal, MEASURED: the bottle ${r.leaned.toFixed(3)} m from his head leaned, ${r.tipped.toFixed(3)} m at its least with T; rows ${r.drinks.join(",") || "none"}; the wrist ${r.n.read.wristMost.toFixed(3)} m at the most`);
    expect(r.n.read.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(r.n.read.stepMost, "no wrist step over 55 mm a tick").toBeLessThanOrEqual(STEP_MOST_M + 1e-9);
    if (r.drinks.length > 0) expect(r.tipped).toBeLessThanOrEqual(HEAD_REACH_M);
  }, 240_000);
});
