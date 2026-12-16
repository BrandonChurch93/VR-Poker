// A PRICE THE GAME GAVE BACK IS NOT TAKEN OFF THE FELT BY A HAND AFTER THAT (owed.ts, givenBackOf).
// The shop's builder, 9:54 AM MT Dec 16, 2026 (MEASURED by him on his price-before-thing, seed 93): boombox
// pressed 30, spent 32, the player leaves on 100, the game gives the price back on 101; the table's row stayed
// and the dealer's hand still took 5 stacks on 157; the pile showed 10 where the game counts 15.
// The lead's B8259: "Preserve gameplay ledger as owner of amount, only display follows ... Maintain table totals
// always"; B8275: "Do not cause a second charge".
//
// B8837 (the lead, 9:57): "physically return already taken cancelled money once, no replacement spend, no stranded
// debt": cases 4 and 5.
//
// CONSTRUCTED, the table's part only: the table's own system on an empty night, the game's happenings written as
// the game writes them (`money_spent`, `player_left`, `night_ended`), the dealer's action written by hand and a
// MADE-UP giver whose hold is at the aimed stack at the touch. No shop, no man's arm, no game is run here.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { GameEvent, ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { ROLL_ACTION, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { owedStacksOf } from "../src/scenes/table/owed";

const clock = clockNumbers(config);
const DEALER = config.game.dealer as ManName;
const VALUE = config.game.stackValue;
const TOUCH = 21;
const LET_GO = 42;
const LEN = 300;
const madeUp: StepsGiver = (m) => {
  if ((m.kind !== "fine" && m.kind !== "purchase") || m.action !== "take the money") return null;
  const top = m.top ?? m.from;
  const touch = m.actionSince + TOUCH;
  return { touch, letGo: m.actionSince + LET_GO, holdAt: (tick) => { const u = Math.min(1, Math.max(0, (tick - touch) / (LET_GO - TOUCH))); return [top[0] + (m.to[0] - top[0]) * 0.5 * u, top[1] + 0.01 + 0.04 * u, top[2] + (m.to[2] - top[2]) * 0.5 * u] as Vec3; } };
};
/** A made-up hand for stacks that come back out of his hand in his "break a roll" (the change's move). */
const HAND: Vec3 = [0.1, 0.9, -0.45];
const backGiver: StepsGiver = (m) => {
  if (m.kind === "change_out" && m.fromHand === true && m.action === ROLL_ACTION) {
    const touch = m.actionSince + 29;
    const letGo = m.actionSince + 43;
    return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [HAND[0], HAND[1] + 0.006 * m.nth, HAND[2] + 0.06 * u] as Vec3; } };
  }
  return madeUp(m);
};
const takeAway: (() => void)[] = [];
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
    // The game's happenings are one tick's: what was said is read by the table on that step and gone after it.
    world.game.happenings.length = 0;
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  takeAway.push(registerHandSteps(DEALER, madeUp));
  const say = (e: Record<string, unknown>) => world.game.happenings.push({ tick, ...e } as unknown as GameEvent);
  const man = (action: string, since: number) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: since + LEN, args: [], queue: [], inbox: [], awaits: [] };
  };
  /** The player's loose stacks the felt shows as his: in his pile, not gone. */
  const felt = () => world.things.list.filter((t: Thing) => t && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile").length;
  const paid = () => world.things.list.filter((t: Thing) => t && t.kind === "stack" && typeof t.data.owedRow === "number").length;
  /** Steps `ticks`; the dealer begins a "take the money" every LEN ticks from `from` on. */
  const run = (ticks: number, takesFrom: number) => {
    for (let k = 0; k < ticks; k++) {
      if (tick >= takesFrom && (tick - takesFrom) % LEN === 0) man("take the money", tick);
      step();
    }
  };
  return { world, step, say, man, felt, paid, run, now: () => tick };
};
const spend = (stacks: number, what: string) => ({ kind: "money_spent", to: "house", stacks, dollars: stacks * VALUE, what });

