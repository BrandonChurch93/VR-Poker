// B2779 (3) & B2819 (3): THE MADE CAP OF THE SHIRT'S TOP DOES NOT SHOW BESIDE THE JAW.
//
// The shirt's top is closed by a made thing: a level piece (every point of it at one height in the file) that
// lies beside the neck. At the lean of tick 124 of night.later (seed 1987, line D2.10) the collar's camera
// looks onto it beside the jaw at his left, and it is drawn as a pale piece standing free of the collar.
// Both readers of the sheet c73 put "the cap alone, 20 mm down" before the cap as it stood in the two rows
// where the three kinds differ (the rough tier at 1x and 3x), and the lead carried it (B2819 (3)): the cap
// lies 20 mm lower in public/assets/men/sal-body.rough.glb, by scripts/lower-sal-shirt-cap.mts.
//
// THE ROW. On both tiers, with the list read as the page reads it, the man is posed in Node at rest and at
// ticks 58 and 124; through every px of the box beside the jaw (x=[0.60..0.68], y=[0.25..0.44] of the
// 512x384 still of tests/scene.sal.collar.browser.test.ts, the same camera, moved with the jaw's drawn place
// as B2779 (2) has it) a ray is cast, and the rays whose first surface is a level face of the shirt's top
// are counted. A level face: a triangle of the body's cloth mesh (rough: "sal_body"; film: "sal_shirt")
// whose three points lie within 0.5 mm of one height in the file, between 1.00 m and 1.07 m. (The collar's
// rim has level faces of its own, its upper edge, at 1.085 m to 1.099 m in both files; they are the collar
// and not the cap, and 6 rays land on them at rest on film.)
//
// THE BAR: fewer than 1 ray in 1,000 of the box's, that is 2 of its 2,952 at most, at each of the three
// ticks. MEASURED on the rough tier at tick 124: 113 as the cap stood (all at 1.045 m in the file); 1 with
// the cap 20 mm down, the kind the readers read and the one in the file now; 0 from 21 mm down on. The bar
// was written after those three readings were seen; a bar of 0 would want a cap 1 mm lower than the one read.
// Film reads 0 at all three ticks, before and after.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const W = 512;
const H = 384;
const EYE = [0, 1.25, 0.9] as const;
const AIM = [0.04, 1.01, -0.58] as const;
const FOV = 18;
const BOX = { x0: Math.floor(W * 0.6), x1: Math.floor(W * 0.68), y0: Math.floor(H * 0.25), y1: Math.floor(H * 0.44) };
const TICKS = [0, 58, 124] as const;
/** Three points within this of one height in the file make a level face. */
const LEVEL_M = 0.0005;
/** Level faces below this height in the file are not the shirt's top. */
const TOP_FROM_M = 1.0;
/** Level faces from this height up are the upper edge of the collar's rim, not the cap. */
const TOP_TO_M = 1.07;
/** Rays of the box that may land first on a level face of the shirt's top: fewer than 1 in 1,000 of its 2,952. */
const CAP_RAYS_MOST = 2;
const CLOTH: Record<"rough" | "film", string> = { rough: "sal_body", film: "sal_shirt" };

interface CapRead {
  tick: number;
  shift: [number, number];
  rays: number;
  level: number;
  levelHeights: string;
  first: string;
}

