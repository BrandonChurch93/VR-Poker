// VINCE'S RAISE OF SIX OUT OF HIS ROLL AND HIS ONE RAIL STACK (the lead's B10691, Dec 17, 2026: "missed registration
// in reach.ts: Vince raise 6, all 5 from roll in place, 1 lying loose rail stack on pile 2. Legacy single grip tries
// to touch points 384 mm apart. Prefer separate roll and rail touches, no retiming of play ... no accepting a mere
// mark"). MEASURED before, night.first seed 9, the raise sent on tick 120819 (the joiner's table.awardride, ABC, RJ
// and RK): the roll out of his money with no hand's move for it; stack.Vince.14, the one on the rail, touched with
// no bone of his hand nearer than 347.3 mm.
//
// A MADE WORLD (the joiner's, B10691: the table's own system, Vince's own puppet, one stack of his on his rail
// pile 2 where the night had it, his roll in its place, the game's move "raise, 6 stacks"), with his real body
// seated and his real reach registered (./men.reach.helpers `seatMen`). By ticks only. No headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { showsSystem, system } from "../src/scenes/table";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { TABLE } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { clipSteps } from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen, type Tier } from "./men.reach.helpers";

const clock = clockNumbers(config);
const MAN = "Vince" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
/** Where the night had his one stack: his rail pile 2, its lowest place. Metres, the room. */
const LIE: Vec3 = [-0.4446, 0.755, 0.3323];
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number) => (m * 1000).toFixed(1);

/** The bars, metres: a bone of the hand at what it carries; the carried thing to the giver's hold; a thing's step and the wrist's step in a tick. */
const BAR = { bone: 0.06, hold: 0.03, step: 0.06, wrist: 0.06 } as const;
/** A stack's height, metres (src/scenes/men/reach.ts, REACH.stackM). */
const STACK_M = 0.006;

const handOf = (root: THREE.Object3D) => {
  const bones: THREE.Object3D[] = [];
  let wrist: THREE.Object3D | null = null;
  root.traverse((o) => {
    if (o.name === "hand_R") wrist = o;
    if (/^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_R$/.test(o.name)) bones.push(o);
  });
  const v = new THREE.Vector3();
  return {
    count: bones.length,
    wrist: (): Vec3 => { (wrist as THREE.Object3D | null)?.getWorldPosition(v); return [v.x, v.y, v.z]; },
    nearest: (at: readonly number[]): { d: number; bone: string } => {
      let d = Infinity, bone = "";
      for (const b of bones) { b.getWorldPosition(v); const q = far([v.x, v.y, v.z], at); if (q < d) { d = q; bone = b.name; } }
      return { d, bone };
    },
  };
};

interface Piece { id: string; kind: string; move: string; nth: number; of: number; fromHand: boolean; hand: boolean; touch: number; letGo: number; boneMost: number; boneAt: string; holdMost: number; stepMost: number; stepAt: number; own: boolean }

