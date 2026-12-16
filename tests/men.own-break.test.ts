// B9047: a natural mixed raise. Follow physical identities, including their
// coordinates before they emerge. Never substitute a constructed game move.
import * as THREE from "three";
import { it, expect } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { kindOf } from "../src/scenes/table/kinds";
import { ownBreakIsByHand, type OwnBreakShape } from "../src/scenes/table/handsteps";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

const skinOf = (root: THREE.Object3D) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse(o => {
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
  const skeletons = new Set(pads.map(p => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    return pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
  };
};

type Box = { id: string; center: THREE.Vector3; turn: THREE.Quaternion };
const [width, height, depth] = kindOf("stack").size;

// Flat stack boxes: shared vertical axis and both horizontal axes of
// each box. Faces touching exactly are not a volume intersection.
const overlap = (a: Box, b: Box) => {
  const delta = a.center.clone().sub(b.center);
  if (Math.abs(delta.y) >= height - 1e-9) return false;
  const axes = [a, b].map(o => [
    new THREE.Vector3(1, 0, 0).applyQuaternion(o.turn),
    new THREE.Vector3(0, 0, 1).applyQuaternion(o.turn),
  ] as const);
  return axes.flat().every(v => {
    const span = axes.reduce((sum, [x, z]) => sum + (width * Math.abs(v.dot(x)) + depth * Math.abs(v.dot(z))) / 2, 0);
    return Math.abs(delta.dot(v)) < span - 1e-9;
  });
};

it("only registered shapes with the lying stacks and roll in place opt in; leave unregisters them", async () => {
  const seated = await seatMen("rough");
  const places = moneySpots("Vince");
  const [x, z] = places.stacks[1]!.at, [u, v] = places.roll.at;
  const shape: OwnBreakShape = {
    stacks: 4, lying: 1, loose: 1, worth: 5,
    lyingAt: [[x, TABLE.feltY + height / 2, z]], rollAt: [u, TABLE.feltY + kindOf("roll").size[1] / 2, v],
  };
  const takes = (changes: Partial<OwnBreakShape>) => ownBreakIsByHand("Vince", "raise", { ...shape, ...changes });
  try {
    expect(takes({})).toBe(true);
    expect(ownBreakIsByHand("Donnie", "raise", shape)).toBe(false);
    expect(ownBreakIsByHand("You", "raise", shape)).toBe(false);
    expect(ownBreakIsByHand("Vince", "call", shape)).toBe(false);
    const invalid: Partial<OwnBreakShape>[] = [{ stacks: 5 }, { lying: 2 }, { loose: 2 }, { worth: 4 }, { lyingAt: [] }];
    for (const bad of invalid) expect(takes(bad)).toBe(false);
    expect(takes({ lyingAt: [[x + 0.01, TABLE.feltY + height / 2, z]] })).toBe(false);
    expect(takes({ lyingAt: [[x, TABLE.feltY + height * 1.5, z]] })).toBe(false);
    expect(takes({ rollAt: [u, shape.rollAt[1], v + 0.08] })).toBe(false);
  } finally { seated.leave(); }
  expect(takes({})).toBe(false);
});

const pressure = (pads: THREE.Vector3[], b: Box, roll: boolean) => {
  const [w, h, d] = kindOf(roll ? "roll" : "stack").size;
  const inverse = b.turn.clone().invert();
  const above = pads.map(v => v.clone().sub(b.center).applyQuaternion(inverse))
    .filter(v => Math.abs(v.x) <= w / 2 && Math.abs(v.z) <= d / 2);
  return Math.min(...above.map(v => roll ? Math.hypot(v.y, v.z) : v.y)) - h / 2;
};

const shapes = [
  { man: "Vince", seed: 2, first: 32284, since: 32284, exchange: 32308, payment: 32320, release: 32348, back: 32324, pot: 12, lying: [1] },
  { man: "Vince", seed: 4, first: 21653, since: 21656, exchange: 21680, payment: 21692, release: 21720, back: 21700, pot: 9, lying: [3, 0, 1] },
  { man: "Donnie", seed: 1, first: 28074, since: 28076, exchange: 28088, payment: 28100, release: 28128, back: 28108, pot: 16, lying: [1] },
] as const;
for (const tier of ["rough", "film"] as const) for (const shape of shapes)
it(shape.man + " breaks his own roll, seed " + shape.seed + ", " + tier, async () => {
  const { man: who, seed, first, since, exchange, payment, release, back, pot, lying } = shape;
  const paid = who === "Vince" ? 4 : 2, move = who === "Vince" ? "raise" : "bet";
  const clip = who === "Vince" ? "vince.action.raise.3" : "donnie.action.push-a-bet.3";
  const ids = [...lying, 15, 16, 17, 18, 19].map(i => "stack." + who + "." + i);
  const rollId = "roll." + who + ".0";
  const seated = await seatMen(tier);
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = engine.world as World;
    const man = seated.men[who], skin = skinOf(man.root);
    const wrist = man.root.getObjectByName("hand_R")!, arm = man.root.getObjectByName("upper_arm_R")!;
    const history: THREE.Vector3[] = [], last = new Map<string, THREE.Vector3>(), landed = new Set<string>();
    const stride = new Map<string, number>(), ends = new Map<string, THREE.Vector3>();
    let start = 0, player = 0, armWas: THREE.Vector3 | undefined;
    const postPairs: string[] = [];
    let maxWrist = 0, maxFour = 0, maxJoint = 0, maxStack = 0, maxPad = 0, post = 0, maxHidden = 0;
    while (w.tick < since + 116 && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      if (t < first - 4) continue;
      const at = tier + " " + t, view = w.game.view!;
      const shown = man.drawAt(w, t) as { now: { name: string; step: number; as: string }; drawn: { step: number } };
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3()), joint = arm.getWorldPosition(new THREE.Vector3());
      if (armWas) maxJoint = Math.max(maxJoint, joint.distanceTo(armWas));
      armWas = joint;
      if (history.length >= 4) {
        const step = hand.distanceTo(history.at(-1)!);
        maxWrist = Math.max(maxWrist, step);
        maxFour = Math.max(maxFour, hand.distanceTo(history.at(-4)!));
        if (t % 4 && t <= release + 47) expect(step, at).toBeLessThan(1e-6);
      }
      history.push(hand);
      const list = w.things.list;
      const roll = list.find(o => o.id === rollId)!;
      if (t === first - 1) {
        start = view.seats[who].stacks;
        player = view.seats.You.stacks;
        expect(view.potStacks).toBe(pot);
        expect([roll.where, roll.owner]).toEqual(["table", who]);
        for (const id of ids.slice(0, lying.length)) {
          const cash = list.find(o => o.id === id)!;
          expect([cash.where, cash.owner]).toEqual(["table", who]);
          last.set(cash.id, new THREE.Vector3(...cash.p));
        }
        last.set(roll.id, new THREE.Vector3(...roll.p));
      }
      if (t < first || landed.size === ids.length) continue;
      expect([view.seats[who].stacks, view.seats.You.stacks, view.potStacks], at).toEqual([start - paid, player, pot + paid]);
      expect(view.lastMove, at).toMatchObject({ seat: who, move, stacks: paid });
      const pads = t >= exchange - 4 && t <= release ? skin() : [];
      const rd = drawnOnMove(w, roll, t);
      // draw.ts skips away things before querying their pose. Check the
      // actual removal, not just whether the optional pose is hidden.
      expect(roll.where === "away", at + " consumed roll").toBe(t >= exchange);
      const visible = roll.where !== "away" && !rd?.hidden;
      expect(visible, at + " roll").toBe(t < exchange);
      if (visible) {
        const center = new THREE.Vector3(...(rd?.p ?? roll.p));
        expect(center.distanceTo(last.get(roll.id)!), at).toBeLessThan(1e-8);
        if (t >= exchange - 4) {
          const handoff = stepsOnMove(list, roll)!;
          expect([handoff.steps.touch, handoff.steps.letGo], at).toEqual([exchange - 4, exchange - 1]);
          expect(handoff.alone, at).toBeFalsy();
          if (t === exchange - 4) {
            const { giver } = seated.reach[who];
            expect(giver({ ...handoff.move, seat: who === "Vince" ? "Donnie" : "Vince" })).toBeNull();
            expect(giver({ ...handoff.move, ownBreak: first - 1 })).toBeNull();
            expect(giver({ ...handoff.move, ownLying: 2 })).toBeNull();
            expect(giver({ ...handoff.move, variant: 1 })).toBeNull();
            expect(giver({ ...handoff.move, from: [0, TABLE.feltY, 0] })).toBeNull();
            expect(giver({ ...handoff.move, ownRoll: undefined })).toBeNull();
          }
          expect(rd?.part, at).toBe("rides");
          expect(shown.drawn.step, at).toBe((exchange - since) / 4 - 1);
          expect(pressure(pads, { id: roll.id, center, turn: new THREE.Quaternion(...(rd?.q ?? roll.q)) }, true), at).toBeCloseTo(REACH.clearM, 5);
          maxPad = Math.max(maxPad, Math.min(...pads.map(v => v.distanceTo(center))));
        }
      }
      const boxes: Box[] = [];
      for (const [i, id] of ids.entries()) {
        const o = list.find(o => o.id === id)!;
        const d = drawnOnMove(w, o, t);
        const center = new THREE.Vector3(...(d?.p ?? o.p)), turn = new THREE.Quaternion(...(d?.q ?? o.q));
        const visible = o.where !== "away" && (d ? !d.hidden : o.where !== "man");
        const when = at + " " + id;
        const lay = i < lying.length;
        expect(visible, when).toBe(lay || t >= exchange);
        expect([o.owner, o.data.spot], when).toEqual(i < paid ? [null, "pot"] : [who, "pile"]);
        if (i >= paid) expect(o.data.pile, when).toBe((i - paid) % 2);
        const take = lay ? payment : exchange, drop = i < paid ? release : back;
        const prev = last.get(id);
        if (prev) {
          const speed = center.distanceTo(prev);
          maxStack = Math.max(maxStack, speed);
          if (t <= exchange && !lay) maxHidden = Math.max(maxHidden, speed);
          expect(speed, when).toBeLessThanOrEqual(0.060);
          if (t === drop) stride.set(id, speed);
          if (t === drop + 1) expect(speed, when).toBeLessThanOrEqual(stride.get(id)!);
          if (t < take || lay && t === take) expect(speed, when).toBeLessThan(1e-8);
        }
        last.set(id, center);
        if (!visible) continue;
        const b = { id, center, turn };
        boxes.push(b);
        if (t >= exchange && t < exchange + 4 && !lay) {
          const from = last.get(rollId)!;
          expect(Math.hypot(center.x - from.x, center.z - from.z), when).toBeLessThan(1e-8);
          expect(center.y - height / 2, when).toBeCloseTo(TABLE.feltY + (i - lying.length + (lying.length === 3 ? 2 : 1)) * height, 7);
          if (i === 1 && seed === 2) {
            const lying = boxes[0]!;
            expect(center.y - lying.center.y, when).toBeCloseTo(height, 7);
            expect(overlap(lying, { ...b, center: center.clone().setY(lying.center.y) }), when).toBe(true);
          }
        }
        if (t >= take && t <= drop) {
          const on = stepsOnMove(list, o)!;
          if (t === exchange && i >= paid) {
            const { giver } = seated.reach[who];
            expect(giver({ ...on.move, nth: paid - lying.length - 1 })).toBeNull();
            expect(giver({ ...on.move, fromHand: undefined })).toBeNull();
          }
          expect(on.alone, when).toBeFalsy();
          expect(on.move.ownLying, when).toBe(lying.length);
          expect(on.move.nth, when).toBe(i < paid ? i : i - lying.length);
          expect([on.steps.touch, on.steps.letGo], when).toEqual([take, drop]);
          expect(d?.part, when).toBe("rides");
          expect(shown.now.name, when).toBe(clip);
          expect(shown.drawn.step, when).toBe(Math.floor((t - since) / 4));
          expect(center.distanceTo(new THREE.Vector3(...on.steps.holdAt(t))), when).toBeLessThanOrEqual(0.030);
          const pad = Math.min(...pads.map(v => v.distanceTo(center)));
          maxPad = Math.max(maxPad, pad);
          expect(pad, when).toBeLessThanOrEqual(0.030);
          if (i === ids.length - 1 || i === paid - 1 && t >= payment - 4) expect(pressure(pads, b, false), when).toBeCloseTo(REACH.clearM, 5);
          if (t === drop) {
            const end = new THREE.Vector3(...on.move.to);
            ends.set(id, end);
            expect(center.clone().sub(prev!).dot(end.clone().sub(center)), when).toBeGreaterThan(0);
            if (i === (lying.length === 3 ? 1 : 0)) expect(center.y - height / 2, when).toBeCloseTo(TABLE.feltY, 7);
          }
        } else if (t > drop && (!d || d.part === "landed")) {
          expect(center.distanceTo(ends.get(id)!), when).toBeLessThan(1e-6);
          landed.add(id);
        }
      }
      expect(boxes.length + Number(visible) * 5, at).toBe(ids.length);
      const compare = [...boxes];
      for (const o of list) {
        if (o.kind !== "stack" || ids.includes(o.id) || o.where === "away") continue;
        const d = drawnOnMove(w, o, t);
        if (d?.hidden || !d && o.where === "man") continue;
        compare.push({ id: o.id, center: new THREE.Vector3(...(d?.p ?? o.p)), turn: new THREE.Quaternion(...(d?.q ?? o.q)) });
      }
      for (const [i, a] of boxes.entries()) for (const b of compare.slice(i + 1)) {
        if (a.center.distanceTo(b.center) > 0.16 || !overlap(a, b)) continue;
        if (t <= release) throw Error(at + " overlap " + a.id + " " + b.id);
        postPairs.push(t + " " + a.id + "/" + b.id);
        post++;
      }
    }
    console.log(tier, { maxWrist, maxFour, maxJoint, maxStack, maxHidden, maxPad, post });
    console.log(tier, "post-release only", postPairs.join("; "));
    expect(landed.size).toBe(ids.length);
    expect(maxWrist).toBeLessThanOrEqual(0.060);
    expect(maxFour).toBeLessThanOrEqual(0.060);
    expect(maxJoint).toBeLessThanOrEqual(0.060);
    expect(maxPad).toBeLessThanOrEqual(0.030);
  } finally { seated.leave(); }
}, 300_000);
