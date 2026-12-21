import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { PlayerAllIn } from "../../src/game/events";
import { toHappenings } from "../../src/talk/adapter";
import { createBench } from "../../src/talk/bench";

const translated = (by: PlayerAllIn["by"], firstTonight: boolean) => toHappenings({
  kind: "player_all_in", tick: 123, hand: 2, amountStacks: 0, by, firstTonight,
}, null, config.game);

it("only the first ante or spend carries its own all-in reply; a move already has a cause", () => {
  for (const by of ["ante", "spending", "bet", "raise", "call"] as const) {
    expect(translated(by, false)).toEqual([]);
    expect(translated(by, true)).toEqual(by === "ante" || by === "spending" ? [{ kind: "player.all_in" }] : []);
  }
});

it("a later hand's all-in call cannot repeat the spending reply, even past the lockout", () => {
  const b = createBench();
  b.dealHand(1);
  b.tell(translated("spending", true)[0].kind);
  b.settle();
  const replies = () => b.ids().filter(id => id === "B5.07");
  expect(replies()).toHaveLength(1);
  b.endHand({ winners: ["You"], pot: 40 });
  b.run(config.talk.lockoutSeconds + 1);
  b.dealHand(2);
  b.tell("move", { who: "You", move: "call", allIn: true });
  b.settle();
  expect(replies()).toHaveLength(1);
});
