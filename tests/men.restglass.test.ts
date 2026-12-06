// DONNIE'S RIGHT HAND AND HIS STANDING GLASS (the lead's rulings B1213 (3) and B1257 (1), Dec 5, 2026: "His right
// hand at rest either holds the standing glass by B621's bar ... or rests clear of it by at least 10 mm"; taken from
// a /tmp copy of the approved picture V1 by looking, STATED: the hand lies on the rail, the glass stands on the felt
// before the fingers and is not held, so: clear of it. "The measure is the holds' reader's row (the hand more than
// 2 mm inside the glass's own surface, standing glass): 0 ticks on both tiers.")
//
// What it reads: the built man on both tiers, EVERY step of EVERY clip of his file as the file holds it
// (`pose(name, step)`: no look, no breath, no night), but the steps of a sip on which the glass is in his hand
// (grab < step < back, his sips' own rows). At each step, every point of the right hand's skin (the points whose
// heaviest joint is the hand or a finger joint) against his glass where the table stands it (`setTable`): the glass
// as a round bar of the kind's own size (78 mm across, 85 mm high: wider than the drawn glass, which narrows to its
// foot, so this reads a point inside sooner than the holds' reader, which reads the drawn surface in the nights).
//   - at rest (the first and the last step of every clip): the nearest point of the hand is 10 mm from the bar or
//     more. The bar's own number: 10 mm.
//   - at every step read: no point of the hand more than 2 mm inside the bar. The bar's own number: 2 mm.
// The bars' numbers are the rulings' (B843 (2): said here, not tuned toward).
//
// It fails on the files before (491293c2's bodies, read by this same test, Dec 5, 2026, MEASURED, rough | film):
// the hand at rest 25.0 | 25.1 mm INSIDE the bar; 632 | 629 of 1,054 steps with a point more than 2 mm inside.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import type { SipRow } from "../src/scenes/men/sip";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { setTable } from "../src/scenes/table/setup";

type Tier = "rough" | "film";
const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/;
/** The rest's bar, mm: the hand this far from the standing glass or more. */
const REST_CLEAR_MM = 10;
/** The reader's bar, mm: no point of the hand deeper inside the glass than this. */
const INSIDE_MM = 2;

interface Built {
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  sips: ReadonlyMap<string, SipRow>;
}

interface Read { steps: number; restSteps: number; restLeastMm: number; restAt: string; inside: string[]; deepestMm: number; deepestAt: string; points: number }

const read = async (tier: Tier): Promise<Read> => {
  const b = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, tier } as never) as unknown as Built;
  seatDonnie(man as never, config);
  const world = emptyWorld(config, 2);
  setTable(world.things);
  const glass = world.things.list.find((t) => t.id === "glass.Donnie");
  if (!glass) throw new Error("The table stands no glass.Donnie.");
  const [gx, gy, gz] = glass.p as [number, number, number];
  const size = kindOf("glass").size;
  const radius = size[0] / 2, half = size[1] / 2;
  const list: { mesh: THREE.SkinnedMesh; i: number }[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c;
      if (HAND_JOINT.test(mesh.skeleton.bones[si.getComponent(i, best)]?.name ?? "")) list.push({ mesh, i });
    }
  });
  const out: Read = { steps: 0, restSteps: 0, restLeastMm: Infinity, restAt: "", inside: [], deepestMm: Infinity, deepestAt: "", points: list.length };
  const v = new THREE.Vector3();
  for (const clip of b.animations as THREE.AnimationClip[]) {
    const steps = Math.round(clip.duration * 15) + 1;
    const sip = man.sips.get(clip.name);
    for (let step = 0; step < steps; step++) {
      if (sip && step > sip.grab && step < sip.back) continue;
      out.steps++;
      man.pose(clip.name, step);
      man.root.updateMatrixWorld(true);
      const seen = new Set<THREE.Skeleton>();
      let near = Infinity;
      for (const q of list) {
        if (!seen.has(q.mesh.skeleton)) { q.mesh.skeleton.update(); seen.add(q.mesh.skeleton); }
        q.mesh.getVertexPosition(q.i, v).applyMatrix4(q.mesh.matrixWorld);
        const dr = Math.hypot(v.x - gx, v.z - gz) - radius, dy = Math.abs(v.y - gy) - half;
        near = Math.min(near, (dr <= 0 && dy <= 0 ? Math.max(dr, dy) : Math.hypot(Math.max(dr, 0), Math.max(dy, 0))) * 1000);
      }
      if (near < out.deepestMm) { out.deepestMm = near; out.deepestAt = `${clip.name} step ${step}`; }
      if (near < -INSIDE_MM) out.inside.push(`${clip.name} step ${step}: ${(-near).toFixed(1)} mm inside`);
      if (step === 0 || step === steps - 1) {
        out.restSteps++;
        if (near < out.restLeastMm) { out.restLeastMm = near; out.restAt = `${clip.name} step ${step}`; }
      }
    }
  }
  return out;
};

describe("Donnie's right hand rests clear of his standing glass and no step of his file puts it inside (B1213 (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`Donnie, ${tier}: every step of every clip but the steps the glass is in his hand`, async () => {
      const r = await read(tier);
      console.log(`MEASURED Donnie ${tier} (the files' own steps; no night, no look, no breath; the glass a round bar of the kind's size): ${r.steps} steps read, ${r.points} points of the right hand; at rest (${r.restSteps} first and last steps) the nearest point ${r.restLeastMm.toFixed(1)} mm from the glass (under 0: inside; ${r.restAt}); steps with a point more than ${INSIDE_MM} mm inside: ${r.inside.length}; the nearest of all ${r.deepestMm.toFixed(1)} mm (${r.deepestAt}).`);
      expect(r.points).toBeGreaterThan(200);
      expect(r.steps).toBeGreaterThan(900);
      expect(r.restLeastMm).toBeGreaterThanOrEqual(REST_CLEAR_MM);
      expect(r.inside).toEqual([]);
    });
  }
});
