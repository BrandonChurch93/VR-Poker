// B9404: Donnie's call of one stack that breaks his own roll, none of his lying (night.first seed 2, the roll out of
// his money on tick 41521). The played night is read: his hand's steps for the roll, its change and the paid stack,
// the money's counts, the wrist's and the stacks' steps. MEASURED before: no mark, the call drawn as variant 1, the
// roll gone with no hand's steps, four stacks of change with no stamp.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

/** The skin's points of his right hand's finger tips, in the room, as drawn. */
const skinOf = (root: THREE.Object3D) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const indices = mesh.geometry.getAttribute("skinIndex");
    const weights = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < indices.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
      const bone = mesh.skeleton.bones[indices.getComponent(i, best)]!;
      if (/^(thumb|index|middle|ring|little|pinky)_3_R$/.test(bone.name)) pads.push({ mesh, i });
    }
  });
  const skeletons = new Set(pads.map((p) => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    return pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
  };
};
const [width, height, depth] = kindOf("stack").size;
type Box = { id: string; center: THREE.Vector3; turn: THREE.Quaternion };
/** Two stacks' boxes in one another (faces that touch are not). As tests/men.own-break.test.ts has it. */
const overlap = (a: Box, b: Box): boolean => {
  const delta = a.center.clone().sub(b.center);
  if (Math.abs(delta.y) >= height - 1e-9) return false;
  const axes = [a, b].map((o) => [new THREE.Vector3(1, 0, 0).applyQuaternion(o.turn), new THREE.Vector3(0, 0, 1).applyQuaternion(o.turn)] as const);
  return axes.flat().every((v) => {
    const span = axes.reduce((sum, [x, z]) => sum + (width * Math.abs(v.dot(x)) + depth * Math.abs(v.dot(z))) / 2, 0);
    return Math.abs(delta.dot(v)) < span - 1e-9;
  });
};

// His bet of one stack that breaks his roll, none of his lying (night.first seed 1987, the roll out on tick 32316,
// tests/table.awardride's roll.Donnie.0): the same reading, on the bet's own clip, the paid stack let go on step 13.
// His bet of two stacks that breaks his roll, none of his lying (night.first seed 4, the roll out on tick 21505):
// the two lowest of the five are the pot's, let go on step 13, the three of change on step 8.
// His raise of three stacks that breaks his roll, one of his lying (night.first seed 9, the roll out on tick 24762):
// on donnie.action.raise.1 (variant 0), every step one sooner than the bet's (`early`): the roll his hand's on step
// 1, the five touched on step 2, his lying stack (stack.Donnie.1) his hand's from step 5, the two lowest of the five
// over it, the three let go on step 12; the three of change set down on the felt beside them on step 7 and let go
// on its last tick (the three paid stay on the felt that step and rise over the change on the next).
for (const [name, label, seed, first, since, action, pay, n, variant, low, early] of [["call", "CALL", 2, 41521, 41524, "call", 12, 1, 2, 0, 0], ["bet of one", "BET OF ONE", 1987, 32316, 32316, "push a bet", 13, 1, 2, 0, 0],
  ["bet of two", "BET OF TWO", 4, 21505, 21508, "push a bet", 13, 2, 2, 0, 0], ["raise of three", "RAISE OF THREE", 9, 24762, 24764, "raise", 12, 3, 0, 1, 1]] as const)
