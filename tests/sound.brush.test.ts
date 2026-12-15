// THE SLEEVE ON THE FELT (stepBrush of src/sound/brush.ts; the sound builder, Dec 15, 2026).
//
// felt.brush, "a hand or forearm drags on the felt", is read from what the hands say: a tracked hand whose real
// hand's lowest point is on the felt (world.hands.more.<side>.heightBefore) and whose wrist goes across it sounds
// one brush, and one more for every 0.9 s the drag goes on. A hand that is still, hovers, is off the felt, is not
// tracked or jumps is silent.
// Asserted by ticks. MEASURED in Node; how it sounds, whether the numbers suit a real arm, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type InputSource, type SoundEvent, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { BRUSH, stepBrush } from "../src/sound/brush";
import { PLAYED_AHEAD, loadRank } from "../src/sound/loader";
import { rankedOf } from "../src/sound/log";

const clock = clockNumbers();
const hz = clock.tickHz;
const feltY = config.seat.tableHeightM;
const fresh = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  world.hands.left.tracked = true;
  world.hands.right.tracked = true;
  world.hands.left.wrist.p = [-0.2, feltY + 0.03, 0.3];
  world.hands.right.wrist.p = [0.2, feltY + 0.03, 0.3];
  // Both hands pressed 2 mm into the felt, as the hands' own step writes it.
  world.hands.more.left.heightBefore = -0.002;
  world.hands.more.right.heightBefore = -0.002;
  return { world, ctx };
};
const told = (rows: readonly SoundEvent[]) => rows.map((e) => `${e.tick} ${e.id} ${e.source}`);
/** Steps the reader alone for `ticks`, the left wrist moved by `move` before each. */
const run = (world: World, ctx: Ctx, from: number, ticks: number, move: (tick: number) => void) => {
  for (let tick = from; tick < from + ticks; tick++) {
    world.tick = tick;
    move(tick);
    stepBrush(world, ctx);
  }
};

