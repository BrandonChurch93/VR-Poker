// SAL'S HAND IS AT THE MONEY HE SENDS BACK (the lead's B8454, B8463, B8473 and B8482, Dec 16, 2026: "Record actual
// distance to the stack at contact and until intentional release, not the distance after the stack is gliding";
// "Keep the contact and 60 mm recovery bars"; "guard actual wrist and money path on both tiers").
// src/scenes/sal/built/back.ts has the arm; the bars here are the table's own and are not this file's to move:
//   STEPS.touchMostM, 30 mm: the hold his giver says at the touch, from the stack where it lies;
//   60 mm: the nearest bone of his right hand, drawn, from the stack's middle on EVERY tick from the touch to the
//          let go (or the cut), the stack where the table draws it on that tick;
//   STEPS.stepMostM, 60 mm: the stack's own way from one tick to the next while his hand has it;
//   60 mm: his right wrist's way from one tick to the next (src/scenes/men/nightwrists.tool, BAR_MM), asked from
//          the touch to the let go and on the way back until the pose has his hand again.
//
// What it reads: night.first played by the engine alone with the list read; the men seated as on the page from the
// shipped body files of BOTH tiers (seatThree: rough with the givers registered, film beside it), Sal of each drawn
// on every tick from the tick a stack that comes back is his until his hand is back in the pose. The stacks: the
// table's stamp `take_back` under his name that has a hand's steps (the game's `stacks_returned`: the player is
// all in for less and the rest goes back; none is made by this test).
// His wrist's step on the way in is asked too (the lead's B8509: "Assert approach as well").
// And one line with no night: back.ts gives no hand's steps for the player's extra (args ["You", "extra"], B5.01).
// A RETURN OF SEVERAL STACKS (the lead's B8528: "One hand must account for the whole return, not just the top
// stack"): every stack of it is a row here, each from ITS OWN touch, and a stack of a return that has no hand's
// steps of his (it would go alone) is counted and asked to be none. The night's own deals seldom give one, so a
// hand may be made as tests/table.awardride makes it: GIVE ("Sal=top,You=pair", the first deal of hand GIVE_HAND
// by the game's own stackedDeck; no result, bet or order is written by this test).
// Ticks are counted; nothing waits on wall time. Env: SEED (11), MOST_TICKS (35920), GIVE, GIVE_HAND (4).
// MEASURED before the arm (the same stack, seed 11, sent on tick 35561): touch +47 by the clip's key, the let go
// after his action's end, the hold 246.8 mm and the nearest bone 123.3 mm from the stack at the touch.
// NOT READ HERE: whether a point of his hand stands in a stack. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import type { Thing, Vec3, World } from "../src/core/world";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { REACH } from "../src/scenes/men/reach";
import { BACK, backStepsOf, type BackSteps } from "../src/scenes/sal/built/back";
import { BACK_MOST, backCarries } from "../src/scenes/sal/puppet/respond";
import { backMoreTicks } from "../src/scenes/sal/puppet/system";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { SIP_WALK_EASE_STEPS, sipWalkSteps } from "../src/scenes/sal/built/walkhome";
import { CUT_SIP_EASE_STEPS } from "../src/scenes/sal/built/man";
import { HOMING_STEPS } from "../src/scenes/sal/puppet/character";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });
const BONE_MOST_MM = 60;
const TIERS = ["rough", "film"] as const;
type TierName = (typeof TIERS)[number];
const RETURNS = new Set(["slide stacks back", "take stacks back"]);
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/** A made first deal (tests/table.awardride, `givenDeck`): each seat holds what `give` names, eight high where it names none. */
const GIVEN: Record<string, readonly number[]> = { top: [14, 13, 12, 11, 10], pair: [7, 7, 9, 5, 2], low: [8, 6, 4, 3, 2] };
const givenDeck = (give: Readonly<Record<string, string>>): Card[] => {
  const suits = ["s", "h", "d", "c"] as const;
  const hands = (config.game.order as readonly string[]).map((seat, k) => (GIVEN[give[seat] ?? "low"] ?? GIVEN.low!).map((rank, i): Card => ({ rank, suit: suits[(i + k) % 4]! })));
  const rest = freshDeck().filter((c) => !hands.flat().some((u) => u.rank === c.rank && u.suit === c.suit));
  let x = 12345;
  for (let i = rest.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [rest[i], rest[j]] = [rest[j]!, rest[i]!]; }
  const deck: Card[] = [];
  for (let r = 0; r < 5; r++) for (const h of hands) deck.push(h[r]!);
  return [...deck, ...rest];
};
const mmOf = (a: readonly number[]) => a.map((x) => Math.round(x * 1000)).join(",");
type Row = {
  id: string; action: string; args: string; sent: number; since: number; until: number; touch: number; letGo: number; end: number; back: number;
  from: Vec3; holdMm: number; gripTicks: number; stackStepMm: number; carriedMm: number; was: Vec3 | null;
  bone: Record<TierName, { mm: number; name: string; at: number }>;
};

