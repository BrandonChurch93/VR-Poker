// THE MONEY A MAN TAKES FROM THE PLAYER, HEARD ONCE, AS THE STACK LEAVES THE PILE (the lead's B8272 and B8274, Dec 16,
// 2026: "replace grab-mark-only sound on new fine transfer stamp, once for each actual contact").
//
// WHAT WAS: `money.handle` played on the mark "grab" of the man's "take the money" (a row of MARK_SOUNDS), 21 ticks
// into the action, whether a stack was under his hand or not. The table's builder: when his hand has no reach, the
// action is cut or the player took the stack, nothing moves and the sound still plays (his mail, 12:26 AM MT).
//
// WHAT IS: the table that keeps the money owed (`world.things.owed`, src/scenes/table/owed.ts on its own branch)
// writes ONE row of world.things.happened on the tick a man's hand takes the stacks out of the player's pile: what
// "activity", cue "money.fine" (a fine to a man) or "money.price" (the house's price), at where the top stack lay.
// The sound listens (ACTIVITY_SOUNDS): one play of money.handle at that place, on that tick. On such a table the mark
// is silent (`unlessOwedKept`). On a table that keeps no such rows the mark sounds as before, so that no tree is mute.
//
// WHAT IS ASKED: (1) by the rule alone, both ways; (2) a row handed as the table writes it (STATED shape, its
// commit bdd4c304d6: not this tree's code) is one play at its place, a tick with no row is none, and the man's mark
// adds none; (3) the gag's own night (temper.sal.3, nothing handed): the plays of money.handle are the table's rows,
// tick for tick, where the table keeps the money owed; else the one play on the mark.
//
// (4) (the lead's B8306: "run physical fine/price with the seated giver on the user path and confirm the sole
// money.handle plays on real receipt") the three men seated from their shipped bodies and Sal's own giver registered
// (the page's way: seatThree, registerSalHandSteps), then the fine (the gag temper.sal.3) and a price (the card's own
// press `shop.buy:lighter`, night.later, seed 1987): every play of money.handle is one take row of the table's, on its
// tick, at its place, and there is no other. How many takes there are is PRINTED, not asked: on Dec 16, 2026, 1:05
// AM MT there were none (Sal's giver answers nothing for a fine or a price, so no stack leaves the pile), and so no
// play. The day his hand takes a stack this same test holds the sound to that receipt.
// THAT DAY (Dec 16, 2026, 2:18 AM MT, the men's a1d1becd3d00 laid on this tree for the proof, not committed here): Sal
// stands and takes it. Where his hand is on the tree (`SAL_TAKES`) more is asked: one take, one receipt of the cue
// asked (money.fine, money.price), one play on it inside the take, nothing still owed.
// (5) A first fine, a second and more in one night: each is its own take, receipt and play.
//
// WHAT THIS DOES NOT SHOW: his hand at the money on the joined tree (the men's reach: STATED not built), the page, a
// speaker, how it sounds. Ticks are counted. Headset: UNKNOWN.
import { existsSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Vec3, type World } from "../src/core/world";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { forgetNoSteps, forgetSteps } from "../src/scenes/table/handsteps";
import { handsPress, presetOfGag } from "../src/shop/gags";
import { MARK_SOUNDS, createSoundSystem, owedKept, soundsOfMarks } from "../src/sound/system";
import { ACTIVITY_SOUNDS, soundOfActivity, unheardActivities } from "../src/sound/things";
import { readTheList } from "../src/sound/testing/listread";

const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
const taking = { action: "take the money", variant: 0, args: [], actionSince: 1000, actionUntil: 1052 };
const menAt = (tick: number, things?: object) => ({ tick, men: { Sal: taking, Vince: still, Donnie: still }, ...(things ? { things } : {}) }) as unknown as World;
/** Sal's own hand takes the money on this tree (the men's a1d1becd3d00). Without it no stack leaves the pile and (4) asks only what it asked before. */
const SAL_TAKES = existsSync("src/scenes/sal/built/fine.ts");
const isTake = (r: unknown): r is { cue: string; at: Vec3 } => (r as { what?: string }).what === "activity" && ["money.fine", "money.price"].includes((r as { cue?: string }).cue ?? "");

