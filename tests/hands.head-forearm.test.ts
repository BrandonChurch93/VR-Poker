// THE PLAYER'S FOREARM AND A MAN'S HEAD (the lead's B3173 (3), Dec 7, 2026).
//
// WHY: the hands' step keeps the hand's own points out of a man's head (src/hands/system.ts, keepOut: the palm and
// the fingers, given from the wrist). The forearm is not among them: with the hand past a man's head the sleeve is
// drawn from the wrist toward the player's elbow (src/hands/sleeve.ts, armAimDrawn) and nothing holds it out. STATED
// by the table (9:09 PM and 9:18 PM MT, his 17 stills from the seat, tier rough): on a night that carries the whiskey
// bottle through the place of Sal's head the bottle goes round his head and the player's forearm is drawn through his
// face. STATED by reader mo2 on sheet m105: with the hand at Sal's crown the cuff's lower part and the whole sleeve
// are hidden by the head in three views.
//
// THE NIGHT is the table's, written out here because his preset is a scratch that is not on any branch
// (src/capture/scratchbottle.ts of his local 86d7002f, mailed as a patch): the first night, seed 2, 570 ticks, the
// made-up right hand goes to the whiskey bottle in 40 ticks, holds it (pinch 1, the wrist's turn [0, 0, 0, 1], the
// grip [0, -0.02, -0.08] from the bottle), carries it in 100 ticks to A, rests 80, A to B in 35 ticks (20 mm a tick),
// rests 36, B to A in 35, rests 36, A to B in 9 ticks (78 mm a tick), rests 70, B to A in 9, rests. A and B are
// 0.35 m to either side in x of the point (0.045, 1.175, -0.648). His script waits for world.men.Sal.headDrawn before
// it sets that point; here the point is set whether or not the tree writes headDrawn.
//
// HELD HERE, red by name until the forearm is kept out. On every tick the forearm's middle line as it is drawn
// (armAimDrawn's forearm from the wrist as the world has it and the seven wrists before, no lean of the player's head;
// 0.04 m to SLEEVE.forearmM from the wrist, a point each 10 mm) is asked against the solid the hands hold for Sal's
// head (the ellipsoid where it carries q and half, else the ball). The row holds that on no tick a point of that line
// is inside the solid. The line alone is asked, not the sleeve's thickness: a forearm that passes the row can still
// touch the head with its cloth; beside each row is printed, not held, on how many ticks the line is within 0.04 m
// of the solid's skin (a stand-in for the sleeve's half thickness, not measured on the cloth).
//
// A SECOND ROW, the hands' own: night.later, seed 1987, the open right hand led in 20 ticks to 30 mm inside the skin
// of that solid at the crown and held 400 ticks (as tests/hands.head-drawn.test.ts and head_press.mjs lead it).
// STATED by reader mo2 on sheet m107 (9:21 PM MT), column 3, from the seat: "a blue sleeve shows through the man's
// face, from beside his nose down over mouth and chin".
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Inputs, type InputSource, type Vec3, type World } from "../src/core/world";
import { qConj, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { SLEEVE, armAimDrawn, type ArmPose } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

type Ball = Extract<Solid, { kind: "ball" }>;
const TICKS = 570;
const BOTTLE = "whiskey_bottle";
const T = { take: 40, toA: 100, rest: 36, span: 0.7 };
const GRIP: Vec3 = [0, -0.02, -0.08];
const MID: Vec3 = [0.045, 1.175, -0.648];
/** The table's made-up hands for this night (his src/capture/scratchbottle.ts, line for line but for the wait on headDrawn). */
const bottleHands = (startTick: number): InputSource => {
  let from: Vec3 | null = null;
  let grip: Vec3 | null = null;
  const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const ease = (u: number) => u * u * (3 - 2 * u);
  return {
    name: "scripted",
    at(tick: number, world: Readonly<World>): Inputs {
      const inputs = stillInputs(tick, config);
      const k = tick - startTick;
      const hand = inputs.hands.right;
      if (!from) from = [hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]];
      const b = world.things.list.find((t) => t && t.id === BOTTLE);
      if (!grip && b) grip = [b.p[0] - GRIP[0], b.p[1] - GRIP[1], b.p[2] - GRIP[2]];
      let p: Vec3 = from;
      let holds: string | null = null;
      if (k < T.take) p = lerp(from, grip ?? from, ease(Math.min(1, k / (T.take - 10))));
      else if (grip) {
        holds = BOTTLE;
        const A: Vec3 = [MID[0] - T.span / 2 - GRIP[0], MID[1] - GRIP[1], MID[2] - GRIP[2]];
        const B: Vec3 = [MID[0] + T.span / 2 - GRIP[0], MID[1] - GRIP[1], MID[2] - GRIP[2]];
        const n20 = Math.round(T.span / 0.02);
        const n80 = Math.round(T.span / 0.08);
        let j = k - T.take;
        const legs: [Vec3, Vec3, number, boolean][] = [
          [grip, A, T.toA, true],
          [A, A, 80, false], [A, B, n20, false], [B, B, T.rest, false], [B, A, n20, false], [A, A, T.rest, false],
          [A, B, n80, false], [B, B, 70, false], [B, A, n80, false], [A, A, 200, false],
        ];
        p = A;
        for (const [a, bb, n, eased] of legs) {
          if (j < n) {
            const u = n > 0 ? (j + 1) / n : 1;
            p = lerp(a, bb, eased ? ease(u) : u);
            break;
          }
          j -= n;
          p = bb;
        }
      }
      inputs.hands.right = { ...hand, wrist: { p, q: [0, 0, 0, 1] }, pinch: holds ? 1 : 0, holds };
      return inputs;
    },
  } as unknown as InputSource;
};
const headOf = (world: Readonly<World>): Ball => {
  const s = tablePort.solids(world).find((x) => x.name === "Sal.head");
  if (!s || s.kind !== "ball") throw new Error("the port gives no solid named Sal.head");
  return s;
};
/** How far a point is inside the solid, as a share of the way from its skin to its middle (0 on the skin or outside, 1 at the middle). */
const inside = (b: Ball, at: Readonly<Vec3>): number => {
  const d: Vec3 = [at[0] - b.c[0], at[1] - b.c[1], at[2] - b.c[2]];
  if (b.q && b.half) {
    const l = rot(qConj(b.q), d);
    return Math.max(0, 1 - Math.hypot(l[0] / b.half[0], l[1] / b.half[1], l[2] / b.half[2]));
  }
  return Math.max(0, 1 - Math.hypot(d[0], d[1], d[2]) / b.r);
};

