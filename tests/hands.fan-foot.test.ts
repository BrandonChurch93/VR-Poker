// TRIAL BRANCH ALONE (the lead's B3318 (5)): THE RING AND LITTLE FINGERS AGAINST THE BACK CARD'S FOOT.
//
// The approved picture of the fan (R5 H3) has the hand closed about the fan's foot: no finger of it hangs free
// under the cards. In the game the left hand's rows for the player's fan (grips.ts, FAN_HOLD_WIDE.left) lay the
// thumb's pad on the top card and the index and middle fingers on the backs; the ring and little fingers are given
// the curls of a hand at rest (0.75 and 0.80) and lie on no card.
//
// THE ROW (the lead's wording: "a trial that lays the ring and little fingers against the back card's foot (within
// 2 mm of it), row red first"). How it is read here, and the reading is mine:
//   - the back card is the card of the fan that lies furthest behind the others (card 0 of the table's own fan,
//     hold_fit.ts cardsAt: the top card is the last);
//   - its foot is the FOOT_M of its back at the end toward the fan's pivot (the strip the width of the card, from
//     its lower edge FOOT_M up the card). That the end named is the lower one is held here by the fan itself: the
//     cards' ends at that side lie closer together than their other ends;
//   - a finger lies against it when the nearest point of its clay is within WITHIN_M of that strip, and it is not
//     more than MOST_IN in the back of any card (resting on the cards, not through them);
//   - read on the clay as the game poses it (no browser, no picture), both tiers, for a fan of one to five cards,
//     the left hand, with the curls the grip gives.
// PRINTED, no bar: the same for the right hand (the player holds his fan in the left; the right's rows are the
// table's men's too), and for each finger the gap at every curl from 0 to 0.95 at the plate of five, so that the
// print says whether a curl alone can lay the finger there or the plate must move.
//
// What this file does not read: a drawn picture. A row in node can pass while the picture fails; the fan's stills
// are looked at beside it.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { cardsAt, loadClay, measure, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import type { FiveFingers, HandSide, Pose } from "../src/core/world";
import { poseClayHand } from "../src/hands/clay-pose";
import { FAN_HOLD_WIDE, FAN_HOLD_WIDE_STEP, gripFor } from "../src/hands/grips";
import type { ThingShape } from "../src/hands/port";
import { kindOf } from "../src/scenes/table/index";

const TIERS = ["rough", "film"] as const;
const SIDES: HandSide[] = ["left", "right"];
const FINGERS = ["ring", "little"] as const;
/** A finger lies against the foot within this of it, metres (the lead's B3318, 5). */
const WITHIN_M = 0.002;
/** The foot: this much of the back card's back, up the card from its lower edge, metres. */
const FOOT_M = 0.02;
/** Metres into the cards the skin may be (tests/hands.fan-hold.test.ts, the same number). */
const MOST_IN = 0.0005;
const CARD = kindOf("card").size; // wide, thick, long
const fan = (count: number): ThingShape => ({ id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count, step: FAN_HOLD_WIDE_STEP });

const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
/**
 * The finger's own bones: its three joints and its tip. NOT hold_fit.ts's group of the same name: its "little" is
 * every point that is no other group's, the forearm's, the elbow's and the cuff band's clay with it (MEASURED on
 * this file's first commit, 185b9ede: the "little finger's" nearest point did not move with its curl; it was at the
 * arm). The knuckle's bone (metacarpal) is the palm's, as there.
 */
const BONES = { ring: /^ring-finger-(phalanx|tip)/, little: /^pinky-finger-(phalanx|tip)/ } as const;
const ownOf = new Map<Clay, Record<keyof typeof BONES, number[]>>();
const fingerOf = (clay: Clay, finger: keyof typeof BONES): number[] => {
  let own = ownOf.get(clay);
  if (!own) {
    own = { ring: [], little: [] };
    const si = clay.mesh.geometry.getAttribute("skinIndex"), sw = clay.mesh.geometry.getAttribute("skinWeight");
    for (const i of clay.index) {
      let best = 0, bw = -1;
      for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); best = si.getComponent(i, k); }
      const name = clay.mesh.skeleton.bones[best]?.name ?? "";
      for (const f of FINGERS) if (BONES[f].test(name)) own[f].push(i);
    }
    ownOf.set(clay, own);
  }
  return own[finger];
};
/** The clay's points of one finger with the hand posed at the origin with these curls, in the hand's frame. */
const pointsOf = (clay: Clay, curl: FiveFingers, finger: keyof typeof BONES): THREE.Vector3[] => {
  poseClayHand(clay.rig, clay.side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, curl, 0);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  return fingerOf(clay, finger).map((i) => clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld).clone());
};
/** How far the nearest of the points is from the foot of the card's back, metres, and where that point is (mm across, behind the back, up from the lower edge). */
const gapToFoot = (points: THREE.Vector3[], card: Pose): { gap: number; at: string } => {
  m.compose(new THREE.Vector3(...card.p), q4.set(...card.q), new THREE.Vector3(1, 1, 1)).invert();
  let gap = Infinity, at = "";
  for (const p of points) {
    l.copy(p).applyMatrix4(m);
    const dx = Math.max(Math.abs(l.x) - CARD[0] / 2, 0);
    const up = CARD[2] / 2 - l.z; // metres up the card from its lower edge (the card's +z is toward the fan's pivot)
    const dz = up < 0 ? -up : up > FOOT_M ? up - FOOT_M : 0;
    const dy = -CARD[1] / 2 - l.y; // metres behind the card's back (negative: in or through the card)
    const d = Math.hypot(dx, dz, dy);
    if (d < gap) { gap = d; at = `${(l.x * 1000).toFixed(1)} mm across, ${(dy * 1000).toFixed(1)} mm behind the back, ${(up * 1000).toFixed(1)} mm up from the lower edge`; }
  }
  return { gap, at };
};

