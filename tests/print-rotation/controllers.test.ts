// SHOP §5: one instant camera, a print in the other hand, and more
// flashes than picture slots. No buy, use, named hold or poker presses.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Thing, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { HAND } from "../../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { developShare, PictureSlots, PRINT_PICTURE, thingOfPrint } from "../../src/shop/printpicture";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const hz = config.clock.tickHz, cap = config.shop.printsKept;
const recharge = Math.round(config.shop.cameraRechargeSeconds * hz);
const develop = Math.round(config.shop.printDevelopSeconds * hz);
it.each(["left", "right"] as const)("keeps the first photo in the %s hand only until released and rotated", held => {
  const camera = held === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const trigger = { left: 0, right: 0 }, squeeze = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const controller = (side: HandSide) => {
    const { p, q } = wrist[side];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: trigger[side], squeeze: squeeze[side] };
  };
  n.setSource(controllerHands(() => ({ head: { ...first.head, p: add(first.head.p, lean) },
    left: controller("left"), right: controller("right") }), first));
  const charges: number[] = [], shots: number[] = [], paper: string[] = [], gone: string[] = [];
  const faults = new Set<string>();
  const slots = new PictureSlots(cap), images = new Map<number, string>();
  const originalSlots: number[] = [];
  const live = () => w.things.list.filter(t => t.kind === "print" && t.where !== "away");
  let protect: HandSide | null = null, ante: number | null = null;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      const t = w.tick;
      n.engine.step(1);
      assert(!w.hands.autoplay && !n.engine.lastInputs!.presses.length);
      if (ante !== null) {
        assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
        assert.equal(w.game.stepNumber, ante);
      }
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") assert.fail(JSON.stringify(e));
        if (e.kind === "money_spent") charges.push(e.dollars);
      }
      if (w.shop.flashTick === t) shots.push(t);
      for (const m of w.shop.made ?? []) if (m.kind === "print") paper.push(m.id);
      for (const id of w.shop.gone ?? []) if (paper.includes(id)) gone.push(id);
      if (live().length > cap) faults.add("excess physical prints");
      const keys = w.shop.prints.map(r => r.id + "@" + r.tick);
      for (const [index, row] of w.shop.prints.entries()) {
        const shot = shots.indexOf(row.tick), key = keys[index];
        const target = slots.take(key, keys)!;
        if (originalSlots[shot] === undefined) {
          originalSlots[shot] = target.slot;
          images.set(target.slot, key);
        }
        assert.equal(target.slot, originalSlots[shot]);
        assert.equal(images.get(target.slot), key);
        if (w.tick >= row.tick + PRINT_PICTURE.thingLateTicks)
          assert.equal(thingOfPrint(w, row)?.id, paper[shot]);
        if (w.tick >= row.tick + develop) assert.equal(developShare(w.tick, row), 1);
      }
      if (protect) {
        const row = w.shop.prints.find(r => r.tick === shots[0]);
        if (!row) faults.add("lost held picture");
        else if (thingOfPrint(w, row)?.id !== paper[0]) faults.add("picture on wrong paper");
        else assert.equal(developShare(w.tick, row), 1);
        assert.equal(w.hands[protect].holds, paper[0]);
        assert.equal(live().find(p => p.id === paper[0])?.heldBy, protect);
      }
    }
  };
  const until = (condition: () => boolean) => {
    for (let i = 0; i < 40 * hz && !condition(); i++) step();
    assert(condition(), JSON.stringify({ tick: w.tick, card: w.shop.card, charges, shots, paper, pending: w.game.pending }));
  };
  const move = (side: HandSide, to: Pose, ticks: number, body = lean) => {
    const from = wrist[side], start = lean;
    for (let i = 1; i <= ticks; i++) {
      lean = lerp3(start, body, i / ticks);
      wrist[side] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  };
  const take = (side: HandSide, thing: Thing, button: typeof trigger) => {
    const g = graspPose(side, config, tablePort.shape(w, thing.id)!);
    const toward = sub(g.p, shoulderOf(side));
    const body = scale(norm(toward), Math.max(0, Math.hypot(...toward) - 0.48));
    move(side, { ...g, p: add(g.p, [0, 0.1, 0]) }, 40, body);
    move(side, g, 20);
    button[side] = 1;
    step(30);
    console.log({ held, take: thing.id, at: thing.p, actual: w.hands[side].holds, tick: w.tick });
    assert.equal(w.hands[side].holds, thing.id);
    move(side, { ...g, p: add(g.p, [0, 0.16, 0]) }, 20);
  };
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  ante = w.game.stepNumber;
  move("right", wrist.right, 30, [0, 0, -0.26]);
  for (const key of ["open", "Fun and games", "camera", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = key === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === key || r.kind === key)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf("right", { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move("right", at(0.055), Math.max(10, Math.ceil(dist(wrist.right.p, at(0.055).p) / 0.02)));
    move("right", at(0.0002), 8);
    assert(fingerOnCard(w, "right", face, state).touching, key);
    move("right", at(0.055), 8);
  }
  move("right", restPose("right", config), 35);
  const device = () => w.things.list.find(t => t.kind === "camera" && t.where === "table");
  until(() => !!device()?.asleep);
  const c = device()!;
  const home: Vec3 = [...c.p];
  take(camera, c, squeeze);
  // Aim down at the felt. Compute a controller grip from the held camera;
  // the player never assigns a pose to a thing in the room.
  const grip = w.hands.more[camera].thingInHand!;
  const q = qMul(qAxis([1, 0, 0], 0.6), qConj(grip.q));
  const aim = (x: number) => ({ p: sub([x, 1.02, 0.22], rot(q, grip.p)), q });
  move(camera, aim(0), hz, [0, 0, -0.28]);
  const snap = () => {
    const tick = w.tick;
    trigger[camera] = 1; step();
    trigger[camera] = 0; step();
    assert.equal(shots.at(-1), tick);
  };
  snap();
  step(recharge - 3);
  const early = w.tick;
  trigger[camera] = 1; step(5); // one tick early; holding through recharge must not fire
  trigger[camera] = 0; step();
  assert.equal(shots.length, 1);
  assert(n.set.shop.heardByHands().some(e => e.what === "camera.snap" && e.tick === early));
  move(camera, aim(camera === "right" ? 0.20 : -0.20), hz);
  until(() => w.tick >= shots[0]! + develop && !!live()[0]?.asleep);
  take(held, live()[0]!, trigger);
  protect = held;
  move(held, { ...wrist[held], p: [held === "left" ? -0.21 : 0.21, 1, 0.45] }, 36, [0, 0, -0.28]);
  for (let i = 1; i <= cap; i++) {
    until(() => w.tick >= shots.at(-1)! + recharge);
    snap();
  }
  step(10);
  console.log(JSON.stringify({ held, shots, paper, gone, faults: [...faults], live: live().map(p => p.id), charges }));
  assert.deepEqual(live().map(p => p.id).sort(), [paper[0], ...paper.slice(2)].sort());
  assert.equal(originalSlots[cap], originalSlots[1]);
  // Set down the camera and pass the photo via the felt to the other hand.
  const place = (side: HandSide, p: Vec3) => {
    const offset = w.hands.more[side].thingInHand!;
    const q = qConj(offset.q);
    move(side, { q, p: sub(p, rot(q, offset.p)) }, hz);
    step(10);
  };
  place(camera, add(home, [0, 0.025, 0]));
  squeeze[camera] = 0;
  step(hz);
  move(camera, restPose(camera, config), 36);
  place(held, [0, 0.81, 0.405]);
  protect = null;
  trigger[held] = 0;
  step(hz);
  move(held, restPose(held, config), 36);
  assert(!w.hands[held].holds);
  const original = live().find(p => p.id === paper[0])!;
  until(() => original.asleep && c.asleep);
  take(camera, original, trigger);
  protect = camera;
  step(hz);
  protect = null;
  trigger[camera] = 0;
  step(hz);
  take(camera, c, squeeze);
  snap();
  step(develop);
  console.log(JSON.stringify({ held, shots, paper, gone, originalSlots, faults: [...faults], live: live().map(p => p.id), charges, pending: w.game.pending }));
  assert.equal(originalSlots[cap + 1], originalSlots[0]);
  assert.equal(slots.made, cap);
  assert.deepEqual(charges, [40]);
  assert.equal(w.game.view!.seats.You.dollars, 160);
  assert.equal(worthOf(moneyOf(w.things, "You")), 16);
  assert.deepEqual([...faults], []);
  assert.equal(shots.length, cap + 2);
  assert.equal(paper.length, shots.length);
  assert.deepEqual(gone, [paper[1], paper[0]]);
  assert.deepEqual(live().map(p => p.id).sort(), paper.slice(2).sort());
  assert.deepEqual(w.shop.prints.map(p => thingOfPrint(w, p)?.id), paper.slice(2));
}, 90_000);
