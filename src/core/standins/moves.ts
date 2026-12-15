// THE MADE-UP PLAYER BY NAME: a player's moves in a night played BY NAME, with no hands playing (slot "moves", after the
// real reader): the whole-night tests, autopilot, the nights on paper checked in the engine.
// The stand-in READER that was here is gone (the lead's decision B41, Dec 2, 2026): movesSystem of src/hands
// is in every night's list, reads the moves off what the hands did, and is the one reader of the presses
// "move:<json of a PlayerInput>" and of the watch's "leave". This system reads nothing: no hand, no press.
// It only adds, after the reader's moves of the tick:
//   - with world.hands.autoplay on, the moves of the made-up player of src/game/player.ts, by name, each on
//     the tick its wait is over (his waits already hold the commit time).
// It is not in a night played by hands (makeSystems({ playerByHands: true }), where autoplayHands of
// src/hands/player-script.ts makes the same player's moves with hands).
// The made-up player is asked the same questions in the same order as in the night on paper, so a night
// played here is the night `npm run night` prints for the same seed.
import type { PlayerInput } from "../../game/game";
import { gameNumbers, ticksOf, type GameNumbers } from "../../game/numbers";
import { madeUpNightPlayer, type NightPlayer } from "../../game/player";
import type { System } from "../world";

export const madeUpPlayerByName = (): System => {
  let player: NightPlayer | null = null;
  let n: GameNumbers;
  // The wait the made-up player has a plan for, and the plan.
  let plannedStep = -1;
  let planned: PlayerInput | "keep_keys" | null = null;
  let dueTick = 0;
  let refusedTries = 0;
  let gaveOnStep = -1;
  let meanwhileAskedStep = -1;
  // True while world.hands.reading holds what he put there himself. With autoplay off the list is the real
  // reader's (movesSystem of src/hands), and he leaves it alone.
  let wrote = false;
  return {
    // Two systems may not share a name; the reader is "moves".
    name: "moves.madeUpPlayer",
    slot: "moves",
    init(world, ctx) {
      // A part of its own in the register (the lead's ruling B483, 3; named built Dec 15, 2026, B8030): the
      // made-up player of a night played by name. He is not in the live game: a night at the live address is
      // played by hands (src/capture/api.ts, liveByHands), read by the real reader (movesSystem of src/hands).
      n = gameNumbers(ctx.config);
      // The stream "player" is the made-up player's own; it is taken here whether or not he plays, as on paper.
      player = madeUpNightPlayer(ctx.random, n);
      plannedStep = -1;
      planned = null;
      refusedTries = 0;
      gaveOnStep = -1;
      meanwhileAskedStep = -1;
      wrote = false;
      // world.hands.moves and presses are the reader's, set before this system on every tick.
      world.hands.reading = [];
    },
    step(world, _inputs, tick) {
      const hands = world.hands;
      const game = world.game;
      const step = game.pending;
      const view = game.view;
      if (!hands.autoplay) {
        // Not his night to play: he takes back only what he wrote, and touches nothing else.
        if (wrote) hands.reading = [];
        wrote = false;
        return;
      }
      if (!player || !step || !view || view.nightOver) {
        hands.reading = [];
        wrote = false;
        return;
      }
      if (step.actor === "You") {
        const plan = () => {
          const p = player!.plan(step, view, refusedTries);
          planned = p.input;
          plannedStep = game.stepNumber;
          hands.reading = p.input === "keep_keys" ? [] : [{ sinceTick: tick, commitTick: 0, input: p.input }];
          wrote = hands.reading.length > 0;
          return ticksOf(n, p.waitSeconds);
        };
        if (plannedStep !== game.stepNumber) {
          // A new wait on the player: he plans from the tick it began on.
          refusedTries = 0;
          gaveOnStep = -1;
          dueTick = game.waitingSince + plan();
        } else if (gaveOnStep === game.stepNumber) {
          // His move was given and the wait is still the same one: it was not counted, and he tries again.
          gaveOnStep = -1;
          refusedTries++;
          if (refusedTries > 20) throw new Error(`The made-up player was refused 20 times in a row at ${step.what} (seed ${world.seed}, tick ${tick}).`);
          dueTick = tick - 1 + plan();
        }
        if (hands.reading.length) hands.reading[0].commitTick = dueTick;
        if (tick >= dueTick && planned && planned !== "keep_keys") {
          hands.moves.push(planned);
          hands.reading = [];
          wrote = false;
          gaveOnStep = game.stepNumber;
        }
        return;
      }
      hands.reading = [];
      wrote = false;
      // A man's or the dealer's step is waited on. Between hands the player may get up; else he may do something meanwhile.
      if (step.what === "start_hand" && view.handNumber > 0 && player.leavesNow(view)) {
        hands.moves.push({ do: "leave" });
      } else if (meanwhileAskedStep !== game.stepNumber) {
        meanwhileAskedStep = game.stepNumber;
        const input = player.meanwhile(step, view);
        if (input) hands.moves.push(input);
      }
    },
  };
};
