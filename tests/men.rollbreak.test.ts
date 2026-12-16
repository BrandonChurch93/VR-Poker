// SAL'S HAND ON A ROLL THE GAME BREAKS (his action "break a roll"; the lead's B8695 and B8717, Dec 16, 2026:
// "Prioritize a real hold at the roll in built geometry").
//
// The table stamps the roll as his move "roll_in" and each stack of its change as "change_out" (the table's
// builder's half, table/handsteps.ts on his branch); src/scenes/sal/built/rollbreak.ts gives the steps of his
// hand for both and lays his arm by them. Rows here:
//   - the plan's ticks are his script's own shares of the action; nothing of the game is asked to move
//   - the giver: a roll his seated arm reaches is in his hand from the grab to the tick at his money; a roll it
//     does not reach has NO steps (null: the table sends it alone and says so), its change is in his hand all the same
//   - the change stands as one pillar in his hand, the first to go the lowest, and is moving at the let go
//   - the plan read from the stamps alone, and its end
//   - AS DRAWN, where the table on this tree stamps a broken roll (the join with the table's builder's branch;
//     skipped where it does not): seed 5 by the hands' own push, the roll broken on tick 21476. On every tick
//     of both grips a bone of his right hand is within 60 mm of the piece as the table draws it.
// What is NOT here: closed fingers (the hand is laid as the slide back's is), the roll seen going into a pocket,
// a roll at the player's own place (-165, 292 mm: not reached from his seat), a headset.
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, Vec3 } from "../src/core/world";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { CHANGE_OUT, ROLL_BREAK, ROLL_BREAK_ACTION, ROLL_IN, rollBreakHoldAt, rollBreakHoldIn, rollBreakHoldOnRoll, rollBreakHoldOut, rollBreakIn, rollBreakInHand, rollBreakReaches, rollBreakRoad, rollBreakStepsOf, rollBreakTicks } from "../src/scenes/sal/built/rollbreak";
import { slideBackEnd } from "../src/scenes/sal/built/slideback";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";
import * as tableSteps from "../src/scenes/table/handsteps";
import type { HandMove } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const SINCE = 21480;
const UNTIL = 21532;
/** The roll where the player's push left it, seed 5 by hands (MEASURED), and at the player's own place. */
const PUSHED: Vec3 = [-0.115, 0.773, 0.04];
const HOME: Vec3 = [-0.165, 0.773, 0.292];

/** A move as the table makes it for a piece of a broken roll, made by hand. */
const move = (kind: string, thingKind: string, from: Vec3, nth = 0, of = 1, more: Partial<HandMove> = {}): HandMove =>
  ({ seat: "Sal", kind, thing: `${thingKind}.You.${nth}`, thingKind, first: SINCE - 3, nth, of, from, to: [0, 0.767, -0.499], action: ROLL_BREAK_ACTION, variant: 0, actionSince: SINCE, actionUntil: UNTIL, cutAt: null, ...more }) as unknown as HandMove;

/** A thing as the table stamps it for a piece of a broken roll, made by hand. */
const stamped = (id: string, kind: "roll" | "stack", mvKind: string, from: Vec3, nth: number, of: number, more: Record<string, unknown> = {}): Thing =>
  ({ id, kind, p: [...from], q: [0, 0, 0, 1], where: "table", heldBy: null, owner: "You", data: { mvSeat: "Sal", mvKind, mvFirst: SINCE - 3, mvNth: nth, mvOf: of, mvFx: from[0], mvFy: from[1], mvFz: from[2], mvAction: ROLL_BREAK_ACTION, mvVariant: 0, mvSince: SINCE, mvUntil: UNTIL, mvCut: null, ...more } }) as unknown as Thing;

