// THE SHAPE'S OWN PROOF, beside tests/men.mixedsix.test.ts, which is kept as it was written for the shape before
// (the lead's B9969, Dec 17, 2026: "keep old failed tests unedited as counterexamples alongside any new
// shape-specific proof ... verify every tick of release and flight with IDs, not a pose-only distance, both tiers").
// Vince's raise of six with ONE stack of his lying and FIVE not out yet (night.first seed 9, hand 20, his raise's
// first tick 121028: all in, one stack on his rail pile 2 and his roll; the table breaks the roll into five stacks
// made in his hand, `mvFromHand`, no own break registered for that shape). The lead's B9764, B9772 and B9779, Dec
// 16, 2026: "need actual contact before it moves, not a tolerance tweak"; "1 lying (.14) plus five from the roll
// ... raise of 6"; "hand reaching actual .14 on mixed real and in-hand six ... never duplicate the money".
// MEASURED before (rough): his hand was drawn at the five's place in the air; the lying stack rode from the touch
// 335.8 mm from the nearest finger tip skin and slid to the hand alone on 20 ticks; the five were drawn in one place.
// THE SHAPE NOW (the lead's B9855 and B9875, Dec 17, 2026: "Keep the 337 mm teleport as a failure, not a new
// allowance. Prove roll and stack contacts across the actual divided shape; retain both hand-to-money and flight
// continuity tests"): the shape is his own break (src/scenes/men/reach.ts, `SIX`). His hand touches the lying stack
// where it lies, holds it one step of his body and lets it go there; it stands there the step after and goes to
// his roll; the roll is in his hand one step, the five come out in its place on the next tick and are let go as
// his raise of four out of his roll is. Each piece has its own touch and let go; no tick of the game is moved.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

