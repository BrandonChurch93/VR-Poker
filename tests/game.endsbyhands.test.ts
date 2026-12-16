// THE NIGHT'S ENDINGS BY THE PLAYER'S OWN HANDS AND PRESSES (the lead's B8279 and B8280, Dec 16, 2026: "cover
// all-in/bust/keys from actual player presses ... all mixed with shop purchases, cash, returns, hand over and
// another night"). Four nights in one process, each on the real engine and the real systems, the player's every
// move made by the hand scripts of src/hands/player-script.ts (the wrists and grips a controller gives, read by
// the real move reader) and every purchase by a press of the menu ("shop.buy:"). No move is given to the game
// by name. Every reading is in ticks or counts.
//   CALL    seed 1987: three things bought, four stacks thrown at Vince, two thrown off the table, three stacks
//           pushed too many, hands over, all in, out of money, the keys offered and staked by his left hand.
//   SHOP    seed 7, with the memory CALL left: five things bought until he has nothing, two more refused, all in
//           by spending, out of money, the keys kept until the hold runs out.
//   LEAVE   seed 3, with the memory SHOP left: one thing bought, his roll thrown at Sal, then the watch and its
//           "leave" pressed after the first hand is over.
//   AGAIN   SHOP once more with the same memory, after LEAVE: the same night to the event.
// The felt against the game on every tick: each seat's money and the pot as the table has them, less what the
// player still owes on the felt (src/scenes/table/owed.ts: a price waits there for a man's hand; in these nights
// no man's giver is registered, so none is taken), against the game's count.
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { gameNumbers } from "../src/game/numbers";
import { Referee } from "../src/game/referee";
import { playerHands, scriptFor } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Memory = World["talk"]["memory"];
/** No night here is longer. MEASURED: CALL ends inside 30,000 ticks, the others inside 12,000. */
const MOST_TICKS = 60_000;
/** Ticks stepped after the night is over, with a press of the menu in them. */
const AFTER_TICKS = 600;
/** The keys go past the line by his own hand this many ticks after the offer, where the made-up player keeps them. */
const STAKE_AFTER = 180;
/** The first throw is not before this tick, and a throw begins only on the first ticks of each span. */
const THROW_FROM = 600;
const THROW_EVERY = 400;

interface Plan {
  seed: number;
  memory?: Memory;
  /** Presses of the menu by tick. */
  buys: Record<number, string>;
  /** Where each throw of a stack goes, in order: at a man, or off the table. */
  throws: (Man | "off")[];
  /** The roll is thrown at this man once the stacks are thrown. */
  roll?: Man;
  /** Once, at a turn of the second hand before the draw with no bet to call, his hands push this many stacks more than the bet. */
  over?: number;
  /** He stakes the keys by hand when they are offered. */
  stakes?: boolean;
  /** He leaves by the watch after this many hands are over. */
  leavesAfter?: number;
}
interface Played {
  events: GameEvent[];
  endTick: number;
  over: boolean;
  /** Ticks on which the felt was not the game's count and what is owed; the longest run of them; ticks the felt's whole money was not the night's. */
  apart: number;
  apartRun: number;
  notWhole: number;
  /** Each throw: the thing, where to, the tick it left the pile, and what the table said of it after. */
  thrown: { id: string; to: Man | "off"; tick: number; hit: { on: string; tick: number } | null; back: number | null; spend: number | null }[];
  shop: string[];
  plans: string[];
  notScripted: string[];
  /** Stacks still owed on the felt when the night was over. */
  owedLeft: number;
  /** money_spent after the night was over, though a press of the menu came. */
  spentAfter: number;
  memoryAfter: Memory;
  problems: string[];
  last: { game: number[]; table: number[] };
  stakedByTest: number;
  leftAt: number;
}

const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const tableOf = (world: World) => [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))];
const gameOf = (world: World) => [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks];
const owedOf = (world: World) => (world.things.owed ?? []).reduce((a, r) => a + r.stacks, 0);
const all = (v: number[]) => v.reduce((a, b) => a + b, 0);