describe("the plan of Sal's hand for a roll the game breaks, from the move and the stamps alone", () => {
  test("its ticks are his script's shares of the action", () => {
    const keys = (ACTIONS as unknown as Record<string, { keys: () => { at: number; mark?: string }[] }>)[ROLL_BREAK_ACTION]!.keys();
    expect(keys.map((k) => k.at), "the script's keys").toEqual([ROLL_BREAK.grabAt, ROLL_BREAK.moneyAt, ROLL_BREAK.releaseAt]);
    expect([keys[0]!.mark, keys[2]!.mark]).toEqual(["grab", "release"]);
    expect(rollBreakTicks(SINCE, UNTIL)).toEqual({ grab: SINCE + 16, money: SINCE + 29, release: SINCE + 43 });
    // In order on the shortest action there is.
    const short = rollBreakTicks(100, 101);
    expect(short.grab < short.money && short.money < short.release).toBe(true);
  });

  test("a roll his seated arm reaches is in his hand from the grab to the tick at his money; one it does not reach has no steps", () => {
    expect(rollBreakReaches(PUSHED), "the pushed roll").toBe(true);
    expect(rollBreakReaches(HOME), "the roll at the player's own place").toBe(false);
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", HOME)), "no steps: the table sends it alone").toBeNull();
    const s = rollBreakStepsOf(move(ROLL_IN, "roll", PUSHED))!;
    expect([s.touch, s.letGo]).toEqual([SINCE + 16, SINCE + 29]);
    // The hold is not ON the roll (his arm does not reach that): short of its middle on his arm's line, over it.
    const on = s.holdAt(s.touch);
    expect(on).toEqual(rollBreakHoldOnRoll(PUSHED));
    expect(Math.hypot(on[0] - PUSHED[0], on[2] - PUSHED[2])).toBeCloseTo(ROLL_BREAK.gripBeforeM, 6);
    expect(on[1] - PUSHED[1]).toBeCloseTo(ROLL_BREAK.gripOverM, 6);
    expect(s.holdAt(s.letGo)).toEqual(rollBreakHoldIn());
    let most = 0;
    for (let t = s.touch + 1; t <= s.letGo; t++) most = Math.max(most, dist(s.holdAt(t), s.holdAt(t - 1)));
    expect(most, "the hold's longest step with the roll").toBeLessThanOrEqual(tableSteps.STEPS.stepMostM);
    expect(dist(s.holdAt(s.letGo), s.holdAt(s.touch)), "the roll is carried").toBeGreaterThan(0.003);
    // Another move, another action, an action with no end: not his roll break.
    expect(rollBreakStepsOf(move("take_back", "stack", PUSHED))).toBeNull();
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", PUSHED, 0, 1, { action: "slide stacks back" }))).toBeNull();
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", PUSHED, 0, 1, { actionUntil: undefined }))).toBeNull();
  });

  test("the change is one pillar in his hand, the first to go the lowest, moving at the let go; also where the roll was not reached", () => {
    const high = kindOf("stack").size[1];
    const from: Vec3 = [0, 0.94, -0.499];
    const steps = [0, 1, 2, 3, 4].map((nth) => rollBreakStepsOf(move(CHANGE_OUT, "stack", from, nth, 5, { fromHand: true }))!);
    for (const s of steps) expect([s.touch, s.letGo]).toEqual([SINCE + 29, SINCE + 43]);
    for (const tick of [SINCE + 29, SINCE + 36, SINCE + 43]) {
      const at = steps.map((s) => s.holdAt(tick));
      for (let n = 1; n < 5; n++) {
        expect(at[n]![1] - at[n - 1]![1], `stack ${n} over stack ${n - 1} on ${tick}`).toBeCloseTo(high, 6);
        expect(Math.hypot(at[n]![0] - at[0]![0], at[n]![2] - at[0]![2])).toBeLessThan(1e-9);
      }
      // No stack under the felt, the hold over the pillar's top.
      expect(at[0]![1] - high / 2).toBeGreaterThan(TABLE.feltY);
      const hold = rollBreakHoldAt({ touch: SINCE + 16, money: SINCE + 29, letGo: SINCE + 43, lay: null, of: 5, road: rollBreakRoad(null) }, tick);
      expect(hold[1] - (at[4]![1] + high / 2)).toBeCloseTo(ROLL_BREAK.pillarTopUnderM, 6);
    }
    expect(rollBreakInHand(0, 5)[1]).toBeLessThan(rollBreakInHand(4, 5)[1]);
    expect(rollBreakHoldOut(5)[1] - TABLE.feltY, "the hold at the let go, over the felt").toBeGreaterThanOrEqual(ROLL_BREAK.holdLeastOverFeltM - 1e-9);
    const low = steps[0]!;
    let most = 0;
    for (let t = low.touch + 1; t <= low.letGo; t++) most = Math.max(most, dist(low.holdAt(t), low.holdAt(t - 1)));
    expect(most, "a stack's longest step in his hand").toBeLessThanOrEqual(tableSteps.STEPS.stepMostM);
    // The lead's B8625: moving on the last tick of the touch, along the road to the player's money.
    const road = rollBreakRoad(null);
    const last = [low.holdAt(low.letGo)[0] - low.holdAt(low.letGo - 1)[0], low.holdAt(low.letGo)[2] - low.holdAt(low.letGo - 1)[2]];
    expect(last[0] * road[0] + last[1] * road[1], "the way of the last tick in his hand, along the road").toBeGreaterThan(0.005);
    // The roll's own reach does not change the change's steps.
    expect(rollBreakStepsOf(move(CHANGE_OUT, "roll", from, 0, 5)), "a thing that is no stack").toBeNull();
  });

  test("the plan is read from the stamps alone: its ticks, the roll where it lay, the count; before, cut, unreached and run out", () => {
    const roll = stamped("roll.You.0", "roll", ROLL_IN, PUSHED, 0, 1);
    const change = [0, 1, 2, 3, 4].map((n) => stamped(`stack.You.${15 + n}`, "stack", CHANGE_OUT, [0, 0.94, -0.499], n, 5, { mvFromHand: true }));
    const b = rollBreakIn([roll, ...change], SINCE + 1)!;
    expect(b, "a stamped roll and its change").not.toBeNull();
    expect([b.since, b.until, b.touch, b.money, b.letGo, b.of, b.side]).toEqual([SINCE, UNTIL, SINCE + 16, SINCE + 29, SINCE + 43, 5, "R"]);
    expect(b.lay).toEqual(PUSHED);
    expect(rollBreakIn([roll, ...change], SINCE - 1), "before his action").toBeNull();
    // The roll gone out of the game: the change still says the plan.
    expect(rollBreakIn(change, SINCE + 30)?.letGo).toBe(SINCE + 43);
    expect(rollBreakIn(change, slideBackEnd(b) - 1), "its last tick").not.toBeNull();
    expect(rollBreakIn(change, slideBackEnd(b)), "run out").toBeNull();
    // A roll at the player's own place: no place of the roll in the plan, the hand goes for the change.
    const far = rollBreakIn([stamped("roll.You.0", "roll", ROLL_IN, HOME, 0, 1), ...change], SINCE + 1)!;
    expect(far.lay).toBeNull();
    expect(rollBreakHoldAt(far, far.touch)).toEqual(rollBreakHoldIn());
    // An action cut before the release: he lets go there.
    const cut = change.map((t) => ({ ...t, data: { ...t.data, mvCut: SINCE + 35 } }) as Thing);
    expect(rollBreakIn(cut, SINCE + 30)?.letGo).toBe(SINCE + 35);
    // Another man's, another action's, a piece that goes alone: no plan.
    expect(rollBreakIn([stamped("roll.You.0", "roll", ROLL_IN, PUSHED, 0, 1, { mvSeat: "Vince" })], SINCE + 1)).toBeNull();
    expect(rollBreakIn([stamped("roll.You.0", "roll", ROLL_IN, PUSHED, 0, 1, { mvAction: "slide stacks back" })], SINCE + 1)).toBeNull();
    expect(rollBreakIn([stamped("roll.You.0", "roll", ROLL_IN, PUSHED, 0, 1, { mvAlone: true })], SINCE + 1)).toBeNull();
  });
});