/** The skin's points of his right hand, in the room, as drawn: the finger tips' (`tips`) and all of the hand's and the fingers' (`all`). */
const skinOf = (root: THREE.Object3D) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number; tip: boolean }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const indices = mesh.geometry.getAttribute("skinIndex");
    const weights = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < indices.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
      const bone = mesh.skeleton.bones[indices.getComponent(i, best)]!;
      if (/^(thumb|index|middle|ring|little|pinky)_[123]_R$|^hand_R$/.test(bone.name)) pads.push({ mesh, i, tip: /_3_R$/.test(bone.name) });
    }
  });
  const skeletons = new Set(pads.map((p) => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    const all = pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    return { all, tips: all.filter((_, n) => pads[n]!.tip) };
  };
};
const [width, height, depth] = kindOf("stack").size;
const [rollWidth, rollHigh] = kindOf("roll").size;
/** How many of the skin's points are inside a piece as drawn (a stack's box, a roll's cylinder along its own x), and how deep the deepest, metres. */
const inside = (points: readonly THREE.Vector3[], kind: string, center: THREE.Vector3, turn: THREE.Quaternion): { count: number; deep: number } => {
  const back = turn.clone().invert();
  let count = 0, deep = 0;
  for (const v of points) {
    const l = v.clone().sub(center).applyQuaternion(back);
    const pen = kind === "roll" ? Math.min(rollWidth / 2 - Math.abs(l.x), rollHigh / 2 - Math.hypot(l.y, l.z)) : Math.min(width / 2 - Math.abs(l.x), height / 2 - Math.abs(l.y), depth / 2 - Math.abs(l.z));
    if (pen <= 1e-9) continue;
    count++;
    deep = Math.max(deep, pen);
  }
  return { count, deep };
};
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
const mm = (v: number): string => (v * 1000).toFixed(1);
/** The night played to his raise and read once for a tier; both rows below read the one reading. */
const read = async (tier: "rough" | "film") => {
  const seated = await seatMen(tier);
  try {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed: SEED, autoplay: true });
    const w = engine.world as World;
    const man = seated.men.Vince;
    const wrist = man.root.getObjectByName("hand_R")!, skin = skinOf(man.root);
    let start = -1, pot = -1, end = FIRST + 400;
    let lyingId = "", lay: THREE.Vector3 | null = null, rollLay: THREE.Vector3 | null = null;
    // Each piece's own touch and let go (his hand's steps for it), read once, the same on every tick after.
    const own = new Map<string, { touch: number; letGo: number }>();
    let touchPad = Infinity, heldPad = 0, heldAt = "", stackMost = 0, stackAt = "", wristMost = 0, wristAt = 0, between = 0;
    let was: THREE.Vector3 | null = null, lyingPad = Infinity, aloneMost = 0, aloneAt = "";
    let skinHeld = 0, skinAfter = 0, skinFiveAfter = 0, skinFiveDeep = 0, skinRollGoing = 0, skinRollDeep = 0, rollInFive = 0;
    const movedFar: string[] = [], inOne: string[] = [], skinIn: string[] = [];
    // AROUND THE FIRST FIVE (the lead's B9826, Dec 16, 2026: "regression measurements around the first five, no
    // false pass by skipping first touch"): the roll's last tick in his hand and its place then, each of the five's
    // first tick shown, its place then and the nearest finger tip skin to it on that tick.
    let rollLast = -1, rollAt: THREE.Vector3 | null = null, rollPad = 0, fivePad = 0, rollShown = 0;
    const shown = new Map<string, { tick: number; at: THREE.Vector3 }>();
    const last = new Map<string, THREE.Vector3>();
    // EVERY TICK OF RELEASE AND FLIGHT, BY ID (B9969): from a piece's touch to its rest, each tick's part as the
    // table draws it, its step from the tick before, the nearest finger tip skin while it is held and the points
    // of his hand's skin in it.
    const ways = new Map<string, { t: number; part: string; step: number; tip: number; skin: number; deep: number }[]>();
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
      const roll = list.find((o) => o.id === "roll.Vince.0");
      if (t === FIRST) {
        const s = w.men.Vince;
        expect([s.action, s.variant, s.actionSince, s.busyUntil]).toEqual(["raise", 2, FIRST, FIRST + 56]);
        expect(six.map((o) => [o.data.mvNth, o.data.mvFromHand === true, o.data.mvOwn === FIRST, o.data.mvOwnLying]), "one lying, five not out yet, his own break of this tick").toEqual(
          [0, 1, 2, 3, 4, 5].map((n) => [n, n > 0, true, 1]));
        const lying = six.find((o) => o.data.mvFromHand !== true)!;
        lyingId = lying.id;
        lay = new THREE.Vector3(Number(lying.data.mvFx), Number(lying.data.mvFy), Number(lying.data.mvFz));
        expect([roll!.owner, roll!.data.spot], "his roll is the five's source and no money of his").toEqual(["Vince", "gone"]);
        expect([roll!.data.mvSeat, roll!.data.mvKind, roll!.data.mvOwn === FIRST, roll!.data.mvOwnLying], "his roll is his hand's to bring in, of the same break").toEqual(["Vince", "roll_in", true, 1]);
        rollLay = new THREE.Vector3(Number(roll!.data.mvFx), Number(roll!.data.mvFy), Number(roll!.data.mvFz));
        expect(list.filter((o) => o && o.owner === "Vince" && o.kind === "stack").length, "no stack of his left").toBe(0);
        continue;
      }
      // His hand's steps, each piece its own: the lying stack one step of his body, no later than the clip's own
      // touch (+36); the roll the step before the five; the five from the tick after the roll's last to the push's
      // own let go (+64, as it was).
      const pieces = [...six, ...(roll && roll.data.mvKind === "roll_in" ? [roll] : [])];
      for (const o of pieces) {
        const on = stepsOnMove(list, o);
        const had = own.get(o.id);
        if (!had) {
          expect(on && !on.alone, o.id + " is his hand's").toBe(true);
          own.set(o.id, { touch: on!.steps.touch, letGo: on!.steps.letGo });
        } else if (t <= had.letGo) expect([on?.alone ?? false, on?.steps.touch, on?.steps.letGo], o.id + " his hand's, tick " + t).toEqual([false, had.touch, had.letGo]);
      }
      if (t === FIRST + 1) {
        const lying = own.get(lyingId)!, r = own.get("roll.Vince.0")!;
        expect([lying.touch, lying.letGo], "the lying stack: his touch and his let go").toEqual([FIRST + 24, FIRST + 27]);
        expect([(lying.touch - FIRST) % K, lying.letGo - lying.touch, lying.touch <= FIRST + 36], "a whole step of his body, no later than the clip's own touch").toEqual([0, K - 1, true]);
        expect([r.touch, r.letGo], "the roll: his touch and his let go").toEqual([FIRST + 56, FIRST + 59]);
        expect(six.filter((o) => o.id !== lyingId).map((o) => [own.get(o.id)!.touch, own.get(o.id)!.letGo]), "the five: his touch and his let go").toEqual([1, 2, 3, 4, 5].map(() => [FIRST + 60, FIRST + 64]));
        end = FIRST + 64 + 40;
      }
      const letGo = FIRST + 64;
      man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3());
      if (was && t <= letGo + K) {
        const step = hand.distanceTo(was);
        if ((t - FIRST) % K) between = Math.max(between, step);
        else if (step > wristMost) { wristMost = step; wristAt = t; }
      }
      was = hand;
      const points = skin();
      const near = (p: THREE.Vector3): number => Math.min(...points.tips.map((v) => v.distanceTo(p)));
      const boxes: Box[] = [];
      let rollNow: { at: THREE.Vector3; turn: THREE.Quaternion; held: boolean } | null = null;
      for (const o of pieces) {
        const { touch, letGo: mine } = own.get(o.id)!;
        const d = drawnOnMove(w, o, t);
        const at = new THREE.Vector3(...(d?.p ?? o.p));
        const turn = new THREE.Quaternion(...(d?.q ?? o.q));
        const prev = last.get(o.id);
        last.set(o.id, at);
        const held = t >= touch && t <= mine;
        if (t >= touch && d && (!d.hidden || o.kind !== "roll")) {
          const pen = d.hidden ? { count: 0, deep: 0 } : inside(points.all, o.kind, at, turn);
          const way = ways.get(o.id) ?? [];
          way.push({ t, part: d.hidden ? "hidden" : d.part, step: prev && way.length ? at.distanceTo(prev) : 0, tip: held ? near(at) : NaN, skin: pen.count, deep: pen.deep });
          ways.set(o.id, way);
        }
        if (o.kind === "roll") {
          // His roll: where it lay until his touch; in his hand to its let go, a finger tip at it on every tick.
          if (t < touch) expect([d?.part, at.distanceTo(rollLay!) < 1e-6], "the roll stands where it lay, tick " + t).toEqual(["stands", true]);
          if (d && !d.hidden) rollShown = t;
          rollNow = d && !d.hidden ? { at, turn, held } : null;
          if (held) {
            expect(d?.part, "the roll in his hand, tick " + t).toBe("rides");
            rollLast = t;
            rollAt = at.clone();
            rollPad = Math.max(rollPad, near(at));
            if (prev && at.distanceTo(prev) > stackMost) { stackMost = at.distanceTo(prev); stackAt = `${o.id} tick ${t}`; }
          } else if (t > mine && d && !d.hidden && points.all.length) {
            // (the roll after his let go is the table's to draw, going to him: read, said, not asserted here)
            const pen = inside(points.all, "roll", at, turn);
            skinRollGoing += pen.count;
            skinRollDeep = Math.max(skinRollDeep, pen.deep);
          }
          continue;
        }
        if (o.id === lyingId) {
          // Where it lay until his touch, drawn; no way of its own before a finger tip is at it.
          if (t < touch) expect([d?.part, at.distanceTo(lay!) < 1e-6], "the lying stack stands where it lay, tick " + t).toEqual(["stands", true]);
          if (t === touch) touchPad = near(at);
          // (`lyingPad`: the nearest finger tip skin to it on the tick before, as his hand was drawn on that tick)
          if (t >= touch && t <= mine + 1 && prev && at.distanceTo(prev) > 1e-6 && lyingPad > 0.030)
            movedFar.push(`tick ${t}: it moved ${mm(at.distanceTo(prev))} mm from where the nearest finger tip was ${mm(lyingPad)} mm from it`);
          lyingPad = points.tips.length ? near(at) : Infinity;
        } else if (t < touch) expect(d?.hidden === true || o.where === "man", o.id + " not out before his touch of it, tick " + t).toBe(true);
        else if (!shown.has(o.id) && d && !d.hidden) {
          shown.set(o.id, { tick: t, at: at.clone() });
          fivePad = Math.max(fivePad, points.tips.length ? near(at) : Infinity);
        }
        if (held) {
          expect(d?.part, o.id + " in his hand, tick " + t).toBe("rides");
          const far = near(at);
          if (far > heldPad) { heldPad = far; heldAt = `${o.id} tick ${t} (+${t - FIRST})`; }
          // (the lying stack's step on the touch's own tick is read too; a stack not out before it has no step
          // on that tick, its first showing is read apart, below)
          if (prev && (t > touch || o.id === lyingId) && at.distanceTo(prev) > stackMost) { stackMost = at.distanceTo(prev); stackAt = `${o.id} tick ${t}`; }
          boxes.push({ id: o.id, center: at, turn });
          const pen = inside(points.all, "stack", at, turn);
          skinHeld += pen.count;
          if (pen.count) skinIn.push(`${o.id} tick ${t} (+${t - FIRST}): ${pen.count} points of his hand's skin in it, ${mm(pen.deep)} mm`);
        } else if (t > mine) {
          if (prev && at.distanceTo(prev) > aloneMost) { aloneMost = at.distanceTo(prev); aloneAt = `${o.id} tick ${t} (+${t - FIRST})`; }
          // The step of his body after his let go of it. The lying stack goes out from under his hand, not
          // through it (asserted). THE FIVE, A NAMED OPEN ITEM, READ AND SAID, NOT ASSERTED: their let go is the
          // push's own (+64, his raise of four out of his roll's place and pose, not this shape's to move), and on
          // the tick after it the table has them rise under his hand, which stands to the end of the step.
          if (t <= mine + K && d && !d.hidden && points.all.length) {
            const pen = inside(points.all, "stack", at, turn);
            if (o.id === lyingId) {
              skinAfter += pen.count;
              if (pen.count) skinIn.push(`${o.id} tick ${t} (+${t - FIRST}), let go +${mine - FIRST}: ${pen.count} points of his hand's skin in it, ${mm(pen.deep)} mm`);
            } else {
              skinFiveAfter += pen.count;
              skinFiveDeep = Math.max(skinFiveDeep, pen.deep);
            }
          }
        }
        // (the table draws the roll going to him while the five stand in its place: read, said, not asserted here)
        if (rollNow && !rollNow.held && d && !d.hidden && o.id !== lyingId && Math.abs(at.y - rollNow.at.y) < (height + rollHigh) / 2 &&
            Math.abs(at.x - rollNow.at.x) < (width + rollWidth) / 2 && Math.abs(at.z - rollNow.at.z) < (depth + rollHigh) / 2) rollInFive++;
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++)
        if (overlap(boxes[a]!, boxes[b]!)) inOne.push(`${boxes[a]!.id} and ${boxes[b]!.id} tick ${t}`);
    }
    const lying = own.get(lyingId)!, fiveTouch = own.get("stack.Vince.15")!.touch;
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: the lying stack touch +${lying.touch - FIRST}, let go +${lying.letGo - FIRST}; the roll touch +${own.get("roll.Vince.0")!.touch - FIRST}, let go +${own.get("roll.Vince.0")!.letGo - FIRST}; the five touch +${fiveTouch - FIRST}, let go +64; at the touch the nearest finger tip skin to the lying stack's middle ${mm(touchPad)} mm; a held stack's middle to the nearest finger tip skin, most ${mm(heldPad)} mm (${heldAt}); the roll's in his hand ${mm(rollPad)} mm; the lying stack moved from where no finger tip was on ${movedFar.length} ticks; stacks in one another in his hand on ${inOne.length} pair ticks; points of his hand's skin in a stack he holds, summed ${skinHeld}, in the lying stack on the step after his let go of it ${skinAfter}`);
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: wrist's longest step of his body ${mm(wristMost)} mm (tick ${wristAt}, +${wristAt - FIRST}), between steps ${(between * 1000).toFixed(3)} mm; a piece's longest step in a tick in his hand ${mm(stackMost)} mm (${stackAt}), a stack's after his let go ${mm(aloneMost)} mm (${aloneAt}). READ, NOT ASSERTED (named open items): points of his hand's skin in the five on the step after their let go, summed ${skinFiveAfter}, deepest ${mm(skinFiveDeep)} mm; the roll shown to +${rollShown - FIRST}, going to him after his let go; points of his hand's skin in it then, summed ${skinRollGoing}, deepest ${mm(skinRollDeep)} mm; stack ticks of the five with the going roll's box in theirs ${rollInFive}`);
    // The first five, read on their first tick shown: when, how far from where the roll was on its last tick in
    // his hand, the nearest finger tip skin to each on that tick, and how far each is from its place in one
    // column where the roll lay.
    const five = [15, 16, 17, 18, 19].map((i) => shown.get("stack.Vince." + i));
    const fromRoll = five.map((f) => (f && rollAt ? f.at.distanceTo(rollAt) : Infinity));
    const fromColumn = five.map((f, i) => (f ? Math.hypot(f.at.x - rollLay!.x, f.at.y - TABLE.feltY - height * (i + 0.5), f.at.z - rollLay!.z) : Infinity));
    console.log(`MEN MIXED SIX seed ${SEED} ${tier}: the first five: the roll's last tick in his hand +${rollLast - FIRST} at ${rollAt ? rollAt.toArray().map(mm).join(", ") : "-"} mm; the five first shown +${(five[0]?.tick ?? NaN) - FIRST}, ${(five[0]?.tick ?? NaN) - rollLast} ticks after it, ${fromRoll.map(mm).join(", ")} mm from there (before the own break: 6 ticks after its last showing, 336.7 to 337.3 mm); the nearest finger tip skin to one of them on that tick, most ${mm(fivePad)} mm; from one column where the roll lay, most ${mm(Math.max(...fromColumn))} mm`);
    // By ID: the ticks in his hand, the ticks of its way after, the longest step of each, where his skin was in it.
    const byId: { id: string; held: number[]; heldParts: string[]; tipMost: number; heldStep: number; flight: number[]; gaps: number; flightParts: string[]; flightStep: number; flightStepAt: number; skinHeld: number; skinFlight: string[] }[] = [];
    for (const [id, way] of [...ways.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const mine = own.get(id)!;
      const held = way.filter((x) => x.t <= mine.letGo), flight = way.filter((x) => x.t > mine.letGo && x.part !== "landed");
      const far = flight.reduce((m, x) => (x.step > m.step ? x : m), { step: 0, t: -1 } as { step: number; t: number });
      const row = {
        id, held: held.map((x) => x.t - FIRST), heldParts: [...new Set(held.map((x) => x.part))], tipMost: Math.max(...held.map((x) => x.tip)), heldStep: Math.max(...held.map((x) => x.step)),
        flight: flight.map((x) => x.t - FIRST), gaps: flight.filter((x, i) => x.t !== mine.letGo + 1 + i).length, flightParts: [...new Set(flight.map((x) => x.part))], flightStep: far.step, flightStepAt: far.t - FIRST,
        skinHeld: held.reduce((n, x) => n + x.skin, 0), skinFlight: flight.filter((x) => x.skin > 0).map((x) => `+${x.t - FIRST}: ${x.skin} points, ${mm(x.deep)} mm`),
      };
      byId.push(row);
      console.log(`MEN MIXED SIX BY ID seed ${SEED} ${tier} ${id}: in his hand +${row.held[0]} to +${row.held[row.held.length - 1]} (${row.held.length} ticks, ${row.heldParts.join("/")}), tip most ${mm(row.tipMost)} mm, longest step ${mm(row.heldStep)} mm, skin in it ${row.skinHeld}; its way +${row.flight[0]} to +${row.flight[row.flight.length - 1]} (${row.flight.length} ticks, ${row.flightParts.join("/")}, ticks missing ${row.gaps}), longest step ${mm(row.flightStep)} mm on +${row.flightStepAt}; skin in it on its way: ${row.skinFlight.join("; ") || "none"}`);
    }
    // At rest: the six in the pot, none made twice, none of his.
    const six = w.things.list.filter((o) => o && o.kind === "stack" && o.data.mvFirst === FIRST && o.data.mvSeat === "Vince");
    expect(six.length, "six stacks, no more").toBe(6);
    for (const o of six) expect([o.where, o.data.path === true, o.owner, o.data.spot], o.id + " at rest").toEqual(["table", false, null, "pot"]);
    return { byId, steps: new Map([...own.entries()].map(([id, x]) => [id, [x.touch - FIRST, x.letGo - FIRST] as const])), fiveTouch, touchPad, movedFar, heldPad, rollPad, inOne, skinIn, between, wristMost, stackMost, aloneMost, rollLast, rollLetGo: own.get("roll.Vince.0")!.letGo, shownAt: five.map((f) => f?.tick), fromRoll, fromColumn, fivePad };
  } finally { seated.leave(); }
};
const readings = new Map<string, ReturnType<typeof read>>();
const readingOf = (tier: "rough" | "film") => {
  if (!readings.has(tier)) readings.set(tier, read(tier));
  return readings.get(tier)!;
};