const run = async (tier: Tier, raise: number, lie: Vec3 | "as laid", seed: number, cut = -1) => {
  await readTheList();
  const seated = await seatMen(tier);
  try {
    forgetNoSteps();
    seated.enter();
    const world: World = emptyWorld(config, seed);
    const ctx: Ctx = { config, random: createRandom(seed), clock };
    system.init(world, ctx);
    // (his action lasts as long as the clip drawn for it, as in the game: src/scenes/vince/index.ts, `clipSteps`)
    const puppet = makeManSystem(CHARACTERS.Vince, { places: false, clipSteps });
    puppet.init(world, ctx);
    const step = (pay = false, knock = false) => {
      const tick = world.tick;
      const inputs = stillInputs(tick, config);
      system.step(world, inputs, tick, ctx);
      world.game.happenings = pay ? [{ kind: "move", seat: MAN, round: "after_draw", move: "raise", stacks: raise, dollars: raise * config.game.stackValue, lastRaiseAllowed: true, allIn: false, raisedWhose: "You", foldedWhenCheckWasFree: false, tick, hand: 1 }] as never
        // (the made cut: a check of his own said while his raise is still drawn; the table moves nothing for a check, he knocks)
        : knock ? [{ kind: "move", seat: MAN, round: "after_draw", move: "check", stacks: 0, dollars: 0, lastRaiseAllowed: true, allIn: false, raisedWhose: null, foldedWhenCheckWasFree: false, tick, hand: 1 }] as never : [];
      showsSystem.step(world, inputs, tick, ctx);
      puppet.step(world, inputs, tick, ctx);
      world.tick = tick + 1;
    };
    const F = 8 * K;
    while (world.tick < F - 1) step();
    const stacks = moneyOf(world.things, MAN).filter((s) => s.kind === "stack");
    // (the control: his lowest stack of all, left where the table laid it, on the felt)
    const lone = lie === "as laid" ? [...stacks].sort((a, b) => a.p[1] - b.p[1] || (a.id < b.id ? -1 : 1))[0]! : stacks.filter((s) => s.data.pile === 2).sort((a, b) => a.p[1] - b.p[1])[0] ?? stacks[0]!;
    const laidAt: Vec3 = [lone.p[0], lone.p[1], lone.p[2]];
    for (const t of stacks) if (t !== lone) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    if (lie !== "as laid") {
      lone.p = [lie[0], lie[1], lie[2]]; lone.v = [0, 0, 0]; lone.where = "table"; lone.heldBy = null;
      lone.data.on = "rail"; lone.data.pile = 2; lone.data.spot = "pile"; lone.data.path = false;
    }
    const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
    const roll = rolls[0]!;
    for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
    const before = counts();
    const madeBefore = new Set(world.things.list.filter((t) => t && t.kind === "stack").map((t) => t!.id));
    step(true);
    const after = counts();
    const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && !madeBefore.has(t.id) && t.id.startsWith(`stack.${MAN}.`));
    const all = [roll, lone, ...five];
    const hand = handOf(seated.men.Vince.root);
    const rows = new Map<string, Piece>();
    const last = new Map<string, Vec3>();
    const changeOut = new Set<string>();
    const clips = new Set<string>();
    let wristMost = 0, wristAt = -1, lastWrist: Vec3 | null = null, lastStep = -1, sumOff = 0, endTick = -1, reverted = -1;
    let action = "";
    let underFelt = -Infinity, columnOff = 0, rode = 0, seenBoth = 0, cutAction = "", pushSince = -1;
    const cuts = new Map<string, number>();
    const bothAt: number[] = [];
    let wristAtCut = 0;
    const atRest = () => all.slice(1).every((t) => t.where === "table" && t.data.spot === "pot" && t.data.path !== true && t.owner === null) && roll.where === "away";
    for (let n = 0; n < 70 * K; n++) {
      const now = world.tick;
      const s = world.men[MAN];
      if (!action && s.action !== "idle") { action = `${String(s.action)} variant ${String(s.variant)} since ${String(s.actionSince)} until ${String(s.actionUntil)}`; pushSince = Number(s.actionSince); }
      if (action && !cutAction && Number(s.actionSince) !== pushSince) cutAction = `${String(s.action)} since +${Number(s.actionSince) - (F - 1)}, cut ${String((s as { cut?: unknown }).cut)}`;
      const shown = seated.men.Vince.drawAt(world, now) as { now: { name: string; step: number; as: string } };
      if (shown.now.as === "PLAYS") clips.add(shown.now.name);
      const c = counts();
      if (c.his + c.pot !== before.his + before.pot || c.his !== after.his) sumOff++;
      if (reverted < 0 && typeof roll.data.mvOwn !== "number" && roll.where !== "away") reverted = now;
      for (const t of world.things.list) if (t && t.data.mvKind === "change_out") changeOut.add(t.id);
      // The wrist's step, from one step of his body to the next (his body is drawn on whole steps).
      const bodyStep = Math.floor(now / K);
      const w = hand.wrist();
      if (lastWrist && bodyStep !== lastStep) { const d = far(w, lastWrist); if (d > wristMost) { wristMost = d; wristAt = now; } if (cut >= 0 && now > F - 1 + cut && now <= F - 1 + cut + K) wristAtCut = Math.max(wristAtCut, d); }
      if (bodyStep !== lastStep) { lastWrist = w; lastStep = bodyStep; }
      for (const t of all) {
        const d = t.data;
        if (typeof d.mvKind !== "string") continue;
        const on = stepsOnMove(world.things.list as Thing[], t);
        const draw = drawnOnMove(world, t, now);
        const pos: Vec3 = draw ? [draw.p[0], draw.p[1], draw.p[2]] : [t.p[0], t.p[1], t.p[2]];
        let r = rows.get(t.id);
        if (!r) rows.set(t.id, r = { id: t.id, kind: t.kind, move: String(d.mvKind), nth: Number(d.mvNth), of: Number(d.mvOf), fromHand: d.mvFromHand === true, hand: false, touch: -1, letGo: -1, boneMost: -1, boneAt: "", holdMost: -1, stepMost: 0, stepAt: -1, own: typeof d.mvOwn === "number" });
        if (on && !on.alone) { r.hand = true; r.touch = on.steps.touch; r.letGo = on.steps.letGo; }
        if (on && on.move.cutAt !== null && !cuts.has(t.id)) cuts.set(t.id, on.move.cutAt - (F - 1));
        const was = last.get(t.id);
        if (was && t.where !== "away") { const q = far(pos, was); if (q > r.stepMost) { r.stepMost = q; r.stepAt = now; } }
        last.set(t.id, pos);
        if (on && !on.alone && (on.move.cutAt === null || now < on.move.cutAt) && now >= on.steps.touch && now <= on.steps.letGo && t.where !== "away") {
          const near = hand.nearest(pos);
          if (near.d > r.boneMost) { r.boneMost = near.d; r.boneAt = `${near.bone}@${now}`; }
          r.holdMost = Math.max(r.holdMost, far(pos, on.steps.holdAt(now)));
        }
      }
      // The five in his hand: one column (each a stack's height over the one made before it) and none under the felt.
      const riding = five.filter((t) => { const on = stepsOnMove(world.things.list as Thing[], t); return !!on && !on.alone && (on.move.cutAt === null || now < on.move.cutAt) && now >= on.steps.touch && now <= on.steps.letGo; })
        .sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth)).map((t) => drawnOnMove(world, t, now)?.p ?? t.p);
      for (let i = 0; i < riding.length; i++) {
        const p = riding[i]!;
        underFelt = Math.max(underFelt, TABLE.feltY + STACK_M / 2 - p[1]);
        if (i > 0) { const q = riding[i - 1]!; columnOff = Math.max(columnOff, Math.abs(p[1] - q[1] - STACK_M), Math.hypot(p[0] - q[0], p[2] - q[2])); }
      }
      if (riding.length) rode = Math.max(rode, riding.length);
      // No double display (B9038): the roll and a stack of its five are never both seen on a tick.
      const seen = (t: Thing) => t.where !== "away" && drawnOnMove(world, t, now)?.hidden !== true;
      if (seen(roll) && five.some((t) => seen(t) && typeof t.data.mvKind === "string")) { seenBoth++; bothAt.push(now - (F - 1)); }
      if (endTick < 0 && atRest()) endTick = now;
      step(false, now === F - 1 + cut);
    }
    return { F: F - 1, laidAt, before, after, end: counts(), five: five.length, pieces: all.map((t) => rows.get(t.id) ?? null), changeOut: [...changeOut], sumOff, endTick, reverted, action, clips: [...clips], wristMost, wristAt, bones: hand.count, underFelt, columnOff, rode, seenBoth, cutAction, cuts: [...cuts].map(([id, at]) => `${id} +${at}`), bothAt, wristAtCut, cutAsked: cut >= 0 };
  } finally {
    seated.leave();
  }
};

