// THE LAST STACK THROWN AT A MAN, AND THE ROLL (the lead's word of 12:01 AM MT, Dec 16, 2026: "add coverage for a
// real roll caught (or identify exact player/table obstacle) and the last-stack spend"; his B8217: money thrown at
// a man is his to keep, by the game's own spend, once; the pot is never changed for it; no rule of the game changed).
// Played on the real engine and the real systems, night.later, seed 1987. Every reading is in ticks or in counts.
//
// THE LAST STACK: the made-up player plays his cards with his own hands (src/hands/player-script.ts: his antes, his
// bets, his draws), and whenever his hands are free and the game is not waiting on him the test's lines take one
// lying stack of his pile and toss it at Vince's eyes, until the game counts no money of his.
// THE ROLL: the scripted hands take roll.You.0 and toss it at each man in turn.
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const MEN = ["Vince", "Donnie", "Sal"] as const;
type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;
const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const tableOf = (world: World) => [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))];
const gameOf = (world: World) => [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks];

/** The longest night read for the last stack. MEASURED: the player's money is 0 at world tick 6,758. */
const LONGEST = 12_000;
/** Ticks read after his money is 0. MEASURED: the table shows the game's count 2 ticks after. */
const AFTER = 400;

interface Throw { n: number; tick: number; id: string; pastLine: boolean; hit: number; ownerAtHit: string | null; spend: Of<"money_spent"> | null }
const last = {
  throws: [] as Throw[], spends: [] as { tick: number; e: Of<"money_spent"> }[], refused: 0, rollBroken: [] as { tick: number; e: Of<"roll_broken">; anteSameTick: boolean }[],
  allIn: [] as { tick: number; e: Of<"player_all_in"> }[], zeroAt: -1, stageAtZero: "", lines: [] as { tick: number; id: string; speaker: string }[], shop: {} as Record<string, number>,
  start: [] as number[], end: { table: [] as number[], game: [] as number[] }, shownBy: -1, whole: [] as number[], potAtSpends: [] as { before: number; after: number; otherPay: boolean }[], rollThrown: false,
};

