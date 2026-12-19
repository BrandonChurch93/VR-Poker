import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { paceSeconds } from "../src/game/gaps";
import { runNight } from "../src/game/night";
import { sirenHands } from "../src/scenes/room/street";
import { soundingSpanOf } from "../src/sound/book";
import { talkForANight } from "../src/talk/adapter";

// In this night A1.02 is just 17 ticks short of being eligible again on hand 11.
// Delay the dealer without moving the game clock or changing a single line of the script.
function anteCalls(extra: number, payout: number, earlier: number) {
  const seed = 2;
  const gather = Math.round(paceSeconds.gatherCards * config.clock.tickHz);
  const due = sirenHands(seed, config.game.phases);
  const inner = talkForANight({ seed, soundingSpan: soundingSpanOf });
  let resume = -1;
  let payingUntil = -1;
  const night = runNight({
    seed,
    hook: {
      ...inner,
      tell(e, v) {
        const out = inner.tell(e, v);
        if (e.kind === "hand_started" && due.includes(e.hand)) inner.sirenDue();
        if (e.kind === "pot_pushed") {
          const end = e.tick + gather;
          resume = end + (e.hand === 7 ? earlier : e.hand === 9 ? extra : 0);
          payingUntil = end + (e.hand === 7 ? earlier : e.hand === 9 ? payout : 0);
        }
        return out;
      },
      mayMove(seat, tick, view) {
        if (seat !== "Sal" || tick >= resume) return inner.mayMove(seat, tick, view);
        if (tick < payingUntil) {
          inner.payoutHeld(tick);
          inner.payoutHeld(tick); // Polling twice in the same tick must not age a line twice.
        }
        return false;
      },
    },
  });
  return night.events.flatMap((e) =>
    e.kind === "line_said" && e.hand >= 9 && e.hand <= 11 && e.line.momentId === "A1.m01"
      ? [{ hand: e.hand, line: e.line.lineId, tick: e.tick }]
      : [],
  );
}

describe("the dealer's extra payout time and the next mandatory call", () => {
  it.each([
    { extra: 0, payout: 0, earlier: 0, next: "A1.01" },
    { extra: 17, payout: 17, earlier: 0, next: "A1.01" },
    { extra: 17, payout: 0, earlier: 0, next: "A1.02" },
    { extra: 33, payout: 17, earlier: 22, next: "A1.01" },
    { extra: 34, payout: 17, earlier: 22, next: "A1.02" },
  ])("counts only intervening holds: $payout of $extra ticks, $earlier before the line", ({ extra, payout, earlier, next }) => {
    const calls = anteCalls(extra, payout, earlier);
    expect(calls.map(({ hand, line }) => [hand, line])).toEqual([[9, "A1.02"], [10, "A1.01"], [11, next]]);
    expect(calls[2].tick - calls[0].tick).toBe(config.talk.lockoutSeconds * config.clock.tickHz - 17 + extra);
  });
});
