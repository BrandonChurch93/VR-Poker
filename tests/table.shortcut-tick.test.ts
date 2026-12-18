// AN ACCEPTED KEYBOARD PAYMENT IS THE POT'S ON THE GAME'S OWN TICK (the lead's B9543, Dec 16, 2026).
//
// MEASURED before, on 9a1f0cfa71 (night_exit_builder first, in the page on 0621bf016: 11 ticks of 23,002): the
// night.first of seed 96 played here by the desktop keys through the real reader (pokerKeys().press, the press in
// the next tick's inputs, as main.ts does on a keydown), every system of the night stepping. On each of the 10
// ticks the game took a keyed ante, bet, call or raise the table still had the stacks the player's own:
//   t3566 table You 20 pot 3, game 19 and 4 ... t12821 (a roll broken for it) table 6 and 18, game 2 and 22 ...
// and on no other tick of the 16,413. The table steps before the game and showed the payment a tick later; the
// road that shows a payment on the game's tick (showsSystem, paidThrough) took a physical offer only.
//
// WHAT IS HELD HERE
//   1. The night by the keys: the table's count of the player's money and of the pot is the game's at the end
//      of every tick. Red before on the 10 ticks.
//   2. Nothing of the motion moved: each keyed payment's stacks start on the tick they always did (the tick
//      after the game's), and all of them lie in the pot on the tick they did before. The calendar below was
//      MEASURED ON THE BASE, before the mend, and is the same after it. (Laid side by side, a base night and a
//      mended one, one line a tick of every slice of the world: the men, the talk, the sound, the hands, the shop,
//      the room, the game and what the things said happened are the same on all 16,413 ticks; the things differ
//      on the 10 payment ticks alone, in whose the stacks are and the way written on them, no place of any.)
//   3. What must not go this road does not (CONSTRUCTED on the real world at the real ante, the system stepped by
//      hand with the real press): a key with the player's money in a hand is not read at all; a roll break with
//      no payment; a refusal; a payment of another count than the key asked; a push with no key press; a second
//      move beside it; an offer of his lying past the line untold; a stack of an offer still unsettled.
//      And the same world with nothing in the way does go (the control: red before). MEASURED with the mend
//      in place: taking out, one at a time, its need of the press, of the one move, of nothing lying past the
//      line, of the same count, each makes this test fail.
//   4. A SHORT OFFER AND THEN THE KEY FOR THE REST (a made step: his own top stack laid past the line at a bet of
//      2; then the real reader, game and table): the game refuses the 1 (too_few), the key B pushes the other 1,
//      the game takes 2. That went the old road on the game's tick before the mend and does after: MEASURED on
//      both, shown early 1 as of the next tick, the table's count the game's on every tick from the laying on.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Inputs, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { pokerKeys, readShortcut } from "../src/hands/shortcuts";
import { showsSystem } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { pastTheLine } from "../src/scenes/table/queries";
import { landingWitness } from "./table.landing.witness";

const SEED = 96;
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s" };

const seated = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: SEED, mode: "live", preset: "night.first", systems, autoplay: false });
  const w = engine.world as World;
  w.ui.screen = "seated";
  const keys = pokerKeys();
  const queued: string[] = [];
  engine.setSource({
    name: "keys",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      inputs.presses.push(...queued.splice(0));
      return inputs;
    },
  });
  /** A keydown of the page: priced against the world as it stands, read with the next tick's inputs. */
  const press = (key: string): string | null => {
    const sent = keys.press(w, key);
    if (sent) queued.push(sent);
    return sent;
  };
  const counts = () => ({
    table: [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))],
    game: [w.game.view!.seats.You.stacks, w.game.view!.potStacks],
  });
  const toPrompt = (what: string, most = 12000) => {
    for (let i = 0; i < most && !(w.game.pending?.actor === "You" && w.game.pending.what === what) && !w.game.over; i++) engine.step(1);
    expect(w.game.pending?.actor).toBe("You");
    expect(w.game.pending?.what).toBe(what);
  };
  return { engine, w, press, counts, toPrompt };
};

const paidByYou = (e: GameEvent): boolean => (e.kind === "ante_paid" || e.kind === "move") && e.seat === "You" && e.stacks > 0;
const potStacksOfHis = (w: World): string[] => w.things.list.filter((t) => t.id.startsWith("stack.You.") && t.data.spot === "pot").map((t) => t.id);

