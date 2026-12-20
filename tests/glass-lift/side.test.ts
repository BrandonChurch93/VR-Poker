import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { LANDING, SEATS, TABLE, halfOf, insideASolid, layAt, qOnItsSide, radiusOf, system, thingById } from "../../src/scenes/table";
import { glassDebris, glassReturnAt, stepGlassReturn } from "../../src/scenes/table/glass-return";

const clock = clockNumbers();

// A replacement and an unseen floor pickup use the same approach below the rail.
// Test that leg as well as the slide over the rail, even between consecutive poses.
for (const route of ["shards", "floor"] as const) {
  it.each(["Sal", "Vince", "Donnie"] as const)(`%s clears his seat and the rail returning a glass from ${route}`, man => {
    const w = emptyWorld(config, config.seed);
    system.init(w, { config, clock, random: createRandom(config.seed) });
    w.men[man].action = "idle";
    const g = thingById(w.things, "glass." + man)!;
    const home = [...g.p];
    g.data.tip = true;
    g.data.fill = 0;
    layAt(w.things, g, 0.56, 1.3, qOnItsSide(1));
    if (route === "shards") {
      g.where = "shards";
      g.data.broken = true;
    }
    const floor = [...g.p];
    const { at: [cx, cz], solidRadius } = SEATS[man];
    let previous: Vec3 | undefined, approach: Vec3 | undefined;
    for (let tick = 0; tick <= 29; tick++) {
      w.tick = tick;
      stepGlassReturn(w, g, tick, clock, true);
      if (tick < 10) {
        expect(g.p).toEqual(floor);
        if (tick === 9) approach = glassReturnAt(w.things, man, tick)!.at;
        continue;
      }
      expect(g.where).toBe(tick < 29 ? "man" : "table");
      if (tick === 10) {
        expect(glassReturnAt(w.things, man, tick)!.at).toEqual(approach);
        expect(g.p[1]).toBeLessThan(TABLE.feltY);
      }
      const r = radiusOf(g);
      expect(insideASolid(g.p, halfOf(g), r), `tick ${tick}`).toBeNull();
      const [x, y, z] = previous ?? g.p;
      const dx = g.p[0] - x, dz = g.p[2] - z;
      const d2 = dx * dx + dz * dz;
      const nearest = (px: number, pz: number) => {
        const u = d2 ? Math.max(0, Math.min(1, ((px - x) * dx + (pz - z) * dz) / d2)) : 0;
        return Math.hypot(x + u * dx - px, z + u * dz - pz);
      };
      const clearance = nearest(cx, cz) - solidRadius - r;
      expect(clearance).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
      expect(Math.hypot(dx, g.p[1] - y, dz)).toBeLessThan(0.05);
      if (Math.min(y, g.p[1]) - halfOf(g) < TABLE.feltY + TABLE.railRise) {
        const outer = Math.max(Math.hypot(x, z), Math.hypot(g.p[0], g.p[2])) + r;
        expect(outer < TABLE.feltRadius || nearest(0, 0) - r > TABLE.radius).toBe(true);
      }
      previous = [...g.p];
    }
    expect(g.p).toEqual(home);
    expect(g.data.fill).toBe(0);
    expect(glassDebris(g).map(d => d.p)).toEqual(route === "shards" ? [floor] : []);
    expect(w.things.happened.filter(e => e.id === g.id && e.what === "came_back")).toHaveLength(1);
  });
}