/** The drawn forearm's middle line on this tick against the solid: the deepest share inside, and whether a point of it is within `near` metres of the skin. */
const forearmIn = (b: Ball, wrist: ArmPose, before: readonly ArmPose[], near: number): { deep: number; close: boolean; elbow: Vec3 } => {
  const arm = armAimDrawn("right", wrist, before).forearm;
  const far = rot(arm.q, [0, 0, SLEEVE.forearmM]);
  const end = rot(wrist.q, [arm.p[0] + far[0], arm.p[1] + far[1], arm.p[2] + far[2]]);
  const elbow: Vec3 = [wrist.p[0] + end[0], wrist.p[1] + end[1], wrist.p[2] + end[2]];
  const fat: Ball = b.q && b.half ? { ...b, half: [b.half[0] + near, b.half[1] + near, b.half[2] + near] } : { ...b, r: b.r + near };
  let deep = 0;
  let close = false;
  for (let z = 0.04; z <= SLEEVE.forearmM + 1e-9; z += 0.01) {
    const own = rot(arm.q, [0, 0, z]);
    const off = rot(wrist.q, [arm.p[0] + own[0], arm.p[1] + own[1], arm.p[2] + own[2]]);
    const at: Vec3 = [wrist.p[0] + off[0], wrist.p[1] + off[1], wrist.p[2] + off[2]];
    deep = Math.max(deep, inside(b, at));
    if (inside(fat, at) > 0) close = true;
  }
  return { deep, close, elbow };
};
/**
 * THE DRAWN ELBOW'S STEP (the lead's B3194, 2): the sleeve's line is turned about the wrist clear of the men's heads
 * the wrist carries (src/hands/sleeve.ts, clearOfHeads; the heads from the port's headsDrawn, as src/hands/built.ts
 * hands them). Kept over this file's two nights, tick by tick: the drawn elbow (the forearm's far end) with the
 * heads carried, and the same with none carried, which is the sleeve as it was drawn before; the largest step of
 * each from one tick to the next, and the wrist's largest bend (the drawn line against the hand's own).
 */