describe("the fine taken", () => {
  it("by the rule: both cues are money.handle; the mark sounds only where the table keeps no money owed", () => {
    expect(soundOfActivity("money.fine", "stack")?.id).toBe("money.handle");
    expect(soundOfActivity("money.price", "stack")?.id).toBe("money.handle");
    expect(ACTIVITY_SOUNDS.filter((l) => l.id === "money.handle").map((l) => l.cue)).toEqual(["money.fine", "money.price"]);
    expect(MARK_SOUNDS.filter((r) => r.id === "money.handle")).toEqual([{ action: "take the money", mark: "grab", id: "money.handle", unlessOwedKept: true }]);
    const grab = actionMarks(menAt(1000), "Sal").filter((m) => m.mark === "grab").map((m) => m.tick);
    expect(grab.length).toBe(1);
    // a table with no rows of money owed: the mark, once, at his seat
    expect(owedKept(menAt(grab[0]!))).toBe(false);
    expect(soundsOfMarks(menAt(grab[0]!)).filter((s) => s.id === "money.handle")).toEqual([{ id: "money.handle", source: "seat:Sal", force: expect.any(Number) }]);
    // a table that keeps them (the list may be empty: the row is over): the mark is silent on every tick of the action
    expect(owedKept(menAt(grab[0]!, { owed: [] }))).toBe(true);
    for (let t = taking.actionSince; t <= taking.actionUntil; t++) expect(soundsOfMarks(menAt(t, { owed: [] })).filter((s) => s.id === "money.handle"), `tick ${t}`).toEqual([]);
  });

  it("a row as the table writes it: one play at where the stack lay, on that tick; no row, no play; the mark adds none", () => {
    const clock = clockNumbers(config);
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const sound = createSoundSystem({ gameSounds: false });
    sound.init?.(world, ctx);
    (world.things as { owed?: unknown[] }).owed = [];
    const lay: Vec3 = [0.12, 0.76, 0.31];
    const rows: Record<number, object[]> = {
      1021: [{ what: "activity", cue: "money.fine", id: "stack.7", at: lay, speed: 0, on: "Sal" }],
      1400: [{ what: "activity", cue: "money.price", id: "stack.9", at: [0.2, 0.76, 0.3], speed: 0, on: "Sal" }],
    };
    world.men.Sal = { ...world.men.Sal, ...taking } as never;
    for (let tick = 990; tick <= 1500; tick++) {
      world.tick = tick;
      if (tick > taking.actionUntil) world.men.Sal = { ...world.men.Sal, ...still, actionSince: tick, actionUntil: tick } as never;
      world.things.happened = (rows[tick] ?? []) as never;
      sound.step(world, stillInputs(tick, config), tick, ctx);
    }
    const plays = world.sound.events.filter((e) => e.id === "money.handle" && e.action === "play");
    expect(plays.map((e) => e.tick)).toEqual([1021, 1400]);
    expect(plays[0]!.at).toEqual(lay);
    expect(plays[0]!.source).toBeNull();
    expect(plays[1]!.at).toEqual([0.2, 0.76, 0.3]);
    expect([...unheardActivities(world).keys()]).toEqual([]);
  });

  it("in the gag temper.sal.3: money.handle plays where the table says a stack was taken, and nowhere else", async () => {
    await readTheList();
    const night = startNight({ preset: presetOfGag("temper.sal.3") });
    const world = night.engine.world as World;
    let fineAt = -1;
    let takeFrom = -1;
    let takeTo = -1;
    let kept = false;
    const said: { tick: number; cue: string; at: Vec3 }[] = [];
    for (let n = 0; n < 3000 && (takeTo < 0 || n < 1200); n++) {
      // The step of tick T leaves world.tick at T + 1 (src/core/engine.ts): a row read here is of tick world.tick - 1.
      night.engine.step(1);
      for (const e of world.game.happenings ?? []) if (e.kind === "money_spent" && (e as { to?: string }).to === "Sal" && fineAt < 0) fineAt = world.tick;
      for (const r of world.things.happened as readonly unknown[]) if (isTake(r)) said.push({ tick: world.tick - 1, cue: r.cue, at: [r.at[0], r.at[1], r.at[2]] });
      if (owedKept(world)) kept = true;
      const s = world.men.Sal;
      if (s.action === "take the money" && takeFrom < 0) takeFrom = s.actionSince;
      if (takeFrom >= 0 && takeTo < 0 && s.action !== "take the money") takeTo = world.tick;
    }
    night.engine.step(120);
    const plays = world.sound.events.filter((e) => e.id === "money.handle" && e.action === "play");
    console.log(`MEASURED (the gag temper.sal.3): the fine said on tick ${fineAt}; "take the money" from tick ${takeFrom} to ${takeTo}; the table keeps the money owed: ${kept}; its rows of a take on ${said.map((r) => `${r.tick} (${r.cue})`).join(", ") || "no tick"}; money.handle played on ${plays.map((e) => e.tick).join(", ") || "no tick"}`);
    expect(fineAt, "the fine is said").toBeGreaterThan(0);
    expect(takeFrom, "he takes it").toBeGreaterThanOrEqual(fineAt);
    expect(takeTo, "the take ends").toBeGreaterThan(takeFrom);
    if (kept) {
      // the table says each take: one play a row, on its tick, at where the stack lay; no play on the bare mark
      expect(plays.map((e) => e.tick)).toEqual(said.map((r) => r.tick));
      plays.forEach((e, i) => expect(e.at, `play ${i}`).toEqual(said[i]!.at));
    } else {
      // a table with no rows of money owed says no take: the one play on his mark
      expect(said).toEqual([]);
      expect(plays.length, "one play of money.handle").toBe(1);
      expect(plays[0]!.tick).toBeGreaterThanOrEqual(takeFrom);
      expect(plays[0]!.tick).toBeLessThanOrEqual(takeTo);
    }
  }, 120000);
});

