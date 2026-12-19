// SAL STANDS, LEANS OVER THE FELT AND TAKES THE MONEY HE IS OWED WITH HIS OWN HAND (the lead's B8259, B8265,
// B8272 and B8285, Dec 16, 2026; src/scenes/sal/built/fine.ts, finerig.ts, handsteps.ts; the scheduler in
// src/scenes/sal/puppet/system.ts; the rows in src/scenes/table/owed.ts).
//
// The night: the gag temper.sal.3 (the third thing done to him: the game fines the player one stack). The
// three men are seated from their shipped bodies with the hands' givers registered, and Sal is drawn on
// every tick from the game's `money_spent` to 300 ticks past his take. By ticks, never by seconds.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { drawnTableOf } from "../src/scenes/men/drawntable.tool";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { FINE, FINE_PIVOTS, TAKE_ACTION, canTakeMoney, fineArgs, fineAskOf, fineBendOf, fineHoldAt, fineOwn, fineRoom, fineStepAt, fineStepsOf } from "../src/scenes/sal/built/fine";
import { headDrawnAt } from "../src/scenes/sal/built/headdrawn";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { HOME_PERFORMANCE } from "../src/scenes/sal/built/played";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { STEPS } from "../src/scenes/table/handsteps";
import { holdPointOf } from "../src/scenes/table/cards";
import { pileSpots } from "../src/scenes/table/layout";
import { moneyOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const mm = (m: number): string => (m * 1000).toFixed(1);
const f3 = (v: readonly number[]): string => v.map((n) => n.toFixed(3)).join(", ");
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/** TUNING, this test's own bars. The others are the table's: STEPS.touchMostM (30 mm) and STEPS.stepMostM (60 mm). */
const BARS = {
  /** His hold from the place his step names, and an ankle from where it stood. */
  holdLeftM: 0.001,
  ankleM: 0.002,
  /**
   * NOT A CLEARANCE. His body inside the table AS DRAWN (public/models/table/table.<tier>.glb, read by
   * src/scenes/men/drawntable.tool.ts), at the most. MEASURED: 58.0 mm on the rough body (his jacket's hem)
   * and 64.7 mm on the film body (his trousers' front): as he leans his belly is in the table's edge, under
   * its top. Nothing here says it is wanted; this number only keeps it from growing (the lead is told).
   */
  intoTableM: 0.07,
  /** The slice of where his head is drawn (world.men.Sal.headDrawn) from the drawn head's middle: the bar of tests/scene.sal.head-slice. */
  headSliceM: 0.03,
} as const;

describe("the move's numbers (src/scenes/sal/built/fine.ts)", () => {
  it("its steps, its reach and its refusal are a function of the place alone", () => {
    expect(fineStepsOf(FINE.ticks, K)).toEqual({ steps: 75, touch: 30, letGo: 60 });
    const seat: Vec3 = [-0.0018, 0, -0.8591];
    const fwd: Vec3 = [0, 0, 1];
    const rest = fineRoom(FINE_PIVOTS.holdRest, seat, fwd);
    expect(far(fineOwn(rest, seat, fwd), FINE_PIVOTS.holdRest)).toBeLessThan(1e-9);
    // The lead's first place (B8265), the second pile, and a single stack on the felt: his reach comes to each.
    for (const top of [[-0.33, 0.779, 0.284], [-0.27, 0.785, 0.346], [-0.33, 0.746, 0.286]] as Vec3[]) {
      const bend = fineBendOf(fineOwn(top, seat, fwd));
      expect(bend, `the bend the place ${f3(top)} asks`).not.toBeNull();
      expect(bend!).toBeGreaterThan(0.3);
      expect(bend!).toBeLessThan(1);
      const ask = { kind: "fine" as const, n: 1, top, to: [-0.26, 0.785, -0.283] as Vec3 };
      // On the stack at the touch and over the place at the let go; at rest on the first step and past the last.
      expect(far(fineHoldAt(30, FINE.ticks, K, ask, rest).hold, [top[0], top[1] + FINE.cupM, top[2]])).toBeLessThan(1e-9);
      expect(far(fineHoldAt(60, FINE.ticks, K, ask, rest).hold, [ask.to[0], ask.to[1] + FINE.cupM, ask.to[2]])).toBeLessThan(1e-9);
      expect(fineHoldAt(0, FINE.ticks, K, ask, rest).hold).toEqual(rest);
      expect(fineHoldAt(75, FINE.ticks, K, ask, rest).hold).toEqual(rest);
      // He is seated on the first step and from the hand's way home on; standing at the touch.
      const at = (j: number) => fineStepAt(j, FINE.ticks, K, ask, rest, { at: seat, forward: fwd });
      expect([at(0).up, at(0).bend, at(74).up, at(74).bend, at(30).up, at(30).forward]).toEqual([0, 0, 0, 0, 1, 1]);
      let most = 0;
      for (let j = 1; j <= 75; j++) most = Math.max(most, far(at(j).hold, at(j - 1).hold));
      expect(most, "the longest step of his hold, metres").toBeLessThanOrEqual(STEPS.stepMostM);
    }
    // Past his reach: the far rail, and the player's far side. No take is begun for such a place.
    expect(fineBendOf(fineOwn([0.3, 0.785, 0.3], seat, fwd))).toBeNull();
    expect(fineBendOf(fineOwn([-0.1, 0.785, 0.5], seat, fwd))).toBeNull();
    expect(canTakeMoney([0.3, 0.785, 0.3], seat, fwd)).toBe(false);
    expect(canTakeMoney([-0.1, 0.785, 0.5], seat, fwd)).toBe(false);
    expect(fineAskOf(["fine", 1, 1, 2, 3, 4, 5, 6])).toEqual({ kind: "fine", n: 1, top: [1, 2, 3], to: [4, 5, 6] });
    expect(fineAskOf(["hands.slap.sal"])).toBeNull();
  });
});

// Use the same head, ankle and mesh measurements as in the real night below.
const measuresFor = async (sal: BuiltSal, tier: "rough" | "film") => {
  const table = await drawnTableOf(tier);
  const root = sal.root;
  const bone = (name: string) => root.getObjectByName(name)!;
  const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
  const headOwn = (() => {
    const box = headBoxOf(sal);
    root.updateMatrixWorld(true);
    return sal.head.root.worldToLocal(new THREE.Vector3(box.middleOwn[0], box.middleOwn[1], box.middleOwn[2]).applyMatrix4(sal.body.head.matrixWorld));
  })();
  const ankles = () => [wp(bone("foot_L")), wp(bone("foot_R"))];
  const meshes: THREE.SkinnedMesh[] = [];
  root.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh && o.visible) meshes.push(o as THREE.SkinnedMesh); });
  const v = new THREE.Vector3();
  const every = tier === "rough" ? 1 : 3;
  /** How far a point of his body is inside the table as drawn, at the most (what is within 170 mm of his right hold is his hand on the stack). */
  const intoTable = (hold: Vec3): { m: number; where: string } => {
    let worst = 0;
    let where = "";
    for (const mesh of meshes) {
      const n = mesh.geometry.attributes.position!.count;
      for (let i = 0; i < n; i += every) {
        mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
        if (v.y < 0.6 || v.y > 0.76) continue;
        if (Math.hypot(v.x - hold[0], v.y - hold[1], v.z - hold[2]) < 0.17) continue;
        const d = table.inside(v.x, v.y, v.z);
        if (d > worst) [worst, where] = [d, `${mesh.name} at ${f3([v.x, v.y, v.z])}`];
      }
    }
    return { m: worst, where };
  };
  return { headOwn, ankles, intoTable };
};