// [the tick the game took the keyed payment, its stacks, the tick their ways begin, the tick the last of them lies in the pot]
// MEASURED ON THE BASE 9a1f0cfa71, before the mend (the same night; the row of tick 12821 is the bet a roll was broken for).
const CALENDAR: readonly (readonly [number, number, number, number])[] = [
  [3566, 1, 3566, 3599],
  [4740, 1, 4740, 4771],
  [5508, 2, 5508, 5542],
  [6781, 2, 6781, 6815],
  [7441, 4, 7448, 7487],
  [9192, 1, 9192, 9225],
  [10055, 1, 10055, 10086],
  [10834, 2, 10834, 10879],
  [12821, 4, 12821, 13074],
  [13344, 2, 13344, 13389],
];

/** The calendar's row of the one payment a roll is broken for (t12821 when it was measured). */
const ROLL_ROW = CALENDAR.findIndex((r) => r[0] === 12821);
const fromItsEvent = (rows: readonly (readonly number[])[]): number[][] => rows.map(([tick, n, begun, lies]) => [n!, begun! - tick!, lies! - begun!]);

/**
 * THE PAYMENT A ROLL IS BROKEN FOR, BY THE PHASE OF SAL'S BODY (the lead's B11115, Dec 17, 2026: "approve
 * event-relative approach with strict phase-aware control for that seed 96 payment. Keep calendar fixture intact;
 * compute the exact wait from the event tick modulo the configured body period, independently assert Sal's break
 * action is taken at that expected boundary. Verify all three individual trajectories start +219/202/204 of that
 * action, fly+slide lengths 30/33/30, unchanged total after the action; require +253 in the original phase and
 * +250 only when predicted. Prove all four phases with controls that fail on a one-tick change. Do not touch
 * runtime timing.").
 *
 * MEASURED before (Dec 17, 2026, the same game events in the same order on both trees): on 6cd0f3566 and
 * 39021f5312 the game says this payment on tick 12820 and all four of its stacks lie 253 ticks after; on the
 * lead's 1e9e6f0057, where lines no longer said put the night's clock 1,073 ticks earlier, on tick 11747 and
 * 250 after. Sal's state changes only on a step of his body (sal/puppet/system.ts: the tick after a game tick is
 * a multiple of tickHz / puppetStepHz), so "break a roll", asked on the payment's tick, is written 4 ticks after
 * it on 12820 and 1 tick after it on 11747; from that tick on, the two trees are the same tick for tick.
 */
const STEP = config.clock.tickHz / config.clock.puppetStepHz;
/** Ticks from a game tick to the tick an action asked of Sal on it is written: the next step of his body. */
const waitOf = (gameTick: number): number => STEP - (gameTick % STEP);
/** Each stack of the roll's change that goes to the pot, in the order of their ids: its way's first tick after the action, and its way's length. */
const CHANGE: readonly (readonly [number, number])[] = [[219, 30], [202, 33], [204, 30]];
/** All four lie this long after the action: the longest of the three above. */
const AFTER_ACTION = Math.max(...CHANGE.map(([first, length]) => first + length));

interface RollReading {
  /** The tick the game said the payment on. */
  game: number;
  /** The tick Sal's "break a roll" is written with, read off the man himself; -1 if he never was in it. */
  salSince: number;
  change: { id: string; action: string | null; since: number | null; first: number; end: number; lies: number }[];
  /** The tick the last of all four went no more. */
  allLie: number;
}
/** What is wrong with a reading of that payment; none when it is the calendar's, moved only by Sal's body step. */
const judgeRoll = (r: RollReading): string[] => {
  const out: string[] = [];
  const wait = waitOf(r.game), at = r.game + wait;
  if (r.salSince !== at) out.push(`Sal's "break a roll" is written on ${r.salSince}, +${r.salSince - r.game} of the payment, not on his body's step ${at} (+${wait})`);
  if (r.change.length !== CHANGE.length) out.push(`${r.change.length} stacks of change go to the pot, not ${CHANGE.length}`);
  r.change.forEach((c, i) => {
    const [first, length] = CHANGE[i] ?? [NaN, NaN];
    if (c.action !== "break a roll" || c.since !== at) out.push(`${c.id}: written with "${c.action}" of tick ${c.since}, not "break a roll" of ${at}`);
    if (c.first - at !== first) out.push(`${c.id}: its way begins +${c.first - at} of the action, not +${first}`);
    if (c.end - c.first !== length) out.push(`${c.id}: its way is ${c.end - c.first} ticks, not ${length}`);
    if (c.lies !== c.end) out.push(`${c.id}: goes no more on ${c.lies}, not on its way's end ${c.end}`);
  });
  if (r.allLie - at !== AFTER_ACTION) out.push(`all four lie +${r.allLie - at} of the action, not +${AFTER_ACTION}`);
  // The calendar's own row, intact: its length is for the phase it was measured on; another phase is that length
  // less the wait it had, plus the wait this one has, and nothing else.
  const [calTick, , calBegun, calLies] = CALENDAR[ROLL_ROW]!;
  const want = calLies - calBegun - waitOf(calTick - 1) + wait;
  if (r.allLie - r.game !== want) out.push(`all four lie +${r.allLie - r.game} of the payment, not +${want} (the calendar's ${calLies - calBegun} on a wait of ${waitOf(calTick - 1)}, here a wait of ${wait})`);
  return out;
};

