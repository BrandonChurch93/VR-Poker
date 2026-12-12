// A PLAYED NIGHT MADE TO HOLD THE CASE (the lead's B6811 (4) and (5), Dec 11, 2026: a scratch row, no bar, not a
// test of record). The case: a new order of the game comes for a man while he tops up with a payment waiting
// behind it. A kept night is unlikely to hold it: only the player's own move gives a man an order at once, and
// the made-up player waits 72 ticks or more. Here one night of one hand is made by the ways tests/game.rules.test.ts
// already uses (its rows at lines 577, 1168 and 1485): the game's numbers for the night, a stacked deck and a
// player of the row's own. Each man sits down with the ante alone, the player with the ante and one stack more.
// Donnie's pair of kings becomes three at the draw; after the draw he bets two stacks, tops up for it, and the
// player, 8 ticks later, pushes the one stack he has: all in for less, and one of Donnie's stacks comes back to
// him (`stacks_returned`, "take stacks back") while his top-up is drawn and his bet waits behind it.
// The night is stepped as src/scenes/sal/puppet/night.ts steps it (`playMenNight`, copied here because it gives
// no way to hand the night a player): the talk as the hook, the three men stepped every tick. No src line.
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SpokenLine, type World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card, GameEvent, ManName, NightHookObject, SeatName, TableView } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { paceSeconds } from "../src/game/gaps";
import { runNight } from "../src/game/night";
import { gameNumbers, type GameNumbers } from "../src/game/numbers";
import type { NightPlayer } from "../src/game/player";
import { menSystems } from "../src/scenes/sal/puppet/night";
import { talkForANight } from "../src/talk/adapter";
import { LINE } from "../src/talk/data";

const n = gameNumbers();
const clock = clockNumbers(config);
const K = clock.tickHz / clock.puppetStepHz;
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const INSIDE = 8;

// The men never stay in with nothing and never bluff (the rules' file's `tight`); each sits down with the ante
// alone, so the next thing a man pays needs a top-up; the player sits down with the ante and one stack more.
const mine = n.anteStacks + 1;
const numbers: GameNumbers = {
  ...n,
  men: { Sal: { ...n.men.Sal, looseness: 0, bluff: 0 }, Vince: { ...n.men.Vince, looseness: 0, bluff: 0 }, Donnie: { ...n.men.Donnie, looseness: 0, bluff: 0 } },
  menStartStacks: n.anteStacks,
  startRolls: 0,
  startStacks: mine,
  startTotalStacks: mine,
  startDollars: mine * n.stackValue,
};

const RANKS: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };
const cards = (text: string): Card[] =>
  text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => ({ rank: RANKS[t.slice(0, -1)] ?? Number(t.slice(0, -1)), suit: t.slice(-1) as Card["suit"] }));
const same = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit;
/** The rules' file's deck: these hands dealt one card at a time round the table, then these cards for the draw, then the rest. */
const deckOf = (hands: Record<SeatName, string>, draws: string): Card[] => {
  const each = n.order.map((s) => cards(hands[s]));
  const top: Card[] = [];
  for (let round = 0; round < 5; round++) for (const hand of each) top.push(hand[round]!);
  top.push(...cards(draws));
  return [...top, ...freshDeck().filter((c) => !top.some((t) => same(t, c)))];
};
// The rules' file's row at line 577: Donnie's pair of kings becomes three at the draw and he bets after it.
const DECK = deckOf({ Donnie: "Kc Kh 6h 8s 10c", You: "3c 5d 7h 9s Jc", Vince: "2d 4h 6s 8c Qd", Sal: "3d 5h 7s 9c Kd" }, "Ks 2s 3s  4s 2h 3h  4c 5c 6c");

