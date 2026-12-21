import { beforeAll, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { HAND_SIDES, stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { skinPoints } from "../../src/hands/grips";
import { dist, qAngle, qConj, qMul, toLocal, toRoom } from "../../src/hands/math";
import { shownCurls } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { DICE } from "../../src/scenes/table/dice";
import { KINDS } from "../../src/scenes/table/kinds";
import { buildShopScene } from "../../src/shop/draw3d";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

const seed = 1987;
const checks = config.hands.checks;
beforeAll(async () => { await readTheList(); });

// Read the drawer's transformed vertices in the live die frame. The served
// model is a scaled shop box, not the house die GLB or the menu's paired icon.
function surface(model: THREE.Object3D, die: Thing) {
  const undo = new THREE.Matrix4().compose(new THREE.Vector3(...die.p),
    new THREE.Quaternion(...die.q), new THREE.Vector3(1, 1, 1)).invert();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  model.updateWorldMatrix(true, true);
  model.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i++)
      box.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(undo));
  });
  const half = box.getSize(v).multiplyScalar(0.5).toArray();
  expect(box.getCenter(v).length()).toBeLessThan(1e-7);
  for (const [axis, size] of KINDS.die.size.entries())
    expect(Math.abs(2 * half[axis] - size)).toBeLessThan(1e-7);
  return half;
}

function contacts(die: Thing, half: number[], points: { at: Vec3; skin: number; tip: boolean }[][]) {
  let deepest = -Infinity;
  let worst = { finger: -1, tip: false, center: [0, 0, 0] as Vec3, radius: 0 };
  const gaps: number[] = [];
  for (const [finger, chain] of points.entries()) for (const p of chain) {
    const d = toLocal(die, p.at).map((x, i) => Math.abs(x) - half[i]);
    const signed = Math.hypot(...d.map(x => Math.max(0, x))) + Math.min(0, Math.max(...d));
    const gap = 1000 * (signed - p.skin);
    if (-gap > deepest) {
      deepest = -gap;
      worst = { finger, tip: p.tip, center: p.at, radius: p.skin };
    }
    if (p.tip) gaps[finger] = gap;
  }
  return { deepest, thumb: gaps[0], index: gaps[1], worst };
}

