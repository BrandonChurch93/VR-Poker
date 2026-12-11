// By file: the built right and left hands' rough files, what meshes and parts they carry, and the sleeve's cloth
// at rest (the sleeve straight on from the hand), in the hand's own frame. No night, no tick.
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HAND_PART, captureClayHandRest, poseClayHand } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { SLEEVE_STRAIGHT } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const main = async (): Promise<void> => {
for (const side of ["left", "right"] as const) {
  const buf = fs.readFileSync(`/home/user/workspace/VR-Poker/public/models/hands/${side}-hand.rough.glb`);
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene);
  poseClayHand(rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, [0, 0, 0, 0, 0], 0, SLEEVE_STRAIGHT);
  rig.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh && !(o as THREE.Mesh).isMesh) return;
    const geo = (o as THREE.Mesh).geometry;
    const n = geo.getAttribute("position").count;
    const part = geo.getAttribute("_part");
    const counts: Record<number, number> = {};
    if (part) for (let i = 0; i < n; i++) counts[Math.round(part.getX(i))] = (counts[Math.round(part.getX(i))] ?? 0) + 1;
    console.log(`${side} mesh "${o.name}" skinned ${m.isSkinnedMesh === true}; ${n} points; index ${geo.index?.count ?? 0}; drawRange ${geo.drawRange.start},${geo.drawRange.count}; groups ${JSON.stringify(geo.groups)}; parts ${JSON.stringify(counts)}; userData ${Object.keys(geo.userData).join(",")}`);
    if (!m.isSkinnedMesh || !part) return;
    m.skeleton.update();
    const v = new THREE.Vector3();
    const slabs = new Map<number, { x0: number; x1: number; y0: number; y1: number; n: number }>();
    let z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) {
      if (Math.round(part.getX(i)) !== HAND_PART.cuff) continue;
      m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
      z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
      const k = Math.round(v.z / 0.04);
      const s = slabs.get(k) ?? { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, n: 0 };
      s.x0 = Math.min(s.x0, v.x); s.x1 = Math.max(s.x1, v.x); s.y0 = Math.min(s.y0, v.y); s.y1 = Math.max(s.y1, v.y); s.n++;
      slabs.set(k, s);
    }
    console.log(`${side} cuff part at rest: z ${(z0 * 1000).toFixed(1)} to ${(z1 * 1000).toFixed(1)} mm`);
    for (const [k, s] of [...slabs.entries()].sort((a, b) => a[0] - b[0])) console.log(`${side} z about ${k * 40} mm: ${s.n} points; x ${(s.x0 * 1000).toFixed(1)} to ${(s.x1 * 1000).toFixed(1)}; y ${(s.y0 * 1000).toFixed(1)} to ${(s.y1 * 1000).toFixed(1)} mm`);
  });
}
};
void main();
