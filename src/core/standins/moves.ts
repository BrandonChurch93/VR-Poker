// STAND-IN for the move reader of src/hands (slot "moves") in a night played BY NAME, with no hands playing:
// the whole-night tests, autopilot, the keys of the page, a script of named moves. The real reader
// (movesSystem of src/hands) reads the moves off what the hands did to the stacks, the cards and the keys;
// it takes this one's place in a night played by hands (makeSystems({ playerByHands: true }), with
// autoplayHands of src/hands/player-script.ts as the engine's source). The two are never in one list:
// MEASURED Dec 2, 2026, side by side in a night of named moves the real reader told "show" a second time 73
// ticks after the named "show", reading the cards the table had turned for the game.
// This one reads no hand at all. It hands the game:
//   - the moves named outright (a press "move:<json of a PlayerInput>") and the watch's "leave";
//   - with world.hands.autoplay on, the moves of the made-up player of src/game/player.ts, each on the tick
//     its wait is over (his waits already hold the commit time).
// The made-up player is asked the same questions in the same order as in the night on paper, so a night
// played here is the night `npm run night` prints for the same seed.
import type { PlayerInput } from "../../game/game";
import { gameNumbers, ticksOf, type GameNumbers } from "../../game/numbers";
import { madeUpNightPlayer, type NightPlayer } from "../../game/player";
import { standIn } from "../parts";
import type { System } from "../world";

const isMove = (v: unknown): v is PlayerInput => typeof v === "object" && v !== null && typeof (v as { do?: unknown }).do === "string";

export const movesStandIn = (): System => {
  let player: NightPlayer | null = null;
  let n: GameNumbers;
  // The wait the made-up player has a plan for, and the plan.
  let plannedStep = -1;
  let planned: PlayerInput | "keep_keys" | null = null;
  let dueTick = 0;
  let refusedTries = 0;
  let gaveOnStep = -1;
  let meanwhileAskedStep = -1;
  return {
    name: "moves",
    slot: "moves",
    init(world, ctx) {
      standIn("hands.move-reading");
      n = gameNumbers(ctx.config);
      // The stream "player" is the made-up player's own; it is taken here whether or not he plays, as on paper.
      player = madeUpNightPlayer(ctx.random, n);
      plannedStep = -1;
      planned = null;
      refusedTries = 0;
      gaveOnStep = -1;
      meanwhileAskedStep = -1;
      world.hands.moves = [];
      world.hands.presses = [];
      world.hands.reading = [];
    },
    step(world, inputs, tick) {
      const hands = world.hands;
      hands.moves = [];
      for (const press of inputs.presses) {
        if (!press.startsWith("move:")) continue;
        try {
          const move: unknown = JSON.parse(press.slice(5));
          if (isMove(move)) hands.moves.push(move);
        } catch {
          // A press that is not a move is no move.
        }
      }
      // The presses that are not moves are the watch's; "Leave the table" on it is a move.
      hands.presses = inputs.presses.filter((press) => !press.startsWith("move:"));
      if (hands.presses.includes("watch.leave")) hands.moves.push({ do: "leave" });

      const game = world.game;
      const step = game.pending;
      const view = game.view;
      if (!hands.autoplay || !player || !step || !view || view.nightOver) {
        hands.reading = [];
        return;
      }
      if (step.actor === "You") {
        const plan = () => {
          const p = player!.plan(step, view, refusedTries);
          planned = p.input;
          plannedStep = game.stepNumber;
          hands.reading = p.input === "keep_keys" ? [] : [{ sinceTick: tick, commitTick: 0, input: p.input }];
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
          gaveOnStep = game.stepNumber;
        }
        return;
      }
      hands.reading = [];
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
