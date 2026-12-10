/**
 * Run by tests/table.potletwarm.test.ts in a process of its own (a fresh engine: nothing of the table's code
 * has run in it before). Prints one line of JSON.
 *
 * `night <seed>`: a night is started (night.first, the made-up player, the world alone). On the first tick the
 * pot holds 6 pieces at rest the right hand takes the piece nearest the seat by the table's own hold, carries it
 * 40 ticks standing still and lets it go by the table's own release: the first let go this process makes. What
 * that call cost, what the take cost and what the night's start cost, in ms by this process's clock.
 *
 * `warm`: no night and no set-up. The warm calls' passes are made on a table of their own as the set-up makes
 * them (warm.ts, warmCallsAgain: three passes), then the warm let go on a table of its own (warm.ts,
 * warmLetGoAgain), twice: what the first and the second cost. On a tree with no warm let go: `{ "warm": null }`.
 */
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { carry, hold, potOf, release } from "../src/scenes/table";
import * as warmFile from "../src/scenes/table/warm";

const [mode = "night", seedText = "2"] = process.argv.slice(2);
const HELD_TICKS = 40;
const POT_AT_LEAST = 6;

if (mode === "warm") {
  const clock = clockNumbers();
  const warm = warmFile as unknown as { warmCallsAgain: (things: unknown, clock: unknown) => () => number; warmLetGoAgain?: (things: unknown, clock: unknown) => () => boolean };
  if (typeof warm.warmLetGoAgain !== "function") console.log(JSON.stringify({ warm: null }));
  else {
    const things = emptyWorld(config, config.seed).things;
    const p0 = performance.now();
    const pass = warm.warmCallsAgain(things, clock);
    let calls = 0;
    for (let i = 0; i < 3; i++) calls += pass();
    const p1 = performance.now();
    const ms: number[] = [];
    const went: boolean[] = [];
    for (let i = 0; i < 2; i++) {
      const letGo = warm.warmLetGoAgain(things, clock);
      const a = performance.now();
      went.push(letGo());
      ms.push(performance.now() - a);
    }
    console.log(JSON.stringify({ warm: { passesMs: p1 - p0, calls, firstMs: ms[0], secondMs: ms[1], went } }));
  }
} else {
  const s0 = performance.now();
  const n = startNight({ preset: "night.first", seed: Number(seedText), mode: "capture", autoplay: true });
  const setUpMs = performance.now() - s0;
  const world = n.engine.world;
  const things = world.things;
  let piece: Thing | null = null;
  let at = -1, takeMs = -1, letMs = -1, letTick = -1;
  let grip = { p: [0, 0.9, 0.25] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] };
  for (let i = 0; i < 100_000 && !world.game.over && letTick < 0; i++) {
    n.engine.step(1);
    if (!piece) {
      const pot = potOf(things);
      if (pot.length < POT_AT_LEAST || pot.some((t) => t.where !== "table" || t.data.path === true || !t.asleep)) continue;
      piece = pot.slice().sort((a, b) => b.p[2] - a.p[2] || (a.id < b.id ? -1 : 1))[0]!;
      grip = { p: [0, piece.p[1] + 0.15, 0.25], q: [0, 0, 0, 1] };
      const a = performance.now();
      hold(things, piece.id, "right", grip);
      takeMs = performance.now() - a;
      at = world.tick;
      continue;
    }
    if (world.tick === at + HELD_TICKS) {
      const a = performance.now();
      release(things, piece.id, [0, 0, 0]);
      letMs = performance.now() - a;
      letTick = world.tick;
      continue;
    }
    carry(things, piece.id, "right", grip);
  }
  console.log(JSON.stringify({ night: { seed: Number(seedText), setUpMs, piece: piece?.id ?? null, tookTick: at, takeMs, letTick, letMs, heldAfter: piece?.heldBy ?? null, onAWay: piece?.data.path === true } }));
}
