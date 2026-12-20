// The same level-3 cut-in as the controller test, here against a level-3
// story. The bench deals normally; no story or spoken row is forced.
import { expect, test } from "vitest";
import { config } from "../../src/core/config";
import { createBench } from "../../src/talk/bench";
import { brokenRules } from "../../src/talk/check";
import { MOMENT } from "../../src/talk/data";
import { TUNING } from "../../src/talk/tuning";

const hz = config.clock.tickHz;
const stale = Math.round(hz * TUNING.staleSeconds);

function telling() {
  const b = createBench({ seed: 1 });
  b.tell("lamp.out");
  b.settle();
  const entry = () => b.said.find(l => l.what === "line" && MOMENT.get(l.moment)?.teller);
  for (let hand = 1; hand <= 24 && !entry(); hand++) {
    b.dealHand(hand);
    b.tell("turn.start", { who: "You", toCall: 0 });
    for (let i = 0; i < 20 && !entry(); i++) b.run(0.5);
    if (!entry()) b.endHand({ winners: ["Vince"] });
  }
  const first = entry()!;
  expect(first).toMatchObject({ level: 3, what: "line" });
  expect(first.endTick - b.tick()).toBeGreaterThan(stale);
  return { b, first };
}

test("a fresh first-entry cut-in takes the gap, not the teller's word or the rest of his story", () => {
  const { b, first } = telling();
  b.run((first.endTick - b.tick() - 1) / hz);
  const cue = b.tick();
  b.tell("lamp.reach");
  b.run(30);
  const after = b.said.filter(l => l.tick >= cue && l.what === "line");
  expect(after[0]).toMatchObject({ lineId: "E5.04", level: 3, setOffTick: cue, tick: first.endTick });
  expect(after[1].moment).toMatch(/^D3\./);
  expect(after.some(l => l.moment === first.moment)).toBe(true);
  expect(b.said.some(l => l.what === "stop" && l.moment === first.moment)).toBe(false);
  expect(b.talk.takeNotes().filter(n => n.moment === first.moment && /dropped/.test(n.note))).toEqual([]);
  expect(brokenRules(b.said, b.happenings)).toEqual([]);
});

test("a warning that goes stale inside the storyteller's line does not pause or cut him", () => {
  const { b, first } = telling();
  const cue = b.tick();
  b.tell("lamp.reach");
  b.run((stale + 1) / hz);
  expect(b.talk.takeNotes()).toContainEqual(expect.objectContaining({
    moment: "E5.m02", tick: cue + stale + 1, note: expect.stringContaining("stale"),
  }));
  b.run(30);
  expect(b.ids()).not.toContain("E5.04");
  expect(b.said.find(l => l.what === "line" && l.tick >= first.endTick)?.moment).toBe(first.moment);
  expect(brokenRules(b.said, b.happenings)).toEqual([]);
});
