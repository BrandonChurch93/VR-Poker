// B8993/B9004: the reserve piles are neither of the two home spots. Read
// the skin over the actual top face, not just the giver's imaginary pad.
import * as THREE from "three";
import { it, expect } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

// Actual action start, first touch, release and stack count before the
// change. The clocks and release are not ours to move.
const donnie = [
  [62316, 62336, 62360, 2], [64072, 64096, 64124, 1], [65700, 65720, 65744, 1],
  [67460, 67484, 67512, 2], [68224, 68244, 68268, 2], [69244, 69264, 69288, 1],
  [71044, 71064, 71088, 2], [72676, 72704, 72732, 2], [73300, 73328, 73352, 2],
  [74908, 74932, 74960, 1], [76936, 76964, 76992, 2], [77712, 77740, 77764, 1],
  [79140, 79168, 79192, 2], [81804, 81832, 81856, 1], [83036, 83064, 83092, 1],
  [83768, 83796, 83820, 1],
] as const;
const vince = [
  [78636, 78652, 78676, 1], [91812, 91828, 91852, 1], [100772, 100804, 100852, 1],
  [103240, 103272, 103320, 1], [105356, 105388, 105416, 2], [106612, 106644, 106672, 1],
  [109944, 109976, 110008, 1], [111436, 111468, 111516, 2],
] as const;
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

const checkPayments = async (who: "Donnie" | "Vince", seed: number, rows: readonly (readonly [number, number, number, number])[]) => {
  const seated = await seatMen("rough");
  try {
    await readTheList();
    const night = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = night.engine.world as World;
    const man = seated.men[who], wrist = man.root.getObjectByName("hand_R")!;
    const skin = skinOf(man.root);
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    const inHand: string[] = [], afterRelease: string[] = [];
    for (const [since, touch, release, count] of rows) {
      const history: THREE.Vector3[] = [];
      const previous = new Map<string, THREE.Vector3>();
      const landed = new Set<string>();
      const lastIn = new Map<string, number>();
      let end = release;
      while (w.tick < end + k && !w.game.over) {
        night.engine.step(1);
        const t = w.tick;
        if (t < since - k) continue;
        if (t === since) end = w.men[who].actionUntil;
        const at = who + " at " + t;
        man.drawAt(w, t);
        man.root.updateMatrixWorld(true);
        const hand = wrist.getWorldPosition(new THREE.Vector3());
        if (history.length >= k) {
          expect(hand.distanceTo(history.at(-1)!), at).toBeLessThanOrEqual(REACH.stepMostM);
          expect(hand.distanceTo(history.at(-k)!), at).toBeLessThanOrEqual(REACH.stepMostM);
          if ((t - since) % k && t < end) expect(hand.distanceTo(history.at(-1)!), at).toBeLessThan(1e-6);
        }
        history.push(hand);
        if (t <= since || landed.size === count) continue;
        const group = w.things.list.filter(o => o.kind === "stack" && o.data.mvSeat === who && o.data.mvSince === since);
        expect(group.length, at).toBe(count);
        const held = t >= touch && t <= release;
        const pads = held ? skin() : [];
        const surfaces: Box[] = [];
        for (const o of group) {
          const on = stepsOnMove(w.things.list, o)!;
          const d = drawnOnMove(w, o, t);
          const p = new THREE.Vector3(...(d?.p ?? o.p));
          surfaces.push({ id: o.id, center: p, turn: new THREE.Quaternion(...(d?.q ?? o.q)) });
          const prev = previous.get(o.id);
          const delta = prev ? prev.distanceTo(p) : 0;
          expect(delta, at).toBeLessThanOrEqual(REACH.stepMostM);
          if (t <= release) {
            expect(on.alone, at).toBeFalsy();
            expect([on.steps.touch, on.steps.letGo], at).toEqual([touch, release]);
            if (!held) expect(p.distanceTo(new THREE.Vector3(...on.move.from)), at).toBeLessThan(1e-8);
          }
          if (held) {
            expect(d?.part, at).toBe("rides");
            expect(d?.hidden, at).toBe(false);
            expect(p.distanceTo(new THREE.Vector3(...on.steps.holdAt(t))), at).toBeLessThanOrEqual(0.03);
            expect(Math.min(...pads.map(v => v.distanceTo(p))), at).toBeLessThanOrEqual(0.03);
            if (t === release) {
              expect(p.clone().sub(prev!).dot(new THREE.Vector3(...on.move.to).sub(p)), at).toBeGreaterThan(0);
              lastIn.set(o.id, delta);
            }
          } else if (t > release) {
            if (t === release + 1) expect(delta, at).toBeLessThanOrEqual(lastIn.get(o.id)!);
            if (!d || d.part === "landed") {
              expect(p.distanceTo(new THREE.Vector3(...on.move.to)), at).toBeLessThan(1e-6);
              landed.add(o.id);
            }
          }
          previous.set(o.id, p);
        }
        if (t >= touch) {
          for (let i = 0; i < surfaces.length; i++) for (let j = 0; j < i; j++) {
            const a = surfaces[i]!, b = surfaces[j]!;
            if (overlap(a, b)) (held ? inHand : afterRelease).push(a.id + " / " + b.id + " at " + t);
          }
        }
        if (held) {
          surfaces.sort((a, b) => b.center.y - a.center.y);
          if (who === "Vince" && t === release) expect(surfaces.at(-1)!.center.y - height / 2, at).toBeCloseTo(TABLE.feltY, 6);
          for (let i = 1; i < surfaces.length; i++) {
            expect(surfaces[i - 1]!.center.y - surfaces[i]!.center.y, at).toBeCloseTo(height, 7);
          }
          const top = surfaces[0]!, inverse = top.turn.invert();
          const local = pads.map(v => v.sub(top.center).applyQuaternion(inverse));
          const above = local.filter(v => Math.abs(v.x) <= width / 2 && Math.abs(v.z) <= depth / 2);
          expect(above.length, at).toBeGreaterThan(0);
          const gap = Math.min(...above.map(v => v.y)) - height / 2;
          expect(gap, at).toBeCloseTo(REACH.clearM, 5);
        }
      }
      expect(landed.size, "every stack of " + since).toBe(count);
    }
    // B9016: the slide after transfer belongs to the table. Report it
    // separately; never roll those ticks into the hand's contact count.
    console.log(who, seed, "overlapping stack pair-ticks in hand", inHand.length,
      "after release", afterRelease.length, afterRelease.join("; "));
    expect(inHand).toEqual([]);
  } finally { seated.leave(); }
};

it("Donnie: both reserve piles, wrist and physical grip through release", () => checkPayments("Donnie", 3, donnie), 300_000);
it("Vince: both reserve piles, wrist and physical grip through release", () => checkPayments("Vince", 93, vince), 300_000);
