// AN ANSWER THAT WAITS FOR HIS HANDS, AROUND THE GAME (the lead's B12205, Dec 18, 2026: "Test the queue around a
// new hand / end/init and confirm it cannot carry a stale response into the next event, block a player's decision
// or replace mandatory actions").
//
// NOT BY HANDS. The thing is done by the game's own move {"do":"thing"} (src/game/game.ts, playerDoes), the way
// tests/men.bodyanswers.test.ts does it, so that it lands on a step chosen from what the man is doing. No tick is
// written here: each thing is asked on the first step the night itself shows the state named (the middle of his
// "deal", his "look at his cards", his "gather the cards"). The rows by hands are in tests/men.handson.test.ts.
//
// Every row is held against the same night with NO thing done, played once on first asking and kept, so a row
// run alone (a -t filter) holds the same as in the whole file.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";

type Man = "Sal" | "Vince" | "Donnie";
type Act = { man: Man; action: string; variant: number; kind: string; since: number; until: number; of: string | null; seen: number; queue: number; awaits: number };
type Played = { game: string[]; plainGame: string[]; asks: string[]; acts: Act[]; done: { tick: number; press: string }[]; ended: number | null; newHands: number[]; last: number; over: boolean };
type Seen = { world: World; acts: Act[]; done: { tick: number; press: string }[]; newHands: number[]; ended: number | null };

const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const thing = (name: string, man: Man): string => `move:${JSON.stringify({ do: "thing", name, man })}`;
/** The watch's own press for leaving (src/hands/moves.ts reads it and gives the game {"do":"leave"}). */
const LEAVE = "watch.leave";
/** The ticks played after the last thing asked (or, with none, after the stop named), in seconds of the night. */
const AFTER = 10 * config.clock.tickHz;

/** One night.later, seed 1987, the player's poker played by the same presses as tests/men.handson.test.ts. `ask` is read
 *  before each step and gives the presses of that step; `stop` ends the night's play. */
const play = (ask: (s: Seen) => string[], stop: (s: Seen) => boolean): Played => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const extra: string[] = [];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      return inputs;
    },
  } as unknown as InputSource);
  const out: Played = { game: [], plainGame: [], asks: [], acts: [], done: [], ended: null, newHands: [], last: 0, over: false };
  const seen: Seen = { world, acts: out.acts, done: out.done, newHands: out.newHands, ended: null };
  const going: Record<string, string> = {};
  let wait = 0, lastAsk = "";
  for (let i = 0; i < 40_000 && !stop(seen); i++) {
    const pend = world.game.pending as unknown as { actor: string; what: string } | null;
    if (wait <= 0 && pend && pend.actor === "You" && out.ended === null) {
      extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      wait = 60;
    }
    wait--;
    for (const p of ask(seen)) { extra.push(p); out.done.push({ tick: world.tick, press: p }); }
    night.engine.step(1);
    for (const h of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; move?: string; name?: string; man?: string }[]) {
      const row = `${h.tick} ${h.kind}${h.seat ? " " + h.seat : ""}${h.move ? " " + h.move : ""}${h.name ? " " + h.name : ""}`;
      out.game.push(row);
      // The game without the thing itself and without the lines (the talk's): what the poker did, and when.
      if (h.kind !== "thing_done" && h.kind !== "line_said") out.plainGame.push(row);
      if (h.kind === "hand_started") out.newHands.push(h.tick);
      // The player has left: the night is over from this tick (the game's view says nightOver); the dealer's
      // "night_ended" comes when the farewells are said.
      if ((h.kind === "player_left" || h.kind === "night_ended") && out.ended === null) { out.ended = h.tick; seen.ended = h.tick; }
    }
    // Each time the game asks the player: the tick and what for.
    const now = world.game.pending as unknown as { actor: string; what: string } | null;
    const key = now && now.actor === "You" ? `${now.what}` : "";
    if (key !== "" && key !== lastAsk) out.asks.push(`${world.tick} ${key}`);
    lastAsk = key;
    for (const man of MEN) {
      const m = world.men[man] as unknown as { action: string; variant: number; actionSince: number; actionUntil: number; args?: (string | number)[]; queue: unknown[]; awaits: unknown[] };
      const id = `${m.action}@${m.actionSince}`;
      if (going[man] !== id) out.acts.push({ man, action: m.action, variant: m.variant, kind: safeActionOf(m.action).kind, since: m.actionSince, until: m.actionUntil, of: typeof m.args?.[0] === "string" && m.args[0].includes(".") ? m.args[0] : null, seen: world.tick, queue: m.queue.length, awaits: m.awaits.length });
      going[man] = id;
    }
    out.last = world.tick;
    out.over = (world.game.view as unknown as { nightOver?: boolean } | null)?.nightOver === true;
  }
  return out;
};

