// B2232 (1) (Dec 7, 2026): Aim and step rows for c43292ee0 (the 6.0 deg held seat-look eye-yaw cap).
// Written row-first and seen failing on c43292ee0 (75eaf0d88) before fixing src/faces/live.ts:
// 1. Aim: held on "You" at lookPointOf("You") = [0, 1.2, 0.9] on a dart = 0 tick, each eye's
//    forward must lie within 1.0 deg of its line to "You" (B1945 bar). On c43292ee0, Vince is off
//    by 1.63-1.64 deg and Donnie by 1.68-1.69 deg because SEAT_EYE_POINT is at y=1.32 (leaving
//    seatProx=0.822 at y=1.20) while dartYaw clamps eyAfter + dartYaw to maxCenter.
// 2. Step (eye switch): when lookAt switches away from "You" at tick = lookSince (ke = 0, dart = 0),
//    turning off the "You" clamp must not snap eye yaw in one tick (bar <= 0.25 deg; c43292ee0 snaps
//    by ~1.6-1.7 deg because the clamp stole from eyAfter while on "You").
// 3. Step (head pace): adding c43292ee0's extra head yaw to reach the 6.0 deg eye cap must not push
//    the 4-tick drawn head step on You <-> other turns above 0.140 rad (c43292ee0 reaches 0.1596 rad
//    on seed 2 because the extra ~12 deg head yaw runs inside the unextended 0.60 s head ease).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { dartAt, faceAt, lookAtTick } from "../src/faces";
import { HEAD_NUMBERS_STATED } from "../src/faces/live";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";

const RAD = Math.PI / 180;
const YOU_POINT: Vec3 = [0, 1.2, 0.9];
const SEAT_CAMERA_POINT: Vec3 = [0, 1.32, 0.9];
const HALF = 0.033;

const dartZeroTick = (seed: number, man: ManName, from = 600): number => {
  for (let t = from; t < from + 600; t++) {
    const d = dartAt(seed, man, t, config);
    if (d.yaw === 0 && d.pitch === 0) return t;
  }
  throw new Error(`no dart = 0 tick found for ${man}`);
};

const eyeAimErrorDeg = (man: ManName, target: Vec3, f: ReturnType<typeof faceAt>): { left: number; right: number } => {
  const fr = frameOf(man, config);
  const p = plainSeatedHead(man, config);
  const trunkYaw = Math.atan2(fr.f[0], fr.f[2]);
  const headQ = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(f.head.pitch, trunkYaw + f.head.yaw + f.shoulders.yaw, 0, "YXZ"),
  );
  const one = (side: "left" | "right") => {
    const sx = side === "left" ? HALF : -HALF;
    const eyePos = new THREE.Vector3(sx, 0, 0).applyQuaternion(headQ).add(new THREE.Vector3(p[0], p[1], p[2]));
    const eyeQ = headQ
      .clone()
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(f.eyes[side].pitch, f.eyes[side].yaw, 0, "YXZ")));
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(eyeQ).normalize();
    const line = new THREE.Vector3(target[0], target[1], target[2]).sub(eyePos).normalize();
    return Math.acos(Math.max(-1, Math.min(1, fwd.dot(line)))) / RAD;
  };
  return { left: one("left"), right: one("right") };
};

