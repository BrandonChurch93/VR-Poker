// B3497 (3): the turned pose of tick 124 (the head's yaw from tick 0: -20.3 degrees) seen by the collar row's camera.
// The copy shows the collar standing beside the jaw; the built man shows the level upper side of the rim there. The
// lead's aim for a form that stands the collar up, read on both tiers:
//   the rays whose first surface is the collar's upper side: under 100 of 2,952
//   the rays whose first surface is the standing collar:     over 250 of 2,952
// The counting is that of the B3387 (2) row in tests/scene.sal.collar.browser.test.ts (the same take, camera, box moved
// with the jaw's drawn place, and kinds of the cloth's faces), made here in Node alone so it can be read without a page.
// When this row was written (b20320dc) it read: rough upper side 396, standing 111; film 553, 103.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const W = 512;
const H = 384;
const FOV = 18;
const EYE: [number, number, number] = [0, 1.25, 0.9];
const AIM: [number, number, number] = [0.04, 1.01, -0.58];
const TURNED_TICK = 124;
/** B3497 (3): the upper side's most and the standing band's least, of the rays through the moved box. */
const UPPER_SIDE_UNDER = 100;
const STANDING_OVER = 250;
const LEVEL_NORMAL_Y = Math.SQRT1_2;
const UPPER_SIDE_FROM_M = 1.05;
const CLOTH_MESH: Record<"rough" | "film", string> = { rough: "sal_body", film: "sal_shirt" };

interface Counted {
  rays: number;
  upperSide: number;
  closingPiece: number;
  standing: number;
  shift: [number, number];
  yawDeg: number;
}