const say = (tier: Tier, name: string, r: Awaited<ReturnType<typeof run>>): void => {
  console.log([
    `VINCE RAISE ${name}, ${tier}: the push on tick ${r.F}; his action ${r.action || "none"}; clips drawn ${r.clips.join(", ") || "-"}; bones of his right hand read ${r.bones}.`,
    `MONEY his ${r.before.his} -> ${r.after.his} -> ${r.end.his}, the pot ${r.before.pot} -> ${r.after.pot} -> ${r.end.pot}; made of the roll ${r.five}; ticks the money is off ${r.sumOff}; change_out stamps ${r.changeOut.length}; the break taken back on tick ${r.reverted}; all at rest from tick ${r.endTick}.`,
    ...r.pieces.map((p) => (p ? `  ${p.id} ${p.move} ${p.nth}/${p.of}${p.fromHand ? " fromHand" : ""}${p.own ? " own" : ""}: ${p.hand ? `a hand's steps, touch +${p.touch - r.F} let go +${p.letGo - r.F}; bone most ${mm(p.boneMost)} mm (${p.boneAt}); hold most ${mm(p.holdMost)} mm` : "NO HAND'S STEPS"}; longest step ${mm(p.stepMost)} mm (tick +${p.stepAt - r.F})` : "  (a piece never stamped)")),
    `  his right wrist's longest step of his body ${mm(r.wristMost)} mm (tick +${r.wristAt - r.F}).`,
    ...(r.cutAsked ? [`  CUT: ${r.cutAction}; the moves' cuts: ${r.cuts.join(", ") || "none"}; roll and five both seen on ticks ${r.bothAt.length ? `+${r.bothAt[0]} to +${r.bothAt[r.bothAt.length - 1]}` : "none"}; his wrist's step on the cut's tick ${mm(r.wristAtCut)} mm; ticks off the game's counts ${r.sumOff}.`] : []),
    `  roll and five both seen on ${r.seenBoth} ticks; the five in his hand: ${r.rode} ride together; off one column ${mm(r.columnOff)} mm; under the felt ${r.underFelt === -Infinity ? "not read" : mm(Math.max(0, r.underFelt))} mm.`,
  ].join("\n"));
};

describe("Vince's raise of six: his roll's five and his one stack on the rail (B10691)", () => {
  it.each(["rough", "film"] as const)("each of the seven is his hand's, at its own touch, %s", async (tier) => {
    const r = await run(tier, 6, LIE, 9);
    say(tier, "OF SIX", r);
    // The game's counts, as the table has them on every tick: nothing here may move them.
    expect({ his: r.before.his, pot: r.after.pot - r.before.pot, left: r.after.his, end: r.end }).toEqual({ his: 1 + WORTH, pot: 6, left: 0, end: r.after });
    expect([r.five, r.sumOff, r.changeOut], "five made of the roll, no tick off, no change out").toEqual([WORTH, 0, []]);
    expect(r.endTick, "the six lie in the pot and the roll is away").toBeGreaterThan(0);
    // Every piece is his hand's own move: the roll, the rail stack, the five.
    expect(r.reverted, "the break is his hand's, not taken back").toBe(-1);
    const pieces = r.pieces.filter((p): p is Piece => !!p);
    expect(pieces.map((p) => `${p.kind} ${p.move} ${p.nth}/${p.of}${p.fromHand ? " fromHand" : ""} ${p.hand ? "hand" : "NONE"}`)).toEqual([
      "roll roll_in 0/1 hand", "stack raise 0/6 hand", "stack raise 1/6 fromHand hand", "stack raise 2/6 fromHand hand",
      "stack raise 3/6 fromHand hand", "stack raise 4/6 fromHand hand", "stack raise 5/6 fromHand hand",
    ]);
    // Two touches: the rail stack's and the roll's are not on one tick, and the five come out of the roll's.
    const [roll, rail, ...five] = pieces;
    expect(rail!.touch, "the rail stack's touch is not the roll's").not.toBe(roll!.touch);
    expect(new Set(five.map((p) => p.touch)), "the five are touched on one tick, the tick after the roll's last").toEqual(new Set([roll!.letGo + 1]));
    // The bars, on every tick from each piece's touch to its let go.
    for (const p of pieces) {
      expect(p.boneMost, `${p.id}: a bone of his right hand at it (${p.boneAt})`).toBeLessThanOrEqual(BAR.bone);
      expect(p.boneMost, `${p.id}: read at all`).toBeGreaterThanOrEqual(0);
      expect(p.holdMost, `${p.id}: on the giver's hold`).toBeLessThanOrEqual(BAR.hold);
      expect(p.stepMost, `${p.id}: its longest step (tick +${p.stepAt - r.F})`).toBeLessThanOrEqual(BAR.step);
    }
    expect(r.wristMost, `his wrist's longest step (tick +${r.wristAt - r.F})`).toBeLessThanOrEqual(BAR.wrist);
    // The five in his hand are one column, none in another and none under the felt, on every tick they ride.
    expect(r.rode, "the five ride together").toBe(WORTH);
    expect(r.columnOff, "the five's column: off a stack's height apart, or apart sideways, metres").toBeLessThanOrEqual(1e-6);
    expect(r.underFelt, "a stack of the five under the felt, metres").toBeLessThanOrEqual(1e-6);
  }, 300_000);

  // THE INTERRUPTION (the lead's B10725): his raise of six cut by another action of his own while it is drawn (made
  // here by a check of his said on a later tick: the table moves nothing for a check, and he knocks). The table's
  // own rule for a cut stands (`move.cutAt`: what a hand has goes on alone from where it is). What is held here:
  // the game's counts on every tick, every piece's move cut on one tick, no piece lost or made twice, no piece's
  // step over the bar through the cut, the five one column over the felt until the cut, and the roll and its five
  // never both seen.
  it.each([84, 120] as const)("cut at +%d (84: while the five ride his hand; 120: after their let go): the counts are the game's and nothing is seen twice", async (cut) => {
    const r = await run("rough", 6, LIE, 9, cut);
    say("rough", `OF SIX, CUT AT +${cut}`, r);
    expect(r.cutAction, "another action of his began while the raise was drawn, as a cut").toMatch(new RegExp(`^knock since \\+${cut + 1}, cut true$`));
    const pieces = r.pieces.filter((p): p is Piece => !!p);
    expect(r.cuts, "every piece's move is cut on the one tick").toEqual(pieces.map((p) => `${p.id} +${cut + 1}`));
    expect({ his: r.before.his, pot: r.after.pot - r.before.pot, left: r.after.his, end: r.end, off: r.sumOff }).toEqual({ his: 1 + WORTH, pot: 6, left: 0, end: r.after, off: 0 });
    expect([r.five, r.changeOut, r.reverted], "five made of the roll, no change out, the break not taken back").toEqual([WORTH, [], -1]);
    expect(r.endTick, "the six lie in the pot and the roll is away").toBeGreaterThan(0);
    expect(r.seenBoth, "ticks the roll and a stack of its five are both seen").toBe(0);
    for (const p of pieces) {
      expect(p.stepMost, `${p.id}: its longest step, through the cut (tick +${p.stepAt - r.F})`).toBeLessThanOrEqual(BAR.step);
      expect(p.boneMost, `${p.id}: a bone of his right hand at it while his hand has it (${p.boneAt})`).toBeLessThanOrEqual(BAR.bone);
      expect(p.holdMost, `${p.id}: on the giver's hold while his hand has it`).toBeLessThanOrEqual(BAR.hold);
    }
    expect(r.rode, "the five in his hand before the cut").toBe(WORTH);
    expect(r.columnOff, "the five's column until the cut, metres").toBeLessThanOrEqual(1e-6);
    expect(r.underFelt, "a stack of the five under the felt, metres").toBeLessThanOrEqual(1e-6);
  }, 300_000);

  // THE CONTROL: the same world, the same raise of six, his one stack left on the felt where the table laid it and
  // not on the rail. Six of his, five of the roll, the same counts: only the place differs. That is not this
  // shape: no own break of his roll may stand for it, and the money is the game's as ever.
  it("the control: his one stack on the felt, not the rail, is not this shape", async () => {
    const r = await run("rough", 6, "as laid", 9);
    say("rough", `OF SIX, HIS STACK ON THE FELT AT (${r.laidAt.map(mm).join(", ")}) mm (control)`, r);
    expect(far(r.laidAt, LIE), "the stack is not on the rail pile").toBeGreaterThan(0.1);
    expect({ his: r.before.his, pot: r.after.pot - r.before.pot, left: r.after.his, end: r.end, off: r.sumOff }).toEqual({ his: 1 + WORTH, pot: 6, left: 0, end: r.after, off: 0 });
    const roll = r.pieces[0];
    expect(roll === null || !roll.own || r.reverted >= 0, "no own break of the six's shape stands").toBe(true);
  }, 300_000);
});
