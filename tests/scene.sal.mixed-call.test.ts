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
// Printed beside them: each piece's longest step from one seen tick to the next.
// The ends of his fingers are printed beside the bones and not asked (no bar of the lead's for them is known here).
// MEASURED on 52e9358d3f (the whole game's joiner's C2), rough, Dec 17, 2026, 12:17 AM MT. The breaks are a tick
// before the ticks named. RED on three of the four nights, kept red: nothing of the product is changed here.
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
// WHAT IT DOES NOT SHOW: the look of anything; the film tier; a page; a night played by a person's hands; whether the
// table's counts hold (tests/table.awardride has them). Nothing of the product is written by this file.
// Env: MIXED_ONLY ("6", a seed: that night alone), MIXED_OUT=1 (the printed lines), MIXED_BEFORE (240), MIXED_AFTER (60).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });

/** tests/table.awardride, BONE_MOST_M: the most a hand's nearest bone is from the middle of a stack it touches or carries. */
const BONE_MOST_MM = 60;
const BEFORE = Number(process.env.MIXED_BEFORE ?? 240);
const AFTER = Number(process.env.MIXED_AFTER ?? 60);
const OUT = process.env.MIXED_OUT === "1";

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

const measure = async (seed: number, at: number) => {
  await readTheList();
  const seated: SeatedMen = await seatThree("rough");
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
    if (F < 0 || !roll) return { seed, at, F, lines: [`no roll of Sal's went out of his money from ${at - BEFORE} to ${at + BEFORE}`], pieces: [] as Piece[], did: "", lying: 0 };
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
    let until = Math.max(F + 1, act0?.actionUntil ?? F + 1);
    const read = () => {
      const shown = world.tick;
      const a = sal();
      const say = a ? `${a.action}.${a.variant} ${a.actionSince}-${a.actionUntil}${a.cutOf ? ` (cut of ${a.cutOf.action})` : ""}` : "none";
      if (did.at(-1) !== say) did.push(say);
      seated.men.Sal.drawAt(world, shown);
      seated.men.Sal.root.updateMatrixWorld(true);
      const parts: string[] = [];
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
      tickLines.push(`  ${shown} (+${shown - F}) ${a?.action ?? "none"}: ${parts.join("; ")}`);
    };
    read();
    while (world.tick < until + AFTER) {
      engine.step(1);
      const a = sal();
      if (a && a.actionSince <= F + 2 && a.actionUntil > until) until = a.actionUntil;
      read();
    }
    const pieces = [...rows.values()];
    const lines = [
      `seed ${seed}: THE BREAK on tick ${F} (named ${at}): ${roll.id} out of his money, lay ${mm(rollLay)}; ${made.length} stacks made on it, ${stamped.length} more stamped with it; ${lyingWas.length} of his stacks lay in his piles the tick before${lyingWas.length ? ` (${lyingWas.map((l) => `${l.id.replace("stack.Sal.", "s")} ${(flat(l.p, rollLay) * 1000).toFixed(1)} mm flat from the roll`).join(", ")})` : ""}`,
      `  his actions from it: ${did.join(" -> ")}`,
      ...pieces.map((r) => `  ${r.id} [${r.stamp}]${r.made ? " made" : ""}: steps ${r.steps}${r.steps === "hand" ? ` touch +${r.touch - F} let go +${r.letGo - F}` : ""}; first at ${mm(r.first)}, ${r.fromRollMm.toFixed(1)} mm flat from where the roll lay; AT THE TOUCH bone ${f1(r.touchBoneMm)} mm (${r.touchBone}), finger's end ${f1(r.touchTipMm)} mm (${r.touchTip}); RIDING ${r.rideTicks} ticks: bone most ${f1(r.rideBoneMm)} mm on ${r.rideBoneTick} (${r.rideBone}), finger's end most ${f1(r.rideTipMm)} mm on ${r.rideTipTick}; SEEN ${r.seenTicks} ticks, first on ${r.seenFirst} (+${r.seenFirst - F}) at ${mm(r.seenAt)}: bone ${f1(r.seenBoneMm)} mm, finger's end ${f1(r.seenTipMm)} mm; MOVED WHILE SEEN on ${r.movedTicks} ticks, bone then most ${f1(r.movedFarMm)} mm on ${r.movedFarTick}; NEAREST ON ALL SEEN TICKS bone ${f1(r.nearBoneMm)} mm on ${r.nearBoneTick}, finger's end ${f1(r.nearTipMm)} mm on ${r.nearTipTick}; its longest step seen ${r.stepMm.toFixed(1)} mm into ${r.stepTick}; last ${r.rest}`),
    ];
    if (OUT) console.log(`B9816 rough ${lines.join("\n")}\n  TICK BY TICK (nearest bone and nearest finger's end to each piece, mm):\n${tickLines.join("\n")}`);
    return { seed, at, F, lines, pieces, did: did.join(" -> "), lying: lyingWas.length };
  } finally {
    offSal();
    seated.leave();
  }
};

describe("Sal's own roll broken in a night as played: his hand against every piece of the break (B9816)", () => {
  it.each(NIGHTS)("seed $seed, the break named on tick $at ($said): every stack has a hand's steps and a bone of his hand within 60 mm at its touch and on its ride", async ({ seed, at }) => {
    const m = await measure(seed, at);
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
    expect(faults, `${m.lines.join("\n")}\nFAULTS (bar ${BONE_MOST_MM} mm):`).toEqual([]);
  });
});
