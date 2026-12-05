import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { builtSal, builtState } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { TABLE } from "../src/scenes/table/layout";
import { makeMoney, moneyOf } from "../src/scenes/table/money";

// B1000 (1): Sal's right hand at rest lies on the padded leather rail behind money.Sal (matching
// V1), with 0 skinned R-hand pad vertices > 2 mm inside any stack/roll and 0 > 2 mm under the
// table's top on both rough and film tiers.
const MAX_PENETRATION_M = 0.002;
const R_HAND_BONES = new Set([
  "hand_R",
  "thumb_01_R",
  "thumb_02_R",
  "thumb_03_R",
  "index_01_R",
  "index_02_R",
  "index_03_R",
  "middle_01_R",
  "middle_02_R",
  "middle_03_R",
  "ring_01_R",
  "ring_02_R",
  "ring_03_R",
  "pinky_01_R",
  "pinky_02_R",
  "pinky_03_R",
]);

function tableTopYAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r <= TABLE.feltRadius) return TABLE.feltY;
  if (r <= TABLE.radius) return TABLE.feltY + TABLE.railRise;
  return -Infinity;
}

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevB = process.env.FACES_BODY_DIR;
  const prevH = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevB === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevB;
    if (prevH === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevH;
  }
};

describe("B1000 (1): Sal right hand at rest clears money.Sal stacks and table top", () => {
  it(
    "has 0 skinned R-hand vertices > 2 mm inside money.Sal stacks or under the table top on rough and film",
    async () => {
      await withPublicMen(async () => {
        const clock = clockNumbers(config);
        const k = clock.tickHz / clock.puppetStepHz;
        const w0 = emptyWorld(config, 2);
        makeMoney(w0.things, "Sal", 4, 2);
        const piles = moneyOf(w0.things, "Sal").map((t) => ({
          x: t.p[0],
          z: t.p[2],
          radius: t.kind === "roll" ? 0.025 : 0.036,
          topY: TABLE.feltY + (t.kind === "roll" ? 0.048 : 0.027),
        }));
        expect(piles.length).toBeGreaterThanOrEqual(4);

        const v = new THREE.Vector3();
        for (const tier of ["rough", "film"] as const) {
          const root = new THREE.Group();
          const drawer = await builtSal({
            site: "/",
            files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
            load: () => joinFromDisk(tier),
          })(SAL, { tier, root } as never, { config } as never);

          const man = builtState().man!;
          const skinned: THREE.SkinnedMesh[] = [];
          man.body.root.traverse((o) => {
            if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinned.push(o as THREE.SkinnedMesh);
          });

          // Pre-select vertices whose primary bone is in R_HAND_BONES
          const handVertsPerMesh = skinned.map((mesh) => {
            const bones = mesh.skeleton.bones;
            const si = mesh.geometry.attributes.skinIndex as THREE.BufferAttribute;
            const sw = mesh.geometry.attributes.skinWeight as THREE.BufferAttribute;
            const idxs: number[] = [];
            for (let i = 0; i < si.count; i++) {
              let bestW = -1;
              let bestB = -1;
              for (let c = 0; c < 4; c++) {
                const w = sw.getComponent(i, c);
                if (w > bestW) {
                  bestW = w;
                  bestB = si.getComponent(i, c);
                }
              }
              if (bestB >= 0 && bestB < bones.length && R_HAND_BONES.has(bones[bestB]!.name)) {
                idxs.push(i);
              }
            }
            return { mesh, idxs };
          });

          let stackViolations = 0;
          let maxStackPenMm = 0;
          let woodViolations = 0;
          let maxWoodPenMm = 0;

          const clips = [
            "sal.action.idle-at-the-table.1",
            "sal.action.idle-at-the-table.2",
            "sal.action.idle-at-the-table.3",
            "sal.action.idle-at-the-table.4",
            "sal.action.idle-at-the-table.5",
          ];

          let tick = 0;
          for (const clip of clips) {
            const len = 48;
            for (let step = 0; step < len; step += 4) {
              drawer.draw(
                {
                  ...w0,
                  tick,
                  shown: {
                    Sal: {
                      now: { as: "PLAYS", name: clip, step },
                      face: { line: null, at: 0, blink: 0, gaze: [0, 1.2, 0.8] },
                    },
                  },
                } as never,
                { dt: 1 / clock.tickHz, t: tick / clock.tickHz } as never,
              );
              man.root.updateMatrixWorld(true);

              for (const { mesh, idxs } of handVertsPerMesh) {
                mesh.skeleton.update();
                for (const vi of idxs) {
                  v.fromBufferAttribute(mesh.geometry.attributes.position as THREE.BufferAttribute, vi);
                  mesh.applyBoneTransform(vi, v);
                  v.applyMatrix4(mesh.matrixWorld);
                  for (const p of piles) {
                    const penR = p.radius - Math.hypot(v.x - p.x, v.z - p.z);
                    const penY = p.topY - v.y;
                    if (penR > MAX_PENETRATION_M && penY > MAX_PENETRATION_M && v.y >= TABLE.feltY - 0.01) {
                      const penMm = Math.min(penR, penY) * 1000;
                      stackViolations++;
                      if (penMm > maxStackPenMm) maxStackPenMm = penMm;
                    }
                  }
                  const topY = tableTopYAt(v.x, v.z);
                  if (topY > -10 && topY - v.y > MAX_PENETRATION_M) {
                    const penMm = (topY - v.y) * 1000;
                    woodViolations++;
                    if (penMm > maxWoodPenMm) maxWoodPenMm = penMm;
                  }
                }
              }
              tick += 4 * k;
            }
          }

          expect(
            stackViolations,
            `${tier} R-hand rest vertices > 2 mm inside stacks (max ${maxStackPenMm.toFixed(2)} mm)`,
          ).toBe(0);
          expect(
            woodViolations,
            `${tier} R-hand rest vertices > 2 mm under table top (max ${maxWoodPenMm.toFixed(2)} mm)`,
          ).toBe(0);
          man.dispose();
        }
      });
    },
    30_000,
  );
});