describe("the fine and the price with Sal's seated giver (B8306)", () => {
  let seated: SeatedMen | null = null;
  let off: (() => void) | null = null;
  afterAll(() => {
    off?.();
    forgetSteps();
    forgetNoSteps();
    seated?.leave();
  });

  it("every play of money.handle is a take row of the table's, on its tick, at its place; how many there are is printed", async () => {
    await readTheList();
    seated = await seatThree("rough");
    off = registerSalHandSteps(seated.men.Sal as unknown as BuiltSal, config);
    const run = (name: string, cue: string, options: Parameters<typeof startNight>[0], ticks: number) => {
      const night = startNight(options);
      const world = night.engine.world as World;
      const spent: number[] = [];
      const said: { tick: number; cue: string; at: Vec3 }[] = [];
      const acts = new Set<number>();
      let takeTo = -1;
      const other: string[] = [];
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        if (acts.size > 0 && takeTo < 0 && world.men.Sal.action !== "take the money") takeTo = world.tick;
        for (const e of world.game.happenings ?? []) if (e.kind === "money_spent") spent.push(world.tick);
        for (const r of world.things.happened as readonly unknown[]) if (isTake(r)) said.push({ tick: world.tick - 1, cue: r.cue, at: [r.at[0], r.at[1], r.at[2]] });
        if (world.men.Sal.action === "take the money") acts.add(world.men.Sal.actionSince);
      }
      const plays = world.sound.events.filter((e) => e.id === "money.handle" && e.action === "play");
      const left = ((world.things as { owed?: { stacks: number }[] }).owed ?? []).reduce((a, r) => a + r.stacks, 0);
      console.log(`MEASURED with Sal's seated giver, ${name}: money spent on ${spent.join(", ") || "no tick"}; Sal's "take the money" from ${[...acts].join(", ") || "no tick"}; take rows on ${said.map((r) => `${r.tick} (${r.cue})`).join(", ") || "no tick"}; money.handle played on ${plays.map((e) => e.tick).join(", ") || "no tick"}; stacks still owed ${left}`);
      expect(owedKept(world), name).toBe(true);
      expect(spent.length, `${name}: money is spent`).toBeGreaterThan(0);
      expect(plays.map((e) => e.tick), name).toEqual(said.map((r) => r.tick));
      plays.forEach((e, i) => expect(e.at, `${name}, play ${i}`).toEqual(said[i]!.at));
      if (!SAL_TAKES) return;
      // Sal's own hand takes the money (the men's a1d1becd3d00, src/scenes/sal/built/fine.ts on this tree): ONE receipt,
      // of the cue asked, while he takes it; one play; nothing still owed; no other sound of money in that span.
      const takeFrom = Math.min(...acts);
      expect(acts.size, `${name}: one take`).toBe(1);
      expect(said.map((r) => r.cue), name).toEqual([cue]);
      expect(plays.length, `${name}: the one play`).toBe(1);
      expect(plays[0]!.tick, name).toBeGreaterThanOrEqual(takeFrom);
      expect(takeTo, `${name}: the take ends`).toBeGreaterThan(plays[0]!.tick);
      expect(left, `${name}: nothing still owed`).toBe(0);
      for (const e of world.sound.events) if (e.action === "play" && e.id.startsWith("money.") && e.tick >= takeFrom && e.tick <= takeTo && e !== plays[0]) other.push(`${e.id} ${e.tick}`);
      console.log(`MEASURED ${name}: the take ${takeFrom} to ${takeTo}; the receipt ${said[0]!.tick} (${said[0]!.cue}), ${said[0]!.tick - takeFrom} ticks in; other sounds of money in the take: ${other.join(", ") || "none"}`);
      // (Other sounds of money are the game's own, a bet pushed from a seat: printed, not asked. The mark's would be a second money.handle.)
    };
    run("the fine (the gag temper.sal.3)", "money.fine", { preset: presetOfGag("temper.sal.3") }, 2400);
    run("a price (night.later, seed 1987, shop.buy:lighter pressed on tick 30)", "money.price", { preset: "night.later", seed: 1987, mode: "capture", autoplay: true, script: [{ tick: 30, presses: ["shop.buy:lighter"] }] } as never, 3000);
  }, 300000);

  it("(5) a first fine, a second and five more in one night (night.later, seed 1987, Sal slapped nine times): each fine spent is one take row and one play of money.handle on it", () => {
    expect(seated, "the men are seated by the test before").not.toBeNull();
    const slap = handsPress({ kind: "slap", man: "Sal" });
    const at = [60, 300, 540, 1300, 1540, 1780, 2500, 2740, 2980];
    const night = startNight({ preset: "night.later", seed: 1987, mode: "capture", autoplay: true, script: at.map((tick) => ({ tick, presses: [slap] })) } as never);
    const world = night.engine.world as World;
    const spent: number[] = [];
    const said: { tick: number; cue: string; at: Vec3 }[] = [];
    const takes: number[] = [];
    for (let n = 0; n < 4200; n++) {
      night.engine.step(1);
      for (const e of world.game.happenings ?? []) if (e.kind === "money_spent" && (e as { to?: string }).to === "Sal") spent.push(world.tick - 1);
      for (const r of world.things.happened as readonly unknown[]) if (isTake(r)) said.push({ tick: world.tick - 1, cue: r.cue, at: [r.at[0], r.at[1], r.at[2]] });
      const s = world.men.Sal;
      if (s.action === "take the money" && !takes.includes(s.actionSince)) takes.push(s.actionSince);
    }
    const plays = world.sound.events.filter((e) => e.id === "money.handle" && e.action === "play");
    const left = ((world.things as { owed?: { stacks: number }[] }).owed ?? []).reduce((a, r) => a + r.stacks, 0);
    console.log(`MEASURED nine slaps of Sal on ${at.join(", ")}: fines spent on ${spent.join(", ") || "no tick"}; his takes from ${takes.join(", ") || "no tick"}; receipts on ${said.map((r) => r.tick).join(", ") || "no tick"}; money.handle on ${plays.map((e) => e.tick).join(", ") || "no tick"}; stacks still owed ${left}`);
    expect(owedKept(world)).toBe(true);
    // Without his hand on the tree the first fine lies owed and no later one is spent (MEASURED: spent on 542 alone, 1 stack owed).
    expect(spent.length, "the third slap is a fine; with his hand each one after is too").toBe(SAL_TAKES ? at.length - 2 : 1);
    expect(plays.map((e) => e.tick)).toEqual(said.map((r) => r.tick));
    plays.forEach((e, i) => expect(e.at, `play ${i}`).toEqual(said[i]!.at));
    if (!SAL_TAKES) return;
    expect(said.map((r) => r.cue)).toEqual(spent.map(() => "money.fine"));
    expect(takes.length, "a take a fine").toBe(spent.length);
    // Each receipt is after its own fine and before the next fine's receipt: first, second and on, in order.
    said.forEach((r, i) => {
      expect(r.tick, `receipt ${i} after its fine`).toBeGreaterThan(spent[i]!);
      expect(r.tick, `receipt ${i} inside its take`).toBeGreaterThan(takes[i]!);
      if (i + 1 < takes.length) expect(r.tick, `receipt ${i} before the next take`).toBeLessThan(takes[i + 1]!);
    });
    expect(left, "nothing still owed").toBe(0);
  }, 300000);
});
