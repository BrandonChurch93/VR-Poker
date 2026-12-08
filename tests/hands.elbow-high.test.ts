// THE ELBOW UNDER A WRIST HELD HIGH (the lead's B3801 (1) and (2), Dec 8, 2026). A TRIAL ON A BRANCH OF ITS OWN.
//
// THE RULE TRIED: the elbow's floor under the eyes (ruling B650 (2): the elbow never nearer the height of the eyes
// than 0.20 m; SLEEVE.elbowBelowEyesM) is set aside only while the wrist itself stands above that height. There the
// elbow is held no higher than the wrist's own height instead. Below that height the floor stands as it is, and its
// own rows (tests/hands.arm.test.ts) are read unchanged.
//
// WHY: a palm laid on Sal's head stands 0.05 m and more above the eyes of the seat. Under the floor the forearm of
// such a hand hangs within 30 degrees of plumb from the wrist and its sleeve stands before his face (MEASURED,
// pipeline/look/bench/hands_trial_press/scan_print.txt: (d) 0.157 to 0.320 against 0.10), or the wrist bends past 75
// degrees. With the floor aside the place P5 below met (a) to (d) of the press with the wrist bent 67 degrees
// (MEASURED on the stills of b35d3418, drawn on a flag).
//
// HELD HERE:
//   (a) the elbow is never above the wrist's own height: on a grid of wrists above the eyes' height less 0.20 m, both
//       hands; and beside it, on a grid of wrists below that height, the floor as it was;
//   (b) the wrist's bend at the press is at most 75 degrees (the bar of ruling B904);
//   (c) bars (a) to (d) of the press (tests/hands.press-place.test.ts, the lead's B3758 (2), none moved) at the place
//       P5, read on the head the page drew at the pressed tick, both tiers of the built hand, from the seat.
// Bar (e) of the press (the elbow 0.20 m below the eyes) is NOT MEETABLE for a wrist above that height and is not
// moved: its rows stay red by name in tests/hands.press-place.test.ts, and row (a) here stands in its place for
// that case alone (the lead's B3801 (2)).
//
// THE PLACE P5: the open right hand's palm on the top of his head 30 degrees toward the player and 30 degrees to the
// hand's own side of the crown, the fingers turned -30 degrees, the heel lifted 20 degrees
// (pipeline/look/bench/hands_tools/head_press.mjs --places pat:30:30:-30:20). The wrist and his head are the still's
// record's (pipeline/look/bench/hands_trial_press/pat_p5_film_seat.jpg.record.json: pressed.askedWrist,
// pressed.askedWristTurn, pressed.headDrawn; the rough still's record has the same numbers).
import { describe, expect, it } from "vitest";
import { PRESS_BARS, pressReader, type PressRow } from "../pipeline/look/bench/hands_tools/press_read";
import { config } from "../src/core/config";
import type { HandSide, Quat, Vec3 } from "../src/core/world";
import { SLEEVE, elbowFor, type ArmPose } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

/**
 * The height over which row (a) asks only that the elbow is not above the wrist: the eyes' height less this, metres
 * (the lead's B3801 (1)). NARROWED SINCE by B3845 (1): the code keeps the floor as written up to a wrist at 1.10 m and
 * sets it aside wholly from 1.24 m, a smooth blend between (sleeve.ts, elbowTop; the bar is row (ii) of
 * tests/hands.arm.test.ts). Row (a) here holds under that rule as it did before it and is left as written.
 */
const HIGH_M = 0.2;
const BEND_MOST_DEG = 75;
const EYE_Y = config.seat.eyeHeightM;

