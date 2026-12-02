// The help's two press-and-hold items are pressed where the page draws them: the hands read their places
// from src/ui/help.ts (helpOnWrist), not from numbers of their own.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { farFromSpot, touchedSpot, watchSpots } from "../src/hands/watch";
import { handsTuning as T } from "../src/hands/tuning";
import { helpOnWrist } from "../src/ui/help";

describe("the watch's spots", () => {
  const help = helpOnWrist(config);
  const spots = watchSpots(config);
  it("the two items are the page's own: the same middles, in the same left-wrist frame (+y out of the back of the wrist, -z to the fingers)", () => {
    expect(spots.seat.at).toEqual(help.spots.setSeat.at);
    expect(spots.leave.at).toEqual(help.spots.leave.at);
    expect(help.facing).toEqual([0, 1, 0]);
    expect(help.right).toEqual([0, 0, -1]);
    expect(help.up).toEqual([-1, 0, 0]);
    // the card's right runs along the wrist's z, its up along the wrist's x
    expect(spots.seat.halfZ).toBeCloseTo(help.spots.setSeat.halfRightM, 9);
    expect(spots.seat.halfX).toBeCloseTo(help.spots.setSeat.halfUpM, 9);
  });
  it("a fingertip anywhere on a drawn item presses that item and no other; beside it, nothing; the items only while the help is open", () => {
    for (const name of ["seat", "leave"] as const) {
      const s = spots[name];
      for (const [u, v] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
        const tip: [number, number, number] = [s.at[0] + u * s.halfX * 0.98, s.at[1] + 0.01, s.at[2] + v * s.halfZ * 0.98];
        expect(farFromSpot(tip, s)).toBeLessThanOrEqual(T.watchTouchM);
        expect(touchedSpot(config, tip, true)).toBe(name);
        expect(touchedSpot(config, tip, false)).not.toBe(name);
      }
      expect(touchedSpot(config, [s.at[0] - s.halfX - T.watchTouchM - 0.001, s.at[1], s.at[2]], true)).toBeNull();
      expect(touchedSpot(config, [s.at[0], s.at[1] + T.watchTouchM + 0.001, s.at[2]], true)).toBeNull();
    }
    // on the watch's own button it is the watch, open or not
    const w = spots.watch.at;
    expect(touchedSpot(config, [w[0], w[1] + 0.01, w[2]], true)).toBe("watch");
    expect(touchedSpot(config, [w[0], w[1] + 0.01, w[2]], false)).toBe("watch");
  });
});