// A single night may never choose both piles, or leave one just one stack
// high. Draw the shipped man at both extremes. table.reserve-price checks
// the player's order and the actual transfer without setting a pose.
describe("the two reserve piles at the player's rail", () => {
  it("eases both empty hands at either rail, keeps the carry whole and leaves felt takes alone", () => {
    const seat = { at: [-0.0018, 0, -0.8591] as Vec3, forward: [0, 0, 1] as Vec3 };
    const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
    const { steps, touch, letGo } = fineStepsOf(FINE.ticks, K);
    const at = (top: Vec3, j: number) => fineStepAt(j, FINE.ticks, K,
      { kind: "purchase", n: 1, top, to: holdPointOf("Sal") }, rest, seat);
    for (const { at: [x, z] } of pileSpots("You").slice(2)) {
      const top: Vec3 = [x, 0.809, z];
      for (const j of [1, 2, 3]) {
        for (const k of [j, steps - j]) expect(at(top, k)).toMatchObject({ arm: j / 4, seam: j / 4 });
      }
      for (let j = touch - 1; j <= letGo; j++) {
        const step = at(top, j);
        expect(step.arm).toBe(1);
        expect(step.seam).toBeUndefined();
      }
      expect(at(top, steps)).toMatchObject({ arm: 0, up: 0, hold: rest });
    }
    const felt: Vec3 = [-0.33, 0.779, 0.284];
    expect([1, 2, steps - 2, steps - 1].map(j => at(felt, j).arm)).toEqual([0.5, 1, 1, 0.5]);
    expect(at(felt, 1).seam).toBeUndefined();
  });

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: Sal takes a low or high stack from either reserve without missing or stretching`, async () => {
      await readTheList();
      const seated = await seatThree(tier, true);
      try {
        const sal = seated.men.Sal as unknown as BuiltSal;
        const root = sal.root;
        const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
        const boneAt = (name: string) => wp(root.getObjectByName(name)!);
        sal.stepped = false;
        sal.pose(HOME_PERFORMANCE, 0);
        root.updateMatrixWorld(true);
        const { headOwn, ankles, intoTable } = await measuresFor(sal, tier);
        const seat = { at: wp(root), forward: [0, 0, 1] as Vec3 };
        const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
        const st = fineStepsOf(FINE.ticks, K);
        const to = holdPointOf("Sal");
        const reserves = pileSpots("You").slice(2);
        expect(reserves).toHaveLength(2);
        // Also try each neighbour's gaze and the 3 mm scatter of real piles.
        // The extra turn of his shoulders used to leave his palm 54 mm short.
        const looks = [0, -1, 1];
        for (const { at: [x, z] } of reserves) for (const y of [0.755, 0.821]) for (const look of looks) {
          const top: Vec3 = [x + 0.003 * look, y, z];
          expect(canTakeMoney(top, seat.at, seat.forward)).toBe(true);
          const ask = { kind: "purchase" as const, n: 1, top, to };
          const world = startNight({ preset: "night.later", seed: 22 }).engine.world as World;
          const s = world.men.Sal;
          s.action = TAKE_ACTION;
          s.actionSince = 0;
          s.busyUntil = s.actionUntil = FINE.ticks;
          s.args = fineArgs(ask.kind, ask.n, top, to) as (string | number)[];
          if (look) {
            const point: Vec3 = [look * 0.86, 1.2, 0];
            s.lookPoint = s.lookFromPoint = point;
            s.lookFromShoulders = s.lookFromEyes = null;
            s.lookSince = 0;
          }
          const m = { grip: 0, ankle: 0, table: 0, at: "", head: 0, wrist: 0, left: 0, palm: 0, slice: 0, reach: 0, touch: -1, drop: -1 };
          let prev: { wrist: Vec3; left: Vec3; hold: Vec3; head: Vec3 } | undefined;
          let feet: Vec3[] | undefined;
          // Include the first idle step. A take can be steady until he lets go,
          // yet jump as his empty hands return to the seated pose (B12103).
          for (let j = 0; j <= st.steps; j++) {
            const t = world.tick = j * K;
            if (j === st.steps) {
              s.action = "idle";
              s.actionSince = t;
              s.args = [];
            }
            sal.drawAt(world, t);
            root.updateMatrixWorld(true);
            const wrist = boneAt("hand_R"), head = boneAt("head"), hold = wp(sal.body.holds.R);
            const left = boneAt("hand_L");
            const elbow = boneAt("forearm_R");
            const length = far(boneAt("upper_arm_R"), elbow) + far(elbow, wrist);
            m.reach = Math.max(m.reach, Math.abs(length - FINE_PIVOTS.armM));
            const h = fineStepAt(j, FINE.ticks, K, ask, rest, seat);
            if (h.arm >= 1) m.grip = Math.max(m.grip, far(hold, h.hold));
            if (j === st.touch) m.touch = far(hold, top);
            if (j === st.letGo) m.drop = far(hold, to);
            if (prev) {
              m.head = Math.max(m.head, far(head, prev.head));
              m.wrist = Math.max(m.wrist, far(wrist, prev.wrist));
              m.left = Math.max(m.left, far(left, prev.left));
              m.palm = Math.max(m.palm, far(hold, prev.hold));
            }
            prev = { wrist, left, hold, head };
            const stood = ankles();
            feet ??= stood;
            m.ankle = Math.max(m.ankle, ...feet.map((p, i) => far(p, stood[i]!)));
            const mid = headOwn.clone().applyMatrix4(sal.head.root.matrixWorld);
            m.slice = Math.max(m.slice, far(headDrawnAt(world, t, config, { stepped: false }).p, mid.toArray()));
            const inside = intoTable(hold);
            if (inside.m > m.table) [m.table, m.at] = [inside.m, `step ${j}, ${inside.where}`];
          }
          console.log("RAIL TAKE", tier, top, m);
          expect(m.touch).toBeGreaterThanOrEqual(0);
          expect(m.touch).toBeLessThanOrEqual(STEPS.touchMostM);
          expect(m.drop).toBeGreaterThanOrEqual(0);
          expect(m.drop).toBeLessThanOrEqual(STEPS.touchMostM);
          expect(m.grip).toBeLessThanOrEqual(BARS.holdLeftM);
          expect(m.reach).toBeLessThan(0.0005);
          expect(m.head).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(m.wrist).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(m.left).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(m.palm).toBeLessThanOrEqual(STEPS.stepMostM);
          expect(m.ankle).toBeLessThanOrEqual(BARS.ankleM);
          expect(m.slice).toBeLessThanOrEqual(BARS.headSliceM);
          expect(m.table, m.at).toBeLessThanOrEqual(BARS.intoTableM);
        }
      } finally {
        seated.leave();
      }
    });
  }
});

describe("the gag temper.sal.3: the fine is taken out of the player's pile by Sal's own hand", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: he begins one take when he is free, his palm is on the stack on the tick it changes hands, it rides his hand to his pile, and he is seated again`, async () => {
      await readTheList();
      const seated = await seatThree(tier, true);
      const sal = seated.men.Sal as unknown as BuiltSal;
      // seatThree installs only Sal's fine. The page also animates his subsequent ante.
      const offSal = registerSalHandSteps(sal, config);
      try {
        const root = sal.root;
        const bone = (name: string): THREE.Object3D => root.getObjectByName(name)!;
        const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
        // The pivots the move turns about are the body's own, on the first step of his rest.
        sal.pose(HOME_PERFORMANCE, 0);
        root.updateMatrixWorld(true);
        const own = (o: THREE.Object3D): Vec3 => root.worldToLocal(o.getWorldPosition(new THREE.Vector3())).toArray() as Vec3;
        const pivots: [string, Vec3][] = [["hips", FINE_PIVOTS.hips], ["spine_1", FINE_PIVOTS.spine1], ["spine_2", FINE_PIVOTS.spine2], ["chest", FINE_PIVOTS.chest], ["neck", FINE_PIVOTS.neck], ["shoulder_R", FINE_PIVOTS.collarR], ["upper_arm_R", FINE_PIVOTS.upperArmR]];
        for (const [name, at] of pivots) expect(far(own(bone(name)), at), `${name} in his own axes`).toBeLessThan(0.0005);
        expect(far(own(sal.body.holds.R), FINE_PIVOTS.holdRest)).toBeLessThan(0.0005);
        const hand = own(bone("hand_R"));
        expect(far([FINE_PIVOTS.holdRest[0] - hand[0], FINE_PIVOTS.holdRest[1] - hand[1], FINE_PIVOTS.holdRest[2] - hand[2]], FINE_PIVOTS.holdFromWrist)).toBeLessThan(0.0005);
        const armM = far(wp(bone("upper_arm_R")), wp(bone("forearm_R"))) + far(wp(bone("forearm_R")), wp(bone("hand_R")));
        expect(Math.abs(armM - FINE_PIVOTS.armM)).toBeLessThan(0.0005);
        const { headOwn, ankles, intoTable } = await measuresFor(sal, tier);

        const night = startNight({ preset: presetOfGag("temper.sal.3") });
        const world = night.engine.world as World;
        const you = () => world.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You" && t.where !== "away").length;
        const his = () => world.things.list.filter((t) => t && t.kind === "stack" && t.owner === "Sal" && t.where !== "away").length;
        const ledger = () => [world.game.view!.seats.You.stacks, world.game.view!.seats.Sal.stacks];
        const felt = () => [worthOf(moneyOf(world.things, "You")), worthOf(moneyOf(world.things, "Sal"))];
        let spentAt = -1;
        let had = { you: 0, sal: 0 };
        for (let n = 0; n < 3000 && spentAt < 0; n++) {
          had = { you: you(), sal: his() };
          night.engine.step(1);
          const spent = world.game.happenings.filter((e) => e.kind === "money_spent");
          if (spent.length) {
            expect(spent).toMatchObject([{ tick: world.tick - 1, to: "Sal", what: "fine", stacks: 1, dollars: 10 }]);
            spentAt = world.tick;
          }
        }
        expect(spentAt, "the tick the game's money_spent to Sal is read").toBeGreaterThan(0);
        const paid = [had.you - 1, had.sal + 1];
        const charged = ledger();
        expect([you(), his()]).toEqual([had.you, had.sal]);
        expect(felt()).toEqual([charged[0]! + 1, charged[1]! - 1]);
        // The table's row of what is owed is written on the tick after the game's word is read.
        night.engine.step(1);
        expect(world.things.owed).toMatchObject([{ hand: "Sal", kind: "fine", stacks: 1, spent: spentAt - 1, since: spentAt }]);
        // Nothing has moved on the felt for the game's word alone.
        expect([you(), his()]).toEqual([had.you, had.sal]);

        const starts: { tick: number; action: string; until: number }[] = [];
        let was = world.men.Sal.actionSince;
        let take: { since: number; until: number; ask: NonNullable<ReturnType<typeof fineAskOf>>; before: string } | null = null;
        let taken: { tick: number; thing: Thing; lay: Vec3 } | null = null;
        const heard: number[] = [];
        const playerStacks = () => new Set(world.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You" && t.where !== "away").map((t) => t.id));
        let prior = playerStacks();
        let atEnd: number[] | undefined;
        const antes: number[] = [];
        const m = { wrist: 0, wristAt: 0, head: 0, headAt: 0, holdLeft: 0, ankle: 0, table: 0, tableAt: "", slice: 0, sliceAt: 0, stack: 0, ride: 0, rideAt: 0, atTouch: -1, atLetGo: -1, hips: 0, lastRide: -1 };
        let prev: { wrist: Vec3; head: Vec3; stack: Vec3 | null } | null = null;
        let stood: Vec3[] | null = null;
        const seat = { at: wp(root), forward: [0, 0, 1] as Vec3 };
        const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
        let end = spentAt + 3000;
        for (let n = 0; world.tick < end; n++) {
          if (n > 0) night.engine.step(1);
          const tick = world.tick;
          const s = world.men.Sal;
          if (s.actionSince !== was) {
            starts.push({ tick: s.actionSince, action: s.action, until: s.actionUntil });
            was = s.actionSince;
          }
          for (const h of world.things.happened) if (h.what === "activity" && (h.cue === "money.fine" || h.cue === "money.price")) heard.push(tick - 1);
          if (!take && s.action === TAKE_ACTION) {
            const before = starts.length > 1 ? starts[starts.length - 2]!.action : "";
            take = { since: s.actionSince, until: s.actionUntil, ask: fineAskOf(s.args)!, before };
            end = s.actionUntil + 300;
            // He began it free: nothing of the game going or waiting, and no serve.
            expect([s.queue.length, s.awaits.length, world.shop.serve ?? null]).toEqual([0, 0, null]);
            expect(s.busyUntil).toBe(s.actionUntil);
          }
          // The world is one tick past the step just processed. A take is a receipt on that step only.
          const o = world.things.owedTaken;
          if (o && o.tick === tick - 1) {
            expect(taken, "only one touch changes ownership").toBeNull();
            expect(o).toMatchObject({ n: 1, kind: "fine", to: "Sal", hand: "Sal", spent: spentAt - 1, left: 0 });
            expect(o.things).toHaveLength(1);
            const thing = world.things.list.find((t) => t && t.id === o.things[0])!;
            expect(prior.has(thing.id), "this exact stack was the player's one step ago").toBe(true);
            expect(thing.owner).toBe("Sal");
            expect([you(), his()]).toEqual(paid);
            expect(felt()).toEqual(charged);
            expect(ledger()).toEqual(charged);
            taken = { tick: o.tick, thing, lay: [...o.at] };
          }
          if (!taken) {
            expect([you(), his()], "no early transfer").toEqual([had.you, had.sal]);
            prior = playerStacks();
          }
          if (take && tick === take.until) atEnd = [you(), his()];
          // Keep watching through the following play. The later $10 ante is not a reversal of the fine.
          for (const e of world.game.happenings) {
            if (e.kind === "money_spent") throw new Error("a second spend during the fine");
            if (e.kind === "ante_paid" && (e.seat === "Sal" || e.seat === "You")) {
              expect(e).toMatchObject({ seat: "Sal", stacks: 1, dollars: 10, tick: tick - 1 });
              expect(atEnd).toEqual(paid);
              antes.push(e.tick);
            }
          }
          if (taken) expect([you(), his()], `balances after the touch at step ${tick - 1}`).toEqual([had.you - 1, had.sal + 1 - antes.length]);
          sal.stepped = false;
          sal.drawAt(world, tick);
          root.updateMatrixWorld(true);
          const wrist = wp(bone("hand_R"));
          const head = wp(bone("head"));
          const hold = wp(sal.body.holds.R);
          if (!stood) stood = ankles();
          const stack = taken ? (drawnOnMove(world, taken.thing, tick)?.p ?? taken.thing.p) : null;
          if (prev) {
            const d = far(wrist, prev.wrist);
            if (d > m.wrist) [m.wrist, m.wristAt] = [d, tick];
            const dh = far(head, prev.head);
            if (dh > m.head) [m.head, m.headAt] = [dh, tick];
            if (stack && prev.stack) m.stack = Math.max(m.stack, far(stack, prev.stack));
          }
          prev = { wrist, head, stack: stack ? [stack[0], stack[1], stack[2]] : null };
          // The slice of where his head is drawn, against the drawn head's middle.
          const slice = world.men.Sal.headDrawn?.p;
          if (slice) {
            const mid = headOwn.clone().applyMatrix4(sal.head.root.matrixWorld);
            const d = far(slice, [mid.x, mid.y, mid.z]);
            if (d > m.slice) [m.slice, m.sliceAt] = [d, tick];
          }
          if (take && tick >= take.since && tick < take.until) {
            const j = Math.floor((tick - take.since) / K);
            const step = fineStepAt(j, take.until - take.since, K, take.ask, rest, seat);
            if (step.arm >= 1) m.holdLeft = Math.max(m.holdLeft, far(hold, step.hold));
            const feet = ankles();
            m.ankle = Math.max(m.ankle, far(feet[0]!, stood[0]!), far(feet[1]!, stood[1]!));
            if ((tick - take.since) % K === 0) {
              const t = intoTable(hold);
              if (t.m > m.table) [m.table, m.tableAt] = [t.m, `step ${j}, ${t.where}`];
            }
            const st = fineStepsOf(take.until - take.since, K);
            if (tick === take.since + st.touch * K) m.atTouch = far(hold, [take.ask.top[0], take.ask.top[1], take.ask.top[2]]);
            if (tick === take.since + st.letGo * K) m.atLetGo = far(hold, [take.ask.to[0], take.ask.to[1], take.ask.to[2]]);
            // The stack rides his hand: from the tick after it changed hands to the let go it is drawn at his hold.
            if (taken && stack && tick > taken.tick && tick <= take.since + st.letGo * K) {
              const d = far(stack, hold);
              if (d > m.ride) [m.ride, m.rideAt] = [d, tick];
              m.lastRide = tick;
            }
          } else {
            m.hips = Math.max(m.hips, far(own(bone("hips")), FINE_PIVOTS.hips));
          }
        }
        expect(take, "his take").not.toBeNull();
        expect(taken, "the table's take").not.toBeNull();
        const st = fineStepsOf(take!.until - take!.since, K);
        const inTake = starts.filter((x) => x.tick > take!.since && x.tick < take!.until);
        console.log(
          `MEASURED ${tier}, temper.sal.3: money_spent read on tick ${spentAt}; he was in "${take!.before}" and began "${TAKE_ACTION}" on ${take!.since} (${take!.since - spentAt} ticks after), to ${take!.until}; ` +
            `the stack ${taken!.thing.id} at (${f3(taken!.lay)}) changed hands on tick ${taken!.tick} (his touch ${take!.since + st.touch * K}), money.fine said on ${heard.join(", ")}; ` +
            `his hold ${mm(m.atTouch)} mm from the stack's middle at the touch and ${mm(m.atLetGo)} mm from its place at the let go; ` +
            `the stack drawn ${mm(m.ride)} mm from his hold at the most while it rides (tick ${m.rideAt}), its longest step ${mm(m.stack)} mm; ` +
            `his wrist's longest step ${mm(m.wrist)} mm (tick ${m.wristAt}), his head's ${mm(m.head)} mm (tick ${m.headAt}); hold from its step's place ${mm(m.holdLeft)} mm; an ankle ${mm(m.ankle)} mm; ` +
            `into the table ${mm(m.table)} mm (${m.tableAt}); the head's slice from the drawn head ${mm(m.slice)} mm at the most (tick ${m.sliceAt}); out of the take his pelvis ${mm(m.hips)} mm from its seat; ` +
            `loose stacks You/Sal: ${had.you}/${had.sal} before, ${paid.join("/")} at touch, ${atEnd?.join("/")} at take end, ${you()}/${his()} after Sal's ante t${antes.join(",")}.`,
        );
        // One take, begun after what he was doing, played whole.
        expect(starts.filter((x) => x.action === TAKE_ACTION).length).toBe(1);
        expect(take!.until - take!.since).toBe(FINE.ticks);
        expect(inTake, "starts of his inside the take").toEqual([]);
        // The money changes hands on the tick of his touch, once, and is said once.
        expect(taken!.tick).toBe(take!.since + st.touch * K);
        expect(heard).toEqual([taken!.tick]);
        expect(world.things.owed ?? []).toEqual([]);
        expect(atEnd).toEqual(paid);
        expect(antes, "Sal paid his own ante exactly once").toHaveLength(1);
        expect(antes[0]).toBeGreaterThan(take!.until);
        expect(felt()).toEqual(ledger());
        expect(ledger()).toEqual([charged[0], charged[1]! - 1]);
        expect(taken!.thing.owner).toBe("Sal");
        // His palm is there.
        expect(m.atTouch).toBeLessThanOrEqual(STEPS.touchMostM);
        expect(m.atLetGo).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(m.holdLeft).toBeLessThanOrEqual(BARS.holdLeftM);
        expect(m.ride, "the stack from his hold while it rides, metres").toBeLessThanOrEqual(STEPS.touchMostM);
        expect(m.stack).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
        // His body: no step over the hands' bar, his feet where they stood, clear of the table, seated before and after.
        expect(m.wrist).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(m.head).toBeLessThanOrEqual(STEPS.stepMostM);
        expect(m.ankle).toBeLessThanOrEqual(BARS.ankleM);
        expect(m.table).toBeLessThanOrEqual(BARS.intoTableM);
        expect(m.hips).toBeLessThanOrEqual(0.03);
        expect(m.slice).toBeLessThanOrEqual(BARS.headSliceM);
      } finally {
        offSal();
        seated.leave();
      }
    });
  }
});
