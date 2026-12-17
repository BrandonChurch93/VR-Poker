// B9047: a natural mixed raise. Follow physical identities, including their
// coordinates before they emerge. Never substitute a constructed game move.
// B10486: no tick of the night is written here. The game's own happenings are read as it steps: his turn's
// call (`turn_started`: seat, round, hand), then his move (`move`: seat, round, hand, move, stacks, dollars),
// due within DUE ticks of that call, the call itself by tick `by`. Every tick below is counted from the tick
// his move is seen on, in his body's four-tick steps.
import * as THREE from "three";
import { it, expect } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import type { GameEvent, MoveKind, RoundName } from "../src/game/events";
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

/** The move asked for, as the game names it. */
type Want = { seat: string; round: RoundName; hand: number; move: MoveKind; stacks: number; dollars: number };
/** This happening is that move: every name and every amount, and no tick. */
const isHis = (e: GameEvent, want: Want): boolean => e.kind === "move" && e.seat === want.seat && e.round === want.round
  && e.hand === want.hand && e.move === want.move && e.stacks === want.stacks && e.dollars === want.dollars;
/** His move is due no later than this many ticks after his turn is called (MEASURED 140 to 150 on these three). */
const DUE = 240;

// `steps`: his clip's steps of the exchange, the payment, the paid stacks' release and the change's way back.
// `by`: the night has called his turn by this tick, or the row fails without reading further.
const shapes = [
  { man: "Vince", seed: 2, hand: 5, round: "after_draw", by: 32800, steps: [6, 9, 16, 10], pot: 12, lying: [1] },
  { man: "Vince", seed: 4, hand: 4, round: "after_draw", by: 22200, steps: [6, 9, 16, 11], pot: 9, lying: [3, 0, 1] },
  { man: "Donnie", seed: 1, hand: 4, round: "after_draw", by: 28600, steps: [3, 6, 13, 8], pot: 16, lying: [1] },
] as const;
for (const tier of ["rough", "film"] as const) for (const shape of shapes)
it(shape.man + " breaks his own roll, seed " + shape.seed + ", " + tier, async () => {
  const { man: who, seed, hand: handNumber, round, by, steps, pot, lying } = shape;
  const paid = who === "Vince" ? 4 : 2, move = who === "Vince" ? "raise" : "bet";
  const action = who === "Vince" ? "raise" : "push a bet";
  const want: Want = { seat: who, round, hand: handNumber, move, stacks: paid, dollars: paid * 10 };
  // Negative control: the same reading asked for a move that is not his finds nothing in this night.
  const never: Want[] = [
    { ...want, seat: who === "Vince" ? "Donnie" : "Vince" }, { ...want, move: who === "Vince" ? "bet" : "raise" },
    { ...want, stacks: paid - 1, dollars: (paid - 1) * 10 }, { ...want, stacks: paid + 1, dollars: (paid + 1) * 10 },
    { ...want, round: "before_draw" }, { ...want, hand: handNumber - 1 }, { ...want, hand: handNumber + 1 },
  ];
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
    // His turn's call and his move as the night has them; the rest counted from his move.
    let turnAt = 0, first = 0, since = 0, exchange = 0, payment = 0, release = 0, back = 0, others = 0;
    const lead: { hand: THREE.Vector3; joint: THREE.Vector3 }[] = [];
    let before: { start: number; player: number; pot: number; roll: unknown[]; rollAt: THREE.Vector3; cash: { id: string; is: unknown[]; at: THREE.Vector3 }[] } | undefined;
    const postPairs: string[] = [];
    let maxWrist = 0, maxFour = 0, maxJoint = 0, maxStack = 0, maxPad = 0, post = 0, maxHidden = 0;
    while (w.tick < (first ? since + 116 : by) && !w.game.over) {
      engine.step(1);
      const t = w.tick;
      for (const e of w.game.happenings) {
        if (!first && e.kind === "turn_started" && e.seat === who && e.round === round && e.hand === handNumber) turnAt = t;
        for (const wrong of never) expect(isHis(e, wrong), "tick " + t + ": a move that is not his: " + JSON.stringify(wrong)).toBe(false);
        if (e.kind !== "move") continue;
        if (!isHis(e, want)) { others++; continue; }
        expect(first, "his move, once in the night").toBe(0);
        expect(turnAt, "his turn was called before his move").toBeGreaterThan(0);
        expect(t - turnAt, "his move's ticks after his turn's call").toBeGreaterThanOrEqual(4);
        expect(t - turnAt, "his move's ticks after his turn's call").toBeLessThanOrEqual(DUE);
        expect(others, "the night's other moves, read and not taken for his").toBeGreaterThan(0);
        first = t;
        since = Math.ceil(t / 4) * 4;
        [exchange, payment, release, back] = steps.map(n => since + 4 * n) as [number, number, number, number];
        console.log(tier, `seed ${seed}: ${who}'s turn called on tick ${turnAt}, his ${move} of ${paid} seen on tick ${first} (${first - turnAt} after), his body's step on ${since}`);
      }
      if (!turnAt) continue;
      const at = tier + " " + t, view = w.game.view!;
      const shown = man.drawAt(w, t) as { now: { name: string; step: number; as: string }; drawn: { step: number } };
      man.root.updateMatrixWorld(true);
      const hand = wrist.getWorldPosition(new THREE.Vector3()), joint = arm.getWorldPosition(new THREE.Vector3());
      const list = w.things.list;
      const roll = list.find(o => o.id === rollId)!;
      if (!first) {
        // His turn is on and his move is not seen yet: the last four ticks' wrist and arm are kept, and this
        // tick's money, pot, roll and lying stacks (the tick before his move, when it comes).
        lead.push({ hand, joint });
        if (lead.length > 4) lead.shift();
        before = {
          start: view.seats[who].stacks, player: view.seats.You.stacks, pot: view.potStacks,
          roll: [roll.where, roll.owner], rollAt: new THREE.Vector3(...roll.p),
          cash: ids.slice(0, lying.length).map(id => {
            const cash = list.find(o => o.id === id)!;
            return { id, is: [cash.where, cash.owner], at: new THREE.Vector3(...cash.p) };
          }),
        };
        continue;
      }
      if (t === first) {
        // The four ticks before his move, and the tick before it.
        expect(lead.length, at).toBe(4);
        for (const [i, l] of lead.entries()) {
          if (i) maxJoint = Math.max(maxJoint, l.joint.distanceTo(lead[i - 1]!.joint));
          history.push(l.hand);
        }
        armWas = lead[3]!.joint;
        start = before!.start;
        player = before!.player;
        expect(before!.pot).toBe(pot);
        expect(before!.roll).toEqual(["table", who]);
        for (const cash of before!.cash) {
          expect(cash.is).toEqual(["table", who]);
          last.set(cash.id, cash.at);
        }
        last.set(roll.id, before!.rollAt);
      }
      // His hand's action is the move's, begun on his body's first step at or after the move.
      if (t === since) expect([w.men[who].action, w.men[who].variant, w.men[who].actionSince], at).toEqual([action, 2, since]);
      if (armWas) maxJoint = Math.max(maxJoint, joint.distanceTo(armWas));
      armWas = joint;
      if (history.length >= 4) {
        const step = hand.distanceTo(history.at(-1)!);
        maxWrist = Math.max(maxWrist, step);
        maxFour = Math.max(maxFour, hand.distanceTo(history.at(-4)!));
        if (t % 4 && t <= release + 47) expect(step, at).toBeLessThan(1e-6);
      }
      history.push(hand);
      if (landed.size === ids.length) continue;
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
    if (!first) throw Error(`${tier} seed ${seed}: ${who}'s ${move} of ${paid} stacks (hand ${handNumber}, ${round}) is not seen by tick ${w.tick}; his turn ${turnAt ? "called on tick " + turnAt : "not called by tick " + by}`);
    console.log(tier, { maxWrist, maxFour, maxJoint, maxStack, maxHidden, maxPad, post });
    console.log(tier, "post-release only", postPairs.join("; "));
    expect(landed.size).toBe(ids.length);
    expect(maxWrist).toBeLessThanOrEqual(0.060);
    expect(maxFour).toBeLessThanOrEqual(0.060);
    expect(maxJoint).toBeLessThanOrEqual(0.060);
    expect(maxPad).toBeLessThanOrEqual(0.030);
  } finally { seated.leave(); }
}, 300_000);
