// WHAT A BANG ON THE FELT KICKS, THE SHOP'S HALF (src/shop/jolt.ts; kit/13-SHOP.md, section 5: the string "Cards and
// money near it jump", the rocket "skitters across the felt"; the lead's B8145 and B8161).
// The shop says rows of world.shop.jolt for ONE tick; the table kicks what lies near (its stepJolts, not read here).
// The night's row: night.later, seed 1987; the string is bought by the card's press and served by Sal, then lit by
// the use the hands' own lighting gives (tests/shop.by-hands.test.ts holds that the hands give it). Asserted by ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Vec3, World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { usePress } from "../src/shop/gags";
import { crackerJolt, JOLT, placeOfThing, rocketJolt, stringJolt, type JoltRow } from "../src/shop/jolt";
import { ROCKET_FLIGHT, rocketPoseAt, type ShopRocket } from "../src/shop/rocket";

describe("the rows by their own sums (no night)", () => {
  it("the string and one cracker: a row at the place given with the table's numbers; no place, no row", () => {
    expect(stringJolt([0.1, 0.77, 0.2])).toEqual({ p: [0.1, 0.77, 0.2], reachM: 0.25, mps: 1.2 });
    expect(crackerJolt([0.1, 0.77, 0.2])).toEqual({ p: [0.1, 0.77, 0.2], reachM: 0.1, mps: 0.6 });
    expect(stringJolt(null)).toBeNull();
    expect(crackerJolt(null)).toBeNull();
    expect(JOLT.string.mps).toBeGreaterThan(JOLT.rocket.mps);
    expect(JOLT.rocket.mps).toBeGreaterThan(JOLT.cracker.mps);
  });
  it("a thing's place: where it is; away, unknown or with no three finite numbers: none", () => {
    const world = { things: { list: [{ id: "a", where: "table", p: [1, 2, 3] }, { id: "b", where: "away", p: [1, 2, 3] }, { id: "c", where: "table", p: [1, Number.NaN, 3] }] } } as unknown as World;
    expect(placeOfThing(world, "a")).toEqual([1, 2, 3]);
    expect(placeOfThing(world, "b")).toBeNull();
    expect(placeOfThing(world, "c")).toBeNull();
    expect(placeOfThing(world, "d")).toBeNull();
    expect(placeOfThing(world, null)).toBeNull();
  });
  it("the rocket lit where it lies on the felt: a row 6, 12 and 18 ticks after the launch, where the shop shows it, and on no other tick; lit in a hand over the table: none", () => {
    const lying: ShopRocket = { thing: "bought.3", since: 1000, until: 1000 + ROCKET_FLIGHT.seconds * 60, from: { p: [0, TABLE.feltY + 0.011, 0.25], q: [0, 0.7071068, 0, 0.7071068] } };
    const rows: [number, JoltRow][] = [];
    for (let t = 990; t < 1200; t++) {
      const row = rocketJolt(lying, t, TABLE.feltY, TABLE.feltRadius);
      if (row !== null) rows.push([t, row]);
    }
    expect(rows.map(([t]) => t)).toEqual([1006, 1012, 1018]);
    for (const [t, row] of rows) {
      expect(row.p).toEqual(rocketPoseAt(lying, t).p);
      expect(row.reachM).toBe(0.12);
      expect(row.mps).toBe(0.8);
      expect(row.p[1] - TABLE.feltY).toBeLessThanOrEqual(JOLT.rocket.lowM);
    }
    const held: ShopRocket = { ...lying, from: { p: [0.3, TABLE.feltY + 0.4, 0.5], q: lying.from.q } };
    for (let t = 990; t < 1200; t++) expect(rocketJolt(held, t, TABLE.feltY, TABLE.feltRadius)).toBeNull();
    expect(rocketJolt(null, 1006, TABLE.feltY, TABLE.feltRadius)).toBeNull();
  });
});

describe("a real night: the string of firecrackers bought, served and lit", () => {
  it("on the tick it is lit world.shop.jolt holds one row at the string's own place, 0.25 m and 1.2 m/s; it is absent on every other tick of the night played", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const before = new Set(world.things.list.map((t) => t.id));
    let presses: string[] = ["shop.buy:firecrackers"];
    night.engine.step(1);
    night.setSource({ name: "scripted", at: (tick: number) => ({ ...night.engine.lastInputs!, tick, presses: presses.splice(0, presses.length) }) } as never);
    let id: string | null = null;
    const rows: { tick: number; jolt: JoltRow[] }[] = [];
    const read = () => {
      const jolt = world.shop.jolt;
      if (jolt !== undefined) rows.push({ tick: world.tick, jolt: jolt.map((r) => ({ ...r, p: [...r.p] as Vec3 })) });
    };
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      read();
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the firecrackers were not served in 2,400 ticks").not.toBeNull();
    for (let i = 0; i < 60; i++) {
      night.engine.step(1);
      read();
    }
    expect(rows).toEqual([]);
    const at = placeOfThing(world, id)!;
    presses = [usePress({ item: "firecrackers", kind: "light_string" })];
    const litFrom = world.tick;
    for (let i = 0; i < 240; i++) {
      night.engine.step(1);
      read();
    }
    expect(rows.length).toBe(1);
    expect(rows[0]!.jolt).toEqual([{ p: at, reachM: 0.25, mps: 1.2 }]);
    expect(rows[0]!.tick - litFrom).toBeLessThanOrEqual(2);
    expect(Math.hypot(at[0], at[2])).toBeLessThanOrEqual(TABLE.feltRadius);
    console.log(`MEASURE the string lit: the row on tick ${rows[0]!.tick} at (${at.map((x) => x.toFixed(3)).join(", ")})`);
  }, 60_000);
});
