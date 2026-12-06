import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { readHeadGlb } from "./faces.sheet-reader";

const ROOT = resolve(__dirname, "..");

describe("B1312 (3): sheet reader carries every node's rotation", () => {
  it("transforms Vince 9262cd92 eyeball_L and eyeball_R vertices by the node's full TRS (including rotation)", () => {
    const filePath = resolve(ROOT, "public/assets/men/vince-head.film.glb");
    const buf = readFileSync(filePath);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
    const binOff = 28 + jsonLen;

    const meshes = readHeadGlb(filePath);
    const nodes: Array<{
      name?: string;
      mesh?: number;
      children?: number[];
      translation?: [number, number, number];
      rotation?: [number, number, number, number];
      scale?: [number, number, number];
    }> = gltf.nodes ?? [];
    const parent = new Map<number, number>();
    for (let i = 0; i < nodes.length; i++) {
      for (const ch of nodes[i]!.children ?? []) parent.set(ch, i);
    }
    const worldMatrixOf = (ni: number): THREE.Matrix4 => {
      const chain: number[] = [];
      let cur: number | undefined = ni;
      while (cur !== undefined) {
        chain.push(cur);
        cur = parent.get(cur);
      }
      const out = new THREE.Matrix4();
      for (let i = chain.length - 1; i >= 0; i--) {
        const n = nodes[chain[i]!]!;
        const t = n.translation ?? [0, 0, 0];
        const r = n.rotation ?? [0, 0, 0, 1];
        const s = n.scale ?? [1, 1, 1];
        out.multiply(
          new THREE.Matrix4().compose(
            new THREE.Vector3(t[0], t[1], t[2]),
            new THREE.Quaternion(r[0], r[1], r[2], r[3]),
            new THREE.Vector3(s[0], s[1], s[2]),
          ),
        );
      }
      return out;
    };

    for (const eyeName of ["eyeball_L", "eyeball_R"]) {
      const ni = nodes.findIndex((n) => n.name === eyeName);
      expect(ni, `${eyeName} node present`).toBeGreaterThanOrEqual(0);
      const nd = nodes[ni]!;
      expect(nd.rotation, `${eyeName} carries a non-identity rest rotation in 9262cd92`).toBeDefined();

      const mesh = meshes.get(eyeName)!;
      expect(mesh, `${eyeName} loaded by readHeadGlb`).toBeDefined();

      const prim = gltf.meshes[nd.mesh!].primitives[0];
      const acc = gltf.accessors[prim.attributes.POSITION];
      const bv = gltf.bufferViews[acc.bufferView];
      const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);

      const mat = worldMatrixOf(ni);

      let maxErr = 0;
      const v = new THREE.Vector3();
      for (let i = 0; i < acc.count; i++) {
        v.set(
          buf.readFloatLE(start + i * 12),
          buf.readFloatLE(start + i * 12 + 4),
          buf.readFloatLE(start + i * 12 + 8),
        ).applyMatrix4(mat);
        const dx = mesh.base[i * 3]! - v.x;
        const dy = mesh.base[i * 3 + 1]! - v.y;
        const dz = mesh.base[i * 3 + 2]! - v.z;
        const err = Math.hypot(dx, dy, dz);
        if (err > maxErr) maxErr = err;
      }
      console.log(`MEASURED B1312 (3) ${eyeName} max vertex error vs node TRS: ${(maxErr * 1000).toFixed(4)} mm`);
      expect(maxErr, `${eyeName} vertices must match full node TRS including rotation`).toBeLessThan(1e-5);
    }
  });
});
