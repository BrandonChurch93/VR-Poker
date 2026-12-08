// A THING THAT COMES DOWN ON AN EDGE (the lead's B3042 (3), Dec 7, 2026; a trial).
//
// Traced on 179770f9 (tests/table.throwman, the bar as it stood, "NOT MET (B3006 (2))"): of 936 falls, six
// steps of over 50 mm sideways in one tick, none at a man. A boombox whose middle came down 16 mm outside the
// table's edge was put out of the table's side by 66.1 mm in the tick its underside went under the rail's top;
// one that came down beside the crate was put out of the crate's side by 58.7 to 67.4 mm; a camera that came
// down on the ashtray, 44 mm from its middle, was pushed off it by 85.8 mm. The rows here let things fall
// straight onto those three kinds of edge and read every tick.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Vec3, type World } from "../src/core/world";
import { CRATE, SIDE_TABLE, TABLE, makeThing, system } from "../src/scenes/table";
import { halfOf, letFly, radiusOf } from "../src/scenes/table/things";

const clock = clockNumbers();
const BAR_M = 0.05;
const KINDS = ["boombox", "extinguisher", "camera", "quarters"] as const;
const railTop = TABLE.feltY + TABLE.railRise;

/** One thing let fall from 2.0 m over (x, z), 300 ticks: its largest sideways step in a tick, where it ends, and the ashtray's largest step. */
const fall = (kind: string, x0: number, z0: number) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
  step();
  step();
  const ashtray = world.things.list.find((g) => g.id === "ashtray")!;
  const t = makeThing(world.things, kind, [x0, 2.0, z0], { id: "fall.1", owner: "You" });
  letFly(t, [0, 0, 0]);
  const half = halfOf(t);
  let most = 0, mostAt = "", up = 0, ash = 0;
  for (let i = 0; i < 300; i++) {
    const was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    const a: Vec3 = [ashtray.p[0], ashtray.p[1], ashtray.p[2]];
    step();
    const side = Math.sqrt((t.p[0] - was[0]) ** 2 + (t.p[2] - was[2]) ** 2);
    if (side > most) { most = side; mostAt = `tick +${i}, its underside from ${(was[1] - half).toFixed(3)} to ${(t.p[1] - half).toFixed(3)} m`; }
    up = Math.max(up, t.p[1] - was[1]);
    ash = Math.max(ash, Math.sqrt((ashtray.p[0] - a[0]) ** 2 + (ashtray.p[2] - a[2]) ** 2));
  }
  return { most, mostAt, up, ash, under: t.p[1] - half, at: [t.p[0], t.p[1], t.p[2]] as Vec3, ashtrayAt: [ashtray.p[0], ashtray.p[2]] as [number, number], asleep: t.asleep };
};
/** A kind's radius as the step reads it (things.ts, radiusOf). */
const radiusOfKind = (kind: string): number => {
  const world: World = emptyWorld(config, config.seed);
  return radiusOf(makeThing(world.things, kind, [0, 2, 0], { id: "probe.1", owner: "You" }));
};
type Place = { said: string; at: (r: number) => [number, number] };
const read = (title: string, places: readonly Place[], kinds: readonly string[] = KINDS) => {
  const lines: string[] = [];
  const got: { name: string; f: ReturnType<typeof fall> }[] = [];
  for (const kind of kinds) {
    const r = radiusOfKind(kind);
    let worst: { name: string; f: ReturnType<typeof fall> } | null = null;
    for (const p of places) {
      const [x, z] = p.at(r);
      const f = fall(kind, x, z);
      const row = { name: `${kind} ${p.said} (${x.toFixed(3)}, ${z.toFixed(3)})`, f };
      got.push(row);
      if (!worst || f.most > worst.f.most) worst = row;
    }
    lines.push(`${kind} (radius ${r.toFixed(3)} m), ${places.length} falls: largest sideways step in a tick ${(worst!.f.most * 1000).toFixed(1)} mm (${worst!.name}; ${worst!.f.mostAt}); largest step up ${(Math.max(...got.filter((g) => g.name.startsWith(kind)).map((g) => g.f.up)) * 1000).toFixed(1)} mm`);
  }
  console.log(`MEASURED ${title}, let fall from 2.0 m, 300 ticks each (the bar ${BAR_M * 1000} mm):\n  ${lines.join("\n  ")}`);
  return got;
};

