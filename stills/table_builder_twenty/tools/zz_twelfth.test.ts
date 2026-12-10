// A reading tool of table_builder_twenty's, no bar: Sal's fan's first step down by the files alone.
import { it } from "vitest";
import { fanCardPose, rowCardPose, salFanHoldAt, FAN_WAY_TICKS, fanWayPose } from "../src/scenes/table/cards";
it("twelfth", () => {
  const was = [0.291, 0.833, -0.535] as const, now = [0.269, 0.837, -0.521] as const;
  for (let i = 0; i < 5; i++) {
    const before = fanCardPose(salFanHoldAt(was), i, 5);
    const inHand = fanCardPose(salFanHoldAt(now), i, 5);
    const row = rowCardPose("Sal", i, false);
    const at = fanWayPose(row, inHand, 1 - 1 / FAN_WAY_TICKS, now, false);
    const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
    console.log(`TW card ${i} of 5, slot ${i}: row (${row.p.map((v) => (v * 1000).toFixed(1)).join(", ")}); in hand (${inHand.p.map((v) => (v * 1000).toFixed(1)).join(", ")}); hand to row ${d(inHand.p, row.p).toFixed(1)} mm, a twelfth of it ${(d(inHand.p, row.p) / FAN_WAY_TICKS).toFixed(1)} mm; the hold's own step ${d(was, now).toFixed(1)} mm; the card's step in the room from the hand's place of the step before to 11/12 of the way ${d(before.p, at.p).toFixed(1)} mm`);
  }
});