/** Whether the table on this tree stamps a broken roll as his move (the table's builder's half). */
const TABLE_STAMPS_ROLLS = "ROLL_ACTION" in (tableSteps as Record<string, unknown>);

describe("Sal's right hand on the roll and on its change, as drawn (seed 5, by the hands' own push, rough)", () => {
  test.runIf(TABLE_STAMPS_ROLLS)("on every tick of both grips a bone of his hand is within 60 mm of the piece as the table draws it; the game's ticks are as they were", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    try {
      const engine = createEngine({ seed: 5, systems: makeSystems({ playerByHands: true }).systems });
      let pushed = false;
      engine.setSource(
        playerHands(config, tablePort, engine.ctx.random, {
          override: (step: { what: string }, view: { round: string; handNumber: number; toCallStacks: number; betStacks: number }, tries: number) => {
            if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
            pushed = true;
            return { do: "push_stacks", stacks: view.betStacks + 3 };
          },
        } as never) as never,
      );
      const world = engine.world as unknown as { tick: number; men: { Sal: { action: string; actionSince: number; actionUntil: number } }; things: { list: Thing[] } };
      const sal = seated.men.Sal as unknown as { root: THREE.Object3D; body: { holds: { R: THREE.Object3D } }; drawAt: (w: unknown, t: number) => unknown };
      const bones: THREE.Object3D[] = [];
      seated.bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
      const v = new THREE.Vector3();
      let since = -1;
      let until = -1;
      const rows = new Map<string, { kind: string; touch: number; letGo: number; ticks: number; boneMost: number; holdMost: number; first: Vec3 | null; last: Vec3 | null }>();
      const same: number[] = [];
      for (let n = 0; n < 22000; n++) {
        engine.step(1);
        const s = world.men.Sal;
        if (since < 0 && s.action === ROLL_BREAK_ACTION) { since = s.actionSince; until = s.actionUntil; }
        if (since < 0) continue;
        if (world.tick > until) break;
        const pieces = world.things.list.filter((t) => t && t.data?.mvSeat === "Sal" && (t.data?.mvKind === ROLL_IN || t.data?.mvKind === CHANGE_OUT) && t.data?.mvSince === since);
        if (pieces.length === 0) continue;
        sal.drawAt(world, world.tick);
        sal.root.updateMatrixWorld(true);
        const hold = sal.body.holds.R.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
        const b = rollBreakIn(world.things.list, world.tick);
        for (const t of pieces) {
          const sm = stepsOnMove(world.things.list as never, t as never);
          if (!sm || sm.alone || world.tick < sm.steps.touch || world.tick > sm.steps.letGo) continue;
          const d = drawnOnMove(world as never, t as never, world.tick) as { p: Vec3 } | null;
          const at = d ? d.p : t.p;
          let bone = Infinity;
          for (const o of bones) bone = Math.min(bone, dist(o.getWorldPosition(v).toArray(), at));
          const row = rows.get(t.id) ?? { kind: String(t.data.mvKind), touch: sm.steps.touch, letGo: sm.steps.letGo, ticks: 0, boneMost: 0, holdMost: 0, first: null, last: null };
          row.ticks++;
          row.boneMost = Math.max(row.boneMost, bone);
          if (b) row.holdMost = Math.max(row.holdMost, dist(hold, rollBreakHoldAt(b, world.tick)));
          row.first ??= [at[0]!, at[1]!, at[2]!];
          row.last = [at[0]!, at[1]!, at[2]!];
          rows.set(t.id, row);
        }
        // The same tick drawn again: the same hand.
        if (world.tick === since + 16 || world.tick === since + 36) {
          sal.drawAt(world, world.tick);
          sal.root.updateMatrixWorld(true);
          same.push(dist(hold, sal.body.holds.R.getWorldPosition(new THREE.Vector3()).toArray()));
        }
      }
      // The game's own ticks (MEASURED before this file was written, the table's builder's run and this one's).
      expect([since, until], "his action's ticks").toEqual([SINCE, UNTIL]);
      const all = [...rows.entries()];
      for (const [id, r] of all) console.log(`MEASURED ${id} ${r.kind}: touch +${r.touch - since}, let go +${r.letGo - since}, ${r.ticks} ticks in the grip, nearest bone most ${(r.boneMost * 1000).toFixed(1)} mm, drawn hold from the plan's most ${(r.holdMost * 1000).toFixed(1)} mm, carried ${(dist(r.first!, r.last!) * 1000).toFixed(1)} mm`);
      expect(all.filter(([, r]) => r.kind === ROLL_IN).length, "the roll with his hand's steps").toBe(1);
      expect(all.filter(([, r]) => r.kind === CHANGE_OUT).length, "the stacks of its change with his hand's steps").toBe(5);
      for (const [id, r] of all) {
        expect(r.ticks, `${id}: ticks in the grip`).toBe(r.letGo - r.touch + 1);
        expect(r.boneMost, `${id}: a bone of his right hand within 60 mm on every tick of the grip`).toBeLessThanOrEqual(0.06);
        expect(r.holdMost, `${id}: his drawn hold from the plan's`).toBeLessThanOrEqual(0.02);
        expect(dist(r.first!, r.last!), `${id}: carried in the grip`).toBeGreaterThan(0.003);
      }
      expect(same, "the same tick drawn twice").toEqual([0, 0]);
    } finally {
      off();
      seated.leave();
    }
  }, 240_000);
});
