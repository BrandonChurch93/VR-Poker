// The game as a system of the engine (src/core/CONTRACT.md, sections A, C and D). It is the night of
// src/game/night.ts stepped one tick at a time with the world, with nobody playing for the player: his
// moves are the PlayerInputs the move reader put on world.hands.moves this tick. The talk joins as the
// night's hook, exactly as on paper, so a night in the engine is the night on paper, happening for happening.
import type { Ctx, System, World } from "../core/world";
import type { Card, NightHook, NightHookObject, SeatName } from "./events";
import { createNight, type Night } from "./night";
import { gameNumbers, type GameNumbers } from "./numbers";
import { trial116 } from "../scenes/sal/puppet/system";

/** A TRIAL, NEVER FOR agent/core (the lead's item 116). */
/** `salHolds` (A4, the lead's word of 3:44 PM MT): a man's step waits until Sal's ordered row is whole, so no order of that step waits in Sal's queue. The player's step is never held. */
export const trialGame: { wholeTable: boolean; salHolds: boolean; waited: Record<string, number> } = { wholeTable: false, salHolds: false, waited: {} };

export interface GameSetup {
  /** The talk (or anything else) that hears each happening, asked for when the night is made. */
  hook?: (world: World, ctx: Ctx) => NightHook | null;
  /** For presets and the `cards` of the address only: the deck of a hand in place of a shuffled one. */
  stackedDeck?: (handNumber: number, deal: number) => Card[] | null;
  /** For presets only: the game's numbers changed (the keys hand sits the player down nearly broke). */
  numbers?: (n: GameNumbers) => GameNumbers;
}

export const gameSystem = (setup: GameSetup = {}): System & { night(): Night | null } => {
  let night: Night | null = null;
  let seenStep = -1;
  // How many of the night's happenings the world has been shown.
  let shown = 0;
  const show = (world: World) => {
    const n = night!;
    world.game.happenings = n.events.slice(shown);
    world.game.happeningsBefore = shown;
    shown = n.events.length;
    // The view is made again only when something happened or the wait changed: on a quiet tick it is the same table.
    if (world.game.happenings.length > 0 || n.stepNumber !== seenStep || world.game.view === null) {
      seenStep = n.stepNumber;
      world.game.view = n.game.view();
      world.game.pending = n.pending();
      world.game.waitingSince = n.waitingSince;
      world.game.stepNumber = n.stepNumber;
    }
  };
  return {
    name: "game",
    slot: "game",
    night: () => night,
    init(world, ctx) {
      const base = gameNumbers(ctx.config);
      const hook = setup.hook?.(world, ctx) ?? null;
      const told: NightHookObject | null = !hook ? null : typeof hook === "function" ? { tell: hook } : hook;
      night = createNight({
        seed: world.seed,
        random: ctx.random,
        numbers: setup.numbers ? setup.numbers(base) : base,
        nightNumber: world.talk.memory.nightsPlayed + 1,
        lastNightBust: world.talk.memory.lastNightBust,
        stackedDeck: setup.stackedDeck,
        player: null,
        forReader: false,
        hook: {
              tell: (e, v) => told?.tell(e, v),
              step: told?.step ? (t, v) => told.step!(t, v) : undefined,
              // A man does not move while he is saying a line (the talk), nor in the middle of an action of his body (the men).
              mayMove: (seat: SeatName, tick, v) => {
                const man = seat === "You" ? null : world.men[seat];
                // THE TRIAL (item 116). `wholeTable`: no step of the table comes while any man is inside an
                // action the game ordered. What is counted: the ticks a step that was due waited only because
                // of the built row's longer length, by the action that held it.
                const today = man !== null && man.busyUntil !== null && tick < (trial116.engineUntil[seat] ?? 0);
                const holders = (["Sal", "Vince", "Donnie"] as const).filter((m) => (trialGame.wholeTable || m === seat || (trialGame.salHolds && m === "Sal" && seat !== "You")) && world.men[m].busyUntil !== null && tick < (world.men[m].busyUntil as number));
                if (holders.length > 0) {
                  if (!today) {
                    const m = holders.reduce((a, b) => ((world.men[a].busyUntil as number) >= (world.men[b].busyUntil as number) ? a : b));
                    const key = `${m}|${world.men[m].action}|${world.men[m].variant}|${world.men[m].actionSince}`;
                    trialGame.waited[key] = (trialGame.waited[key] ?? 0) + 1;
                  }
                  return false;
                }
                return told?.mayMove ? told.mayMove(seat, tick, v) : true;
              },
            },
      });
      seenStep = -1;
      // What happened as the night sat down (the night and the first wait) is shown with tick 0's happenings,
      // so that every system after the game sees it in a step.
      shown = 0;
      world.game.started = true;
      world.game.happenings = [];
      world.game.happeningsBefore = 0;
      world.game.view = night.game.view();
      world.game.pending = night.pending();
      world.game.waitingSince = night.waitingSince;
      world.game.stepNumber = night.stepNumber;
      seenStep = night.stepNumber;
    },
    step(world) {
      if (!night) return;
      if (!night.over) night.step(world.hands.moves);
      show(world);
      world.game.over = night.over;
    },
  };
};
