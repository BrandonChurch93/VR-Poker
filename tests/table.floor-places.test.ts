// The floor's places (ruling B719, 4; src/scenes/table/landing.ts, `floorLanding`).
// Every thing that goes by the floor has a place of its own: no two outlines meet, and none is inside the
// player's chair, a man's legs or chair, the table's leg, the side table, the crate or a wall. Held for the
// 21 things of one of everything on the menu (the economy test's night: 18 orders, three darts, two dice)
// and for nine orders of each one kind.
//
// The boxes below are this file's own, MEASURED on the built room from above (rough tier, every shape lower
// than 0.5 m, on a 1 cm grid, Dec 5, 2026), not read from landing.ts: so a number changed there is caught here.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type ThingsSlice } from "../src/core/world";
import {
  BOUGHT, LANDING, SEATS, TABLE, comesOutAt, footprintOf, gapBetween, hullOf, kindOf, landingQ, makeThing, memberStep, orderChoice, orderKind, setPictureT, shapeAt,
  type Flat,
} from "../src/scenes/table";
import { FLOOR, floorLanding } from "../src/scenes/table/landing";
import { hold, release, releaseTo } from "../src/scenes/table/queries";
import { layAt, stepFreeThings } from "../src/scenes/table/things";
import { takeAway } from "../src/scenes/table/bought";
import { solids } from "../src/scenes/room/solids";

const ITEMS = Object.keys(BOUGHT);
const rect = (x0: number, x1: number, z0: number, z1: number): Flat[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number): Flat[] => Array.from({ length: 32 }, (_, i): Flat => [(r / Math.cos(Math.PI / 32)) * Math.cos((i / 32) * Math.PI * 2), (r / Math.cos(Math.PI / 32)) * Math.sin((i / 32) * Math.PI * 2)]);
/** What stands on the floor, as measured: nothing bought may meet any of these. */
const STANDS: Record<string, Flat[]> = {
  "the player's chair": rect(-0.22, 0.22, 0.68, 1.11),
  "the side table": rect(0.48, 0.91, 0.6, 1.02),
  "the crate": rect(-0.97, -0.43, 0.61, 1.02),
  "Donnie's legs and chair": rect(0.29, 1.07, -0.26, 0.26),
  "Vince's legs and chair": rect(-1.07, -0.26, -0.26, 0.26),
  "Sal's legs and chair": rect(-0.4, 0.4, -1.07, -0.26),
  "the table's leg": round(0.42),
  "the left wall": rect(-3, -1.27, -3, 3),
  "the wall behind the player": rect(-3, 3, 1.9, 3),
};
// The room's own big things and walls (kegs, crates, the walls' boxes), seen from above, where they reach the floor's first half metre.
for (const s of solids) if ((s.kind === "big" || s.kind === "wall") && s.min[1] < 0.5) STANDS[`the room's ${s.id}`] = rect(s.min[0], s.max[0], s.min[2], s.max[2]);

const emptyThings = (): ThingsSlice => emptyWorld(config, config.seed).things;
/** Sends one order by the floor as the list lies and lays its things where they land. Returns them and whether the way was clear. */
const byFloor = (things: ThingsSlice, item: string, uid: string): { made: Thing[]; wayClear: boolean } => {
  const group = orderKind(item)!;
  const l = floorLanding(group, things.list);
  expect(l.on).toBe("floor");
  const lying = things.list.filter((t) => t.where === "floor").map(footprintOf);
  const out = comesOutAt(group, l.at);
  const way = hullOf([...shapeAt(group, out[0], out[1], l.yaw), ...shapeAt(group, l.at[0], l.at[1], l.yaw)]);
  const wayClear = [...lying, ...Object.values(STANDS)].every((p) => gapBetween(way, p) > 0);
  const row = BOUGHT[item];
  const made: Thing[] = [];
  for (let n = 0; n < row.count; n++) {
    const step = memberStep(item, n, l.yaw);
    const t = makeThing(things, row.kind, [l.at[0] + step[0], kindOf(row.kind).size[1] / 2, l.at[1] + step[1]], { id: `${uid}.${n}`, q: landingQ(l.yaw), owner: "You", where: "floor", data: { bought: uid, item } });
    made.push(t);
  }
  return { made, wayClear };
};
/** No two of the things on the floor meet, and none meets anything that stands there. */
const holds = (things: ThingsSlice, label: string) => {
  const lying = things.list.filter((t) => t.where === "floor");
  const shapes = lying.map(footprintOf);
  for (let i = 0; i < lying.length; i++) {
    for (let j = i + 1; j < lying.length; j++) {
      const same = lying[i].data?.bought === lying[j].data?.bought;
      // Things of one order stand side by side as the table sets them (SERVE.besideM); of two orders, LANDING.clearM apart.
      expect(gapBetween(shapes[i], shapes[j]), `${label}: ${lying[i].id} and ${lying[j].id}`).toBeGreaterThan(same ? 0 : LANDING.clearM - 1e-9);
    }
    for (const [name, poly] of Object.entries(STANDS)) expect(gapBetween(shapes[i], poly), `${label}: ${lying[i].id} and ${name}`).toBeGreaterThan(0);
    // Not under the table's top: seen from the seat.
    for (const p of shapes[i]) expect(Math.hypot(p[0], p[1]), `${label}: ${lying[i].id} under the table`).toBeGreaterThan(TABLE.radius);
  }
};