const play = (p: Plan): Played => {
  const n = startNight({ preset: "night.later", seed: p.seed, memory: p.memory });
  const world = n.engine.world as World;
  let overDone = false;
  const hands = playerHands(config, tablePort, n.engine.ctx.random, {
    override: (step, view, tries) => {
      if (!p.over || overDone || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
      overDone = true;
      return { do: "push_stacks", stacks: view.betStacks + p.over };
    },
  });
  let extra: string[] = [];
  n.setSource({
    name: "scripted",
    at: (tick: number, w: Readonly<World>): Inputs => {
      const i = hands.at(tick, w);
      const more = [...(p.buys[tick] ? [p.buys[tick]] : []), ...extra];
      extra = [];
      return more.length > 0 ? { ...i, presses: [...i.presses, ...more] } : i;
    },
  } as unknown as InputSource);
  const referee = new Referee(gameNumbers(config));
  const events: GameEvent[] = [];
  const out: Played = { events, endTick: -1, over: false, apart: 0, apartRun: 0, notWhole: 0, thrown: [], shop: [], plans: [], notScripted: [], owedLeft: 0, spentAfter: 0, memoryAfter: world.talk.memory, problems: referee.problems, last: { game: [], table: [] }, stakedByTest: -1, leftAt: -1 };
  const eyes = tablePort.layout(world).menEyes;
  let whole = -1;
  let run = 0;
  let toppedUp = 0;
  let handsOver = 0;
  let offerAt = -1;
  let rollThrown = false;
  const read = () => {
    for (const e of world.game.happenings as GameEvent[]) {
      events.push(e);
      referee.see(e);
      if (e.kind === "man_tops_up") toppedUp += e.dollars / gameNumbers(config).stackValue;
      if (e.kind === "hand_ended") handsOver++;
      if (e.kind === "keys_offered") offerAt = world.tick;
      if (e.kind === "money_spent" && typeof e.what === "string" && e.what.startsWith("hands.cash:")) {
        const row = [...out.thrown].reverse().find((t) => t.id === e.what.slice("hands.cash:".length));
        if (row) row.spend = world.tick;
      }
    }
    for (const h of world.things.happened) {
      // The last throw of that thing: one that came home may be thrown again.
      const row = [...out.thrown].reverse().find((t) => t.id === h.id);
      if (!row || row.back !== null || row.spend !== null) continue;
      if (h.what === "hit" && (MEN as readonly string[]).includes(String(h.on)) && row.hit === null) row.hit = { on: String(h.on), tick: world.tick };
      if (h.what === "came_back" && row.hit === null) row.back = world.tick;
    }
    const table = tableOf(world);
    const game = gameOf(world);
    const owed = owedOf(world);
    if (whole < 0) whole = all(table);
    if (table.some((v, k) => v - (k === 0 ? owed : 0) !== game[k])) {
      out.apart++;
      run++;
      out.apartRun = Math.max(out.apartRun, run);
    } else run = 0;
    if (all(table) !== whole + toppedUp) out.notWhole++;
    out.last = { game, table };
  };
  const freeTop = (kind: "stack" | "roll") => {
    const mine = world.things.list.filter((t) => t.kind === kind && t.owner === "You" && t.where === "table" && t.data.spot === "pile" && t.data.path !== true);
    return mine[mine.length - 1] ?? null;
  };
  const toss = (t: Thing, to: Man | "off") => {
    const at: [number, number] = to === "off" ? [-0.62, -0.62] : [eyes[to][0], eyes[to][2]];
    hands.add([{ do: "take", hand: "left", thing: t.id }, { do: "toss", hand: "left", toward: at }, { do: "rest", hand: "left" }]);
    out.thrown.push({ id: t.id, to, tick: world.tick, hit: null, back: null, spend: null });
  };
  for (let i = 0; i < MOST_TICKS && !world.game.over; i++) {
    const view = world.game.view;
    const hisTurn = world.game.pending?.actor === "You";
    const free = !!view && !view.nightOver && hands.idle() && !hisTurn && world.tick >= THROW_FROM && world.tick % THROW_EVERY < 5;
    if (free && view!.seats.You.stacks > 0) {
      const next = p.throws[out.thrown.filter((t) => !t.id.startsWith("roll.")).length];
      const stack = next ? freeTop("stack") : null;
      const roll = !next && p.roll && !rollThrown ? freeTop("roll") : null;
      if (stack && next) toss(stack, next);
      else if (roll && p.roll) {
        rollThrown = true;
        toss(roll, p.roll);
      }
    }
    // The keys by his own hand: the made-up player's own script of the move, where he chose to keep them.
    if (p.stakes && offerAt >= 0 && out.stakedByTest < 0 && world.tick >= offerAt + STAKE_AFTER && hands.idle() && view?.stage === "keys_offer" && hands.plans[hands.plans.length - 1]?.input === "keep_keys") {
      const lines = scriptFor(config, tablePort, world, { do: "stake_keys" }, false);
      if (lines) {
        hands.add(lines);
        out.stakedByTest = world.tick;
      }
    }
    // The watch and its "leave", by the made-up player's own script of the move.
    if (p.leavesAfter !== undefined && out.leftAt < 0 && handsOver >= p.leavesAfter && hands.idle() && !hisTurn && view && !view.nightOver) {
      const lines = scriptFor(config, tablePort, world, { do: "leave" }, false);
      if (lines) {
        hands.add(lines);
        out.leftAt = world.tick;
      }
    }
    n.engine.step(1);
    read();
  }
  out.endTick = world.tick;
  out.over = world.game.over;
  const spentAtEnd = events.filter((e) => e.kind === "money_spent").length;
  extra = ["shop.buy:beer"];
  for (let i = 0; i < AFTER_TICKS; i++) {
    n.engine.step(1);
    read();
  }
  out.spentAfter = events.filter((e) => e.kind === "money_spent").length - spentAtEnd;
  out.shop = n.set.shop.dispatchedEvents().map((e) => e.event);
  out.plans = hands.plans.map((pl) => (typeof pl.input === "string" ? pl.input : pl.input.do));
  out.notScripted = hands.notScripted;
  out.owedLeft = owedOf(world);
  out.memoryAfter = { ...world.talk.memory, heard: [...world.talk.memory.heard] };
  return out;
};

const of = <K extends GameEvent["kind"]>(o: Played, kind: K) => o.events.filter((e): e is Extract<GameEvent, { kind: K }> => e.kind === kind);
const spends = (o: Played) => of(o, "money_spent").map((e) => `${e.what.startsWith("hands.cash:") ? "cash" : e.what} ${e.to} ${e.stacks}`);
/** What the game took that no throw paid: the prices and the fines, in stacks. */
const notThrown = (o: Played) => of(o, "money_spent").filter((e) => !e.what.startsWith("hands.cash:")).reduce((a, e) => a + e.stacks, 0);
const say = (name: string, o: Played) =>
  console.log(
    `MEASURED ${name}: ended on tick ${o.endTick} (${of(o, "night_ended")[0]?.reason ?? "not ended"}), hands over ${of(o, "hand_ended").length}; spends ${spends(o).join(", ")}; all in ${of(o, "player_all_in").map((e) => `${e.by} at ${e.tick}`).join(", ") || "none"}; keys offered ${of(o, "keys_offered").map((e) => e.tick).join(", ") || "never"}, staked ${of(o, "keys_staked").map((e) => e.tick).join(", ") || "never"}${o.stakedByTest >= 0 ? ` (his hand set out on ${o.stakedByTest})` : ""}, won ${of(o, "keys_won").length}, lost ${of(o, "keys_lost").length}, kept ${of(o, "keys_kept").length}; felt apart from the game's count and what is owed on ${o.apart} ticks, the longest run ${o.apartRun}; ticks the felt's money was not whole ${o.notWhole}; owed at the end ${o.owedLeft}; at the end the game ${o.last.game.join("/")}, the felt ${o.last.table.join("/")}; throws ${o.thrown.map((t) => `${t.id} at ${t.to} +${t.tick}: ${t.hit ? `hit ${t.hit.on} ${t.hit.tick}` : "no hit"}${t.spend !== null ? `, spend ${t.spend}` : ""}${t.back !== null ? `, back ${t.back}` : ""}`).join("; ") || "none"}; refused moves ${of(o, "move_refused").map((e) => `${e.tried} ${e.reason}`).join(", ") || "none"}; referee ${o.problems.length}`,
  );

const nights: { call?: Played; shop?: Played; leave?: Played; again?: Played } = {};
const SHOP_BUYS = { 200: "shop.buy:boombox", 700: "shop.buy:camera", 1200: "shop.buy:extinguisher", 1700: "shop.buy:clippers", 2200: "shop.buy:tonic", 2700: "shop.buy:beer", 3200: "shop.buy:dice" };

beforeAll(() => {
  nights.call = play({ seed: 1987, buys: { 200: "shop.buy:beer", 2500: "shop.buy:ball", 4000: "shop.buy:darts" }, throws: ["Vince", "Vince", "off", "Vince", "Vince", "off"], stakes: true, over: 3 });
  nights.shop = play({ seed: 7, memory: nights.call.memoryAfter, buys: SHOP_BUYS, throws: [] });
  nights.leave = play({ seed: 3, memory: nights.shop.memoryAfter, buys: { 200: "shop.buy:peanuts" }, throws: [], roll: "Sal", leavesAfter: 1 });
  nights.again = play({ seed: 7, memory: nights.call.memoryAfter, buys: SHOP_BUYS, throws: [] });
  say("CALL", nights.call);
  say("SHOP", nights.shop);
  say("LEAVE", nights.leave);
}, 900_000);

describe("every night here: the hands had a script for every move, the game's rules held, the felt kept the money", () => {
  for (const name of ["call", "shop", "leave", "again"] as const) {
    test(name, () => {
      const o = nights[name]!;
      expect(o.over, "the night is over").toBe(true);
      expect(o.notScripted, "moves with no hand script").toEqual([]);
      expect(o.problems, "the referee").toEqual([]);
      expect(of(o, "night_started").length + of(o, "night_ended").length, "one start at most in what was read, one end").toBeLessThanOrEqual(2);
      expect(of(o, "night_ended").length).toBe(1);
      // The felt is the game's count and what is owed, but for single ticks (the table shows a happening one tick after it).
      expect(o.apartRun, "the longest run of ticks the felt was not the game's count and what is owed").toBeLessThanOrEqual(1);
      expect(o.notWhole, "ticks the felt's whole money was not the night's").toBe(0);
      // What the game took for a price or a fine is on the felt as owed (no giver here: no hand takes it): no debt is lost.
      expect(o.owedLeft, "owed on the felt against the game's prices and fines").toBe(notThrown(o));
      expect(o.spentAfter, "money spent by a press after the night was over").toBe(0);
    });
  }
});

describe("CALL: purchases, cash thrown, returns, hands over, all in by a call, the keys by his hand", () => {
  test("the three purchases and the four stacks that hit Vince are the night's only spends; the two thrown off the table come home unspent", () => {
    const o = nights.call!;
    expect(spends(o).filter((s) => !s.startsWith("cash")).sort()).toEqual(["ball house 1", "beer house 1", "darts house 2"]);
    expect(spends(o).filter((s) => s.startsWith("cash"))).toEqual(["cash Vince 1", "cash Vince 1", "cash Vince 1", "cash Vince 1"]);
    expect(o.thrown.length).toBe(6);
    for (const t of o.thrown) {
      if (t.to === "off") expect([t.hit, t.spend, t.back !== null], `${t.id} thrown off the table`).toEqual([null, null, true]);
      else {
        expect(t.hit?.on, `${t.id} thrown at ${t.to}`).toBe(t.to);
        expect(t.spend, `${t.id}: the game's spend is read one tick after the hit`).toBe(t.hit!.tick + 1);
      }
    }
    for (const what of ["buy.beer", "buy.ball", "buy.darts"]) expect(o.shop.filter((e) => e === what).length, what).toBe(1);
  });

  test("three stacks pushed too many are named slid back on the move itself, with no refusal", () => {
    const o = nights.call!;
    const over = of(o, "move").filter((e) => e.seat === "You" && e.stacksSlidBack > 0);
    console.log(`MEASURED CALL, the push too many: ${over.map((e) => `hand ${e.hand} tick ${e.tick} ${e.round}: ${e.move} ${e.stacks}, slid back ${e.stacksSlidBack}`).join("; ") || "none"}`);
    expect(over.filter((e) => e.stacksSlidBack === 3 && e.round === "before_draw").length, "moves of his with three slid back before the draw").toBe(1);
    expect(of(o, "move_refused").filter((e) => e.tried === "push_stacks")).toEqual([]);
  });

  test("he goes all in once, by a call his hand pushed; hands end before it and the money moves at each", () => {
    const o = nights.call!;
    const allIn = of(o, "player_all_in");
    expect(allIn.map((e) => e.by)).toEqual(["call"]);
    expect(of(o, "hand_ended").filter((e) => e.tick < allIn[0].tick).length, "hands over before the all in").toBeGreaterThanOrEqual(1);
    expect(o.plans.filter((d) => d === "push_stacks").length, "pushes his hands made").toBeGreaterThanOrEqual(2);
    expect(of(o, "move_refused").filter((e) => e.tried === "stake_keys")).toEqual([]);
  });

  test("out of money, the keys are offered once and staked by his left hand; every man matches them; the keys hand is won or lost", () => {
    const o = nights.call!;
    const offered = of(o, "keys_offered");
    const staked = of(o, "keys_staked");
    expect(of(o, "out_of_money").map((e) => e.tick)).toEqual(offered.map((e) => e.tick));
    expect(offered.length).toBeGreaterThanOrEqual(1);
    expect(staked.length, "stakes of the keys").toBe(offered.length);
    expect(staked[0].tick).toBeGreaterThan(offered[0].tick);
    const matched = of(o, "keys_matched");
    console.log(`MEASURED CALL, the keys hand: matched by ${matched.map((e) => `${e.man} ${e.tick - staked[0].tick} ticks after the stake`).join(", ") || "no man"}`);
    expect(matched.map((e) => e.man).sort(), "the men who matched the keys").toEqual([...MEN].sort());
    for (const e of matched) expect(e.tick).toBeGreaterThan(staked[0].tick);
    expect(of(o, "keys_kept").length).toBe(0);
    expect(of(o, "keys_won").length + of(o, "keys_lost").length, "keys hands ended").toBeGreaterThanOrEqual(1);
    const end = of(o, "night_ended")[0];
    if (of(o, "keys_lost").length > 0) expect(end.reason).toBe("lost_keys_hand");
  });
});

describe("SHOP: bust by purchases alone", () => {
  test("five purchases take all he has; he is all in by spending; the two after are refused and spend nothing", () => {
    const o = nights.shop!;
    expect(spends(o)).toEqual(["boombox house 5", "camera house 4", "extinguisher house 4", "clippers house 3", "tonic house 3"]);
    expect(of(o, "player_all_in").map((e) => e.by)).toEqual(["spending"]);
    expect(o.shop.filter((e) => e === "buy.short").length, "purchases refused for too little money").toBe(2);
    expect(of(o, "roll_broken").length, "his roll broken for a price").toBe(1);
  });

  test("the keys are offered at the next ante and kept: the hold runs out and the night ends with the keys his", () => {
    const o = nights.shop!;
    const offered = of(o, "keys_offered");
    const kept = of(o, "keys_kept");
    expect([offered.length, kept.length, of(o, "keys_staked").length]).toEqual([1, 1, 0]);
    const hold = Math.round(offered[0].holdSeconds * config.clock.tickHz);
    expect(kept[0].tick - offered[0].tick, "the hold in ticks").toBe(hold);
    expect([of(o, "night_ended")[0].reason, of(o, "night_ended")[0].playerDollars]).toEqual(["kept_keys", 0]);
    expect(o.last.game[0]).toBe(0);
  });
});

describe("LEAVE: a purchase, the roll thrown at Sal, then the watch", () => {
  test("the roll is Sal's by one spend of the roll's worth, unbroken; the peanuts are the other spend", () => {
    const o = nights.leave!;
    const roll = o.thrown.find((t) => t.id.startsWith("roll."));
    expect(roll?.hit?.on).toBe("Sal");
    expect(roll!.spend).toBe(roll!.hit!.tick + 1);
    expect(spends(o).sort()).toEqual([`cash Sal ${gameNumbers(config).rollStacks}`, "peanuts house 1"]);
    expect(of(o, "roll_broken").length).toBe(0);
  });

  test("the watch and its leave, pressed after the first hand is over, end the night with what the game says he has", () => {
    const o = nights.leave!;
    const left = of(o, "player_left");
    const end = of(o, "night_ended")[0];
    expect(left.length).toBe(1);
    expect(o.leftAt).toBeGreaterThan(of(o, "hand_ended")[0].tick);
    expect(left[0].tick).toBeGreaterThan(o.leftAt);
    expect(end.reason).toBe("left");
    expect(end.playerDollars).toBe(left[0].dollars);
  });
});

describe("another night", () => {
  test("each night begins whole with the memory the one before left: one night more played, and whether the last was a bust", () => {
    const [call, shop, leave] = [nights.call!, nights.shop!, nights.leave!];
    expect(shop.memoryAfter.nightsPlayed).toBe(call.memoryAfter.nightsPlayed + 1);
    expect(leave.memoryAfter.nightsPlayed).toBe(shop.memoryAfter.nightsPlayed + 1);
    expect(shop.memoryAfter.lastNightBust, "SHOP ended with nothing").toBe(true);
    expect(leave.memoryAfter.lastNightBust, "LEAVE ended by leaving").toBe(false);
  });

  test("SHOP played again after LEAVE is the night it was after CALL, to the event and the tick", () => {
    const [first, again] = [nights.shop!, nights.again!];
    expect(again.endTick).toBe(first.endTick);
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(first.events));
    expect([again.apart, again.apartRun, again.owedLeft, again.shop.join(" ")]).toEqual([first.apart, first.apartRun, first.owedLeft, first.shop.join(" ")]);
  });
});