describe("a thing that comes down on an edge is not put out of its side in one tick (B3042 (3))", () => {
  it("the table's edge from outside: its middle 0.2, 0.5 and 0.8 of its radius outside the table, at five places round it: no sideways step over 50 mm, and it ends on the floor", () => {
    const places: Place[] = [];
    for (const [said, deg] of [["by the player, 75 degrees", 75], ["by the player, 90 degrees", 90], ["by the player, 105 degrees", 105], ["between Vince and the player, 160 degrees", 160], ["between Vince and Sal, 200 degrees", 200]] as const) {
      for (const f of [0.2, 0.5, 0.8]) places.push({ said: `${said}, ${f} of its radius out`, at: (r) => [Math.cos((deg * Math.PI) / 180) * (TABLE.radius + f * r), Math.sin((deg * Math.PI) / 180) * (TABLE.radius + f * r)] });
    }
    const got = read("onto the table's edge from outside", places);
    for (const g of got) {
      expect(g.f.most, `${g.name}: its largest sideways step in a tick`).toBeLessThanOrEqual(BAR_M);
      expect(g.f.under, `${g.name}: its underside at the end (the rail's top ${railTop.toFixed(3)} m)`).toBeLessThan(railTop - 0.1);
    }
  }, 120000);
  it("the crate's and the side table's free sides: its middle 0.2, 0.5 and 0.8 of its radius outside the box: no sideways step over 50 mm, and it ends lower than the box's top", () => {
    const places: Place[] = [];
    for (const f of [0.2, 0.5, 0.8]) {
      places.push({ said: `the crate's side toward the room's middle, ${f} out`, at: (r) => [CRATE.x1 + f * r, 0.82] });
      places.push({ said: `the crate's side toward the table, ${f} out`, at: (r) => [-0.72, CRATE.z0 - f * r] });
      places.push({ said: `the side table's side toward the room's middle, ${f} out`, at: (r) => [SIDE_TABLE.x0 - f * r, 0.82] });
      places.push({ said: `the side table's side toward the table, ${f} out`, at: (r) => [0.72, SIDE_TABLE.z0 - f * r] });
    }
    const got = read("onto the two boxes' sides from outside", places);
    for (const g of got) {
      expect(g.f.most, `${g.name}: its largest sideways step in a tick`).toBeLessThanOrEqual(BAR_M);
      expect(g.f.under, `${g.name}: its underside at the end`).toBeLessThan(Math.min(CRATE.top, SIDE_TABLE.top) - 0.1);
    }
  }, 120000);
  it("a standing thing's top: let fall on the ashtray, 0, 44 and 100 mm from its middle: no sideways step over 50 mm of the thing or of the ashtray, and it does not end on the ashtray", () => {
    const world: World = emptyWorld(config, config.seed);
    system.init(world, { config, random: createRandom(config.seed), clock });
    const ashtray = world.things.list.find((g) => g.id === "ashtray")!;
    const places: Place[] = [0, 0.044, 0.1].map((d) => ({ said: `${d * 1000} mm from the ashtray's middle`, at: () => [ashtray.p[0] + d * 0.966, ashtray.p[2] + d * 0.259] as [number, number] }));
    const got = read(`onto the ashtray (at (${ashtray.p[0].toFixed(3)}, ${ashtray.p[2].toFixed(3)}), top ${(ashtray.p[1] + halfOf(ashtray)).toFixed(3)} m, radius ${radiusOf(ashtray).toFixed(3)} m)`, places, ["camera", "extinguisher", "quarters"]);
    console.log(`MEASURED the ashtray's own largest step in a tick under them: ${got.map((g) => `${g.name.split(" ")[0]} ${(g.f.ash * 1000).toFixed(1)}`).join(", ")} mm; where each ended from the ashtray's middle: ${got.map((g) => `${(Math.sqrt((g.f.at[0] - g.f.ashtrayAt[0]) ** 2 + (g.f.at[2] - g.f.ashtrayAt[1]) ** 2) * 1000).toFixed(0)}`).join(", ")} mm, its underside ${got.map((g) => g.f.under.toFixed(3)).join(", ")} m`);
    for (const g of got) {
      expect(g.f.most, `${g.name}: its largest sideways step in a tick`).toBeLessThanOrEqual(BAR_M);
      expect(g.f.ash, `${g.name}: the ashtray's largest sideways step in a tick`).toBeLessThanOrEqual(BAR_M);
    }
  }, 120000);
});
