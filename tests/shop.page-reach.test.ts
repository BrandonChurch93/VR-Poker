import { readTheList } from "../src/sound/testing/listread";
import { beforeAll } from "vitest";
beforeAll(async () => {
  console.log((await readTheList()).said);
});
import { headsetSource } from "../src/core/headset";
import { stillInputs, type Pose } from "../src/core/world";
import { graspPose, restPose, carryPose } from "../src/hands/poses";
import { lerp3, qSlerp } from "../src/hands/math";
import { CUTTER_REACH_M, TOUCH_AGAIN_SECONDS } from "../src/shop/hears";
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, norm, qAxis, rot, scale, sub } from "../src/hands/math";
import { HAND as SKIN, handPoints } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { BOUND } from "../src/hands/reach";
import { shoulderOf } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { grabbable, gripPointOf, HAND, reachOf } from "../src/scenes/table/queries";
const onAMan = (e: string) => e.startsWith("hands.") || e.startsWith("use.");
// Same left-controller arc as shop.by-hands, with the shipped voices. Earlier, the pot is nearer.
it.each(["blocked", "clear"])(
  "Sal's card on the page: %s",
  (phase) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world,
      hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    night.setSource(hands);
    world.hands.autoplay = true;
    night.engine.step(4700);
    if (phase === "clear")
      while (world.tick < 5600 && world.things.list.some((t) => t.data.spot === "pot" && t.where === "table")) night.engine.step(1);
    world.hands.autoplay = false;
    const card = world.things.list.find((t) => t.id === "card.5")!;
    expect(card).toMatchObject({ owner: "Sal", where: "table", heldBy: null });
    const start = world.tick,
      before = night.set.shop.dispatchedEvents().length;
    const head = world.hands.head.p,
      wrist = world.hands.left.wrist.p,
      shoulder = shoulderOf("left", config);
    const direction = norm(sub(add(card.p, [-0.028, 0.031, 0.044]), shoulder));
    const q = qAxis([0, 1, 0], -0.09);
    night.setSource({
      name: "controllers",
      at(tick, w) {
        const inputs = hands.at(tick, w);
        const i = tick - start,
          u = Math.min(1, i / 64, (160 - i) / 64);
        inputs.head = { ...inputs.head, p: add(head, scale(direction, 0.4495 * u)) };
        const p = add(scale(wrist, 1 - u), scale(add(shoulder, scale(direction, 1.009)), u));
        p[1] += 0.09 * Math.sin(Math.PI * u);
        const grip = { p: sub(p, rot(q, GRIP_TO_WRIST)), q };
        inputs.hands.left = controllerHand("left", { grip, trigger: i >= 72 && i < 85 ? 1 : 0, squeeze: 0 }, inputs.hands.left);
        return inputs;
      },
    });
    const rows: string[] = [];
    let arm = 0,
      lean = 0,
      clearance = Infinity,
      gap = Infinity;
    for (let i = 0; i <= 160; i++) {
      night.engine.step(1);
      const h = world.hands.left,
        by = sub(world.hands.head.p, head);
      expect(h.holds).toBeNull();
      arm = Math.max(arm, dist(h.wrist.p, add(shoulder, by)));
      lean = Math.max(lean, dist(world.hands.head.p, head));
      const pts = handPoints("left", h.wrist, h.pinch, h.curl, world.hands.more.left.around ?? 0);
      const pot = world.things.list.filter((t) => t.where === "table" && t.data.spot === "pot");
      const check = (p: Vec3, r: number) => {
        clearance = Math.min(clearance, p[1] - TABLE.feltY - r);
        for (const t of pot) clearance = Math.min(clearance, reachOf(t, p) - r);
        for (const b of tablePort.solids(world)) if (b.kind === "ball") clearance = Math.min(clearance, dist(p, b.c) - b.r - r);
      };
      check(pts.wrist, SKIN.wristRadius);
      for (const p of pts.knuckles) check(p, SKIN.knuckleRadius);
      for (const p of pts.tips) check(p, SKIN.tipRadius);
      if (world.hands.more.left.closedAt === world.tick - 1) {
        const at = gripPointOf(h.wrist),
          first = grabbable(world.things, at)[0]!;
        gap = reachOf(card, at);
        expect(card).toMatchObject({ owner: "Sal", where: "table", heldBy: null });
        if (phase === "blocked") {
          expect(first.id).toMatch(/^stack\./);
          expect(first.distance).toBeLessThan(gap);
        } else expect(first.id).toBe(card.id);
        console.log("Page close", world.tick - 1, first, gap);
      }
      for (const row of world.things.happened)
        if (row.what === "grabbed") {
          expect(world.hands.more.left.closedAt).toBe(world.tick - 1);
          expect(card).toMatchObject({ owner: "Sal", where: "table", heldBy: null });
          expect(grabbable(world.things, gripPointOf(h.wrist))[0]?.id).toBe(card.id);
          gap = reachOf(card, gripPointOf(h.wrist));
          rows.push(`${row.id} on ${row.on}`);
        }
    }
    console.log("MEASURED Sal's card, metres:", { arm, lean, clearance, gap, rows });
    expect(arm).toBeLessThanOrEqual(BOUND.armM);
    expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
    expect(clearance).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(HAND.grabRadiusM);
    expect(rows).toEqual(phase === "blocked" ? [] : ["card.5 on Sal"]);
    expect(
      night.set.shop
        .dispatchedEvents()
        .slice(before)
        .map((e) => e.event)
        .filter((e) => e.startsWith("hands.grab.")),
    ).toEqual(phase === "blocked" ? [] : ["hands.grab.cards.sal"]);
  },
  120_000,
);

