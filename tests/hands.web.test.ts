// THE WEB BETWEEN THE PALM AND THE THUMB'S ROOT (ruling B1088, 2). In the built files the thumb's weight stepped
// from over 0.9 to under 0.1 across single edges of the web (213 such edges on the left film hand, 68 on the left
// rough one, measured Dec 5, 2026), so when the thumb swings round a glass those edges were pulled 48 to 53 mm
// longer than they lie in the file and the web opened in thin dark slits, seen from the eyes at 3x on both hands.
// The weights are eased across a band of 12 mm of surface on each side of the step (pipeline/hands_intake/web.py;
// the intake tool lays the same on any new hand). Held here, on the built files of both tiers, the drawn hand only
// (on the rough tier the rig folds the shadow pass's hand into the same geometry: it is not read):
//   1. across no edge of the clay does the thumb's summed weight step by over 0.5;
//   2. with the hand round a glass no edge of the clay is over 30 mm longer than it lies in the file;
//   3. at the fan of five and at a pinched chip the longest stretch is no more than it was before the mend.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide } from "../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { fanHold, gripFor, heldAs } from "../src/hands/grips";
import type { ThingShape } from "../src/hands/port";

const TIERS = ["rough", "film"] as const;
const SIDES: HandSide[] = ["left", "right"];
/** The longest stretch of an edge before the mend, mm (the built files of commit 9cc4fcfd, measured by this file's own loop). */
const BEFORE: Record<string, { fan: number; chip: number }> = {
  "left rough": { fan: 17.61, chip: 20.3 }, "right rough": { fan: 16.57, chip: 19.9 },
  "left film": { fan: 10.6, chip: 20.16 }, "right film": { fan: 10.59, chip: 20.15 },
};
/** Ruling B1138 (2): the rough clay cut again with the skin's weights held. On the rough hand the fan's and the chip's
 *  longest stretch were 17.61 and 20.30 mm (left), 16.57 and 19.64 mm (right): an edge passed a finger's first bone whole. */
const ROUGH_AFTER_THE_RECUT_MM = 12;
const g = globalThis as Record<string, unknown>;
const had = { self: g.self, createImageBitmap: g.createImageBitmap };
beforeAll(() => {
  g.self ??= globalThis;
  g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
});
afterAll(() => {
  for (const [k, v] of Object.entries(had)) {
    if (v === undefined) delete g[k];
    else g[k] = v;
  }
});

