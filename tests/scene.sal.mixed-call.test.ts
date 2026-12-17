// SAL'S OWN ROLL BROKEN IN A NIGHT AS PLAYED: HIS HAND AGAINST EVERY PIECE OF THE BREAK (the lead's B9816, Dec 16,
// 2026: "measure on the night seed 6 Sal call of two with one lying + one from the roll at 43065 ... Check for Sal
// with regression and compare the all-from-roll 42864 seed 5, 42326 seed 7, 61127 seed 8").
//
// WHAT IT READS. A night played by the engine alone (startNight, night.first, autoplay, the sound's list read), the
// three men seated as on the page (seatThree, rough: Vince's and Donnie's reach registered) and Sal's own giver
// registered (registerSalHandSteps), as tests/table.awardride seats them. The night is stepped with no man drawn to
// BEFORE ticks ahead of the tick named; from there the first tick a roll of Sal's is out of his money (its spot
// "gone") is THE BREAK. Then, on every tick to AFTER ticks past the end of the action he has on the break:
//   the pieces    the roll, every stack of his made on the break's tick and every stack of his stamped with the
//                 break or on the break's tick (`mvOwn`, `mvFirst`), each as the table draws it on that tick (`drawnOnMove`; where it draws none, its
//                 place in the world)
//   his hand      Sal drawn at the world's tick (`drawAt`); the nearest BONE of his two hands (wrists and fingers)
//                 to the piece's middle, and the nearest END of a finger (a bone of a hand with no bone under it)
// A piece's steps are the table's (`stepsOnMove`): "hand" (a giver's), "alone" or "none".
// WHAT IT ASKS (the bar is tests/table.awardride's BONE_MOST_M, 60 mm, not a number of this file):
//   1. every stack of the break has a hand's steps (none goes alone, none without steps), and the roll too
//   2. on a stack's touch tick a bone of his hand is within 60 mm of its middle
//   3. on every tick it is drawn riding a bone of his hand is within 60 mm of its middle
//   4. on the first tick a stack made out of the roll is SEEN (drawn and not hidden) a bone of his hand is within
//      60 mm of its middle: it comes out of his hand, not out of the air
//   5. on every tick the roll is seen in another place than the tick before, a bone of his hand is within 60 mm of it
//   6. no two stacks of the break are drawn one in another (both seen, their outlines meeting in the flat, their
//      middles less than a stack's height apart, by more than 0.5 mm)
//   7. his right wrist goes no more than 60 mm in a tick from the break to the end of the read (the lead's B9643)
//   8. the table's count of his money and of the pot is the game's on every tick of the read (of that tick or the
//      tick before, as tests/table.awardride reads it); no id is in the list twice; no stack or roll of his is made
//      after the break's tick
// Printed beside them: each piece's longest step from one seen tick to the next; the game's events from the break
// (count, digest, the first 14 by their tick from the break) and his actions, to be compared run against run.
// Both tiers (MIXED_TIER=rough or film for one).
// The ends of his fingers are printed beside the bones and not asked (no bar of the lead's for them is known here).
// MEASURED on 52e9358d3f (the whole game's joiner's C2), rough, Dec 17, 2026, 12:17 AM MT. The breaks are a tick
// before the ticks named. RED on three of the four nights, kept red: nothing of the product is changed here.
// (THE NAMES: "call.2" below is his action and its variant as the puppet numbers it, from 0. The clip drawn is one
// more: seeds 6 and 8 sal.action.call.3, seed 7 sal.action.call.2, seed 5 sal.action.raise.3. The text of commit
// 1bc45abec9 gives the same numbers as "action.variant"; they are not clip names.)
//   seed 6, 43064, call.2 of two, one lying (119.5 mm flat from the roll) and one out of the roll: NO OWN BREAK IS
//     REGISTERED FOR THIS SHAPE (sal/built/ownroll.ts, salOwnRollTakes: the roll's five and the one that lies only).
//     The two paid are his hand's: at the touch a bone 52.1 mm (the one that lay) and 19.9 mm (the one out of the
//     roll, first seen in his hand); riding most 60.5 mm (the one that lay, its last ride tick 43120; 0.5 over) and
//     51.1. The roll has no steps and is seen going alone on 29 ticks, no bone nearer than 128.1 mm on any tick.
//     The four of his change have no stamp and no steps: first seen in the air at his hold point (942 mm high) with
//     the nearest bone 127.9, 170.0, 220.7 and 226.4 mm, and go alone to his piles.
//   seed 5, 42863, raise.2 of four, none lying (registered: salOwnRaiseTakes): GREEN. The roll at its touch 59.3 mm;
//     the four at their touch 29.6 to 44.8, riding most 52.0; the change 50.3, riding most 57.4.
//   seed 7, 42325, call.1 of two, BOTH out of the roll, none lying: not registered. The two paid at their touch
//     92.3 mm, riding most 97.6; the roll alone (nearest 52.9); the three of change first seen at 87.1, 70.5, 79.4.
//   seed 8, 61126, call.2 of two, both out of the roll, none lying: not registered. The two paid at their touch
//     116.7 mm, riding most 146.1; the roll alone (nearest 154.9); the change first seen at 124.7, 141.0, 168.6.
// MEASURED on 52e9358d3f with asks 6 to 8 (the lead's B9885: "First confirm actual paid stack overlapping"), rough,
// Dec 17, 2026, 12:29 AM MT:
//   6. ONE IN ANOTHER, CONFIRMED: seed 7 the two paid (stack.Sal.15 and .16) on 18 ticks, 42369 to 42386, 6.0 mm of
//      6.0, both riding; seed 8 the two paid on 34 ticks, 61148 to 61181, 6.0 of 6.0 (each also in stack.Sal.18 on
//      one tick, 5.5); seed 6 stack.Sal.16 in stack.Sal.1 on 5 ticks, .17 in .1 on 2, .19 in .1 on 1, .15 in .18 on
//      1 (1.8 mm); seed 5 none.
//   7. HIS RIGHT WRIST: seed 6 61.3 mm into 43076; seed 7 135.3 into 42376; seed 8 89.9 into 61160; seed 5 47.6.
//   8. THE MONEY: the table's counts the game's on all four; no id twice; none made after the break. The game from
//      the break, digests: seed 6 ac6f60b6, seed 5 7b0c80e9, seed 7 ac6f60b6, seed 8 96ad02cf.
// WHAT IT DOES NOT SHOW: the look of anything; a page; a night played by a person's hands; whether a finger is in
// the rail or in a stack that is not of the break. Nothing of the product is written by this file. It is in no list
// of vite.config.ts.
// Env: MIXED_ONLY ("6", a seed: that night alone), MIXED_OUT=1 (the printed lines), MIXED_BEFORE (240), MIXED_AFTER (60),
// MIXED_TIER ("rough" or "film": that tier alone).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { payHoldAt } from "../src/scenes/sal/built/pay";
import { kindOf, yawOf } from "../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { stacksMeet } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });

