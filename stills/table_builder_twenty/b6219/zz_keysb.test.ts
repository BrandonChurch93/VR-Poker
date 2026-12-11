// PROBE (the lead's B6108 (3) and (5), way A), not a row: on the six lost nights, the whole night as the world alone with
// the sound's list read. Timed, each tick: the table's own step (its `system.step`, wrapped here) and the table's own
// `stepKeysTaken` (wrapped here by the test runner's module mock; the code under it is the commit's own, untouched).
// Printed for the one take of the keys of each night: the ticks on which `stepKeysTaken` is called with a place kept
// for the keys (on a build of way A the ask is in each of them), its sum, median and largest; the table's step on the
// same ticks; the table's step on the 60 ticks before; where the kept place stood first and last; and where the keys
// lie 400 ticks after their way began. Headset: UNKNOWN.
import { performance } from "node:perf_hooks";
import { describe, it, vi } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { system as tableSystem } from "../src/scenes/table";

const H = vi.hoisted(() => ({ keys: [] as { tick: number; ms: number; kept: boolean }[] }));
vi.mock("../src/scenes/table/keysend", async (importOriginal) => {
  const m = await importOriginal<typeof import("../src/scenes/table/keysend")>();
  return {
    ...m,
    stepKeysTaken: (...a: Parameters<typeof m.stepKeysTaken>) => {
      const k = (a[0].list as Thing[]).find((t) => t && t.kind === "keys");
      const kept = !!k && typeof k.data.takeX === "number" && typeof k.data.takeZ === "number";
      const t0 = performance.now();
      m.stepKeysTaken(...a);
      H.keys.push({ tick: a[3], ms: performance.now() - t0, kept });
    },
  };
});

const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "3,7,11,12,13,14").split(",").map(Number);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const stats = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? `count ${s.length}, sum ${s.reduce((a, b) => a + b, 0).toFixed(3)} ms, median ${s[Math.floor(s.length / 2)]!.toFixed(3)} ms, largest ${s[s.length - 1]!.toFixed(3)} ms` : "count 0";
};
const table: { tick: number; ms: number }[] = [];
const orig = tableSystem.step.bind(tableSystem);
(tableSystem as { step: typeof tableSystem.step }).step = (world, inputs, tick, ctx) => {
  const t0 = performance.now();
  orig(world, inputs, tick, ctx);
  table.push({ tick, ms: performance.now() - t0 });
};

describe("ZZ way A cost", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      H.keys.length = 0; table.length = 0;
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      let keptFirst: [number, number] | null = null, keptLast: [number, number] | null = null, keptTick = -1, began = -1, moved = 0;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
        if (began >= 0) { if (world.tick >= began + 400) break; continue; }
        if (typeof k.data.takeX === "number" && typeof k.data.takeZ === "number") {
          const at: [number, number] = [k.data.takeX, k.data.takeZ];
          if (!keptFirst) { keptFirst = at; keptTick = world.tick; }
          else if (Math.hypot(at[0] - keptLast![0], at[1] - keptLast![1]) > 1e-7) moved++;
          keptLast = at;
        } else if (keptFirst && k.data.path === true) began = world.tick;
      }
      const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
      const withKept = H.keys.filter((r) => r.kept);
      const ticks = new Set(withKept.map((r) => r.tick));
      const first = withKept.length ? withKept[0]!.tick : -1;
      const on = table.filter((r) => ticks.has(r.tick));
      const before = table.filter((r) => first >= 0 && r.tick >= first - 60 && r.tick < first);
      const worst = on.length ? on.reduce((a, b) => (b.ms > a.ms ? b : a)) : null;
      console.log(
        `ZZA seed ${seed}: a place kept first on tick ${keptTick} (${keptFirst ? `${mm(keptFirst[0])}, ${mm(keptFirst[1])}` : "none"}); kept last (${keptLast ? `${mm(keptLast[0])}, ${mm(keptLast[1])}` : "none"}), ${keptFirst && keptLast ? mm(Math.hypot(keptLast[0] - keptFirst[0], keptLast[1] - keptFirst[1])) : "none"} mm from the first, changed on ${moved} ticks; the way seen begun on tick ${began}; stepKeysTaken called ${H.keys.length} times, ${withKept.length} with a place kept (ticks ${first} to ${withKept.length ? withKept[withKept.length - 1]!.tick : -1})\n` +
        `ZZA seed ${seed}: stepKeysTaken on the ticks with a place kept: ${stats(withKept.map((r) => r.ms))}\n` +
        `ZZA seed ${seed}: of those ticks, stepKeysTaken over 0.3 ms on ${withKept.filter((r) => r.ms > 0.3).length} (${withKept.filter((r) => r.ms > 0.3).map((r) => r.tick).join(", ")}); the last such tick with a place kept ${withKept.length ? withKept[withKept.length - 1]!.tick : -1}\n` +
        `ZZA seed ${seed}: the table's step on those ticks: ${stats(on.map((r) => r.ms))}${worst ? ` (tick ${worst.tick})` : ""}\n` +
        `ZZA seed ${seed}: the table's step on the 60 ticks before: ${stats(before.map((r) => r.ms))}\n` +
        `ZZA seed ${seed}: the table's step over the whole read: ${stats(table.map((r) => r.ms))}\n` +
        `ZZA seed ${seed}: at tick ${world.tick}, ${began >= 0 ? world.tick - began : -1} ticks after the way was seen begun, the keys lie at (${(k.p[0] * 1000).toFixed(2)}, ${(k.p[2] * 1000).toFixed(2)}) mm, owner ${String(k.owner)}, where ${k.where}, path ${String(k.data.path)}. Headset: UNKNOWN.`,
      );
    }, 240000);
  }
});
