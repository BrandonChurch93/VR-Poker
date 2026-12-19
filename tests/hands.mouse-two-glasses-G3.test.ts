// B12357. Latch the extra tumbler, take the original in the other hand, set them down or make a toast.
// The initial order is injected. All subsequent input goes through the desktop mouse and key source.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;

/** Take the glass Sal serves, then sit back. Measure each wrist from its shoulder as the player leans. */
const served = () => {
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
      if (n === 30) i.presses.push("shop.buy:glass");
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
  expect(id, "the extra glass is served").not.toBeNull();
  const read = { wristMost: 0 };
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
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const point = (to: Readonly<Vec3>, ticks: number, advance: () => void = () => step(1)): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      advance();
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
  const wheelTurn = (by: 1 | -1) => mouse.push(world.tick, { type: "wheel", dy: -by * 100, shift: true });
  return { world, id: id!, step, point, key, up, down, holder, at, read, wheelTurn };
};

beforeAll(async () => {
  await readTheList();
});

// Tab latches the extra glass. Move to the original, pick it up, sit back, then release each glass in turn.
const twoGlasses = (low: readonly [number, number] | null = null) => {
  const n = served();
  const w = n.world;
  const home = [...n.at("glass.You")!.p] as Vec3;
  const A = tablePort.shape(w, n.id)!;
  const B = tablePort.shape(w, "glass.You")!;
  const latched = n.holder(n.id)!;
  const seen = { both: 0, inside: 0, deepest: 0, at: "", first: "", wrists: Infinity };
  const clinks: string[] = [];
  const others: string[] = [];
  const up = (q: readonly number[]) => 1 - 2 * (q[0]! * q[0]! + q[2]! * q[2]!);
  let shift = 0;
  let from: Vec3 | null = null;
  const wristOf: Record<string, number> = {};
  const watched = (part: string, k: number) => {
    for (let i = 0; i < k; i++) {
      n.read.wristMost = 0;
      n.step(1);
      wristOf[part] = Math.max(wristOf[part] ?? 0, n.read.wristMost);
      for (const row of w.things.happened) {
        const r = row as { id?: string; what: string; cue?: string; on?: string };
        if (!String(r.cue ?? "").includes("clink") || (r.id !== n.id && r.id !== "glass.You")) continue;
        const both = String(r.on ?? "") === n.id || String(r.on ?? "") === "glass.You";
        (both ? clinks : others).push(`${part}, tick ${w.tick}: ${r.id} on ${String(r.on ?? "")}`);
      }
      const a = n.at(n.id)!;
      const b = n.at("glass.You")!;
      // (the latched glass is where it was when the other hand let go: a thing nobody moved)
      if (from) shift = Math.max(shift, dist(a.p, from));
      if (n.holder(n.id) === null || n.holder("glass.You") === null) continue;
      seen.both++;
      seen.wrists = Math.min(seen.wrists, dist(w.hands.left.wrist.p, w.hands.right.wrist.p));
      const axes = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
      const dy = Math.abs(a.p[1] - b.p[1]);
      // two upright tumblers: one is in the other where their axes are nearer than the two radii and their heights lap
      if (up(a.q) < 0.999 || up(b.q) < 0.999) continue;
      const deep = Math.min(A.radius + B.radius - axes, A.halfHeight + B.halfHeight - dy);
      if (deep <= 1e-6) continue;
      seen.inside++;
      const say = `${part}, tick ${w.tick}: the served (${a.p.map((v) => v.toFixed(3)).join(", ")}) in the ${n.holder(n.id)}, his own (${b.p.map((v) => v.toFixed(3)).join(", ")}) in the ${n.holder("glass.You")}, axes ${(axes * 1000).toFixed(1)} mm, heights ${(dy * 1000).toFixed(1)} mm apart`;
      if (seen.first === "") seen.first = say;
      if (deep > seen.deepest) {
        seen.deepest = deep;
        seen.at = say;
      }
    }
  };
  if (low) {
    // (G3: the served glass is first carried to a place on the felt and latched there, at the carry's own height)
    expect(n.point([low[0], home[1] - B.halfHeight, low[1]], 24, () => watched("to a low place", 1))).toBe(true);
    watched("to a low place", 120);
  }
  n.key("switch", true);
  watched("Tab", 2);
  n.key("switch", false);
  watched("Tab", 10);
  n.key("lean", true);
  watched("E down", 60);
  expect(n.point(home, 24, () => watched("E down", 1))).toBe(true);
  watched("E down", 10);
  n.down();
  for (let i = 0; i < 120 && n.holder("glass.You") === null; i++) watched("the press", 1);
  const took = n.holder("glass.You");
  watched("the press", 60);
  n.key("lean", false);
  watched("E up", 120);
  from = [...n.at(n.id)!.p] as Vec3;
  n.up();
  watched("his own laid, the hand back", 150);
  const laidShift = shift;
  const ownHeld = n.holder("glass.You");
  from = null;
  n.key("switch", true);
  watched("Tab back", 2);
  n.key("switch", false);
  watched("Tab back", 10);
  n.down();
  watched("the served follows again", 60);
  n.up();
  watched("the served laid", 150);
  const a = n.at(n.id)!;
  const b = n.at("glass.You")!;
  const end = {
    servedHeld: n.holder(n.id),
    ownHeld,
    served: a.p.map((v) => +v.toFixed(3)),
    own: b.p.map((v) => +v.toFixed(3)),
    axes: Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]),
    upServed: up(a.q),
    upOwn: up(b.q),
    fillServed: Number((a.data as { fill?: number }).fill),
    fillOwn: Number((b.data as { fill?: number }).fill),
    radii: A.radius + B.radius,
  };
  const wristMost = Math.max(...Object.values(wristOf));
  return { seen, clinks, others, laidShift, wristMost, took, latched, end };
};
describe.each([
  { label: "at normal carry height", low: null },
  { label: "low beside the original's landing", low: [0.16, 0.3] as const },
])("two glasses, the spare latched $label (B12357, G3)", ({ low }) => {
  let r: ReturnType<typeof twoGlasses>;
  beforeAll(() => {
    r = twoGlasses(low);
  }, 240_000);
  it("the served glass latched in one hand, his own taken by the other: the two tumblers are never inside each other", () => {
    expect(r.took, "the other hand took his own glass").not.toBeNull();
    expect(r.took, "not the hand the served glass is in").not.toBe(r.latched);
    expect(r.seen.both, "a glass was held in each hand").toBeGreaterThan(0);
    expect(r.seen.inside, r.seen.first || "no tick with one tumbler inside the other").toBe(0);
  });
  it("his own laid and that hand gone back, the latched glass is not shoved: no wrist past the arm, no clink, the latched glass where it was", () => {
    expect(r.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(r.clinks, "the two glasses do not clink of themselves").toEqual([]);
    expect(r.others, "neither glass strikes the bottle or any other object").toEqual([]);
    expect(r.laidShift, "the spare stays put during release and withdrawal (0.1 mm)").toBeLessThanOrEqual(1e-4);
  });
  it("both let go in turn: they stand upright on the felt beside each other with their drink", () => {
    expect(r.end.ownHeld, "his own is let go").toBeNull();
    expect(r.end.servedHeld, "the served glass is let go").toBeNull();
    expect(r.end.own[1], "his own stands on the felt").toBeLessThan(0.8);
    expect(r.end.served[1], "the served glass stands on the felt").toBeLessThan(0.8);
    expect(r.end.upOwn, "his own upright").toBeGreaterThan(0.999);
    expect(r.end.upServed, "the served glass upright").toBeGreaterThan(0.999);
    expect(r.end.axes, "they stand beside each other, not in each other").toBeGreaterThanOrEqual(r.end.radii);
    expect(r.end.fillOwn, "his own drink is kept").toBe(0.5);
    expect(r.end.fillServed, "the served drink is kept").toBe(0.5);
  });
});

// Move the original away, then back toward the spare twice. Between taps move only the body (G4)
// or turn the glass with Shift + wheel before sitting back (G5).
const onPurpose = (low: readonly [number, number], awayBy: readonly [number, number], inBy: readonly [number, number], turns = false) => {
  const n = served();
  const w = n.world;
  const home = [...n.at("glass.You")!.p] as Vec3;
  const A = tablePort.shape(w, n.id)!;
  const B = tablePort.shape(w, "glass.You")!;
  const up = (q: readonly number[]) => 1 - 2 * (q[0]! * q[0]! + q[2]! * q[2]!);
  const clinks: Record<string, string[]> = {};
  const others: string[] = [];
  const wristOf: Record<string, number> = {};
  const seen = { inside: 0, deepest: 0, at: "", least: Infinity };
  // Measure the distance between the two glass axes the same way as the table does.
  const gapOf: Record<string, number> = {};
  const axisOf = (t: { p: readonly number[]; q: readonly number[] }, half: number): Vec3[] => {
    const [x, y, z, ww] = t.q as [number, number, number, number];
    const u: Vec3 = [2 * (x * y - ww * z), 1 - 2 * (x * x + z * z), 2 * (y * z + ww * x)];
    return [-half, 0, half].map((k) => [t.p[0]! + u[0] * k, t.p[1]! + u[1] * k, t.p[2]! + u[2] * k] as Vec3);
  };
  let from: Vec3 | null = null;
  let shift = 0;
  const watched = (part: string, k: number) => {
    clinks[part] ??= [];
    for (let i = 0; i < k; i++) {
      n.read.wristMost = 0;
      n.step(1);
      wristOf[part] = Math.max(wristOf[part] ?? 0, n.read.wristMost);
      for (const row of w.things.happened) {
        const r = row as { id?: string; what: string; cue?: string; on?: string; speed?: number };
        if (!String(r.cue ?? "").includes("clink") || (r.id !== n.id && r.id !== "glass.You")) continue;
        const both = String(r.on ?? "") === n.id || String(r.on ?? "") === "glass.You";
        (both ? clinks[part]! : others).push(`${part}, tick ${w.tick}: ${r.id} on ${String(r.on ?? "")} at ${Number(r.speed).toFixed(3)} m/s`);
      }
      const a = n.at(n.id)!;
      const b = n.at("glass.You")!;
      const axes = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
      const dy = Math.abs(a.p[1] - b.p[1]);
      if (from) shift = Math.max(shift, dist(a.p, from));
      if (n.holder(n.id) === null || n.holder("glass.You") === null) continue;
      {
        let g = Infinity;
        for (const pa of axisOf(a, A.halfHeight - A.radius)) for (const pb of axisOf(b, B.halfHeight - B.radius)) g = Math.min(g, dist(pa, pb) - A.radius - B.radius);
        gapOf[part] = Math.min(gapOf[part] ?? Infinity, g);
      }
      if (from && dy < A.halfHeight + B.halfHeight) seen.least = Math.min(seen.least, axes - A.radius - B.radius);
      if (up(a.q) < 0.999 || up(b.q) < 0.999) continue;
      const deep = Math.min(A.radius + B.radius - axes, A.halfHeight + B.halfHeight - dy);
      if (deep <= 1e-6) continue;
      seen.inside++;
      if (deep > seen.deepest) {
        seen.deepest = deep;
        seen.at = `${part}, tick ${w.tick}: axes ${(axes * 1000).toFixed(2)} mm, heights ${(dy * 1000).toFixed(2)} mm apart`;
      }
    }
  };
  const felt = home[1] - B.halfHeight;
  const went = n.point([low[0], felt, low[1]], 24, () => watched("to a low place", 1));
  watched("to a low place", 120);
  n.key("switch", true);
  watched("Tab", 2);
  n.key("switch", false);
  watched("Tab", 10);
  n.key("lean", true);
  watched("E down", 60);
  const pointed = n.point(home, 24, () => watched("E down", 1));
  watched("E down", 10);
  n.down();
  for (let i = 0; i < 120 && n.holder("glass.You") === null; i++) watched("the press", 1);
  const took = n.holder("glass.You");
  watched("the press", 60);
  const l = [...n.at(n.id)!.p] as Vec3;
  const insideBefore = seen.inside;
  seen.inside = 0;
  seen.deepest = 0;
  seen.at = "";
  from = l;
  const away: Vec3 = [l[0] + awayBy[0], felt, l[2] + awayBy[1]];
  const into: Vec3 = [l[0] + inBy[0], felt, l[2] + inBy[1]];
  const wentAway = n.point(away, 24, () => watched("away", 1));
  watched("away", 60);
  const wentIn = n.point(into, 12, () => watched("the approach", 1));
  watched("the approach", 60);
  watched("it stands", 60);
  if (turns) {
    for (let i = 1; i <= 3; i++) {
      n.wheelTurn(1);
      watched(`turned ${i} on`, 60);
    }
    for (let i = 1; i <= 3; i++) {
      n.wheelTurn(-1);
      watched(`turned ${i} back`, 60);
    }
  }
  n.key("lean", false);
  watched("he sits back", 120);
  n.key("lean", true);
  watched("he leans in", 60);
  const wentAway2 = n.point(away, 24, () => watched("away again", 1));
  watched("away again", 60);
  const wentIn2 = n.point(into, 12, () => watched("the approach again", 1));
  watched("the approach again", 60);
  const wristMost = Math.max(...Object.values(wristOf));
  const count = (part: string) => (clinks[part] ?? []).length;
  return { took, count, clinks, others, seen, insideBefore, shift, wristMost, gapOf, pointer: [went, pointed, wentAway, wentIn, wentAway2, wentIn2] };
};
describe("two glasses, one in each hand: a clink on purpose (B12357, G4)", () => {
  let r: ReturnType<typeof onPurpose>;
  beforeAll(() => {
    r = onPurpose([0.16, 0.3], [-0.2, 0], [-0.05, 0]);
  }, 240_000);
  it("his own moved onto the latched glass: one clink, and the two tumblers are never inside each other", () => {
    expect(r.took, "the other hand took his own glass").not.toBeNull();
    expect(r.pointer, "every pointer place was on the picture").toEqual([true, true, true, true, true, true]);
    expect(r.insideBefore, "clear during pickup").toBe(0);
    expect(r.others).toEqual([]);
    expect(Object.values(r.clinks).flat()).toHaveLength(2);
    expect(r.count("the approach"), "one clink on the approach").toBe(1);
    expect(r.count("the approach again"), "one clink on the second approach").toBe(1);
    expect(r.seen.inside, "no tick with one tumbler inside the other").toBe(0);
  });
  it("none of itself: not while it stands there, not while he leans in and sits back with the pointer still", () => {
    expect(r.count("away") + r.count("it stands") + r.count("away again"), "none away or standing").toBe(0);
    expect(r.count("he sits back") + r.count("he leans in"), "none by the sit-back or the lean").toBe(0);
    expect(r.shift, "the latched glass is not moved (0.1 mm)").toBeLessThanOrEqual(1e-4);
    expect(r.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
  });
});
describe("two glasses: turn beside the latched glass with Shift + wheel (B12357, G5)", () => {
  let r: ReturnType<typeof onPurpose>;
  beforeAll(() => {
    r = onPurpose([0.16, 0.3], [-0.2, 0], [-0.05, 0], true);
  }, 240_000);
  it("turned three on and three back with the pointer still: the latched glass is not moved, no wrist past the arm, the vessels never in each other as the table reads them", () => {
    expect(r.took, "the other hand took his own glass").not.toBeNull();
    expect(r.shift, "the latched glass is not moved (0.1 mm)").toBeLessThanOrEqual(1e-4);
    expect(r.wristMost, "no wrist past the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
    const turns = Object.keys(r.gapOf).filter(k => k.startsWith("turned"));
    expect(turns).toHaveLength(6);
    expect(Math.min(...turns.map(k => r.gapOf[k]!)), "the glasses stay apart through all six turns").toBeGreaterThan(-1e-6);
  });
});