interface Paid { tick: number; stacks: number; ids: string[]; before: string[]; begun: number; lies: number; roll: boolean; ask: string; witness: ReturnType<typeof landingWitness> }
/**
 * The night by the keys. `holdAsk`, `hold`: the key of that one ask of the game's is kept back so many ticks (the
 * payment then falls on another tick of Sal's body step; nothing else is touched). `toRoll`: the night is left
 * when the payment a roll is broken for lies.
 */
const keysNight = (holdAsk = "", hold = 0, toRoll = false) => {
  const { engine, w, press, counts } = seated();
  const off: string[] = [];
  const paid: Paid[] = [];
  let asked = "";
  let held = 0;
  let salSince = -1;
  for (let i = 0; i < 23002 && !w.game.over; i++) {
    const p = w.game.pending;
    const ask = p && p.actor === "You" ? `${w.game.stepNumber}:${p.what}` : "";
    if (p && ask && ask !== asked && KEY[p.what]) {
      if (ask === holdAsk && held < hold) held++;
      else if (press(KEY[p.what]!)) asked = ask;
    }
    const was = potStacksOfHis(w);
    engine.step(1);
    const c = counts();
    if (c.table[0] !== c.game[0] || c.table[1] !== c.game[1]) off.push(`t${w.tick} table You ${c.table[0]} pot ${c.table[1]}, game ${c.game[0]} and ${c.game[1]}`);
    const last = paid[paid.length - 1];
    if (last && last.tick === w.tick - 1) {
      // the tick after the game's: the payment's stacks are the pot's by now on either base
      last.ids = potStacksOfHis(w).filter((id) => !last.before.includes(id));
      last.begun = Math.min(...last.ids.map((id) => Number(w.things.list.find((t) => t.id === id)!.data.pathT0)));
    }
    for (const row of paid) {
      if (row.lies >= 0 || row.tick >= w.tick) continue;
      row.witness.see(w.things.list, row.ids, w.tick - 1);
      if (row.ids.length > 0 && row.ids.every((id) => w.things.list.find((t) => t.id === id)?.data.path !== true)) row.lies = w.tick;
    }
    const pay = w.game.happenings.find(paidByYou);
    if (pay && w.hands.moves.some((m) => m.do === "push_stacks")) paid.push({ tick: w.tick, stacks: (pay as { stacks: number }).stacks, ids: [], before: was, begun: -1, lies: -1, roll: w.game.happenings.some((h) => h.kind === "roll_broken"), ask: asked, witness: landingWitness() });
    // Sal himself, not the stamps: the first tick from the payment's on that he is in "break a roll".
    const rolled = paid.find((r) => r.roll);
    if (rolled && salSince < 0 && w.men.Sal.action === "break a roll") salSince = w.men.Sal.actionSince;
    if (toRoll && rolled && rolled.lies >= 0) break;
  }
  /** The reading of the payment a roll was broken for; null when there was none. */
  const roll = (): RollReading | null => {
    const row = paid.find((r) => r.roll);
    if (!row) return null;
    const read = row.witness.read(row.ids);
    const [tick, count, begun] = CALENDAR[ROLL_ROW]!;
    expect([row.stacks, new Set(row.ids).size, row.begun - row.tick]).toEqual([count, count, begun - tick]);
    expect(row.witness.faults(row.ids), "all four stacks including the loose one reach the table").toEqual([]);
    const num = (id: string): number => Number(id.split(".")[2]);
    return { game: row.tick - 1, salSince, change: read.filter((x) => x.kind === "change_out").sort((a, b) => num(a.id) - num(b.id)), allLie: Math.max(...read.map((x) => x.lies)) };
  };
  return { w, off, paid, roll };
};