/** What the man is doing on this step, as the men's own slice holds it. */
const doing = (s: Seen, man: Man): { action: string; since: number; until: number } => {
  const m = s.world.men[man] as unknown as { action: string; actionSince: number; actionUntil: number };
  return { action: m.action, since: m.actionSince, until: m.actionUntil };
};
/** True on the steps from the middle of the man's n-th action of that name to its end. */
const inMiddleOf = (s: Seen, man: Man, action: string, nth = 1): boolean => {
  const d = doing(s, man);
  const before = s.acts.filter(a => a.man === man && a.action === action).length;
  return d.action === action && before === nth && s.world.tick >= Math.floor((d.since + d.until) / 2) && s.world.tick < d.until;
};
const stopAfter = (s: Seen, n: number): boolean => s.done.length >= n && s.world.tick > s.done.at(-1)!.tick + AFTER;

let QUIET: Played | null = null;
/** The same night with no thing done, to the second hand's first asking of the player and AFTER more. */
const quiet = (): Played => (QUIET ??= play(() => [], s => s.newHands.length >= 2 && s.world.tick > s.newHands[1]! + 3 * AFTER));

/** The rows of `all` up to the tick `to`, and the quiet night's to the same tick. */
const upTo = (rows: string[], to: number): string[] => rows.filter(r => Number(r.split(" ")[0]) <= to);
const gameActs = (p: Played, man: Man, to: number): string[] => p.acts.filter(a => a.man === man && a.kind === "game" && a.since <= to).map(a => `${a.since} ${a.action}`);
const answers = (p: Played, man: Man, event: string): Act[] => p.acts.filter(a => a.man === man && a.of === event);
const print = (title: string, p: Played, man: Man): void => {
  const from = (p.done[0]?.tick ?? 0) - 2 * k;
  console.log(`MEASURED ${title}: asked ${p.done.map(d => `${d.tick} ${d.press.slice(5)}`).join("; ")}; ${man} from there: ${p.acts.filter(a => a.man === man && a.since >= from - 400).slice(0, 14).map(a => `${a.action}${a.of ? "(" + a.of + ")" : ""} ${a.since}-${a.until} ${a.kind} q${a.queue} aw${a.awaits}`).join(", ")}; new hands ${p.newHands.join(",")}; ended ${p.ended}; played to ${p.last}`);
};

/** The holds every row shares: the poker is the quiet night's, tick for tick, as far as the row was played. */
const pokerAsQuiet = (p: Played, man: Man): void => {
  const q = quiet();
  const to = Math.min(p.last, q.last);
  expect(upTo(p.plainGame, to), "what the game did and when, without the thing and the lines, is the quiet night's").toEqual(upTo(q.plainGame, to));
  expect(upTo(p.asks, to), "the game asks the player on the quiet night's ticks: no decision of his waits").toEqual(upTo(q.asks, to));
  expect(gameActs(p, man, to), `${man}'s actions of the game are the quiet night's, each on its tick: none is replaced, none waits`).toEqual(gameActs(q, man, to));
};
/** For a thing with a line (the talk's line moves the game's ticks by itself): the poker is the quiet night's in
 *  its order, every happening and every asking of the player and every action of the game of the man's, none
 *  left out, none added, none out of place; the ticks are not held. */
