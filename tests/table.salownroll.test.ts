// SAL'S OWN ROLL, BROKEN FOR A CALL OF HIS (the lead's B9582, Dec 16, 2026: "own Sal's call of six at 61363: supply a
// deterministic failing witness and implement the missing Sal own roll path").
//
// WHAT WAS MEASURED IN THE NIGHT (tests/table.awardride, night.first, seed 1987, no flags): roll.Sal.0 out of Sal's
// money on tick 61363, five stacks made on that tick at his hold point, stamped "call 1/6 .. 5/6 from his hand",
// nothing of the break stamped as his hand's move: the roll goes to his hold point alone.
//
// A MADE WORLD (no seed or tick of the night is written here): Sal has one stack lying in his piles and one roll; a
// call of six breaks the roll. The giver is HIS REAL ONE, registered as his scene registers it
// (src/scenes/sal/built/index.ts: registerSalHandSteps), on the rough men seated from the files on disk.
// The made world writes his action on the push's tick; the game writes it a tick later.
// Nothing here says his real hand reaches any of it: the distances are printed, not judged.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { moneyOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps, noSteps, type HandSteps } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { bakeSalHoldTracks, registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { playedFor } from "../src/scenes/sal/built/played";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
const MAN = "Sal" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const CALL = WORTH + 1;
const LEN = Math.round(clock.tickHz * 0.9);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((q) => (q * 1000).toFixed(0)).join(", ")})`;

let seated: SeatedMen;
const takeAway: (() => void)[] = [];
beforeAll(async () => {
  await readTheList();
  seated = await seatThree("rough");
}, 120000);
afterAll(() => seated?.leave());
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  // Made: of his stacks only the first lies in his piles; his first roll lies where the table laid it.
  const stacks = moneyOf(world.things, MAN).filter((t) => t.kind === "stack");
  const lies = stacks[0]!;
  for (const t of stacks.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
  const roll = rolls[0]!;
  for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const counts = () => ({ his: worthOf(moneyOf(world.things, MAN)), pot: worthOf(potOf(world.things)) });
  const man = (action: string, variant: number, since: number, until: number) => {
    (world.men as Record<string, unknown>)[MAN] = { action, variant, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  return { world, step, lies, roll, counts, man, now: () => tick };
};

const run = (variant: number) => {
  const { world, step, lies, roll, counts, man, now } = night();
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
  const liesAt: Vec3 = [lies.p[0], lies.p[1], lies.p[2]];
  const before = counts();
  const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
  const F = now();
  man("call", variant, F, F + LEN);
  const took = pushToPot(world.things, MAN, CALL, F, clock, { seat: MAN, kind: "call" });
  const after = counts();
  const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
  const atBreak = {
    roll: { seat: roll.data.mvSeat, kind: roll.data.mvKind, own: roll.data.mvOwn, spot: roll.data.spot },
    five: five.map((t) => ({ id: t.id, at: [t.p[0], t.p[1], t.p[2]] as Vec3, seat: t.data.mvSeat, kind: t.data.mvKind, own: t.data.mvOwn, fromRoll: far([t.p[0], 0, t.p[2]], [lay[0], 0, lay[2]]) })),
  };
  // Every tick of his action and 60 after: the money, and whether each piece of the break that is on a move has a hand's steps.
  let off = 0, alone = 0;
  const withSteps = new Set<string>();
  // The hand's steps of each piece as first read and as last read (many ticks apart, each asked anew of his giver).
  const firstRead = new Map<string, HandSteps>(), lastRead = new Map<string, HandSteps>();
  const stepless = new Map<string, number>();
  for (let k = 0; k < LEN + 60; k++) {
    if (now() === F + LEN) man("idle", 0, F + LEN, F + LEN + 6000);
    step();
    const tick = now();
    const c = counts();
    if (c.his !== after.his || c.pot !== after.pot) off++;
    if (roll.data.mvAlone === true) alone++;
    for (const t of [roll, lies, ...five]) {
      if (typeof t.data.mvKind !== "string" || t.where === "away") continue;
      const sm = stepsOnMove(world.things.list as Thing[], t);
      if (sm) {
        withSteps.add(t.id);
        if (!sm.alone) {
          if (!firstRead.has(t.id)) firstRead.set(t.id, sm.steps);
          lastRead.set(t.id, sm.steps);
        }
      } else if (t.data.path === true) stepless.set(t.id, (stepless.get(t.id) ?? 0) + 1);
    }
  }
  // THE HAND'S STEPS, PIECE BY PIECE: the ticks from the push, and how far the place said for a tick differs between
  // the first reading and the last, the last asked from its let go BACK to its touch (no reading leans on the one before).
  const hands = [roll, lies, ...five].map((t) => {
    const a = firstRead.get(t.id), b = lastRead.get(t.id);
    if (!a || !b) return { id: t.id, touch: NaN, letGo: NaN, differs: NaN, carried: NaN };
    let differs = Math.max(Math.abs(a.touch - b.touch), Math.abs(a.letGo - b.letGo));
    for (let k = b.letGo; k >= b.touch; k--) differs = Math.max(differs, far(a.holdAt(k), b.holdAt(k)));
    return { id: t.id, touch: a.touch - F, letGo: a.letGo - F, differs, carried: far(a.holdAt(a.touch), a.holdAt(a.letGo)) };
  });
  // AT REST (the lead's B9616: "the total of its five components at rest must equal five: only unspent change belongs
  // in that man's pile; the ones paid are owner null in the pot, including all five in this call of six. Prove that
  // along with the existing loose one"): where each of the five and the stack that lay has come to.
  const restOf = (t: Thing) => ({ id: t.id, owner: t.owner, spot: String(t.data.spot), onWay: t.data.path === true });
  const rest = { five: five.map(restOf), lies: restOf(lies), roll: { owner: roll.owner, spot: String(roll.data.spot), where: roll.where } };
  // Where his two hold points go on the performance his body plays for this call (printed only).
  const tracks = bakeSalHoldTracks(seated.men.Sal as never);
  const name = playedFor("call", variant, new Set(tracks.keys())).name;
  const track = name ? tracks.get(name) : undefined;
  const near = (pts: readonly Vec3[] | undefined, to: Vec3) => (pts && pts.length ? Math.min(...pts.map((p) => far(p, to))) : NaN);
  const reach = { clip: name, steps: track ? track.R.length : 0, rollR: near(track?.R, lay), rollL: near(track?.L, lay), liesR: near(track?.R, liesAt), liesL: near(track?.L, liesAt) };
  return { rest, hands, rollMark: roll.data.mvOwn, F, lay, liesAt, before, after, took, atBreak, off, alone, withSteps: [...withSteps].sort(), stepless: [...stepless].sort(), counted: [...noSteps].filter(([k]) => k.startsWith(`${MAN} `)).sort(), reach, rollEnd: { where: roll.where, alone: roll.data.mvAlone === true } };
};

/** B9616: of the roll's five, the paid lie in the pot with no owner and the unspent in his pile, five in all; here all five are paid, and the one that lay with them. */
const atRest = (r: ReturnType<typeof run>) => {
  const paid = r.rest.five.filter((t) => t.owner === null && t.spot === "pot" && !t.onWay);
  const kept = r.rest.five.filter((t) => t.owner === MAN && t.spot === "pile" && !t.onWay);
  console.log(`SAL OWN ROLL AT REST: of the roll's ${r.rest.five.length}: in the pot with no owner ${paid.length}, in his pile as his ${kept.length}, neither ${r.rest.five.length - paid.length - kept.length}; the stack that lay: owner ${String(r.rest.lies.owner)}, spot ${r.rest.lies.spot}; the roll: owner ${String(r.rest.roll.owner)}, spot ${r.rest.roll.spot}, ${r.rest.roll.where}.`);
  expect(paid.length + kept.length, "the roll's five at rest: paid into the pot or unspent in his pile").toBe(WORTH);
  expect(r.rest.five.filter((t) => !paid.includes(t) && !kept.includes(t)), "of the five, neither in the pot with no owner nor in his pile as his").toEqual([]);
  expect(paid, "a call of six takes all five of the roll").toHaveLength(WORTH);
  expect(kept, "none is left as change in his pile").toHaveLength(0);
  expect(r.rest.lies, "the stack that lay is paid with them").toEqual({ id: r.rest.lies.id, owner: null, spot: "pot", onWay: false });
  expect({ spot: r.rest.roll.spot, where: r.rest.roll.where }, "the roll is spent").toEqual({ spot: "gone", where: "away" });
};

