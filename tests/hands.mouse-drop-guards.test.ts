// THE DROP INTO A GLASS BY THE MOUSE, ITS GUARDS (the lead's B8757, B8768). A quarter carried and let go with the
// pointer on a standing glass goes in (tests/hands.mouse-drop.test.ts). Here, the mouse and its keys alone:
// a glass held in his other hand is not dropped into; an action that breaks in while the hand is on its way (a new
// press and a drag, T, the switch key, a second up) does not stop the drop, does not make a second one and throws
// nothing; a key held from before (T down before the button's up and kept down) changes nothing; and the pointer
// on a man's glass, from the seat and leaned by E, never throws the quarter at the man behind it. Every bar is by
// ticks and the table's own rows; metres are printed as measures. The roll is bought by the press
// shop.buy:quarters (not by the house card's menu).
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
  const read = { wristMost: 0, stepMost: 0, wristAt: -1, wristNote: "" };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  /** Every row the table says of a thing, from the start. */
  const rows: { tick: number; id: string; what: string; on: string }[] = [];
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const h of world.things.happened as { what: string; id?: string; on?: string }[]) rows.push({ tick: world.tick, id: String(h.id), what: h.what, on: String(h.on ?? "") });
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        const far = dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
        if (far > read.wristMost) {
          read.wristMost = far;
          read.wristAt = world.tick;
          read.wristNote = `${side} hand, holds ${world.hands[side].holds}, head ${dist(head, seatHead).toFixed(3)} m from the seat's, lean ${JSON.stringify((world.hands[side].wrist as { lean?: number[] }).lean?.map((v) => +v.toFixed(3)) ?? null)}`;
        }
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
  return { world, id: id!, step, point, key, up, down, holder, at, headOf, uses, all, read, rows };
};

beforeAll(async () => {
  await readTheList();
});


/** A place on the leather at the player's right that is in the seat's picture, and one on the felt before him. */
const RAIL: Vec3 = [0.385, 0.76, 0.427];
const FELT: Vec3 = [0.05, 0.74, 0.3];
const f = (v: Readonly<Vec3>) => v.map((x) => x.toFixed(3)).join(", ");