const orderAsQuiet = (p: Played, man: Man): void => {
  const q = quiet();
  const bare = (rows: string[]): string[] => rows.map(r => r.slice(r.indexOf(" ") + 1));
  const head = (mine: string[], theirs: string[]): string[] => theirs.slice(0, mine.length);
  expect(bare(p.plainGame), "what the game did, in order, is the quiet night's").toEqual(head(p.plainGame, bare(q.plainGame)));
  expect(bare(p.asks), "what the game asked of the player, in order, is the quiet night's").toEqual(head(p.asks, bare(q.asks)));
  const mine = bare(gameActs(p, man, p.last));
  expect(mine, `${man}'s actions of the game, in order, are the quiet night's`).toEqual(head(mine, bare(gameActs(q, man, q.last))));
};
/** One answer, begun when no action of the game is his, with nothing ordered behind it, and ended only by its
 *  own end or by an action of the game. */
const oneAnswerWhenFree = (p: Played, man: Man, event: string): Act => {
  const his = answers(p, man, event);
  expect(his.length, `one action of ${man}'s names ${event}`).toBe(1);
  const a = his[0]!;
  const mine = p.acts.filter(x => x.man === man);
  const i = mine.indexOf(a), before = mine[i - 1], after = mine[i + 1];
  expect(a.kind, "it is a reaction").toBe("react");
  expect(a.since, "it begins after the thing").toBeGreaterThan(p.done.find(d => d.press.includes(event))!.tick);
  expect(before && before.kind === "game" && before.until > a.since ? `${before.action} to ${before.until}` : "", "it cuts no action of the game").toBe("");
  expect(a.queue, "nothing is ordered behind it when it begins").toBe(0);
  if (after && after.since < a.until) expect(after.kind, `what ends it before its end (${after.action} on ${after.since}) is an action of the game`).toBe("game");
  return a;
};

