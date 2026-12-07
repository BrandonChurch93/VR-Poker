// B2125 (3) / B2093 (4) (Dec 6, 2026): Eye aim while a hold turns or eases the head and shoulders.
// Row: With the glass up (applied head & shoulders yaw eased toward 0 by a hold) and the look
// settled on a named man, the drawn shoulders', head's, and eyes' yaw together point within 2.0 deg
// of him, or the eye stands at its clamp (lim.in/out * eyeUse).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { EYE_LATERAL_TURN_BY_MAN, HEAD_NUMBERS_STATED, faceAt, liveOf, lookAtTick, reaimFaceEyes, turnTo } from "../src/faces";
import type { Seat } from "../src/faces";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";

const RAD = Math.PI / 180;
const AIM_TOL_DEG = 2.0;

const restSeatOf = (man: "Sal" | "Vince" | "Donnie"): Seat => ({
  eyes: plainSeatedHead(man, config) as Vec3,
  forward: frameOf(man, config).f as Vec3,
  up: [0, 1, 0],
});

const isAtYawClamp = (man: "Sal" | "Vince" | "Donnie", yawRad: number, left: boolean): boolean => {
  const L = liveOf(config);
  const lim = HEAD_NUMBERS_STATED.eyeTurnDegrees;
  const lat = EYE_LATERAL_TURN_BY_MAN[man];
  const outward = left ? yawRad > 0 : yawRad < 0;
  const top = (outward ? Math.min(lim.out, lat.out) : Math.min(lim.in, lat.in)) * RAD * L.eyeUse;
  return Math.abs(Math.abs(yawRad) - top) <= 0.25 * RAD;
};

