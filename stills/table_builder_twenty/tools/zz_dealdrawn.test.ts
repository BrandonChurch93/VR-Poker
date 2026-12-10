// A reading tool of table_builder_twenty's, no bar (the lead's B5699 (2)): night.first, seed 3, the world alone:
// for card.50 on ticks 4,290 to 4,345 (its deal to the player) and 5,185 to 5,275 (its gather): where the world
// has it and where onmove.ts's drawnOnMove says it is drawn on that tick (null: where the world has it), and
// whether a point of the card, at the drawn place and turn, is in the body of the player's roll or the ashtray.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, Vec3 } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { kindOf, qTurn } from "../src/scenes/table";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { footprintOf } from "../src/scenes/table/landing";
import { halfOf } from "../src/scenes/table/things";
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
it("deal drawn", { timeout: 300_000 }, async () => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const cs = kindOf("card").size;
  const pts: Vec3[] = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push([(a * cs[0]) / 2, 0, (b * cs[2]) / 2]);
  const mm = (p: readonly number[]) => p.map((v) => (v * 1000).toFixed(1)).join(", ");
  for (let i = 0; i < 5275; i++) {
    n.engine.step(1);
    const tick = world.tick;
    if (!((tick >= 4290 && tick <= 4345) || (tick >= 5185 && tick <= 5275))) continue;
    const list = world.things.list as Thing[];
    const t = list.find((g) => g && g.id === "card.50")!;
    const d = drawnOnMove(world, t, tick) as ({ p: Vec3; q: [number, number, number, number]; hidden?: boolean; way?: number } | null);
    const p = d ? d.p : t.p, q = d ? d.q : t.q;
    const hits: string[] = [];
    for (const id of ["roll.You.0", "ashtray"]) {
      const m = list.find((g) => g && g.id === id)!;
      const poly = footprintOf(m), top = m.p[1] + halfOf(m), under = m.p[1] - halfOf(m);
      let deep = 0;
      for (const c of pts) { const v = qTurn(q, c); const y = p[1] + v[1]; if (y > under - 0.00005 && top - y > 0.0005 && top - y > deep && inside(poly, p[0] + v[0], p[2] + v[2])) deep = top - y; }
      if (deep > 0) hits.push(`${id} ${(deep * 1000).toFixed(2)} mm under its top`);
    }
    console.log(`DRAWN tick ${tick}: world (${mm(t.p)}) where ${t.where} way ${t.data.path === true} stamp ${String(t.data.mvSeat)}; drawn ${d ? `(${mm(d.p)})${d.hidden ? " HIDDEN" : ""}, ${(Math.hypot(d.p[0] - t.p[0], d.p[1] - t.p[1], d.p[2] - t.p[2]) * 1000).toFixed(1)} mm from the world's` : "where the world has it"}; ${hits.length ? hits.join("; ") : "in no body"}`);
  }
});
