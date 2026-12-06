import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { cigarTipOf } from "../src/scenes/sal/built/measure";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { CIGAR } from "../src/scenes/sal/built/man";

// B1000 (2): The cigar is back in Sal's mouth (`cigar === "head"`) only at the tick its mouth end
// is at his lips, and its mouth end moves no more than 5 mm in the tick it is taken (`head -> hand`)
// or returned (`hand -> head`), both on full clips and on mid-sip interrupts.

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

function mouthEndLocalOf(head: ReturnType<Awaited<ReturnType<typeof joinFromDisk>>["head"] extends infer H ? () => H : never>): THREE.Vector3 {
  const own = head.own!;
  const tip = cigarTipOf(head)!;
  // Mouth end is the opposite end of the cigar's bounding box along its longest axis from the tip.
  own.node.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(own.node.matrixWorld).invert();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  own.node.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      box.expandByPoint(v);
    }
  });
  const c = box.getCenter(new THREE.Vector3());
  const s = box.getSize(new THREE.Vector3());
  const ax = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2;
  const a = c.clone();
  const b = c.clone();
  a.setComponent(ax, box.min.getComponent(ax));
  b.setComponent(ax, box.max.getComponent(ax));
  return a.distanceTo(tip) > b.distanceTo(tip) ? a : b;
}

describe("B1000 (2): Sal cigar return at lips and <= 5 mm take/return tick move", () => {
  it(
    "reports cigar === 'head' only when mouth end is at the lips (<= 5 mm from rest seat) and moves <= 5 mm on take and return ticks",
    async () => {
      await withPublicMen(async () => {
        const clock = clockNumbers(config);
        const k = clock.tickHz / clock.puppetStepHz;
        for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        const own = man.head.own!;
        const mouthLocal = mouthEndLocalOf(man.head);

        // Compute the mouth end's seated position in own.home local space at rest
        const restMat = new THREE.Matrix4().compose(
          new THREE.Vector3(own.rest[0], own.rest[1], own.rest[2]),
          own.restTurn,
          own.restSize,
        );
        const seatedMouthInHome = mouthLocal.clone().applyMatrix4(restMat);

        const curMouth = new THREE.Vector3();
        const seatMouth = new THREE.Vector3();
        const prevMouth = new THREE.Vector3();

        const runSequence = (
          label: string,
          makeSalState: (tick: number) => ReturnType<typeof emptyWorld>["men"]["Sal"],
          totalTicks: number,
        ) => {
          let prevCigar: string | null = null;
          let hasPrev = false;
          let maxMouthErrWhenHeadMm = 0;
          let maxTakeMoveMm = 0;
          let maxReturnMoveMm = 0;

          for (let tick = 0; tick < totalTicks; tick++) {
            const w = emptyWorld(config, 9);
            w.tick = tick;
            w.men.Sal = makeSalState(tick);
            const drawn = man.drawAt(w, tick);
            man.root.updateMatrixWorld(true);

            curMouth.copy(mouthLocal).applyMatrix4(own.node.matrixWorld);
            seatMouth.copy(seatedMouthInHome).applyMatrix4(own.home.matrixWorld);

            if (drawn.cigar === "head") {
              const errMm = curMouth.distanceTo(seatMouth) * 1000;
              if (errMm > maxMouthErrWhenHeadMm) maxMouthErrWhenHeadMm = errMm;
            }
            if (hasPrev && prevCigar !== drawn.cigar) {
              const moveMm = curMouth.distanceTo(prevMouth) * 1000;
              if (prevCigar === "head" && drawn.cigar !== "head") {
                if (moveMm > maxTakeMoveMm) maxTakeMoveMm = moveMm;
              } else if (prevCigar !== "head" && drawn.cigar === "head") {
                if (moveMm > maxReturnMoveMm) maxReturnMoveMm = moveMm;
              }
            }
            prevMouth.copy(curMouth);
            prevCigar = drawn.cigar;
            hasPrev = true;
          }

          console.log(
            `MEASURED B1000(2) [${label}]: maxMouthErrWhenHead=${maxMouthErrWhenHeadMm.toFixed(2)}mm, maxTakeMove=${maxTakeMoveMm.toFixed(2)}mm, maxReturnMove=${maxReturnMoveMm.toFixed(2)}mm`,
          );
          expect(maxMouthErrWhenHeadMm, `${label}: mouth end at lips whenever cigar === "head"`).toBeLessThanOrEqual(5);
          expect(maxTakeMoveMm, `${label}: take tick move <= 5 mm`).toBeLessThanOrEqual(5);
          expect(maxReturnMoveMm, `${label}: return tick move <= 5 mm`).toBeLessThanOrEqual(5);
        };

        // 1. Mid-sip cuts (reproduce the 130+ mm in-front-of-lips and >5 mm return-tick move bugs)
        for (const [label, variant, cutStep] of [
          [`${tier} sip.3@s22 -> idle cut`, 2, 22],
          [`${tier} sip.1@s22 -> idle cut`, 0, 22],
          [`${tier} sip.1@s45 -> idle late cut`, 0, 45],
          [`${tier} sip.2@s30 -> idle cut`, 1, 30],
          [`${tier} sip.1@s15 -> idle pre-grab cigar cut`, 0, 15],
        ] as const) {
          const cutTick = cutStep * k;
          runSequence(
            label,
            (tick) => {
              const base = emptyWorld(config, 9).men.Sal;
              if (tick < cutTick) {
                return { ...base, action: "sip", variant, actionSince: 0, actionUntil: 400, before: null, befores: [] };
              }
              return {
                ...base,
                action: "idle",
                variant: 0,
                actionSince: cutTick,
                actionUntil: cutTick + 400,
                before: { action: "sip", variant, since: 0, line: null, lineSince: 0 },
                befores: [{ action: "sip", variant, since: 0, line: null, lineSince: 0 }],
              };
            },
            cutTick + 35 * k,
          );
        }

        // 2. Full uncut sip.1, sip.2, sip.3
        for (const variant of [0, 1, 2] as const) {
          const row = CIGAR[`sal.action.sip.${variant + 1}`]!;
          runSequence(
            `${tier} sip.${variant + 1} full`,
            () => ({
              ...emptyWorld(config, 9).men.Sal,
              action: "sip",
              variant,
              actionSince: 0,
              actionUntil: 400,
              before: null,
              befores: [],
            }),
            (row.steps + 2) * k,
          );
        }

        man.dispose();
        }
      });
    },
    30_000,
  );
});