describe("an answer that waits for the man's hands, around the game (the game's own thing move, not by hands)", () => {
  it("HANDOFF Sal: hands.cash.sal done in the middle of his first deal is answered once when the deal and his look at his cards are done; the poker is the quiet night's", () => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Sal", "deal") ? [thing("hands.cash.sal", "Sal")] : [], s => stopAfter(s, 1));
    print("HANDOFF Sal", p, "Sal");
    expect(p.done.length).toBe(1);
    const a = oneAnswerWhenFree(p, "Sal", "hands.cash.sal");
    const deal = p.acts.find(x => x.man === "Sal" && x.action === "deal")!;
    expect(a.since, "after his deal's end").toBeGreaterThanOrEqual(deal.until);
    pokerAsQuiet(p, "Sal");
  }, 120_000);

  it("HANDOFF Donnie: hands.cash.donnie done in the middle of his first look at his cards is answered once after it; the poker is the quiet night's", () => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Donnie", "look at his cards") ? [thing("hands.cash.donnie", "Donnie")] : [], s => stopAfter(s, 1));
    print("HANDOFF Donnie", p, "Donnie");
    expect(p.done.length).toBe(1);
    oneAnswerWhenFree(p, "Donnie", "hands.cash.donnie");
    pokerAsQuiet(p, "Donnie");
  }, 120_000);

  it("NEXT EVENT: two things done in the same deal (the stack, then the peanut one puppet step after): the newer is answered once, the older never", () => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Sal", "deal") ? [thing("hands.cash.sal", "Sal")]
      : s.done.length === 1 && s.world.tick >= s.done[0]!.tick + k ? [thing("hands.peanut.sal", "Sal")] : [], s => stopAfter(s, 2));
    print("NEXT EVENT", p, "Sal");
    expect(p.done.length).toBe(2);
    expect(doneInDeal(p), "both were done inside the one deal").toBe(true);
    expect(answers(p, "Sal", "hands.cash.sal").length, "the older thing is never answered after the newer").toBe(0);
    oneAnswerWhenFree(p, "Sal", "hands.peanut.sal");
    pokerAsQuiet(p, "Sal");
  }, 120_000);

  it("EXIT: the stack done in the middle of his deal and the player leaves on the next puppet step: the night ends and no answer to it is ever begun", () => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Sal", "deal") ? [thing("hands.cash.sal", "Sal")]
      : s.done.length === 1 && s.world.tick >= s.done[0]!.tick + k ? [LEAVE] : [], s => stopAfter(s, 2));
    print("EXIT", p, "Sal");
    expect(p.done.length).toBe(2);
    expect(p.ended, "the player left and the night is over").not.toBeNull();
    expect(p.over, "the game's view says the night is over").toBe(true);
    expect(p.last, "and was played on after its end").toBeGreaterThanOrEqual(p.ended! + AFTER - k);
    expect(answers(p, "Sal", "hands.cash.sal").map(a => a.since), "no answer to the thing is begun").toEqual([]);
  }, 120_000);

  // Vince, two things: one he has no words for (a cracker: held tick for tick against the quiet night), and the
  // stack, which has a line (the talk's: the game waits for it by itself, so that row holds the order of the
  // poker, not its ticks; MEASURED on the source without the answer that waits, the same route: the same ticks).
  it.each([["use.firecrackers.single.vince", true], ["hands.cash.vince", false]] as const)("HANDOFF Vince: %s done in the middle of his first look at his cards is answered once after it; the poker is the quiet night's", (event, wordless) => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Vince", "look at his cards") ? [thing(event, "Vince")] : [], s => stopAfter(s, 1));
    print(`HANDOFF Vince ${event}`, p, "Vince");
    console.log(`MEASURED HANDOFF Vince ${event} the game: ${p.plainGame.filter(r => Number(r.split(" ")[0]) >= p.done[0]!.tick).join("; ")}`);
    expect(p.done.length).toBe(1);
    const a = oneAnswerWhenFree(p, "Vince", event);
    const look = p.acts.find(x => x.man === "Vince" && x.action === "look at his cards")!;
    expect(p.done[0]!.tick, "the thing was done while he looked at his cards").toBeLessThan(look.until);
    expect(a.since, "and answered after his look's end").toBeGreaterThanOrEqual(look.until);
    if (wordless) pokerAsQuiet(p, "Vince");
    else orderAsQuiet(p, "Vince");
  }, 120_000);

  // A NIGHT BEGUN ANEW. The page begins a night again by src/capture/api.ts `again` -> `reset` -> `startGame` ->
  // startNight: new systems, a new world, each system's `init`. Here the same call (startNight) is made while
  // the first night stands still with Sal's answer waiting, and the second night is played whole before the
  // first goes on. Held both ways: the second night is the quiet night from its tick 0 (nothing of the first
  // is in it), and the first, played on after, still answers once, on the tick it does with no second night.
  it("RE-INIT: with Sal's answer to the stack waiting, a second night is started and played; it is the quiet night's, with no answer to the thing, and the first night then answers once as if alone", () => {
    const alone = play(s => s.done.length === 0 && inMiddleOf(s, "Sal", "deal") ? [thing("hands.cash.sal", "Sal")] : [], s => stopAfter(s, 1));
    let second: Played | null = null, startedOn = -1;
    const first = play(s => {
      if (s.done.length === 0 && inMiddleOf(s, "Sal", "deal")) return [thing("hands.cash.sal", "Sal")];
      if (s.done.length === 1 && second === null && s.world.tick >= s.done[0]!.tick + k) {
        startedOn = s.world.tick;
        const to = s.done[0]!.tick + AFTER;
        second = play(() => [], n => n.world.tick > to);
      }
      return [];
    }, s => stopAfter(s, 1));
    const b = second as Played | null;
    expect(b, "the second night was started and played").not.toBeNull();
    const answer = answers(alone, "Sal", "hands.cash.sal")[0];
    expect(answer, "alone, the thing is answered").toBeDefined();
    expect(startedOn, "the second night was started after the thing and before its answer began: the answer was waiting").toBeGreaterThan(first.done[0]!.tick);
    expect(startedOn).toBeLessThan(answer!.since);
    expect(b!.last, "and was played past the tick the first night's answer begins and ends").toBeGreaterThan(answer!.until);
    console.log(`MEASURED RE-INIT: thing ${first.done[0]!.tick}; second night started with the first standing on ${startedOn} and played to ${b!.last}; the first night's answer ${answers(first, "Sal", "hands.cash.sal").map(a => `${a.since}-${a.until}`).join(", ")}; alone ${answer!.since}-${answer!.until}; answers in the second night: ${b!.acts.filter(a => a.of !== null && a.of.startsWith("hands.")).length}`);
    // The second night: the quiet night's, every action of every man and every word of the game.
    const q = quiet();
    const rows = (p: Played, to: number): string[] => p.acts.filter(a => a.since <= to).map(a => `${a.man} ${a.since} ${a.action}.${a.variant} ${a.until} ${a.kind} ${a.of}`);
    expect(rows(b!, b!.last), "every action of the three men in the second night is the quiet night's").toEqual(rows(q, b!.last));
    // (A happening is written on the step after its tick: the last tick played whole is the one before `last`.)
    expect(upTo(b!.game, b!.last - 1), "every happening of the game in the second night is the quiet night's").toEqual(upTo(q.game, b!.last - 1));
    expect(b!.acts.filter(a => a.of === "hands.cash.sal").length, "no answer to the first night's thing in the second").toBe(0);
    // The first night: as if no second had been started.
    expect(rows(first, first.last), "every action of the three men in the first night is as with no second night").toEqual(rows(alone, alone.last));
    expect(first.game, "and every happening of the game").toEqual(alone.game);
    oneAnswerWhenFree(first, "Sal", "hands.cash.sal");
  }, 240_000);

  // Two things: one Sal has no words for (a cracker: the talk says nothing, so the poker can be held tick for
  // tick against the quiet night), and the stack, which he has a line for (the line is the talk's and moves the
  // new hand's start by itself, so that row holds the order only).
  it.each([["use.firecrackers.single.sal", true], ["hands.cash.sal", false]] as const)("NEW HAND: %s done in the middle of his gathering of the cards after the first hand: at most one answer, none begun on or after the new hand's start, and his call of the ante is not held", (event, wordless) => {
    const p = play(s => s.done.length === 0 && inMiddleOf(s, "Sal", "gather the cards") ? [thing(event, "Sal")] : [], s => stopAfter(s, 1));
    print(`NEW HAND ${event}`, p, "Sal");
    expect(p.done.length).toBe(1);
    const next = p.newHands.find(t => t > p.done[0]!.tick);
    expect(next, "a new hand started after the thing").toBeDefined();
    const his = answers(p, "Sal", event);
    expect(his.length, "at most one answer").toBeLessThanOrEqual(1);
    expect(his.filter(a => a.since >= next!).map(a => a.since), "none is begun in the new hand").toEqual([]);
    // His call of the ante begins within one puppet step of the new hand's start, answer or no answer.
    const call = p.acts.find(a => a.man === "Sal" && a.action === "call the ante" && a.since >= next!);
    expect(call, "he calls the ante of the new hand").toBeDefined();
    expect(call!.since - next!, "on the puppet step after the new hand's start").toBeLessThanOrEqual(k);
    if (wordless) pokerAsQuiet(p, "Sal");
  }, 120_000);
});

/** Both things of the row were asked while the one deal was his. */
function doneInDeal(p: Played): boolean {
  const deal = p.acts.find(x => x.man === "Sal" && x.action === "deal");
  return Boolean(deal) && p.done.every(d => d.tick >= deal!.since && d.tick < deal!.until);
}
