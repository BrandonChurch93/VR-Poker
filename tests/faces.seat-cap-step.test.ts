// B2120 (2) (Dec 6, 2026): Seat-cap opposite-sign split in src/faces/live.ts.
// Row 1: Seed 1987 tick 12,648 (Vince sip.1 step 3, shoulders -7.12 deg, head +10.64 deg,
//   bound upper edge -2.70 deg): the seat cap's cut must not move the shoulders' yaw by
//   more than the bound moved in that step (<= 3.0 deg; was 6.63 deg under single multiplicative scale).
// Row 2: Seed 7 tick 13,688 (Vince sip.1 step 4, shoulders -8.30 deg, head +8.13 deg,
//   total -0.17 deg, bound upper edge -5.97 deg): single scale blew up to 10.64x (-88.34 / +86.52 deg).
//   After mend, shoulders stay inside [-shoulderMaxDegrees, +shoulderMaxDegrees], head stays inside
//   [-headMaxDegrees.yaw, +headMaxDegrees.yaw], and shoulders step <= 3.0 deg.
// Row 3: Direct unit check on lookAtTick when shoulders and head stand on opposite sides and the
//   bound clips the total: cut is taken from the part carrying total past the bound, and shoulders
//   never jump more than the bound moved.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { HEAD_NUMBERS_STATED, lookAtTick, turnTo } from "../src/faces";
import type { Seat } from "../src/faces";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";

const RAD = Math.PI / 180;
const STEP_TICKS = config.clock.tickHz / config.clock.puppetStepHz;
const MAX_SHOULDER_STEP_DEG = 3.0;
const SEAT_EYE_POINT: Vec3 = [0, 1.32, 0.9];

const buildVince = async () => {
  const held = new Map<string, unknown>();
  const lines = {
    get: (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    },
  };
  const vb = await parseGlb(repoPath("public", "assets", "men", "vince-body.rough.glb"));
  const vh = await parseGlb(repoPath("public", "assets", "men", "vince-head.rough.glb"));
  const vince = joinVince({
    config,
    body: vb.scene,
    animations: vb.animations,
    tier: "rough",
    head: headOf("Vince", "rough", vh.scene),
    lines,
  } as never);
  seatVince(vince, config);
  return vince as unknown as {
    drawAt(world: World, tick: number): {
      drawn: { name: string; step: number };
      face: { head: { yaw: number; pitch: number }; shoulders: { yaw: number } } | null;
    };
  };
};

const runVinceWindow = (
  vince: Awaited<ReturnType<typeof buildVince>>,
  seed: number,
  tStart: number,
  tEnd: number,
) => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const rows: Array<{
    tick: number;
    pose: string;
    step: number;
    shDeg: number;
    headDeg: number;
    dShDeg: number;
  }> = [];
  let prevSh: number | null = null;
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick > tEnd) break;
    played.engine.step(1);
    if (w.tick < tStart || w.tick % STEP_TICKS !== 0) continue;
    const shown = vince.drawAt(w, w.tick);
    if (!shown.face) continue;
    const shDeg = shown.face.shoulders.yaw / RAD;
    const headDeg = shown.face.head.yaw / RAD;
    const dShDeg = prevSh === null ? 0 : Math.abs(shDeg - prevSh);
    prevSh = shDeg;
    rows.push({ tick: w.tick, pose: shown.drawn.name, step: shown.drawn.step, shDeg, headDeg, dShDeg });
  }
  return rows;
};

