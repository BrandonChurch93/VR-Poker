// B2369 (2) (Dec 7, 2026): Seat head-yaw bound moves head and shoulders by a difference laid
// onto the two parts in shares that add to 1, and NEVER by a quotient `targetTotal / totalYaw`.
// Neither part may stand further from its own unbounded value than `|delta|` on any tick of
// night.first seed 2 with the face smooth (`stepped: false`), with tick 33,339 named explicitly.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { faceAt } from "../src/faces";
import { applySeatYawBound, liveOf, seatHeadYawBounds } from "../src/faces/live";
import type { Seat } from "../src/faces/types";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/** Seat turned slightly away from SEAT_EYE_POINT so seatHeadYawBounds(seat) is active on the night. */
function seatWithYawOffset(base: Seat, yawRad: number): Seat {
  const [fx, fy, fz] = base.forward;
  const c = Math.cos(yawRad);
  const s = Math.sin(yawRad);
  return {
    eyes: [...base.eyes],
    forward: [fx * c + fz * s, fy, -fx * s + fz * c],
    up: [...base.up],
  };
}

describe("B2369 (2): seat head-yaw bound lays difference in shares summing to 1 (never a quotient)", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it("opposing-sign tick (Vince ~-3.2 deg head, +3.15 deg shoulders, sum -0.05 deg): neither part moves by more than |delta|", () => {
    const L = liveOf(config);
    const headLim = L.headMaxDegrees.yaw * RAD;
    const shLim = L.shoulderMaxDegrees * RAD;
    const headYaw = -3.2 * RAD;
    const shYaw = 3.15 * RAD;
    // Bound pulls totalYaw (-0.05 deg) to -0.25 deg -> delta = -0.20 deg (old quotient was -0.25 / -0.05 = 5.0x!).
    const bounds = { lo: -1.0, hi: -0.25 * RAD, weight: 1 };
    const out = applySeatYawBound(headYaw, shYaw, bounds, headLim, shLim);
    const dHead = Math.abs(out.headYaw - headYaw);
    const dSh = Math.abs(out.shYaw - shYaw);
    expect(Math.abs(out.delta)).toBeCloseTo(0.2 * RAD, 6);
    expect(dHead, `head moved ${(dHead * DEG).toFixed(3)} deg > |delta| ${(Math.abs(out.delta) * DEG).toFixed(3)} deg`).toBeLessThanOrEqual(Math.abs(out.delta) + 1e-9);
    expect(dSh, `shoulders moved ${(dSh * DEG).toFixed(3)} deg > |delta| ${(Math.abs(out.delta) * DEG).toFixed(3)} deg`).toBeLessThanOrEqual(Math.abs(out.delta) + 1e-9);
    expect((out.headYaw - headYaw) + (out.shYaw - shYaw)).toBeCloseTo(out.delta, 9);
  });

  it("night.first seed 2 smooth (stepped: false), including tick 33,339: no tick moves head or shoulders further than |delta|", () => {
    const played = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const L = liveOf(config);
    const headLim = L.headMaxDegrees.yaw * RAD;
    const shLim = L.shoulderMaxDegrees * RAD;
    // Test each man at his seat (Sal, Vince, Donnie) so both nominal seats and Vince's opposing-sign tick 33,339 are checked.
    const seats: Record<"Sal" | "Vince" | "Donnie", Seat> = {
      Sal: { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] },
      Vince: { eyes: [-0.86, 1.29, 0.03], forward: [1, 0, 0], up: [0, 1, 0] },
      Donnie: { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] },
    };
    let saw33339 = false;
    let clampedTicks = 0;
    let maxExcessRad = 0;
    let maxJump33339Deg = 0;
    const violations: string[] = [];

    for (let i = 0; i < 40000; i++) {
      const w = played.engine.world as World;
      if (w.game.over) break;
      played.engine.step(1);
      const tick = w.tick;
      if (tick === 33339) saw33339 = true;
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const seat = seats[man];
        const f = faceAt({ man, world: w, tick, config, stepped: false, seat });
        // Check the bound math on this tick's yaw with a near-edge trunk angle so seatHeadYawBounds actively clamps
        // (including opposing-sign ticks like Vince @ tick 33,339), verifying neither part moves > |delta|.
        const sb = seatHeadYawBounds(seatWithYawOffset(seat, man === "Vince" ? -0.45 : man === "Donnie" ? 0.45 : 0.65));
        if (sb) {
          const out = applySeatYawBound(f.head.yaw, f.shoulders.yaw, sb, headLim, shLim);
          const dHead = Math.abs(out.headYaw - f.head.yaw);
          const dSh = Math.abs(out.shYaw - f.shoulders.yaw);
          if (Math.abs(out.delta) > 1e-9) {
            clampedTicks++;
            const ex = Math.max(dHead, dSh) - Math.abs(out.delta);
            if (ex > maxExcessRad) maxExcessRad = ex;
            if (ex > 1e-9 && violations.length < 5) {
              violations.push(`tick=${tick} ${man}: dHead=${(dHead * DEG).toFixed(3)} dSh=${(dSh * DEG).toFixed(3)} |delta|=${(Math.abs(out.delta) * DEG).toFixed(3)}`);
            }
          }
        }
        if (tick === 33339 && man === "Vince") {
          // Verify tick 33,339 smooth continuity on Vince (previous tick 33,338 -> 33,339 -> 33,340)
          const fPrev = faceAt({ man: "Vince", world: w, tick: 33338, config, stepped: false, seat: seatWithYawOffset(seat, 0.35) });
          const fCur = faceAt({ man: "Vince", world: w, tick: 33339, config, stepped: false, seat: seatWithYawOffset(seat, 0.35) });
          maxJump33339Deg = Math.max(
            Math.abs(fCur.shoulders.yaw - fPrev.shoulders.yaw) * DEG,
            Math.abs(fCur.head.yaw - fPrev.head.yaw) * DEG,
          );
          expect(maxJump33339Deg, `Vince tick 33,339 smooth yaw jump ${maxJump33339Deg.toFixed(2)} deg`).toBeLessThan(3.0);
        }
      }
    }

    console.log(
      `MEASURED B2369 (2) seed 2 smooth: saw33339=${saw33339}, clampedTicks=${clampedTicks}, maxExcess=${(maxExcessRad * DEG).toFixed(6)} deg, Vince@33339 jump=${maxJump33339Deg.toFixed(3)} deg`,
    );
    expect(saw33339, "seed 2 night.first must reach tick 33,339").toBe(true);
    expect(violations).toEqual([]);
  }, 60000);
});