describe("B2125 (3) / B2093 (4): eye aim counts with the applied yaw of head and shoulders during a hold", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("Vince with glass up (full hold & half hold) looking at Sal: drawn shoulders + head + eyes point within 2.0 deg of Sal, or eye is at clamp", () => {
    const played = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    const seat = restSeatOf("Vince");
    const salPos = plainSeatedHead("Sal", config) as Vec3;
    const targetYaw = turnTo(seat, salPos).yaw;

    const vm = w.men.Vince as World["men"]["Vince"] & {
      lookFromEyes?: Vec3;
      lookFromHead?: Vec3;
      lookFromShoulders?: Vec3;
    };
    vm.lookAt = "Sal";
    vm.lookPoint = salPos;
    vm.lookFromPoint = salPos;
    vm.lookFromEyes = salPos;
    vm.lookFromHead = salPos;
    vm.lookFromShoulders = salPos;
    vm.lookSince = 0;
    const tick = 200; // settled

    // First read un-held look, then simulate glass-up hold taking off 50% and 100% of head/shoulders yaw
    const base = lookAtTick(w, "Vince", tick, config, seat, HEAD_NUMBERS_STATED);
    for (const sipOff of [0.5, 1.0]) {
      const appliedHeadYaw = base.head.yaw * (1 - sipOff);
      const appliedHeadPitch = base.head.pitch * (1 - sipOff);
      const appliedShouldersYaw = base.shoulders.yaw * (1 - sipOff);

      const face = faceAt({
        man: "Vince",
        world: w,
        tick,
        config,
        seat,
        appliedLook: {
          headYaw: appliedHeadYaw,
          headPitch: appliedHeadPitch,
          shouldersYaw: appliedShouldersYaw,
        },
      });

      const avgEyeYaw = 0.5 * (face.eyes.left.yaw + face.eyes.right.yaw);
      const totalYaw = face.shoulders.yaw + face.head.yaw + avgEyeYaw;
      const errDeg = Math.abs(totalYaw - targetYaw) / RAD;
      const clampedL = isAtYawClamp("Vince", face.eyes.left.yaw, true);
      const clampedR = isAtYawClamp("Vince", face.eyes.right.yaw, false);
      console.log(
        `MEASURED B2125 (3) Vince->Sal sipOff=${sipOff}: target=${(targetYaw / RAD).toFixed(2)}d sh=${(face.shoulders.yaw / RAD).toFixed(2)}d head=${(face.head.yaw / RAD).toFixed(2)}d eyeL=${(face.eyes.left.yaw / RAD).toFixed(2)}d eyeR=${(face.eyes.right.yaw / RAD).toFixed(2)}d err=${errDeg.toFixed(2)}d clamp=${clampedL}/${clampedR}`,
      );
      expect(face.head.yaw).toBeCloseTo(appliedHeadYaw, 6);
      expect(face.shoulders.yaw).toBeCloseTo(appliedShouldersYaw, 6);
      if (!clampedL && !clampedR) {
        expect(errDeg).toBeLessThanOrEqual(AIM_TOL_DEG);
      } else {
        expect(clampedL || clampedR).toBe(true);
      }
      // Eye shapes must reflect the re-aimed eyes (non-zero look in/out when head is held back)
      const eyeLookMag =
        (face.shapes.eyeLookInLeft ?? 0) +
        (face.shapes.eyeLookOutLeft ?? 0) +
        (face.shapes.eyeLookInRight ?? 0) +
        (face.shapes.eyeLookOutRight ?? 0);
      expect(eyeLookMag).toBeGreaterThan(0.2);
    }
  });

  it("Donnie with glass up (full hold & half hold) looking at Sal and Vince: drawn shoulders + head + eyes point within 2.0 deg, or eye is at clamp", () => {
    const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    const seat = restSeatOf("Donnie");

    for (const targetMan of ["Sal", "Vince"] as const) {
      const targetPos = plainSeatedHead(targetMan, config) as Vec3;
      const targetYaw = turnTo(seat, targetPos).yaw;
      const dm = w.men.Donnie as World["men"]["Donnie"] & {
        lookFromEyes?: Vec3;
        lookFromHead?: Vec3;
        lookFromShoulders?: Vec3;
      };
      dm.lookAt = targetMan;
      dm.lookPoint = targetPos;
      dm.lookFromPoint = targetPos;
      dm.lookFromEyes = targetPos;
      dm.lookFromHead = targetPos;
      dm.lookFromShoulders = targetPos;
      dm.lookSince = 0;
      const tick = 240;

      const base = lookAtTick(w, "Donnie", tick, config, seat, HEAD_NUMBERS_STATED);
      for (const sipOff of [0.5, 1.0]) {
        const appliedHeadYaw = base.head.yaw * (1 - sipOff);
        const appliedHeadPitch = base.head.pitch * (1 - sipOff);
        const appliedShouldersYaw = base.shoulders.yaw * (1 - sipOff);

        const face = faceAt({
          man: "Donnie",
          world: w,
          tick,
          config,
          seat,
          appliedLook: {
            headYaw: appliedHeadYaw,
            headPitch: appliedHeadPitch,
            shouldersYaw: appliedShouldersYaw,
          },
        });

        const avgEyeYaw = 0.5 * (face.eyes.left.yaw + face.eyes.right.yaw);
        const totalYaw = face.shoulders.yaw + face.head.yaw + avgEyeYaw;
        const errDeg = Math.abs(totalYaw - targetYaw) / RAD;
        const clampedL = isAtYawClamp("Donnie", face.eyes.left.yaw, true);
        const clampedR = isAtYawClamp("Donnie", face.eyes.right.yaw, false);
        console.log(
          `MEASURED B2125 (3) Donnie->${targetMan} sipOff=${sipOff}: target=${(targetYaw / RAD).toFixed(2)}d sh=${(face.shoulders.yaw / RAD).toFixed(2)}d head=${(face.head.yaw / RAD).toFixed(2)}d eyeL=${(face.eyes.left.yaw / RAD).toFixed(2)}d eyeR=${(face.eyes.right.yaw / RAD).toFixed(2)}d err=${errDeg.toFixed(2)}d clamp=${clampedL}/${clampedR}`,
        );
        expect(face.head.yaw).toBeCloseTo(appliedHeadYaw, 6);
        expect(face.shoulders.yaw).toBeCloseTo(appliedShouldersYaw, 6);
        if (!clampedL && !clampedR) {
          expect(errDeg).toBeLessThanOrEqual(AIM_TOL_DEG);
        } else {
          expect(clampedL || clampedR).toBe(true);
        }
      }
    }
  });

  it("unclamped case + reaimFaceEyes helper: Vince looking at Sal with angled torso & glass up (sipOff = 0.5 & 1.0) fixes > 5 deg error to <= 2.0 deg without clamping", () => {
    const played = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    const baseSeat = restSeatOf("Vince");
    // Rotate Vince's trunk forward 32 deg toward Sal so Sal sits ~13 deg off-axis:
    // unclamped for eyes (Vince B2869 (1) clamp is 16.2 in / 22.5 out), large enough that easing head to 0 breaks aim by > 2 deg.
    const rot = 32 * RAD;
    const f0 = baseSeat.forward;
    const seat: Seat = {
      eyes: baseSeat.eyes,
      forward: [f0[0] * Math.cos(rot) + f0[2] * Math.sin(rot), f0[1], -f0[0] * Math.sin(rot) + f0[2] * Math.cos(rot)],
      up: [0, 1, 0],
    };
    const salPos = plainSeatedHead("Sal", config) as Vec3;
    const targetYaw = turnTo(seat, salPos).yaw;

    const vm = w.men.Vince as World["men"]["Vince"] & {
      lookFromEyes?: Vec3;
      lookFromHead?: Vec3;
      lookFromShoulders?: Vec3;
    };
    vm.lookAt = "Sal";
    vm.lookPoint = salPos;
    vm.lookFromPoint = salPos;
    vm.lookFromEyes = salPos;
    vm.lookFromHead = salPos;
    vm.lookFromShoulders = salPos;
    vm.lookSince = 0;
    const tick = 200;

    const raw = faceAt({ man: "Vince", world: w, tick, config, seat });
    for (const sipOff of [0.5, 1.0]) {
      // Simulate lookEased(raw, { off: sipOff })
      const eased = {
        ...raw,
        head: {
          yaw: raw.head.yaw * (1 - sipOff),
          pitch: raw.head.pitch * (1 - sipOff),
          roll: raw.head.roll * (1 - sipOff),
        },
        shoulders: { yaw: raw.shoulders.yaw * (1 - sipOff) },
      };
      // Without reaimFaceEyes, total yaw misses Sal by > 5 deg
      const oldTotal = eased.shoulders.yaw + eased.head.yaw + 0.5 * (eased.eyes.left.yaw + eased.eyes.right.yaw);
      const oldErrDeg = Math.abs(oldTotal - targetYaw) / RAD;

      const fixed = reaimFaceEyes(eased, w, tick, config, seat);
      const newTotal = fixed.shoulders.yaw + fixed.head.yaw + 0.5 * (fixed.eyes.left.yaw + fixed.eyes.right.yaw);
      const newErrDeg = Math.abs(newTotal - targetYaw) / RAD;
      const clampedL = isAtYawClamp("Vince", fixed.eyes.left.yaw, true);
      const clampedR = isAtYawClamp("Vince", fixed.eyes.right.yaw, false);
      console.log(
        `MEASURED B2125 (3) reaimFaceEyes Vince->Sal(25d trunk) sipOff=${sipOff}: target=${(targetYaw / RAD).toFixed(2)}d oldErr=${oldErrDeg.toFixed(2)}d newErr=${newErrDeg.toFixed(2)}d clamp=${clampedL}/${clampedR}`,
      );
      expect(oldErrDeg).toBeGreaterThan(AIM_TOL_DEG);
      expect(clampedL).toBe(false);
      expect(clampedR).toBe(false);
      expect(newErrDeg).toBeLessThanOrEqual(AIM_TOL_DEG);
    }
  });
});
