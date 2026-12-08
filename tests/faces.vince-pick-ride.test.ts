import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { applyFace, headOf } from "../src/faces/head";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["film", "rough"] as const;

/** Strip textures from a GLB so three's GLTFLoader can parse it in Node without a DOM. */
const stripTextures = (bytes: Buffer): ArrayBuffer => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  delete json.images;
  delete json.textures;
  delete json.samplers;
  for (const m of json.materials ?? []) {
    delete m.normalTexture;
    delete m.pbrMetallicRoughness?.baseColorTexture;
    delete m.pbrMetallicRoughness?.metallicRoughnessTexture;
  }
  let text = JSON.stringify(json);
  while (text.length % 4) text += " ";
  const head = new TextEncoder().encode(text);
  const rest = bytes.subarray(20 + jsonLength);
  const out = new Uint8Array(20 + head.length + rest.length);
  const o = new DataView(out.buffer);
  o.setUint32(0, 0x46546c67, true);
  o.setUint32(4, 2, true);
  o.setUint32(8, out.length, true);
  o.setUint32(12, head.length, true);
  o.setUint32(16, 0x4e4f534a, true);
  out.set(head, 20);
  out.set(rest, 20 + head.length);
  return out.buffer;
};

describe("B3653 (2): Vince toothpick rides the lower lip at the laugh peak", () => {
  it("at the laugh peak (jawOpen 0.36), applyFace places the toothpick's near end below the upper teeth's bottom edge (inside the lips' opening) on both tiers", async () => {
    const mix = LAUGH_MIX_BY_MAN.Vince;
    const shapes: Record<string, number> = { ...mix.hold };
    for (const [k, v] of Object.entries(mix.pulse)) shapes[k] = (shapes[k] ?? 0) + v;

    const loader = new GLTFLoader();
    for (const tier of TIERS) {
      const path = resolve(`public/assets/men/vince-head.${tier}.glb`);
      const ab = stripTextures(readFileSync(path));
      const gltf = await new Promise<{ scene: THREE.Group }>((res, rej) => loader.parse(ab, "", res, rej));
      const head = headOf("Vince", tier, gltf.scene);
      applyFace(head, {
        shapes,
        head: { yaw: 0, pitch: 0, roll: 0 },
        shoulders: { yaw: 0, pitch: 0, roll: 0 },
        eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } },
        blink: 0,
      } as unknown as Parameters<typeof applyFace>[1]);

      const pick = gltf.scene.getObjectByName("toothpick")!;
      const headNode = gltf.scene.getObjectByName("head")!;
      gltf.scene.updateMatrixWorld(true);
      const invHead = new THREE.Matrix4().copy(headNode.matrixWorld).invert();
      const v = new THREE.Vector3();
      const near = new THREE.Vector3();
      let minZ = Infinity;
      pick.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const p = mesh.geometry.attributes.position!;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(invHead);
          if (v.z < minZ) {
            minZ = v.z;
            near.copy(v);
          }
        }
      });

      const r = loadHeadPictureReader(path);
      const pos = deformMesh(r.head, shapes);
      const part = r.head.part;
      let upTeethMinY = Infinity;
      for (let i = 0; i < r.head.base.length / 3; i++) {
        if ((part ? part[i] : 0) !== 1) continue;
        const x = pos[i * 3]!;
        const y = pos[i * 3 + 1]!;
        if (Math.abs(x - near.x) < 0.015 && y < upTeethMinY) upTeethMinY = y;
      }

      console.log(
        `MEASURED B3653 (2) Vince ${tier} toothpick near end: y=${(near.y * 1000).toFixed(2)}mm vs upperTeethMinY=${(upTeethMinY * 1000).toFixed(2)}mm (belowUpper=${((upTeethMinY - near.y) * 1000).toFixed(2)}mm)`
      );
      expect(
        near.y,
        `Vince ${tier} toothpick near end y=${(near.y * 1000).toFixed(2)}mm stands above upper teeth bottom ${(upTeethMinY * 1000).toFixed(2)}mm`
      ).toBeLessThan(upTeethMinY);
    }
  });
});
