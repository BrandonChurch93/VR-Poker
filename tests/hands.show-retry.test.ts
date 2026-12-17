import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { handsBench } from "../src/hands/bench";
import { playerHands } from "../src/hands/player-script";
import { moreOf } from "../src/hands/system";

it("showing early is refused once; looking back and showing again completes the showdown", () => {
  // Real cards, money, game and move reader. The only intervention is to turn
  // the fan during the preceding player's turn and hold it into our own.
  const b = handsBench({ seed: 2, real: true, game: true });
  const hands = playerHands(config, b.table.port, b.engine.ctx.random);
  b.engine.setSource(hands);
  const shows: number[] = [], refused: string[] = [], accepted: number[] = [];
  let early = false, turn = -1, withdrawn = -1, ended = -1;
  const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);
  for (let i = 0; i < 12000 && ended < 0 && (turn < 0 || i - turn < 1800); i++) {
    const w = b.tick(), pending = w.game.pending;
    if (w.game.view?.stage === "showdown") {
      if (!early && pending?.actor !== "You" && hands.idle() && w.hands.right.holds === "fan.You") {
        hands.add([{ do: "show", hand: "right", seconds: 2.4 }, { do: "look", hand: "right" }]);
        early = true;
      }
      if (pending?.actor === "You" && pending.what === "show" && turn < 0) turn = i;
      if (refused.length && withdrawn < 0 && moreOf(w).reader.showSince < 0) withdrawn = i;
    }
    for (const move of w.hands.moves) if (move.do === "show") shows.push(i);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused" && e.tried === "show") refused.push(e.reason);
      if (e.kind === "hand_shown" && e.seat === "You") accepted.push(i);
      if (e.kind === "hand_ended") ended = i;
    }
  }
  expect(early).toBe(true);
  expect(hands.skipped).toEqual([]);
  expect(refused).toEqual(["out_of_turn"]);
  expect(turn).toBeGreaterThan(shows[0]!);
  expect(withdrawn).toBeGreaterThan(turn + commit);
  expect(shows).toHaveLength(2);
  expect(shows[1]).toBeGreaterThanOrEqual(withdrawn + commit);
  expect(accepted).toEqual([shows[1]]);
  expect(ended).toBeGreaterThan(shows[1]!);
}, 90_000);
