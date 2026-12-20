// Natural nights, not staged deals or injected talk events. A silent bet is
// an explicit act in the hook, not just a missing recording or a late line.
import assert from "node:assert/strict";
import { it } from "vitest";
import { runNight } from "../src/game/night";
import { nightHook } from "../src/talk/hook";

for (const [seed, hand, why, action, moment, id, what] of [
  [5, 13, "saw_weak", "bet", "A6.m02", "A6.18", "act"],
  [9, 18, "saw_strong", "fold", "B7.m04", "B7.16", "line"],
  [12, 9, "saw_weak", "raise", "B7.m04", "B7.17", "line"],
] as const) it(`Vince: ${why} + ${action} gives ${moment} (${what} ${id})`, () => {
  const hook = nightHook(seed);
  const { events, refereeProblems } = runNight({ seed, hook, forReader: false });
  assert.deepEqual(refereeProblems, []);
  const move = events.find(e => e.kind === "move" && e.hand === hand && e.seat === "Vince" && e.why?.code === why);
  assert(move?.kind === "move");
  assert.equal(move.move, action);
  const seen = events.find(e => e.kind === "cards_seen" && e.hand === hand && e.by.includes("Vince"));
  assert(seen && seen.tick < move.tick);
  const calls = hook.takeSaid().filter(s => s.setOffTick === move.tick && s.speaker === "Vince" && s.what !== "stop");
  assert.deepEqual(calls.map(s => [s.moment, s.lineId, s.what]), [[moment, id, what]]);
  const call = calls[0];
  assert(call.tick >= move.tick);
  if (what === "act") assert.equal(call.endTick, call.tick);
  else assert(call.endTick > call.tick);
  console.log({ seed, hand, seen: seen.tick, action, move: move.tick, what, id, start: call.tick });
}, 30_000);
