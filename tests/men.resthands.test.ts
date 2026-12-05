// VINCE'S AND DONNIE'S HANDS AT REST (the lead's rulings B698 (2), B1005 (1) and B1027 (3), Dec 5, 2026).
// B698 (2): "0 vertices of either hand under the felt's top at rest and every drawn idle step, both tiers."
// B1005 (1): "The bar is his and does not move: 0 rest ticks with a pad over 2 mm inside a pile."
// B1027 (3): "The home poses in actions.json (Vince's right hand out onto the rail outside his money, Donnie's
// left up and out), both bodies rebuilt, every clip leaving from the new rest."
// What this file holds, on the body files in public/assets/men/ as they are, both tiers, at every step of the
// three idle-at-the-table clips of each man (the rest is their step 0, and every other clip's first step):
//   - no vertex weighted most to a hand's or a finger's joint stands under the table's top below it: the felt's
//     top inside TABLE.feltRadius, the rail's top (felt + TABLE.railRise) from there to TABLE.radius;
//   - no pad point (a vertex weighted most to a finger's last joint, `*_3_L` / `*_3_R`) stands over 2 mm inside
//     the flat footprint of either of his two pile spots (moneySpots(seat).stacks, the kind's size, read at
//     both senses of the spot's yaw). Flat: a pile's height is not read, since a pile grows (84 mm and more in
//     his nights), so a pad over a spot counts at any height.
// It is the files' own read, with no night played: the bar against the table as drawn, with the piles'
// scatter, over whole nights is the holds' builder's tool (src/scenes/men/glassnight.tool.ts --reach).
// Before the rest moved (the files of commit 6a292a9a) this fails: Vince's right hand 34.4 mm under the top
// and 28.1 mm inside a pile, his left 27.9 mm inside; Donnie's left 28.2 mm inside, his right 27.7 mm under
// the top at rest and 33.9 mm in idle.3 (MEASURED, pipeline/look/bench/men_pace/proofs/b698_rest).
// No browser, no clock: the files are read from this machine's disk.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { moneySpots, TABLE } from "../src/scenes/table/layout";

/** B1005 (1): no pad further than this inside a pile's footprint, mm. The bar's own number; it does not move. */
const PAD_INSIDE_MM = 2;
/** Half the flat size of a pile of stacks (the kind's size 0.134 by 0.063 m, src/scenes/table/money.ts). */
const HALF = [0.067, 0.0315] as const;
const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/;

export interface RestRead {
  readonly clip: string;
  readonly side: "L" | "R";
  readonly steps: number;
  /** Vertex-steps under the top. */
  readonly under: number;
  /** The lowest vertex over the top below it, mm (under 0: under the top). */
  readonly lowestMm: number;
  /** Pad point-steps over PAD_INSIDE_MM inside a pile's footprint. */
  readonly inPile: number;
  /** The deepest a pad stands inside a footprint, mm (under 0: outside by that much). */
  readonly deepestMm: number;
}

/** The top of the table under a flat point, or null outside it. */
function topUnder(x: number, z: number): number | null {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
}

export async function readRest(who: "vince" | "donnie", tier: "rough" | "film"): Promise<RestRead[]> {
  const b = await parseGlb(repoPath("public", "assets", "men", `${who}-body.${tier}.glb`));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const m: any = who === "vince" ? joinVince({ config, body: b.scene, animations: b.animations, tier } as never) : joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  (who === "vince" ? seatVince : seatDonnie)(m, config);
  const spots = moneySpots(who === "vince" ? "Vince" : "Donnie").stacks;
  const inside = (x: number, z: number): number => {
    let most = -9;
    for (const s of spots) {
      const dx = x - s.at[0], dz = z - s.at[1], c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      const a = Math.min(HALF[0] - Math.abs(dx * c - dz * sn), HALF[1] - Math.abs(dx * sn + dz * c));
      const a2 = Math.min(HALF[0] - Math.abs(dx * c + dz * sn), HALF[1] - Math.abs(-dx * sn + dz * c));
      most = Math.max(most, a, a2);
    }
    return most;
  };
  const list: { s: THREE.SkinnedMesh; i: number; side: "L" | "R"; pad: boolean }[] = [];
  m.root.traverse((o: THREE.Object3D) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < s.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      const mt = HAND_JOINT.exec(s.skeleton.bones[si.getComponent(i, best)]?.name ?? "");
      if (mt) list.push({ s, i, side: mt[3] as "L" | "R", pad: mt[2] === "_3" });
    }
  });
  const v = new THREE.Vector3();
  const out: RestRead[] = [];
  for (const [name, clip] of m.clips as Map<string, { steps: number }>) {
    if (!name.includes(".idle-at-the-table.")) continue;
    for (const side of ["L", "R"] as const) {
      let under = 0, lowestMm = Infinity, inPile = 0, deepestMm = -Infinity;
      for (let step = 0; step < clip.steps; step++) {
        m.pose(name, step);
        m.root.updateMatrixWorld(true);
        const seen = new Set<THREE.Skeleton>();
        for (const q of list) {
          if (q.side !== side) continue;
          if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
          q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
          const top = topUnder(v.x, v.z);
          if (top !== null) {
            const mm = (v.y - top) * 1000;
            if (mm < 0) under++;
            if (mm < lowestMm) lowestMm = mm;
          }
          if (q.pad) {
            const d = inside(v.x, v.z) * 1000;
            if (d > deepestMm) deepestMm = d;
            if (d > PAD_INSIDE_MM) inPile++;
          }
        }
      }
      out.push({ clip: name, side, steps: clip.steps, under, lowestMm, inPile, deepestMm });
    }
  }
  return out;
}

describe("at rest and at every drawn idle step no hand is under the table's top and no pad is over a pile (B698 (2), B1005 (1))", () => {
  for (const who of ["vince", "donnie"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}`, async () => {
        const rows = await readRest(who, tier);
        expect(rows.length).toBe(6);
        for (const r of rows) {
          console.log(`Rest, MEASURED (${who}, ${tier}, ${r.clip}, ${r.side}): ${r.steps} steps; ${r.under} vertex-steps under the top, the lowest ${r.lowestMm.toFixed(1)} mm over it; ${r.inPile} pad point-steps over ${PAD_INSIDE_MM} mm inside a pile's footprint, the deepest ${r.deepestMm.toFixed(1)} mm (under 0: outside)`);
          expect(r.under, `${r.clip} ${r.side}: vertex-steps under the top (lowest ${r.lowestMm.toFixed(1)} mm)`).toBe(0);
          expect(r.inPile, `${r.clip} ${r.side}: pad point-steps inside a pile (deepest ${r.deepestMm.toFixed(1)} mm)`).toBe(0);
        }
      });
    }
  }
});
