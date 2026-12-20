import { expect, it } from "vitest";
import type { SpokenLine, World } from "../../src/core/world";
import { config } from "../../src/core/config";
import { BALL_CATCH, ballStep, newBallMemory } from "../../src/shop/ballback";
import { TABLE } from "../../src/scenes/table/layout";

// Isolate the clock after acceptance. This is neither a live world nor
// evidence that TALK would choose to interrupt this particular line.
const since = 101;
const hz = config.clock.tickHz;
const wait = Math.round(BALL_CATCH.lineWaitSeconds * hz);
const flare: SpokenLine = {
  lineId: "G4.13", momentId: "G4.m08", speaker: "Donnie", what: "line",
  setOffTick: 46, startTick: 160, endTick: 296, cutTick: null,
};

function whenBack(line: SpokenLine, cutAt?: number) {
  const id = "bought.2";
  const mem = newBallMemory();
  mem.held.push({ id, since, man: "Donnie", hand: [0.55, 0.79, 0.17], p: [0.51, 0.88, 0.16] });
  const result: number[] = [];
  for (let tick = since; tick <= since + Math.round(BALL_CATCH.mostHoldSeconds * hz); tick++) {
    const spoken = cutAt !== undefined && tick >= cutAt ? { ...line, cutTick: cutAt } : line;
    const speaking = tick >= line.startTick && tick < line.endTick ? [spoken] : [];
    const snapshot = {
      things: { list: [{ id, where: "away" }] },
      talk: { speaking, started: [], coming: [] },
    } as unknown as World;
    const step = ballStep(snapshot, tick, hz, mem, TABLE.feltY, TABLE.feltRadius);
    if (step.back.some(b => b.id === id)) result.push(tick);
  }
  return result;
}

it("a full flare remark spans the initial silence deadline; no catch reply ever arrives", () => {
  expect(flare.startTick).toBeLessThan(since + wait);
  expect(flare.endTick).toBeGreaterThan(since + wait);
  const result = whenBack(flare);
  console.log("G4.13 alone", { since, deadline: since + wait, last: flare.endTick - 1, result });
  expect(result).toEqual([flare.endTick - 1 + wait]);
});

it("a cut after onset ends the recognized reply but not an unrelated wait", () => {
  const own = { ...flare, lineId: "G3.08", momentId: "G3.m07", setOffTick: since };
  const cut = 235;
  const reply = whenBack(own, cut), other = whenBack(flare, cut);
  console.log("cut after onset", { cut, reply, other });
  expect(reply).toEqual([cut]);
  expect(other).toEqual([cut - 1 + wait]);
});
