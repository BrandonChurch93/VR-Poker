// The hands' builder, by the lead's B6452 (5): the FILM tier's cloth AT REST by the same ring print, by file alone,
// beside the rough tier's at rest (a check of the read against the posed print ring2.ad2d9f1e.txt).
// No night, no tick, no pose: each file is loaded in Node and its cloth's points are read where the file has them
// (after captureClayHandRest, as the page and the posed print take the rest; getVertexPosition, times the mesh's
// world matrix). The cloth: in the rough file the points
// of the part "cuff" in the main draw of the mesh that carries parts; in the film file (BY FILE build.film.json:
// separate meshes, "parts": null) every mesh whose name, or whose parent's name, holds "denim_cuff".
// The ring at a place: the cloth's points within 10 mm of the place along z (the arm at rest runs along z from
// the wrist at the file's origin). Its middle: their mean. Half-width: the most any point lies from the middle.
// Places: the print's five (40, 80, 120, 160, 200 mm) and, added because my papers name the limit, 240 and 280 mm.
// Read-only: no src line changed, nothing drawn.
//   npx tsx /tmp/wp/fo14/rest.print.mts > /tmp/wp/fo14/rest.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HAND_PART, captureClayHandRest } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";

const PLACES_M = [0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28];
const SLAB_M = 0.01;
const mm = (v: number): string => (v * 1000).toFixed(2);
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

const main = async (): Promise<void> => {
  const most: Record<string, number> = {};
  for (const tier of ["rough", "film"] as const) {
    for (const side of ["left", "right"] as const) {
      const file = `public/models/hands/${side}-hand.${tier}.glb`;
      let scene: THREE.Object3D;
      try {
        const buf = fs.readFileSync(`/home/user/workspace/VR-Poker/${file}`);
        const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
        scene = gltf.scene;
        try { scene = captureClayHandRest(gltf.scene).root; } catch (e) { console.log(`REST ${tier} ${side}: captureClayHandRest threw (${String(e).slice(0, 120)}); the loaded scene is read as it is`); }
      } catch (e) {
        console.log(`REST ${tier} ${side}: NOT LOADED in Node: ${String(e).slice(0, 160)}`);
        continue;
      }
      scene.updateMatrixWorld(true);
      const pts: THREE.Vector3[] = [];
      const names: string[] = [];
      scene.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!(o as THREE.Mesh).isMesh) return;
        const geo = m.geometry;
        const part = geo.getAttribute("_part");
        const named = `${o.name} ${o.parent?.name ?? ""}`.includes("denim_cuff");
        if (tier === "rough" ? !part : !named) return;
        if (m.isSkinnedMesh) m.skeleton.update();
        const set = new Set<number>();
        const index = geo.index;
        const count = geo.getAttribute("position").count;
        if (index) {
          const from = geo.drawRange.start;
          const to = Math.min(index.count, from + geo.drawRange.count);
          for (let i = from; i < to; i++) set.add(index.getX(i));
        } else for (let i = 0; i < count; i++) set.add(i);
        let n = 0;
        for (const i of set) {
          if (part && Math.round(part.getX(i)) !== HAND_PART.cuff) continue;
          const v = new THREE.Vector3();
          if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(geo.getAttribute("position"), i);
          pts.push(v.applyMatrix4(m.matrixWorld));
          n++;
        }
        names.push(`"${o.name}" skinned ${m.isSkinnedMesh === true} ${n} of ${count} points`);
      });
      if (!pts.length) { console.log(`REST ${tier} ${side}: no cloth found`); continue; }
      let z0 = Infinity; let z1 = -Infinity;
      for (const p of pts) { z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
      console.log(`REST ${tier} ${side}: ${file}; cloth meshes: ${names.join("; ")}; ${pts.length} points; along the arm ${mm(z0)} to ${mm(z1)} mm`);
      for (const s of PLACES_M) {
        const ring = pts.filter((p) => Math.abs(p.z - s) <= SLAB_M);
        if (ring.length < 8) { console.log(`REST ${tier} ${side} ${mm(s)} mm: no ring (${ring.length} points)`); continue; }
        const mid = ring.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / ring.length);
        let half = 0; let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
        for (const p of ring) {
          half = Math.max(half, p.distanceTo(mid));
          x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
        }
        const off = Math.hypot(mid.x, mid.y);
        console.log(`REST ${tier} ${side} ${mm(s)} mm: ${ring.length} points; half-width ${mm(half)} mm; the ring's middle ${mm(off)} mm from the line through the file's origin along the arm; across ${mm(x0)} to ${mm(x1)} mm; up and down ${mm(y0)} to ${mm(y1)} mm`);
        if (s <= 0.2 + 1e-9) most[`${tier} to 200 mm`] = Math.max(most[`${tier} to 200 mm`] ?? 0, half);
        most[`${tier} to 280 mm`] = Math.max(most[`${tier} to 280 mm`] ?? 0, half);
      }
    }
  }
  for (const [k, x] of Object.entries(most).sort()) console.log(`REST TOTAL: the largest half-width, ${k}: ${mm(x)} mm`);
};
void main();