describe("Sal sends money back with his hand on the stack", () => {
  it("the player's extra (args [seat, \"extra\"], B5.01) gets no hand's steps here; the same move without the mark does", () => {
    const move = { seat: "Sal", kind: "take_back", thing: "stack.You.1", thingKind: "stack", first: 101, nth: 0, of: 1, from: [0.02, 0.767, 0.06], to: [-0.3, 0.767, 0.1], action: "slide stacks back", variant: 0, actionSince: 100, actionUntil: 152, cutAt: null } as const;
    const holds: Vec3[] = Array.from({ length: 38 }, () => [-0.2, 0.78, -0.4] as Vec3);
    expect(backStepsOf({ ...move, args: ["You", "extra"] } as never, 4, holds, null)).toBeNull();
    expect(backStepsOf({ ...move, variant: 1, args: ["Vince"] } as never, 4, holds, null)).not.toBeNull();
  });
  // THE LENGTH AND THE CAP (the lead's B8553: "Use 16 ticks a further stack ... to finish every gather before the
  // first release"; "No truncating any money: derive the cap from reachable returns or handle larger counts safely").
  it("the walk home from a cut sip, by the body's record: the ease is the drawer's, no walk is over the state's ceiling, and a cut on step 55 of the second sip (seed 26, tick 21384) is 4 of its steps and the ease", () => {
    expect(SIP_WALK_EASE_STEPS).toBe(CUT_SIP_EASE_STEPS);
    expect(sipWalkSteps(1, 55)).toBe(4 + CUT_SIP_EASE_STEPS);
    // Before the glass is lifted: the ease alone. On its last step: none. A sip the record does not hold: none.
    expect(sipWalkSteps(1, 3)).toBe(CUT_SIP_EASE_STEPS);
    expect(sipWalkSteps(1, 74)).toBe(0);
    expect(sipWalkSteps(7, 20)).toBe(0);
    let most = 0;
    for (let v = 0; v < 3; v++) for (let step = 0; step < 80; step++) most = Math.max(most, sipWalkSteps(v, step));
    console.log(`MEASURED the longest walk home of a cut sip, every step of the three: ${most} steps of his body (the state's ceiling ${HOMING_STEPS})`);
    expect(most).toBeLessThanOrEqual(HOMING_STEPS);
    expect(SAL.homing?.walk?.("sip", 1, 55)).toBe(20);
  });

  it("a return of m stacks is 16 ticks longer a stack after the first; the cap is the most the game sends back less one carry of the rest; none is left out", () => {
    const g = config.game as { betStacksAfterDraw: number; maxRaisesPerRound: number };
    // The most the game sends back to one seat: a man's round with every raise, the player in for none of it.
    const reach = g.betStacksAfterDraw * (1 + g.maxRaisesPerRound);
    expect(BACK_MOST).toBe(BACK.most);
    // The hold at the touch of the last stack under his hand is inside the table's bar.
    expect(BACK.cupM + BACK.thickM * (BACK.most - 1)).toBeLessThanOrEqual(STEPS.touchMostM + 1e-9);
    for (let n = 1; n <= reach + 4; n++) {
      const carries = backCarries(n);
      expect(carries.reduce((a, b) => a + b, 0), `stacks in the carries of a return of ${n}`).toBe(n);
      expect(carries.every((c) => c >= 1 && c <= BACK_MOST), `carries of ${n}: ${carries.join(",")}`).toBe(true);
      expect(carries.length).toBe(Math.ceil(n / BACK_MOST));
    }
    expect(backCarries(reach)).toEqual([5, 1]);
    for (let m = 1; m <= BACK_MOST; m++) expect(backMoreTicks(["Donnie", m], 4)).toBe(16 * (m - 1));
    expect(backMoreTicks(["Donnie", 9], 4)).toBe(16 * (BACK_MOST - 1));
    expect(backMoreTicks([3], 4)).toBe(32);
    expect(backMoreTicks(["You", "extra"], 4)).toBe(0);
    // His hand's steps on made moves, no night: a row of stacks 150 mm apart (3 steps of his body), his first touch
    // as late as the action's step 11. Every stack up to the cap has steps, its own touch, and no let go is
    // before the last touch; a sixth in the list has none (it is not his hand's on this carry).
    const holds: Vec3[] = Array.from({ length: 40 }, () => [-0.2, 0.78, -0.4] as Vec3);
    for (const far of [0.3, 0.57]) {
      for (let m = 2; m <= BACK_MOST + 1; m++) {
        const group: Vec3[] = Array.from({ length: m }, (_x, i) => [-0.2 + 0.15 * i, 0.773, -0.4 + far] as Vec3);
        const until = 100 + 52 + backMoreTicks(["Donnie", m], 4);
        const all = group.map((from, nth) => backStepsOf({ seat: "Sal", kind: "take_back", thing: `stack.You.${nth}`, thingKind: "stack", first: 101 + 3 * nth, nth, of: m, from, to: [0.6, 0.767, 0.1], group, groupTo: [0.6, 0.1], action: "slide stacks back", variant: 1, args: ["Donnie", Math.min(m, BACK_MOST)], actionSince: 100, actionUntil: until, cutAt: null } as never, 4, holds, null));
        const his = all.slice(0, BACK_MOST);
        expect(his.every((x) => x !== null), `far ${far}, ${m} stacks: each of the first ${BACK_MOST} has steps`).toBe(true);
        if (m > BACK_MOST) expect(all[BACK_MOST], "the sixth of a list").toBeNull();
        const touches = his.filter((x) => x !== null).map((x) => x!.touch), lets = his.filter((x) => x !== null).map((x) => x!.letGo);
        for (let i = 1; i < touches.length; i++) {
          expect(touches[i]! - touches[i - 1]!, `far ${far}, ${m} stacks: touches ${touches.join(",")}`).toBe(12);
          expect(lets[i]! - lets[i - 1]!, `far ${far}, ${m} stacks: let goes ${lets.join(",")}`).toBe(4);
        }
        expect(Math.min(...lets), `far ${far}, ${m} stacks: touches ${touches.join(",")}, let goes ${lets.join(",")}`).toBeGreaterThan(Math.max(...touches));
        expect(Math.max(...lets)).toBeLessThan(until);
      }
    }
  });
  it(`night.first, seed ${process.env.SEED ?? 11}, both tiers: the hold at the touch, a bone of his hand at the stack on every tick to the let go, the let go inside his action, his wrist's step in the carry and on the way back`, async () => {
    const seed = Number(process.env.SEED ?? 11);
    // On seed 11 the return starts at 35764. Include contact (35808), release
    // (35812) and the walk back, not just the approach to Vince's stack.
    const MOST = Number(process.env.MOST_TICKS ?? 35920);
    await readTheList();
    const seated = { rough: await seatThree("rough"), film: await seatThree("film", false) };
    const off = registerSalHandSteps(seated.rough.men.Sal as never, config);
    const body = TIERS.map((tier) => {
      const sal = seated[tier].men.Sal;
      const bones: THREE.Object3D[] = [];
      seated[tier].bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
      const [upper, fore, hand] = ["upper_arm_R", "forearm_R", "hand_R"].map((n) => sal.root.getObjectByName(n)!) as [THREE.Object3D, THREE.Object3D, THREE.Object3D];
      return { tier, sal, bones, upper, fore, hand, wristWas: new THREE.Vector3(), l1: [Infinity, -Infinity], l2: [Infinity, -Infinity], reach: 0, step: { in: [0, ""], carry: [0, ""], back: [0, ""] } as Record<"in" | "carry" | "back", [number, string]> };
    });
    const GIVE = Object.fromEntries((process.env.GIVE ?? "").split(",").filter(Boolean).map((x) => x.split("=") as [string, string]));
    const GIVE_HAND = Number(process.env.GIVE_HAND ?? 4);
    const deck = Object.keys(GIVE).length ? givenDeck(GIVE) : null;
    const engine = deck
      ? createEngine({ seed, mode: "capture", preset: "night.first", config, systems: makeSystems({ stackedDeck: (hand, deal) => (hand === GIVE_HAND && deal === 1 ? deck : null), config }).systems, autoplay: true })
      : startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never).engine;
    const night = { engine };
    const world = night.engine.world as World;
    const alone = new Set<string>();
    const rows = new Map<string, Row>();
    const v = new THREE.Vector3(), pS = new THREE.Vector3(), pE = new THREE.Vector3(), pW = new THREE.Vector3();
    let wasDrawn = -2, drawUntil = -1, drawnTicks = 0;
    const events: string[] = [];
    for (let n = 0; n < MOST && !(world.game as { over?: boolean }).over; n++) {
      night.engine.step(1);
      // Drawn as the page draws him: the world after its step, at the world's tick.
      const tick = world.tick;
      const list = world.things.list as Thing[];
      for (const h of world.game.happenings as { kind: string; seat?: string; stacks?: number }[]) if (h.kind === "stacks_returned") events.push(`${tick} ${h.seat} x${h.stacks}`);
      let his = false;
      for (const t of list) {
        if (!t || t.kind !== "stack" || !t.data || t.data.mvSeat !== "Sal" || t.data.mvKind !== "take_back" || t.data.mvFromHand === true) continue;
        const key = `${t.id}@${String(t.data.mvFirst)}`;
        if (rows.has(key)) continue;
        his = true;
        const sm = stepsOnMove(list, t);
        if (!sm || sm.alone) { if (Number(t.data.mvOf ?? 1) > 1) alone.add(`${key} nth ${String(t.data.mvNth)} of ${String(t.data.mvOf)}`); continue; }
        alone.delete(`${key} nth ${String(t.data.mvNth)} of ${String(t.data.mvOf)}`);
        const back = (sm.steps as Partial<BackSteps>).back;
        const none = { mm: 0, name: "", at: -1 };
        rows.set(key, {
          id: t.id, action: sm.move.action, args: String(t.data.mvArgs ?? ""), sent: Number(t.data.mvFirst), since: sm.move.actionSince, until: sm.move.actionUntil ?? NaN, touch: sm.steps.touch, letGo: sm.steps.letGo, end: sm.steps.letGo,
          back: back ? back.outTicks : 0, from: [...sm.move.from] as Vec3, holdMm: NaN, gripTicks: 0, stackStepMm: 0, carriedMm: 0, was: null, bone: { rough: { ...none }, film: { ...none } },
        });
      }
      const going = [...rows.values()].filter((r) => tick <= r.end + r.back + 8);
      if (his || going.length > 0 || RETURNS.has(world.men.Sal.action) || world.men.Sal.queue.some((q) => RETURNS.has(q.action))) drawUntil = Math.max(drawUntil, tick + 8);
      if (tick > drawUntil) continue;
      // Which stretch of his hand's way this tick is in, by the stack whose action began last.
      const now = going.filter((r) => tick > r.since).sort((a, b) => b.since - a.since)[0];
      const stretch: "in" | "carry" | "back" | null = !now ? null : tick <= now.touch ? "in" : tick <= now.end ? "carry" : tick <= now.end + now.back ? "back" : null;
      drawnTicks++;
      for (const b of body) {
        b.sal.drawAt(world, tick);
        b.sal.root.updateMatrixWorld(true);
        b.hand.getWorldPosition(pW);
        if (wasDrawn === tick - 1 && stretch) {
          const mm = pW.distanceTo(b.wristWas) * 1000;
          if (mm > b.step[stretch][0]) b.step[stretch] = [mm, `tick ${tick}, ${world.men.Sal.action} since ${world.men.Sal.actionSince}`];
        }
        b.wristWas.copy(pW);
        b.upper.getWorldPosition(pS); b.fore.getWorldPosition(pE);
        const l1 = pS.distanceTo(pE) * 1000, l2 = pE.distanceTo(pW) * 1000;
        b.l1 = [Math.min(b.l1[0]!, l1), Math.max(b.l1[1]!, l1)];
        b.l2 = [Math.min(b.l2[0]!, l2), Math.max(b.l2[1]!, l2)];
        b.reach = Math.max(b.reach, (pS.distanceTo(pW) * 1000) / (l1 + l2));
      }
      wasDrawn = tick;
      for (const r of rows.values()) {
        const t = list.find((x) => x && x.id === r.id);
        const sm = t ? stepsOnMove(list, t) : null;
        if (!t || !sm || sm.alone || sm.steps.touch !== r.touch) continue;
        r.end = sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo ? sm.move.cutAt : sm.steps.letGo;
        if (tick < r.touch || tick > r.end) continue;
        const d = drawnOnMove(world, t, tick);
        const at: Vec3 = d ? d.p : t.p;
        if (tick === r.touch) r.holdMm = dist(sm.steps.holdAt(tick), at) * 1000;
        r.gripTicks++;
        if (r.was) r.stackStepMm = Math.max(r.stackStepMm, dist(at, r.was) * 1000);
        r.was = [at[0], at[1], at[2]];
        r.carriedMm = dist(at, r.from) * 1000;
        for (const b of body) {
          let best = Infinity, name = "";
          for (const bone of b.bones) { bone.getWorldPosition(v); const dd = dist([v.x, v.y, v.z], at); if (dd < best) { best = dd; name = bone.name; } }
          if (best * 1000 > r.bone[b.tier].mm) r.bone[b.tier] = { mm: best * 1000, name, at: tick };
        }
      }
    }
    off();
    seated.rough.leave();
    seated.film.leave();
    const all = [...rows.values()];
    console.log(`MEASURED seed ${seed} to tick ${world.tick}: the game's returns (tick seat stacks): ${events.join("; ") || "none"}; stacks of them with a hand's steps of Sal's ${all.length}; ticks drawn ${drawnTicks}, each tier`);
    for (const r of all) {
      console.log(`MEASURED ${r.id} sent ${r.sent} from ${mmOf(r.from)}, "${r.action}" ${r.args} ${r.since} to ${r.until}: touch +${r.touch - r.since}, let go +${r.letGo - r.since}${r.end < r.letGo ? `, cut +${r.end - r.since}` : ""}; hold at the touch ${r.holdMm.toFixed(1)} mm (bar ${STEPS.touchMostM * 1000}); in his hand ${r.gripTicks} ticks, carried ${r.carriedMm.toFixed(1)} mm, its longest step ${r.stackStepMm.toFixed(1)} mm (bar ${STEPS.stepMostM * 1000}); nearest bone at the most, touch to let go: ${TIERS.map((tier) => `${tier} ${r.bone[tier].mm.toFixed(1)} mm ${r.bone[tier].name} tick ${r.bone[tier].at}`).join(", ")} (bar ${BONE_MOST_MM})`);
    }
    for (const b of body) {
      console.log(`MEASURED ${b.tier}, his right wrist's longest step: on the way in ${b.step.in[0].toFixed(1)} mm (${b.step.in[1]}), in the carry ${b.step.carry[0].toFixed(1)} mm (${b.step.carry[1]}), on the way back ${b.step.back[0].toFixed(1)} mm (${b.step.back[1]}); bar ${BAR_MM}. Upper arm ${b.l1[0]!.toFixed(3)} to ${b.l1[1]!.toFixed(3)} mm, forearm ${b.l2[0]!.toFixed(3)} to ${b.l2[1]!.toFixed(3)} mm, the wrist from the shoulder at most ${(b.reach * 100).toFixed(2)} % of the two`);
    }
    console.log(`MEASURED stacks of a return of several with no hand's steps of his (they go alone): ${[...alone].join("; ") || "none"}`);
    expect(all.length, "returned stacks with a hand's steps of Sal's").toBeGreaterThan(0);
    expect(all.filter((r) => world.tick < r.end + r.back).map((r) => [r.id, r.end + r.back, world.tick]), "replay cut short before release and recovery").toEqual([]);
    expect([...alone], "stacks of a return of several that his hand does not take").toEqual([]);
    expect(all.filter((r) => !(r.touch >= r.sent && r.letGo > r.touch && r.letGo < r.until)).map((r) => `${r.id} sent ${r.sent} touch ${r.touch} let go ${r.letGo} action to ${r.until}`), "the touch after the stack is sent, the let go after the touch and inside his action").toEqual([]);
    expect(all.filter((r) => !(r.holdMm <= STEPS.touchMostM * 1000)).map((r) => `${r.id} ${r.holdMm.toFixed(1)}`), "holds over the bar at the touch").toEqual([]);
    expect(all.filter((r) => !(r.gripTicks > 1)).map((r) => `${r.id} ${r.gripTicks}`), "stacks not in his hand over a tick").toEqual([]);
    expect(all.filter((r) => !(r.stackStepMm <= STEPS.stepMostM * 1000 + 1e-6)).map((r) => `${r.id} ${r.stackStepMm.toFixed(1)}`), "stacks that step over the bar in his hand").toEqual([]);
    for (const tier of TIERS) expect(all.filter((r) => !(r.bone[tier].at >= 0 && r.bone[tier].mm <= BONE_MOST_MM)).map((r) => `${r.id} ${r.bone[tier].name} ${r.bone[tier].mm.toFixed(1)} tick ${r.bone[tier].at}`), `${tier}: stacks with no bone of his hand at them on a tick from the touch to the let go`).toEqual([]);
    for (const b of body) {
      expect(b.step.in[0], `${b.tier}: his wrist's step on the way in, mm (${b.step.in[1]})`).toBeLessThanOrEqual(BAR_MM);
      expect(b.step.carry[0], `${b.tier}: his wrist's step in the carry, mm (${b.step.carry[1]})`).toBeLessThanOrEqual(BAR_MM);
      expect(b.step.back[0], `${b.tier}: his wrist's step on the way back, mm (${b.step.back[1]})`).toBeLessThanOrEqual(BAR_MM);
      // No bone of his arm is made longer and his elbow is never straight.
      expect(b.l1[1]! - b.l1[0]!, `${b.tier}: his upper arm's length changed, mm`).toBeLessThanOrEqual(0.01);
      expect(b.l2[1]! - b.l2[0]!, `${b.tier}: his forearm's length changed, mm`).toBeLessThanOrEqual(0.01);
      expect(b.reach, `${b.tier}: his wrist from his shoulder, of the two bones`).toBeLessThanOrEqual(REACH.stretchMost + 1e-6);
    }
  });
});
