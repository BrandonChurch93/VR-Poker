// Vince's raise of six with ONE stack of his lying and FIVE not out yet (night.first seed 9, hand 20, his raise's
// first tick 121028: all in, one stack on his rail pile 2 and his roll; the table breaks the roll into five stacks
// made in his hand, `mvFromHand`, no own break registered for that shape). The lead's B9764, B9772 and B9779, Dec
// 16, 2026: "need actual contact before it moves, not a tolerance tweak"; "1 lying (.14) plus five from the roll
// ... raise of 6"; "hand reaching actual .14 on mixed real and in-hand six ... never duplicate the money".
// MEASURED before (rough): his hand was drawn at the five's place in the air; the lying stack rode from the touch
// 335.8 mm from the nearest finger tip skin and slid to the hand alone on 20 ticks; the five were drawn in one place.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { pathAt } from "../src/scenes/table/cards";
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

const SEED = 9, FIRST = 121028, K = 4;
/** The night played to his raise and read once for a tier; both rows below read the one reading. */
const read = async (tier: "rough" | "film") => {
  const seated = await seatMen(tier);
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed: SEED, autoplay: true });
    const w = engine.world as World;
    const man = seated.men.Vince;
    const wrist = man.root.getObjectByName("hand_R")!, skin = skinOf(man.root);
    let start = -1, pot = -1, touch = -1, letGo = -1, end = FIRST + 400;
    let lyingId = "", lay: THREE.Vector3 | null = null;
    let touchPad = Infinity, heldPad = 0, heldAt = "", stackMost = 0, stackAt = "", wristMost = 0, wristAt = 0, between = 0;
    let was: THREE.Vector3 | null = null, lyingPad = Infinity, aloneMost = 0, aloneAt = "";
    const movedFar: string[] = [], inOne: string[] = [];
    // AROUND THE FIRST FIVE (the lead's B9826, Dec 16, 2026: "regression measurements around the first five, no
    // false pass by skipping first touch"): the roll's last tick shown and its place then, each of the five's first
    // tick shown, its place then and the nearest finger tip skin to it on that tick.
    let rollLast = -1, rollAt: THREE.Vector3 | null = null, fivePad = 0;
    const shown = new Map<string, { tick: number; at: THREE.Vector3 }>();
    const last = new Map<string, THREE.Vector3>();
    while (w.tick < end && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      if (t < FIRST - 2) continue;
      const view = w.game.view!, list = w.things.list;
      if (t === FIRST - 2) {
        start = view.seats.Vince.stacks;
        pot = view.potStacks;
        continue;
      }
      if (t < FIRST) continue;
      // The game's counts, untouched: six stacks of his to the pot, none of his left, the roll no money of his.
      expect(view.seats.Vince.stacks, "his money, tick " + t).toBe(start - 6);
      expect(view.potStacks, "the pot, tick " + t).toBeGreaterThanOrEqual(pot + 6);
      const six = list.filter((o) => o && o.kind === "stack" && o.data.mvSeat === "Vince" && o.data.mvFirst === FIRST && o.data.mvKind === "raise");
      expect(six.map((o) => o.id).sort(), "the six of his raise, tick " + t).toEqual([14, 15, 16, 17, 18, 19].map((i) => "stack.Vince." + i));
      if (t === FIRST) {
        const s = w.men.Vince;
        expect([s.action, s.variant, s.actionSince, s.busyUntil]).toEqual(["raise", 2, FIRST, FIRST + 56]);
        expect(six.map((o) => [o.data.mvNth, o.data.mvFromHand === true, typeof o.data.mvOwn]), "one lying, five not out yet, no own break").toEqual(
          [0, 1, 2, 3, 4, 5].map((n) => [n, n > 0, "undefined"]));
        const lying = six.find((o) => o.data.mvFromHand !== true)!;
        lyingId = lying.id;
        lay = new THREE.Vector3(Number(lying.data.mvFx), Number(lying.data.mvFy), Number(lying.data.mvFz));
        const roll = list.find((o) => o.id === "roll.Vince.0")!;
        expect([roll.owner, roll.data.spot], "his roll is the five's source and no money of his").toEqual(["Vince", "gone"]);
        expect(list.filter((o) => o && o.owner === "Vince" && o.kind === "stack").length, "no stack of his left").toBe(0);
        continue;
      }
      const roll = list.find((o) => o.id === "roll.Vince.0");
      // (the roll has no stamp of a hand: it is drawn on its own way, src/scenes/table/cards.ts, `pathAt`)
      if (roll && roll.where !== "away") {
        rollLast = t;
        rollAt = new THREE.Vector3(...(roll.data.path === true ? pathAt(list, roll, t).p : roll.p));
      }
      // His hand's steps for all six: one touch, one let go, as they were before (the push's own clock).
      const steps = six.map((o) => stepsOnMove(list, o)!);
      if (touch < 0) {
        touch = steps[0]!.steps.touch;
        letGo = steps[0]!.steps.letGo;
        expect([touch, letGo], "his touch and his let go").toEqual([FIRST + 36, FIRST + 64]);
        end = letGo + 40;
      }
      if (t <= letGo) expect(steps.map((on) => [on.alone ?? false, on.steps.touch, on.steps.letGo]), "each his hand's, tick " + t).toEqual(six.map(() => [false, touch, letGo]));
      man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3());
      if (was && t <= letGo + K) {
        const step = hand.distanceTo(was);
        if ((t - FIRST) % K) between = Math.max(between, step);
        else if (step > wristMost) { wristMost = step; wristAt = t; }
      }
      was = hand;
      const pads = t >= touch - 1 && t <= letGo ? skin() : [];
      const near = (p: THREE.Vector3): number => Math.min(...pads.map((v) => v.distanceTo(p)));
      const boxes: Box[] = [];
      for (const o of six) {
        const d = drawnOnMove(w, o, t);
        const at = new THREE.Vector3(...(d?.p ?? o.p));
        const prev = last.get(o.id);
        last.set(o.id, at);
        if (o.id === lyingId) {
          // Where it lay until his touch, drawn; no way of its own before a finger tip is at it.
          if (t < touch) expect([d?.part, at.distanceTo(lay!) < 1e-6], "the lying stack stands where it lay, tick " + t).toEqual(["stands", true]);
          if (t === touch) touchPad = near(at);
          // (`lyingPad`: the nearest finger tip skin to it on the tick before, as his hand was drawn on that tick)
          if (t >= touch && t <= letGo && prev && at.distanceTo(prev) > 1e-6 && lyingPad > 0.030)
            movedFar.push(`tick ${t}: it moved ${(at.distanceTo(prev) * 1000).toFixed(1)} mm from where the nearest finger tip was ${(lyingPad * 1000).toFixed(1)} mm from it`);
          lyingPad = pads.length ? near(at) : Infinity;
        } else if (t < touch) expect(d?.hidden === true || o.where === "man", o.id + " not out before his touch, tick " + t).toBe(true);
        else if (!shown.has(o.id) && d && !d.hidden) {
          shown.set(o.id, { tick: t, at: at.clone() });
          fivePad = Math.max(fivePad, pads.length ? near(at) : Infinity);
        }
        if (t >= touch && t <= letGo) {
          expect(d?.part, o.id + " in his hand, tick " + t).toBe("rides");
          const far = near(at);
          if (far > heldPad) { heldPad = far; heldAt = `${o.id} tick ${t} (+${t - FIRST})`; }
          // (the lying stack's step on the touch's own tick is read too; a stack not out before it has no step
          // on that tick, its first showing is read apart, below)
          if (prev && (t > touch || o.id === lyingId) && at.distanceTo(prev) > stackMost) { stackMost = at.distanceTo(prev); stackAt = `${o.id} tick ${t}`; }
          boxes.push({ id: o.id, center: at, turn: new THREE.Quaternion(...(d?.q ?? o.q)) });
        } else if (t > letGo && prev && at.distanceTo(prev) > aloneMost) { aloneMost = at.distanceTo(prev); aloneAt = `${o.id} tick ${t} (+${t - FIRST})`; }
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++)
        if (overlap(boxes[a]!, boxes[b]!)) inOne.push(`${boxes[a]!.id} and ${boxes[b]!.id} tick ${t}`);
    }
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: touch +${touch - FIRST}, let go +${letGo - FIRST}; at the touch the nearest finger tip skin to the lying stack's middle ${(touchPad * 1000).toFixed(1)} mm; a held stack's middle to the nearest finger tip skin, most ${(heldPad * 1000).toFixed(1)} mm (${heldAt}); the lying stack moved from where no finger tip was: ${movedFar.length} ticks; pairs of stacks in one another in his hand: ${inOne.length}${inOne.length ? " (first " + inOne[0] + ")" : ""}`);
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: wrist's longest step of his body ${(wristMost * 1000).toFixed(1)} mm (tick ${wristAt}, +${wristAt - FIRST}), between steps ${(between * 1000).toFixed(3)} mm; a stack's longest step in a tick in his hand ${(stackMost * 1000).toFixed(1)} mm (${stackAt}), after his let go ${(aloneMost * 1000).toFixed(1)} mm (${aloneAt})`);
    // The first five, read on their first tick shown: when, how far from where the roll was last seen, the nearest
    // finger tip skin to each on that tick, and how far each is from its place in one column on the lying stack.
    const five = [15, 16, 17, 18, 19].map((i) => shown.get("stack.Vince." + i));
    const fromRoll = five.map((f) => (f && rollAt ? f.at.distanceTo(rollAt) : Infinity));
    const fromLying = five.map((f, i) => (f ? Math.hypot(f.at.x - lay!.x, f.at.y - lay!.y - height * (i + 1), f.at.z - lay!.z) : Infinity));
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: the first five: the roll last shown +${rollLast - FIRST} at ${rollAt ? rollAt.toArray().map((v) => (v * 1000).toFixed(1)).join(", ") : "-"} mm; the five first shown +${(five[0]?.tick ?? NaN) - FIRST}, ${(five[0]?.tick ?? NaN) - rollLast} ticks after it, ${fromRoll.map((v) => (v * 1000).toFixed(1)).join(", ")} mm from there; on that tick the nearest finger tip skin to each, most ${(fivePad * 1000).toFixed(1)} mm; each over the lying stack by its own height, off by most ${(Math.max(...fromLying) * 1000).toFixed(3)} mm`);
    // At rest: the six in the pot, none made twice, none of his.
    const six = w.things.list.filter((o) => o && o.kind === "stack" && o.data.mvFirst === FIRST && o.data.mvSeat === "Vince");
    expect(six.length, "six stacks, no more").toBe(6);
    for (const o of six) expect([o.where, o.data.path === true, o.owner, o.data.spot], o.id + " at rest").toEqual(["table", false, null, "pot"]);
    return { touch, touchPad, movedFar, heldPad, inOne, between, wristMost, stackMost, aloneMost, rollLast, shownAt: five.map((f) => f?.tick), fromRoll, fromLying, fivePad };
  } finally { seated.leave(); }
};
const readings = new Map<string, ReturnType<typeof read>>();
const readingOf = (tier: "rough" | "film") => {
  if (!readings.has(tier)) readings.set(tier, read(tier));
  return readings.get(tier)!;
};

for (const tier of ["rough", "film"] as const) {
  // HAND TO MONEY: a finger tip of his at each stack before it moves and while he holds it; the game's counts.
  it(`Vince's raise of six, one lying and five not out yet: his hand is at the lying stack before it moves (seed ${SEED}, ${tier})`, async () => {
    const r = await readingOf(tier);
    expect(r.touchPad, "a finger tip at the lying stack on his touch").toBeLessThanOrEqual(0.030);
    expect(r.movedFar, "the lying stack does not move from where no finger tip is").toEqual([]);
    expect(r.heldPad, "a finger tip at every stack he holds").toBeLessThanOrEqual(0.030);
    expect(r.shownAt, "each of the five first shown on his touch's tick, none sooner, none later").toEqual(r.shownAt.map(() => r.touch));
    expect(r.fivePad, "a finger tip at each of the five on the tick it is first shown").toBeLessThanOrEqual(0.030);
    expect(Math.max(...r.fromLying), "the five first shown as one column on the lying stack").toBeLessThanOrEqual(0.001);
    expect(r.inOne, "no two stacks drawn in one another in his hand").toEqual([]);
    expect(r.between, "his hand stands between the steps of his body").toBeLessThan(1e-6);
    expect(r.wristMost, "the wrist's step of his body").toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
    expect(r.stackMost, "a stack's step in a tick in his hand").toBeLessThanOrEqual(0.060 + 1e-9);
    expect(r.aloneMost, "a stack's step in a tick after his let go").toBeLessThanOrEqual(0.060 + 1e-9);
  }, 900000);
  // FLIGHT CONTINUITY, the roll to its five (the lead's B9855, Dec 16, 2026: "Keep the 337 mm teleport as a failure,
  // not a new allowance"): the five are the roll's worth, so they first show where the roll was last shown, on the
  // next tick, no further than a thing's step in a tick. MEASURED with 1ff0df0c55: the roll last shown +30 at its
  // lone way's end, the five first shown 6 ticks later 336.7 to 337.3 mm from there (before it: 173.7 mm). RED
  // until the roll is his hand's on this shape; no bar is moved for it.
  it(`Vince's raise of six, one lying and five not out yet: the five come out where his roll was last shown (seed ${SEED}, ${tier})`, async () => {
    const r = await readingOf(tier);
    expect(r.shownAt[0]! - r.rollLast, "ticks from the roll's last showing to the five's first").toBe(1);
    expect(Math.max(...r.fromRoll), "the five's first showing from where the roll was last shown").toBeLessThanOrEqual(0.060 + 1e-9);
  }, 900000);
}