/** tests/table.awardride, BONE_MOST_M: the most a hand's nearest bone is from the middle of a stack it touches or carries. */
const BONE_MOST_MM = 60;
const BEFORE = Number(process.env.MIXED_BEFORE ?? 240);
const AFTER = Number(process.env.MIXED_AFTER ?? 60);
const OUT = process.env.MIXED_OUT === "1";
const TIERS = (["rough", "film"] as const).filter((t) => !process.env.MIXED_TIER || t === process.env.MIXED_TIER);
const STACK_HIGH = kindOf("stack").size[1];
/** The lead's B9643: the most his wrist goes in a tick, both tiers. */
const WRIST_STEP_MOST_MM = 60;
/** How deep one stack may be drawn in another before it is counted (the table turns and lays stacks to parts of a millimetre). */
const IN_ANOTHER_MM = 0.5;

/** The nights the lead names (B9816): the seed, the tick named, and what was said of it. */
const NIGHTS = [
  { seed: 6, at: 43065, said: "a call of two, one lying and one from the roll" },
  { seed: 5, at: 42864, said: "all from the roll" },
  { seed: 7, at: 42326, said: "all from the roll" },
  { seed: 8, at: 61127, said: "all from the roll" },
].filter((n) => !process.env.MIXED_ONLY || String(n.seed) === process.env.MIXED_ONLY);

const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "none");

type Piece = {
  id: string; kind: string; stamp: string; made: boolean; steps: "none" | "alone" | "hand"; touch: number; letGo: number;
  first: readonly number[]; fromRollMm: number; touchBoneMm: number; touchBone: string; touchTipMm: number; touchTip: string;
  rideTicks: number; rideBoneMm: number; rideBoneTick: number; rideBone: string; rideTipMm: number; rideTipTick: number;
  nearBoneMm: number; nearBoneTick: number; nearTipMm: number; nearTipTick: number; stepMm: number; stepTick: number; rest: string;
  seenFirst: number; seenAt: readonly number[]; seenBoneMm: number; seenTipMm: number; seenTicks: number; movedFarMm: number; movedFarTick: number; movedTicks: number;
};

