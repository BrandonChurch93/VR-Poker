// A PEANUT DROPPED INTO HIS OWN STANDING GLASS BY THE MOUSE ALONE (the lead's B8757, B8768; kit/13-SHOP.md, section
// 5). The table takes a free peanut that comes down inside the mouth of a glass that stands open
// (src/scenes/table/peanut.ts, IN A GLASS). The mouse: the eyes turned to the bowl by a press on empty space and a
// drag, E, a press in the bowl takes one peanut; it is laid on the felt, the eyes turned back, the peanut taken
// again by a press (the seat's own picture, no lean). Carried, the pointer on the mouth of his own glass, the
// button's up: the hand lifts it clear of the rim, carries it over the rim's middle and lets it go at rest
// (src/hands/sources/mouse.ts, DROP_IN); the table's own rule does the rest. Nothing is bought, no T, no man is
// hit and the shop hears no throw. Every bar is by ticks and the table's own rows; metres are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { DROPPED_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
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

const f = (v: readonly number[]) => v.map((x) => x.toFixed(3)).join(", ");
const mouth = (g: { p: readonly number[] }): Vec3 => [g.p[0]!, g.p[1]! + 0.05, g.p[2]!];
/** A peanut taken, laid on the felt, the eyes turned back, taken again: carried, the picture the seat's own. */
const withNut = () => {
  const n = seat();
  const nut = n.takeNut();
  expect(nut).not.toBeNull();
  const felt: Vec3 = [0.18, tablePort.layout(n.world).feltY, 0.4];
  expect(n.point(felt, 30)).toBe(true);
  n.step(30);
  n.letGo(nut!, null, 120);
  const lay: Vec3 = [...n.at(nut!)!.p] as Vec3;
  expect(n.look(-LOOK)).toBe(true);
  expect(n.point(lay, 24)).toBe(true);
  n.step(10);
  n.down();
  for (let i = 0; i < 120 && n.holder(nut!) === null; i++) n.step(1);
  expect(n.holder(nut!)).not.toBeNull();
  n.step(40);
  n.read.wristMost = 0;
  n.read.stepMost = 0;
  const rows: string[] = [];
  const stepR = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.step(1);
      for (const h of n.world.things.happened as { what: string; id?: string; on?: string }[]) if (h.id === nut) rows.push(`${h.what} on ${h.on}`);
    }
  };
  return { ...n, nut: nut!, rows, stepR };
};
describe("a peanut is dropped into his own glass by the mouse alone (B8757, B8768; kit/13, section 5)", () => {
  it("a peanut is one of the kinds that are dropped in", () => {
    expect(DROPPED_KINDS).toContain("peanut");
  });

  it("carried, the pointer on the mouth of his own standing glass, the button's up: the table says it landed in that glass, the glass counts one peanut and has not moved, no man is hit, the wrist on the arm", () => {
    const n = withNut();
    const g = n.at("glass.You");
    expect(g, "his own glass").toBeDefined();
    expect(g!.where).toBe("table");
    const was: Vec3 = [g!.p[0], g!.p[1], g!.p[2]];
    const before = Number(g!.data.peanuts ?? 0);
    const heard0 = n.all().length;
    expect(n.point(mouth(g!), 30), "the mouth of his glass is in the seat's picture").toBe(true);
    n.step(30);
    const t0 = n.world.tick;
    n.up();
    let left = -1;
    let landed = -1;
    for (let i = 1; i <= 300; i++) {
      n.stepR(1);
      if (left < 0 && n.holder(n.nut) === null) left = i;
      if (landed < 0 && n.rows.some((r) => r.startsWith("landed on glass."))) landed = n.world.tick - t0;
    }
    const now = n.at("glass.You")!;
    const heard = n.all().slice(heard0);
    console.log(
      `MEASURED a peanut dropped in his own glass: left the hand ${left} ticks after the up, landed ${landed} ticks after it; rows ${n.rows.join(", ") || "none"}; ` +
        `the glass counts ${before} then ${now.data.peanuts}; the glass from (${f(was)}) to (${f(now.p)}), ${(dist(was, now.p) * 1000).toFixed(1)} mm, ${now.where}; ` +
        `the peanut is ${n.at(n.nut)?.where}; the shop heard ${heard.join(", ") || "nothing"}; wrist at most ${n.read.wristMost.toFixed(3)} m (arm ${ARM_M.toFixed(3)}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`,
    );
    expect(left, "the hand let it go").toBeGreaterThan(0);
    expect(n.rows.filter((r) => r.startsWith("landed"))).toEqual(["landed on glass.You"]);
    expect(n.rows.filter((r) => r.startsWith("hit"))).toEqual([]);
    expect(Number(now.data.peanuts)).toBe(before + 1);
    expect(n.at(n.nut)?.where).toBe("away");
    expect(dist(was, now.p)).toBeLessThan(0.001);
    expect(now.where).toBe("table");
    expect(n.world.hands.left.holds === null && n.world.hands.right.holds === null, "in no hand").toBe(true);
    expect(heard.filter((e) => e.startsWith("hands.peanut")), "the shop heard no throw").toEqual([]);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the pointer on the open felt, the button's up: laid as before, no glass counts it", () => {
    const n = withNut();
    const counts = () => n.world.things.list.filter((t) => t.kind === "glass").map((t) => Number(t.data.peanuts ?? 0)).reduce((a, b) => a + b, 0);
    const before = counts();
    expect(n.point([0.05, tablePort.layout(n.world).feltY, 0.3], 30)).toBe(true);
    n.step(30);
    n.up();
    n.stepR(300);
    const q = n.at(n.nut)!;
    console.log(`MEASURED a peanut let go over the felt: at (${f(q.p)}) ${q.where}; rows ${n.rows.join(", ") || "none"}; glasses count ${before} then ${counts()}`);
    expect(q.where).toBe("table");
    expect(n.rows.filter((r) => r.startsWith("landed on glass."))).toEqual([]);
    expect(counts()).toBe(before);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);
});