const steps = { mend: 0, mendAt: "", plain: 0, plainAt: "", turned: 0, ticks: 0, bendMend: 0, bendPlain: 0, night: "", lastMend: null as Vec3 | null, lastPlain: null as Vec3 | null };
const bendOf = (wrist: ArmPose, elbow: Vec3): number => {
  const d: Vec3 = [elbow[0] - wrist.p[0], elbow[1] - wrist.p[1], elbow[2] - wrist.p[2]];
  const own = rot(wrist.q, [0, 0, 1]);
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  return (Math.acos(Math.max(-1, Math.min(1, (d[0] * own[0] + d[1] * own[1] + d[2] * own[2]) / n))) * 180) / Math.PI;
};
/** Both drawings of one tick: `got` with the heads carried (what is drawn), and the step book kept. */
const drawnBoth = (night: string, tick: number, world: Readonly<World>, b: Ball, before: readonly ArmPose[]): { deep: number; close: boolean; elbow: Vec3 } => {
  const at = world.hands.right.wrist;
  const heads = tablePort.headsDrawn?.(world) ?? [];
  const bare: ArmPose = { p: [at.p[0], at.p[1], at.p[2]], q: [at.q[0], at.q[1], at.q[2], at.q[3]] };
  const got = forearmIn(b, { ...bare, heads }, before.map((x) => ({ ...x, heads })), NEAR_M);
  const plain = forearmIn(b, bare, before, NEAR_M);
  if (steps.night !== night) {
    steps.night = night;
    steps.lastMend = null;
    steps.lastPlain = null;
  }
  const far = (a: Vec3, c: Vec3): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
  if (steps.lastMend && steps.lastPlain) {
    const m = far(got.elbow, steps.lastMend);
    const p = far(plain.elbow, steps.lastPlain);
    if (m > steps.mend) {
      steps.mend = m;
      steps.mendAt = `${night}, tick ${tick}`;
    }
    if (p > steps.plain) {
      steps.plain = p;
      steps.plainAt = `${night}, tick ${tick}`;
    }
  }
  steps.ticks++;
  if (far(got.elbow, plain.elbow) > 1e-6) steps.turned++;
  steps.bendMend = Math.max(steps.bendMend, bendOf(bare, got.elbow));
  steps.bendPlain = Math.max(steps.bendPlain, bendOf(bare, plain.elbow));
  steps.lastMend = got.elbow;
  steps.lastPlain = plain.elbow;
  return got;
};
/** A stand-in for the sleeve's half thickness, metres (not measured on the cloth): printed beside the row, not held. */
const NEAR_M = 0.04;

