// A QUARTER DROPPED INTO A GLASS BY THE MOUSE ALONE (kit/13-SHOP.md, section 5: "Loose quarters: flick them, drop
// them in glasses"; the lead's B8726, B8743). The table takes a free quarter that comes down inside the mouth of a
// glass that stands open (src/scenes/table/peanut.ts, IN A GLASS) and the shop counts it (coinCount.inGlass).
// MEASURED before this, mouse and keys only: a quarter carried with the pointer on his own glass and let go was
// laid on the felt 12 mm from the glass's axis and no glass counted it. Now (src/hands/sources/mouse.ts, DROP_IN):
// the quarter carried, the pointer on a standing glass the arm reaches, the button's up: the hand lifts it clear
// of the rim, carries it over the rim's middle and lets it go at rest; the table's own rule does the rest. Every
// bar is by ticks and the table's own rows; metres are printed as measures. The roll is bought by the press
// shop.buy:quarters (not by the house card's menu), cracked on the rail by T, and a quarter taken by a press.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { DROPPED_KINDS, DROP_IN, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { PEANUT } from "../src/scenes/table/peanut";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
type Man = "Sal" | "Vince" | "Donnie";
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it. */
const served = (item: string, shiftOnOrder = false, side: HandSide = "right") => {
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
  const spent: string[] = [];
  const readPrice = () => {
    for (const e of world.game.happenings) if (e.kind === "money_spent") spent.push(`${e.what}:${e.to}:${e.dollars}`);
  };
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    readPrice();
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} is served`).not.toBeNull();
  /** The wrist from its leaned shoulder at its most, the largest step of a wrist in a tick: both hands, every tick from here. */
  const read = { wristMost: 0, stepMost: 0 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  /** The table's rows that say a thing landed, from the start. */
  const rows: { tick: number; id: string; on: string }[] = [];
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      readPrice();
      for (const h of world.things.happened as { what: string; id?: string; on?: string }[]) if (h.what === "landed") rows.push({ tick: world.tick, id: String(h.id), on: String(h.on ?? "") });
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
  const down = (shift = false) => mouse.push(world.tick, { type: "down", shift });
  const up = () => mouse.push(world.tick, { type: "up" });
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  // the pointer on what Sal served, E, a press takes it, E up: he sits back with it
  step(120);
  if (side === "left") {
    key("switch", true);
    step(1);
    key("switch", false);
    step(30);
  }
  point(at(id!)!.p, 24);
  step(10);
  key("lean", true);
  step(60);
  point(at(id!)!.p, 18);
  step(10);
  point(at(id!)!.p, 6);
  step(10);
  down(shiftOnOrder);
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
  const cancel = () => mouse.push(world.tick, { type: "cancel" });
  return { world, id: id!, step, point, key, up, down, cancel, spent, holder, at, headOf, uses, all, read, rows };
};

beforeAll(async () => {
  await readTheList();
});


/** A place on the leather at the player's right that is in the seat's picture, and one on the felt before him. */
const RAIL: Vec3 = [0.385, 0.76, 0.427];
const FELT: Vec3 = [0.05, 0.74, 0.3];
const f = (v: Readonly<Vec3>) => v.map((x) => x.toFixed(3)).join(", ");

/** The roll cracked on the rail by T, the nearest loose quarter taken by E and a press: he sits back with it carried. */
const withQuarter = (shift = false, side: HandSide = "right", interrupt = false) => {
  const n = served("quarters", false, side);
  n.point(side === "left" ? [-RAIL[0], RAIL[1], RAIL[2]] : RAIL, 30);
  n.step(30);
  n.key("tip", true);
  n.step(40);
  n.key("tip", false);
  n.step(60);
  n.up();
  n.step(60);
  const S = shoulderOf(side, config);
  const quarter = n.world.things.list.filter((t) => t.kind === "quarter").sort((a, b) => dist(a.p, S) - dist(b.p, S))[0];
  expect(quarter, "the roll cracked into loose quarters").toBeDefined();
  expect(n.point(quarter!.p, 24), "a quarter is in the picture").toBe(true);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  n.point(quarter!.p, 10);
  n.step(10);
  if (interrupt) {
    n.down(true);
    n.step(2);
    expect(n.holder(quarter!.id)).toBeNull();
    n.key("lean", false);
    n.cancel();
    n.step(100);
    expect(n.world.things.list.filter(t => t.heldBy !== null)).toEqual([]);
    n.point(quarter!.p, 24);
    n.key("lean", true);
    n.step(60);
    n.point(quarter!.p, 10);
    n.step(10);
  }
  n.down(shift);
  // No Shift state on subsequent steps: the page doesn't claim Shift as a key.
  for (let i = 0; i < 120 && n.holder(quarter!.id) === null; i++) n.step(1);
  expect(n.holder(quarter!.id), "a hand took the quarter").not.toBeNull();
  n.key("lean", false);
  n.step(90);
  n.read.wristMost = 0;
  n.read.stepMost = 0;
  const glasses = () => n.world.things.list.filter((t) => t.kind === "glass" && t.where === "table");
  const inGlass = (): number => (n.world.shop as { coinCount?: { inGlass: number } }).coinCount?.inGlass ?? 0;
  return { ...n, quarter: quarter!.id, hand: n.holder(quarter!.id)!, glasses, inGlass };
};
/** The mouth of a glass: the middle of its rim. */
const mouth = (g: { p: Readonly<Vec3> }): Vec3 => [g.p[0], g.p[1] + 0.05, g.p[2]];

describe("a quarter is dropped into a glass by the mouse alone (B8726, B8743; kit/13, section 5)", () => {
  it.each([false, true])("loose quarter pickup (Shift: %s), then an actual throw at Donnie", (shift) => {
    const n = withQuarter(shift);
    expect(n.hand).toBe("right");
    const coins = n.world.things.list.filter(t => t.kind === "quarter");
    const held = coins.filter(t => t.heldBy === n.hand);
    expect(coins).toHaveLength(9);
    console.log("picked", { shift, ids: held.map(t => t.id), primary: n.quarter });
    if (shift) expect(held.length).toBeGreaterThan(1);
    else expect(held).toHaveLength(1);
    expect(n.point(n.headOf("Donnie"), 30)).toBe(true);
    n.step(30);
    n.up();
    const hits = new Set<string>(), releaseTicks = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const before = held.filter(t => t.heldBy !== null);
      n.step(1);
      if (before.some(t => t.heldBy === null)) releaseTicks.add(n.world.tick - 1);
      for (const h of n.world.things.happened) if (h.what === "hit" && h.on === "Donnie") hits.add(h.id);
    }
    const answers = n.uses().filter(e => e.startsWith("use.quarters.hit."));
    console.log("thrown", { shift, hits: [...hits], releaseTicks: [...releaseTicks], answers, spent: n.spent, ...n.read });
    expect(n.spent).toEqual(["quarters:house:10"]);
    expect(releaseTicks.size).toBe(1);
    expect(hits).toEqual(new Set(held.map(t => t.id)));
    expect(answers).toEqual(["use.quarters.hit.donnie"]);
    expect(coins.every(t => t.heldBy === null)).toBe(true);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 120_000);

  it("cancel before a Shift pickup reaches the coin, retry plain: no surviving scoop", () => {
    const n = withQuarter(false, "right", true);
    expect(n.world.things.list.filter(t => t.heldBy !== null).map(t => t.id)).toEqual([n.quarter]);
    n.point(FELT, 30);
    n.up();
    n.step(300);
    expect(n.world.things.list.filter(t => t.heldBy !== null)).toEqual([]);
    expect(n.spent).toEqual(["quarters:house:10"]);
    expect(n.uses().filter(e => e.startsWith("use.quarters.hit."))).toEqual([]);
  }, 120_000);

  it("left Shift pickup stays latched on blur, then resumes without Shift", () => {
    const n = withQuarter(true, "left");
    expect(n.hand).toBe("left");
    const coins = n.world.things.list.filter(t => t.kind === "quarter");
    const held = coins.filter(t => t.heldBy === "left");
    expect(held.length).toBeGreaterThan(1);
    n.cancel();
    n.step(90);
    expect(coins.filter(t => t.heldBy === "left")).toEqual(held);
    expect(n.uses().filter(e => e.startsWith("use.quarters.hit."))).toEqual([]);
    n.down();
    n.step(15);
    expect(coins.filter(t => t.heldBy === "left")).toEqual(held);
    n.point(FELT, 30);
    n.step(30);
    n.up();
    n.step(300);
    expect(coins.every(t => t.heldBy === null)).toBe(true);
    expect(n.spent).toEqual(["quarters:house:10"]);
    expect(n.uses().filter(e => e.startsWith("use.quarters.hit."))).toEqual([]);
  }, 120_000);

  it("Shift on a bought pair of dice leaves the ordinary pair intact", () => {
    const n = served("dice", true);
    const pair = n.world.things.list.filter(t => t.heldBy !== null);
    expect(pair.map(t => t.kind)).toEqual(["die", "die"]);
    n.point(FELT, 30);
    n.up();
    n.step(300);
    expect(pair.every(t => t.heldBy === null)).toBe(true);
  }, 120_000);

  it("the quarter and the peanut are the things dropped in, the quarter still one thrown at a man, and the let-go is inside the table's own mouth", () => {
    expect([...DROPPED_KINDS]).toEqual(["quarter", "peanut"]);
    expect(THROWN_KINDS).toContain("quarter");
    expect(DROP_IN.overM).toBeGreaterThan(0);
    expect(DROP_IN.overM).toBeLessThan(PEANUT.overGlassM);
  });

  it("carried, the pointer on his own glass, the button's up: the table says it landed in that glass, the glass and the shop count it, the glass has not moved, the wrist on the arm", () => {
    const n = withQuarter();
    const own = n.glasses().find((g) => g.id === "glass.You");
    expect(own, "his own glass stands on the table").toBeDefined();
    const was: Vec3 = [own!.p[0], own!.p[1], own!.p[2]];
    expect(n.point(mouth(own!), 30), "his glass is in the picture").toBe(true);
    n.step(30);
    const r0 = n.rows.length;
    const t0 = n.world.tick;
    n.up();
    let left = -1;
    for (let i = 1; i <= 300; i++) {
      n.step(1);
      if (left < 0 && n.holder(n.quarter) === null) left = i;
    }
    const got = n.rows.slice(r0).filter((r) => r.id === n.quarter);
    const now = n.at("glass.You")!;
    console.log(
      `MEASURED a quarter dropped in his own glass from the ${n.hand} hand: left it ${left} ticks after the up; rows ${got.map((r) => `landed on ${r.on}, ${r.tick - t0} ticks after the up`).join("; ") || "none"}; ` +
        `the glass counts ${now.data.quarters}, the shop ${n.inGlass()}; the glass from (${f(was)}) to (${f(now.p)}), ${(dist(was, now.p) * 1000).toFixed(1)} mm; ` +
        `the quarter is ${n.at(n.quarter)?.where}; wrist at most ${n.read.wristMost.toFixed(3)} m (arm ${ARM_M.toFixed(3)}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`,
    );
    expect(left, "the hand let it go").toBeGreaterThan(0);
    expect(got.map((r) => r.on)).toEqual(["glass.You"]);
    expect(now.data.quarters).toBe(1);
    expect(n.inGlass()).toBe(1);
    expect(n.at(n.quarter)?.where).toBe("away");
    expect(dist(was, now.p)).toBeLessThan(0.001);
    expect(now.where).toBe("table");
    expect(n.world.hands.left.holds === null && n.world.hands.right.holds === null, "in no hand").toBe(true);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the pointer on the felt, the button's up: laid as before, no glass counts it", () => {
    const n = withQuarter();
    expect(n.point(FELT, 30)).toBe(true);
    n.step(30);
    const r0 = n.rows.length;
    n.up();
    n.step(300);
    const q = n.at(n.quarter)!;
    console.log(`MEASURED a quarter let go over the felt: at (${f(q.p)}) ${q.where}; rows ${n.rows.slice(r0).filter((r) => r.id === n.quarter).map((r) => r.on).join(", ") || "none"}; the shop counts ${n.inGlass()}`);
    expect(q.where).toBe("table");
    expect(n.rows.slice(r0).filter((r) => r.id === n.quarter && r.on.startsWith("glass."))).toEqual([]);
    expect(n.inGlass()).toBe(0);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the pointer on a glass the arm does not reach from the seat, the button's up: not dropped in, the arm is not made longer and the glass is not brought", () => {
    const n = withQuarter();
    const S = shoulderOf(n.hand, config);
    const far = n.glasses().filter((g) => g.id !== "glass.You").sort((a, b) => dist(b.p, S) - dist(a.p, S)).find((g) => n.point(mouth(g), 1));
    expect(far, "another man's glass is in the picture").toBeDefined();
    const was: Vec3 = [far!.p[0], far!.p[1], far!.p[2]];
    expect(dist(mouth(far!), S)).toBeGreaterThan(ARM_M);
    n.point(mouth(far!), 30);
    n.step(30);
    const r0 = n.rows.length;
    n.up();
    n.step(300);
    const q = n.at(n.quarter)!;
    const now = n.at(far!.id)!;
    console.log(`MEASURED a quarter let go with the pointer on ${far!.id}, ${dist(mouth(far!), S).toFixed(3)} m from the shoulder: the quarter at (${f(q.p)}) ${q.where}; the glass moved ${(dist(was, now.p) * 1000).toFixed(1)} mm; the shop counts ${n.inGlass()}; wrist at most ${n.read.wristMost.toFixed(3)} m; largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`);
    expect(n.rows.slice(r0).filter((r) => r.id === n.quarter && r.on.startsWith("glass."))).toEqual([]);
    expect(n.inGlass()).toBe(0);
    expect(dist(was, now.p)).toBeLessThan(0.001);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);
});