describe("B2120 (2): seat-cap split in src/faces/live.ts when shoulders and head have opposite signs", () => {
  it("seed 1987 ticks 12632..12664 (Vince sip.1 step 3 at tick 12648): shoulders step <= 3.0 deg and stay within limit", async () => {
    const vince = await buildVince();
    const rows = runVinceWindow(vince, 1987, 12632, 12664);
    const maxStep = rows.reduce((a, b) => (b.dShDeg > a.dShDeg ? b : a), rows[0]!);
    const at12648 = rows.find((r) => r.tick === 12648)!;
    console.log(
      `MEASURED B2120 (2) seed 1987 t12648: pose=${at12648.pose}#${at12648.step} sh=${at12648.shDeg.toFixed(2)}d head=${at12648.headDeg.toFixed(2)}d dSh=${at12648.dShDeg.toFixed(2)}d | maxStep=${maxStep.dShDeg.toFixed(2)}d at t${maxStep.tick}`,
    );
    expect(maxStep.dShDeg).toBeLessThanOrEqual(MAX_SHOULDER_STEP_DEG);
    expect(Math.abs(at12648.shDeg)).toBeLessThanOrEqual(config.faces.live.shoulderMaxDegrees + 0.01);
    expect(Math.abs(at12648.headDeg)).toBeLessThanOrEqual(config.faces.live.headMaxDegrees.yaw + 0.01);
  });

  it("seed 7 t13688 geometry (shoulders -8.30 deg, head +8.13 deg, total -0.17 deg, bound hi -5.97 deg): no blow-up when totalYaw nears 0 outside bound", () => {
    const eyes: Vec3 = [0.85, 1.32, 0.1];
    const toSeatAngle = Math.atan2(SEAT_EYE_POINT[0] - eyes[0], SEAT_EYE_POINT[2] - eyes[2]);
    // Rotate trunk +60.97 deg from toSeat so turnTo(seat, SEAT_EYE_POINT).yaw = -60.97 deg => hi = -5.97 deg, weight ~ 0.284
    const trunkAngle = toSeatAngle + 60.97 * RAD;
    const seat: Seat = {
      eyes,
      forward: [Math.sin(trunkAngle), 0, Math.cos(trunkAngle)],
      up: [0, 1, 0],
    };
    const ptAt = (degFromTrunk: number): Vec3 => {
      const a = trunkAngle + degFromTrunk * RAD;
      return [eyes[0] + Math.sin(a) * 1.2, eyes[1], eyes[2] + Math.cos(a) * 1.2];
    };
    // fromSh at -57 deg => shoulders ~ -8.3 deg; fromHead at +18 deg => head ~ +8.1 deg => total ~ -0.17 deg!
    const fromSh = ptAt(-57);
    const fromHead = ptAt(18);
    const target = ptAt(40);
    const played = startNight({ preset: "night.first", seed: 7, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    const m = w.men.Vince as World["men"]["Vince"] & {
      lookFromEyes?: Vec3;
      lookFromHead?: Vec3;
      lookFromShoulders?: Vec3;
    };
    m.lookAt = "Sal";
    m.lookPoint = target;
    m.lookFromPoint = fromHead;
    m.lookFromEyes = fromHead;
    m.lookFromHead = fromHead;
    m.lookFromShoulders = fromSh;
    m.lookSince = w.tick;

    const look = lookAtTick(w, "Vince", w.tick, config, seat, HEAD_NUMBERS_STATED);
    const shDeg = look.shoulders.yaw / RAD;
    const headDeg = look.head.yaw / RAD;
    console.log(
      `MEASURED B2120 (2) seed 7 t13688 geometry: sh=${shDeg.toFixed(2)}d head=${headDeg.toFixed(2)}d total=${(shDeg + headDeg).toFixed(2)}d`,
    );
    expect(Math.abs(shDeg)).toBeLessThanOrEqual(config.faces.live.shoulderMaxDegrees + 0.01);
    expect(Math.abs(headDeg)).toBeLessThanOrEqual(config.faces.live.headMaxDegrees.yaw + 0.01);
    // Shoulders were already negative (inside bound) and must not be amplified or pulled toward 0
    expect(shDeg).toBeLessThan(-6.0);
    expect(shDeg).toBeGreaterThan(-10.0);
  });

  it("direct lookAtTick (seed 1987 t12648 geometry): opposite-sign head/shoulders crossing seat bound takes the cut from the part pushing past the bound", () => {
    // Rotate trunk +57.7 deg from toSeat so turnTo(seat, SEAT_EYE_POINT).yaw = -57.7 deg => hi = -2.7 deg
    const eyes: Vec3 = [0.85, 1.32, 0.1];
    const toSeatAngle = Math.atan2(SEAT_EYE_POINT[0] - eyes[0], SEAT_EYE_POINT[2] - eyes[2]);
    const trunkAngle = toSeatAngle + 57.7 * RAD;
    const seat: Seat = {
      eyes,
      forward: [Math.sin(trunkAngle), 0, Math.cos(trunkAngle)],
      up: [0, 1, 0],
    };
    const seatYawDeg = turnTo(seat, SEAT_EYE_POINT).yaw / RAD;
    expect(seatYawDeg).toBeCloseTo(-57.7, 1);

    const ptAt = (degFromTrunk: number): Vec3 => {
      const a = trunkAngle + degFromTrunk * RAD;
      return [eyes[0] + Math.sin(a) * 1.2, eyes[1], eyes[2] + Math.cos(a) * 1.2];
    };
    const fromSh = ptAt(-50); // negative shoulders (~ -7.1 deg)
    const fromHead = ptAt(22); // head already swung positive (~ +10.6 deg)
    const target = ptAt(40);
    const played = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const w = played.engine.world as World;
    const m = w.men.Vince as World["men"]["Vince"] & {
      lookFromEyes?: Vec3;
      lookFromHead?: Vec3;
      lookFromShoulders?: Vec3;
    };
    m.lookAt = "Sal";
    m.lookPoint = target;
    m.lookFromPoint = fromHead;
    m.lookFromEyes = fromHead;
    m.lookFromHead = fromHead;
    m.lookFromShoulders = fromSh;
    m.lookSince = w.tick;

    const look = lookAtTick(w, "Vince", w.tick, config, seat, HEAD_NUMBERS_STATED);
    const shDeg = look.shoulders.yaw / RAD;
    const headDeg = look.head.yaw / RAD;
    console.log(
      `MEASURED B2120 (2) direct opposite-sign: sh=${shDeg.toFixed(2)}d head=${headDeg.toFixed(2)}d total=${(shDeg + headDeg).toFixed(2)}d`,
    );
    // Shoulders must NOT be pulled toward 0 or blown up; they remain near -6.8 deg (untouched by the upper-edge cut)
    expect(shDeg).toBeLessThan(-5.0);
    expect(shDeg).toBeGreaterThan(-10.0);
    expect(Math.abs(headDeg)).toBeLessThanOrEqual(config.faces.live.headMaxDegrees.yaw + 0.01);
  });
});