const measure = async (tier: "rough" | "film", seed: number, at: number) => {
  await readTheList();
  const seated: SeatedMen = await seatThree(tier);
  const offSal = registerSalHandSteps(seated.men.Sal as never, config);
  try {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
    const engine = night.engine;
    const world = engine.world as World;
    const bones: THREE.Object3D[] = [], tips: THREE.Object3D[] = [];
    for (const side of ["L", "R"] as const)
      seated.bones.Sal[side].traverse((o) => {
        if (!(o as THREE.Bone).isBone) return;
        bones.push(o);
        if (!o.children.some((c) => (c as THREE.Bone).isBone)) tips.push(o);
      });
    const v = new THREE.Vector3();
    const near = (set: readonly THREE.Object3D[], p: readonly number[]) => {
      let best = Infinity, name = "";
      for (const b of set) { b.getWorldPosition(v); const d = dist([v.x, v.y, v.z], p); if (d < best) { best = d; name = b.name; } }
      return { mm: best * 1000, name };
    };
    const rollsOf = () => (world.things.list as Thing[]).filter((t) => t && t.kind === "roll" && t.id.startsWith("roll.Sal."));
    const stacksOf = () => (world.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.id.startsWith("stack.Sal."));
    const sal = () => world.men?.Sal as { action: string; variant: number; actionSince: number; actionUntil: number; cutOf?: { action: string } } | undefined;
    while (world.tick < at - BEFORE) engine.step(1);
    // THE BREAK: the first tick a roll of his that lay is out of his money.
    let spotWas = new Map(rollsOf().map((t) => [t.id, String(t.data.spot)]));
    let idsWas = new Set(stacksOf().map((t) => t.id));
    let lyingWas = stacksOf().filter((t) => t.owner === "Sal" && t.data.spot === "pile").map((t) => ({ id: t.id, p: [...t.p] }));
    let F = -1, roll: Thing | undefined, rollLay: readonly number[] = [0, 0, 0];
    const rollLayWas = new Map(rollsOf().map((t) => [t.id, [...t.p]]));
    let made: Thing[] = [];
    while (world.tick < at + BEFORE) {
      engine.step(1);
      const gone = rollsOf().find((t) => String(t.data.spot) === "gone" && spotWas.get(t.id) !== undefined && spotWas.get(t.id) !== "gone");
      if (gone) { F = world.tick - 1; roll = gone; rollLay = rollLayWas.get(gone.id) ?? gone.p; made = stacksOf().filter((t) => !idsWas.has(t.id)); break; }
      spotWas = new Map(rollsOf().map((t) => [t.id, String(t.data.spot)]));
      idsWas = new Set(stacksOf().map((t) => t.id));
      lyingWas = stacksOf().filter((t) => t.owner === "Sal" && t.data.spot === "pile").map((t) => ({ id: t.id, p: [...t.p] }));
      for (const t of rollsOf()) rollLayWas.set(t.id, [...t.p]);
    }
    if (F < 0 || !roll) return { seed, at, F, lines: [`no roll of Sal's went out of his money from ${at - BEFORE} to ${at + BEFORE}`], pieces: [] as Piece[], did: "", lying: 0, wristMm: NaN, wristTick: -1, inAnother: [] as string[], money: [] as string[] };
    const own = typeof roll.data.mvOwn === "number" ? roll.data.mvOwn : null;
    const stamped = stacksOf().filter((t) => !made.includes(t) && ((own !== null && t.data.mvOwn === own) || t.data.mvFirst === F || t.data.mvFirst === F + 1) && t.data.mvSeat === "Sal");
    const things = [roll, ...made, ...stamped];
    const act0 = sal();
    const stampOf = (t: Thing) => (t.data.mvKind === undefined ? "no stamp" : `${String(t.data.mvSeat)} ${String(t.data.mvKind)} ${String(t.data.mvNth)}/${String(t.data.mvOf)}${t.data.mvFromHand === true ? " from his hand" : ""}${t.data.mvAlone === true ? " ALONE" : ""}${typeof t.data.mvOwn === "number" ? " own" : ""}`);
    const rows = new Map<string, Piece>(things.map((t) => [t.id, {
      id: t.id, kind: t.kind, stamp: stampOf(t), made: made.includes(t), steps: "none", touch: -1, letGo: -1, first: [...t.p], fromRollMm: flat(t.p, rollLay) * 1000,
      touchBoneMm: NaN, touchBone: "", touchTipMm: NaN, touchTip: "", rideTicks: 0, rideBoneMm: 0, rideBoneTick: -1, rideBone: "", rideTipMm: 0, rideTipTick: -1,
      nearBoneMm: Infinity, nearBoneTick: -1, nearTipMm: Infinity, nearTipTick: -1, stepMm: 0, stepTick: -1, rest: "",
      seenFirst: -1, seenAt: [0, 0, 0], seenBoneMm: NaN, seenTipMm: NaN, seenTicks: 0, movedFarMm: 0, movedFarTick: -1, movedTicks: 0,
    }]));
    const did: string[] = [];
    const tickLines: string[] = [];
    const lastAt = new Map<string, readonly number[]>();
    // HIS RIGHT WRIST'S STEP, tick by tick, from the break to the end of the read (the bone hand_R, in the room).
    let wristWas: THREE.Vector3 | null = null, wristMm = 0, wristTick = -1;
    const wristNow = new THREE.Vector3();
    // ONE STACK DRAWN IN ANOTHER: two stacks of the break, both seen on a tick, their outlines meeting in the flat
    // (things.ts, stacksMeet) and their middles less than a stack's height apart in height.
    const pairs = new Map<string, { ticks: number; deepMm: number; deepTick: number; first: number; last: number; parts: string }>();
    // THE MONEY: the table's count of his money and of the pot against the game's, on every tick of the read.
    const moneyOff: string[] = [];
    const ids0 = new Set((world.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id));
    let gameWas: { sal: number; pot: number } | null = null;
    const happened: string[] = [];
    let until = Math.max(F + 1, act0?.actionUntil ?? F + 1);
    const read = () => {
      const shown = world.tick;
      const a = sal();
      const say = a ? `${a.action}.${a.variant} ${a.actionSince}-${a.actionUntil}${a.cutOf ? ` (cut of ${a.cutOf.action})` : ""}` : "none";
      if (did.at(-1) !== say) did.push(say);
      seated.men.Sal.drawAt(world, shown);
      seated.men.Sal.root.updateMatrixWorld(true);
      const parts: string[] = [];
      seated.bones.Sal.R.getWorldPosition(wristNow);
      const wristStep = wristWas ? wristWas.distanceTo(wristNow) * 1000 : 0;
      if (wristStep > wristMm) { wristMm = wristStep; wristTick = shown; }
      wristWas = (wristWas ?? new THREE.Vector3()).copy(wristNow);
      // (The game's of this tick or of the tick before: the table shows a push the step after the game counts it; tests/table.awardride, 3.)
      const view = world.game.view as { potStacks?: number; seats?: Record<string, { stacks?: number }> } | undefined;
      const tSal = worthOf(moneyOf(world.things, "Sal")), tPot = worthOf(potOf(world.things));
      const game = { sal: Number(view?.seats?.Sal?.stacks), pot: Number(view?.potStacks) };
      if (!((tSal === game.sal && tPot === game.pot) || (gameWas && tSal === gameWas.sal && tPot === gameWas.pot))) moneyOff.push(`${shown}: his ${tSal} (the game ${game.sal}), the pot ${tPot} (the game ${game.pot})`);
      gameWas = game;
      for (const h of (world.game.happenings ?? []) as { kind: string; seat?: string }[]) happened.push(`${shown - F}:${h.kind}${h.seat ? `:${h.seat}` : ""}`);
      const seenNow: { id: string; p: readonly number[]; yaw: number; part: string }[] = [];
      for (const t of things) {
        const r = rows.get(t.id)!;
        const sm = stepsOnMove(world.things.list as Thing[], t);
        if (sm) {
          const kind = sm.alone ? "alone" : "hand";
          if (r.steps === "none" || kind === "hand") r.steps = kind;
          if (!sm.alone) { r.touch = sm.steps.touch; r.letGo = sm.steps.letGo; }
        }
        if (t.where === "away") { lastAt.delete(t.id); continue; }
        const d = drawnOnMove(world, t, shown);
        const p = d ? d.p : t.p;
        const part = d ? String(d.part) : "world";
        // Seen: drawn and not hidden (tests/table.awardride reads it so: where the table draws none, a thing in a man's keeping is not seen).
        const seen = d ? d.hidden !== true : t.where !== "man";
        const b = near(bones, p), tp = near(tips, p);
        if (!seen) { lastAt.delete(t.id); parts.push(`${t.id.replace("stack.Sal.", "s").replace("roll.Sal.", "r")} ${part} NOT SEEN`); continue; }
        r.seenTicks++;
        if (t.kind === "stack") seenNow.push({ id: t.id.replace("stack.Sal.", "s"), p: [p[0]!, p[1]!, p[2]!], yaw: yawOf(d ? d.q : t.q), part });
        if (r.seenFirst < 0) { r.seenFirst = shown; r.seenAt = [p[0]!, p[1]!, p[2]!]; r.seenBoneMm = b.mm; r.seenTipMm = tp.mm; }
        const was = lastAt.get(t.id);
        if (was) {
          const s = dist(was, p) * 1000;
          if (s > r.stepMm) { r.stepMm = s; r.stepTick = shown; }
          if (s > 0.05) { r.movedTicks++; if (b.mm > r.movedFarMm) { r.movedFarMm = b.mm; r.movedFarTick = shown; } }
        }
        lastAt.set(t.id, [p[0]!, p[1]!, p[2]!]);
        if (b.mm < r.nearBoneMm) { r.nearBoneMm = b.mm; r.nearBoneTick = shown; }
        if (tp.mm < r.nearTipMm) { r.nearTipMm = tp.mm; r.nearTipTick = shown; }
        if (shown === r.touch) { r.touchBoneMm = b.mm; r.touchBone = b.name; r.touchTipMm = tp.mm; r.touchTip = tp.name; }
        if (part === "rides") {
          r.rideTicks++;
          if (b.mm > r.rideBoneMm) { r.rideBoneMm = b.mm; r.rideBoneTick = shown; r.rideBone = b.name; }
          if (tp.mm > r.rideTipMm) { r.rideTipMm = tp.mm; r.rideTipTick = shown; }
        }
        r.rest = `${t.owner === null ? "the pot's" : String(t.owner)} spot ${String(t.data.spot)}${t.data.path === true ? " ON A WAY" : ""} ${mm(p)}`;
        parts.push(`${t.id.replace("stack.Sal.", "s").replace("roll.Sal.", "r")} ${part} bone ${b.mm.toFixed(0)} tip ${tp.mm.toFixed(0)}`);
      }
      for (let i = 0; i < seenNow.length; i++) for (let j = i + 1; j < seenNow.length; j++) {
        const A = seenNow[i]!, B = seenNow[j]!;
        const deep = (STACK_HIGH - Math.abs(A.p[1]! - B.p[1]!)) * 1000;
        if (deep <= IN_ANOTHER_MM || !stacksMeet(A.p[0]!, A.p[2]!, A.yaw, B.p[0]!, B.p[2]!, B.yaw)) continue;
        const key = `${A.id}+${B.id}`;
        const was = pairs.get(key) ?? { ticks: 0, deepMm: 0, deepTick: -1, first: shown, last: shown, parts: "" };
        was.ticks++; was.last = shown;
        if (deep > was.deepMm) { was.deepMm = deep; was.deepTick = shown; was.parts = `${A.part} and ${B.part}`; }
        pairs.set(key, was);
      }
      // (What ./pay.ts asks of his fingers on this tick, by his body's last whole step, and how far his nearest finger's end is from it.)
      const K = config.clock.tickHz / config.clock.puppetStepHz;
      const ask = a ? payHoldAt(world.things.list as Thing[], shown - ((shown - a.actionSince) % K), K) : null;
      let askSay = "ask none";
      if (ask) {
        // (Which way the nearest finger's end is off the place asked, and how straight his right arm is: his shoulder to his wrist over its two bones' lengths.)
        const nt = near(tips, ask.hold);
        const tipAt = new THREE.Vector3();
        tips.find((t) => t.name === nt.name)?.getWorldPosition(tipAt);
        const root = seated.men.Sal.root;
        const pS = new THREE.Vector3(), pE = new THREE.Vector3();
        root.getObjectByName("upper_arm_R")?.getWorldPosition(pS);
        root.getObjectByName("forearm_R")?.getWorldPosition(pE);
        const reach = pS.distanceTo(wristNow) / (pS.distanceTo(pE) + pE.distanceTo(wristNow));
        // (What stands near under his hand, where his fingers are more than 50 mm over the place asked: the boxes ./pay.ts gives his arm, within 250 mm of it in the flat.)
        if (tipAt.y - ask.hold[1] > 0.05 || process.env.MIXED_ARM) tickLines.push(`  ${shown} HIS ARM: shoulder ${mm([pS.x, pS.y, pS.z])} elbow ${mm([pE.x, pE.y, pE.z])} wrist ${mm([wristNow.x, wristNow.y, wristNow.z])}; the break's stacks seen, each with its turn about the up axis in degrees: ${seenNow.map((q) => `${q.id} ${((q.yaw * 180) / Math.PI).toFixed(0)}`).join(" ")}`);
        if (tipAt.y - ask.hold[1] > 0.05) tickLines.push(`  ${shown} UNDER HIS HAND: ${ask.under.filter((u) => Math.hypot(u.p[0] - ask.hold[0], u.p[2] - ask.hold[2]) < 0.25).map((u) => `${(world.things.list as Thing[]).find((t) => t && t.p === u.p)?.id ?? "?"}${mm(u.p)} turned ${((yawOf(u.q as Thing["q"]) * 180) / Math.PI).toFixed(0)}`).join(" ")}`);
        askSay = `ask (${mm(ask.hold)}) share ${ask.share.toFixed(2)} under ${ask.under.length} tip ${nt.mm.toFixed(0)} ${nt.name} off (${mm([tipAt.x - ask.hold[0], tipAt.y - ask.hold[1], tipAt.z - ask.hold[2]])}) arm ${reach.toFixed(3)}`;
      }
      tickLines.push(`  ${shown} (+${shown - F}) ${a?.action ?? "none"}: ${parts.join("; ")}; wrist ${wristStep.toFixed(1)}; ${askSay}`);
    };
    read();
    while (world.tick < until + AFTER) {
      engine.step(1);
      const a = sal();
      // (The action he pays with begins on a whole step of his body after the break: +1 to +4 on these four nights. Within 8 ticks of it.)
      if (a && a.actionSince <= F + 8 && a.actionUntil > until) until = a.actionUntil;
      read();
    }
    const pieces = [...rows.values()];
    const inAnother = [...pairs].map(([key, q]) => `${key} on ${q.ticks} ticks (${q.first} to ${q.last}), deepest ${q.deepMm.toFixed(1)} mm of ${(STACK_HIGH * 1000).toFixed(1)} on ${q.deepTick} (${q.parts})`);
    const twice = (world.things.list as Thing[]).filter((t, i, l) => t && l.findIndex((x) => x && x.id === t.id) !== i).map((t) => t.id);
    const fresh = (world.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.id.split(".")[1] === "Sal" && !ids0.has(t.id)).map((t) => t.id);
    const money = [...moneyOff.slice(0, 6).map((m) => `counts differ on ${m}`), ...(moneyOff.length > 6 ? [`counts differ on ${moneyOff.length} ticks in all`] : []), ...twice.map((id) => `${id} is in the list twice`), ...fresh.map((id) => `${id} was made after the break's tick`)];
    let hash = 0;
    for (const ch of happened.join("|")) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const lines = [
      `seed ${seed}: THE BREAK on tick ${F} (named ${at}): ${roll.id} out of his money, lay ${mm(rollLay)}; ${made.length} stacks made on it, ${stamped.length} more stamped with it; ${lyingWas.length} of his stacks lay in his piles the tick before${lyingWas.length ? ` (${lyingWas.map((l) => `${l.id.replace("stack.Sal.", "s")} ${(flat(l.p, rollLay) * 1000).toFixed(1)} mm flat from the roll`).join(", ")})` : ""}`,
      `  his actions from it (action.variant since-until): ${did.join(" -> ")}`,
      `  THE GAME from the break to +${world.tick - F}: ${happened.length} events, digest ${hash.toString(16)}: ${happened.slice(0, 14).join(" ")}`,
      `  HIS RIGHT WRIST's longest step in a tick: ${wristMm.toFixed(1)} mm into ${wristTick} (+${wristTick - F})`,
      `  ONE STACK IN ANOTHER (both seen, outlines meeting, middles under a stack's height apart): ${inAnother.length ? inAnother.join("; ") : "none"}`,
      `  THE MONEY: ${money.length ? money.join("; ") : `the table's count of his money and of the pot is the game's on every tick; no id twice; none of his made after the break's tick`}`,
      ...pieces.map((r) => `  ${r.id} [${r.stamp}]${r.made ? " made" : ""}: steps ${r.steps}${r.steps === "hand" ? ` touch +${r.touch - F} let go +${r.letGo - F}` : ""}; first at ${mm(r.first)}, ${r.fromRollMm.toFixed(1)} mm flat from where the roll lay; AT THE TOUCH bone ${f1(r.touchBoneMm)} mm (${r.touchBone}), finger's end ${f1(r.touchTipMm)} mm (${r.touchTip}); RIDING ${r.rideTicks} ticks: bone most ${f1(r.rideBoneMm)} mm on ${r.rideBoneTick} (${r.rideBone}), finger's end most ${f1(r.rideTipMm)} mm on ${r.rideTipTick}; SEEN ${r.seenTicks} ticks, first on ${r.seenFirst} (+${r.seenFirst - F}) at ${mm(r.seenAt)}: bone ${f1(r.seenBoneMm)} mm, finger's end ${f1(r.seenTipMm)} mm; MOVED WHILE SEEN on ${r.movedTicks} ticks, bone then most ${f1(r.movedFarMm)} mm on ${r.movedFarTick}; NEAREST ON ALL SEEN TICKS bone ${f1(r.nearBoneMm)} mm on ${r.nearBoneTick}, finger's end ${f1(r.nearTipMm)} mm on ${r.nearTipTick}; its longest step seen ${r.stepMm.toFixed(1)} mm into ${r.stepTick}; last ${r.rest}`),
    ];
    if (OUT) console.log(`B9816 ${tier} ${lines.join("\n")}\n  TICK BY TICK (nearest bone and nearest finger's end to each piece, mm):\n${tickLines.join("\n")}`);
    return { seed, at, F, lines, pieces, did: did.join(" -> "), lying: lyingWas.length, wristMm, wristTick, inAnother, money };
  } finally {
    offSal();
    seated.leave();
  }
};