describe("the player's forearm stays out of a man's head (the lead's B3173 (3))", () => {
  it("the table's night with the whiskey bottle carried through the place of Sal's head, seed 2: on none of 570 ticks is a point of the drawn forearm's middle line inside the solid the hands hold for his head", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 2 });
    const world = night.engine.world as World;
    const start = world.tick;
    night.setSource(bottleHands(start));
    const before: ArmPose[] = [];
    let ticksIn = 0;
    let deepest = 0;
    let deepestTick = -1;
    let first = -1;
    let last = -1;
    let wristIn = 0;
    let held = 0;
    let ticksNear = 0;
    let form = "";
    for (let t = 0; t < TICKS; t++) {
      night.engine.step(1);
      const b = headOf(world);
      form = b.q && b.half ? "an ellipsoid" : "a ball";
      const wrist = world.hands.right.wrist;
      if (world.hands.right.holds === BOTTLE) held++;
      if (inside(b, wrist.p) > 0) wristIn++;
      const got = drawnBoth("the bottle's night", world.tick - start, world, b, before);
      before.unshift({ p: [wrist.p[0], wrist.p[1], wrist.p[2]], q: [wrist.q[0], wrist.q[1], wrist.q[2], wrist.q[3]] });
      before.length = Math.min(before.length, SLEEVE.easeTicks - 1);
      const worst = got.deep;
      if (got.close) ticksNear++;
      if (worst > 0) {
        ticksIn++;
        if (first < 0) first = world.tick - start;
        last = world.tick - start;
      }
      if (worst > deepest) {
        deepest = worst;
        deepestTick = world.tick - start;
      }
    }
    console.log(
      `[head-forearm] the table's bottle night, seed 2, ${TICKS} ticks (the bottle held on ${held}; the solid for Sal's head ${form}): a point of the drawn forearm's middle line inside the solid on ${ticksIn} ticks, ` +
        `the first tick ${first} and the last ${last} from the night's start; the deepest ${(deepest * 100).toFixed(0)} in 100 of the way from the skin to the middle, on tick ${deepestTick}; the wrist itself inside on ${wristIn} ticks; the line within ${NEAR_M} m of the skin or inside on ${ticksNear} ticks`,
    );
    expect(held, "ticks with the bottle in the hand (the night is not the table's if it is never held)").toBeGreaterThan(400);
    expect(form, "the solid the hands hold for Sal's head on this tree (the row reads the drawn head: NOT MET until world.men.Sal.headDrawn is written with q and halfM)").toBe("an ellipsoid");
    expect(ticksIn, "ticks with a point of the drawn forearm's middle line inside Sal's head's solid (NOT MET until the forearm is kept out)").toBe(0);
  });
  it("the open hand pressed 30 mm into Sal's crown and held there, seed 1987: on none of 400 ticks is a point of the drawn forearm's middle line inside the solid the hands hold for his head", async () => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    const LEAD = 20;
    const HOLD = 400;
    const PRESS_M = 0.03;
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = hands.at(tick, w);
        const b = headOf(w);
        // the crown: up the solid's own axis that stands nearest the room's up, PRESS_M inside its skin
        let to: Vec3 = [b.c[0], b.c[1] + b.r - PRESS_M, b.c[2]];
        if (b.q && b.half) {
          const axes = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(b.q!, e));
          const k = [0, 1, 2].reduce((best, i) => (Math.abs(axes[i]![1]) > Math.abs(axes[best]![1]) ? i : best), 0);
          const sign = Math.sign(axes[k]![1]) || 1;
          const reach = b.half[k]! - PRESS_M;
          to = [b.c[0] + axes[k]![0] * sign * reach, b.c[1] + axes[k]![1] * sign * reach, b.c[2] + axes[k]![2] * sign * reach];
        }
        const u = Math.min(1, (n + 1) / LEAD);
        const hand = inputs.hands.right;
        const from = w.hands.right.wrist.p;
        hand.wrist = { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q: w.hands.right.wrist.q };
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const before: ArmPose[] = [];
    for (let t = 0; t < LEAD; t++) {
      night.engine.step(1);
      const w0 = world.hands.right.wrist;
      before.unshift({ p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]] });
      before.length = Math.min(before.length, SLEEVE.easeTicks - 1);
    }
    let ticksIn = 0;
    let ticksNear = 0;
    let deepest = 0;
    let deepestTick = -1;
    let form = "";
    for (let t = 0; t < HOLD; t++) {
      night.engine.step(1);
      const b = headOf(world);
      form = b.q && b.half ? "an ellipsoid" : "a ball";
      const wrist = world.hands.right.wrist;
      const got = drawnBoth("the crown's night", t, world, b, before);
      before.unshift({ p: [wrist.p[0], wrist.p[1], wrist.p[2]], q: [wrist.q[0], wrist.q[1], wrist.q[2], wrist.q[3]] });
      before.length = Math.min(before.length, SLEEVE.easeTicks - 1);
      if (got.deep > 0) ticksIn++;
      if (got.close) ticksNear++;
      if (got.deep > deepest) {
        deepest = got.deep;
        deepestTick = t;
      }
    }
    console.log(
      `[head-forearm] the open right hand pressed ${PRESS_M} m into Sal's crown, seed 1987, ${HOLD} ticks (the solid ${form}): a point of the drawn forearm's middle line inside the solid on ${ticksIn} ticks; ` +
        `the deepest ${(deepest * 100).toFixed(0)} in 100 of the way from the skin to the middle, on held tick ${deepestTick}; the line within ${NEAR_M} m of the skin or inside on ${ticksNear} ticks`,
    );
    expect(form, "the solid the hands hold for Sal's head on this tree (the row reads the drawn head: NOT MET until world.men.Sal.headDrawn is written with q and halfM)").toBe("an ellipsoid");
    expect(ticksIn, "ticks with a point of the drawn forearm's middle line inside Sal's head's solid (NOT MET until the forearm is kept out)").toBe(0);
  });
  it("the drawn elbow moves no further in one tick with the sleeve turned clear of the heads than its largest step in one tick with no head carried, over the two nights above (the lead's B3194 (2))", () => {
    console.log(
      `[head-forearm] the drawn elbow over ${steps.ticks} ticks of the two nights: the largest step in one tick with the heads carried ${(steps.mend * 1000).toFixed(1)} mm (${steps.mendAt}); ` +
        `with none carried, the sleeve as it was drawn, ${(steps.plain * 1000).toFixed(1)} mm (${steps.plainAt}), which is the bar; the line turned on ${steps.turned} ticks; ` +
        `the wrist's largest bend ${steps.bendMend.toFixed(1)} degrees with the heads carried, ${steps.bendPlain.toFixed(1)} with none`,
    );
    expect(steps.ticks, "ticks read by the two rows above (this row reads their book)").toBeGreaterThan(900);
    expect(steps.mend, "the drawn elbow's largest step in one tick with the heads carried, metres, against the largest with none carried").toBeLessThanOrEqual(steps.plain);
  });
});
