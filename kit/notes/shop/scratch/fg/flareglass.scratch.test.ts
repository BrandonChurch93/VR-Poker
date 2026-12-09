// SCRATCH, not kept in tests/: the flare's box against the player's glass at tick 950 of gag.use.flare.strike.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Quat, Vec3 } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { flareTipOf } from "../src/shop/flare3d";

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const turn = (q: Quat, v: Vec3): Vec3 => { const u: Vec3 = [q[0], q[1], q[2]]; const c1 = cross(u, v); const c2 = cross(u, c1); return [v[0] + 2 * (q[3] * c1[0] + c2[0]), v[1] + 2 * (q[3] * c1[1] + c2[1]), v[2] + 2 * (q[3] * c1[2] + c2[2])]; };
const f = (v: readonly number[]) => v.map((n) => n.toFixed(4)).join(" ");

describe("scratch: the flare and the player's glass", () => {
  it("prints where they are", () => {
    for (const tick of [60, 600, 950, 1500]) {
      const night = startNight({ preset: "gag.use.flare.strike" });
      const w = night.engine.world;
      while (w.tick < tick) night.engine.step(1);
      const list = w.things.list;
      const flare = list.find((t) => t && t.kind === "flare" && t.where !== "away");
      const glass = list.find((t) => t && t.id === "glass.You");
      expect(glass).toBeTruthy();
      if (!flare || !glass) { console.log(`MEASURED tick ${w.tick}: no flare thing in the room`); continue; }
      const fs = KINDS.flare.size, gs = KINDS.glass.size;
      const R = gs[0] / 2, HH = gs[1] / 2;
      const gq: Quat = [-glass.q[0], -glass.q[1], -glass.q[2], glass.q[3]];
      let inside = 0, all = 0, deepest = 0, lowIn = Infinity, highIn = -Infinity, farAlong = -Infinity, nearAlong = Infinity;
      const NX = 81, NY = 11, NZ = 11;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
        const local: Vec3 = [(i / (NX - 1) - 0.5) * fs[0], (j / (NY - 1) - 0.5) * fs[1], (k / (NZ - 1) - 0.5) * fs[2]];
        const p = turn(flare.q as Quat, local);
        const world: Vec3 = [p[0] + flare.p[0], p[1] + flare.p[1], p[2] + flare.p[2]];
        const g = turn(gq, [world[0] - glass.p[0], world[1] - glass.p[1], world[2] - glass.p[2]]);
        all++;
        const r = Math.hypot(g[0], g[2]);
        if (r <= R && Math.abs(g[1]) <= HH) { inside++; deepest = Math.max(deepest, Math.min(R - r, HH - Math.abs(g[1]))); lowIn = Math.min(lowIn, world[1]); highIn = Math.max(highIn, world[1]); farAlong = Math.max(farAlong, local[0]); nearAlong = Math.min(nearAlong, local[0]); }
      }
      // The flare's two ends on its own long line, and how far each is from the glass's upright line.
      const ends = ([-0.5, 0.5] as const).map((s) => { const p = turn(flare.q as Quat, [s * fs[0], 0, 0]); return [p[0] + flare.p[0], p[1] + flare.p[1], p[2] + flare.p[2]] as Vec3; });
      const off = ends.map((e) => Math.hypot(e[0] - glass.p[0], e[2] - glass.p[2]));
      const tip = flareTipOf(w);
      console.log(`MEASURED tick ${w.tick}: the flare ${flare.id} where ${flare.where}, held ${String((flare as { heldBy?: unknown }).heldBy ?? "by none")}, at ${f(flare.p)}, turn ${f(flare.q)}, its box ${f(fs)} m; its two ends on its long line ${f(ends[0])} and ${f(ends[1])}; the burning end ${tip ? f(tip) : "none"}; glass.You where ${glass.where} at ${f(glass.p)}, turn ${f(glass.q)}, ${gs[0]} m across and ${gs[1]} m high (the kind's disc); the ends are ${off.map((n) => (n * 1000).toFixed(1)).join(" and ")} mm from the glass's upright line (its wall at ${(R * 1000).toFixed(1)} mm); of ${all} points laid through the flare's box ${inside} lie inside the glass's disc (${(inside / all).toFixed(4)})${inside ? `, the deepest ${(deepest * 1000).toFixed(1)} mm inside its wall or its top and foot, from ${(nearAlong * 1000).toFixed(1)} to ${(farAlong * 1000).toFixed(1)} mm along the flare from its middle, y ${lowIn.toFixed(4)} to ${highIn.toFixed(4)}` : ""}`);
    }
  });
});