for (const tier of ["rough", "film"] as const) {
  // HAND TO MONEY: a finger tip of his at each piece before it moves and while he holds it; the game's counts.
  it(`Vince's raise of six, one lying and five not out yet: his hand is at the lying stack before it moves (seed ${SEED}, ${tier})`, async () => {
    const r = await readingOf(tier);
    expect(r.touchPad, "a finger tip at the lying stack on his touch").toBeLessThanOrEqual(0.030);
    expect(r.movedFar, "the lying stack does not move from where no finger tip is").toEqual([]);
    expect(r.heldPad, "a finger tip at every stack he holds").toBeLessThanOrEqual(0.030);
    expect(r.rollPad, "a finger tip at his roll on every tick it is in his hand").toBeLessThanOrEqual(0.030);
    expect(r.shownAt, "each of the five first shown on his touch's tick of them, none sooner, none later").toEqual(r.shownAt.map(() => r.fiveTouch));
    expect(r.fivePad, "a finger tip at each of the five on the tick it is first shown").toBeLessThanOrEqual(0.030);
    expect(Math.max(...r.fromColumn), "the five first shown as one column where his roll lay").toBeLessThanOrEqual(0.001);
    expect(r.inOne, "no two stacks drawn in one another in his hand").toEqual([]);
    expect(r.skinIn, "no skin of his hand in a stack he holds, nor in the lying stack on the step after his let go of it").toEqual([]);
    expect(r.between, "his hand stands between the steps of his body").toBeLessThan(1e-6);
    expect(r.wristMost, "the wrist's step of his body").toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
    expect(r.stackMost, "a piece's step in a tick in his hand").toBeLessThanOrEqual(0.060 + 1e-9);
    expect(r.aloneMost, "a stack's step in a tick after his let go").toBeLessThanOrEqual(0.060 + 1e-9);
  }, 900000);
  // EVERY TICK OF RELEASE AND FLIGHT, BY ID (B9969). Each of the seven pieces: in his hand on every tick from its
  // touch to its let go, a finger tip at it on each; then on its way on every tick with none missing, no step over
  // a thing's step in a tick, the first of them from where his hand let it go. NOT IN THIS ROW'S CLAIM (named open
  // items, read and printed by ID and tick above): his skin in the five on the tick after their let go and in the
  // roll going to him. MEASURED on his registered raise out of his roll (seed 2, tick 32284, 03abe3b01f, rough):
  // the same two, 30 points 1.9 mm deep on +65 and 10 points 4.9 mm on the roll's first tick alone.
  it(`Vince's raise of six, one lying and five not out yet: every tick of each piece's hold and way, by id (seed ${SEED}, ${tier})`, async () => {
    const r = await readingOf(tier);
    expect(r.byId.map((x) => x.id), "the seven pieces").toEqual(["roll.Vince.0", ...[14, 15, 16, 17, 18, 19].map((i) => "stack.Vince." + i)]);
    for (const x of r.byId) {
      const [touch, letGo] = r.steps.get(x.id)!;
      expect(x.held, x.id + ": in his hand on every tick from its touch to its let go").toEqual(Array.from({ length: letGo - touch + 1 }, (_, i) => touch + i));
      expect(x.heldParts, x.id + ": drawn riding his hand on each").toEqual(["rides"]);
      expect(x.tipMost, x.id + ": a finger tip at it on every tick in his hand").toBeLessThanOrEqual(0.030);
      expect(x.heldStep, x.id + ": its step in a tick in his hand").toBeLessThanOrEqual(0.060 + 1e-9);
      expect(x.skinHeld, x.id + ": no skin of his hand in it while he holds it").toBe(0);
      expect(x.flight.length, x.id + ": it goes on after his let go").toBeGreaterThan(0);
      expect([x.flight[0], x.gaps, x.flightParts], x.id + ": on its way from the tick after his let go, no tick missing").toEqual([letGo + 1, 0, ["goes"]]);
      expect(x.flightStep, x.id + ": its step in a tick on its way, the first from his hand").toBeLessThanOrEqual(0.060 + 1e-9);
    }
    expect(r.byId.find((x) => x.id === "stack.Vince.14")!.skinFlight, "the lying stack goes out from under his hand, not through it").toEqual([]);
  }, 900000);
  // FLIGHT CONTINUITY, the roll to its five (the lead's B9855, Dec 16, 2026: "Keep the 337 mm teleport as a failure,
  // not a new allowance"): the five are the roll's worth, so they first show where the roll was on its last tick
  // in his hand, on the next tick, no further than a thing's step in a tick. MEASURED with 1ff0df0c55: the roll last
  // shown +30 at its lone way's end, the five first shown 6 ticks later 336.7 to 337.3 mm from there (before it:
  // 173.7 mm). The roll is now his hand's on this shape: its last tick is its let go's (after it the table draws
  // it going to him, as on his raise of four out of his roll). No bar is moved.
  it(`Vince's raise of six, one lying and five not out yet: the five come out where his roll was last shown (seed ${SEED}, ${tier})`, async () => {
    const r = await readingOf(tier);
    expect(r.rollLast, "the roll's last tick in his hand is its let go's").toBe(r.rollLetGo);
    expect(r.shownAt[0]! - r.rollLast, "ticks from the roll's last tick in his hand to the five's first").toBe(1);
    expect(Math.max(...r.fromRoll), "the five's first showing from where the roll was on that tick").toBeLessThanOrEqual(0.060 + 1e-9);
  }, 900000);
}