describe("the fan against R5 H3: the ring and little fingers against the back card's foot (the lead's B3318 (5))", () => {
  const clays = new Map<string, Clay>();
  beforeAll(async () => {
    for (const side of SIDES) for (const tier of TIERS) clays.set(`${side} ${tier}`, await loadClay(side, tier));
  }, 120_000);

  it("the end of a card named its foot here is the lower one: the cards' ends at that side lie closer together than their other ends", () => {
    const cards = cardsAt(FAN_HOLD_WIDE.left[4]!, 5, FAN_HOLD_WIDE_STEP);
    const end = (c: Pose, sign: number) => new THREE.Vector3(0, 0, (sign * CARD[2]) / 2).applyQuaternion(q4.set(...c.q)).add(new THREE.Vector3(...c.p));
    const spread = (sign: number) => end(cards[0]!, sign).distanceTo(end(cards[4]!, sign));
    expect(spread(1), "the feet of the back and the top card, metres apart").toBeLessThan(spread(-1));
  });

  it(`the left hand, the player's fan of one to five cards, both tiers: the ring and the little finger each lie within ${WITHIN_M * 1000} mm of the back card's foot and no more than ${MOST_IN * 1000} mm in the backs`, () => {
    const wrong: string[] = [];
    const lines: string[] = [];
    let read = 0;
    for (const side of SIDES) for (const tier of TIERS) for (let n = 1; n <= 5; n++) {
      const up = gripFor(side, fan(n)).up!;
      const cards = cardsAt(up.thingInHand, n, FAN_HOLD_WIDE_STEP);
      const clay = clays.get(`${side} ${tier}`)!;
      const back = measure(clay, up.curl, 0, 0, cards).back;
      for (const f of FINGERS) {
        const g = gapToFoot(pointsOf(clay, up.curl, f), cards[0]!);
        lines.push(`${side} ${tier} ${n} ${f} ${(g.gap * 1000).toFixed(1)} (${g.at})`);
        if (side !== "left") continue;
        read++;
        if (!(g.gap <= WITHIN_M)) wrong.push(`left ${tier}, ${n} cards: the ${f} finger is ${(g.gap * 1000).toFixed(1)} mm from the back card's foot (its nearest point ${g.at})`);
        // hold_fit.ts's own measure (its "little" is the wider group, the arm's clay with it: no point of that is in a card either)
        if (back[f] > MOST_IN) wrong.push(`left ${tier}, ${n} cards: the ${f} finger is ${(back[f] * 1000).toFixed(2)} mm in the backs`);
      }
    }
    // PRINTED, no bar: at the left plate of five, each finger's gap at every curl
    const five = gripFor("left", fan(5)).up!;
    const cards5 = cardsAt(five.thingInHand, 5, FAN_HOLD_WIDE_STEP);
    const sweep: string[] = [];
    for (const tier of TIERS) for (const f of FINGERS) {
      const k = f === "ring" ? 3 : 4;
      let best = { gap: Infinity, curl: 0, at: "", inBacks: -Infinity };
      const each: string[] = [];
      for (let c = 0; c <= 0.951; c += 0.05) {
        const curl = [...five.curl] as unknown as FiveFingers;
        (curl as unknown as number[])[k] = c;
        const g = gapToFoot(pointsOf(clays.get(`left ${tier}`)!, curl, f), cards5[0]!);
        const inBacks = measure(clays.get(`left ${tier}`)!, curl, 0, 0, cards5).back[f];
        each.push(`${c.toFixed(2)}: ${(g.gap * 1000).toFixed(1)}${inBacks > MOST_IN ? ` (${(inBacks * 1000).toFixed(1)} in the backs)` : ""}`);
        if (g.gap < best.gap && !(inBacks > MOST_IN)) best = { gap: g.gap, curl: c, at: g.at, inBacks };
      }
      sweep.push(`${tier} ${f}: ${each.join(", ")}; the least not through a card ${(best.gap * 1000).toFixed(1)} mm at curl ${best.curl.toFixed(2)} (${best.at})`);
    }
    console.log(`[fan-foot] the gap from each finger's nearest point to the back card's foot, mm (side tier cards finger gap): ${lines.join("; ")}`);
    console.log(`[fan-foot] PRINTED, no bar: the left plate of five, the gap at each curl of the one finger, mm: ${sweep.join(" | ")}`);
    expect(read).toBe(20);
    expect(wrong).toEqual([]);
  }, 120_000);
});