it("left controller takes the cutter and returns to Vince’s withdrawn hand before cooldown: one event", () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night,
    w = engine.world,
    init = stillInputs(0, config);
  const shoulder = shoulderOf("left", config),
    right = restPose("right", config);
  let pose: Pose = restPose("left", config),
    by: Vec3 = [0, 0, 0],
    squeeze = 0;
  const ctl = ({ p, q }: Pose, s: number) => ({ joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: s });
  night.setSource(
    headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, by) }, left: ctl(pose, squeeze), right: ctl(right, 0) }), init),
  );
  engine.step(30);
  const id = "cigar_cutter",
    c = w.things.list.find((t) => t.id === id)!,
    shape = tablePort.shape(w, id)!;
  let arm = 0,
    lean = 0,
    min = Infinity,
    near = false;
  const inAt: number[] = [],
    outAt: number[] = [];
  const move = (to: Pose, n: number) => {
    const from = pose,
      start = by,
      dir = sub(to.p, shoulder);
    const body = scale(norm(dir), Math.max(0, dist(to.p, shoulder) - 0.52));
    for (let i = 1; i <= n; i++) {
      by = lerp3(start, body, i / n);
      pose = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      engine.step(1);
      arm = Math.max(arm, dist(w.hands.left.wrist.p, add(shoulder, sub(w.hands.head.p, init.head.p))));
      lean = Math.max(lean, dist(w.hands.head.p, init.head.p));
      if (w.hands.left.holds !== id) continue;
      const gap = dist(c.p, w.men.Vince.handR!);
      expect(c.heldBy).toBe("left");
      min = Math.min(min, gap);
      if (near !== gap <= CUTTER_REACH_M) {
        near = !near;
        (near ? inAt : outAt).push(w.tick);
      }
    }
  };
  const g = graspPose("left", config, shape);
  move({ ...g, p: add(g.p, [0, 0.13, 0]) }, 70);
  move(g, 18);
  squeeze = 1;
  move(g, 24);
  expect(w.hands.left.holds).toBe(id);
  move({ ...g, p: add(g.p, [0, 0.18, 0]) }, 24);
  move(carryPose("left", config, shape, [-0.17, 1.01, 0.51]), 72);
  move(pose, 100);

  const at = (dy: number) => carryPose("left", config, shape, add(w.men.Vince.handR!, [0, dy, 0.028]));
  move(at(0.17), 52);
  move(at(0.045), 16);
  move(at(0.17), 12);
  move(pose, 8); // He draws back. Aim again at his current hand, not the old point.
  move(at(0.045), 12);
  move(at(0.17), 12);
  const heard = night.set.shop.dispatchedEvents().filter((e) => onAMan(e.event));
  console.log("TRIAL", JSON.stringify({ arm, lean, min, inAt, outAt, heard, hand: w.men.Vince.handR, actual: c.p }));
  expect(w.hands.left.holds).toBe(id);
  expect(arm).toBeLessThanOrEqual(BOUND.armM);
  expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(inAt).toHaveLength(2);
  expect(outAt).toHaveLength(2);
  expect(heard[0]?.raisedTick).toBe(inAt[0]! - 1);
  expect(inAt[1]! - outAt[0]!).toBeLessThan(TOUCH_AGAIN_SECONDS * config.clock.tickHz);
  expect(heard.map((e) => e.event)).toEqual(["hands.cutter.vince"]);
});