/** The roll cracked on the rail by T, the nearest loose quarter taken by E and a press: he sits back with it carried. */
const withQuarter = () => {
  const n = served("quarters");
  n.point(RAIL, 30);
  n.step(30);
  n.key("tip", true);
  n.step(40);
  n.key("tip", false);
  n.step(60);
  n.up();
  n.step(60);
  const S = shoulderOf("right", config);
  const quarter = n.world.things.list.filter((t) => t.kind === "quarter").sort((a, b) => dist(a.p, S) - dist(b.p, S))[0];
  expect(quarter, "the roll cracked into loose quarters").toBeDefined();
  expect(n.point(quarter!.p, 24), "a quarter is in the picture").toBe(true);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  n.point(quarter!.p, 10);
  n.step(10);
  n.down();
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

/** What the table and the shop said of the quarter since row `r0` and shop event `e0`. */
const told = (n: ReturnType<typeof withQuarter>, r0: number, e0: number) => {
  const rows = n.rows.slice(r0).filter((r) => r.id === n.quarter);
  return {
    landed: rows.filter((r) => r.what === "landed").map((r) => r.on),
    hits: rows.filter((r) => r.what === "hit").map((r) => r.on),
    all: rows.map((r) => `${r.what} on ${r.on}`),
    heard: n.all().slice(e0),
  };
};
const tap = (n: ReturnType<typeof withQuarter>, what: MouseDo, ticks = 2) => {
  n.key(what, true);
  n.step(ticks);
  n.key(what, false);
};
const measures = (n: ReturnType<typeof withQuarter>) =>
  `wrist at most ${n.read.wristMost.toFixed(3)} m (arm ${ARM_M.toFixed(3)}; tick ${n.read.wristAt}, ${n.read.wristNote}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`;

describe("the drop into a glass by the mouse, its guards (B8757, B8768)", () => {
  it("his glass held in his other hand, the pointer on it, the button's up: not dropped into, laid as before", () => {
    const n = withQuarter();
    const other: HandSide = n.hand === "right" ? "left" : "right";
    // the switch key and the button's up: the quarter stays in its hand; E and a press on his glass: the other hand takes it
    tap(n, "switch");
    n.step(4);
    n.up();
    n.step(20);
    expect(n.holder(n.quarter), "the quarter stays in its hand").toBe(n.hand);
    expect(n.point(n.at("glass.You")!.p, 24)).toBe(true);
    n.step(10);
    n.key("lean", true);
    n.step(60);
    n.point(n.at("glass.You")!.p, 10);
    n.step(10);
    n.down();
    for (let i = 0; i < 120 && n.holder("glass.You") === null; i++) n.step(1);
    expect(n.holder("glass.You"), "the other hand took his glass").toBe(other);
    n.key("lean", false);
    n.step(90);
    tap(n, "switch");
    n.step(10);
    n.read.wristMost = 0;
    n.read.stepMost = 0;
    const held = n.at("glass.You")!;
    const seen = n.point(held.p, 20);
    n.step(20);
    const r0 = n.rows.length;
    const e0 = n.all().length;
    n.up();
    n.step(300);
    const t = told(n, r0, e0);
    const q = n.at(n.quarter);
    const g = n.at("glass.You")!;
    console.log(
      `MEASURED a quarter let go with the pointer on his glass held in the ${other} hand (in the picture ${seen}): rows ${t.all.join(", ") || "none"}; the glass counts ${g.data.quarters ?? 0}, the shop ${n.inGlass()}; ` +
        `the quarter ${q?.where} at (${q ? f(q.p) : ""}), in the ${n.holder(n.quarter)} hand; the glass ${g.where}, in the ${n.holder("glass.You")} hand; the shop heard ${t.heard.join(", ") || "nothing"}; ${measures(n)}`,
    );
    expect(t.landed.filter((on) => on.startsWith("glass."))).toEqual([]);
    expect(t.hits).toEqual([]);
    expect(Number(g.data.quarters ?? 0)).toBe(0);
    expect(n.inGlass()).toBe(0);
    expect(q?.where).toBe("table");
    expect(n.holder("glass.You"), "the glass stays in the hand that has it").toBe(other);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  for (const [name, act] of [
    ["a new press 8 ticks after the up, the pointer dragged to the felt, the button's up again", (n: ReturnType<typeof withQuarter>) => {
      n.step(8);
      n.down();
      n.point(FELT, 10);
      n.up();
    }],
    ["T, then the switch key, 8 ticks after the up", (n: ReturnType<typeof withQuarter>) => {
      n.step(8);
      tap(n, "tip", 10);
      tap(n, "switch");
    }],
    ["the button's up a second time 3 ticks after the first, and again when the quarter has landed", (n: ReturnType<typeof withQuarter>) => {
      n.step(3);
      n.up();
      n.step(120);
      n.up();
    }],
  ] as const) {
    it(`the hand on its way to his glass, ${name}: the quarter lands in the glass once, nothing is thrown, no hand ends with a thing`, () => {
      const n = withQuarter();
      const g = n.at("glass.You")!;
      const was: Vec3 = [g.p[0], g.p[1], g.p[2]];
      expect(n.point(mouth(g), 30)).toBe(true);
      n.step(30);
      const r0 = n.rows.length;
      const e0 = n.all().length;
      n.up();
      act(n);
      n.step(300);
      const t = told(n, r0, e0);
      const now = n.at("glass.You")!;
      console.log(`MEASURED ${name}: rows ${t.all.join(", ") || "none"}; the glass counts ${now.data.quarters ?? 0}, the shop ${n.inGlass()}; the glass moved ${(dist(was, now.p) * 1000).toFixed(1)} mm, ${now.where}; hands hold ${n.world.hands.left.holds} / ${n.world.hands.right.holds}; the shop heard ${t.heard.join(", ") || "nothing"}; ${measures(n)}`);
      expect(t.landed).toEqual(["glass.You"]);
      expect(t.hits).toEqual([]);
      expect(Number(now.data.quarters)).toBe(1);
      expect(n.inGlass()).toBe(1);
      expect(dist(was, now.p)).toBeLessThan(0.001);
      expect(now.where).toBe("table");
      expect(n.world.hands.left.holds === null && n.world.hands.right.holds === null, "in no hand").toBe(true);
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
    }, 300_000);
  }

  it("T held down from before the button's up and kept down: the quarter lands in his glass once all the same, the glass is not tipped", () => {
    const n = withQuarter();
    const g = n.at("glass.You")!;
    const was: Vec3 = [g.p[0], g.p[1], g.p[2]];
    expect(n.point(mouth(g), 30)).toBe(true);
    n.step(10);
    n.key("tip", true);
    n.step(20);
    const r0 = n.rows.length;
    const e0 = n.all().length;
    n.up();
    n.step(300);
    n.key("tip", false);
    n.step(30);
    const t = told(n, r0, e0);
    const now = n.at("glass.You")!;
    console.log(`MEASURED T held from 20 ticks before the up to 300 after: rows ${t.all.join(", ") || "none"}; the glass counts ${now.data.quarters ?? 0}, the shop ${n.inGlass()}; the glass moved ${(dist(was, now.p) * 1000).toFixed(1)} mm, ${now.where}; the quarter ${n.at(n.quarter)?.where} in the ${n.holder(n.quarter)} hand; the shop heard ${t.heard.join(", ") || "nothing"}; ${measures(n)}`);
    expect(t.hits).toEqual([]);
    expect(t.landed).toEqual(["glass.You"]);
    expect(Number(now.data.quarters)).toBe(1);
    expect(dist(was, now.p)).toBeLessThan(0.001);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    for (const leaned of [false, true]) {
      it(`the pointer on ${man}'s glass${leaned ? ", leaned by E" : " from the seat"}, the button's up: the quarter is not thrown at the man behind it and his glass is not moved`, () => {
        const n = withQuarter();
        const g = n.at(`glass.${man}`)!;
        const was: Vec3 = [g.p[0], g.p[1], g.p[2]];
        expect(n.point(mouth(g), 30), "the glass is in the picture").toBe(true);
        n.step(10);
        if (leaned) {
          n.key("lean", true);
          n.step(60);
          n.point(mouth(g), 12);
        }
        n.step(20);
        const r0 = n.rows.length;
        const e0 = n.all().length;
        n.up();
        let fastest = 0;
        for (let i = 0; i < 300; i++) {
          n.step(1);
          const q = n.at(n.quarter);
          if (q && q.where !== "hand" && q.where !== "away") fastest = Math.max(fastest, Math.hypot(q.v[0], q.v[1], q.v[2]));
        }
        if (leaned) n.key("lean", false);
        n.step(90);
        const t = told(n, r0, e0);
        const q = n.at(n.quarter);
        const now = n.at(`glass.${man}`)!;
        console.log(
          `MEASURED the pointer on glass.${man}${leaned ? ", E" : ""}: rows ${t.all.join(", ") || "none"}; the glass counts ${now.data.quarters ?? 0}, the shop ${n.inGlass()}; the quarter ${q?.where} at (${q ? f(q.p) : ""}), fastest free ${fastest.toFixed(2)} m/s, ` +
            `${q ? dist(q.p, n.headOf(man)).toFixed(3) : "?"} m from his head at the end; the glass moved ${(dist(was, now.p) * 1000).toFixed(1)} mm; the shop heard ${t.heard.join(", ") || "nothing"}; ${measures(n)}`,
        );
        expect(t.hits, "nothing hit a man").toEqual([]);
        expect(t.heard.filter((e) => e.startsWith("hands.")), "the shop heard no throw").toEqual([]);
        expect(dist(was, now.p)).toBeLessThan(0.001);
        expect(t.landed.filter((on) => on.startsWith("glass.") && on !== `glass.${man}`)).toEqual([]);
        expect(Number(now.data.quarters ?? 0)).toBe(t.landed.includes(`glass.${man}`) ? 1 : 0);
        expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
      }, 300_000);
    }
  }
});