it(`Donnie's ${name} on his own roll's break is his hand's: seed ${seed}`, async () => {
  const seated = await seatMen("rough");
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = engine.world as World;
    const man = seated.men.Donnie;
    const wrist = man.root.getObjectByName("hand_R")!, skin = skinOf(man.root);
    let rollPad = Infinity, heldPad = 0, heldAt = "";
    const inOne: string[] = [];
    const k = 4;
    const ids = [...(low ? [1] : []), 15, 16, 17, 18, 19].map((i) => "stack.Donnie." + i);
    let start = 0, pot = 0, wristAt = 0, was: THREE.Vector3 | null = null, wristMost = 0, stackMost = 0, between = 0;
    const last = new Map<string, THREE.Vector3>();
    while (w.tick < since + 30 * k && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      if (t < first - 1) continue;
      const view = w.game.view!, list = w.things.list;
      const roll = list.find((o) => o.id === "roll.Donnie.0")!;
      if (t === first - 1) {
        start = view.seats.Donnie.stacks;
        pot = view.potStacks;
        expect([roll.where, roll.owner, roll.data.spot === "gone"]).toEqual(["table", "Donnie", false]);
        continue;
      }
      // The game's counts: one stack to the pot, from the break's tick to his let go (step 12; the bet 13) and its slide.
      if (t <= since + 20 * k) expect([view.seats.Donnie.stacks, view.potStacks], "tick " + t).toEqual([start - n, pot + n]);
      if (t === first) expect([roll.data.mvOwn, roll.data.mvSeat, roll.data.mvKind]).toEqual([first, "Donnie", "roll_in"]);
      if (t < since + 1) continue;
      const s = w.men.Donnie;
      if (t === since + 1) expect([s.action, s.variant, s.actionSince]).toEqual([action, variant, since]);
      man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3());
      if (was && t <= since + (pay + 1) * k) {
        const step = hand.distanceTo(was);
        if ((t - since) % k) between = Math.max(between, step);
        else {
          if (step > wristMost) wristAt = t;
          wristMost = Math.max(wristMost, step);
        }
      }
      was = hand;
      // The roll: his hand's from step 2 to the tick before step 3, where it lay until then, away after.
      if (t <= since + (3 - early) * k - 1) {
        const on = stepsOnMove(list, roll)!;
        expect([on.alone ?? false, on.steps.touch, on.steps.letGo], "roll, tick " + t).toEqual([false, since + (2 - early) * k, since + (3 - early) * k - 1]);
      }
      expect(roll.where === "away", "roll away, tick " + t).toBe(t >= since + (3 - early) * k);
      const pads = t >= since + (2 - early) * k && t <= since + pay * k ? skin() : [];
      const near = (p: THREE.Vector3): number => Math.min(...pads.map((v) => v.distanceTo(p)));
      if (t === since + (2 - early) * k) rollPad = near(new THREE.Vector3(...(drawnOnMove(w, roll, t)?.p ?? roll.p)));
      const boxes: Box[] = [];
      // The five stacks: each his hand's; the change let go on step 8, the paid stack on step 12 (the bet 13).
      for (const [i, id] of ids.entries()) {
        const o = list.find((x) => x.id === id)!;
        const d = drawnOnMove(w, o, t);
        const at = new THREE.Vector3(...(d?.p ?? o.p));
        const prev = last.get(id);
        if (prev && t > since + (3 - early) * k) stackMost = Math.max(stackMost, at.distanceTo(prev));
        last.set(id, at);
        if (o.where !== "away" && (d ? !d.hidden : o.where !== "man")) boxes.push({ id, center: at, turn: new THREE.Quaternion(...(d?.q ?? o.q)) });
        // In his hand: from the touch (step 3) to its let go, the skin of a finger tip of his no further than this.
        if (t >= since + (i < low ? 6 : 3) * k - early * k && t <= since + (i < n ? pay * k : (8 - early) * k + (low ? k - 1 : 0))) {
          const far = near(at);
          if (far > heldPad) { heldPad = far; heldAt = `${id} tick ${t}`; }
        }
        expect([o.owner, o.data.spot], id + " tick " + t).toEqual(i < n ? [null, "pot"] : ["Donnie", "pile"]);
        if (t <= since + (8 - early) * k + (low ? k - 1 : 0)) {
          const on = stepsOnMove(list, o)!;
          expect([on.alone ?? false, on.steps.touch, on.steps.letGo], id + " tick " + t).toEqual([false, since + (i < low ? 6 : 3) * k - early * k, since + (i < n ? pay * k : (8 - early) * k + (low ? k - 1 : 0))]);
          // (his lying stack lies where it lay until his hand's touch)
          if (i < low && t < since + (6 - early) * k) expect(at.distanceTo(new THREE.Vector3(Number(o.data.mvFx), Number(o.data.mvFy), Number(o.data.mvFz))), id + " tick " + t).toBeLessThan(1e-6);
        }
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++)
        if (overlap(boxes[a]!, boxes[b]!)) inOne.push(`${boxes[a]!.id} and ${boxes[b]!.id} tick ${t}`);
    }
    console.log(`MEN DONNIE ${label} seed ${seed}: at the roll's touch the nearest finger tip skin to the roll's middle ${(rollPad * 1000).toFixed(1)} mm; a held stack's middle to the nearest finger tip skin, most ${(heldPad * 1000).toFixed(1)} mm (${heldAt}); stacks in one another: ${inOne.length}${inOne.length ? ", first " + inOne[0] : ""}`);
    console.log(`MEN DONNIE ${label} seed ${seed}: wrist's longest step of his body ${(wristMost * 1000).toFixed(1)} mm (tick ${wristAt}, his step ${(wristAt - since) / k}), between steps ${(between * 1000).toFixed(3)} mm; a stack's longest step in a tick ${(stackMost * 1000).toFixed(1)} mm`);
    for (const [i, id] of ids.entries()) {
      const o = w.things.list.find((x) => x.id === id)!;
      expect([o.where, o.data.path === true, o.owner], id + " at rest").toEqual(["table", false, i < n ? null : "Donnie"]);
    }
    expect(rollPad, "a finger tip at the roll on its touch").toBeLessThanOrEqual(0.060);
    expect(heldPad, "a finger tip at every stack he holds").toBeLessThanOrEqual(0.060);
    expect(inOne, "no two stacks drawn in one another").toEqual([]);
    expect(between, "his hand stands between the steps of his body").toBeLessThan(1e-6);
    expect(wristMost, "the wrist's step of his body").toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
    expect(stackMost, "a stack's step in a tick").toBeLessThanOrEqual(0.060 + 1e-9);
  } finally { seated.leave(); }
}, 600000);
