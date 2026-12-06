// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// The balls-and-sticks drawing of the hands' skeleton, built with no browser: three.js makes shapes without one.
// It was the hands' stand-in; the clay hands are built now and it is flagged as nothing (B441). What is checked:
// each hand is one group that no part's stand-in mark is on, and its 25 balls are at the 25 joints of the hand
// the world holds, on every tick of a scripted reach, grab and put-down.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { markStandIn, STAND_IN_MARK } from "../src/core/parts";
import type { FrameInfo, Stage } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { BONES, DRAWN } from "../src/hands/draw";
import { JOINT_NAMES, jointsOf } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { moneyOf } from "../src/scenes/table";

const frame = { diagnostic: "none" } as unknown as FrameInfo;
const build = async () => {
  const system = handsSystem(tablePort);
  const root = new THREE.Group();
  const flagged: string[] = [];
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => { flagged.push(id); markStandIn(id, o); } } as Stage;
  await system.build!(stage, {} as never);
  return { system, root, flagged };
};

describe("the hands' skeleton drawn as balls and sticks, where there is no browser", () => {
  it("each hand is one group, flagged as no part's stand-in (B441: the clay hands are built): 25 balls, a stick a bone, a palm; the watch on the left", async () => {
    const { root, flagged } = await build();
    expect(flagged).toEqual([]);
    expect(root.children.map((c) => c.name)).toEqual(["hands.left-hand", "hands.right-hand"]);
    expect(BONES.length).toBe(24);
    for (const group of root.children) {
      const meshes: THREE.Mesh[] = [];
      group.traverse((o) => void ((o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh)));
      expect(meshes.length).toBe(25 + 24 + 1 + (group.name === "hands.left-hand" ? 1 : 0));
      for (const m of meshes) expect(m.userData[STAND_IN_MARK], m.name).toBeUndefined();
    }
    expect(root.getObjectByName("left.watch")).toBeDefined();
    expect(root.getObjectByName("right.watch")).toBeUndefined();
  });
  it("on every tick of a scripted reach, grab and put-down on the real table the balls are at the joints of the hands the world holds", async () => {
    const { system, root } = await build();
    const bench = handsBench({ seed: 6, real: true });
    for (let t = 0; t < 4; t++) bench.tick();
    const stack = moneyOf(bench.world.things, "You").filter((s) => s.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
    const hands = scriptedHands(config, bench.table.port, bench.engine.ctx.random, [
      { do: "take", hand: "left", thing: stack.id },
      { do: "put", hand: "left", at: [0, 0.08] },
      { do: "rest", hand: "left" },
    ]);
    bench.engine.setSource(hands);
    let ticks = 0;
    let held = 0;
    let moved = 0;
    const first = [...bench.world.hands.left.wrist.p];
    for (; ticks < 2000 && !(hands.idle() && ticks > 10); ticks++) {
      const world = bench.tick();
      system.draw!(world, frame);
      if (world.hands.left.holds === stack.id) held++;
      for (const side of ["left", "right"] as const) {
        const hand = world.hands[side];
        const want = jointsOf(side, hand.wrist, hand.pinch, hand.curl);
        JOINT_NAMES.forEach((name, i) => {
          const at = root.getObjectByName(`${side}.${name}`)!.position;
          expect(Math.hypot(at.x - want[i * 7], at.y - want[i * 7 + 1], at.z - want[i * 7 + 2]), `${side}.${name} at tick ${world.tick}`).toBeLessThan(1e-9);
        });
        const palm = root.getObjectByName(`${side}.palm`)!;
        // the palm lies in the hand: no farther from the wrist than it is long
        expect(palm.position.distanceTo(new THREE.Vector3(hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]))).toBeLessThan(DRAWN.palmM[2]);
        // every stick spans its two joints
        BONES.forEach(([a, b]) => {
          const m = root.getObjectByName(`${side}.bone.${JOINT_NAMES[a]}.${JOINT_NAMES[b]}`)!;
          const length = Math.hypot(want[a * 7] - want[b * 7], want[a * 7 + 1] - want[b * 7 + 1], want[a * 7 + 2] - want[b * 7 + 2]);
          expect(Math.abs(m.scale.y - Math.max(length, 1e-6))).toBeLessThan(1e-9);
        });
      }
      const w = bench.world.hands.left.wrist.p;
      if (Math.hypot(w[0] - first[0], w[1] - first[1], w[2] - first[2]) > 0.05) moved++;
    }
    expect(hands.skipped).toEqual([]);
    expect(held).toBeGreaterThan(30);
    expect(moved).toBeGreaterThan(30);
    expect(ticks).toBeLessThan(2000);
  });
});
