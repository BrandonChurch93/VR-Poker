// B3190 (2) (m134, both readers tz4 & mo2 chose Slot 1: headShare 0.80, eyeComfortDegrees.yaw 10):
// When a seated man turns to look at the viewer (You), the head takes 0.80 of the yaw once past
// the 10 deg eye comfort cap, instead of leaving a 16.7 deg sidelong eye turn on a still head.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HEAD_NUMBERS_STATED, HEAD_SHARE_BY_MAN, lookAtTick } from "../src/faces/live";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { worldWith } from "./faces.helpers";

const SEAT_EYE: [number, number, number] = [0, 1.32, 0.9];
const DEG = 180 / Math.PI;

describe("B3190 (2) / B3271 (2)(a) / m134: Donnie headShare 0.80 & eyeComfortYaw 10; Sal/Vince keep config 0.60 / 22", () => {
  it("holds Donnie per-man share 0.80 / 10 deg while config default stays 0.60 / 22 deg for Sal and Vince", () => {
    expect(HEAD_SHARE_BY_MAN.Donnie).toEqual({ headShare: 0.8, eyeComfortYawDeg: 10 });
    expect(HEAD_SHARE_BY_MAN.Sal).toBeUndefined();
    expect(HEAD_SHARE_BY_MAN.Vince).toBeUndefined();
    expect(config.faces.live.headShare).toBe(0.6);
    expect(config.faces.live.eyeComfortDegrees.yaw).toBe(22);
  });

  it("Donnie looking at You turns his head >= 10 deg and keeps eye yaw <= 10 deg", () => {
    const seat = {
      eyes: plainSeatedHead("Donnie", config),
      forward: frameOf("Donnie", config).f,
      up: [0, 1, 0] as [number, number, number],
    };
    const world = worldWith(1987, "Donnie", null, 0);
    world.men.Donnie.lookAt = "You";
    world.men.Donnie.lookPoint = SEAT_EYE;
    world.men.Donnie.lookFromPoint = SEAT_EYE;
    const look = lookAtTick(world, "Donnie", 120, config, seat, HEAD_NUMBERS_STATED);
    const headYawDeg = look.head.yaw * DEG;
    const eyeLDeg = look.eyes.left.yaw * DEG;
    const eyeRDeg = look.eyes.right.yaw * DEG;
    console.log(
      `MEASURED B3190 (2) Donnie->You settled: headYaw=${headYawDeg.toFixed(2)} deg, eyeL=${eyeLDeg.toFixed(2)} deg, eyeR=${eyeRDeg.toFixed(2)} deg`,
    );
    expect(Math.abs(headYawDeg)).toBeGreaterThanOrEqual(10);
    expect(Math.abs(eyeLDeg)).toBeLessThanOrEqual(10);
    expect(Math.abs(eyeRDeg)).toBeLessThanOrEqual(10);
  });
});