async function readCap(tier: "rough" | "film"): Promise<CapRead[]> {
  const take = makeWorldTake({ preset: "night.later", seed: 1987, line: "D2.10", captions: false });
  const man = await joinFromDisk(tier);
  try {
    seatSal(man, config);
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 30);
    cam.position.set(EYE[0], EYE[1], EYE[2]);
    cam.lookAt(AIM[0], AIM[1], AIM[2]);
    cam.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    man.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.visible) meshes.push(o as THREE.Mesh);
    });
    const head = meshes.find((m) => m.name === "head");
    if (!head) throw new Error(`${tier}: no mesh named "head" on the built man`);
    if (!meshes.some((m) => m.name === CLOTH[tier])) throw new Error(`${tier}: no mesh named "${CLOTH[tier]}" on the built man`);
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const toPx = (p: THREE.Vector3): [number, number] => {
      const q = p.clone().project(cam);
      return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H];
    };
    const pose = (tick: number): void => {
      man.drawAt(worldAt(take, tick), tick);
      man.root.updateMatrixWorld(true);
    };
    // The jaw's drawn place (B2779 (2)): of the head's points that face the camera at rest, the one drawn nearest
    // the middle of the box at rest.
    pose(0);
    const cx = (BOX.x0 + BOX.x1) / 2;
    const cy = (BOX.y0 + BOX.y1) / 2;
    const normals = head.geometry.getAttribute("normal");
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(head.matrixWorld);
    let jaw = -1;
    let nearest = Infinity;
    for (let i = 0; i < normals.count; i++) {
      head.getVertexPosition(i, v).applyMatrix4(head.matrixWorld);
      n.fromBufferAttribute(normals, i).applyMatrix3(normalMatrix);
      if (n.dot(v.clone().sub(cam.position)) >= 0) continue;
      const [x, y] = toPx(v);
      const d = Math.hypot(x - cx, y - cy);
      if (d < nearest) {
        nearest = d;
        jaw = i;
      }
    }
    if (jaw < 0) throw new Error(`${tier}: no point of the head faces the camera at rest`);
    const jawPx = (): [number, number] => toPx(head.getVertexPosition(jaw, v).applyMatrix4(head.matrixWorld));
    const restPx = jawPx();

    const reads: CapRead[] = [];
    const ray = new THREE.Raycaster();
    for (const tick of TICKS) {
      pose(tick);
      const at = jawPx();
      const shift: [number, number] = [Math.round(at[0] - restPx[0]), Math.round(at[1] - restPx[1])];
      const x0 = BOX.x0 + shift[0];
      const x1 = BOX.x1 + shift[0];
      const y0 = BOX.y0 + shift[1];
      const y1 = BOX.y1 + shift[1];
      // Each mesh as it is drawn at the tick, cut down to the triangles whose drawn place touches the box.
      const drawn: { name: string; mesh: THREE.Mesh; level: boolean[]; height: number[] }[] = [];
      for (const m of meshes) {
        const g = m.geometry;
        const file = g.getAttribute("position");
        const count = file.count;
        const world = new Float32Array(count * 3);
        const sx = new Float32Array(count);
        const sy = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
          world.set([v.x, v.y, v.z], i * 3);
          const [x, y] = toPx(v);
          sx[i] = x;
          sy[i] = y;
        }
        const index = g.index;
        const faces = index ? index.count / 3 : count / 3;
        const kept: number[] = [];
        const level: boolean[] = [];
        const height: number[] = [];
        for (let f = 0; f < faces; f++) {
          const a = index ? index.getX(f * 3) : f * 3;
          const b = index ? index.getX(f * 3 + 1) : f * 3 + 1;
          const c = index ? index.getX(f * 3 + 2) : f * 3 + 2;
          if (Math.max(sx[a]!, sx[b]!, sx[c]!) < x0 - 1 || Math.min(sx[a]!, sx[b]!, sx[c]!) > x1 + 1) continue;
          if (Math.max(sy[a]!, sy[b]!, sy[c]!) < y0 - 1 || Math.min(sy[a]!, sy[b]!, sy[c]!) > y1 + 1) continue;
          kept.push(a, b, c);
          const ya = file.getY(a);
          const yb = file.getY(b);
          const yc = file.getY(c);
          const low = Math.min(ya, yb, yc);
          level.push(m.name === CLOTH[tier] && Math.max(ya, yb, yc) - low <= LEVEL_M && low >= TOP_FROM_M && low < TOP_TO_M);
          height.push(low);
        }
        if (kept.length === 0) continue;
        const cut = new THREE.BufferGeometry();
        cut.setAttribute("position", new THREE.BufferAttribute(world, 3));
        cut.setIndex(kept);
        drawn.push({ name: m.name, mesh: new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), level, height });
      }
      let rays = 0;
      let levelHits = 0;
      const heights = new Map<string, number>();
      const first = new Map<string, number>();
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          rays++;
          ray.setFromCamera(new THREE.Vector2(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2), cam);
          let best: THREE.Intersection | null = null;
          let from: (typeof drawn)[number] | null = null;
          for (const d of drawn) {
            const hit = ray.intersectObject(d.mesh, false)[0];
            if (hit && (!best || hit.distance < best.distance)) {
              best = hit;
              from = d;
            }
          }
          const name = from ? from.name : "nothing";
          first.set(name, (first.get(name) ?? 0) + 1);
          if (best && from && from.level[best.faceIndex!]) {
            levelHits++;
            const h = from.height[best.faceIndex!]!.toFixed(3);
            heights.set(h, (heights.get(h) ?? 0) + 1);
          }
        }
      }
      for (const d of drawn) {
        d.mesh.geometry.dispose();
        (d.mesh.material as THREE.Material).dispose();
      }
      reads.push({
        tick,
        shift,
        rays,
        level: levelHits,
        levelHeights: [...heights.entries()].map(([h, k]) => `${k} at ${h} m`).join(", ") || "none",
        first: [...first.entries()].sort((p, q) => q[1] - p[1]).map(([k, c]) => `${k} ${c}`).join(", "),
      });
    }
    return reads;
  } finally {
    man.dispose();
  }
}

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))("B2779 (3) & B2819 (3): the made cap of Sal's shirt's top beside the jaw", () => {
  const read: Partial<Record<"rough" | "film", CapRead[]>> = {};

  beforeAll(async () => {
    await readTheList();
    for (const tier of ["rough", "film"] as const) read[tier] = await readCap(tier);
  }, 180_000);

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: of the rays through the box beside the jaw, ${CAP_RAYS_MOST} at most land first on a level face of the shirt's top, at rest and at ticks 58 and 124`, () => {
      const reads = read[tier]!;
      for (const r of reads) {
        console.log(
          `B2819 (3) ${tier} tick ${r.tick}: box moved ${r.shift[0]},${r.shift[1]} px with the jaw; ${r.rays} rays; on a level face of the shirt's top ${r.level} (${r.levelHeights}); first surfaces: ${r.first}`,
        );
      }
      for (const r of reads) expect(r.level, `${tier} tick ${r.tick}: rays landing first on a level face of the shirt's top (${r.levelHeights})`).toBeLessThanOrEqual(CAP_RAYS_MOST);
    });
  }
});