// A single order per route. Only head samples, emulated controllers and the
// purchase press go to the engine; neither die's pose or ownership is written.
for (const side of HAND_SIDES) it("free fingers clear both served dice before and after a controller turn: " + side, () => {
  const { engine } = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
  const lean = leaningHead();
  const xr = headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const ctl = (s: HandSide) => ({ ...emulatedController(a.hands[s]), joints: null });
    return { head: lean(a), left: ctl("left"), right: ctl("right") };
  }, stillInputs(0, config));
  let count = 0;
  engine.setSource({ name: "controllers", at(tick, world) {
    const input = xr.at(tick, world);
    if (++count === 31) input.presses.push("shop.buy:dice");
    return input;
  } });
  const served = () => w.things.list.filter(t => t.kind === "die" && t.data.bought &&
    t.data.bought === w.shop.bought[0]?.uid);
  while (w.tick < 2400 && (w.tick < 828 || served().length !== 2 || !served().every(d => d.asleep))) engine.step(1);
  engine.step(60);
  const dice = served();
  expect(dice).toHaveLength(2);
  const [first, mate] = dice;
  const uid = w.shop.bought[0].uid;
  expect(dice.map(d => d.data.pair)).toEqual([uid, uid]);
  expect(dice.every(d => d.asleep && d.where === "table")).toBe(true);
  const at: [number, number] = [first.p[0], first.p[2]];
  const drawers = (["film", "rough"] as const).map(tier => {
    const scene = new THREE.Scene(), root = new THREE.Group();
    scene.add(root);
    return { tier, view: buildShopScene({ scene, root, tier, camera: new THREE.PerspectiveCamera(),
      standIn: id => { throw Error(id); } }, engine.ctx) };
  });
  hands.add([{ do: "take", hand: side, thing: first.id }, { do: "look", hand: side },
    { do: "wait", seconds: 1.5 }, { do: "put", hand: side, at }, { do: "rest", hand: side }]);
  const start = w.tick;
  let grab = -1, release = -1, held = 0, closed = 0, settle = 0, turn = 0, drift = 0, twist = 0;
  let initial: { offset: Vec3; relative: Thing["q"]; q: Thing["q"] } | undefined;
  const stats = dice.map(d => ({ id: d.id, worst: -Infinity, tick: -1, before: -Infinity,
    after: -Infinity, maxThumbGap: -Infinity, maxIndexGap: -Infinity, closedContact: 0 }));
  try {
    for (let i = 0; i < 1200; i++) {
      if (hands.idle() && ++settle > 90) break;
      engine.step(1);
      const h = w.hands[side];
      for (const s of HAND_SIDES) {
        expect(w.hands[s].tracked && xr.kinds()[s] === "controller").toBe(true);
        if (s !== side) expect(w.hands[s].holds).toBeNull();
      }
      const carrying = h.holds !== null;
      if (carrying) {
        expect(release).toBe(-1);
        expect([h.holds, first.heldBy, mate.heldBy, mate.data.with]).toEqual([first.id, side, side, first.id]);
        if (grab < 0) grab = w.tick;
        held++;
        if (h.gripBlend === 1) closed++;
        const offset = toLocal(first, mate.p), relative = qMul(qConj(first.q), mate.q);
        initial ??= { offset, relative, q: [...first.q] };
        turn = Math.max(turn, qAngle(first.q, initial.q));
        drift = Math.max(drift, dist(offset, initial.offset));
        twist = Math.max(twist, qAngle(relative, initial.relative));
        expect(dist(first.p, mate.p)).toBeCloseTo(DICE.besideM, 8);
      } else {
        if (held && release < 0) release = w.tick;
        expect([first.heldBy, mate.heldBy]).toEqual([null, null]);
        expect(mate.data.with).toBeUndefined();
        expect(mate.data.besideFace).toBeUndefined();
      }
      const points = shownCurls(h.pinch, h.curl).map((curl, f) =>
        skinPoints(side, f, curl, 0).map(p => ({ ...p, at: toRoom(h.wrist, p.at) })));
      for (const { tier, view } of drawers) {
        view.draw(w, { tick: w.tick, frame: w.tick, seed, tier, shutter: 0, next: null, diagnostic: "none", captions: false },
          { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
        for (const [j, die] of dice.entries()) {
          const model = view.activePropsGroup.children.find(m => m.userData.thingId === die.id)!;
          const c = contacts(die, surface(model, die), points);
          const row = stats[j];
          if (!carrying) {
            // Keep the empty-hand contact record separate from the held-grip
            // rule. w.tick is the post-step state; the input was w.tick - 1.
            if (c.deepest > 0) console.log("FREE_CONTACT", JSON.stringify({
              side, tier, tick: w.tick, inputTick: w.tick - 1, phase: held ? "withdrawal" : "approach",
              id: die.id, asleep: die.asleep, where: die.where, p: die.p, q: die.q,
              wrist: h.wrist, pinch: h.pinch, curl: h.curl, ...c,
            }));
            expect.soft(c.deepest, `${side} ${tier} ${die.id} free at ${w.tick}`).toBeLessThanOrEqual(0);
            if (held) row.after = Math.max(row.after, c.deepest);
            else row.before = Math.max(row.before, c.deepest);
            continue;
          }
          if (c.deepest > row.worst) { row.worst = c.deepest; row.tick = w.tick; }
          if (h.gripBlend === 1) {
            row.maxThumbGap = Math.max(row.maxThumbGap, c.thumb);
            row.maxIndexGap = Math.max(row.maxIndexGap, c.index);
            if (c.deepest >= 0) row.closedContact++;
          }
        }
      }
    }
  } finally {
    for (const { view } of drawers) view.dispose();
  }
  const rest = 1000 * Math.hypot(first.p[0] - at[0], first.p[2] - at[1]);
  console.log("B15035", JSON.stringify({ side, start, grab, release, end: w.tick, held, closed, turn,
    drift, twist, rest, stats, final: dice.map(d => [d.where, d.asleep, d.data.face]) }));
  expect(hands.skipped).toEqual([]);
  expect(settle).toBeGreaterThan(90);
  expect(release - grab).toBe(held);
  expect(closed).toBeGreaterThanOrEqual(config.clock.tickHz);
  expect(held - closed).toBeLessThanOrEqual(Math.round(checks.blendInSeconds * config.clock.tickHz));
  expect(turn).toBeGreaterThan(Math.PI / 4);
  expect(drift).toBeLessThan(1e-8);
  expect(twist).toBeLessThan(1e-6);
  for (const row of stats) {
    expect(row.worst, row.id + " at " + row.tick).toBeLessThanOrEqual(checks.skinDeepMm);
    expect(row.closedContact).toBe(closed * drawers.length);
  }
  // The named seat is on the primary. The mate sits laterally, not centered on the thumb.
  expect(stats[0].maxThumbGap).toBeLessThanOrEqual(checks.thumbSeatMm);
  expect(stats[0].maxIndexGap).toBeLessThanOrEqual(checks.thumbSeatMm);
  for (const die of dice) {
    expect([die.where, die.asleep]).toEqual(["table", true]);
    expect(die.data.throwTick).toBeUndefined();
  }
  expect(rest).toBeLessThanOrEqual(checks.returnToleranceMm);
}, 30_000);
