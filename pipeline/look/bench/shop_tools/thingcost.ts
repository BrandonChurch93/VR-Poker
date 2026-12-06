// WHAT EACH BOUGHT THING COSTS AS THE SHOP BUILDS IT (the lead's B605, 2). A bench tool; no part of `npm test`.
//   npx tsx pipeline/look/bench/shop_tools/thingcost.ts [--json <file>]
// For each of the eighteen things of the catalogue: the kind the table makes of it and how many things one
// buy is (src/scenes/table/kinds.ts, BOUGHT), and the shop's model of ONE thing of that kind
// (src/shop/props3d.ts, buildShopKindMesh, the model src/shop/draw3d.ts puts in the room on both tiers): its
// meshes, each with its triangles and what its material is. A mesh is one draw in the main pass and, while it
// casts a shadow, one more in the lamp's pass. Run in node there is no canvas, so a material that takes a
// picture in the browser (a label, the die's faces) shows `map: false` here; `picture` says what the source
// gives it.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { SHOP_ITEMS } from "../../../../src/shop/catalog";
import { buildShopKindMesh } from "../../../../src/shop/props3d";
import { BOUGHT, KINDS } from "../../../../src/scenes/table/kinds";

const hex = (c: THREE.Color): string => "#" + c.getHexString();
const out: unknown[] = [];
for (const item of SHOP_ITEMS) {
  const b = BOUGHT[item.id];
  const row = KINDS[b.kind];
  const model = buildShopKindMesh(b.kind, item.id, { shape: row.shape, size: row.size, colour: row.colour });
  model.updateMatrixWorld(true);
  const meshes: Record<string, unknown>[] = [];
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    const triangles = g.index ? g.index.count / 3 : g.getAttribute("position").count / 3;
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) {
      const s = mt as THREE.MeshPhysicalMaterial;
      meshes.push({
        mesh: m.name || "(no name)", triangles, type: s.type, colour: hex(s.color), roughness: s.roughness, metalness: s.metalness,
        vertexColors: s.vertexColors === true, map: !!s.map, emissive: s.emissive && s.emissive.getHex() !== 0 ? `${hex(s.emissive)} x ${s.emissiveIntensity}` : null,
        seeThrough: s.transparent === true ? `opacity ${s.opacity}` : null, bendsLight: (s.transmission ?? 0) > 0 ? `transmission ${s.transmission}` : null,
        alphaTest: s.alphaTest || null, side: s.side === THREE.DoubleSide ? "double" : s.side === THREE.BackSide ? "back" : "front", castShadow: m.castShadow === true,
      });
    }
  });
  const kinds = meshes.reduce((n, m) => n + 1 + (m.castShadow ? 1 : 0), 0);
  out.push({ item: item.id, kind: b.kind, thingsABuy: b.count, meshesAThing: meshes.length, trianglesAThing: meshes.reduce((n, m) => n + (m.triangles as number), 0), drawsAThingMainAndShadow: kinds, drawsABuy: kinds * b.count, meshes });
}
const j = process.argv.indexOf("--json");
if (j > 0 && process.argv[j + 1]) writeFileSync(process.argv[j + 1], JSON.stringify(out, null, 1) + "\n");
for (const t of out as { item: string; kind: string; thingsABuy: number; meshesAThing: number; trianglesAThing: number; drawsAThingMainAndShadow: number; drawsABuy: number; meshes: Record<string, unknown>[] }[]) {
  console.log(`${t.item}: kind ${t.kind}, ${t.thingsABuy} a buy; a thing is ${t.meshesAThing} meshes, ${t.trianglesAThing} triangles, ${t.drawsAThingMainAndShadow} draws (main and shadow); a buy ${t.drawsABuy} draws`);
  for (const m of t.meshes) console.log(`    ${String(m.triangles).padStart(5)} tri  ${m.type}  ${m.colour}  rough ${m.roughness} metal ${m.metalness}${m.vertexColors ? "  vertexColors" : ""}${m.map ? "  map" : ""}${m.emissive ? "  emissive " + m.emissive : ""}${m.seeThrough ? "  see-through " + m.seeThrough : ""}${m.bendsLight ? "  " + m.bendsLight : ""}${m.side !== "front" ? "  side " + m.side : ""}${m.castShadow ? "  casts" : "  no shadow"}`);
}
