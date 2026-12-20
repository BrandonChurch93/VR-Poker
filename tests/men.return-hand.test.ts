import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld } from "../src/core/world";
import { stepPick } from "../src/scenes/men/toothpick";
import { salCigar } from "../src/scenes/sal/built/knock";
import { system } from "../src/scenes/table";
import { stepGlassReturn } from "../src/scenes/table/glass-return";
import { layAt, thingById } from "../src/scenes/table/things";

// Deliberately overlap the clocks here. The released-ball and knocked-
// glass tests separately prove the starts without forging these states.
const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;
it.each(["Sal", "Vince"] as const)("%s never lends the same arm to two returns", man => {
  const w = emptyWorld(config, 1987), ctx = { config, clock, random: createRandom(1987) };
  system.init(w, ctx);
  const s = w.men[man], glass = thingById(w.things, "glass." + man)!;
  s.action = "idle";
  const home = [...glass.p], fill = glass.data.fill;
  layAt(w.things, glass, home[0] + (man === "Sal" ? -0.08 : 0.08), home[2], [0, 0, 0, 1]);
  if (man === "Sal") s.replacingCigar = { lost: 1, from: [0, 1, 0], since: 40 };
  else s.replacingPick = { lost: 1, since: 40 };
  const row = s.replacingCigar ?? s.replacingPick!;
  for (let t = 41; t < 50; ++t) stepGlassReturn(w, glass, t, clock);
  expect(glass.data.glassSince).toBeUndefined();

  // Cut the first reach, then let the glass start first. Its claim lasts
  // through the withdrawal. Neither a sip nor a new order is inserted.
  delete row.since;
  for (let t = 50; t < 100; ++t) {
    w.tick = t;
    stepGlassReturn(w, glass, t, clock);
    if (t === 50) expect(glass.data.glassSince).toBe(50);
    if (man === "Sal") salCigar.after(w, t, ctx, null);
    else stepPick(w, t, k, clock.tickHz, null);
    if (glass.data.glassSince != null) expect(row.since).toBeUndefined();
  }
  expect(glass.data.glassSince).toBeUndefined();
  expect(row.since).toBeGreaterThan(90);
  expect(glass.where).toBe("table");
  expect(glass.p).toEqual(home);
  expect(glass.data.fill).toBe(fill);
  expect(w.things.happened.filter(e => e.what === "came_back" && e.id === glass.id)).toHaveLength(1);
});
