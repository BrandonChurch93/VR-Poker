// A reading tool of table_builder_twenty's, no bar (the lead's B5542 (3) and B5635 (3), K8's fifth half: "the
// cards differ only where the money under them differs"): the world alone, the night of ZZ_SEED; for each
// "card id@tick" of ZZ_AT, on that tick: the card's own row, and every piece of money on the table (stack or
// roll) whose own outline (footprintOf) holds the card's middle seen from above, with its top's height; and, the second
// read (zz_k8under2), every such piece whose outline meets the card's own outline anywhere (any part of the card).
// Written to ZZ_OUT; two trees' files are read side by side by k8row.py.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { isMoney } from "../src/scenes/table/money";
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
const cross = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], d: readonly [number, number]): boolean => {
  const o = (p: readonly [number, number], q: readonly [number, number], r: readonly [number, number]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};
const meet = (A: readonly (readonly [number, number])[], B: readonly (readonly [number, number])[]): boolean => {
  if (A.some((p) => inside(B, p[0], p[1])) || B.some((p) => inside(A, p[0], p[1]))) return true;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (cross(A[i]!, A[(i + 1) % A.length]!, B[j]!, B[(j + 1) % B.length]!)) return true;
  return false;
};
it("k8under2", { timeout: 900_000 }, async () => {
  await readTheList();
  const seed = Number(process.env.ZZ_SEED ?? 8);
  const want = new Map<number, string[]>();
  let lastTick = 0;
  for (const s of String(process.env.ZZ_AT ?? "").split(",").filter(Boolean)) {
    const [id, t] = s.split("@");
    const tick = Number(t);
    want.set(tick, [...(want.get(tick) ?? []), id!]);
    lastTick = Math.max(lastTick, tick);
  }
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const out: string[] = [];
  for (let i = 0; i < 400000 && !world.game.over && world.tick < lastTick; i++) {
    n.engine.step(1);
    const ids = want.get(world.tick);
    if (!ids) continue;
    const list = world.things.list as Thing[];
    for (const id of ids) {
      const c = list.find((t) => t && t.id === id);
      if (!c) { out.push(`${world.tick} ${id} NONE`); continue; }
      const own = footprintOf(c).map((p) => [p[0], p[1]] as const);
      const part = list
        .filter((t) => t && t !== c && isMoney(t) && t.where === "table" && meet(footprintOf(t).map((p) => [p[0], p[1]] as const), own))
        .map((t) => `${t.id} top ${((t.p[1] + halfOf(t)) * 1000).toFixed(2)}`)
        .sort();
      const under = list
        .filter((t) => t && t !== c && isMoney(t) && t.where === "table" && inside(footprintOf(t), c.p[0], c.p[2]))
        .map((t) => `${t.id} top ${((t.p[1] + halfOf(t)) * 1000).toFixed(2)}`)
        .sort();
      out.push(`${world.tick} ${id} xz ${(c.p[0] * 1000).toFixed(3)} ${(c.p[2] * 1000).toFixed(3)} q ${c.q.map((v) => v.toFixed(4)).join(" ")} y ${(c.p[1] * 1000).toFixed(3)} ${c.where} | money under its middle ${under.length}: ${under.join("; ")} | money under any part of it ${part.length}: ${part.join("; ")}`);
    }
  }
  writeFileSync(String(process.env.ZZ_OUT ?? "/tmp/k8under.txt"), out.join("\n") + "\n");
  console.log(`K8UNDER2 seed ${seed}: read to tick ${world.tick}, lines ${out.length}`);
});