const P5: [number, number, number, number] = [30, 30, -30, 20];
const HEAD_AT_P5 = { c: [-0.003364989763992519, 1.176147396332648, -0.6450213140422332] as Vec3, q: [0.19191220546393908, 0.000910070333826499, -0.0001779616159976018, 0.9814116595474182] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
const WRIST_AT_P5: ArmPose = {
  p: [0.07800439130794048, 1.2544922159921648, -0.45064587525848954],
  q: [0.6379769604268616, 0.15705188129224912, -0.2538988665680705, 0.7098277749584874],
  heads: [{ c: HEAD_AT_P5.c, r: Math.max(...HEAD_AT_P5.half), q: HEAD_AT_P5.q, half: HEAD_AT_P5.half }],
};

/** Hand turns for the grid: 4 x 3 x 3 = 36, by yaw, pitch and roll, degrees. */
const turns = (): Quat[] => {
  const out: Quat[] = [];
  const r = Math.PI / 180;
  for (const yaw of [-90, -30, 30, 90]) {
    for (const pitch of [-60, 0, 60]) {
      for (const roll of [-80, 0, 80]) {
        const cy = Math.cos((yaw * r) / 2), sy = Math.sin((yaw * r) / 2), cp = Math.cos((pitch * r) / 2), sp = Math.sin((pitch * r) / 2), cr = Math.cos((roll * r) / 2), sr = Math.sin((roll * r) / 2);
        out.push([cy * sp * cr + sy * cp * sr, sy * cp * cr - cy * sp * sr, cy * cp * sr - sy * sp * cr, cy * cp * cr + sy * sp * sr]);
      }
    }
  }
  return out;
};

const made = new Map<string, Promise<{ r: PressRow; say: string }>>();
const read = (tier: "rough" | "film") => {
  let p = made.get(tier);
  if (!p) {
    p = (async () => {
      await readTheList();
      const reader = await pressReader(tier, 1, { head: HEAD_AT_P5 });
      const r = reader.rowOf(P5, WRIST_AT_P5, true);
      const say = `[elbow-high] the place fwd ${P5[0]}, side ${P5[1]}, turn ${P5[2]}, heel ${P5[3]}, the wrist ${(WRIST_AT_P5.p[1] - EYE_Y).toFixed(3)} m above the eyes' height, the elbow ${(r.wrist.p[1] - r.elbow[1]).toFixed(3)} m below the wrist's; ${reader.head}\n  ${reader.show(r)}`;
      console.log(say);
      return { r, say };
    })();
    made.set(tier, p);
  }
  return p;
};

describe("the elbow under a wrist held high (the lead's B3801 (1))", () => {
  it("(a) on a grid of wrists above the eyes' height less 0.20 m, both hands: the elbow is never above the wrist's own height; on a grid below it the elbow is never nearer the eyes' height than the floor (ruling B650 (2))", () => {
    const qs = turns();
    let high = 0, highWorstM = -Infinity, low = 0, lowWorstM = -Infinity;
    let highAt = "", lowAt = "";
    for (const side of ["left", "right"] as HandSide[]) {
      for (let y = EYE_Y - 0.6; y <= EYE_Y + 0.45 + 1e-9; y += 0.05) {
        for (let x = -0.6; x <= 0.6 + 1e-9; x += 0.15) {
          for (let z = -0.9; z <= 0.3 + 1e-9; z += 0.15) {
            for (const q of qs) {
              const wrist: ArmPose = { p: [x, y, z], q };
              const e = elbowFor(side, wrist, config).elbow;
              if (y > EYE_Y - HIGH_M + 1e-9) {
                high++;
                if (e[1] - y > highWorstM) { highWorstM = e[1] - y; highAt = `${side} wrist ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`; }
              } else {
                low++;
                const over = e[1] - (EYE_Y - SLEEVE.elbowBelowEyesM);
                if (over > lowWorstM) { lowWorstM = over; lowAt = `${side} wrist ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`; }
              }
            }
          }
        }
      }
    }
    console.log(
      `[elbow-high] (a) ${high} wrists above the eyes' height less ${HIGH_M} m: the elbow at most ${(highWorstM * 1000).toFixed(1)} mm above the wrist's own height (${highAt}); ` +
        `${low} wrists at or below it: the elbow at most ${(lowWorstM * 1000).toFixed(1)} mm above the floor ${SLEEVE.elbowBelowEyesM} m under the eyes (${lowAt})`,
    );
    expect(high).toBeGreaterThan(1000);
    expect(low).toBeGreaterThan(1000);
    expect(highWorstM, "the elbow's height over the wrist's own, metres, the wrist above the eyes' height less 0.20 m").toBeLessThanOrEqual(1e-6);
    expect(lowWorstM, "the elbow's height over the floor, metres, the wrist at or below the eyes' height less 0.20 m").toBeLessThanOrEqual(1e-6);
  });

  it("(b) the palm laid on Sal's head at the place P5: the wrist's bend is at most 75 degrees", { timeout: 60_000 }, async () => {
    const { r } = await read("rough");
    expect(r.wrist.p[1], "the wrist's height: above the eyes' height less 0.20 m").toBeGreaterThan(EYE_Y - HIGH_M);
    expect(r.elbow[1], "the elbow's height against the wrist's own").toBeLessThanOrEqual(r.wrist.p[1] + 1e-6);
    expect(r.bend, "the wrist's bend, degrees").toBeLessThanOrEqual(BEND_MOST_DEG);
  });

  const tiers = ["rough", "film"] as const;
  it.each(tiers)("(c) the same press, the %s hand, on the head the page drew at the pressed tick, from the seat: (a) at least 0.60 of the hand's px are in view", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.A, "the hand's px in view over its px drawn alone").toBeGreaterThanOrEqual(PRESS_BARS.handInView);
  });
  it.each(tiers)("(c) the same press, the %s hand: (b) at least half of the px of the four fingers' backs are in view", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.g.fbAlone, "px of the four fingers' backs drawn alone from the seat").toBeGreaterThan(0);
    expect(r.B, "the four fingers' backs' px in view over their px drawn alone").toBeGreaterThanOrEqual(PRESS_BARS.fingersBacksInView);
  });
  it.each(tiers)("(c) the same press, the %s hand: (c) no px of the wrist's inside is seen through the cuff's open end", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.C, "px of the hand inside the cuff in view and of cloth seen from its inside").toBe(PRESS_BARS.insidePx);
  });
  it.each(tiers)("(c) the same press, the %s hand: (d) hand, cuff and sleeve cover at most 0.10 of his face", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.D, "the share of his face's px that hand, cuff or sleeve stand before").toBeLessThanOrEqual(PRESS_BARS.faceCovered);
  });
});
