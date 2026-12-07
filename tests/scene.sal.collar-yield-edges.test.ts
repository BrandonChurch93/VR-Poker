// B1911 (3): Under the collarYield morph target at full weight (1.0), no triangle
// edge of the collar and the tie's top is longer than 1.5 times its length at rest,
// on both rough and film tiers. Prevents partial-wing vertex pulls from tearing or
// spiking triangles across collar wings or collapsing the tie knot.
import { describe, it, expect } from "vitest";
import { join } from "node:path";
import * as THREE from "three";
import { parseGlb } from "../src/scenes/sal/built/testing";

const BODY_DIR = process.env.FACES_BODY_DIR ?? "public/assets/men";
const MAX_EDGE_RATIO = 1.5;

describe("B1911 (3): Sal collarYield edge-length ratio stays <= 1.5x at full weight on both tiers", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: no collar/tie-top edge exceeds ${MAX_EDGE_RATIO}x rest length at collarYield = 1.0`, async () => {
      const gltf = await parseGlb(join(BODY_DIR, `sal-body.${tier}.glb`));
      let foundTarget = 0;
      let checkedEdges = 0;
      let worst = {
        mesh: "",
        a: -1,
        b: -1,
        restMm: 0,
        fullMm: 0,
        ratio: 1,
        aDispMm: 0,
        bDispMm: 0,
      };

      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const dict = mesh.morphTargetDictionary;
        if (!dict || dict["collarYield"] === undefined) return;
        const idx = dict["collarYield"];
        const morphPositions = mesh.geometry.morphAttributes.position;
        if (!morphPositions || !morphPositions[idx]) return;
        foundTarget++;

        const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
        const delta = morphPositions[idx] as THREE.BufferAttribute;
        const index = mesh.geometry.getIndex();
        const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);

        const seen = new Set<string>();
        const checkEdge = (a: number, b: number) => {
          const lo = a < b ? a : b;
          const hi = a < b ? b : a;
          const key = `${lo}:${hi}`;
          if (seen.has(key)) return;
          seen.add(key);

          const dax = delta.getX(a), day = delta.getY(a), daz = delta.getZ(a);
          const dbx = delta.getX(b), dby = delta.getY(b), dbz = delta.getZ(b);
          const aDisp = Math.hypot(dax, day, daz);
          const bDisp = Math.hypot(dbx, dby, dbz);
          if (aDisp < 1e-6 && bDisp < 1e-6) return;

          const ax = pos.getX(a), ay = pos.getY(a), az = pos.getZ(a);
          const bx = pos.getX(b), by = pos.getY(b), bz = pos.getZ(b);
          const restLen = Math.hypot(bx - ax, by - ay, bz - az);
          if (restLen < 1e-6) return;

          const fx = (bx + dbx) - (ax + dax);
          const fy = (by + dby) - (ay + day);
          const fz = (bz + dbz) - (az + daz);
          const fullLen = Math.hypot(fx, fy, fz);
          const ratio = fullLen / restLen;
          checkedEdges++;

          if (ratio > worst.ratio) {
            worst = {
              mesh: mesh.name,
              a,
              b,
              restMm: restLen * 1000,
              fullMm: fullLen * 1000,
              ratio,
              aDispMm: aDisp * 1000,
              bDispMm: bDisp * 1000,
            };
          }
        };

        for (let t = 0; t < triCount; t++) {
          const i0 = index ? index.getX(t * 3) : t * 3;
          const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
          const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
          checkEdge(i0, i1);
          checkEdge(i1, i2);
          checkEdge(i2, i0);
        }
      });

      console.log(
        `MEASURED B1911(3) ${tier} collarYield edges: targets=${foundTarget} activeEdges=${checkedEdges} worst=${worst.mesh}[${worst.a}-${worst.b}] rest=${worst.restMm.toFixed(2)}mm full=${worst.fullMm.toFixed(2)}mm ratio=${worst.ratio.toFixed(3)}x (disp=${worst.aDispMm.toFixed(2)}/${worst.bDispMm.toFixed(2)}mm)`,
      );
      expect(foundTarget, `${tier} must have collarYield morph target`).toBeGreaterThan(0);
      expect(checkedEdges, `${tier} must have active collarYield edges`).toBeGreaterThan(0);
      expect(
        worst.ratio,
        `${tier} worst edge ${worst.mesh}[${worst.a}-${worst.b}] rest=${worst.restMm.toFixed(2)}mm full=${worst.fullMm.toFixed(2)}mm ratio=${worst.ratio.toFixed(3)}x`,
      ).toBeLessThanOrEqual(MAX_EDGE_RATIO);
    });
  }
});
