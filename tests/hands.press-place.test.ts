// THE PRESS'S PLACE FROM THE SEAT (the lead's B3758 (2), Dec 8, 2026).
//
// The open right hand laid on Sal's head and held, the head not leaned, seed 1987, read through the seat's lens on
// both tiers of the built hand, against the solid held for his head as the browser drew it. How each number is
// read: pipeline/look/bench/hands_tools/press_read.ts (its head).
//
// HELD, the bars as the lead wrote them (B3758 (2)), none moved:
//   (a) at least 0.60 of the hand's px in view;
//   (b) at least half of the px of the four fingers' backs in view;
//   (c) 0 px of the wrist's inside seen through the cuff's open end;
//   (d) his face covered by hand, cuff and sleeve at most 0.10;
//   (e) the elbow 0.20 m or more below the height of the eyes (ruling B650, 2).
//
// THE PLACE READ is PRESS below. "stands": the wrist of the crown's press as the still's record has it, the hand's
// turn as the press leaves it (pipeline/look/bench/hands_tools/head_press.mjs --places crown).
//
// MEASURED when written, red first on as it stands: see the rows' own prints.
//
// FROM THE SEAT THE FIVE BARS ARE NOT MEETABLE, AND THE TEN ROWS STAY RED BY NAME (the lead's B3782 (1), Dec 8, 2026;
// no bar moved, no row taken out). The proof is the search's print, pipeline/look/bench/hands_trial_press/
// scan_print.txt: 480 poses of the palm on the top of his head, on both of the heads the page draws at that tick (his
// eyes on his cards, his eyes on the player). MEASURED: (a) to (d) are met on both heads by 20 poses and all five by
// none; in every one of the 20 the forearm hangs within 30 degrees of plumb under the wrist. Why: the top of his
// head's solid is 0.19 to 0.25 m above the eyes of the seat and the forearm is 0.26 m, so under a palm on his crown
// the elbow is at best 0.05 to 0.11 m below the eyes' height, against (e)'s 0.20; and the press is 1.4 to 1.6 m from
// the shoulder over the seat, against an arm of 0.56 m. A player in a headset who presses Sal's head leans or stands
// to reach it, and his eyes go with him: the press is judged from there (pipeline/look/bench/hands_trial_press/
// lean_print.txt), and for the seat one row is to stay, the palm held at his drawn scalp, its bar the lead's to set.
//
// BAR (e) IS NOT MEETABLE FOR A WRIST ABOVE THE EYES' HEIGHT LESS 0.20 m (the lead's B3801 (2), Dec 8, 2026). It is not
// moved and its two rows stay, red by name. For that case alone row (a) of tests/hands.elbow-high.test.ts stands in
// its place: the elbow is never above the wrist's own height.
import { describe, expect, it } from "vitest";
import { PRESS_BARS, pressReader, type PressRow } from "../pipeline/look/bench/hands_tools/press_read";
import { readTheList } from "../src/sound/testing/listread";

/** The press's place: "stands", or [fwd, side, turn, heel] in degrees (press_read.ts). */
const PRESS = "stands" as "stands" | [number, number, number, number];

const made = new Map<string, Promise<{ r: PressRow; say: string }>>();
const read = (tier: "rough" | "film") => {
  let p = made.get(tier);
  if (!p) {
    p = (async () => {
      await readTheList();
      const reader = await pressReader(tier, 1);
      const r = PRESS === "stands" ? reader.rowOf([0, 0, 0, 0], reader.standsWrist, true) : reader.rowOf(PRESS, reader.wristOf(...PRESS), true);
      const say = `[press-place] ${PRESS === "stands" ? "as it stands (the crown's press)" : `the place fwd ${PRESS[0]}, side ${PRESS[1]}, turn ${PRESS[2]}, heel ${PRESS[3]}`}; ${reader.head}\n  ${reader.show(r)}`;
      console.log(say);
      return { r, say };
    })();
    made.set(tier, p);
  }
  return p;
};

describe("the press's place from the seat, the head not leaned (the lead's B3758 (2))", () => {
  const tiers = ["rough", "film"] as const;
  it.each(tiers)("the open hand laid on Sal's head and held, seed 1987, the %s hand: (a) at least 0.60 of the hand's px are in view", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.A, "the hand's px in view over its px drawn alone").toBeGreaterThanOrEqual(PRESS_BARS.handInView);
  });
  it.each(tiers)("the same press, the %s hand: (b) at least half of the px of the four fingers' backs are in view", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.g.fbAlone, "px of the four fingers' backs drawn alone from the seat").toBeGreaterThan(0);
    expect(r.B, "the four fingers' backs' px in view over their px drawn alone").toBeGreaterThanOrEqual(PRESS_BARS.fingersBacksInView);
  });
  it.each(tiers)("the same press, the %s hand: (c) no px of the wrist's inside is seen through the cuff's open end", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.C, "px of the hand inside the cuff in view and of cloth seen from its inside").toBe(PRESS_BARS.insidePx);
  });
  it.each(tiers)("the same press, the %s hand: (d) hand, cuff and sleeve cover at most 0.10 of his face", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.D, "the share of his face's px that hand, cuff or sleeve stand before").toBeLessThanOrEqual(PRESS_BARS.faceCovered);
  });
  it.each(tiers)("the same press, the %s hand: (e) the elbow is 0.20 m or more below the height of the eyes (ruling B650, 2). NOT MEETABLE for a wrist above the eyes' height less 0.20 m (the lead's B3801 (2)): the bar is not moved, and for that case row (a) of tests/hands.elbow-high.test.ts stands in its place", { timeout: 60_000 }, async (tier) => {
    const { r } = await read(tier);
    expect(r.elbowBelow, "how far the elbow is below the eyes' height, metres").toBeGreaterThanOrEqual(PRESS_BARS.elbowBelowEyesM);
  });
});
