// SAL'S HAND ON THE EXTRA HE SLIDES BACK (script row B5.01; the lead's B8305, Dec 16, 2026).
//
// The player, by his hands, pushes three stacks more than the round allows. The game says it on his move, the
// table sends the three back to his pile under the dealer's name, and Sal's action is "slide stacks back".
// MEASURED BEFORE (lead c6cb36aeb53c with the show's change, seed 1, rough, a probe): the stacks lay 620 mm from
// his right hold when the move came, his hold came no nearer than 236 mm, and the stacks went alone.
// Rows here: the plan is read from the table's stamps alone and only for the extra; the hold is on the stacks
// from the table's own touch to its let go; no tick of the game or of the table's move has moved; the same
// tick drawn twice gives the same hand; an autoplay night has no such plan on any tick.
// THE PUSH (the lead's B8625, Dec 16, 2026: "the pile must start moving during a real touch, on or before
// release"). MEASURED before, same seed and push, counted from the move of an older night whose move landed 3
// ticks before his body's step (so 3 more than from his action): the hold on the pile from +47, the pile
// standing to +55 and going alone from +56 by 55.4 mm; from his action's first tick +44, +52 and +53. Now the hold goes `SLIDE_BACK.pushM` along the stacks' road from the touch
// to the let go and the stacks ride it (./handsteps.ts gives the table the plan's own place): the row reads the
// top stack as the table DRAWS it going with his drawn hand, on the same ticks as before.
// What is NOT here: a headset, any other seed, and a carry to the pile (the stacks leave his hand at the let
// go and go on alone, as the table sends them).
import * as THREE from "three";
import { describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { SLIDE_BACK, slideBackEnd, slideBackHoldAt, slideBackHoldOn, slideBackIn, slideBackPlanAt, slideBackShare, slideBackWayAt, type SlideBack } from "../src/scenes/sal/built/slideback";
import { headBoxOf } from "../src/scenes/sal/built/headsteps.tool";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { drawnOnMove } from "../src/scenes/table/onmove";

const mm = (x: number): number => Math.round(x * 1000);

/** A stack as the table stamps it for a slide back, made by hand: no path, no giver's steps. */
const stamped = (id: string, y: number, args: string, more: Record<string, unknown> = {}): Thing =>
  ({ id, kind: "stack", p: [-0.115, y, 0.04], q: [0, 0, 0, 1], where: "table", heldBy: null, owner: "You", data: { mvSeat: "Sal", mvKind: "take_back", mvFirst: 100, mvNth: 0, mvOf: 2, mvFx: -0.115, mvFy: y, mvFz: 0.04, mvAction: "slide stacks back", mvVariant: 0, mvSince: 103, mvUntil: 155, mvKnown: 103, mvCut: null, mvArgs: args, ...more } }) as unknown as Thing;

describe("the plan of Sal's hand for the extra, from the stamps alone (B5.01)", () => {
  test("it is read only where the action's args name the extra, and it runs out", () => {
    const extra = [stamped("stack.You.1", 0.743, '["You","extra"]'), stamped("stack.You.2", 0.749, '["You","extra"]')];
    const b = slideBackIn(extra, 110)!;
    expect(b, "two stamped stacks of the extra").not.toBeNull();
    expect([b.since, b.until, b.count, b.side]).toEqual([103, 155, 2, "R"]);
    // The highest stack's top face: its middle and half its height (6 mm).
    expect(b.top[1]).toBeCloseTo(0.752, 6);
    expect(b.touch).toBeGreaterThanOrEqual(b.since + SLIDE_BACK.reachLeastTicks);
    expect(b.touch).toBeLessThanOrEqual(b.letGo);
    expect(b.letGo).toBe(155);
    // The pot's return (`stacks_returned`: args with the seat alone), another action, another man: no plan.
    expect(slideBackIn([stamped("stack.You.1", 0.743, '["You"]')], 110), "the pot's return").toBeNull();
    expect(slideBackIn([stamped("stack.You.1", 0.743, '["You","extra"]', { mvAction: "push the pot" })], 110), "another action").toBeNull();
    expect(slideBackIn([stamped("stack.You.1", 0.743, '["You","extra"]', { mvSeat: "Vince" })], 110), "another man").toBeNull();
    expect(slideBackIn(extra, 102), "before his action").toBeNull();
    expect(slideBackIn(extra, slideBackEnd(b) - 1), "its last tick").not.toBeNull();
    expect(slideBackIn(extra, slideBackEnd(b)), "run out").toBeNull();
  });

  test("the share goes in, stays whole from the touch to the end of the follow, and goes out; an action of the game after the let go takes the arm", () => {
    const b: SlideBack = { since: 103, until: 155, touch: 147, letGo: 155, top: [-0.115, 0.764, 0.04], to: [-0.328, 0.767, 0.284], side: "R", count: 3 };
    expect(slideBackShare(b, 102)).toBe(0);
    expect(slideBackShare(b, 103)).toBe(0);
    let was = 0;
    for (let t = 104; t <= 147; t++) {
      const now = slideBackShare(b, t);
      expect(now, `tick ${t}`).toBeGreaterThan(was);
      was = now;
    }
    for (let t = 147; t < 155 + SLIDE_BACK.followTicks; t++) expect(slideBackShare(b, t), `tick ${t}`).toBe(1);
    was = 1;
    for (let t = 155 + SLIDE_BACK.followTicks + 1; t < slideBackEnd(b); t++) {
      const now = slideBackShare(b, t);
      expect(now, `tick ${t}`).toBeLessThan(was);
      was = now;
    }
    expect(slideBackShare(b, slideBackEnd(b))).toBe(0);
    // An idle after the let go leaves the plan as it is; a deal started on tick 160 has his arm by 160 + yieldTicks.
    expect(slideBackShare(b, 162, { action: "idle", actionSince: 155, busyUntil: null })).toBe(1);
    const dealing = { action: "deal", actionSince: 160, busyUntil: 400 };
    expect(slideBackShare(b, 162, dealing)).toBeLessThan(1);
    expect(slideBackShare(b, 160 + SLIDE_BACK.yieldTicks - 1, dealing)).toBe(0);
    // The target starts where his performance has the hold and stands on the stacks at the touch.
    const hold = { L: [0.227, 0.88, -0.471] as [number, number, number], R: [-0.227, 0.88, -0.471] as [number, number, number] };
    expect(slideBackPlanAt(b, 103, hold, 0), "no share on the action's first tick: no plan").toBeNull();
    const first = slideBackPlanAt(b, 104, hold, 0)!;
    expect(Math.hypot(first.target[0] - hold.R[0], first.target[1] - hold.R[1], first.target[2] - hold.R[2])).toBeLessThan(0.003);
    const on = slideBackHoldOn(b);
    const at = slideBackPlanAt(b, 147, hold, 0)!;
    expect(at.armWeight).toBe(1);
    expect(Math.hypot(at.target[0] - on[0], at.target[1] - on[1], at.target[2] - on[2])).toBeLessThan(1e-9);
    // From the touch to the let go it goes `pushM` along the road, each tick further than the one before, and
    // its last step in his hand is no longer than the follow's first (no jump of pace at the let go).
    let went = 0;
    for (let t = 148; t <= 155; t++) {
      const now = slideBackWayAt(147, 155, t);
      expect(now - went, `tick ${t}`).toBeGreaterThan(slideBackWayAt(147, 155, t - 1) - slideBackWayAt(147, 155, t - 2));
      went = now;
    }
    expect(slideBackWayAt(147, 155, 147)).toBe(0);
    expect(slideBackWayAt(147, 155, 155)).toBeCloseTo(SLIDE_BACK.pushM, 12);
    expect(slideBackWayAt(147, 155, 155) - slideBackWayAt(147, 155, 154)).toBeLessThanOrEqual(slideBackWayAt(147, 155, 156) - slideBackWayAt(147, 155, 155));
    const pushedTo = slideBackPlanAt(b, 155, hold, 0)!;
    expect(Math.hypot(pushedTo.target[0] - on[0], pushedTo.target[2] - on[2])).toBeCloseTo(SLIDE_BACK.pushM, 9);
    // The same place from any tick: a closed form of the tick.
    expect(slideBackHoldAt(b, 151)).toEqual(slideBackHoldAt({ ...b }, 151));
    // 12 mm over the top face, 12 mm behind its middle against the stacks' road.
    expect(on[1] - b.top[1]).toBeCloseTo(SLIDE_BACK.overM, 9);
    expect(Math.hypot(on[0] - b.top[0], on[2] - b.top[2])).toBeCloseTo(SLIDE_BACK.behindM, 9);
  });

  test("an autoplay night of seed 1 has no such plan on any tick", () => {
    const engine = createEngine({ seed: 1, systems: makeSystems({}).systems, autoplay: true });
    const world = engine.world as World;
    let plans = 0;
    let slides = 0;
    let was = "";
    for (let i = 0; i < 200_000 && !world.game.over; i++) {
      engine.step(1);
      if (slideBackIn(world.things.list as Thing[], world.tick)) plans++;
      const s = world.men.Sal;
      const key = `${s.action}@${s.actionSince}`;
      if (s.action === "slide stacks back" && key !== was) slides++;
      was = key;
    }
    console.log(`MEASURED autoplay night, seed 1, to tick ${world.tick}: ${slides} of Sal's "slide stacks back" (the pot's return), ${plans} ticks with a plan for the extra`);
    expect(world.game.over).toBe(true);
    expect(plans).toBe(0);
  }, 600_000);
});

/** The felt's top (config/places: 0.74 m). */
const FELT_MM = 740;

/** glass.Sal as the table has its kind: a disc 78 mm across and 85 mm tall, its place the middle. */
const GLASS_R_MM = 39;
const GLASS_HALF_MM = 42.5;

describe("Sal's right hand is on the extra the player pushed too many, as drawn (B5.01, seed 1, by the hands' own push)", () => {
  test.each(["rough", "film"] as const)("%s: the hold reaches the stacks by the table's touch, stays on them to its let go, his other arm rests, and the ticks of the game and of the table's move are as they were", async (tier) => {
    const clock = clockNumbers(config);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = await builtSal({ standIn: (): never => { throw new Error("a stand-in was asked for"); }, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
    await tableSystem.build!(stage, ctx);
    const man = builtSalState().man! as unknown as { root: THREE.Object3D; body: { holds: { L: THREE.Object3D; R: THREE.Object3D } }; drawAt: (w: World, t: number, o?: unknown) => unknown };
    // The middle of his head's drawn skin, in his head's own space (as tests/scene.sal.head-takeoff.test.ts reads it).
    const whole = builtSalState().man! as unknown as BuiltSal;
    const box = headBoxOf(whole);
    whole.root.updateMatrixWorld(true);
    const own = whole.head.root.worldToLocal(new THREE.Vector3(box.middleOwn[0], box.middleOwn[1], box.middleOwn[2]).applyMatrix4(whole.body.head.matrixWorld));
    seatSal(whole, config);
    const skin = new THREE.Vector3();
    const sumBefore = { mm: 0, ticks: 0 };
    let sumIn = { mm: 0, ticks: 0, at: 0 };
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 1, systems });
    const world = engine.world as World;
    let pushed = false;
    engine.setSource(
      playerHands(config, tablePort, engine.ctx.random, {
        override: (step, view, tries) => {
          if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
          pushed = true;
          return { do: "push_stacks", stacks: view.betStacks + 3 };
        },
      }),
    );
    const R = new THREE.Vector3();
    const H = new THREE.Vector3();
    const head = man.root.getObjectByName("head")!;
    let T = -1;
    let extra = 0;
    let plan: SlideBack | null = null;
    let wasR: THREE.Vector3 | null = null;
    let longest = { mm: 0, at: 0 };
    let firstRide = -1;
    let firstGo = -1;
    let landed = -1;
    let nearest = { mm: Infinity, at: 0 };
    let offMost = { mm: 0, at: 0 };
    let offOn = 0;
    // The push: the top stack as the table draws it while it rides, and where it is against his drawn hold.
    let topFrom: number[] | null = null;
    let topWas: number[] | null = null;
    let inHand: number[] | null = null;
    let firstMoved = -1;
    const pushSteps: number[] = [];
    let pushed3 = 0;
    let slipMost = { mm: 0, at: 0 };
    let leanForward = 0;
    let headZ0 = 0;
    let twice = -1;
    let homeAt = -1;
    let action: { since: number; until: number; args: unknown[] } | null = null;
    let lastPlanTick = -1;
    // His other hand and his glass over the same ticks.
    const L = new THREE.Vector3();
    const B = new THREE.Vector3();
    const handL = root.getObjectByName("hand_L")!;
    let wasL: THREE.Vector3 | null = null;
    let longestL = { mm: 0, at: 0 };
    let lowestL = { mm: Infinity, at: 0 };
    let glassAt: number[] | null = null;
    let glassMoved = 0;
    let glassNotOnTable = 0;
    let glassNearL = { mm: Infinity, at: 0 };
    // His left wrist itself (the bone), and every bone of that hand against the glass's wall.
    const W = new THREE.Vector3();
    let wasW: THREE.Vector3 | null = null;
    let longestW = { mm: 0, at: 0 };
    let wallLeast = { mm: Infinity, at: 0 };
    let wristFromRest = { mm: 0, at: 0 };
    let wristHome: THREE.Vector3 | null = null;
    for (let i = 0; i < 60_000 && !world.game.over; i++) {
      engine.step(1);
      const tick = world.tick;
      if (T < 0) {
        const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "move" && h.seat === "You" && (h as { stacksSlidBack: number }).stacksSlidBack > 0) as { stacksSlidBack: number } | undefined;
        if (!e) continue;
        T = tick;
        extra = e.stacksSlidBack;
      }
      const at = tick - T;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: 1, tier, diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      man.body.holds.R.getWorldPosition(R);
      head.getWorldPosition(H);
      const s = world.men.Sal;
      if (!action && s.action === "slide stacks back") action = { since: s.actionSince - T, until: s.actionUntil - T, args: [...s.args] };
      const list = world.things.list as Thing[];
      const now = slideBackIn(list, tick);
      if (now) {
        plan = now;
        lastPlanTick = at;
      }
      const sum = (world.men.Sal as unknown as { headDrawn?: { p: number[] } }).headDrawn;
      if (sum) {
        skin.copy(own).applyMatrix4(whole.head.root.matrixWorld);
        const off = Math.hypot(sum.p[0]! - skin.x, sum.p[1]! - skin.y, sum.p[2]! - skin.z) * 1000;
        if (now) {
          sumIn.ticks++;
          if (off > sumIn.mm) sumIn = { ...sumIn, mm: off, at };
        } else if (!plan) {
          sumBefore.ticks++;
          sumBefore.mm = Math.max(sumBefore.mm, off);
        }
      }
      if (at === 0) headZ0 = H.z;
      const back = list.filter((t) => (t.kind === "stack" || t.kind === "roll") && t.data.mvKind === "take_back" && Number(t.data.mvFirst) === T);
      const top = back.slice().sort((a, b) => Number(b.data.mvFy) - Number(a.data.mvFy))[0];
      if (top) {
        const d = drawnOnMove(world, top, tick);
        if (d && d.part === "rides" && firstRide < 0) firstRide = at;
        if (d && d.part === "goes" && firstGo < 0) firstGo = at;
        if (firstGo >= 0 && landed < 0 && (!d || (d.part !== "goes" && d.part !== "rides" && d.part !== "stands"))) landed = at;
        const p = d ? d.p : top.p;
        const far = Math.hypot(p[0] - R.x, p[1] - R.y, p[2] - R.z) * 1000;
        if (firstGo < 0 && far < nearest.mm) nearest = { mm: far, at };
        if (d && d.part === "rides") {
          topFrom ??= [...p];
          inHand ??= [p[0] - R.x, p[1] - R.y, p[2] - R.z];
          const step = topWas ? Math.hypot(p[0] - topWas[0]!, p[1] - topWas[1]!, p[2] - topWas[2]!) * 1000 : 0;
          if (topWas) pushSteps.push(step);
          if (step > 0.5 && firstMoved < 0) firstMoved = at;
          pushed3 = Math.hypot(p[0] - topFrom[0]!, p[1] - topFrom[1]!, p[2] - topFrom[2]!) * 1000;
          const slip = Math.hypot(p[0] - R.x - inHand[0]!, p[1] - R.y - inHand[1]!, p[2] - R.z - inHand[2]!) * 1000;
          if (slip > slipMost.mm) slipMost = { mm: slip, at };
          topWas = [...p];
        }
      }
      if (plan && tick >= plan.touch && tick <= plan.letGo) {
        // Its place on the stacks on this tick: on them at the touch, with them along their road to the let go.
        const on = slideBackHoldAt(plan, tick);
        const off = Math.hypot(on[0] - R.x, on[1] - R.y, on[2] - R.z) * 1000;
        offOn++;
        if (off > offMost.mm) offMost = { mm: off, at };
        leanForward = Math.max(leanForward, (H.z - headZ0) * 1000);
        if (tick === plan.touch + 2) {
          // The same tick drawn again after another pose was laid on his body: nothing is kept from draw to draw.
          const first = R.clone();
          man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 } });
          sal.draw(world, f);
          root.updateMatrixWorld(true);
          man.body.holds.R.getWorldPosition(R);
          twice = R.distanceTo(first) * 1000;
        }
      }
      man.body.holds.L.getWorldPosition(L);
      if (wasL && at >= 1) {
        const step = L.distanceTo(wasL) * 1000;
        if (step > longestL.mm) longestL = { mm: step, at };
      }
      wasL = L.clone();
      if (now) {
        handL.traverse((o) => {
          const y = o.getWorldPosition(B).y * 1000;
          if (y < lowestL.mm) lowestL = { mm: y, at };
        });
      }
      handL.getWorldPosition(W);
      if (wasW && at >= 1) {
        const step = W.distanceTo(wasW) * 1000;
        if (step > longestW.mm) longestW = { mm: step, at };
      }
      wasW = W.clone();
      const glass = list.find((t) => t.id === "glass.Sal");
      if (glass && now) {
        handL.traverse((o) => {
          o.getWorldPosition(B);
          if ((B.y - glass.p[1]) * 1000 > GLASS_HALF_MM) return;
          const out = Math.hypot(B.x - glass.p[0], B.z - glass.p[2]) * 1000 - GLASS_R_MM;
          if (out < wallLeast.mm) wallLeast = { mm: out, at };
        });
      }
      if (plan && tick >= plan.touch && tick <= plan.letGo) {
        if (!wristHome) wristHome = W.clone();
        const far = W.distanceTo(wristHome) * 1000;
        if (far > wristFromRest.mm) wristFromRest = { mm: far, at };
      }
      if (glass) {
        if (!glassAt) glassAt = [...glass.p];
        glassMoved = Math.max(glassMoved, Math.hypot(glass.p[0] - glassAt[0]!, glass.p[1] - glassAt[1]!, glass.p[2] - glassAt[2]!) * 1000);
        if (glass.where !== "table") glassNotOnTable++;
        const far = Math.hypot(glass.p[0] - L.x, glass.p[1] - L.y, glass.p[2] - L.z) * 1000;
        if (now && far < glassNearL.mm) glassNearL = { mm: far, at };
      }
      if (wasR && at >= 1) {
        const step = R.distanceTo(wasR) * 1000;
        if (step > longest.mm) longest = { mm: step, at };
      }
      wasR = R.clone();
      if (plan && tick === slideBackEnd(plan) + 8) {
        homeAt = at;
        break;
      }
    }
    expect(T, "the player's move with stacks beyond the round").toBeGreaterThan(0);
    expect(plan, "a plan read from the stamps").not.toBeNull();
    const b = plan!;
    console.log(
      `MEASURED seed 1, ${tier}, by hands: the move on tick ${T} with ${extra} stacks too many; Sal's "slide stacks back" [+${action?.since}, +${action?.until}) args ${JSON.stringify(action?.args)}; ` +
        `plan: ${b.count} things, side ${b.side}, touch +${b.touch - T}, let go +${b.letGo - T}, last tick +${lastPlanTick}; the top stack rides from +${firstRide}, goes from +${firstGo}, is down +${landed}; ` +
        `his right hold: nearest the top stack before it goes ${nearest.mm.toFixed(1)} mm (+${nearest.at}; before this change 236 mm), off its place on the stacks at most ${offMost.mm.toFixed(1)} mm (+${offMost.at}) over ${offOn} ticks, ` +
        `THE PUSH: the top stack as drawn first moves at +${firstMoved}, its steps while it rides his hand, mm: ${pushSteps.map((x) => x.toFixed(1)).join(", ")} (${pushed3.toFixed(1)} mm from where it lay at the let go), against his drawn hold it shifts ${slipMost.mm.toFixed(1)} mm at the most (+${slipMost.at}); ` +
        `longest step in a tick ${longest.mm.toFixed(1)} mm (+${longest.at}); his head ${leanForward.toFixed(0)} mm forward at the most; the same tick drawn twice ${twice.toFixed(6)} mm apart; ` +
        `world.men.Sal.headDrawn.p from the middle of his head's drawn skin: at most ${sumIn.mm.toFixed(1)} mm (+${sumIn.at}) over the plan's ${sumIn.ticks} ticks, ${sumBefore.mm.toFixed(1)} mm over the ${sumBefore.ticks} ticks before it; read to +${homeAt}; ` +
        `his left hold: longest step in a tick ${longestL.mm.toFixed(1)} mm (+${longestL.at}), the lowest bone of that hand ${(lowestL.mm - FELT_MM).toFixed(1)} mm over the felt (+${lowestL.at}) in the plan; ` +
        `glass.Sal: moved ${glassMoved.toFixed(3)} mm, off the table on ${glassNotOnTable} ticks, its place from his left hold at least ${glassNearL.mm.toFixed(0)} mm (+${glassNearL.at}); ` +
        `his left wrist (the bone): longest step in a tick ${longestW.mm.toFixed(1)} mm (+${longestW.at}), from the touch to the let go it moves ${wristFromRest.mm.toFixed(1)} mm at the most (+${wristFromRest.at}); ` +
        `the bone of his left hand nearest the glass's wall under its rim: ${wallLeast.mm.toFixed(1)} mm outside it (+${wallLeast.at}; bones, not skin)`,
    );
    // The game and the table, by ticks, counted from his action's first tick (the lead's B10881). His action
    // begins on his body's first step at or after the move, and his body steps every
    // tickHz / puppetStepHz ticks: from the move that is 0 up to one tick less than a step, by where the move
    // lands. The 3 (and 55, 47, 56) once pinned here was that phase as MEASURED on an older night only, whose
    // move landed on tick 10269; MEASURED seed 1 by hands on a12ee0750a, moves on 10224, 18118, 22440: +0, +2, +0.
    // From his action nothing has moved: it is 52 ticks long, the top stack rides his hand from +44, goes from +53.
    expect(extra).toBe(3);
    expect(action).not.toBeNull();
    const A = action!.since;
    const bodyStep = config.clock.tickHz / config.clock.puppetStepHz;
    expect(A).toBe((bodyStep - (T % bodyStep)) % bodyStep);
    expect({ long: action!.until - A, args: action!.args }).toEqual({ long: 52, args: ["You", "extra"] });
    expect(firstRide - A).toBe(44);
    expect(firstGo - A).toBe(53);
    expect(b.count).toBe(3);
    expect(b.side).toBe("R");
    // The plan's touch is the table's: the tick the stacks ride from.
    expect(b.touch - T - A).toBe(44);
    expect(b.letGo - T - A).toBe(52);
    // On the stacks: the hold within 15 mm of its place over the top stack on every tick from the touch to the let go.
    expect(offOn).toBe(9);
    expect(offMost.mm).toBeLessThan(15);
    // THE PUSH, through his hand (B8625): the top stack as the table draws it starts moving on the tick after
    // the touch, inside the grip; every step in his hand is longer than the one before and none over the bar;
    // by the let go it is `pushM` from where it lay; and it keeps its place against his DRAWN hold all the way.
    expect(firstMoved, "the first tick the drawn stack moves").toBe(firstRide + 1);
    expect(firstMoved).toBeLessThanOrEqual(b.letGo - T);
    expect(pushSteps.length).toBe(b.letGo - b.touch);
    for (let i = 1; i < pushSteps.length; i++) expect(pushSteps[i]!, `step ${i + 1} of the push`).toBeGreaterThan(pushSteps[i - 1]!);
    expect(Math.max(...pushSteps)).toBeLessThan(60);
    expect(pushed3).toBeCloseTo(SLIDE_BACK.pushM * 1000, 3);
    expect(slipMost.mm, `the stack against his drawn hold, +${slipMost.at}`).toBeLessThan(15);
    expect(nearest.mm).toBeLessThan(40);
    // The men's pace for a wrist: no step over 60 mm in a tick.
    expect(longest.mm).toBeLessThan(60);
    // His other hand steps no further than it did and stays over the felt; his glass stands where it stood.
    // (The parent's left hold, same seed and ticks, MEASURED: steps of 80 mm at +75 and 92 mm at +79, his
    // stand-in performance's own way home; under the plan that arm rests as his idle has it.)
    expect(longestL.mm).toBeLessThan(60);
    expect(longestW.mm).toBeLessThan(60);
    expect(wallLeast.mm).toBeGreaterThan(0);
    expect(lowestL.mm).toBeGreaterThan(FELT_MM);
    expect(glassAt).not.toBeNull();
    expect(glassMoved).toBe(0);
    expect(glassNotOnTable).toBe(0);
    // Nothing kept from draw to draw.
    expect(twice).toBeGreaterThanOrEqual(0);
    expect(twice).toBeLessThan(1e-3);
    expect(homeAt).toBeGreaterThan(0);
  }, 600_000);
});
