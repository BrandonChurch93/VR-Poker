// The rest (idle-at-the-table clips, every step): each hand's vertices against the table's top (plain drum: felt to 0.517 m, rail top to 0.600 m)
// and each hand's pad points against the flat footprints of his two pile spots. Usage: npx tsx pipeline/look/bench/men_pace/proofs/b698_rest/restpile.ts <dir of glbs> [rough|film|both] [vince|donnie|both]
import * as THREE from "three";
import { config } from "../../../../../../src/core/config";
import { parseGlb, repoPath } from "../../../../../../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../../../../../../src/scenes/vince/built/man";
import { joinDonnie, seatDonnie } from "../../../../../../src/scenes/donnie/built/man";
import { TABLE, moneySpots } from "../../../../../../src/scenes/table/layout";
const dir = process.argv[2] ?? repoPath("public", "assets", "men");
const tiers = (process.argv[3] ?? "rough") === "both" ? ["rough", "film"] : [process.argv[3] ?? "rough"];
const whos = (process.argv[4] ?? "both") === "both" ? ["vince", "donnie"] : [process.argv[4]!];
const v = new THREE.Vector3();
const HALF = [0.067, 0.0315];
const topUnder = (x: number, z: number): number | null => { const r = Math.hypot(x, z); return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null; };
for (const who of whos) for (const tier of tiers) {
  const b = await parseGlb(`${dir}/${who}-body.${tier}.glb`);
  const m: any = who === "vince" ? joinVince({ config, body: b.scene, animations: b.animations, tier } as never) : joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never);
  (who === "vince" ? seatVince : seatDonnie)(m, config);
  const spots = moneySpots(who === "vince" ? "Vince" : "Donnie" as never).stacks;
  // how far inside a pile's footprint a flat point is (metres; under 0: outside by that much)
  const inside = (x: number, z: number): number => { let most = -9; for (const s of spots) { const dx = x - s.at[0], dz = z - s.at[1]; const c = Math.cos(s.yaw), sn = Math.sin(s.yaw); const lx = dx * c - dz * sn, lz = dx * sn + dz * c; const a = Math.min(HALF[0]! - Math.abs(lx), HALF[1]! - Math.abs(lz)); const a2 = Math.min(HALF[0]! - Math.abs(dx * c + dz * sn), HALF[1]! - Math.abs(-dx * sn + dz * c)); most = Math.max(most, Math.max(a, a2)); } return most; };
  const list: { s: THREE.SkinnedMesh; i: number; side: "L" | "R"; pad: boolean }[] = [];
  m.root.traverse((o: THREE.Object3D) => { const s = o as THREE.SkinnedMesh; if (!s.isSkinnedMesh) return; const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight"); const n = s.geometry.getAttribute("position").count; for (let i = 0; i < n; i++) { let best = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k; const bn = s.skeleton.bones[si.getComponent(i, best)]?.name ?? ""; const mt = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/.exec(bn); if (mt) list.push({ s, i, side: mt[3] as "L" | "R", pad: mt[2] === "_3" }); } });
  const wr = { L: m.bones.find((o: THREE.Object3D) => o.name === "hand_L"), R: m.bones.find((o: THREE.Object3D) => o.name === "hand_R") };
  for (const [name, clip] of m.clips as Map<string, { steps: number }>) {
    if (!/idle-at-the-table/.test(name)) continue;
    for (const side of ["L", "R"] as const) {
      let under = 0, stepsUnder = 0, low = 9e9, lowAt = "", inPile = 0, stepsIn = 0, deepIn = -9, lowIn = 9e9; const box = [9, -9, 9, -9];
      for (let step = 0; step < clip.steps; step++) {
        m.pose(name, step); m.root.updateMatrixWorld(true);
        const seen = new Set<THREE.Skeleton>(); let anyU = false, anyP = false;
        for (const q of list) { if (q.side !== side) continue; if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); } q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
          const t = topUnder(v.x, v.z); if (t !== null) { const mmv = (v.y - t) * 1000; if (mmv < 0) { under++; anyU = true; } if (mmv < low) { low = mmv; lowAt = `step ${step} at x ${v.x.toFixed(3)} z ${v.z.toFixed(3)}`; } }
          if (q.pad) { if (step === 0) { box[0] = Math.min(box[0]!, v.x); box[1] = Math.max(box[1]!, v.x); box[2] = Math.min(box[2]!, v.z); box[3] = Math.max(box[3]!, v.z); } const d = inside(v.x, v.z); if (d > deepIn) deepIn = d; if (d > 0.002) { inPile++; anyP = true; lowIn = Math.min(lowIn, (v.y - TABLE.feltY) * 1000); } } }
        if (anyU) stepsUnder++; if (anyP) stepsIn++;
        if (process.env.STEPS && name.endsWith(process.env.STEPS) ) { let lo = 9e9, at = ""; let flat = -9; for (const q of list) { if (q.side !== side) continue; q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld); const t = topUnder(v.x, v.z); if (t !== null && (v.y - t) * 1000 < lo) { lo = (v.y - t) * 1000; at = `${v.x.toFixed(3)} ${v.z.toFixed(3)}`; } if (q.pad) flat = Math.max(flat, inside(v.x, v.z)); } wr[side].getWorldPosition(v); console.log(`   ${side} step ${step}: wrist ${v.x.toFixed(3)} ${v.y.toFixed(3)} ${v.z.toFixed(3)}; lowest ${lo.toFixed(1)} mm at ${at}; flat in pile ${(flat * 1000).toFixed(1)}`); }
      }
      m.pose(name, 0); m.root.updateMatrixWorld(true); wr[side].getWorldPosition(v);
      console.log(`${who} ${tier} ${name.split(".").slice(-2).join(".")} ${side}: wrist step 0 [${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}]; under the top ${under} vertex-steps in ${stepsUnder} of ${clip.steps} steps, lowest ${low.toFixed(1)} mm (${lowAt}); pads over a pile's footprint by over 2 mm flat: ${inPile} point-steps in ${stepsIn} steps, deepest flat ${(deepIn * 1000).toFixed(1)} mm, the lowest such point ${lowIn > 1e8 ? "none" : lowIn.toFixed(1) + " mm over the felt"}; pads' box step 0 x ${box[0]!.toFixed(3)} to ${box[1]!.toFixed(3)}, z ${box[2]!.toFixed(3)} to ${box[3]!.toFixed(3)}`);
    }
  }
}