interface Clay { rig: ClayHandRig; mesh: THREE.SkinnedMesh; edges: number[]; thumb: Float64Array }
const load = async (side: HandSide, tier: string): Promise<Clay> => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let mesh: THREE.SkinnedMesh | undefined;
  gltf.scene.traverse((o) => {
    const sk = o as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh && (/hand_clay/.test(`${o.name} ${o.parent?.name ?? ""}`) || o.name === `${side}_hand`)) mesh = sk;
  });
  if (!mesh) throw new Error(`no clay in the ${side} ${tier} file`);
  const geo = mesh.geometry, part = geo.getAttribute("_part"), si = geo.getAttribute("skinIndex"), sw = geo.getAttribute("skinWeight"), ix = geo.index!;
  const isClay = (i: number) => !part || Math.round(part.getX(i)) === 0;
  const mainEnd = Math.min(ix.count, (geo.userData.shadowHand as { main: number } | undefined)?.main ?? ix.count);
  const n = si.count, seen = new Set<number>(), edges: number[] = [];
  for (let t = 0; t < mainEnd; t += 3) {
    const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
    if (!tri.every(isClay)) continue;
    for (let e = 0; e < 3; e++) {
      const a = Math.min(tri[e]!, tri[(e + 1) % 3]!), b = Math.max(tri[e]!, tri[(e + 1) % 3]!);
      if (seen.has(a * n + b)) continue;
      seen.add(a * n + b);
      edges.push(a, b);
    }
  }
  const thumb = new Float64Array(n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (/^thumb/.test(mesh.skeleton.bones[si.getComponent(i, k)]?.name ?? "")) thumb[i]! += sw.getComponent(i, k);
  return { rig, mesh, edges, thumb };
};
const v = new THREE.Vector3();
const points = (c: Clay): Float64Array => {
  c.rig.root.updateMatrixWorld(true);
  c.mesh.skeleton.update();
  const n = c.thumb.length, out = new Float64Array(n * 3);
  for (let i = 0; i < n; i++) { c.mesh.getVertexPosition(i, v).applyMatrix4(c.mesh.matrixWorld); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; }
  return out;
};
const len = (p: Float64Array, a: number, b: number) => Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!);
/** The most an edge is longer than in the file, mm, and how many are longer by over 30 mm. */
const stretch = (c: Clay, bind: Float64Array, posed: Float64Array) => {
  let most = 0, over30 = 0;
  for (let e = 0; e < c.edges.length; e += 2) { const more = (len(posed, c.edges[e]!, c.edges[e + 1]!) - len(bind, c.edges[e]!, c.edges[e + 1]!)) * 1000; if (more > most) most = more; if (more > 30) over30++; }
  return { most, over30 };
};
const fan: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" } as ThingShape;
const glass: ThingShape = { id: "glass", kind: "whiskey_glass", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.04, halfHeight: 0.045, flat: false, where: "hand" } as ThingShape;
const chip: ThingShape = { id: "chip", kind: "chip", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.0195, halfHeight: 0.0017, flat: true, where: "hand" } as ThingShape;
const poseOf = (side: HandSide, shape: ThingShape): { pinch: number; curl: FiveFingers; around: number } => {
  const grip = gripFor(side, shape);
  return { pinch: grip.pinch, curl: shape === fan ? fanHold(side, 5).curl : heldAs(grip, [0, 0, 0, 1]).curl, around: (grip as { around?: number }).around ?? 0 };
};

describe("the web between the palm and the thumb's root does not tear (ruling B1088, 2)", () => {
  for (const tier of TIERS) for (const side of SIDES) {
    it(`${side} ${tier}: no step of the thumb's weight over 0.5 across an edge; round a glass no edge over 30 mm longer; the fan and the chip no longer than before`, async () => {
      const c = await load(side, tier);
      let step = 0, jumps = 0;
      for (let e = 0; e < c.edges.length; e += 2) { const d = Math.abs(c.thumb[c.edges[e]!]! - c.thumb[c.edges[e + 1]!]!); if (d > step) step = d; if (d > 0.5) jumps++; }
      const bind = points(c);
      const at = (shape: ThingShape) => { const p = poseOf(side, shape); poseClayHand(c.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, p.pinch, p.curl, p.around); return stretch(c, bind, points(c)); };
      const f = at(fan), gl = at(glass), ch = at(chip);
      console.log(`[web] MEASURED ${side} ${tier}: ${c.edges.length / 2} edges of the drawn clay; the thumb's weight steps by ${step.toFixed(3)} at the most across one, over 0.5 across ${jumps}; longest stretch, mm: glass ${gl.most.toFixed(2)} (over 30 mm: ${gl.over30}), fan ${f.most.toFixed(2)} (before ${BEFORE[`${side} ${tier}`]!.fan}), chip ${ch.most.toFixed(2)} (before ${BEFORE[`${side} ${tier}`]!.chip})`);
      expect(jumps, "edges across which the thumb's weight steps by over 0.5").toBe(0);
      expect(gl.over30, "edges over 30 mm longer round a glass").toBe(0);
      expect(gl.most).toBeLessThan(30);
      expect(f.most, "the fan's longest stretch against before the mend").toBeLessThanOrEqual(BEFORE[`${side} ${tier}`]!.fan + 0.005);
      expect(ch.most, "the chip's longest stretch against before the mend").toBeLessThanOrEqual(BEFORE[`${side} ${tier}`]!.chip + 0.005);
      if (tier === "rough") {
        expect(f.most, "the rough fan's longest stretch after the re-cut").toBeLessThan(ROUGH_AFTER_THE_RECUT_MM);
        expect(ch.most, "the rough chip's longest stretch after the re-cut").toBeLessThan(ROUGH_AFTER_THE_RECUT_MM);
      }
    });
  }
});