describe.each(TIERS)("%s: Sal's own roll broken in a night as played: his hand against every piece of the break (B9816)", (tier) => {
  it.each(NIGHTS)("seed $seed, the break named on tick $at ($said): every stack has a hand's steps and a bone of his hand within 60 mm at its touch and on its ride", async ({ seed, at }) => {
    const m = await measure(tier, seed, at);
    const stacks = m.pieces.filter((r) => r.kind === "stack");
    const faults: string[] = [];
    if (m.F < 0) faults.push("no break found");
    for (const r of stacks) {
      const id = r.id.replace("stack.Sal.", "s");
      if (r.steps !== "hand") faults.push(`1 ${id} steps ${r.steps}`);
      else {
        if (!(r.touchBoneMm <= BONE_MOST_MM)) faults.push(`2 ${id} at the touch bone ${f1(r.touchBoneMm)} mm`);
        if (r.rideBoneMm > BONE_MOST_MM) faults.push(`3 ${id} riding bone ${f1(r.rideBoneMm)} mm on ${r.rideBoneTick}`);
      }
      if (r.made && !(r.seenBoneMm <= BONE_MOST_MM)) faults.push(`4 ${id} first seen on ${r.seenFirst} with the nearest bone ${f1(r.seenBoneMm)} mm (finger's end ${f1(r.seenTipMm)} mm)`);
    }
    for (const r of m.pieces.filter((x) => x.kind === "roll")) {
      if (r.steps !== "hand") faults.push(`1 ${r.id} steps ${r.steps}`);
      if (r.movedFarMm > BONE_MOST_MM) faults.push(`5 ${r.id} seen moving on ${r.movedTicks} ticks, the nearest bone then most ${f1(r.movedFarMm)} mm on ${r.movedFarTick}`);
    }
    for (const q of m.inAnother) faults.push(`6 one in another: ${q}`);
    if (m.wristMm > WRIST_STEP_MOST_MM) faults.push(`7 his right wrist steps ${m.wristMm.toFixed(1)} mm into ${m.wristTick}`);
    for (const q of m.money) faults.push(`8 ${q}`);
    expect(faults, `${m.lines.join("\n")}\nFAULTS (bar ${BONE_MOST_MM} mm):`).toEqual([]);
  });
});
