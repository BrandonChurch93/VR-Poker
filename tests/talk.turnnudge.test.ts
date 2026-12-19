// The joined night and a stand-alone script have different owners of the wait clock.
// Assert what is queued and what actually starts, not just what the game asked for.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createBench, type Bench } from "../src/talk/bench";

const started = (b: Bench) => b.said.filter(s => s.what === "line" && s.moment.startsWith("B6."));
const queued = (b: Bench) => b.talk.linesSetOff().filter(id => id.startsWith("B6."));
const dealt = (nudgesTold = true, keysHand = false) => {
  const b = createBench({ seed: 3 });
  b.dealHand(1, { nudgesTold, keysHand });
  b.settle();
  return b;
};

it("ignores malformed, repeated, old and wrong-wait reminders without swallowing the next real one", () => {
  const b = dealt();
  const nudge = (count: number) => b.tell("turn.nudge", { waitingFor: "turn", count });
  nudge(1); // no wait
  b.tell("turn.start", { who: "You", toCall: 0 });
  b.run(config.game.turnNudgeSeconds[0] + 1);
  for (const count of [-1, 0, 1.5, NaN, Infinity, config.game.turnNudgeSeconds.length + 1]) nudge(count);
  b.tell("turn.nudge", { waitingFor: "draw", count: 1 });
  b.tell("turn.nudge", { count: 1 });
  b.settle();
  expect(queued(b)).toEqual([]);
  expect(started(b)).toEqual([]);
  const first = b.tick();
  nudge(1);
  b.settle();
  const second = b.tick();
  nudge(2);
  b.settle();
  // The second reminder has two distinct lines to choose from. A duplicate event
  // must not consume the other choice, even after the first line is finished.
  b.talk.takeNotes();
  nudge(2);
  nudge(1);
  b.settle();
  expect(b.talk.takeNotes().filter(n => n.moment.startsWith("B6."))).toEqual([]);
  expect(started(b).map(s => [s.moment, s.setOffTick])).toEqual([["B6.m01", first], ["B6.m02", second]]);
  b.tell("move", { who: "You", move: "check" });
  nudge(3);
  b.settle();
  expect(started(b)).toHaveLength(2);
  expect(queued(b)).toEqual([]);
});

it.each(["turn", "draw", "show"] as const)("drops a queued %s reminder on the player's move, not a later wait", waitingFor => {
  const b = dealt(true, waitingFor !== "turn");
  if (waitingFor === "turn") b.tell("turn.start", { who: "You", toCall: 0 });
  if (waitingFor === "draw") b.tell("draw.turn", { who: "You" });
  if (waitingFor === "show") b.tell("showdown.start");
  // The existing call has the floor. This is a scheduler test, not a shortened game timer.
  b.tell("turn.nudge", { waitingFor, count: 1 });
  expect(queued(b)).toEqual(["B6.01"]);
  if (waitingFor === "turn") b.tell("move", { who: "You", move: "check" });
  if (waitingFor === "draw") b.tell("draw.swap", { who: "You", count: 0 });
  if (waitingFor === "show") b.tell("hand.shown", { who: "You", handKind: "pair" });
  expect(queued(b)).toEqual([]);
  b.tell("turn.nudge", { waitingFor, count: 2 });
  b.settle();
  expect(started(b)).toEqual([]);
  expect(b.talk.takeNotes().filter(n => n.moment === "B6.m01")).toHaveLength(1);
  // A dropped line was never spoken, so the next wait can still use it.
  b.dealHand(2, { nudgesTold: true });
  b.tell("turn.start", { who: "You", toCall: 0 });
  b.settle();
  const tick = b.tick();
  b.tell("turn.nudge", { waitingFor: "turn", count: 1 });
  b.settle();
  expect(started(b).map(s => s.setOffTick)).toEqual([tick]);
});

it("a reminder already underway finishes, even if the player swaps before its last word", () => {
  const b = dealt(true, true);
  b.tell("draw.turn", { who: "You" });
  b.settle();
  const requested = b.tick();
  b.tell("turn.nudge", { waitingFor: "draw", count: 1 });
  // settle() ends the draw call, not the quiet between causes. Catch the
  // first tick of speech without advancing to the end of the reminder.
  const hz = config.clock.tickHz;
  const limit = requested + Math.ceil(config.talk.betweenCausesSeconds * hz);
  while (b.tick() < limit && started(b).length === 0) b.run(1 / hz);
  expect(started(b)).toHaveLength(1);
  const line = started(b)[0];
  expect(line.setOffTick).toBe(requested);
  expect(line.tick).toBe(b.tick());
  expect(line.endTick).toBeGreaterThan(b.tick());
  b.tell("draw.swap", { who: "You", count: 1 });
  b.settle();
  expect(b.tick()).toBeGreaterThanOrEqual(line.endTick);
  expect(b.said.filter(s => s.what === "stop" && s.lineId === line.lineId)).toEqual([]);
  expect(started(b)).toHaveLength(1);
});

it("a stand-alone script keeps its own timer and ignores supplied reminders", () => {
  const b = dealt(false);
  const from = b.tick();
  b.tell("turn.start", { who: "You", toCall: 0 });
  b.tell("turn.nudge", { waitingFor: "turn", count: 2 });
  b.run(config.game.turnNudgeSeconds[0] + 1);
  expect(started(b).map(s => [s.moment, s.setOffTick])).toEqual([
    ["B6.m01", from + Math.round(config.game.turnNudgeSeconds[0] * config.clock.tickHz)],
  ]);
});
