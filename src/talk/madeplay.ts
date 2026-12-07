// A NIGHT ON PAPER WITH A MADE PLAYER, for tests only (the lead's B2027, point 2).
// The game's own night (src/game/night.ts) with the talk as its hook and the game's own made-up player, with one
// thing made: at one turn of the player's his move is laid on a tick the test names, and for the rest of that hand
// the table takes its shortest waits (the low end of each range of the stream "pace"), so the men after him move
// as quickly as the game lets them. Nothing else is touched: the cards, the men's choices and the player's own
// choice of move are the seed's. The move the game takes lands on the tick named. With nothing made it is the night `npm run night` plays, tick for tick.
// It reads the night from outside: what the talk was told, what it began, its notes, and whether Donnie was
// bluffing on each tick, as the game showed the table.
import { config } from "../core/config";
import { createRandom, type Random, type Stream } from "../core/random";
import type { GameEvent, NightHookObject, TableView as GameView } from "../game/events";
import { createNight } from "../game/night";
import { gameNumbers } from "../game/numbers";
import { madeUpNightPlayer, type NightPlayer } from "../game/player";
import { talkForANight, toHappenings } from "./adapter";
import type { TalkNote } from "./engine";
import type { Happening, Said } from "./facts";

/** What is made: the player's plan of this number (counted from 1 over the night, tries after a refusal not counted) commits on this tick. */
export interface Made {
  readonly planNumber: number;
  readonly moveTick: number;
}

export interface PlanAsked {
  readonly number: number;
  readonly tick: number;
  readonly hand: number;
  readonly what: string;
}

export interface MadeNight {
  readonly seed: number;
  readonly lastTick: number;
  readonly told: Happening[];
  readonly said: Said[];
  readonly notes: TalkNote[];
  readonly plans: PlanAsked[];
  /** The wrong tries the game refused at the made turn before it took the move. */
  readonly wrongTries: number;
  /** Was Donnie bluffing on this tick, as the game showed the table on the last call of that tick. */
  donnieBluffing(tick: number): boolean;
}

/** `stopTick`: the night is read no further than this tick (a test that needs only one hand need not play the rest). */
export const madeNight = (seed: number, made: Made | null = null, stopTick: number = Number.POSITIVE_INFINITY): MadeNight => {
  // The game's made-up player now and then tries a wrong move first, and the game refuses it (src/game/night.ts).
  // When the made turn holds such tries, they are laid on the ticks just before, one a tick, so that the move
  // the game takes still lands on the tick named. How many there are is found by playing the night once.
  const first = play(seed, made, stopTick, 0);
  if (first.wrongTries === 0) return first;
  const again = play(seed, made, stopTick, first.wrongTries);
  if (again.wrongTries !== first.wrongTries) throw new Error(`madeNight: seed ${seed}, the wrong tries of the made turn changed (${first.wrongTries}, then ${again.wrongTries}).`);
  return again;
};

const play = (seed: number, made: Made | null, stopTick: number, triesBefore: number): MadeNight => {
  const n = gameNumbers();
  const random = createRandom(seed);
  const pace = random.stream("pace");
  let quickHand: number | null = null;
  // The table's waits: the seed's own, but the shortest of each range while the made hand lasts.
  const quickPace: Stream = {
    next: () => pace.next(),
    int: (x) => pace.int(x),
    range: (low, high) => (quickHand !== null ? low : pace.range(low, high)),
    pick: (items) => pace.pick(items),
    chance: (p) => pace.chance(p),
    save: () => pace.save(),
    load: (state) => pace.load(state),
  };
  const wrapped: Random = { seed: random.seed, stream: (name) => (name === "pace" ? quickPace : random.stream(name)) };
  const own = madeUpNightPlayer(wrapped, n);
  const plans: PlanAsked[] = [];
  let tickNow = 0;
  let madeTurnOpen = false;
  let wrongTries = 0;
  const player: NightPlayer = {
    plan: (step, view, refusedTries) => {
      const plan = own.plan(step, view, refusedTries);
      if (refusedTries > 0) {
        if (!madeTurnOpen) return plan;
        wrongTries++;
        return { ...plan, waitSeconds: 1 / n.tickHz };
      }
      madeTurnOpen = false;
      const number = plans.length + 1;
      plans.push({ number, tick: tickNow, hand: view.handNumber, what: step.what });
      if (!made || number !== made.planNumber) return plan;
      madeTurnOpen = true;
      quickHand = view.handNumber;
      return { ...plan, waitSeconds: Math.max(1, made.moveTick - triesBefore - tickNow) / n.tickHz };
    },
    meanwhile: (step, view) => {
      if (quickHand !== null && view.handNumber !== quickHand) quickHand = null;
      return own.meanwhile(step, view);
    },
    leavesNow: (view) => own.leavesNow(view),
  };

  const talk = talkForANight({ seed });
  const told: Happening[] = [];
  const said: Said[] = [];
  const bluffs = new Map<number, boolean>();
  const see = (tick: number, v: GameView) => {
    bluffs.set(tick, !!v.seats.Donnie?.bluffing);
    said.push(...talk.takeSaid());
  };
  const hook: NightHookObject = {
    tell: (e: GameEvent, v: GameView) => {
      const tick = Math.max(e.tick, talk.talk.tick);
      told.push(...toHappenings(e, v, { stackValue: config.game.stackValue || 10 }).map((h) => ({ ...h, tick })));
      const answer = talk.tell(e, v);
      see(tick, v);
      return answer;
    },
    step: (tick: number, v: GameView) => {
      const answer = talk.step(tick, v);
      see(tick, v);
      return answer;
    },
    mayMove: (seat, tick, v) => talk.mayMove(seat, tick, v),
  };
  const night = createNight({ seed, random: wrapped, player, hook });
  while (!night.over && night.tick <= stopTick) {
    tickNow = night.tick;
    night.step();
  }
  said.push(...talk.takeSaid());
  return { seed, lastTick: night.tick, told, said, notes: talk.takeNotes(), plans, wrongTries, donnieBluffing: (tick) => bluffs.get(tick) ?? false };
};
