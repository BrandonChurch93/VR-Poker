// Vince's ante of one stack that breaks his own roll, none of his lying (night.first seed 1, the roll out of his
// money on tick 24193; tests/table.awardride's roll.Vince.0 of seed 1987 is the same shape). The played night is
// read as tests/men.donniecall reads Donnie's call: his hand's steps for the roll, its change and the paid stack,
// the money's counts, the wrist's and the stacks' steps. The clip is vince.action.push-a-bet.2 (variant 1), drawn
// 2 steps late (rule (a)): the roll his hand's on step 7, the five on step 8, the change let go on step 13, the
// paid stack on step 17. MEASURED before: no mark, the roll gone with no hand's steps, four stacks with no stamp.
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

// His call of one stack the same way (night.first seed 5, the roll out of his money on tick 48176, his call's first
// tick), on vince.action.call.2 (variant 1), the same steps.
for (const [name, label, seed, first, since, action, pay] of [["ante", "ANTE", 1, 24193, 24196, "ante", 17], ["call", "CALL", 5, 48176, 48176, "call", 17]] as const)
it(`Vince's ${name} on his own roll's break is his hand's: seed ${seed}`, async () => {
  const seated = await seatMen("rough");
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = engine.world as World;
    const man = seated.men.Vince;
    const wrist = man.root.getObjectByName("hand_R")!, skin = skinOf(man.root);
    let rollPad = Infinity, heldPad = 0, heldAt = "";
    const inOne: string[] = [];
    const k = 4;
    const ids = [15, 16, 17, 18, 19].map((i) => "stack.Vince." + i);
    let start = 0, pot = 0, wristAt = 0, was: THREE.Vector3 | null = null, wristMost = 0, stackMost = 0, between = 0;
    const last = new Map<string, THREE.Vector3>();
    while (w.tick < since + 30 * k && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      if (t < first - 1) continue;
      const view = w.game.view!, list = w.things.list;
      const roll = list.find((o) => o.id === "roll.Vince.0")!;
      if (t === first - 1) {
        start = view.seats.Vince.stacks;
        pot = view.potStacks;
        expect([roll.where, roll.owner, roll.data.spot === "gone"]).toEqual(["table", "Vince", false]);
        continue;
      }
      // The game's counts: one stack of his to the pot from the break's tick, through his let go and its slide (the
      // others' antes come to the pot in those ticks: the pot is not less than his one more).
      if (t <= since + (pay + 8) * k) {
        expect(view.seats.Vince.stacks, "his money, tick " + t).toBe(start - 1);
        expect(view.potStacks, "the pot, tick " + t).toBeGreaterThanOrEqual(pot + 1);
      }
      if (t === first) expect([roll.data.mvOwn, roll.data.mvSeat, roll.data.mvKind]).toEqual([first, "Vince", "roll_in"]);
      if (t < since + 1) continue;
      const s = w.men.Vince;
      if (t === since + 1) expect([s.action, s.variant, s.actionSince]).toEqual([action, 1, since]);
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
      // The roll: his hand's from step 7 to the tick before step 8, where it lay until then, away after.
      if (t <= since + (pay - 9) * k - 1) {
        const on = stepsOnMove(list, roll)!;
        expect([on.alone ?? false, on.steps.touch, on.steps.letGo], "roll, tick " + t).toEqual([false, since + (pay - 10) * k, since + (pay - 9) * k - 1]);
      }
      expect(roll.where === "away", "roll away, tick " + t).toBe(t >= since + (pay - 9) * k);
      const pads = t >= since + (pay - 10) * k && t <= since + pay * k ? skin() : [];
      const near = (p: THREE.Vector3): number => Math.min(...pads.map((v) => v.distanceTo(p)));
      if (t === since + (pay - 10) * k) rollPad = near(new THREE.Vector3(...(drawnOnMove(w, roll, t)?.p ?? roll.p)));
      const boxes: Box[] = [];
      // The five stacks: each his hand's; the change let go on step 13, the paid stack on step 17.
      for (const [i, id] of ids.entries()) {
        const o = list.find((x) => x.id === id)!;
        const d = drawnOnMove(w, o, t);
        const at = new THREE.Vector3(...(d?.p ?? o.p));
        const prev = last.get(id);
        if (prev && t > since + (pay - 9) * k) stackMost = Math.max(stackMost, at.distanceTo(prev));
        last.set(id, at);
        if (o.where !== "away" && (d ? !d.hidden : o.where !== "man")) boxes.push({ id, center: at, turn: new THREE.Quaternion(...(d?.q ?? o.q)) });
        // In his hand: from the touch (step 8) to its let go, the skin of a finger tip of his no further than this.
        if (t >= since + (pay - 9) * k && t <= since + (i === 0 ? pay : pay - 4) * k) {
          const far = near(at);
          if (far > heldPad) { heldPad = far; heldAt = `${id} tick ${t}`; }
        }
        expect([o.owner, o.data.spot], id + " tick " + t).toEqual(i === 0 ? [null, "pot"] : ["Vince", "pile"]);
        if (t <= since + (pay - 4) * k) {
          const on = stepsOnMove(list, o)!;
          expect([on.alone ?? false, on.steps.touch, on.steps.letGo], id + " tick " + t).toEqual([false, since + (pay - 9) * k, since + (i === 0 ? pay : pay - 4) * k]);
        }
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++)
        if (overlap(boxes[a]!, boxes[b]!)) inOne.push(`${boxes[a]!.id} and ${boxes[b]!.id} tick ${t}`);
    }
    console.log(`MEN VINCE ${label} seed ${seed}: at the roll's touch the nearest finger tip skin to the roll's middle ${(rollPad * 1000).toFixed(1)} mm; a held stack's middle to the nearest finger tip skin, most ${(heldPad * 1000).toFixed(1)} mm (${heldAt}); stacks in one another: ${inOne.length}${inOne.length ? ", first " + inOne[0] : ""}`);
    console.log(`MEN VINCE ${label} seed ${seed}: wrist's longest step of his body ${(wristMost * 1000).toFixed(1)} mm (tick ${wristAt}, his step ${(wristAt - since) / k}), between steps ${(between * 1000).toFixed(3)} mm; a stack's longest step in a tick ${(stackMost * 1000).toFixed(1)} mm`);
    for (const [i, id] of ids.entries()) {
      const o = w.things.list.find((x) => x.id === id)!;
      expect([o.where, o.data.path === true, o.owner], id + " at rest").toEqual(["table", false, i === 0 ? null : "Vince"]);
    }
    expect(rollPad, "a finger tip at the roll on its touch").toBeLessThanOrEqual(0.030);
    expect(heldPad, "a finger tip at every stack he holds").toBeLessThanOrEqual(0.030);
    expect(inOne, "no two stacks drawn in one another").toEqual([]);
    expect(between, "his hand stands between the steps of his body").toBeLessThan(1e-6);
    expect(wristMost, "the wrist's step of his body").toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
    expect(stackMost, "a stack's step in a tick").toBeLessThanOrEqual(0.060 + 1e-9);
  } finally { seated.leave(); }
}, 600000);
