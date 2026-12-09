// THE THUMB ON THE TOP CARD (the lead's B3378): in the player's left hand the thumb's pad lies on the top card of the
// fan, well inside its outline, and not on its corner or past its end.
//
// Two readers put the hold of 7f9c3ea0 beside the one before it against the approved R5 H3: with the old hold the pad
// sat on the top card's corner only and a slit of the table showed between the thumb and the cards; with the new one
// the thumb's end lies along the top card. tests/hands.fan-hold.test.ts did not tell the two apart: it reads how deep
// the pad's points that are OVER the card lie in its face (0 to 0.5 mm), and a pad that only catches the card's end
// with its rim passes that.
//
// What is read here, with no browser and no picture: the hold of src/hands/grips.ts (gripFor's own, the wide step the
// join's table draws the player's fan at), the hand's file of each tier posed by the unit's own poser, the cards laid
// as the table lays them (pipeline/look/bench/hands_tools/hold_fit.ts). THE PAD'S PATCH is every point of the clay of
// the thumb's last joint and tip that lies within PATCH_M of the plane of the top card's face, before it or in it,
// wherever it is across or along the card. Its middle (the mean of those points) is put in the top card's own frame:
// mm across the card and mm up it from its middle. The bar: the middle lies inside the card's outline and at least
// INSIDE_M from every edge of it, for one to five cards, on both tiers.
//
// The right hand is printed and not bound: the player's fan is held in the left, and 7f9c3ea0 left the right hand's
// rows as they were.
//
// What this file does not read: a drawn picture, or the slit of table the readers saw. The fan's stills are looked at
// beside it.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { cardsAt, loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import type { FiveFingers, HandSide, Pose } from "../src/core/world";
import { poseClayHand } from "../src/hands/clay-pose";
import { FAN_HOLD_WIDE_STEP, gripFor } from "../src/hands/grips";
import type { ThingShape } from "../src/hands/port";
import { kindOf } from "../src/scenes/table/index";

const TIERS = ["rough", "film"] as const;
const SIDES: HandSide[] = ["left", "right"];
/** A point of the pad is in its patch when it is within this of the plane of the top card's face, metres. */
const PATCH_M = 0.002;
/** The patch's middle lies at least this far inside every edge of the top card, metres. */
const INSIDE_M = 0.01;
const CARD = kindOf("card").size; // wide, thick, long
const fan = (count: number): ThingShape => ({ id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count, step: FAN_HOLD_WIDE_STEP });

const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
/** The pad: the clay whose strongest bone is the thumb's last joint or its tip (hold_fit.ts's group "thumb pad"). */
const padOf = (clay: Clay): number[] => clay.index.filter((_, k) => clay.group[k] === "thumb pad");
/** The pad's patch on the top card: how many points, and its middle in the card's frame (metres across, metres up from its middle). */
const patchOn = (clay: Clay, curl: FiveFingers, top: Pose): { points: number; across: number; up: number; inside: number } => {
  poseClayHand(clay.rig, clay.side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, curl, 0);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  m.compose(new THREE.Vector3(...top.p), q4.set(...top.q), new THREE.Vector3(1, 1, 1)).invert();
  let points = 0, x = 0, z = 0;
  for (const i of padOf(clay)) {
    l.copy(clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld)).applyMatrix4(m);
    // hold_fit.ts's measure: a point is (half the card's thickness - y) deep in the face
    const deep = CARD[1] / 2 - l.y;
    if (deep < -PATCH_M || deep > PATCH_M) continue;
    points++; x += l.x; z += l.z;
  }
  if (!points) return { points, across: NaN, up: NaN, inside: NaN };
  const across = x / points, up = -z / points; // the card's +z is toward the fan's pivot, its foot
  return { points, across, up, inside: Math.min(CARD[0] / 2 - Math.abs(across), CARD[2] / 2 - Math.abs(up)) };
};

describe("the fan against R5 H3: the thumb's pad on the top card (the lead's B3378)", () => {
  const clays = new Map<string, Clay>();
  beforeAll(async () => {
    for (const side of SIDES) for (const tier of TIERS) clays.set(`${side} ${tier}`, await loadClay(side, tier));
  }, 120_000);

  it(`the left hand, the player's fan of one to five cards, both tiers: the middle of the pad's patch lies inside the top card's outline, ${INSIDE_M * 1000} mm or more from every edge`, () => {
    const wrong: string[] = [];
    const lines: string[] = [];
    let read = 0;
    for (const side of SIDES) for (const tier of TIERS) for (let n = 1; n <= 5; n++) {
      const up = gripFor(side, fan(n)).up!;
      const cards = cardsAt(up.thingInHand, n, FAN_HOLD_WIDE_STEP);
      const p = patchOn(clays.get(`${side} ${tier}`)!, up.curl, cards[n - 1]!);
      const mm = (x: number) => (x * 1000).toFixed(1);
      lines.push(`${side} ${tier} ${n}: ${p.points} points, ${mm(p.across)} across, ${mm(p.up)} up, ${mm(Math.hypot(p.across, p.up))} from the middle, ${mm(p.inside)} inside the nearest edge`);
      if (side !== "left") continue;
      read++;
      if (!(p.points > 0)) wrong.push(`left ${tier}, ${n} cards: no point of the pad within ${PATCH_M * 1000} mm of the top card's face`);
      else if (!(p.inside >= INSIDE_M)) wrong.push(`left ${tier}, ${n} cards: the pad's patch has its middle ${mm(p.across)} mm across and ${mm(p.up)} mm up from the top card's middle, ${mm(p.inside)} mm inside its nearest edge`);
    }
    console.log(`[fan-thumb] the pad's patch on the top card (side tier cards: points, mm in the card's frame): ${lines.join("; ")}`);
    expect(read).toBe(10);
    expect(wrong).toEqual([]);
  }, 120_000);
});
