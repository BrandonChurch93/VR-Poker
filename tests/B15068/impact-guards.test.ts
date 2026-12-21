import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { wagerHit } from "../../src/scenes/men/wagerhit";

const k = config.clock.tickHz / config.clock.puppetStepHz;
it("the second die crossing a puppet step never restarts an occupied reaction", () => {
  const w = emptyWorld(config, 1060);
  const start = 10 * k;
  const s = { action: "raise", actionSince: 1, startledAt: start, startledBefore: [start - 1] };
  const die = makeThing(w.things, "die", [0, 1, 0], { where: "air", data: {
    bought: "bought.1", pair: "bought.1", throwTick: start - 2, lastHitTick: start, lastHitOn: "Vince",
  } });
  const at = (tick: number) => wagerHit(s, "Vince", tick, k, w.things);
  expect(at(start + k)).toBe(1);
  expect(at(start + 4 * k)).toBe(0);
  expect(wagerHit(s, "Donnie", start + k, k, w.things)).toBe(0);
  expect(wagerHit({ ...s, actionSince: start }, "Vince", start + k, k, w.things)).toBe(0);
  // A late bounce of that same cast, a miss, a held die and an old stamp.
  die.data.lastHitTick = s.startledAt = start + 6 * k;
  expect(at(s.startledAt + k)).toBe(0);
  die.data.lastHitTick = s.startledAt = start;
  die.data.lastHitOn = "table";
  expect(at(start + k)).toBe(0);
  die.data.lastHitOn = "Vince";
  die.heldBy = "left";
  expect(at(start + k)).toBe(0);
  die.heldBy = null;
  die.data.throwTick = start + 1;
  expect(at(start + k)).toBe(0);
});