describe("Sal's own roll, broken for a call of six, is his hand's move (B9582)", () => {
  // THE PERFORMANCE THE WAY IS MEASURED ON (src/scenes/sal/built/ownroll.ts, SAL_OWN_ROLL.clips): call.1, variant 0.
  for (const variant of [0]) {
    it(`call variant ${variant}: one lying stack and the five of his roll`, () => {
      const r = run(variant);
      console.log(
        `SAL OWN ROLL call variant ${variant}, performance ${r.reach.clip} (${r.reach.steps} steps): the push on tick ${r.F}, his action "call" from it, ${LEN} ticks. ` +
          `His roll lay at ${mm(r.lay)} mm, his one stack at ${mm(r.liesAt)} mm. His money ${r.before.his} -> ${r.after.his}, the pot ${r.before.pot} -> ${r.after.pot}; ticks the money differs after: ${r.off}. ` +
          `ON THE BREAK'S TICK the roll: seat ${String(r.atBreak.roll.seat)} kind ${String(r.atBreak.roll.kind)} own mark ${String(r.atBreak.roll.own)}; the ${r.atBreak.five.length} made: ` +
          r.atBreak.five.map((t) => `${t.id.replace("stack.", "")} at ${mm(t.at)} (${(t.fromRoll * 1000).toFixed(1)} mm flat from the roll) ${String(t.kind)} own ${String(t.own)}`).join("; ") +
          `. OVER THE ACTION pieces with a hand's steps: ${r.withSteps.join(", ") || "none"}; on a way with none (id, ticks): ${r.stepless.map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; ` +
          `counted with no steps: ${r.counted.map(([k, n]) => `${k} ${n}`).join(", ") || "none"}; ticks the roll is marked gone alone: ${r.alone}; the roll at the end: ${r.rollEnd.where}. ` +
          `NEAREST HIS HOLD POINTS COME on that performance (printed, not judged): to the roll right ${(r.reach.rollR * 1000).toFixed(1)} mm, left ${(r.reach.rollL * 1000).toFixed(1)} mm; to the lying stack right ${(r.reach.liesR * 1000).toFixed(1)} mm, left ${(r.reach.liesL * 1000).toFixed(1)} mm.`,
      );
      // The game's counts are as ever: six of his in the pot, none made or lost.
      expect(r.took, "stacks the push took").toHaveLength(CALL);
      expect(r.after.his + r.after.pot, "his money and the pot").toBe(r.before.his + r.before.pot);
      expect(r.off, "ticks the money differs after the push").toBe(0);
      // THE WITNESS: the break is written as his own hand's move on its tick.
      expect({ seat: r.atBreak.roll.seat, kind: r.atBreak.roll.kind, own: r.atBreak.roll.own }, "the roll on the break's tick").toEqual({ seat: MAN, kind: "roll_in", own: r.F });
      expect(r.atBreak.five, "the stacks made of the roll").toHaveLength(WORTH);
      for (const t of r.atBreak.five) {
        expect(t.own, `${t.id}: the break's mark`).toBe(r.F);
        expect(t.fromRoll, `${t.id}: made at the roll's place, flat metres from it`).toBeLessThan(1e-6);
      }
      // And it stays his hand's: the roll is never sent alone, no piece of it is on a way with no hand's steps.
      expect(r.alone, "ticks the roll is marked gone alone").toBe(0);
      expect(r.stepless, "pieces on a way with no hand's steps").toEqual([]);
      expect(r.counted, "moves of his counted with no steps").toEqual([]);
      expect(r.withSteps, "the roll has a hand's steps").toContain(`roll.${MAN}.0`);
      // THE ORDER OF HIS HAND (the lead's B9601): the roll first and still, the five the tick after its let go, the
      // stack that lies after them, all six let go on one tick; and each piece's steps read the same first and last.
      console.log(`SAL OWN ROLL HAND variant ${variant} (ticks from the push; touch, let go, carried mm, first and last reading differ mm): ` + r.hands.map((h) => `${h.id.replace("stack.", "")} +${h.touch} +${h.letGo} ${(h.carried * 1000).toFixed(1)} ${(h.differs * 1000).toFixed(6)}`).join("; "));
      const [rollH, liesH, ...fiveH] = r.hands;
      expect(r.hands.map((h) => h.id), "the pieces read").toHaveLength(WORTH + 2);
      for (const h of r.hands) {
        expect(Number.isFinite(h.touch) && Number.isFinite(h.letGo), `${h.id}: read with a hand's steps`).toBe(true);
        expect(h.differs, `${h.id}: its steps as first read and as last read, asked backwards`).toBeLessThan(1e-12);
      }
      expect(rollH!.carried, "the roll is not carried").toBeLessThan(1e-12);
      for (const h of fiveH) {
        expect(h.touch, `${h.id}: his from the tick after the roll's let go`).toBe(rollH!.letGo + 1);
        expect(h.letGo, `${h.id}: let go with the stack that lies`).toBe(liesH!.letGo);
      }
      atRest(r);
      expect(rollH!.touch, "his fingers on the roll before its let go").toBeLessThan(rollH!.letGo);
      expect(liesH!.touch, "the stack that lies is his after the five").toBeGreaterThan(fiveH[0]!.touch);
      expect(liesH!.letGo, "and is let go after its touch").toBeGreaterThan(liesH!.touch);
    });
  }
  // NOT COVERED, SAID SO: his other two call performances (call.2, call.3; variants 1 and 2). His way is measured on
  // call.1 alone, so on these his giver says nothing and the table takes the break back on the tick after: the roll
  // has no hand's steps, as before B9582. Asked here as it IS, so a change of it shows; it is no pass of those two.
  for (const variant of [1, 2]) {
    it(`call variant ${variant}: NO MEASURED WAY, the break is taken back and the game's counts hold`, () => {
      const r = run(variant);
      console.log(`SAL OWN ROLL call variant ${variant}, performance ${r.reach.clip}: NO WAY OF HIS HAND FOR IT. The roll's mark after: ${String(r.rollMark)}; pieces with steps: ${r.withSteps.join(", ") || "none"}; ticks the money differs: ${r.off}; the roll at the end: ${r.rollEnd.where}.`);
      expect(r.took, "stacks the push took").toHaveLength(CALL);
      expect(r.after.his + r.after.pot, "his money and the pot").toBe(r.before.his + r.before.pot);
      expect(r.off, "ticks the money differs after the push").toBe(0);
      expect(r.atBreak.roll.own, "the table took the shape on the break's tick").toBe(r.F);
      expect(r.rollMark, "and took the break back: no mark is left on the roll").toBeUndefined();
      expect(r.withSteps, "the roll has no hand's steps").not.toContain(`roll.${MAN}.0`);
      expect(r.stepless, "pieces on a way with no hand's steps").toEqual([]);
      atRest(r);
    });
  }
});
