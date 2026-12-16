// SAL'S LEFT HAND IS NOT DRAWN IN THE TABLE (Dec 15, 2026; after the lead's B8024 (4)(i), "the hands under the
// table top").
//
// MEASURED before this mend (src/scenes/men/handsunder.tool.ts, a whole night as drawn, rough, every 4th tick): the
// skin of his left hand under the table's top on 8,651 of 30,577 reads at seed 1987 and on 7,410 of 25,453 at seed
// 3, to 28.6 mm: at rest his palm stood to 5.7 mm in the rail, and on the way between two poses the hand's edge went
// through the rail. The guard of his drawer asked the hand's joints and fingertips, not its skin, and asked them
// before the turn of his shoulders and his breath carried the hand.
//
// What holds it now (src/scenes/sal/built/man.ts): in the draw's last call for that hand, after the shoulders and
// the breath, the guard asks the points of the hand's skin too, from a made table
// (src/scenes/sal/built/handskin.json, by handskin.tool.ts from the two bodies' files: the same points on both
// tiers, so his hand is drawn alike on both), and with its wrist over the rail the hand is carried up by
// REST_RISE_M, so that it rests on the rail and not in it and still rises and falls as its keys have it. Left as
// they were: his sips from the grab of the glass to its setting back, where the glass rides in that hand and the
// keys stand the palm to 9.4 mm in the rail (the rise goes and comes over GLASS_EASE_STEPS before and after).
//
// What this file holds, by ticks alone (no wall time is read):
//   1. the made table stands as its tool reads it from the two files;
//   2. on each tier, in every 5th step of every clip: no point of the drawn skin of his left hand is lower than
//      the table's lowest point, laid on the same bones, by a tenth of a millimetre;
//   3. the first 40,000 ticks of a night as drawn, seed 1987, every 4th tick: outside his sips no read of his left
//      hand under the top by more than the guard's own grain, 0.1 mm (before: to 12.1 mm outside them, in
//      shuffle.2 at tick 31,016).
// That his rest keeps its own rise and fall is held by a test of record: tests/scene.sal.actions-props, "no lower
// than a tick before" (his cards on their way up to that hand).
// The table is read as the men's tests of record read it (tests/men.resthands.test.ts): the felt's top inside
// TABLE.feltRadius, the rail's top from there to TABLE.radius.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { nightUnder, sayNight, sumOf, UNDER_MM } from "../src/scenes/men/handsunder.tool";
import { seatThree, type SeatedMen, type Tier } from "../src/scenes/men/nightwrists.tool";
import handSkin from "../src/scenes/sal/built/handskin.json";
import { HAND_SKIN_FILE, readHandSkin, textOf } from "../src/scenes/sal/built/handskin.tool";
import { builtOnDisk } from "../src/scenes/sal/built/testing";

const TABLE_OF = handSkin as unknown as { joints: string[]; L: number[][] };
const HAND = /^(?:hand|thumb|index|middle|ring|little)(?:_\d)?_L$/;

/** The lowest of the table's points on a body's bones as they stand now, metres up in the room. */
const laidLow = (by: Readonly<Record<string, THREE.Object3D>>): number => {
  const v = new THREE.Vector3();
  let low = Infinity;
  for (const row of TABLE_OF.L) {
    let y = 0;
    for (let i = 0; i + 4 < row.length; i += 5) y += row[i + 1]! * v.set(row[i + 2]!, row[i + 3]!, row[i + 4]!).applyMatrix4(by[TABLE_OF.joints[row[i]!]!]!.matrixWorld).y;
    low = Math.min(low, y);
  }
  return low;
};
/** The drawn skin's own points of his left hand: the mesh and the point's number. */
const skinOf = (root: THREE.Object3D): { m: THREE.SkinnedMesh; i: number }[] => {
  const out: { m: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    for (let i = 0; i < m.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      if (HAND.test(m.skeleton.bones[si.getComponent(i, best)]?.name ?? "")) out.push({ m, i });
    }
  });
  return out;
};

describe.skipIf(!builtOnDisk("rough"))("Sal's left hand over the table's top", () => {
  it.skipIf(!builtOnDisk("film"))("the made table of his hand's skin stands as its tool reads it from the two files", async () => {
    const read = await readHandSkin();
    expect(read.L.length).toBeGreaterThan(300);
    expect(readFileSync(HAND_SKIN_FILE, "utf8")).toBe(textOf(read));
  }, 120_000);

  for (const tier of ["rough", "film"] as const satisfies readonly Tier[]) {
    it.skipIf(!builtOnDisk(tier))(`no point of the drawn skin is lower than the table's lowest, ${tier}`, async () => {
      const s = await seatThree(tier);
      const sal = s.men.Sal as unknown as { root: THREE.Object3D; pose(name: string, step: number): void; clips: Map<string, { steps: number }> };
      const by: Record<string, THREE.Object3D> = {};
      sal.root.traverse((o) => { if ((o as THREE.Bone).isBone) by[o.name] = o; });
      const skin = skinOf(sal.root);
      const v = new THREE.Vector3();
      let worst = 0, poses = 0;
      for (const [name, clip] of sal.clips) {
        for (let step = 0; step < clip.steps; step += 5) {
          sal.pose(name, step);
          sal.root.updateMatrixWorld(true);
          const seen = new Set<THREE.Skeleton>();
          let low = Infinity;
          for (const q of skin) {
            if (!seen.has(q.m.skeleton)) { q.m.skeleton.update(); seen.add(q.m.skeleton); }
            low = Math.min(low, q.m.getVertexPosition(q.i, v).applyMatrix4(q.m.matrixWorld).y);
          }
          worst = Math.max(worst, laidLow(by) - low);
          poses++;
        }
      }
      console.log(`MEASURE, ${tier}: ${skin.length} points of the drawn skin, ${TABLE_OF.L.length} of the table; in ${poses} poses the drawn skin's lowest point under the table's lowest by at most ${(worst * 1000).toFixed(3)} mm`);
      expect(skin.length).toBeGreaterThan(300);
      expect(poses).toBeGreaterThan(500);
      expect(worst).toBeLessThan(0.0001);
    }, 300_000);
  }

  it("a night as drawn, seed 1987, its first 40,000 ticks: outside his sips no read of his left hand under the top", async () => {
    const s: SeatedMen = await seatThree("rough");
    const n = await nightUnder(1987, s, 4, 40_000);
    for (const line of sayNight(n)) if (line.startsWith("Sal") || line.startsWith("SUM Sal")) console.log(line);
    expect(sumOf(n, "Sal", "L").reads).toBeGreaterThan(9_000);
    let deepest = 0, under = 0, rows = 0;
    for (const r of n.rows) {
      if (r.man !== "Sal" || r.side !== "L" || r.drawn.startsWith("sal.action.sip.")) continue;
      rows++;
      if (r.under > 0) { under += r.under; deepest = Math.max(deepest, -r.deepestMm); }
    }
    console.log(`MEASURE: outside his sips, ${rows} rows of his left hand, ${under} reads under the top by over ${UNDER_MM} mm, the deepest ${deepest.toFixed(2)} mm`);
    expect(rows).toBeGreaterThan(10);
    expect(deepest).toBeLessThanOrEqual(0.1);
  }, 1_200_000);
});