describe("the sleeve on the felt (stepBrush, src/sound/brush.ts)", () => {
  it("names a sound of the list with three kept pieces; it left the plan and goes ahead; the felt's edge here is the table's own", () => {
    expect(rankedOf("felt.brush").length).toBe(3);
    const planned = (JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(planned).not.toContain("felt.brush");
    expect(PLAYED_AHEAD).toContain("felt.brush");
    expect(loadRank("felt.brush", "sound").ahead).toBeDefined();
    expect(config.seat.tableDiameterM / 2 - BRUSH.feltInFromEdgeM).toBeCloseTo(TABLE.feltRadius, 6);
    expect(TABLE.feltY).toBe(feltY);
    // The numbers the reading stands on, in ticks.
    expect([Math.round(BRUSH.holdSeconds * hz), Math.round(BRUSH.againSeconds * hz)]).toEqual([6, 54]);
  });

  it("a hand lying still, or going slower than a drag, is silent", () => {
    const { world, ctx } = fresh();
    run(world, ctx, 0, 120, () => {});
    // 0.2 m/s: over the rest speed, under the drag's.
    run(world, ctx, 120, 120, () => (world.hands.left.wrist.p[0] += 0.2 / hz));
    expect(world.sound.events).toEqual([]);
  });

  it("a drag across the felt at 0.6 m/s: one brush on the sixth tick of it, at the wrist and on the felt's top, from hand:left; again 54 ticks later while it goes on; nothing after it stops", () => {
    const { world, ctx } = fresh();
    run(world, ctx, 0, 10, () => {});
    // From tick 10 the wrist goes 0.01 m a tick toward the right, for 70 ticks (0.7 m: from x -0.2 to 0.5, all inside the felt).
    run(world, ctx, 10, 70, () => (world.hands.left.wrist.p[0] += 0.6 / hz));
    run(world, ctx, 80, 120, () => {});
    expect(told(world.sound.events)).toEqual(["15 felt.brush hand:left", "69 felt.brush hand:left"]);
    const [first, second] = world.sound.events;
    expect(first.at![0]).toBeCloseTo(-0.2 + 6 * (0.6 / hz), 9);
    expect(first.at![1]).toBe(feltY);
    expect(first.at![2]).toBeCloseTo(0.3, 9);
    expect(first.loop).toBe(false);
    expect(first.key).toBeNull();
    expect(second.at![0]).toBeCloseTo(-0.2 + 60 * (0.6 / hz), 9);
    console.log(`MEASURED a drag at 0.6 m/s: felt.brush on ticks ${world.sound.events.map((e) => e.tick).join(" and ")}, gains ${world.sound.events.map((e) => e.gain.toFixed(3)).join(" and ")}, pieces ${world.sound.events.map((e) => e.take).join(" and ")}`);
  });

  it("the faster the drag the harder the brush, to full force at 1.5 m/s", () => {
    const gainAt = (speed: number) => {
      const { world, ctx } = fresh();
      world.hands.left.wrist.p = [-0.4, feltY + 0.03, 0.2];
      run(world, ctx, 0, 2, () => {});
      run(world, ctx, 2, 12, () => (world.hands.left.wrist.p[0] += speed / hz));
      expect(world.sound.events.length, `${speed} m/s`).toBe(1);
      return world.sound.events[0].gain;
    };
    const [slow, mid, full, over] = [0.3, 0.8, 1.5, 3].map(gainAt);
    // The seeded spread of a level is the same draw each time (a fresh night each), so the order is the force's.
    expect(slow).toBeLessThan(mid);
    expect(mid).toBeLessThan(full);
    expect(over).toBeCloseTo(full, 9);
    console.log(`MEASURED gains of felt.brush at 0.3, 0.8, 1.5 and 3 m/s: ${[slow, mid, full, over].map((g) => g.toFixed(3)).join(", ")}`);
  });

  it("silent: a hand that hovers 0.0205 m over the felt (the made-up player's rest) or just over the touch, one on the rail (outside the felt's edge), one that is not tracked, one whose height the hands do not say, and a place that jumps", () => {
    const drag = (prepare: (world: World) => void, step = 0.6 / hz) => {
      const { world, ctx } = fresh();
      prepare(world);
      run(world, ctx, 0, 2, () => {});
      run(world, ctx, 2, 40, () => (world.hands.left.wrist.p[0] += step));
      return world.sound.events.length;
    };
    expect(drag(() => {})).toBe(1);
    expect(drag((w) => (w.hands.more.left.heightBefore = BRUSH.touchM))).toBe(1);
    expect(drag((w) => (w.hands.more.left.heightBefore = 0.0205))).toBe(0);
    expect(drag((w) => (w.hands.more.left.heightBefore = BRUSH.touchM + 0.0001))).toBe(0);
    expect(drag((w) => (w.hands.left.tracked = false))).toBe(0);
    expect(drag((w) => (w.hands.more.left.heightBefore = Number.NaN))).toBe(0);
    // On the rail: 0.55 m from the middle, going along the player's side of it (z stays 0.55, x from -0.1 to 0.1 is inside the felt, so the hand is put further out).
    expect(drag((w) => (w.hands.left.wrist.p = [-0.3, feltY + 0.03, 0.56]), 0.3 / hz)).toBe(0);
    // A place that jumps 0.2 m a tick (12 m/s) is no arm.
    expect(drag((w) => (w.hands.left.wrist.p = [-0.5, feltY + 0.03, 0]), 0.2)).toBe(0);
  });

  it("each hand is read by itself: the right drags while the left lies still, and the row is the right's", () => {
    const { world, ctx } = fresh();
    run(world, ctx, 0, 2, () => {});
    run(world, ctx, 2, 30, () => (world.hands.right.wrist.p[2] -= 0.5 / hz));
    expect(told(world.sound.events)).toEqual(["7 felt.brush hand:right"]);
  });

  it("in the whole game (night.later, seed 1987): the hands at rest and a scripted reach for the lighter are silent (the reach arcs over the felt); the source's left wrist then pressed into the felt and dragged along it sounds, from the real system, at the solid wrist", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let dragFrom = -1;
    const DRAG = 60;
    const source = {
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        // The source's own left wrist, 0.03 m over the felt with the lighter in the hand (the real hand is then under the
        // felt's top and the solid one is held on it), taken 0.5 m/s toward the middle of the table.
        if (dragFrom >= 0 && n >= dragFrom) {
          const k = Math.min(n - dragFrom, DRAG);
          inputs.hands.left.wrist = { p: [-0.25 + (0.5 / hz) * k, feltY + 0.03, 0.3], q: inputs.hands.left.wrist.q };
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource;
    night.setSource(source);
    const brushes = () => world.sound.events.filter((e) => e.id === "felt.brush");
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    night.engine.step(150);
    expect(world.hands.left.holds).toBe("lighter");
    expect(brushes()).toEqual([]);
    dragFrom = n;
    const from = world.tick;
    night.engine.step(DRAG + 60);
    const rows = brushes();
    console.log(`MEASURED, night.later seed 1987: wrist dragged from tick ${from} for ${DRAG} ticks at 0.5 m/s; felt.brush rows on ticks ${rows.map((e) => e.tick).join(", ") || "none"}; the world's left wrist ended at (${world.hands.left.wrist.p.map((v) => v.toFixed(3)).join(", ")})`);
    // The first tick of it the wrist jumps to its new place (no arm); the drag is the 60 ticks after: one brush on its
    // sixth tick and one 54 ticks later.
    expect(told(rows)).toEqual([`${from + 6} felt.brush hand:left`, `${from + 60} felt.brush hand:left`]);
    expect(rows[0].at![1]).toBe(feltY);
    expect(world.hands.more.left.heightBefore).toBeLessThan(0);
  }, 120000);
});