describe("B2232 (1): c43292ee0 held seat-cap aim and step rows", () => {
  const take1988 = makeWorldTake({ seed: 1988 });
  const w600 = worldAt(take1988, 600);

  for (const target of [YOU_POINT, SEAT_CAMERA_POINT] as const) {
    const label = target === YOU_POINT ? "You [0, 1.20, 0.90]" : "seat camera [0, 1.32, 0.90]";
    it(`Aim (${label}, dart = 0): Sal, Vince, and Donnie held on You aim within 1.0 deg of the target (B1945)`, () => {
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const tick = dartZeroTick(1988, man, 600);
        const w = {
          ...w600,
          men: {
            ...w600.men,
            [man]: {
              ...w600.men[man],
              lookAt: "You" as const,
              lookPoint: target,
              lookFromPoint: target,
              lookFromEyes: undefined,
              lookFromShoulders: undefined,
              lookSince: 400,
            },
          },
        };
        const fr = frameOf(man, config);
        const p = plainSeatedHead(man, config);
        const seat = { eyes: p, forward: fr.f, up: [0, 1, 0] as Vec3, eyeHalfM: HALF };
        const f = faceAt({ man, world: w, tick, config, performance: null, lastPerformance: null, seat, rest: { brow: 0, smile: 0, lid: 0 } });
        const err = eyeAimErrorDeg(man, target, f);
        console.log(`MEASURED B2232 (1) aim ${label} ${man} (dart=0): left=${err.left.toFixed(3)} deg, right=${err.right.toFixed(3)} deg (bar <= 1.0)`);
        expect(err.left, `${man} left eye deg off ${label}`).toBeLessThanOrEqual(1.0);
        expect(err.right, `${man} right eye deg off ${label}`).toBeLessThanOrEqual(1.0);
      }
    });
  }

  it("Step (eye switch, dart = 0): leaving lookAt = 'You' at tick = lookSince does not snap eye yaw (> 0.25 deg)", () => {
    const pSal = plainSeatedHead("Sal", config);
    for (const man of ["Vince", "Donnie"] as const) {
      const tick = dartZeroTick(1988, man, 600);
      const fr = frameOf(man, config);
      const p = plainSeatedHead(man, config);
      const seat = { eyes: p, forward: fr.f, up: [0, 1, 0] as Vec3, eyeHalfM: HALF };
      const wBefore = {
        ...w600,
        men: {
          ...w600.men,
          [man]: {
            ...w600.men[man],
            lookAt: "You" as const,
            lookPoint: YOU_POINT,
            lookFromPoint: YOU_POINT,
            lookFromEyes: undefined,
            lookFromShoulders: undefined,
            lookSince: tick - 120,
          },
        },
      };
      const wAtSwitch = {
        ...w600,
        men: {
          ...w600.men,
          [man]: {
            ...w600.men[man],
            lookAt: "Sal" as const,
            lookPoint: pSal,
            lookFromPoint: YOU_POINT,
            lookFromEyes: undefined,
            lookFromShoulders: undefined,
            lookSince: tick,
          },
        },
      };
      const before = lookAtTick(wBefore, man, tick, config, seat, HEAD_NUMBERS_STATED);
      const atSwitch = lookAtTick(wAtSwitch, man, tick, config, seat, HEAD_NUMBERS_STATED);
      const dL = Math.abs(atSwitch.eyes.left.yaw - before.eyes.left.yaw) / RAD;
      const dR = Math.abs(atSwitch.eyes.right.yaw - before.eyes.right.yaw) / RAD;
      console.log(`MEASURED B2232 (1) switch off You ${man} (dart=0, ke=0): dEyeL=${dL.toFixed(3)} deg, dEyeR=${dR.toFixed(3)} deg (bar <= 0.25)`);
      expect(dL, `${man} left eye switch jump deg`).toBeLessThanOrEqual(0.25);
      expect(dR, `${man} right eye switch jump deg`).toBeLessThanOrEqual(0.25);
    }
  });

  it("Step (head pace): seed 2 drawn 4-tick head step stays <= 0.140 rad across Sal, Vince, and Donnie", () => {
    const take2 = makeWorldTake({ seed: 2 });
    let max4 = { rad: 0, man: "", tick: 0 };
    const prev: Partial<Record<ManName, THREE.Quaternion>> = {};
    for (let tick = 0; tick <= 12000; tick += 4) {
      const w = worldAt(take2, tick);
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const fr = frameOf(man, config);
        const p = plainSeatedHead(man, config);
        const seat = { eyes: p, forward: fr.f, up: [0, 1, 0] as Vec3, eyeHalfM: HALF };
        const f = faceAt({ man, world: w, tick, config, performance: null, lastPerformance: null, seat, rest: { brow: 0, smile: 0, lid: 0 } });
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(f.head.pitch, f.head.yaw + f.shoulders.yaw, 0, "YXZ"));
        if (prev[man]) {
          const ang = prev[man]!.angleTo(q);
          if (ang > max4.rad) max4 = { rad: ang, man, tick };
        }
        prev[man] = q;
      }
    }
    console.log(`MEASURED B2232 (1) seed 2 max 4-tick head step: ${max4.rad.toFixed(4)} rad (${(max4.rad / RAD).toFixed(2)} deg) ${max4.man} at tick ${max4.tick} (bar <= 0.140)`);
    expect(max4.rad, `max 4-tick head step (${max4.man} at tick ${max4.tick})`).toBeLessThanOrEqual(0.140);
  });
});