describe("a price the game gave back is not taken off the felt by a hand after that (owed.ts, givenBackOf; B8259)", () => {
  it("1. BOUGHT, THEN HE LEAVES BEFORE THE DEALER'S HAND: with the game's giving back said, no stack leaves his pile; without it (as it was) the hand takes the price", () => {
    for (const said of [false, true]) {
      const { world, say, felt, paid, run, now } = night();
      const had = felt();
      say(spend(5, "boombox"));
      run(68, Infinity);
      expect(owedStacksOf(world.things)).toBe(5);
      if (said) {
        say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
        say({ kind: "night_ended", reason: "left", handsPlayed: 0, playerDollars: had * VALUE, givenBack: 5 * VALUE });
      }
      run(3 * LEN, now() + 2);
      console.log(`PRICEBACK 1 (CONSTRUCTED), the giving back ${said ? "said" : "NOT said (as it was)"}: his stacks on the felt ${had} then ${felt()}; stacks a hand took for a price ${paid()}; still owed ${owedStacksOf(world.things)}; struck ${world.things.made.owedBack ?? 0}, short ${world.things.made.owedBackShort ?? 0}`);
      expect(owedStacksOf(world.things)).toBe(0);
      expect(felt()).toBe(said ? had : had - 5);
      expect(paid()).toBe(said ? 0 : 5);
      expect(world.things.made.owedBackShort ?? 0).toBe(0);
    }
  });

  it("2. HIS HAND IS ON ITS WAY TO THE TOUCH WHEN THE PRICE IS GIVEN BACK: the touch takes nothing", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(5, "boombox"));
    run(10, Infinity);
    const begins = now();
    run(TOUCH - 6, begins);
    expect(world.things.owed?.[0]?.take).not.toBeNull();
    say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
    run(2 * LEN, Infinity);
    console.log(`PRICEBACK 2 (CONSTRUCTED): his action began ${begins}, touch +${TOUCH}, given back +${now() - 2 * LEN - begins}: his stacks on the felt ${had} then ${felt()}; taken ${paid()}; still owed ${owedStacksOf(world.things)}`);
    expect(felt()).toBe(had);
    expect(paid()).toBe(0);
    expect(owedStacksOf(world.things)).toBe(0);
  });

  it("3. AN OLDER PRICE WHOSE THING WAS HANDED OVER STAYS OWED; ONLY THE NEWEST IS STRUCK; A FINE IS NEVER STRUCK; night_ended after player_left strikes nothing again", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(3, "camera"));
    say({ kind: "money_spent", to: DEALER, stacks: 1, dollars: VALUE, what: "fine" });
    say(spend(2, "extinguisher"));
    run(20, Infinity);
    expect(owedStacksOf(world.things)).toBe(6);
    say({ kind: "player_left", dollars: (had - 4) * VALUE, midHand: false, givenBack: 2 * VALUE });
    run(2, Infinity);
    const afterLeave = (world.things.owed ?? []).map((r) => `${r.what} ${r.stacks}`).join(", ");
    say({ kind: "night_ended", reason: "left", handsPlayed: 0, playerDollars: (had - 4) * VALUE, givenBack: 2 * VALUE });
    run(2, Infinity);
    const afterEnd = (world.things.owed ?? []).map((r) => `${r.what} ${r.stacks}`).join(", ");
    run(6 * LEN, now() + 1);
    console.log(`PRICEBACK 3 (CONSTRUCTED): rows after the leave [${afterLeave}], after night_ended [${afterEnd}]; his stacks on the felt ${had} then ${felt()}; stacks a hand took ${paid()}; still owed ${owedStacksOf(world.things)}; short ${world.things.made.owedBackShort ?? 0}`);
    expect(afterLeave).toBe("camera 3, fine 1");
    expect(afterEnd).toBe("camera 3, fine 1");
    expect(felt()).toBe(had - 4);
    expect(paid()).toBe(4);
    expect(owedStacksOf(world.things)).toBe(0);
  });

  it("4. HIS HAND HAD ALREADY TAKEN THE PRICE (B8837): the same stacks come back out of his hand to the player's piles, once; nothing made, nothing spent, no row left; with his 'break a roll' his hand has each", () => {
    for (const withHand of [false, true]) {
      const { world, say, man, felt, paid, run, step, now } = night();
      if (withHand) takeAway.push(registerHandSteps(DEALER, backGiver));
      const had = felt();
      const things0 = world.things.list.length;
      say(spend(5, "boombox"));
      run(LEN + 60, now() + 5);
      const took = world.things.list.filter((t: Thing) => t && t.kind === "stack" && typeof t.data.owedRow === "number").map((t: Thing) => t.id).sort();
      expect(took.length).toBe(5);
      expect(felt()).toBe(had - 5);
      const L = now();
      say({ kind: "player_left", dollars: had * VALUE, midHand: false, givenBack: 5 * VALUE });
      say({ kind: "night_ended", reason: "left", handsPlayed: 0, playerDollars: had * VALUE, givenBack: 5 * VALUE });
      const backs = () => world.things.list.filter((t: Thing) => t && typeof t.data.owedBackTick === "number");
      let most = 0;
      let moreThings = 0;
      let lieAt = -1;
      let alone = 0;
      let seenOutUnseen = 0;
      const was = new Map<string, Vec3>();
      let longest = 0;
      for (let k = 0; k < 400; k++) {
        if (withHand && now() === L + 3) man(ROLL_ACTION, now());
        if (!withHand && now() === L + 150) man("take the money", now());
        step();
        most = Math.max(most, felt());
        if (world.things.list.length !== things0) moreThings++;
        const b = backs();
        if (lieAt < 0 && b.length === 5 && b.every((t: Thing) => t.where === "table" && t.data.path !== true)) lieAt = now();
        for (const t of b) {
          const d = drawnOnMove(world, t, now());
          const hidden = d ? d.hidden === true : t.where === "man" || t.where === "away";
          const p: Vec3 = d ? d.p : [t.p[0], t.p[1], t.p[2]];
          if (t.where !== "man" && t.where !== "away" && hidden) seenOutUnseen++;
          const before = was.get(t.id);
          if (before && !hidden) longest = Math.max(longest, Math.hypot(p[0] - before[0], p[1] - before[1], p[2] - before[2]));
          if (!hidden) was.set(t.id, p); else was.delete(t.id);
        }
      }
      const b = backs();
      alone = b.filter((t: Thing) => t.data.mvAlone === true).length;
      console.log(`PRICEBACK 4 (CONSTRUCTED), ${withHand ? "he begins 'break a roll' +3 (a made-up hand)" : "he begins none (ALONE)"}: taken ${took.length} [${took.join(", ")}]; given back +0; came back ${b.length} [${b.map((t: Thing) => t.id).sort().join(", ")}], alone ${alone}; all lying +${lieAt - L}; his stacks on the felt ${had}, ${had - 5}, then ${felt()} (most ${most}); things made ${moreThings > 0 ? "SOME" : 0}; still owed ${owedStacksOf(world.things)}; taken marks left ${paid()}; out in the world and not drawn ${seenOutUnseen} stack-ticks; longest step drawn ${(longest * 1000).toFixed(1)} mm; short ${world.things.made.owedBackShort ?? 0}`);
      expect(b.map((t: Thing) => t.id).sort()).toEqual(took);
      expect(felt()).toBe(had);
      expect(most).toBe(had);
      expect(moreThings).toBe(0);
      expect(owedStacksOf(world.things)).toBe(0);
      expect(paid()).toBe(0);
      expect(lieAt).toBeGreaterThan(L);
      expect(alone).toBe(withHand ? 0 : 5);
      // The world is ahead of the drawing by no more than the puppet step the stamp waits, as a roll's change is
      // (MEASURED here: with his hand 1 stack-tick, the first stack before the stamp is written; alone 10).
      expect(seenOutUnseen).toBeLessThanOrEqual((withHand ? 1 : 5) * Math.ceil(clock.tickHz / clock.puppetStepHz));
      expect(longest).toBeLessThanOrEqual(0.06);
      expect(world.things.made.owedBackShort ?? 0).toBe(0);
      expect(b.every((t: Thing) => t.owner === "You" && t.data.spot === "pile" && t.where === "table")).toBe(true);
    }
  });

  it("5. GIVEN BACK WHILE THE TAKEN STACKS ARE STILL ON THEIR WAY OUT BY HIS HAND: they come back after they are away, once; a newer price taken comes back and an older untaken one whose thing was handed over stays owed and is taken", () => {
    const { world, say, felt, paid, run, now } = night();
    const had = felt();
    say(spend(3, "camera"));
    run(4, Infinity);
    // The older price waits (no take yet); a newer price of 2 is written; his one touch takes a column for both, oldest first.
    say(spend(2, "extinguisher"));
    const begins = now() + 6;
    run(6 + TOUCH + 3, begins);
    const tookFor = (n: number) => world.things.list.filter((t: Thing) => t && t.data.owedRow === n).length;
    const t1 = tookFor(1);
    const t2 = tookFor(2);
    const owed1 = (world.things.owed ?? []).find((r) => r.n === 1)?.stacks ?? 0;
    const owed2 = (world.things.owed ?? []).find((r) => r.n === 2)?.stacks ?? 0;
    // The newer price (2 stacks) is given back while what was taken is still on its way out.
    say({ kind: "player_left", dollars: (had - 3) * VALUE, midHand: false, givenBack: 2 * VALUE });
    run(4 * LEN, begins + LEN);
    const back = world.things.list.filter((t: Thing) => t && typeof t.data.owedBackTick === "number");
    console.log(`PRICEBACK 5 (CONSTRUCTED): at the leave, taken for the older price ${t1} (owes ${owed1}), for the newer ${t2} (owes ${owed2}); came back ${back.length} of row [${back.map((t: Thing) => t.data.owedBackRow).join(", ")}]; his stacks on the felt ${had} then ${felt()} (the game: ${had - 3}); still owed ${owedStacksOf(world.things)}; taken marks ${paid()}; short ${world.things.made.owedBackShort ?? 0}`);
    expect(t2 + owed2).toBe(2);
    expect(back.length).toBe(t2);
    expect(back.every((t: Thing) => t.data.owedBackRow === 2)).toBe(true);
    expect(felt()).toBe(had - 3);
    expect(paid()).toBe(3);
    expect(owedStacksOf(world.things)).toBe(0);
    expect(world.things.made.owedBackShort ?? 0).toBe(0);
  });
});