beforeAll(() => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = playerHands(config, tablePort, n.engine.ctx.random, {});
  n.setSource(hands as unknown as InputSource);
  n.engine.step(30);
  last.start = gameOf(world);
  const eyes = tablePort.layout(world).menEyes.Vince;
  const events0 = n.set.shop.dispatchedEvents().length;
  let stop = -1;
  let potBefore = world.game.view!.potStacks;
  for (let i = 0; i < LONGEST; i++) {
    const waitsOnHim = (world.game as unknown as { pending?: { actor?: string } }).pending?.actor === "You";
    if (hands.idle() && !waitsOnHim && world.game.view!.seats.You.stacks > 0 && !world.game.view!.nightOver) {
      const mine = world.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile" && t.data.path !== true);
      const t = mine[mine.length - 1];
      if (t) {
        hands.add([{ do: "take", hand: "left", thing: t.id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
        last.throws.push({ n: last.throws.length + 1, tick: world.tick, id: t.id, pastLine: isPastLineOf("You", [t.p[0], t.p[2]]), hit: -1, ownerAtHit: null, spend: null });
      }
    }
    n.engine.step(1);
    const said = world.game.happenings as GameEvent[];
    for (const e of said) {
      if (e.kind === "money_spent") {
        last.spends.push({ tick: world.tick, e });
        const thrown = last.throws.find((x) => e.what === `hands.cash:${x.id}`);
        if (thrown) thrown.spend = e;
        last.potAtSpends.push({ before: potBefore, after: world.game.view!.potStacks, otherPay: said.some((o) => o.kind === "ante_paid" || o.kind === "move" || o.kind === "pot_pushed") });
      }
      if (e.kind === "move_refused" && e.tried === "spend") last.refused += 1;
      if (e.kind === "roll_broken") last.rollBroken.push({ tick: world.tick, e, anteSameTick: said.some((o) => o.kind === "ante_paid" && o.seat === "You") });
      if (e.kind === "player_all_in") last.allIn.push({ tick: world.tick, e });
    }
    potBefore = world.game.view!.potStacks;
    for (const h of world.things.happened) {
      if (h.what !== "hit") continue;
      if (h.id.startsWith("roll.")) last.rollThrown = true;
      const thrown = last.throws.find((x) => x.id === h.id && x.hit < 0);
      if (thrown) { thrown.hit = world.tick; thrown.ownerAtHit = world.things.list.find((x) => x.id === h.id)?.owner ?? null; }
    }
    for (const l of world.talk.started) if (l.lineId.startsWith("C10.")) last.lines.push({ tick: world.tick, id: l.lineId, speaker: l.speaker });
    const t = tableOf(world);
    last.whole.push(t.reduce((a, b) => a + b, 0));
    if (stop < 0 && world.game.view!.seats.You.stacks === 0) { stop = world.tick + AFTER; last.zeroAt = world.tick; last.stageAtZero = String(world.game.view!.stage); }
    if (stop >= 0 && last.shownBy < 0 && t.join() === gameOf(world).join()) last.shownBy = world.tick;
    if (stop >= 0 && world.tick >= stop) break;
  }
  for (const e of n.set.shop.dispatchedEvents().slice(events0)) last.shop[e.event] = (last.shop[e.event] ?? 0) + 1;
  last.end = { table: tableOf(world), game: gameOf(world) };
}, 200_000);

describe("the last stack: every lying stack of the player's pile thrown at Vince by the hands, one by one, while the cards are played", () => {
  test("every throw hits him; every stack that was the player's when it hit is ONE spend of one stack to Vince named for it; none is refused", () => {
    const his = last.throws.filter((t) => t.ownerAtHit === "You");
    const notHis = last.throws.filter((t) => t.ownerAtHit !== "You");
    console.log(`MEASURED the last stack: ${last.throws.length} throws from tick ${last.throws[0].tick} to ${last.throws[last.throws.length - 1].tick}, hits ${last.throws.filter((t) => t.hit > 0).length}, ticks from the plan to the hit ${Math.min(...last.throws.map((t) => t.hit - t.tick))} to ${Math.max(...last.throws.map((t) => t.hit - t.tick))}; spends ${last.spends.length}; refused ${last.refused}; the shop's events ${JSON.stringify(last.shop)}; thrown and not the player's at the hit: ${notHis.map((t) => `${t.id} (throw ${t.n}, tick ${t.tick}, past his line ${t.pastLine}, owner at the hit ${t.ownerAtHit})`).join(", ") || "none"}`);
    expect(last.throws.every((t) => t.hit > 0)).toBe(true);
    expect(his.every((t) => t.spend !== null && t.spend.stacks === 1 && t.spend.to === "Vince")).toBe(true);
    expect(notHis.every((t) => t.spend === null)).toBe(true);
    expect(last.spends.length).toBe(his.length);
    expect(new Set(last.spends.map((s) => s.e.what)).size).toBe(last.spends.length);
    expect(last.refused).toBe(0);
    expect(last.shop["hands.cash.vince"]).toBe(last.throws.length);
  });

  test("the pot is not changed by a spend: on a spend's tick with no payment of the game's on the same tick the game's pot is what it was", () => {
    const alone = last.potAtSpends.filter((p) => !p.otherPay);
    console.log(`MEASURED the pot at the ${last.potAtSpends.length} spends: ${alone.length} with no payment on the same tick, the pot changed at ${alone.filter((p) => p.after !== p.before).length} of them`);
    expect(alone.length).toBeGreaterThan(0);
    expect(alone.every((p) => p.after === p.before)).toBe(true);
  });

  test("the roll is not thrown: the game breaks it for his own ante when no loose stack is left, and its stacks are thrown after", () => {
    console.log(`MEASURED the roll: broken at ${last.rollBroken.map((r) => `tick ${r.tick} (rolls left ${r.e.rollsLeft}, loose ${r.e.looseStacks}, his ante on the same tick ${r.anteSameTick})`).join(", ")}; throws after it ${last.throws.filter((t) => t.tick > (last.rollBroken[0]?.tick ?? Infinity)).map((t) => t.id).join(", ")}`);
    expect(last.rollThrown).toBe(false);
    expect(last.rollBroken.length).toBe(1);
    expect(last.rollBroken[0].anteSameTick).toBe(true);
    expect(last.throws.filter((t) => t.tick > last.rollBroken[0].tick).length).toBe(last.rollBroken[0].e.looseStacks - 1);
  });

  test("the last one: on the tick of the spend that leaves him nothing the game says he is all in by spending, once; it is not refused and the night is not over", () => {
    const lastSpend = last.spends[last.spends.length - 1];
    console.log(`MEASURED the last spend: tick ${lastSpend.tick} (${lastSpend.e.what}), the game's stage ${last.stageAtZero}; all in: ${last.allIn.map((a) => `tick ${a.tick} by ${a.e.by}, ${a.e.amountStacks} stacks`).join(", ")}; the table shows the game's count from tick ${last.shownBy}`);
    expect(last.zeroAt).toBe(lastSpend.tick);
    expect(last.allIn.length).toBe(1);
    expect(last.allIn[0].tick).toBe(lastSpend.tick);
    expect(last.allIn[0].e.by).toBe("spending");
  });

  test("the money: none is made or lost on any tick, and after the last spend the table is the game's count seat by seat with nothing left the player's", () => {
    console.log(`MEASURED the money You/Sal/Vince/Donnie/pot: the game at the start ${last.start}; at the end the table ${last.end.table}, the game ${last.end.game}; the whole on the table over ${last.whole.length} ticks: ${Math.min(...last.whole)} to ${Math.max(...last.whole)}`);
    const all = last.start.reduce((a, b) => a + b, 0);
    expect(Math.min(...last.whole)).toBe(all);
    expect(Math.max(...last.whole)).toBe(all);
    expect(last.shownBy - last.zeroAt).toBeGreaterThanOrEqual(0);
    expect(last.shownBy - last.zeroAt).toBeLessThanOrEqual(5);
    expect(last.end.table).toEqual(last.end.game);
    expect(last.end.game[0]).toBe(0);
  });

  test("the talk: over all the throws Vince says C10.05 once, Donnie C10.06 once and Vince C10.06a once", () => {
    console.log(`MEASURED the lines of C10 over ${last.throws.length} throws: ${last.lines.map((l) => `${l.tick} ${l.id} ${l.speaker}`).join(", ")}`);
    expect(last.lines.map((l) => `${l.id} ${l.speaker}`)).toEqual(["C10.05 Vince", "C10.06 Donnie", "C10.06a Vince"]);
  });
});

describe("the roll thrown at a man by the hands: the table's rule for a roll let go in the air (src/scenes/table/letgo.ts, the lead's B1295 (3))", () => {
  for (const man of MEN) {
    test(`at ${man}: the roll is not set flying; it goes home on a way of the table's, hits no one, stays the player's, and the game takes no spend`, () => {
      const n = startNight({ preset: "night.later", seed: 1987 });
      const world = n.engine.world as World;
      const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
      n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
      n.engine.step(30);
      const roll = world.things.list.find((t) => t.kind === "roll" && t.owner === "You")!;
      const home = [...roll.p];
      const was = { table: tableOf(world), game: gameOf(world) };
      const eyes = tablePort.layout(world).menEyes[man];
      hands.add([{ do: "take", hand: "left", thing: roll.id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
      const from = world.tick;
      const events0 = n.set.shop.dispatchedEvents().length;
      let inHand = -1, letGo = -1, home2 = -1, farthest = 0, spends = 0, refused = 0, flew = 0;
      const rows: string[] = [];
      for (let i = 0; i < 400; i++) {
        n.engine.step(1);
        const at = world.tick - from;
        for (const e of world.game.happenings as GameEvent[]) { if (e.kind === "money_spent") spends += 1; if (e.kind === "move_refused" && e.tried === "spend") refused += 1; }
        for (const h of world.things.happened) if (h.id === roll.id) rows.push(`${at} ${h.what}`);
        if (String(roll.where) === "hand" && inHand < 0) inHand = at;
        if (inHand >= 0 && letGo < 0 && String(roll.where) !== "hand") letGo = at;
        if (letGo >= 0 && home2 < 0) {
          farthest = Math.max(farthest, Math.hypot(roll.p[0] - home[0], roll.p[2] - home[2]));
          if (roll.data.path !== true) flew += 1;
          if (String(roll.where) === "table" && roll.data.path !== true) home2 = at;
        }
      }
      const cash = n.set.shop.dispatchedEvents().slice(events0).filter((e) => e.event.startsWith("hands.cash")).length;
      const off = Math.hypot(roll.p[0] - home[0], roll.p[2] - home[2]);
      console.log(`MEASURED the roll at ${man}: in the hand +${inHand}, let go +${letGo} (${(farthest * 1000).toFixed(0)} mm from its place), lying again +${home2}, ${(off * 1000).toFixed(2)} mm from where it lay; the table's rows for it: ${rows.join(", ") || "none"}; spends ${spends}, refused ${refused}, the shop's hands.cash events ${cash}`);
      expect(inHand).toBeGreaterThan(0);
      expect(letGo).toBeGreaterThan(inHand);
      expect(farthest).toBeGreaterThan(0.3);
      // On every tick between the hand and its place it is on a way of the table's, never a free thing in flight.
      expect(flew).toBeLessThanOrEqual(1);
      expect(rows.filter((r) => r.endsWith(" hit")).length).toBe(0);
      expect(home2).toBeGreaterThan(letGo);
      expect(off).toBeLessThanOrEqual(0.001);
      expect(roll.owner).toBe("You");
      expect(spends).toBe(0);
      expect(refused).toBe(0);
      expect(cash).toBe(0);
      expect(tableOf(world)[0]).toBe(was.table[0]);
      expect(gameOf(world)[0]).toBe(was.game[0]);
    });
  }
  test.todo("a real roll caught by a man: not possible by the hands on this tree. The roll is one of the five things the table never sets flying (KINDS_LET_GO in src/scenes/table/letgo.ts, by the lead's B1295 (3): its speed from the hand is capped so that it does not leave the felt; let go beyond the table it goes home). A roll in a man's hand needs that rule changed for a roll let go toward a man; the rule is the lead's and the file the first table's");
});
