// A BOUGHT DIE SHOWS THE FACE THE GAME COUNTS (the table's mail, Dec 15, 2026; the lead's B8140 and B8226). The
// table reads a die's upward face with dieFaceOf (src/scenes/table/dieface.ts); the shop draws a bought die with
// buildShopKindMesh("die"). This reads the pips drawn on each of the model's six faces from its own picture cells
// and holds them against what the table counts with that face up. No frame is taken: a headset and a browser UNKNOWN.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Quat } from "../src/core/world";
import { dieFaceOf } from "../src/scenes/table/dieface";
import { buildShopKindMesh } from "../src/shop/props3d";

describe("the pips on a bought die", () => {
  it("each of its six faces, turned up, shows the number the table counts for a die lying so; opposite faces add to 7", () => {
    const g = buildShopKindMesh("die", "dice", { shape: "box", size: [0.022, 0.022, 0.022], colour: 0xffffff });
    let mesh: THREE.Mesh | null = null;
    g.traverse((o) => { if (mesh === null && (o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === "BoxGeometry") mesh = o as THREE.Mesh; });
    expect(mesh).not.toBeNull();
    const geo = mesh!.geometry;
    const uv = geo.attributes.uv!;
    const normal = geo.attributes.normal!;
    const shown: Record<string, number> = {};
    for (let f = 0; f < 6; f++) {
      let u = 0;
      let v = 0;
      for (let k = 0; k < 4; k++) { u += uv.getX(f * 4 + k) / 4; v += uv.getY(f * 4 + k) / 4; }
      // The picture's cells (makeDieGeometry): three across, two down, the top row the upper half of v.
      const pips = (v > 0.5 ? 0 : 3) + Math.floor(u * 3) + 1;
      const n = new THREE.Vector3(normal.getX(f * 4), normal.getY(f * 4), normal.getZ(f * 4)).applyQuaternion(mesh!.quaternion);
      // The turn that brings this face's normal up, and what the table counts for a die turned so.
      const q = new THREE.Quaternion().setFromUnitVectors(n.clone().normalize(), new THREE.Vector3(0, 1, 0));
      const counted = dieFaceOf([q.x, q.y, q.z, q.w] as Quat);
      shown[`${n.x.toFixed(0)},${n.y.toFixed(0)},${n.z.toFixed(0)}`] = pips;
      expect(pips, `the face with normal ${n.toArray().map((x) => x.toFixed(0)).join(",")} up: drawn ${pips}, counted ${counted}`).toBe(counted);
    }
    expect(Object.values(shown).sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(shown["1,0,0"]! + shown["-1,0,0"]!).toBe(7);
    expect(shown["0,1,0"]! + shown["0,-1,0"]!).toBe(7);
    expect(shown["0,0,1"]! + shown["0,0,-1"]!).toBe(7);
  });
});
