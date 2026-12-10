// B5937 (3) (Dec 10, 2026): Sal cigar vs upper teeth 3D clearance bar, committed BEFORE any sideways shift
// and read RED FIRST on f88363a06c343e6a81fdd4435952578d9cdbf4c6.
//
// Metric: signed 3D clearance (mm) from every front visible upper-tooth vertex (`_part === 1`, head-local Z >= 25 mm)
// to the cigar barrel capsule (fitted along cigar principal axis with 90th-percentile barrel radius ~13.7 mm).
// Full-arch `_part === 1` clearance (including hidden rear molars Z < 25 mm) is logged alongside.
//
// Bar (named by faces builder per B5937 (3)):
//   front upper-tooth clearance >= +0.50 mm AND 0 front upper-tooth vertices inside the cigar barrel
//   on BOTH film and rough at BOTH smile and laugh peak.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { builtSal, builtState } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";

const FRONT_TEETH_MIN_Z_M = 0.025;
const MIN_FRONT_CLEARANCE_MM = 0.5;

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

function cigarVertsLocal(cigarNode: THREE.Object3D, headInv: THREE.Matrix4): THREE.Vector3[] {
  cigarNode.updateMatrixWorld(true);
  const pts: THREE.Vector3[] = [];
  cigarNode.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(headInv));
    }
  });
  return pts;
}

function upperTeethVertsLocal(headMesh: THREE.Mesh): { all: THREE.Vector3[]; front: THREE.Vector3[] } {
  const pos = headMesh.geometry.attributes.position!;
  const partAttr = headMesh.geometry.attributes._part!;
  const morphPos = headMesh.geometry.morphAttributes?.position;
  const inf = headMesh.morphTargetInfluences;
  const all: THREE.Vector3[] = [];
  const front: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    if (Math.round(partAttr.getX(i)) !== 1) continue;
    const v = new THREE.Vector3().fromBufferAttribute(pos, i);
    if (morphPos && inf) {
      for (let m = 0; m < morphPos.length; m++) {
        const w = inf[m] ?? 0;
        if (w !== 0) {
          const mp = morphPos[m]!;
          v.x += w * mp.getX(i);
          v.y += w * mp.getY(i);
          v.z += w * mp.getZ(i);
        }
      }
    }
    all.push(v);
    if (v.z >= FRONT_TEETH_MIN_Z_M) front.push(v);
  }
  return { all, front };
}

function signedClearanceMm(
  cigarPts: THREE.Vector3[],
  teethPts: THREE.Vector3[],
): { minSignedMm: number; insideCount: number; radiusMm: number } {
  const mean = new THREE.Vector3();
  for (const p of cigarPts) mean.add(p);
  mean.divideScalar(cigarPts.length);

  let axis = new THREE.Vector3(1, 0, 0);
  for (let it = 0; it < 20; it++) {
    const next = new THREE.Vector3();
    for (const p of cigarPts) {
      const d = p.clone().sub(mean);
      next.addScaledVector(d, d.dot(axis));
    }
    axis = next.normalize();
  }
  if (axis.x < 0) axis.negate();

  let sMin = Infinity;
  let sMax = -Infinity;
  const radii: number[] = [];
  for (const p of cigarPts) {
    const d = p.clone().sub(mean);
    const s = d.dot(axis);
    if (s < sMin) sMin = s;
    if (s > sMax) sMax = s;
    radii.push(d.addScaledVector(axis, -s).length());
  }
  radii.sort((a, b) => a - b);
  const radius = radii[Math.floor(radii.length * 0.9)]!;
  const p0 = mean.clone().addScaledVector(axis, sMin);
  const len = sMax - sMin;

  let minSignedM = Infinity;
  let insideCount = 0;
  for (const t of teethPts) {
    const s = Math.max(0, Math.min(len, t.clone().sub(p0).dot(axis)));
    const closest = p0.clone().addScaledVector(axis, s);
    const sd = t.distanceTo(closest) - radius;
    if (sd < minSignedM) minSignedM = sd;
    if (sd < 0) insideCount++;
  }
  return { minSignedMm: minSignedM * 1000, insideCount, radiusMm: radius * 1000 };
}

describe("B5937 (3): Sal cigar clears front upper teeth (>= +0.50 mm, 0 inside) at smile and laugh peak", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: cigar clears front upper teeth at smile and laugh peak`, async () => {
      await withPublicMen(async () => {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const head = man.head.root.getObjectByName("head") as THREE.Mesh;
        const cigar = man.head.root.getObjectByName("cigar")!;
        const world = emptyWorld(config, 2);

        const smileFace = structuredClone(faceAt({ man: "Sal", world, tick: 0, config, body: { smile: 1 } }));
        smileFace.head = { yaw: 0, pitch: 0, roll: 0 };
        smileFace.shoulders = { yaw: 0 };
        smileFace.breath = { ...smileFace.breath, chest: 0 };

        const laughWorld = structuredClone(world);
        laughWorld.talk.speaking.push({
          speaker: "Sal",
          lineId: "F1.03",
          startTick: 0,
          endTick: 300,
          cutTick: null,
        } as never);
        const laughFace = structuredClone(
          faceAt({
            man: "Sal",
            world: laughWorld,
            tick: 150,
            config,
            body: { laugh: { since: 0, until: 300, open: 1 } },
          }),
        );
        laughFace.head = { yaw: 0, pitch: 0, roll: 0 };
        laughFace.shoulders = { yaw: 0 };
        laughFace.breath = { ...laughFace.breath, chest: 0 };

        const failures: string[] = [];
        for (const [pose, face] of [
          ["smile", smileFace],
          ["laugh", laughFace],
        ] as const) {
          man.drawAt(world, 0, { face });
          root.updateMatrixWorld(true);
          const headInv = head.matrixWorld.clone().invert();
          const cPts = cigarVertsLocal(cigar, headInv);
          const { all, front } = upperTeethVertsLocal(head);
          const frontRes = signedClearanceMm(cPts, front);
          const allRes = signedClearanceMm(cPts, all);
          console.log(
            `MEASURED B5937(3) ${tier} ${pose}: frontClearance=${frontRes.minSignedMm.toFixed(2)}mm (${frontRes.insideCount}/${front.length} inside, bar >= +${MIN_FRONT_CLEARANCE_MM.toFixed(2)}mm) | allArch=${allRes.minSignedMm.toFixed(2)}mm (${allRes.insideCount}/${all.length} inside)`,
          );
          if (frontRes.minSignedMm < MIN_FRONT_CLEARANCE_MM || frontRes.insideCount > 0) {
            failures.push(
              `${tier} ${pose}: frontClearance=${frontRes.minSignedMm.toFixed(2)}mm (${frontRes.insideCount} inside) < +${MIN_FRONT_CLEARANCE_MM.toFixed(2)}mm`,
            );
          }
        }
        expect(failures, failures.join("; ")).toEqual([]);
      });
    });
  }
});
