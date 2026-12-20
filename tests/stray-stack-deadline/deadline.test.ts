import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabNear } from "../../src/scenes/table/queries";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const [hand, x, z] of [["right", 1.4, 0.9], ["left", -1.4, 1.1], ["right", 0.6, -1.1]] as const) {
  it(`returns loose $10 within §7 from first exit: ${hand} toward ${x}, ${z}`, () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    setSource(hands);
    const wait = (ready: () => boolean) => {
      const end = w.tick + 4500;
      while (!ready() && w.tick < end) engine.step(1);
      assert(ready(), `stalled at ${w.tick}`);
    };
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && t.asleep)
      .sort((a, b) => b.p[1] - a.p[1])[0]!;
    const seats = ["You", "Donnie", "Vince", "Sal"] as const;
    const state = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.potDollars,
      worthOf(potOf(w.things)), seats.map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
    const before = state();
    const limit = Math.round(engine.ctx.clock.tickHz * config.shop.returnSeconds);
    hands.add([{ do: "take", hand, thing: stack.id }, { do: "toss", hand, toward: [x, z] }, { do: "rest", hand }]);
    let held = false, exit = -1, floor = -1, pickup = -1, flight = -1, stable = -1, returns = 0;
    for (let i = 0; i < 850; i++) {
      const tick = w.tick;
      engine.step(1);
      assert(state() === before && !w.hands.moves.length && !w.hands.reading.length);
      assert(stack.owner === "You" && w.things.list.filter(t => t.id === stack.id).length === 1);
      const [px, , pz] = stack.p;
      held ||= stack.heldBy === hand && w.hands[hand].holds === stack.id;
      if (held && exit < 0 && (Math.hypot(px, pz) > TABLE.radius || !insideReach([px, pz]))) exit = tick;
      if (stack.where === "floor" && floor < 0) floor = tick;
      if (stack.where === "man" && pickup < 0) {
        pickup = tick;
        assert(Number(stack.data.pathFly) > 0 && Number(stack.data.pathSlide) > 0);
      }
      if (pickup >= 0 && tick === pickup + 40) expect(stack.where).toBe("man");
      returns += w.things.happened.filter(e => e.id === stack.id && e.what === "came_back").length;
      if (pickup >= 0 && stack.where === "air" && flight < 0) flight = tick;
      if (flight >= 0 && stack.where === "table" && isFree(stack) && stack.asleep && insideReach([px, pz])) {
        if (stable < 0) stable = tick;
        if (tick - stable === 240) break;
      } else assert(stable < 0, "stack displaced after landing");
    }
    expect(hands.skipped).toEqual([]);
    expect(returns).toBe(1);
    assert(exit >= 0 && exit < floor && floor < pickup && pickup < flight && flight < stable);
    expect(w.tick - 1 - stable).toBe(240);
    expect(grabNear(w.things, stack.p)).toBe(stack.id);
    console.log({ hand, x, z, exit, floor, pickup, flight, stable, elapsed: stable - exit, limit });
    expect(stable - exit).toBeLessThanOrEqual(limit);
  });
}