async function turnedCounts(tier: "rough" | "film"): Promise<Counted> {
  const take = makeWorldTake({ preset: "night.later", seed: 1987, line: "D2.10", captions: false });
  const man = await joinFromDisk(tier);
  try {
    seatSal(man, config);
    const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 30);
    cam.position.set(...EYE);
    cam.lookAt(...AIM);
    cam.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    let headBone: THREE.Object3D | null = null;
    man.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.visible) meshes.push(o as THREE.Mesh);
      if ((o as THREE.Bone).isBone && o.name.toLowerCase() === "head") headBone = o;
    });
    const head = meshes.find((m) => m.name === "head")!;
    const cloth = meshes.find((m) => m.name === CLOTH_MESH[tier])!;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const toPx = (p: THREE.Vector3): [number, number] => {
      const q = p.clone().project(cam);
      return [(q.x * 0.5 + 0.5) * W, (1 - (q.y * 0.5 + 0.5)) * H];
    };
    const pose = (tick: number): void => {
      man.drawAt(worldAt(take, tick), tick);
      man.root.updateMatrixWorld(true);
      for (const m of meshes) (m as THREE.SkinnedMesh).skeleton?.update();
    };
    pose(0);
    const rest = headBone!.getWorldQuaternion(new THREE.Quaternion()).invert();
    const x0 = Math.floor(W * 0.6);
    const x1 = Math.floor(W * 0.68);
    const y0 = Math.floor(H * 0.25);
    const y1 = Math.floor(H * 0.44);
    // the jaw's drawn place: the point of the head facing the camera that is drawn nearest the box's middle at rest
    const normals = head.geometry.getAttribute("normal");
    const nm = new THREE.Matrix3().getNormalMatrix(head.matrixWorld);
    let jaw = -1;
    let nearest = Infinity;
    for (let i = 0; i < normals.count; i++) {
      head.getVertexPosition(i, v).applyMatrix4(head.matrixWorld);
      n.fromBufferAttribute(normals, i).applyMatrix3(nm);
      if (n.dot(v.clone().sub(cam.position)) >= 0) continue;
      const [x, y] = toPx(v);
      const d = Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2);
      if (d < nearest) {
        nearest = d;
        jaw = i;
      }
    }
    const jawPx = (): [number, number] => toPx(head.getVertexPosition(jaw, v).applyMatrix4(head.matrixWorld));
    const restPx = jawPx();
    pose(TURNED_TICK);
    const yawDeg =
      (new THREE.Euler().setFromQuaternion(headBone!.getWorldQuaternion(new THREE.Quaternion()).multiply(rest), "YXZ").y * 180) / Math.PI;
    const at = jawPx();
    const shift: [number, number] = [Math.round(at[0] - restPx[0]), Math.round(at[1] - restPx[1])];
    const bx0 = x0 + shift[0];
    const bx1 = x1 + shift[0];
    const by0 = y0 + shift[1];
    const by1 = y1 + shift[1];
    const cut: { mesh: THREE.Mesh; kinds: string[] }[] = [];
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    const C = new THREE.Vector3();
    for (const m of meshes) {
      const file = m.geometry.getAttribute("position");
      const colour = m.geometry.getAttribute("color");
      const world = new Float32Array(file.count * 3);
      const sx = new Float32Array(file.count);
      const sy = new Float32Array(file.count);
      for (let i = 0; i < file.count; i++) {
        m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
        world.set([v.x, v.y, v.z], i * 3);
        const [x, y] = toPx(v);
        sx[i] = x;
        sy[i] = y;
      }
      const index = m.geometry.index;
      const faces = (index ? index.count : file.count) / 3;
      const kept: number[] = [];
      const kinds: string[] = [];
      for (let f = 0; f < faces; f++) {
        const a = index ? index.getX(f * 3) : f * 3;
        const b = index ? index.getX(f * 3 + 1) : f * 3 + 1;
        const c = index ? index.getX(f * 3 + 2) : f * 3 + 2;
        if (Math.max(sx[a]!, sx[b]!, sx[c]!) < bx0 - 1 || Math.min(sx[a]!, sx[b]!, sx[c]!) > bx1 + 1) continue;
        if (Math.max(sy[a]!, sy[b]!, sy[c]!) < by0 - 1 || Math.min(sy[a]!, sy[b]!, sy[c]!) > by1 + 1) continue;
        kept.push(a, b, c);
        let kind = m.name;
        if (m === cloth) {
          // rough: the body is one mesh; its collar is the cream of its points' colours. film: the shirt is a mesh.
          let cream = tier === "film";
          if (tier === "rough" && colour) {
            const r = (colour.getX(a) + colour.getX(b) + colour.getX(c)) / 3;
            const g = (colour.getY(a) + colour.getY(b) + colour.getY(c)) / 3;
            cream = r > 0.55 && g > 0.4;
          }
          if (cream) {
            A.fromBufferAttribute(file, a);
            B.fromBufferAttribute(file, b);
            C.fromBufferAttribute(file, c);
            const up = Math.abs(B.clone().sub(A).cross(C.clone().sub(A)).normalize().y);
            const low = Math.min(A.y, B.y, C.y);
            kind = up > LEVEL_NORMAL_Y ? (low >= UPPER_SIDE_FROM_M ? "upper side" : "closing piece") : "standing";
          } else kind = `${m.name} (not the collar)`;
        }
        kinds.push(kind);
      }
      if (kept.length === 0) continue;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(world, 3));
      geometry.setIndex(kept);
      cut.push({ mesh: new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), kinds });
    }
    const ray = new THREE.Raycaster();
    const first = new Map<string, number>();
    let rays = 0;
    for (let y = by0; y < by1; y++) {
      for (let x = bx0; x < bx1; x++) {
        rays++;
        ray.setFromCamera(new THREE.Vector2(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2), cam);
        let best = Infinity;
        let kind = "nothing";
        for (const part of cut) {
          const hit = ray.intersectObject(part.mesh, false)[0];
          if (hit && hit.distance < best) {
            best = hit.distance;
            kind = part.kinds[hit.faceIndex!]!;
          }
        }
        first.set(kind, (first.get(kind) ?? 0) + 1);
      }
    }
    for (const part of cut) {
      part.mesh.geometry.dispose();
      (part.mesh.material as THREE.Material).dispose();
    }
    return {
      rays,
      upperSide: first.get("upper side") ?? 0,
      closingPiece: first.get("closing piece") ?? 0,
      standing: first.get("standing") ?? 0,
      shift,
      yawDeg,
    };
  } finally {
    man.dispose();
  }
}

describe("B3497 (3): the collar stands beside the jaw in the turned pose of tick 124", () => {
  beforeAll(async () => {
    await readTheList();
  });
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: upper side under ${UPPER_SIDE_UNDER} rays and standing collar over ${STANDING_OVER} of the moved box`, async () => {
      const got = await turnedCounts(tier);
      console.log(
        `B3497 (3) ${tier} tick ${TURNED_TICK}: head yaw from tick 0 ${got.yawDeg.toFixed(1)} deg; box moved ${got.shift[0]},${got.shift[1]} px; ` +
          `of ${got.rays} rays: upper side ${got.upperSide} (aim under ${UPPER_SIDE_UNDER}), standing ${got.standing} (aim over ${STANDING_OVER}), closing piece ${got.closingPiece}`,
      );
      expect(got.rays).toBe(2952);
      expect(got.upperSide, `${tier}: rays whose first surface is the collar's upper side`).toBeLessThan(UPPER_SIDE_UNDER);
      expect(got.standing, `${tier}: rays whose first surface is the standing collar`).toBeGreaterThan(STANDING_OVER);
    }, 120000);
  }
});
