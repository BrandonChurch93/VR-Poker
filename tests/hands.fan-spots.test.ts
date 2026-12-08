// THE FINGERS BEHIND THE FAN (the lead's B3217 (3)): with the fan held up to look, in the game's own step, no point of
// the four fingers' clay stands before the cards' faces. A point that does is seen from the seat as a spot of skin
// come through a card.
//
// No browser and no picture. The game's own step takes the fan and holds it up to look; the hand's file of each tier
// is posed by the unit's own poser with the wrist, the curls, the pinch and the thumb's turn the step left in the
// world; the cards are placed as the table places them in a fan about the place the step left the fan in the hand
// (pipeline/look/bench/hands_tools/hold_fit.ts). Every point of the clay of the index, middle, ring and little
// finger is asked of every card whose outline holds it: a point is BEFORE THE FACES when it is over at least one
// card and before the face of each card it is over (so a point through a back card and behind a front one, which no
// eye at the faces sees, is not counted). Held: 0 points MORE THAN 1 mm before a face (BEFORE_M below says why 1 mm);
// printed beside, not held: how many stand before a face at all.
//
// Read on two holds of the left hand with five cards: the row of src/hands/grips.ts as it stands, and the hold under
// trial (cards on the palm, the thumb across; B3194, B3217), which this file carries until a ruling lands or drops it.
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { cardsAt, loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { FiveFingers, Pose, Quat, Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { builtHandPose } from "../src/hands/built";
import { poseClayHand } from "../src/hands/clay-pose";
import { FAN_HOLD_WIDE, FAN_HOLD_WIDE_STEP, turnedUp } from "../src/hands/grips";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import * as table from "../src/scenes/table";
import { kindOf } from "../src/scenes/table/index";

const TIERS = ["rough", "film"] as const;
/**
 * A point counts when it stands more than this before a face, metres. The fit of the hold rests the pads 0 to 0.5 mm
 * in the backs (tests/hands.fan-hold.test.ts, MOST_IN) and a card is thin, so a pad at rest can stand a little
 * before a face; how many points stand before a face at all is printed beside, not held.
 */
const BEFORE_M = 0.001;
const FINGERS = ["index", "middle", "ring", "little"] as const;
const CARD = kindOf("card").size; // wide, thick, long
type Row = { p: Vec3; q: Quat; curl: FiveFingers };
/** The hold under trial, the left hand's row for five cards (my sheet of 9:51 PM MT, Dec 7: cards on the palm, the thumb across). */
const TRIAL: Row = { p: [-0.04702, -0.02147, -0.02802], q: [-0.770931, -0.000509, 0.634455, 0.055972], curl: [0.091, 0.274, 0.138, 0.228, 0.357] };

const clays = {} as Record<(typeof TIERS)[number], Clay>;
beforeAll(async () => {
  for (const tier of TIERS) clays[tier] = await loadClay("left", tier);
}, 60_000);

/** The game's own step with `row` as the left hand's hold of five: the fan taken from the felt and held up to look. */
const heldUpToLook = (row: Row | undefined) => {
  const rows = FAN_HOLD_WIDE.left as unknown as Row[];
  const was = rows[4]!;
  if (row) rows[4] = row;
  try {
    // the game's own table: five cards of its deck laid as the player's row (as tests/hands.fan-hold.test.ts lays them)
    const bench = handsBench({ seed: 2, real: true });
    table.cardsOf(bench.world.things).slice(0, 5).forEach((t, i) => {
      const at = table.rowCardPose("You", i, false);
      Object.assign(t, { p: at.p, q: at.q, where: "table", heldBy: null });
      Object.assign(t.data, { seat: "You", spot: "row", slot: i });
      delete t.data.path;
    });
    // the fan's step is given as the wide one (FAN_HOLD_WIDE_STEP, which the join's table draws the player's fan
    // at): on a tree whose table says another step, or none, the hands are still read on the wide rows
    // (the grips are kept by the shape's numbers, src/hands/grips.ts: the trial's step is a billionth of a radian
    // more, so its grip is made afresh from the row put in, and the wide rows are still the nearest)
    const step = row ? FAN_HOLD_WIDE_STEP + 1e-9 : FAN_HOLD_WIDE_STEP;
    const port = bench.table.port;
    const shapeOf = port.shape.bind(port);
    port.shape = (world, id) => {
      const shape = shapeOf(world, id);
      return shape && id === "fan.You" ? { ...shape, step } : shape;
    };
    const script = scriptedHands(config, bench.table.port, createRandom(2), [
      { do: "take", hand: "left", thing: "fan.You" },
      { do: "look", hand: "left" },
      { do: "wait", seconds: 1 },
    ]);
    bench.engine.setSource(script);
    let w = bench.world;
    for (let t = 0; t < 1500 && !script.idle(); t++) w = bench.tick();
    expect(script.idle()).toBe(true);
    expect(w.hands.left.holds).toBe("fan.You");
    const shape = bench.table.port.shape(w, "fan.You")!;
    const drawn = builtHandPose(w, "left");
    return { drawn, inHand: moreOf(w).left.thingInHand!, count: shape.count ?? 0, step: shape.step ?? 0, up: turnedUp(w.hands.left.wrist.q) };
  } finally {
    rows[4] = was;
  }
};

const v = new THREE.Vector3(), l = new THREE.Vector3(), q4 = new THREE.Quaternion();
/** How many points of each finger's clay stand before the faces, and how far the furthest stands before a face, metres. */
const beforeTheFaces = (clay: Clay, held: ReturnType<typeof heldUpToLook>) => {
  poseClayHand(clay.rig, "left", { p: [0, 0, 0], q: [0, 0, 0, 1] }, held.drawn.pinch, held.drawn.curl, held.drawn.around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const cards: Pose[] = cardsAt(held.inHand, held.count, held.step);
  const inv = cards.map((c) => new THREE.Matrix4().compose(new THREE.Vector3(...c.p), q4.set(...c.q), new THREE.Vector3(1, 1, 1)).invert());
  const count = { index: 0, middle: 0, ring: 0, little: 0 };
  let furthest = 0, atAll = 0;
  for (let k = 0; k < clay.index.length; k++) {
    const g = clay.group[k]!;
    if (!(FINGERS as readonly string[]).includes(g)) continue;
    clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld);
    let over = 0, least = Infinity;
    for (const m of inv) {
      l.copy(v).applyMatrix4(m);
      if (Math.abs(l.x) > CARD[0] / 2 || Math.abs(l.z) > CARD[2] / 2) continue;
      over++;
      least = Math.min(least, l.y - CARD[1] / 2);
    }
    if (over > 0 && least > 0) {
      atAll++;
      furthest = Math.max(furthest, least);
      if (least > BEFORE_M) count[g as (typeof FINGERS)[number]]++;
    }
  }
  return { count, all: count.index + count.middle + count.ring + count.little, atAll, furthest };
};

describe("the fan held up to look, in the game's own step: the four fingers stay behind the cards (B3217 (3))", () => {
  for (const [name, row] of [["the hold of src/hands/grips.ts", undefined], ["the hold under trial", TRIAL]] as const) {
    it(`${name}: 0 points of the four fingers' clay more than 1 mm before the cards' faces, both tiers`, () => {
      const held = heldUpToLook(row);
      expect(held.count).toBe(5);
      expect(held.step).toBeCloseTo(FAN_HOLD_WIDE_STEP, 6);
      const said: string[] = [];
      let all = 0;
      for (const tier of TIERS) {
        const m = beforeTheFaces(clays[tier], held);
        all += m.all;
        said.push(`${tier} ${m.all} more than 1 mm before, ${m.atAll} before at all (more than 1 mm: index ${m.count.index}, middle ${m.count.middle}, ring ${m.count.ring}, little ${m.count.little}; the furthest ${(m.furthest * 1000).toFixed(1)} mm before a face)`);
      }
      console.log(`[fan-spots] ${name}, five cards, the left hand, held up to look in the game's own step: the wrist turned up ${held.up.toFixed(2)} of the way, the curls drawn ${held.drawn.curl.map((c) => c.toFixed(3)).join(", ")}; points of the four fingers' clay before the cards' faces: ${said.join("; ")}`);
      expect(all).toBe(0);
    }, 60_000);
  }
});
