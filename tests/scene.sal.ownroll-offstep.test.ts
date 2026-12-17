// SAL'S OWN ROLL AND THE LIFT OF HIS HAND BETWEEN HIS BODY'S WHOLE STEPS (the lead's B9635, Dec 16, 2026: "extend scope
// to the one narrowly guarded own-break exclusion in sal/built/moneyway.ts on a separate commit with before/after.
// Preserve holds and real moved stacks").
//
// MEASURED IN THE NIGHT before the exclusion (tests/scene.sal.body-wholestep on 89ca93237e, night.first seed 1987, his
// call of six since 61364): his right hold 5.63 mm in the off-step tick 61373 (the bar of that file's two money rows
// 5 mm; "standing unchanged, 5 on a way, 4 the tick before").
//
// A MADE WORLD: one stack of his lies, one roll; a call of six breaks the roll; his real giver and body, drawn
// on every tick. The call.1 track collects the bottom stack of the SECOND pile. The old first-pile setup is
// kept as a negative control: it cannot borrow the near pile's grip, and must pay the same six exactly once.
// ASKED: (1) what `moneyOnWay` reads as leaving his place through the action: the roll and the stack that lay (they
// stood there), and none of the five out of his hand (they stood nowhere); (2) his right hold (body.holds.R) on the
// off-step ticks of his action moves no further than that file's bar for the money's ticks, 5 mm.
// MEASURED HERE before the exclusion (on 8bff66e382): the five read as leaving on 30 ticks each; his right hold
// 7.17 mm in the off-step tick +9. After: none of the five read; the largest 0.76 mm (+2).
import * as THREE from "three";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { moneyOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { moneyOnWay } from "../src/scenes/sal/built/moneyway";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
const MAN = "Sal" as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const LEN = Math.round(clock.tickHz * 0.9);
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** His raise as the night has it (MEASURED tests/table.awardride SEED=5: "raise" variant 2 from 42864 to 42920). */
const RAISE_LEN = 56;
/** tests/scene.sal.body-wholestep, MONEY_MOST_MM: the lead's bar for his right hold on an off-step tick that is the money's (B2905 (A)). */
const MONEY_MOST_MM = 5;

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

describe("Sal's own roll: what stood nowhere is not read as leaving his place (B9635)", () => {
  it.each([1, 0])("call of six, call.1, pile index %i: actual pickup, payment and the right hold between steps", (pile) => {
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
    const stacks = moneyOf(world.things, MAN).filter((t) => t.kind === "stack");
    const lies = stacks.filter((t) => t.data.pile === pile).sort((a, b) => a.p[1] - b.p[1])[0]!;
    expect(lies, "a real stack on the chosen pile").toBeDefined();
    if (pile === 0) expect(lies).toBe(stacks[0]);
    for (const t of stacks) if (t !== lies) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
    const roll = rolls[0]!;
    for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    const man = (action: string, variant: number, since: number, until: number) => {
      Object.assign((world.men as Record<string, object>)[MAN]!, { action, variant, actionSince: since, actionUntil: until, args: [], queue: [] });
    };
    takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
    const sal = seated.men.Sal as unknown as { drawAt(w: World, t: number): void; root: THREE.Object3D; body: { holds: { R: THREE.Object3D } } };
    const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
    const F = tick;
    man("call", 0, F, F + LEN);
    const otherSeats = () => (["You", "Vince", "Donnie"] as const).map((seat) => worthOf(moneyOf(world.things, seat)));
    const others = otherSeats(), pot = worthOf(potOf(world.things));
    expect(worthOf(moneyOf(world.things, MAN))).toBe(WORTH + 1);
    const took = pushToPot(world.things, MAN, WORTH + 1, F, clock, { seat: MAN, kind: "call" });
    const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
    expect(five, "the stacks made of the roll").toHaveLength(WORTH);
    const ids = [lies, ...five].map((t) => t.id).sort();
    expect(new Set(ids).size).toBe(WORTH + 1);
    expect(took.map((t) => t.id).sort()).toEqual(ids);
    if (pile === 1) {
      expect(five.every((t) => t.data.mvOwn === F && t.data.mvFromHand === true), "each of the five: out of his hand, with the break's mark").toBe(true);
      expect([roll.data.mvOwn, lies.data.mvOwn, lies.data.mvFromHand === true]).toEqual([F, F, false]);
      expect([lies, ...five].map((t) => t.data.mvNth).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    } else {
      for (const t of [roll, lies, ...five]) expect(t.data.mvOwn, `${t.id}: not the second pile`).toBeUndefined();
    }
    const paid = () => {
      expect(worthOf(moneyOf(world.things, MAN))).toBe(0);
      expect(worthOf(potOf(world.things))).toBe(pot + WORTH + 1);
      expect(otherSeats()).toEqual(others);
    };
    paid();

    const read = new Map<string, number>();
    const at = new THREE.Vector3(), was = new THREE.Vector3();
    const moved: string[] = [];
    let most = 0, mostAt = -1, offTicks = 0;
    for (let n = 0; n < LEN; n++) {
      step();
      paid();
      const now = world.tick;
      for (const m of moneyOnWay(world.things.list as Thing[], now)) if (!m.coming) read.set(m.id, (read.get(m.id) ?? 0) + 1);
      sal.drawAt(world, now);
      sal.root.updateMatrixWorld(true);
      sal.body.holds.R.getWorldPosition(at);
      if (n > 0 && now < F + LEN && sinceBodyStep(now, F, K) > 0) {
        offTicks++;
        const mm = at.distanceTo(was) * 1000;
        if (mm > 0.01) moved.push(`+${now - F}: ${mm.toFixed(2)}`);
        if (mm > most) { most = mm; mostAt = now - F; }
      }
      was.copy(at);
    }
    const fiveRead = five.filter((t) => read.has(t.id)).map((t) => `${t.id} ${read.get(t.id)}`);
    console.log(
      `SAL OWN ROLL OFF-STEP: the push on tick ${F}, his action "call" from it, ${LEN} ticks, a step of his body ${K} ticks. READ AS LEAVING HIS PLACE (id, ticks): ` +
        `${[...read].map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; of them out of his hand of the roll: ${fiveRead.join(", ") || "none"}. ` +
        `HIS RIGHT HOLD on ${offTicks} off-step ticks of the action: over 0.01 mm on ${moved.length} (${moved.join("; ") || "none"}); the largest ${most.toFixed(2)} mm at +${mostAt} (the bar ${MONEY_MOST_MM}).`,
    );
    // (1) THE WITNESS: nothing that stood nowhere is read as leaving.
    if (pile === 1) expect(fiveRead, "stacks out of his hand of his own roll read as leaving his place").toEqual([]);
    // What stood there is read as before (the lead: "Preserve holds and real moved stacks").
    expect(read.has(lies.id), "the stack that lay is read on its way").toBe(true);
    if (pile === 1) expect(read.has(roll.id), "the roll is read on its way").toBe(true);
    // (2) THE GUARD: his hold between his body's steps.
    expect(offTicks).toBeGreaterThan(0);
    expect(most, "his right hold's largest move in an off-step tick of the action, mm").toBeLessThanOrEqual(MONEY_MOST_MM);
    man("idle", 0, tick, tick + 6000);
    for (let n = 0; n < 90; n++) { step(); paid(); }
    expect([roll.data.spot, roll.where]).toEqual(["gone", "away"]);
    for (const t of [lies, ...five]) expect([t.owner, t.data.spot, t.data.path === true], t.id).toEqual([null, "pot", false]);
  });

  it("raise of four, raise.3, none of his lying (B9616): the roll is read on its way, the five out of his hand are not; his right hold on the off-step ticks", () => {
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
    const stacks = moneyOf(world.things, MAN).filter((t) => t.kind === "stack");
    for (const t of stacks) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    const rolls = moneyOf(world.things, MAN).filter((t) => t.kind === "roll");
    const roll = rolls[0]!;
    for (const t of rolls.slice(1)) { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
    const man = (action: string, variant: number, since: number, until: number) => {
      Object.assign((world.men as Record<string, object>)[MAN]!, { action, variant, actionSince: since, actionUntil: until, args: [], queue: [] });
    };
    takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
    const sal = seated.men.Sal as unknown as { drawAt(w: World, t: number): void; root: THREE.Object3D; body: { holds: { R: THREE.Object3D } } };
    const madeBefore = world.things.list.filter((t) => t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).length;
    const F = tick;
    man("raise", 2, F, F + RAISE_LEN);
    pushToPot(world.things, MAN, WORTH - 1, F, clock, { seat: MAN, kind: "raise" });
    const five = world.things.list.filter((t): t is Thing => !!t && t.kind === "stack" && t.id.startsWith(`stack.${MAN}.`)).slice(madeBefore);
    expect(five, "the stacks made of the roll").toHaveLength(WORTH);
    expect(five.every((t) => t.data.mvOwn === F && t.data.mvFromHand === true), "each of the five: out of his hand, with the break's mark").toBe(true);

    const read = new Map<string, number>();
    const at = new THREE.Vector3(), was = new THREE.Vector3();
    const moved: string[] = [];
    let most = 0, mostAt = -1, offTicks = 0;
    for (let n = 0; n < RAISE_LEN; n++) {
      step();
      const now = world.tick;
      for (const m of moneyOnWay(world.things.list as Thing[], now)) if (!m.coming) read.set(m.id, (read.get(m.id) ?? 0) + 1);
      sal.drawAt(world, now);
      sal.root.updateMatrixWorld(true);
      sal.body.holds.R.getWorldPosition(at);
      if (n > 0 && now < F + RAISE_LEN && sinceBodyStep(now, F, K) > 0) {
        offTicks++;
        const mm = at.distanceTo(was) * 1000;
        if (mm > 0.01) moved.push(`+${now - F}: ${mm.toFixed(2)}`);
        if (mm > most) { most = mm; mostAt = now - F; }
      }
      was.copy(at);
    }
    const fiveRead = five.filter((t) => read.has(t.id)).map((t) => `${t.id} ${read.get(t.id)}`);
    console.log(
      `SAL OWN RAISE OFF-STEP: the push on tick ${F}, his action "raise" variant 2 from it, ${RAISE_LEN} ticks, a step of his body ${K} ticks. READ AS LEAVING HIS PLACE (id, ticks): ` +
        `${[...read].map(([id, n]) => `${id} ${n}`).join(", ") || "none"}; of them out of his hand of the roll: ${fiveRead.join(", ") || "none"}. ` +
        `HIS RIGHT HOLD on ${offTicks} off-step ticks of the action: over 0.01 mm on ${moved.length} (${moved.join("; ") || "none"}); the largest ${most.toFixed(2)} mm at +${mostAt} (the bar ${MONEY_MOST_MM}).`,
    );
    // (1) THE WITNESS: nothing that stood nowhere is read as leaving.
    expect(fiveRead, "stacks out of his hand of his own roll read as leaving his place").toEqual([]);
    // What stood there is read as before (the lead: "Preserve holds and real moved stacks").
    expect(read.has(roll.id), "the roll is read on its way").toBe(true);
    // (2) THE GUARD: his hold between his body's steps.
    expect(most, "his right hold's largest move in an off-step tick of the action, mm").toBeLessThanOrEqual(MONEY_MOST_MM);
  });
});
