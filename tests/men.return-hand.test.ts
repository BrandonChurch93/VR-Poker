import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld } from "../src/core/world";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { stepPick } from "../src/scenes/men/toothpick";
import { salCigar } from "../src/scenes/sal/built/knock";
import { stepHandback, uncoverHandback } from "../src/scenes/sal/puppet/handback";
import { system } from "../src/scenes/table";
import { cardOfThing, dealCard, deckCards, pathEnd, stepPaths } from "../src/scenes/table/cards";
import { glassReturnAt, stepGlassReturn } from "../src/scenes/table/glass-return";
import { SEATS } from "../src/scenes/table/layout";
import { comeBack } from "../src/scenes/table/queries";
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

it.each(["Sal", "Vince", "Donnie"] as const)("%s puts the glass down before reaching for a stray, without delaying the card", man => {
  const w = emptyWorld(config, 1987), ctx = { config, clock, random: createRandom(1987) };
  system.init(w, ctx);
  const s = w.men[man], glass = thingById(w.things, "glass." + man)!;
  s.nextBusinessAt = 10_000;
  const card = dealCard(w.things, cardOfThing(deckCards(w.things)[0]!), "You", 0, 0, clock);
  const begin = pathEnd(card) + 1;
  stepPaths(w.things, begin - 1);
  const slot = [...card.p], home = [...glass.p], [x, z] = SEATS[man].facing;
  layAt(w.things, glass, home[0] + 0.08 * x, home[2] + 0.08 * z, glass.q);
  const limit = clock.tickHz * config.shop.returnSeconds;
  let sent = -1, expected = -1, landed = -1, reach = -1, down = -1, carried = 0;
  for (let tick = begin; tick <= begin + limit + clock.tickHz; tick++) {
    w.tick = tick;
    w.things.happened.length = 0;
    stepPaths(w.things, tick);
    stepGlassReturn(w, glass, tick, clock);
    if (sent < 0 && glass.where === "man") {
      expect(comeBack(w.things, card, tick, clock, man)).toBe(true);
      sent = tick;
      expected = pathEnd(card);
    }
    if (w.things.happened.some(e => e.what === "landed" && e.id === card.id)) landed = tick;
    if (w.things.happened.some(e => e.what === "came_back" && e.id === glass.id)) down = tick;
    uncoverHandback(s);
    stepHandback(w, man, tick + 1, ctx, () => [0, 1, 0.9]);
    const pose = linePoseAt(w, man, tick + 1, k);
    if (glass.where === "man") {
      carried++;
      expect(pose?.R.at).toEqual(glassReturnAt(w.things, man, tick + 1)!.at);
      expect(pose?.R.share).toBe(1);
      expect(s.handback?.rest).toBeUndefined();
    }
    if (s.handback?.rest && reach < 0) {
      expect(pose?.R.at).toEqual(s.handback.at);
      reach = tick;
    }
  }
  expect(carried).toBe(19);
  expect(down).toBeGreaterThan(sent);
  expect(reach).toBeGreaterThan(down);
  expect(landed).toBe(expected);
  expect(landed - sent).toBe(limit);
  expect(card.p).toEqual(slot);
  expect(card.owner).toBe("You");
  expect(glass.p).toEqual(home);
  expect(s.handback).toBeUndefined();
  expect(s.busyUntil).toBeNull();
});
