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
// player still owes on the felt (src/scenes/table/owed.ts: a price waits there for a man's hand), against the
// game's count.
// A PRICE IS COUNTED ONCE, WHEN THE HOUSE TAKES IT (the lead's B8623, Dec 16, 2026). Since Sal's "take the money"
// a price leaves the felt under his hand, and the table writes each take once (`things.owedTakes`: the row, the
// game's tick of the spend, the stacks). Three counts are read, each from its own source: what the game spent for
// a price or a fine (its `money_spent`), what a hand took (the table's takes), what still lies owed (the table's
// rows). The felt's whole money is the night's less what the house took. No count is made from the difference of
// two others. MEASURED before this, CALL: the felt went 80, 79, 78, 76 on the ticks of Sal's three takes, with
// nothing owed after each, where this file asked 80 on every tick and four stacks owed at the end.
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
  /**
   * Once, at the first turn before the draw with no bet to call where he has the loose stacks for it, his hands
   * push this many stacks more than the bet. MEASURED before this (the turn asked from hand 2 on): on hand 3 he
   * had two loose stacks and his roll, the prices being taken off the felt now; the script covered the rest with
   * the roll (src/hands/player-script.ts, "the smallest thing that covers the rest") and six were slid back.
   */
  over?: number;
  /** He keeps the keys when they are offered: said here, not left to the made-up player's dice. */
  keeps?: boolean;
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
  /** Each take of owed money by a man's hand, as the table wrote it, once. */
  takes: { tick: number; n: number; to: string; hand: string; what: string; spent: number; things: string[]; left: number; wrong: string[] }[];
  /** Stacks the house took that were anybody's money on the felt again when the night was over. */
  takenBack: string[];
  /**
   * His push too many, thing by thing: what lay past his line on the move, which of it the pot took and which the
   * dealer sent back (the table's own stamp on the thing), the first tick after on which every piece sent back lay
   * asleep on his side and still his, and his money by the game and by the felt before the move and on that tick.
   */
  refund: { tick: number; bet: number; slidBack: number; pushed: { id: string; units: number }[]; pot: string[]; back: string[]; home: number | null; gameBefore: number; gameAfter: number; feltBefore: number; feltAfter: number } | null;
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
      if (p.keeps && step.what === "stake_keys") return "keep_keys";
      if (!p.over || overDone || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.toCallStacks !== 0) return undefined;
      // His own loose stacks on his side, less what he owes: enough single stacks for the bet and the stacks too many.
      const loose = tablePort.playerMoney(world).filter((m) => !m.pastLine && m.units === 1).length - owedOf(world);
      if (loose < view.betStacks + p.over) return undefined;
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
  const out: Played = { events, endTick: -1, over: false, apart: 0, apartRun: 0, notWhole: 0, thrown: [], shop: [], plans: [], notScripted: [], owedLeft: 0, takes: [], takenBack: [], refund: null, spentAfter: 0, memoryAfter: world.talk.memory, problems: referee.problems, last: { game: [], table: [] }, stakedByTest: -1, leftAt: -1 };
  const eyes = tablePort.layout(world).menEyes;
  let whole = -1;
  let run = 0;
  let toppedUp = 0;
  let handsOver = 0;
  let offerAt = -1;
  let rollThrown = false;
  let houseTook = 0;
  let pastWas: { id: string; units: number }[] = [];
  const thing = (id: string) => world.things.list.find((t) => t.id === id);
  const counted = (id: string) => SEATS.some((s) => moneyOf(world.things, s).some((t) => t.id === id)) || potOf(world.things).some((t) => t.id === id);
  const read = () => {
    // The table's takes: a take stays written until the next; each is read once, by its own tick and row.
    for (const t of world.things.owedTakes ?? []) {
      if (out.takes.some((x) => x.tick === t.tick && x.n === t.n)) continue;
      // Whose each stack is on the tick it is taken: the house's is nobody's money on the felt, a man's is that man's;
      // and the stack carries the row and the spend it paid.
      const wrong = t.things.filter((id) => {
        const s = thing(id);
        return !s || s.data.owedRow !== t.n || s.data.owedSpent !== t.spent || (t.to === "house" ? counted(id) : s.owner !== t.to);
      });
      out.takes.push({ tick: t.tick, n: t.n, to: String(t.to), hand: t.hand, what: t.what, spent: t.spent, things: [...t.things], left: t.left, wrong });
      if (t.to === "house") houseTook += t.things.length;
    }
    for (const e of world.game.happenings as GameEvent[]) {
      events.push(e);
      referee.see(e);
      if (e.kind === "man_tops_up") toppedUp += e.dollars / gameNumbers(config).stackValue;
      if (e.kind === "hand_ended") handsOver++;
      if (e.kind === "keys_offered") offerAt = world.tick;
      if (e.kind === "move" && e.seat === "You" && e.stacksSlidBack > 0 && out.refund === null) {
        const lying = tablePort.pastTheLine(world).money;
        out.refund = { tick: world.tick, bet: e.stacks, slidBack: e.stacksSlidBack, pushed: (lying.length > 0 ? lying : pastWas).map((m) => ({ id: m.id, units: m.units })), pot: [], back: [], home: null, gameBefore: out.last?.game[0] ?? -1, gameAfter: -1, feltBefore: (out.last?.table[0] ?? -1) - owedOf(world), feltAfter: -1 };
      }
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
    const r = out.refund;
    if (r && r.home === null && world.tick > r.tick) {
      const his = tablePort.playerMoney(world);
      for (const m of r.pushed) {
        const t = thing(m.id);
        if (t && t.owner !== "You" && potOf(world.things).includes(t) && !r.pot.includes(m.id)) r.pot.push(m.id);
        if (t && t.owner === "You" && t.data.mvKind === "take_back" && !r.back.includes(m.id)) r.back.push(m.id);
      }
      // Home: every piece is the pot's or was sent back, and each one sent back lies asleep on his side, his.
      if (r.pushed.every((m) => r.pot.includes(m.id) || (r.back.includes(m.id) && his.some((h) => h.id === m.id && !h.pastLine)))) {
        r.home = world.tick;
        r.gameAfter = game[0];
        r.feltAfter = table[0] - owed;
      }
    }
    pastWas = tablePort.pastTheLine(world).money.map((m) => ({ id: m.id, units: m.units }));
    if (all(table) !== whole + toppedUp - houseTook) out.notWhole++;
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
    if (world.tick >= FROM && world.tick <= TO) TRACE(world, hands);
    if (world.tick > TO) break;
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
  out.takenBack = out.takes.filter((t) => t.to === "house").flatMap((t) => t.things).filter(counted);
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


const FROM = Number(process.env.FROM ?? 14800), TO = Number(process.env.TO ?? 15000);
const r3 = (v: readonly number[]) => v.slice(0, 3).map((x) => Math.round(x * 1000)).join(",");
let wasLine = "";
const TRACE = (world: World, hands: { plans: { input: unknown }[]; idle: () => boolean }) => {
  const roll = world.things.list.find((t) => t.id === "roll.You.0");
  const h = world.hands;
  const past = tablePort.pastTheLine(world).money.map((m) => `${m.id}:${m.units}`).join(" ");
  const mine = tablePort.playerMoney(world);
  const rm = mine.find((m) => m.id === "roll.You.0");
  const ev = (world.game.happenings as GameEvent[]).map((e) => e.kind === "move" ? `move ${e.seat} ${e.move} ${e.stacks} slidBack ${e.stacksSlidBack}` : e.kind).join("; ");
  const d = roll ? roll.data as Record<string, unknown> : {};
  const rollS = roll ? `roll p ${r3(roll.p)} owner ${roll.owner} where ${roll.where} spot ${String(d.spot)} path ${String(d.path)} mvKind ${String(d.mvKind)} mvSeat ${String(d.mvSeat)} asleep ${String(roll.asleep)} pastLine ${rm ? rm.pastLine : "not his money"} units ${rm ? rm.units : "-"}` : "roll gone";
  const hs = (["left", "right"] as const).map((s) => `${s[0]!.toUpperCase()} wrist ${r3(h[s].wrist.p)} pinch ${h[s].pinch.toFixed(2)} holds ${h[s].holds} grip ${h[s].grip}`).join(" | ");
  const last = hands.plans[hands.plans.length - 1];
  const plan = last ? (typeof last.input === "string" ? last.input : JSON.stringify(last.input)) : "none";
  const line = `${rollS} | ${hs} | past ${past || "none"} | plans ${hands.plans.length} last ${plan} idle ${hands.idle()} | view round ${world.game.view?.round} toCall ${world.game.view?.toCallStacks} bet ${world.game.view?.betStacks} You ${world.game.view?.seats.You.stacks} pending ${world.game.pending?.actor ?? "-"}`;
  if (line !== wasLine || ev) console.log(`TRACE ${world.tick} ${ev ? "[" + ev + "] " : ""}${line}`);
  wasLine = line;
};
test("trace: CALL seed 1987, roll.You.0 and his hands", () => {
  play({ seed: 1987, buys: { 200: "shop.buy:beer", 2500: "shop.buy:ball", 4000: "shop.buy:darts" }, throws: ["Vince", "Vince", "off", "Vince", "Vince", "off"], stakes: true, over: 3 });
  expect(true).toBe(true);
}, 900_000);
