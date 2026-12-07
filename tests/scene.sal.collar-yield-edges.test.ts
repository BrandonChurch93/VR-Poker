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

// B2086 (3) / B2116 (1): the same bar for the vest's shapes, `vestYieldL` and `vestYieldR` (the vest's upper rim beside the neck, baked
// by scripts/add-sal-collar-yield.mts): at full weight no triangle edge of the vest that the shape moves is longer
// than 1.5 times its length at rest, on both tiers. Read twice: the shape alone (the laugh, head level, where the
// collar's shape is at 0), and with every other shape of the same mesh at full weight as well (his cards, where both
// are at 1; on rough both shapes are on sal_body). An edge is read when the vest's shape moves either end.
// B2116 (1) / B2236 (1): and the same bar, read the same way, for the jacket's own shapes `jacketYieldL` and
// `jacketYieldR` (the jacket's collar beside the neck).
for (const kind of [
  { shape: "vestYield", order: "B2086 (3)", whose: "the vest's" },
  { shape: "jacketYield", order: "B2116 (1)", whose: "the jacket's" },
] as const)
describe(`${kind.order}: Sal ${kind.shape} edge-length ratio stays <= 1.5x at full weight on both tiers`, () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: no edge ${kind.whose} shape moves exceeds ${MAX_EDGE_RATIO}x rest length at ${kind.shape} = 1.0, alone and with the mesh's other shapes at 1.0`, async () => {
      const gltf = await parseGlb(join(BODY_DIR, `sal-body.${tier}.glb`));
      let foundTarget = 0;
      const read = { alone: { edges: 0, ratio: 1, at: "" }, together: { edges: 0, ratio: 1, at: "" } };
      let maxMoveMm = 0;
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const dict = mesh.morphTargetDictionary;
        const morphs = mesh.geometry?.morphAttributes.position;
        // B2171: the shape is two, one a side (`vestYieldL`, `vestYieldR`); each is read as the shape, the other
        // side's among "the mesh's other shapes".
        for (const name of Object.keys(dict ?? {}).filter((n) => n.startsWith(kind.shape)).sort()) {
        const shapeAt = dict?.[name];
        if (shapeAt === undefined || !morphs || !morphs[shapeAt]) continue;
        foundTarget++;
        const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
        const vest = morphs[shapeAt] as THREE.BufferAttribute;
        // The mesh's other shapes, less those of this kind and this side: film's jacket has the left's move twice
        // (`jacketYieldL`, `jacketYieldEdgeL`) and the draw gives the two no more than one whole move between them
        // (held by the row "B2116 (1)" of tests/scene.sal.pitch30-clearance.test.ts).
        const twin = new Set(Object.entries(dict ?? {}).filter(([n]) => n !== name && n.startsWith(kind.shape) && n.endsWith(name.slice(-1))).map(([, at]) => at));
        const others = morphs.filter((_m, k) => k !== shapeAt && !twin.has(k)) as THREE.BufferAttribute[];
        const index = mesh.geometry.getIndex();
        const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);
        const seen = new Set<string>();
        const moved = (i: number): number => Math.hypot(vest.getX(i), vest.getY(i), vest.getZ(i));
        const checkEdge = (a: number, b: number) => {
          const key = a < b ? `${a}:${b}` : `${b}:${a}`;
          if (seen.has(key)) return;
          seen.add(key);
          const ma = moved(a), mb = moved(b);
          if (ma < 1e-6 && mb < 1e-6) return;
          maxMoveMm = Math.max(maxMoveMm, ma * 1000, mb * 1000);
          const rx = pos.getX(b) - pos.getX(a), ry = pos.getY(b) - pos.getY(a), rz = pos.getZ(b) - pos.getZ(a);
          const restLen = Math.hypot(rx, ry, rz);
          if (restLen < 1e-6) return;
          let fx = rx + vest.getX(b) - vest.getX(a), fy = ry + vest.getY(b) - vest.getY(a), fz = rz + vest.getZ(b) - vest.getZ(a);
          for (const way of ["alone", "together"] as const) {
            if (way === "together") {
              for (const o of others) { fx += o.getX(b) - o.getX(a); fy += o.getY(b) - o.getY(a); fz += o.getZ(b) - o.getZ(a); }
            }
            const ratio = Math.hypot(fx, fy, fz) / restLen;
            read[way].edges++;
            if (ratio > read[way].ratio) read[way] = { edges: read[way].edges, ratio, at: `${mesh.name}[${a}-${b}] rest=${(restLen * 1000).toFixed(2)}mm` };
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
        }
      });
      console.log(
        `MEASURED ${kind.order.replace(" ", "")} ${tier} ${kind.shape} edges: targets=${foundTarget} edges read=${read.alone.edges} greatest move=${maxMoveMm.toFixed(2)}mm; alone worst ${read.alone.ratio.toFixed(3)}x ${read.alone.at}; with the mesh's other shapes worst ${read.together.ratio.toFixed(3)}x ${read.together.at}`,
      );
      expect(foundTarget, `${tier} must have the ${kind.shape}L and ${kind.shape}R morph targets`).toBeGreaterThanOrEqual(2);
      expect(read.alone.edges, `${tier} must have edges the ${kind.shape} shape moves`).toBeGreaterThan(0);
      expect(read.alone.ratio, `${tier} ${kind.shape} alone, worst edge ${read.alone.at}`).toBeLessThanOrEqual(MAX_EDGE_RATIO);
      expect(read.together.ratio, `${tier} ${kind.shape} with the mesh's other shapes, worst edge ${read.together.at}`).toBeLessThanOrEqual(MAX_EDGE_RATIO);
    });
  }
});