const push = (stacks: number): PlayerInput => ({ do: "push_stacks", stacks });
/** The row's player: he antes, checks, keeps his five; facing a bet he pushes what he has, as much as the call, 8 ticks after his turn comes; he leaves after the hand. */
const player: NightPlayer = {
  plan(step, view) {
    const soon = (input: PlayerInput, why: string) => ({ waitSeconds: 2, input, why });
    if (step.what === "ante") return soon(push(n.anteStacks), "he antes");
    if (step.what === "draw") return soon({ do: "knock" }, "he keeps all five");
    if (step.what === "show") return soon({ do: "show" }, "he shows");
    if (step.what === "stake_keys") return { waitSeconds: 2, input: "keep_keys", why: "he keeps the keys" };
    if (view.toCallStacks === 0) return soon({ do: "knock" }, "he checks");
    return { waitSeconds: INSIDE / clock.tickHz, input: push(Math.min(view.toCallStacks, view.seats.You.stacks)), why: "he pushes what he has, 8 ticks after his turn comes" };
  },
  meanwhile: () => null,
  leavesNow: (view) => view.handNumber >= 1,
};

interface Start {
  action: string;
  since: number;
  until: number;
}
const whoOf = (e: GameEvent): string => {
  const o = e as unknown as Record<string, unknown>;
  const who = typeof o.seat === "string" ? o.seat : typeof o.man === "string" ? o.man : "";
  const what = typeof o.move === "string" ? ` ${o.move}` : "";
  const stacks = typeof o.stacks === "number" ? ` ${o.stacks}` : "";
  return `${e.kind}${who ? ` ${who}` : ""}${what}${stacks}`;
};

/** `playMenNight` (src/scenes/sal/puppet/night.ts, lines 36 to 94) with the night handed its numbers, its deck and its player; each start of each man's and each happening is kept. */
const play = (seed: number) => {
  const talk = talkForANight({ seed });
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  const world: World = emptyWorld(config, seed);
  const systems = menSystems({ places: false });
  for (const s of systems) s.init(world, ctx);
  world.game.started = true;
  const starts: Record<ManName, Start[]> = { Sal: [], Vince: [], Donnie: [] };
  const said: { tick: number; text: string }[] = [];
  const queueAt = new Map<number, string>();

  let told: GameEvent[] = [];
  let next = 0;
  let speaking: SpokenLine[] = [];
  const saying = (): SpokenLine[] =>
    talk.talk.saying().map((l) => {
      const kind = LINE.get(l.lineId)?.kind;
      return { lineId: l.lineId, speaker: l.speaker as ManName, what: kind === "sound" || kind === "cue" ? kind : "line", startTick: l.startTick, endTick: l.endTick, cutTick: null, momentId: null };
    });
  const stepTo = (tick: number, view: TableView): void => {
    for (; next <= tick; next++) {
      const happenings = next === tick ? told : [];
      world.game.view = view;
      world.game.happenings = happenings;
      world.talk.speaking = speaking;
      const inputs = stillInputs(next, config);
      for (const s of systems) s.step(world, inputs, next, ctx);
      world.tick = next + 1;
      for (const e of happenings) said.push({ tick: next, text: whoOf(e) });
      for (const man of MEN) {
        const m = world.men[man];
        const last = starts[man][starts[man].length - 1];
        if (!last || last.since !== m.actionSince || last.action !== m.action) starts[man].push({ action: m.action, since: m.actionSince, until: m.actionUntil });
      }
      queueAt.set(next, world.men.Donnie.queue.map((q) => q.action).join(", "));
    }
    told = [];
    speaking = saying();
  };
  const hook: NightHookObject = {
    tell: (e, v) => {
      told.push(e);
      return talk.tell(e, v);
    },
    step: (tick, v) => {
      const lines = talk.step(tick, v);
      stepTo(Math.max(tick, next), v);
      return lines;
    },
    mayMove: (seat, tick, v) => {
      const man = seat === "You" ? null : world.men[seat];
      if (man && man.busyUntil !== null && tick < man.busyUntil) return false;
      return talk.mayMove(seat, tick, v);
    },
  };
  const night = runNight({ seed, hook, numbers, player, stackedDeck: (hand) => (hand === 1 ? DECK : null) });
  if (told.length > 0) stepTo(next, night.view);
  stepTo(next + Math.round(paceSeconds.goodNight * clock.tickHz), night.view);
  return { night, starts, said, queueAt, ticks: next };
};