describe("the floor's places", () => {
  it("the first thing by the floor stands where it always did: beside the chair, on the player's right", () => {
    for (const item of ITEMS) {
      const l = floorLanding(orderKind(item)!, []);
      expect(l.at, item).toEqual([LANDING.floorAt[0], LANDING.floorAt[1]]);
      expect(l.gap, item).toBeGreaterThan(0);
    }
    const l = floorLanding(kindOf("boombox"));
    expect(l.yaw).toBeCloseTo(Math.PI / 2, 9);
  });

  it("the chair's box in landing.ts holds the chair as measured, and the floor's bounds are inside the room", () => {
    expect(FLOOR.chair.x0).toBeLessThanOrEqual(-0.22);
    expect(FLOOR.chair.x1).toBeGreaterThanOrEqual(0.22);
    expect(FLOOR.chair.z0).toBeLessThanOrEqual(0.68);
    expect(FLOOR.chair.z1).toBeGreaterThanOrEqual(1.11);
    expect(FLOOR.x0).toBeGreaterThan(-1.27);
    expect(FLOOR.z0).toBeGreaterThan(0.26);
    expect(FLOOR.z1).toBeLessThan(1.9);
    expect(SEATS.You.at[1]).toBeGreaterThan(FLOOR.chair.z0);
  });

  it("one of everything on the menu, each sent by the floor (18 orders, 21 things): no two meet, none is in anything", () => {
    const things = emptyThings();
    let clearWays = 0;
    ITEMS.forEach((item, n) => { if (byFloor(things, item, `bought.${n + 1}`).wayClear) clearWays++; });
    expect(things.list.filter((t) => t.where === "floor").length).toBe(21);
    holds(things, "one of everything");
    // MEASURED Dec 5, 2026: 14 of the 18 orders come by a clear way; the rest cross something that stands or lies there.
    expect(clearWays).toBeGreaterThanOrEqual(1);
  });

  it.each(ITEMS)("nine orders of %s by the floor: no two meet, none is in anything", (item) => {
    const things = emptyThings();
    let clearWays = 0;
    for (let n = 0; n < 9; n++) {
      const sent = byFloor(things, item, `bought.${n + 1}`);
      if (sent.wayClear) clearWays++;
      if (n === 0) expect(sent.wayClear, `${item}: the first one's way`).toBe(true);
    }
    expect(things.list.filter((t) => t.where === "floor").length).toBe(9 * BOUGHT[item].count);
    holds(things, `nine of ${item}`);
    // The first of them always comes by a clear way. MEASURED Dec 5, 2026: nine of nine for 13 of the 18 orders; boombox 3,
    // extinguisher 5, peanuts 6, camera 7, firecrackers 8: the others cross the chair, the side table or a thing lying there.
    expect(clearWays).toBeGreaterThanOrEqual(1);
  });

  it("the game's own choice on T's table, one of everything in the menu's order: what goes by the floor has its own place", () => {
    const things = emptyThings();
    setPictureT(things);
    const floored: string[] = [];
    ITEMS.forEach((item, n) => {
      const choice = orderChoice(things.list, item)!;
      if (choice.landing.on === "floor") {
        floored.push(item);
        byFloor(things, item, `bought.${n + 1}`);
      } else {
        const row = BOUGHT[item];
        for (let m = 0; m < row.count; m++) {
          const step = memberStep(item, m, choice.landing.yaw);
          makeThing(things, row.kind, [choice.landing.at[0] + step[0], TABLE.feltY + kindOf(row.kind).size[1] / 2, choice.landing.at[1] + step[1]], { id: `bought.${n + 1}.${m}`, q: landingQ(choice.landing.yaw), owner: "You", where: "table", data: { bought: `bought.${n + 1}`, item } });
        }
      }
    });
    expect(floored).toContain("boombox");
    holds(things, "the game's choice");
  });

  it("a thing on its way by the floor keeps its place: the next order does not take it", () => {
    const things = emptyThings();
    const first = floorLanding(kindOf("boombox"), things.list);
    const t = makeThing(things, "boombox", [0.2, kindOf("boombox").size[1] / 2, 0.5], { id: "bought.1", q: landingQ(first.yaw), owner: "You", where: "away", data: { bought: "bought.1", item: "boombox", path: true, toX: first.at[0], toZ: first.at[1] } });
    const second = floorLanding(kindOf("boombox"), things.list);
    expect(gapBetween(shapeAt(kindOf("boombox"), first.at[0], first.at[1], first.yaw), shapeAt(kindOf("boombox"), second.at[0], second.at[1], second.yaw))).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
    expect(t.where).toBe("away");
  });

  it("a second delivery keeps clear through a turn, a drop and a mid-air regrip", () => {
    const things = emptyThings();
    const box = kindOf("boombox");
    const first = floorLanding(box);
    const [t] = byFloor(things, "boombox", "bought.1").made;
    const original = footprintOf(t);
    const next = floorLanding(box, things.list);
    expect(next.at).not.toEqual(first.at);
    const grip = { p: [first.at[0], 0.46, first.at[1]] as Thing["p"], q: landingQ(0) };
    const check = () => {
      const before = JSON.stringify(things.list);
      expect(floorLanding(box, things.list)).toEqual(next);
      expect(JSON.stringify(things.list)).toEqual(before);
    };
    expect(hold(things, t.id, "right", grip)).toBe(true);
    check();
    expect(releaseTo(things, t.id, [NaN, 0])).toBe(false);
    check();
    release(things, t.id, [0, 0, 0]);
    expect(t.where).toBe("air");
    check();
    expect(hold(things, t.id, "left", { ...grip, q: landingQ(first.yaw) })).toBe(true);
    check();
    const [second] = byFloor(things, "boombox", "bought.2").made;
    expect(gapBetween(original, footprintOf(second))).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
    release(things, t.id, [0, 0, 0]);
    const clock = clockNumbers();
    for (let tick = 0; tick < 180 && !t.asleep; tick++) stepFreeThings(things, clock, tick);
    expect(t.where).toBe("floor");
    expect(t.asleep).toBe(true);
    expect(gapBetween(footprintOf(t), footprintOf(second))).toBeGreaterThan(0);
    expect(t.data).not.toHaveProperty("floorFromX0");
  });

  it("saves the actual pickup outline, not the delivery target or the turn in the hand", () => {
    const things = emptyThings();
    const [t] = byFloor(things, "boombox", "bought.1").made;
    // The box has been set down elsewhere since its delivery.
    t.data.toX = t.p[0];
    t.data.toZ = t.p[2];
    t.p[0] = LANDING.floorLeftAt[0];
    t.p[2] = LANDING.floorLeftAt[1];
    t.q = landingQ(Math.PI / 2);
    const actual = footprintOf(t);
    const kind = kindOf("boombox");
    const right = byFloor(things, "boombox", "bought.2").made[0];
    expect(right.p[0]).toBe(LANDING.floorAt[0]);
    const expected = floorLanding(kind, things.list);
    expect(hold(things, t.id, "left", { p: [0, 1.1, 0.2], q: landingQ(0) })).toBe(true);
    expect(floorLanding(kind, things.list)).toEqual(expected);
    expect(t.data.floorFromX0).toBe(Math.min(...actual.map(p => p[0])));
    expect(t.data.floorFromZ1).toBe(Math.max(...actual.map(p => p[1])));
    expect(releaseTo(things, t.id, [0, 0.24])).toBe(true);
    expect(t.data).not.toHaveProperty("floorFromX0");
    expect(floorLanding(kind, things.list)).toEqual(floorLanding(kind, [right]));
  });

  it("a new landing or removal frees the old place and leaves no reservation behind", () => {
    const things = emptyThings();
    const [t] = byFloor(things, "boombox", "bought.1").made;
    const box = kindOf("boombox");
    const grip = { p: [0, 1, 0.3] as Thing["p"], q: landingQ(0) };
    expect(hold(things, t.id, "right", grip)).toBe(true);
    layAt(things, t, LANDING.floorLeftAt[0], LANDING.floorLeftAt[1], landingQ(Math.PI / 2));
    expect(t.data).not.toHaveProperty("floorFromX0");
    expect(floorLanding(box, things.list).at).toEqual(floorLanding(box).at);
    expect(hold(things, t.id, "right", grip)).toBe(true);
    expect(t.data).toHaveProperty("floorFromX0");
    takeAway(t);
    expect(t.where).toBe("away");
    expect(Object.keys(t.data).filter(k => k.startsWith("floorFrom"))).toEqual([]);
    expect(floorLanding(box, things.list)).toEqual(floorLanding(box));
  });

  it("the choice writes nothing and is the same for the same list", () => {
    const things = emptyThings();
    for (let n = 0; n < 5; n++) byFloor(things, "boombox", `bought.${n + 1}`);
    const before = JSON.stringify(things.list);
    const a = floorLanding(kindOf("extinguisher"), things.list);
    const b = floorLanding(kindOf("extinguisher"), things.list);
    expect(JSON.stringify(things.list)).toBe(before);
    expect(a).toEqual(b);
  });
});
