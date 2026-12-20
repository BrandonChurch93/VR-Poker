import assert from "node:assert/strict";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { FiveFingers, Inputs, Vec3 } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { HOME_WAY } from "../../src/scenes/table/cards";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabNear } from "../../src/scenes/table/queries";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const [hand, extra, back, gap] of [
  ["right", 84, false, 0], ["left", 225, false, 0], ["right", 225, true, 0], ["right", 5, false, 0],
  ["right", 215, false, 1], ["right", 215, false, 7], ["left", 215, false, 1], ["left", 215, false, 7],
] as const) {
  const interruption = gap ? `, catches it after a ${gap}-tick release` : "";
  it(`${hand} carries cash outside +${extra} ticks${back ? ", comes inside and goes out again" : interruption}`, () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    // Pause the script, not the game. Replay only actual input samples, never poses of things.
    const queue: Inputs[] = [], trail: Inputs[] = [];
    let lag = 0;
    setSource({ name: "scripted", at(tick, world) {
      const replay = queue.shift();
      if (replay) {
        lag++;
        return { ...structuredClone(replay), tick };
      }
      return { ...hands.at(tick - lag, world), tick };
    } });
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
    const other = hand === "right" ? "left" : "right";
    hands.add([{ do: "take", hand, thing: stack.id },
      { do: "toss", hand, toward: hand === "right" ? [1.4, 0.9] : [-1.4, 1.1] }, { do: "rest", hand }]);
    let exit = -1, release = -1, floor = -1, pickup = -1, flight = -1, stable = -1, returns = 0;
    let inserted = false, reentered = false, peak = 0, airborne = 0, sliding = 0;
    let gapAt = -1, freeTicks = 0, heldTicks = 0;
    for (let i = 0; i < 1500; i++) {
      const tick = w.tick, replay = queue.length > 0;
      const prior: Vec3 = [...stack.p];
      engine.step(1);
      assert(state() === before && !w.hands.moves.length && !w.hands.reading.length);
      assert(stack.owner === "You" && stack.data.spot === "pile" && worthOf([stack]) === 1);
      assert(w.things.list.filter(t => t.id === stack.id).length === 1);
      returns += w.things.happened.filter(e => e.id === stack.id && e.what === "came_back").length;
      const [x, , z] = stack.p;
      const rail = Math.hypot(x, z) > TABLE.radius, out = !insideReach([x, z]);
      const held = stack.heldBy === hand && w.hands[hand].holds === stack.id;
      if (gapAt >= 0 && tick >= gapAt && tick < gapAt + gap) {
        assert(replay && (rail || out) && !stack.heldBy && !w.hands[hand].holds && stack.where === "air" && !stack.data.path && !returns);
        assert.equal(stack.data.stackExit, exit);
        assert.equal(stack.data.stackHeldTicks, heldTicks);
        freeTicks++;
      } else if (replay) assert(held && stack.where === "hand" && !stack.data.path && !returns);
      if (held) {
        if (!inserted) {
          trail.push(structuredClone(engine.lastInputs!));
          if (hand === "right" && !back && !gap ? rail : out) {
            inserted = true;
            queue.push(...Array(extra).fill(trail.at(-1)));
            if (gap) {
              // Either drop the scripted grip for one sample, or physically
              // open and close the fingers around the falling stack.
              const offset = gap === 1 ? 3 : 8;
              gapAt = tick + 1 + offset;
              const open = Array.from({ length: gap }, (_, i) => {
                const sample = structuredClone(trail.at(-1)!);
                const h = sample.hands[hand];
                h.holds = null;
                if (gap > 1) {
                  const f = Math.sin(Math.PI * (i + 1) / (gap + 1));
                  h.pinch *= 1 - f;
                  h.curl = h.curl.map((v, j) => v + (CURLS.open[j] - v) * f) as FiveFingers;
                  h.joints = jointsOf(hand, h.wrist, h.pinch, h.curl);
                }
                return sample;
              });
              queue.splice(offset, 0, ...open);
            }
            if (back) {
              const way = trail.slice(-36);
              assert(way.length === 36);
              queue.push(...way.slice().reverse(), ...Array(10).fill(way[0]), ...way);
            }
          }
        }
        if (rail || out) {
          if (exit < 0) exit = tick;
          assert.equal(stack.data.stackExit, exit);
          heldTicks++;
          assert.equal(stack.data.stackHeldTicks, heldTicks);
        } else if (exit >= 0) {
          assert.equal(stack.data.stackExit, undefined);
          assert.equal(stack.data.stackHeldUntil, undefined);
          assert.equal(stack.data.stackHeldTicks, undefined);
          heldTicks = 0;
          reentered = true;
          exit = -1;
        }
      } else if (inserted && !replay && release < 0) release = tick;
      if (stack.where === "floor" && floor < 0) floor = tick;
      if (stack.where === "man" && pickup < 0) {
        pickup = tick;
        assert.equal(stack.data.stackExit, undefined);
        assert.equal(stack.data.stackHeldUntil, undefined);
        assert.equal(stack.data.stackHeldTicks, undefined);
      }
      if (pickup < 0) continue;
      if (tick === pickup + 40) assert.equal(stack.where, "man");
      if (tick > pickup && stable < 0) {
        const step = dist(prior, stack.p);
        peak = Math.max(peak, step);
        if (stack.where === "air") {
          if (flight < 0) flight = tick;
          if (step > 0 && tick <= Number(stack.data.pathT0) + Number(stack.data.pathFly)) airborne++;
          else if (step > 0) sliding++;
        }
      }
      if (flight >= 0 && stack.where === "table" && stable < 0) stable = tick;
      if (stable >= 0 && tick <= stable + 240) {
        assert(isFree(stack) && stack.asleep && stack.where === "table" && !rail && !out);
        if (tick === stable + 240) {
          assert.equal(grabNear(w.things, stack.p), stack.id);
          hands.add([{ do: "take", hand: other, thing: stack.id }]);
        }
      }
      if (stack.heldBy === other && w.hands[other].holds === stack.id) break;
    }
    console.log({ hand, extra, back, gapAt, freeTicks, heldTicks, exit, release, floor, pickup, flight, stable, peak, airborne, sliding });
    assert.equal(freeTicks, gap);
    assert.equal(release - exit, heldTicks + freeTicks);
    assert(inserted && lag >= extra && reentered === back && exit >= 0 && exit < release && release < floor);
    assert(floor < pickup && pickup < flight && flight < stable && stable - release <= limit);
    assert(stable - exit <= limit + (back ? 0 : extra));
    if (extra === 5) assert(stable - exit <= limit, "a short pause does not restart the clock");
    assert(airborne > 5 && sliding > 5 && peak <= HOME_WAY.stepM);
    expect(returns).toBe(1);
    expect(hands.skipped).toEqual([]);
    expect(stack.heldBy).toBe(other);
    expect(w.hands[other].holds).toBe(stack.id);
  });
}