describe("a played night made to hold the case (B6811, a scratch row, no bar)", () => {
  it("one hand: Donnie tops up for his bet after the draw and the player, 8 ticks later, is all in for less", () => {
    const seed = config.seed;
    const { night, starts, said, queueAt, ticks } = play(seed);
    const tops = night.events.filter((e): e is Extract<GameEvent, { kind: "man_tops_up" }> => e.kind === "man_tops_up");
    const back = night.events.filter((e): e is Extract<GameEvent, { kind: "stacks_returned" }> => e.kind === "stacks_returned");
    console.log(`MEASURED seed ${seed}, the row's own night of one hand: over at tick ${ticks}, ended by "${night.endReason}", ${night.events.length} happenings; top-ups ${tops.map((e) => `${e.man} at ${e.tick}`).join(", ") || "none"}; stacks come back ${back.map((e) => `${e.seat} ${e.stacks} at ${e.tick}`).join(", ") || "none"}; the referee's problems ${night.refereeProblems.length}`);
    const moves = night.events.filter((e) => e.kind === "move" || e.kind === "man_tops_up" || e.kind === "stacks_returned" || e.kind === "player_all_in" || e.kind === "ante_paid");
    console.log(`MEASURED the hand's payments and moves by tick: ${moves.map((e) => `${e.tick} ${whoOf(e)}`).join("; ")}`);
    const first = tops.find((e) => back.some((b) => b.seat === e.man && b.tick > e.tick && b.tick - e.tick <= 40));
    if (!first) {
      console.log("MEASURED the case is NOT in this night: no top-up of a man's with his stacks coming back within 40 ticks of it.");
      return;
    }
    const man: ManName = first.man;
    const t0 = first.tick;
    const order = back.find((b) => b.seat === man && b.tick > t0)!;
    console.log(`MEASURED ${man}: his top-up and his payment are said at tick ${t0}; the player's move comes ${order.tick - t0} ticks later, at tick ${order.tick}, and his stacks come back on that tick.`);
    console.log(`MEASURED the happenings the men were given from tick ${t0} to ${t0 + 80}: ${said.filter((s) => s.tick >= t0 && s.tick <= t0 + 80).map((s) => `${s.tick} ${s.text}`).join("; ")}`);
    for (const m of MEN) {
      const his = starts[m].filter((s) => s.since >= t0 - K && s.since <= t0 + 240);
      console.log(`MEASURED ${m}, what he begins from tick ${t0 - K} to ${t0 + 240}: ${his.map((s) => `${s.action} ${s.since} (ordered end ${s.until})`).join(", ") || "nothing"}`);
    }
    const his = starts[man].filter((s) => s.since >= t0);
    const top = his.find((s) => s.action === "top up");
    const pay = his.find((s) => ["ante", "call", "raise", "push a bet"].includes(s.action));
    const took = his.find((s) => s.action === "take stacks back");
    console.log(
      `MEASURED ${man}, the three: the top-up begins at ${top ? top.since : "never"}${top ? ` (ordered end ${top.until})` : ""}; the payment${pay ? ` (${pay.action}) begins at ${pay.since} (ordered end ${pay.until})` : " NEVER BEGINS"}; the new order (take stacks back) begins at ${took ? took.since : "never"}; his queue after the step of tick ${order.tick - 1}: [${queueAt.get(order.tick - 1) ?? ""}], of tick ${order.tick}: [${queueAt.get(order.tick) ?? ""}], of tick ${order.tick + K}: [${queueAt.get(order.tick + K) ?? ""}]`,
    );
  });
});
