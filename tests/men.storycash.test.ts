// C10.05 (Vince, C10.m02): MONEY THROWN AT A MAN IS HIS TO KEEP (kit/13-SHOP.md, section 6; the lead's B8217).
// Played on the real engine and the real systems (the hands, the table, the shop, the game, the men, the talk):
// night.later, seed 1987, the hands' own scripted take and toss of the top stack of the player's pile at Vince.
// Read: the game's spend, once; the money by seat on the table against the game's count; the pot; the stack's way.
// Every reading is in ticks. BEFORE the bridge (MEASURED on stage ea9036119bb0): no money_spent; the stack fell to
// the floor and came back to the PLAYER's pile; the table's You 20 and Vince 20 as before the throw.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { holdPointOf } from "../src/scenes/table/cards";
import { cashCaughtOf, cashSpendOf, cashWhatOf, keepThrownCash, thrownCashOf } from "../src/scenes/table/cashkept";
import { moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";
import { CASH_ARM, cashPoseAt, cashPoseId } from "../src/scenes/men/cashplay";
import { guardBones } from "./helpers/guardbones";

const clock = clockNumbers(config);
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const STACK = "stack.You.14";
/** Ticks played after the throw is asked. MEASURED: hit 60 to 90 ticks after; the line C10.05 70 ticks after the hit. */
const PLAYED = 900;
/** The table's own bound for a thing's way back (shop.returnSeconds), in ticks. */
/** Ticks a puppet step, as the men's line poses count. */
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const BACK_BY = Math.round(config.shop.returnSeconds * clock.tickHz);
type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;

const night = () => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  return { n, world, hands };
};
const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const tableOf = (world: World) => ({ seats: SEATS.map((s) => sum(moneyOf(world.things, s))), pot: sum(potOf(world.things)) });
const gameOf = (world: World) => ({ seats: SEATS.map((s) => world.game.view!.seats[s].stacks), pot: world.game.view!.potStacks });