describe("an accepted keyboard payment (B9543)", () => {
  it("the night by the keys: the table's count is the game's on every tick, and no way or landing moved", () => {
    const { w, off, paid, roll } = keysNight();
    const calendar = paid.map((r) => [r.tick, r.ids.length, r.begun, r.lies]);
    console.log(`B9543 night: ${w.tick} ticks, over ${w.game.over}; keyed payments ${paid.length}; ticks off ${off.length}${off.length ? ":\n" + off.join("\n") : ""}`);
    console.log(`B9543 calendar ${JSON.stringify(calendar)}`);
    expect(w.game.over).toBe(true);
    expect(paid.length).toBe(10);
    expect(paid.map((r) => r.stacks)).toEqual(paid.map((r) => r.ids.length));
    // TIED TO EACH PAYMENT'S OWN EVENT (the lead's B11033 and B11068, Dec 17, 2026: "Do not move magic stamps, use
    // the observed event, same route and landing intervals"; "not accepting any travel time"). The tick the game
    // says a payment on is the night's clock, which a line or a shuffle elsewhere moves; what is this road's is
    // asked of the payment's own event: its stacks, the ticks from the game's tick to its way's first, and its
    // way's length to the tick all of them lie. The calendar above is not changed and no way's length is let go.
    // The one payment a roll is broken for is asked apart (THE STRICT CONTROL below): its way is Sal's action and
    // the change's, not the player's push alone.
    const rolled = paid.map((r, i) => (r.roll ? i : -1)).filter((i) => i >= 0);
    expect(rolled, "the payments the game said a roll broken with").toEqual([ROLL_ROW]);
    const plain = (rows: number[][]): number[][] => rows.filter((_, i) => i !== ROLL_ROW);
    expect(plain(fromItsEvent(calendar))).toEqual(plain(fromItsEvent(CALENDAR)));
    expect(off).toEqual([]);
    // EACH STACK, BY ITS ID (the lead's B11068 and B11091: "each id, count, landing, no late or detached contact";
    // "Report timings for the actual action and each way rather than bless a new literal"). The rows are said, not
    // held to a number; what is held is that each stack of each payment went a way, lay on its own way's end, on
    // the table as the pot's, in no hand, and no way of a hand's piece began more than a step before its action.
    for (const r of paid) {
      console.log(`B11091 the payment of t${r.tick}${r.roll ? " (a roll broken for it)" : ""}, ${r.ids.length} stack(s), from its own tick:\n  ${r.witness.rows(r.ids, r.tick - 1).join("\n  ")}`);
      expect(new Set(r.ids).size, `separate stacks paid at t${r.tick}`).toBe(r.stacks);
      expect(r.witness.faults(r.ids), `landing of the payment at t${r.tick}`).toEqual([]);
    }
    // THE STRICT CONTROL, BY THE PHASE (B11115, the note over judgeRoll): the calendar's 253 where the payment
    // falls as it did when the calendar was measured, and otherwise that less the ticks of Sal's body step the
    // payment falls later in; his action on that step, each way of the change from it, all four after it.
    const reading = roll()!;
    console.log(`B11115 the payment a roll is broken for: game tick ${reading.game}, ${reading.game % STEP} of ${STEP} in Sal's body step, wait ${waitOf(reading.game)}; "break a roll" written +${reading.salSince - reading.game}; all four lie +${reading.allLie - reading.game} of the payment, +${reading.allLie - reading.salSince} of the action`);
    expect(judgeRoll(reading), "STRICT CONTROL: the payment a roll is broken for").toEqual([]);
  }, 600_000);

  it("the payment a roll is broken for on each of the four ticks of Sal's body step: 253 where the calendar was measured, less only the wait; a one-tick change of any reading is named", () => {
    // The first night finds the ask the payment answers; on the next three its key is kept back 1, 2 and 3 ticks,
    // so the game says the payment on each of the four ticks of one body step. Nothing of the game's timing is
    // touched: a later key is a later payment, as a person's would be.
    const first = keysNight("", 0, true);
    const ask = first.paid.find((r) => r.roll)!.ask;
    const readings = [first.roll()!, ...[1, 2, 3].map((hold) => keysNight(ask, hold, true).roll()!)];
    const [calTick, , calBegun, calLies] = CALENDAR[ROLL_ROW]!;
    const total = (wait: number): number => calLies - calBegun - waitOf(calTick - 1) + wait;
    readings.forEach((r, hold) => console.log(`B11115 key kept back ${hold}: game tick ${r.game} (${r.game % STEP} of ${STEP}), wait ${waitOf(r.game)}; "break a roll" written +${r.salSince - r.game}; change ${r.change.map((c) => `${c.id.replace("stack.", "")} +${c.first - r.salSince} for ${c.end - c.first}`).join(", ")}; all four lie +${r.allLie - r.game} of the payment, +${r.allLie - r.salSince} of the action; faults ${judgeRoll(r).length}`));
    expect(readings.map((r) => r.game - readings[0]!.game), "the payment falls as many ticks later as its key was kept back").toEqual([0, 1, 2, 3]);
    expect(readings.map((r) => waitOf(r.game)).sort(), "the four waits of one body step").toEqual([1, 2, 3, 4]);
    expect(readings.map((r) => judgeRoll(r)), "each phase: Sal's action on his step, each way from it, the total").toEqual([[], [], [], []]);
    // Said outright, beside the judge: the calendar's 253 only on the phase it was measured on, 250 only on a wait of 1.
    expect(calLies - calBegun).toBe(253);
    expect(waitOf(calTick - 1)).toBe(STEP);
    expect(AFTER_ACTION).toBe(calLies - calBegun - waitOf(calTick - 1));
    expect(readings.map((r) => [waitOf(r.game), r.allLie - r.game]).sort((a, b) => a[0]! - b[0]!)).toEqual([[1, total(1)], [2, total(2)], [3, total(3)], [4, total(4)]]);
    expect([total(1), total(4)]).toEqual([250, 253]);
    // CONTROLS: each reading with ONE of its ticks one tick off, either way, is named; and a reading of one phase
    // given as another's (the same ticks from the payment, on the other payment's tick) is named too.
    const missed: string[] = [];
    let wrongs = 0;
    const tried = (name: string, r: RollReading) => { wrongs++; if (judgeRoll(r).length === 0) missed.push(name); };
    readings.forEach((r, hold) => {
      for (const d of [-1, 1]) {
        tried(`hold ${hold}: Sal's action ${d}`, { ...r, salSince: r.salSince + d });
        tried(`hold ${hold}: all four lie ${d}`, { ...r, allLie: r.allLie + d });
        r.change.forEach((c, i) => {
          const one = (name: string, to: Partial<RollReading["change"][number]>) => tried(`hold ${hold}: ${c.id} ${name} ${d}`, { ...r, change: r.change.map((x, k) => (k === i ? { ...x, ...to } : x)) });
          one("written", { since: c.since! + d });
          one("way's first", { first: c.first + d });
          one("way's end", { end: c.end + d });
          one("goes no more", { lies: c.lies + d });
          one("whole way moved", { first: c.first + d, end: c.end + d, lies: c.lies + d });
        });
      }
      readings.forEach((other, k) => {
        if (k === hold) return;
        const by = r.game - other.game;
        tried(`hold ${hold} given the ticks of hold ${k}`, { game: r.game, salSince: other.salSince + by, allLie: other.allLie + by, change: other.change.map((c) => ({ ...c, since: c.since! + by, first: c.first + by, end: c.end + by, lies: c.lies + by })) });
      });
    });
    console.log(`B11115 controls: ${wrongs} wrong readings, missed ${missed.length}${missed.length ? ": " + missed.join("; ") : ""}`);
    expect(wrongs).toBe(4 * (2 * (2 + 3 * 5) + 3));
    expect(missed, "one-tick changes the judge did not name").toEqual([]);
  }, 600_000);

  it("a key with his money in a hand is not read, and nothing is shown for it", () => {
    const { engine, w, press, counts, toPrompt } = seated();
    toPrompt("ante");
    const held = moneyOf(w.things, "You").find((t) => t.kind === "stack")!;
    const was = counts();
    held.heldBy = "left";
    expect(press("a")).toBeTruthy();
    engine.step(1);
    expect(w.hands.moves).toEqual([]);
    expect(w.game.happenings.some(paidByYou)).toBe(false);
    expect(w.things.shownEarly?.n ?? 0).toBe(0);
    expect(counts()).toEqual(was);
    expect(w.game.pending?.what).toBe("ante");
  }, 120_000);

  it("a short offer of his own stack and then the key for the rest: the old road, as it was, and the count is the game's on every tick", () => {
    const { engine, w, press, counts, toPrompt } = seated();
    const off: string[] = [];
    const step = (ticks = 1) => {
      for (let i = 0; i < ticks; i++) {
        engine.step(1);
        const c = counts();
        if (c.table[0] !== c.game[0] || c.table[1] !== c.game[1]) off.push(`t${w.tick} table You ${c.table[0]} pot ${c.table[1]}, game ${c.game[0]} and ${c.game[1]}`);
      }
    };
    const until = (what: string) => {
      for (let i = 0; i < 12000 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) step();
      expect(w.game.pending?.what).toBe(what);
    };
    toPrompt("ante");
    expect(press("a")).toBeTruthy();
    step(2);
    until("turn");
    expect(press("b")).toBeTruthy();
    step(2);
    until("turn");
    // THE MADE STEP: the highest stack that lies in his pile is laid past his line, clear of the pot's heap; the
    // hands' reader, the game and the table take it from there by themselves.
    const cost = readShortcut(w, pokerKeys().press(w, "b") ?? "", config.game.anteStacks);
    const laid = moneyOf(w.things, "You").filter((t) => t.kind === "stack" && t.where === "table" && t.data.path !== true).sort((a, b) => b.p[1] - a.p[1])[0]!;
    const low = Math.min(...moneyOf(w.things, "You").filter((t) => t.kind === "stack").map((t) => t.p[1]));
    laid.p = [-0.13, low, 0.08];
    laid.v = [0, 0, 0];
    laid.asleep = false;
    expect(pastTheLine(w.things, "You").money).toEqual([laid.id]);
    off.length = 0; // (the two keyed payments before this are the first test's)
    let told = -1;
    for (let i = 0; i < 600 && told < 0; i++) {
      step();
      if (w.hands.moves.some((m) => m.do === "push_stacks")) told = w.tick;
    }
    const refusal = w.game.happenings.filter((e) => e.kind === "move_refused").map((e) => (e as { reason: string }).reason);
    console.log(`B9543 mixed: the key B would push ${JSON.stringify(cost)}; ${laid.id} laid past the line, told on tick ${told} as ${JSON.stringify(w.hands.moves)}, the game: ${JSON.stringify(w.game.happenings.map((e) => e.kind))} ${refusal.join()}; past the line by the game ${w.game.view!.player.stacksPastTheLine}`);
    step(20);
    expect(w.game.pending?.what).toBe("turn");
    expect(press("b")).toBeTruthy();
    step();
    const pay = w.game.happenings.find(paidByYou) as { stacks: number } | undefined;
    const keyed = w.tick;
    const shown = [w.things.shownEarly?.n, w.things.shownEarly?.tick];
    console.log(`B9543 mixed: the key on tick ${w.tick}: moves ${JSON.stringify(w.hands.moves)}, the game ${JSON.stringify(w.game.happenings.map((e) => e.kind))} of ${pay?.stacks}, shown early ${w.things.shownEarly?.n} as of ${w.things.shownEarly?.tick}; ${laid.id} now ${laid.data.spot}; table ${JSON.stringify(counts().table)} game ${JSON.stringify(counts().game)}`);
    step(120);
    console.log(`B9543 mixed: ticks off ${off.length}${off.length ? ":\n" + off.join("\n") : ""}`);
    expect(refusal).toEqual(["too_few"]);
    expect(pay?.stacks).toBe(2);
    expect(laid.data.spot).toBe("pot");
    expect(shown).toEqual([1, keyed]);
    expect(off).toEqual([]);
  }, 120_000);

  it("what is not an accepted key payment on its own is not shown on the game's tick; the same world with nothing in the way is", () => {
    const { engine, w, counts, toPrompt } = seated();
    toPrompt("ante");
    // (one tick on: what the table showed early of the men's antes is said and done with)
    engine.step(1);
    expect(w.things.shownEarly?.n ?? 0).toBe(0);
    expect(w.game.pending?.what).toBe("ante");
    const sent = pokerKeys().press(w, "a")!;
    expect(sent).toBeTruthy();
    const tick = w.tick;
    const inputs = (presses: string[]): Inputs => ({ ...stillInputs(tick, config), presses });
    const at = { tick, hand: w.game.view!.handNumber };
    const ante = (stacks: number): GameEvent => ({ ...at, kind: "ante_paid", seat: "You", stacks, dollars: stacks * config.game.stackValue, allIn: false });
    const nudge: GameEvent = { ...at, kind: "nudge_due", about: "ante", which: 1, seconds: 1 };
    const broken: GameEvent = { ...at, kind: "roll_broken", rollsLeft: 0, looseStacks: 5 };
    const refused: GameEvent = { ...at, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "" } as GameEvent;
    const push = { do: "push_stacks" as const, stacks: 1 };
    const r = w.hands.more.reader;
    const state = () => JSON.stringify([w.things.list.map((t) => [t.id, t.owner, t.where, t.p, t.data]), w.things.happened]);
    const was = state();
    const kept = { moves: w.hands.moves, happenings: w.game.happenings, told: r.toldStacks, unsettled: r.unsettledStacks };
    const tried = (name: string, moves: World["hands"]["moves"], happenings: GameEvent[], presses: string[], more?: () => () => void): [string, number] => {
      const undo = more?.();
      w.hands.moves = moves;
      w.game.happenings = happenings;
      showsSystem.step(w, inputs(presses), tick, engine.ctx);
      const n = w.things.shownEarly?.n ?? 0;
      undo?.();
      if (name !== "the control") expect(n, name).toBe(0);
      return [name, n];
    };
    const offer = moneyOf(w.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!;
    const lay = () => {
      const p: [number, number, number] = [offer.p[0], offer.p[1], offer.p[2]];
      offer.p[0] = 0.02;
      offer.p[2] = 0.05;
      expect(pastTheLine(w.things, "You").stacks).toBe(1);
      return () => {
        offer.p[0] = p[0];
        offer.p[2] = p[2];
      };
    };
    const rows = [
      tried("a roll break and no payment", [push], [broken], [sent]),
      tried("a refusal", [push], [refused], [sent]),
      tried("a payment of MORE stacks than the key asked (too large)", [push], [ante(2)], [sent]),
      tried("a payment of FEWER stacks than the key asked (too small)", [{ do: "push_stacks", stacks: 2 }], [ante(1)], [sent]),
      tried("a push and no key press", [push], [ante(1)], []),
      tried("a press that is no poker key", [push], [ante(1)], ["watch.leave"]),
      tried("a second move beside the push", [push, { do: "leave" }], [ante(1)], [sent]),
      tried("no push among the moves", [], [ante(1)], [sent]),
      tried("an offer of his lying past the line untold", [push], [ante(1)], [sent], lay),
      tried("a stack of an offer still unsettled", [push], [ante(1)], [sent], () => {
        r.unsettledStacks = 1;
        return () => {
          if (kept.unsettled === undefined) delete r.unsettledStacks;
          else r.unsettledStacks = kept.unsettled;
        };
      }),
      tried("another man's happening before it", [push], [{ ...at, kind: "turn_started", seat: "Vince" } as GameEvent, ante(1)], [sent]),
    ];
    console.log(`B9543 kept off the road: ${rows.map(([name, n]) => `${name} ${n}`).join("; ")}`);
    expect(rows.map(([, n]) => n)).toEqual(rows.map(() => 0));
    expect(state()).toBe(was);
    // The control: the same world, the same press, a notice and then the payment the key asked for.
    const before = counts();
    const [, n] = tried("the control", [push], [nudge, ante(1)], [sent]);
    console.log(`B9543 the control: shown ${n} as of tick ${w.things.shownEarly?.tick}, the table's You ${before.table[0]} to ${counts().table[0]}, pot ${before.table[1]} to ${counts().table[1]}`);
    expect(n).toBe(2);
    expect(w.things.shownEarly?.tick).toBe(tick + 1);
    expect(counts().table).toEqual([before.table[0]! - 1, before.table[1]! + 1]);
    w.hands.moves = kept.moves;
    w.game.happenings = kept.happenings;
  }, 120_000);
});