const bones = guardBones("C10.05", K, "Vince", "cash");
const thrown = (() => {
  const { n, world, hands } = night();
  n.engine.step(30);
  const before = { table: tableOf(world), game: gameOf(world) };
  const eyes = tablePort.layout(world).menEyes.Vince;
  hands.add([{ do: "take", hand: "left", thing: STACK }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const from = world.tick;
  const eventsBefore = n.set.shop.dispatchedEvents().length;
  const spends: { at: number; e: Of<"money_spent"> }[] = [];
  const refused: number[] = [];
  /** Ticks the game took money from Vince for the middle (his ante, his bet) after the spend. */
  const vincePaid: { at: number; kind: string }[] = [];
  const rows: { at: number; what: string; on: unknown }[] = [];
  const lines: { at: number; id: string; speaker: string }[] = [];
  const way: { at: number; owner: string | null; where: string; p: number[]; path: boolean }[] = [];
  const caught: { at: number; since: number; leaves: number; lands: number }[] = [];
  // The table shows what the game said on its next step (the table steps before the game): one tick after the spend.
  const arm: { at: number; share: number; pad: number[]; along: number[]; step: number; id: string; top: number[] }[] = [];
  const others: number[] = [];
  let atSpend: { table: ReturnType<typeof tableOf>; game: ReturnType<typeof gameOf> } | null = null;
  for (let i = 0; i < PLAYED; i++) {
    n.engine.step(1);
    const at = world.tick - from;
    for (const e of world.game.happenings as GameEvent[]) {
      if (e.kind === "money_spent") spends.push({ at, e });
      if (e.kind === "move_refused" && e.tried === "spend") refused.push(at);
      if (spends.length > 0 && (e.kind === "ante_paid" || e.kind === "move") && (e as { seat?: unknown }).seat === "Vince") vincePaid.push({ at, kind: e.kind });
    }
    if (spends.length > 0 && at === spends[0].at + 1) atSpend = { table: tableOf(world), game: gameOf(world) };
    for (const h of world.things.happened) if (h.id === STACK && h.what !== "spill") rows.push({ at, what: h.what, on: h.on });
    for (const l of world.talk.started) lines.push({ at, id: l.lineId, speaker: l.speaker });
    const t = world.things.list.find((x) => x.id === STACK)!;
    way.push({ at, owner: t.owner, where: String(t.where), p: [...t.p], path: t.data.path === true });
    const pose = cashPoseAt(world, "Vince", world.tick, K);
    bones.step(world, pose);
    if (pose) arm.push({ at, share: pose.R.share, pad: [...pose.R.at], along: [...pose.R.along], step: pose.step, id: pose.id, top: [t.p[0], t.p[1] + halfOf(t), t.p[2]] });
    if (cashPoseAt(world, "Sal", world.tick, K) || cashPoseAt(world, "Donnie", world.tick, K)) others.push(at);
    const c = cashCaughtOf(world.things, "Vince", world.tick);
    if (c && c.id === STACK) caught.push({ at, since: c.since - from, leaves: c.leaves - from, lands: c.lands - from });
  }
  const events = n.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return { world, before, spends, refused, vincePaid, arm, others, rows, lines, way, caught, atSpend, events, end: { table: tableOf(world), game: gameOf(world) }, stack: world.things.list.find((x) => x.id === STACK)! };
})();

describe("C10.05: a stack of the player's thrown at Vince by the hands", () => {
  test("the table says it hit him, the shop says hands.cash.vince once, and the game takes ONE spend of one stack to Vince, named for the thing; none is refused", () => {
    const hit = thrown.rows.find((r) => r.what === "hit" && r.on === "Vince");
    console.log(`MEASURED: the table's rows for ${STACK}: ${thrown.rows.map((r) => `+${r.at} ${r.what} on ${r.on}`).join(", ")}; the shop's events: ${thrown.events.join(", ")}; the game's spends: ${thrown.spends.map((s) => `+${s.at} ${s.e.stacks} to ${s.e.to} (${s.e.what})`).join(", ") || "none"}`);
    expect(hit, "the table wrote no hit on Vince").toBeDefined();
    expect(thrown.events.filter((e) => e === "hands.cash.vince").length).toBe(1);
    expect(thrown.spends.length, "spends in the ticks played").toBe(1);
    const { at, e } = thrown.spends[0];
    expect([e.to, e.stacks, e.dollars, e.what]).toEqual(["Vince", 1, config.game.stackValue, cashWhatOf(STACK)]);
    expect(thrownCashOf(e.what)).toBe(STACK);
    // The game hears it on its next step after the hit.
    expect(at - hit!.at).toBeGreaterThanOrEqual(0);
    expect(at - hit!.at).toBeLessThanOrEqual(2);
    expect(thrown.refused).toEqual([]);
  });

  test("the money: on the spend's tick the game has one stack less for the player and one more for Vince; the pot is as the game has it; at the end the table is the game's count seat by seat and no money is made or lost", () => {
    const { before, atSpend, end } = thrown;
    console.log(`MEASURED money You/Sal/Vince/Donnie + pot: before the table ${before.table.seats} + ${before.table.pot}, the game ${before.game.seats} + ${before.game.pot}; one tick after the spend the game ${atSpend!.game.seats} + ${atSpend!.game.pot}, the table ${atSpend!.table.seats} + ${atSpend!.table.pot}; ${PLAYED} ticks on the table ${end.table.seats} + ${end.table.pot}, the game ${end.game.seats} + ${end.game.pot}`);
    expect(before.table.seats).toEqual(before.game.seats);
    // One tick after the spend (the table's next step) the stack is Vince's on the table too, and nothing else moved.
    expect(atSpend!.game.seats).toEqual([before.game.seats[0] - 1, before.game.seats[1], before.game.seats[2] + 1, before.game.seats[3]]);
    expect(atSpend!.table.seats, "the table one tick after the spend").toEqual(atSpend!.game.seats);
    expect([atSpend!.table.pot, atSpend!.game.pot]).toEqual([before.table.pot, before.game.pot]);
    expect(end.table.seats, "the table against the game, seat by seat").toEqual(end.game.seats);
    expect(end.table.pot, "the pot on the table against the game's").toBe(end.game.pot);
    const all = (m: { seats: number[]; pot: number }) => m.seats.reduce((a, b) => a + b, 0) + m.pot;
    expect(all(end.table)).toBe(all(before.table));
    expect(all(end.game)).toBe(all(before.game));
  });

  test("the stack: Vince's from the table's next step after the spend, in his hand (the catch), then from his hand to his own pile inside the table's time for a way back; it does not go to the floor and not to the player", () => {
    // The table's tick for the spend: its next step after the game's.
    const spendAt = thrown.spends[0].at + 1;
    const hold = holdPointOf("Vince");
    const on = thrown.way.find((w) => w.at === spendAt)!;
    const far = Math.hypot(on.p[0] - hold[0], on.p[1] - hold[1], on.p[2] - hold[2]);
    const c = thrown.caught[0];
    const rest = thrown.way.find((w) => w.at > spendAt && !w.path && w.where === "table");
    console.log(`MEASURED: the table shows the spend +${spendAt}; on that tick the stack is ${on.owner}'s, ${(far * 1000).toFixed(1)} mm from his hold point; in his hand from +${c?.since} to +${c?.leaves}, in his pile +${c?.lands}; at rest on the table from +${rest?.at} at ${rest?.p.map((v) => v.toFixed(2)).join("/")}; rows after the spend: ${thrown.rows.filter((r) => r.at >= spendAt).map((r) => `+${r.at} ${r.what} on ${r.on}`).join(", ")}`);
    expect(on.owner).toBe("Vince");
    expect(far).toBeLessThan(0.001);
    expect(c, "the men's reading of the catch").toBeDefined();
    expect(c.since).toBe(spendAt - 1);
    expect(c.leaves).toBeGreaterThan(c.since);
    expect(c.lands - c.since).toBeLessThanOrEqual(BACK_BY + 1);
    // It is never the player's again and never on the floor. It is Vince's until the game next takes money of his
    // for the middle. The ante must not pull it from his raised hand.
    const left = thrown.way.find((w) => w.at >= spendAt && w.owner !== "Vince");
    const paid = thrown.vincePaid[0];
    console.log(`MEASURED: the stack stops being Vince's ${left ? `+${left.at} (owner ${left.owner})` : "never"}; the game takes money of Vince's for the middle first +${paid?.at} (${paid?.kind}); the men's reading of the catch runs +${thrown.caught[0]?.at} to +${thrown.caught[thrown.caught.length - 1]?.at}`);
    for (const w of thrown.way) if (w.at >= spendAt) expect([w.owner === "You", w.where === "floor"], `+${w.at}`).toEqual([false, false]);
    if (left) {
      expect(left.owner, "the middle's").toBeNull();
      expect(paid, "the game took money of Vince's").toBeDefined();
      expect(left.at - paid.at).toBeGreaterThanOrEqual(0);
      expect(left.at - paid.at).toBeLessThanOrEqual(2);
      // The men's reading ends there: a stack that is the middle's is not a catch.
      expect(thrown.caught[thrown.caught.length - 1].at).toBeLessThan(left.at);
    } else {
      expect(rest!.at - spendAt).toBeLessThanOrEqual(BACK_BY + 30);
      expect(moneyOf(thrown.world.things, "Vince").some((t) => t.id === STACK)).toBe(true);
    }
    expect(rest, "it came to rest on the table").toBeDefined();
  });

  test("the talk: Vince says C10.05 after the spend, then Donnie C10.06 and Vince C10.06a, each once", () => {
    const of = (id: string) => thrown.lines.filter((l) => l.id === id);
    console.log(`MEASURED lines: ${thrown.lines.filter((l) => l.id.startsWith("C10.")).map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ")}`);
    expect(of("C10.05").map((l) => l.speaker)).toEqual(["Vince"]);
    expect(of("C10.06").map((l) => l.speaker)).toEqual(["Donnie"]);
    expect(of("C10.06a").map((l) => l.speaker)).toEqual(["Vince"]);
    expect(of("C10.05")[0].at).toBeGreaterThan(thrown.spends[0].at);
    expect(of("C10.06")[0].at).toBeGreaterThan(of("C10.05")[0].at);
    expect(of("C10.06a")[0].at).toBeGreaterThan(of("C10.06")[0].at);
  });
});

describe("C10.05, the arm (src/scenes/men/cashplay.ts): where Vince's left index pad is for the stack he caught", () => {
  test("no arm before the stack is his; from that tick the hand comes onto the stack's top within the in steps and stays on it while the stack waits in his hand", () => {
    const spendAt = thrown.spends[0].at + 1;
    const first = thrown.arm[0];
    const full = thrown.arm.filter((a) => a.share === 1);
    const off = Math.max(...full.map((a) => Math.hypot(a.pad[0] - a.top[0], a.pad[1] - a.top[1], a.pad[2] - a.top[2])));
    console.log(`MEASURED the arm: first pose +${first?.at} (the table shows the spend +${spendAt}), share ${first?.share.toFixed(3)}; share 1 from +${full[0]?.at} to +${full[full.length - 1]?.at}; the pad's greatest distance from the stack's top at share 1: ${(off * 1000).toFixed(2)} mm; last pose +${thrown.arm[thrown.arm.length - 1]?.at}; id ${first?.id}; the pad at ${first?.pad.map((v) => v.toFixed(3)).join("/")}, along ${first?.along.map((v) => v.toFixed(2)).join("/")}`);
    expect(first, "a pose").toBeDefined();
    expect(first.at).toBe(spendAt);
    expect(first.id).toBe(cashPoseId("Vince"));
    expect(first.id).toBe("C10.05");
    expect(full[0].at - spendAt).toBeLessThanOrEqual(CASH_ARM.inSteps * K);
    expect(off).toBeLessThan(0.001);
    // The finger's way is a unit direction, toward the table and down.
    for (const a of thrown.arm) expect(Math.abs(Math.hypot(a.along[0], a.along[1], a.along[2]) - 1), `+${a.at}`).toBeLessThan(1e-9);
    expect(first.along[0]).toBeGreaterThan(0);
    expect(first.along[1]).toBeLessThan(0);
  });

  test("it lets go on the tick the stack leaves his hand, does not go with the stack, and is back within the out steps; the share never rises again and no pose is given after", () => {
    const leftAt = thrown.way.find((w) => w.at > thrown.spends[0].at && (w.owner !== "Vince" || Math.hypot(w.p[0] - holdPointOf("Vince")[0], w.p[2] - holdPointOf("Vince")[2]) > 0.001))!;
    const last = thrown.arm[thrown.arm.length - 1];
    const firstLess = thrown.arm.find((a, i) => i > 0 && thrown.arm[i - 1].share === 1 && a.share < 1)!;
    const hold = holdPointOf("Vince");
    console.log(`MEASURED the arm lets go: the stack leaves his hold point +${leftAt.at}; the share falls from +${firstLess.at}; the last pose +${last.at}; out steps ${CASH_ARM.outSteps} of ${K} ticks`);
    expect(Math.abs(firstLess.at - leftAt.at)).toBeLessThanOrEqual(K);
    expect(last.at - firstLess.at).toBeLessThanOrEqual(CASH_ARM.outSteps * K);
    // Ticks in a row from the first pose to the last: no hole, and none after.
    expect(thrown.arm.length).toBe(last.at - thrown.arm[0].at + 1);
    let fell = false;
    for (let i = 1; i < thrown.arm.length; i++) {
      const d = thrown.arm[i].share - thrown.arm[i - 1].share;
      if (d < 0) fell = true;
      if (fell) expect(d, `+${thrown.arm[i].at}`).toBeLessThanOrEqual(0);
      // No jump of the share in a tick larger than one step of either ramp.
      expect(Math.abs(d), `+${thrown.arm[i].at}`).toBeLessThanOrEqual(0.5);
    }
    // After it let go the pad's place is over his hold point, not on the way of the stack.
    for (const a of thrown.arm) if (a.at >= firstLess.at) expect(Math.hypot(a.pad[0] - hold[0], a.pad[2] - hold[2]), `+${a.at}`).toBeLessThan(0.001);
  });

  test("no arm for a man who caught nothing, none with no things, and the same world and tick give the same pose", () => {
    expect(thrown.others).toEqual([]);
    expect(cashPoseAt({}, "Vince", 100, K)).toBeNull();
    expect(cashPoseAt(thrown.world, "Vince", thrown.world.tick, 0)).toBeNull();
    const w = thrown.world;
    const kept = w.things.list.find((t) => t.id === STACK)!;
    const at = Number(kept.data.keptTick) + 2 * K;
    expect(cashPoseAt(w, "Vince", at, K)).toEqual(cashPoseAt(w, "Vince", at, K));
    expect(cashPoseAt(w, "Vince", Number(kept.data.keptTick) - 1, K)).toBeNull();
  });
});

describe("the bridge's two halves alone (no flight played)", () => {
  const fresh = () => {
    const { n, world } = night();
    n.engine.step(30);
    return world;
  };
  const cash = (thing: string, man: "Sal" | "Vince" | "Donnie" = "Vince") => ({ thing, man, act: { hand: { kind: "throw_cash", man, stacks: 1 } } });

  test("no spend: a throw that is not money, a thing that is not the player's pile's, a thing already named in the waiting spends, and a worth the game says he does not have", () => {
    const world = fresh();
    expect(cashSpendOf(world, cash(STACK))).toEqual({ stacks: 1, to: "Vince", what: cashWhatOf(STACK) });
    expect(cashSpendOf(world, { thing: STACK, man: "Vince", act: { hand: { kind: "throw_other", man: "Vince" } } })).toBeNull();
    expect(cashSpendOf(world, { thing: STACK, man: "Vince", act: { use: { item: "ball", kind: "throw_at_man", man: "Vince" } } })).toBeNull();
    expect(cashSpendOf(world, cash("stack.Vince.14"))).toBeNull();
    expect(cashSpendOf(world, cash("no.such.thing"))).toBeNull();
    expect(cashSpendOf(world, cash(STACK), [{ stacks: 1, to: "Vince", what: cashWhatOf(STACK) }])).toBeNull();
    const broke = { ...world, game: { ...world.game, view: { ...world.game.view!, seats: { ...world.game.view!.seats, You: { ...world.game.view!.seats.You, stacks: 0 } } } } } as unknown as World;
    expect(cashSpendOf(broke, cash(STACK))).toBeNull();
    // A roll is its legal worth in stacks (game.rollValue / game.stackValue), handed over as ONE WHOLE ROLL (the lead's B8263, Dec 16, 2026).
    const roll = world.things.list.find((t) => t.kind === "roll" && t.owner === "You");
    if (roll) expect(cashSpendOf(world, cash(roll.id))).toEqual({ stacks: config.game.rollValue / config.game.stackValue, to: "Vince", what: cashWhatOf(roll.id), rolls: 1 });
    console.log(`MEASURED: the player's roll in this night: ${roll ? roll.id : "none"}`);
  });

  test("the table shows no other spend: the house's price and Sal's fine move nothing", () => {
    const world = fresh();
    const was = JSON.stringify(tableOf(world));
    expect(keepThrownCash(world.things, { to: "house", stacks: 2, what: "beer" }, world.tick, clock)).toEqual({ caught: null, slid: [] });
    expect(keepThrownCash(world.things, { to: "Sal", stacks: 1, what: "fine" }, world.tick, clock)).toEqual({ caught: null, slid: [] });
    expect(keepThrownCash(world.things, { to: "house", stacks: 1, what: cashWhatOf(STACK) }, world.tick, clock)).toEqual({ caught: null, slid: [] });
    expect(JSON.stringify(tableOf(world))).toBe(was);
  });

  // THE RULE CHANGED HERE BY THE LEAD'S B8263 (Dec 16, 2026: "Money thrown to a man is explicitly his"): this row read
  // "the roll stays the player's, that many loose stacks of his go to the man's piles". The roll itself is the man's now.
  test("a roll's worth, the table's half given the game's word by hand: the roll itself is the man's, in his hand, no loose stack of the player's moves, the pot is not touched", () => {
    const world = fresh();
    const roll = world.things.list.find((t) => t.kind === "roll" && t.owner === "You");
    expect(roll, "the player has a roll in this night").toBeDefined();
    const worth = stacksWorth(roll!);
    const was = tableOf(world);
    const loose = world.things.list.filter((t) => t.kind === "stack" && t.owner === "You").map((t) => t.id).join();
    const kept = keepThrownCash(world.things, { to: "Donnie", stacks: worth, what: cashWhatOf(roll!.id) }, world.tick, clock);
    const now = tableOf(world);
    console.log(`MEASURED a roll's worth (${worth}) to Donnie, the table's half alone: caught ${kept.caught}, slid ${kept.slid.length}; the table before ${was.seats} + ${was.pot}, after ${now.seats} + ${now.pot}`);
    expect(kept.caught).toBe(roll!.id);
    expect(kept.slid.length).toBe(0);
    expect(roll!.owner).toBe("Donnie");
    expect(world.things.list.filter((t) => t.kind === "stack" && t.owner === "You").map((t) => t.id).join()).toBe(loose);
    expect(cashCaughtOf(world.things, "Donnie", world.tick)?.id).toBe(roll!.id);
    expect(now.seats[0]).toBe(was.seats[0] - worth);
    expect(now.seats[3]).toBe(was.seats[3] + worth);
    expect(now.pot).toBe(was.pot);
    // A worth that is not the roll's is not the whole roll handed over: the roll is left as it is.
    const other = fresh();
    const roll2 = other.things.list.find((t) => t.kind === "roll" && t.owner === "You")!;
    keepThrownCash(other.things, { to: "Donnie", stacks: 1, what: cashWhatOf(roll2.id) }, other.tick, clock);
    expect(roll2.owner).toBe("You");
  });

  test("the thrown stack is at rest in Vince's pile before the next ante; his hand has already let go", () => {
    const caught = thrown.caught[0];
    const paid = thrown.vincePaid[0];
    const rest = thrown.way.find(w => w.at >= caught.lands && !w.path && w.where === "table" && w.owner === "Vince");
    expect(rest).toBeDefined();
    expect(paid.kind).toBe("ante_paid");
    expect(rest!.at).toBeLessThan(paid.at);
    expect(thrown.arm.at(-1)!.at).toBeLessThan(paid.at);
  });
  // Last stack and roll, including the all-in, are played by hands in storylast and storyroll.
  bones.check();
});
