// PROBE (B6039 (5), way A), not a row and no build: on a lost night, every tick from the tick a place is kept for the
// keys to the tick their way begins: the search asked again as way A would ask it (the keys read as nobody's), what it
// answers, what it costs, and what a rule "keep the answer nearer the point" would end with.
import { performance } from "node:perf_hooks";
import { describe, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M } from "../src/scenes/table/layout";
import { takenPoint } from "../src/scenes/table/keysend";
import { freePlaceNear } from "../src/scenes/table/queries";
const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "3,7,11,12,13,14").split(",").map(Number);
const MONEY = new Set(["stack", "roll"]);
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(1) : "none");
const shown = (world: { game: { happenings: readonly unknown[] } }, kind: string) => (world.game.happenings as { kind: string }[]).some((h) => h.kind === kind);
describe("ZZ keys ticks", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const point = takenPoint(DEALER);
      let lost = -1, keptTick = -1, began = -1, actionSince = -1, grab = -1;
      let kept: [number, number] | null = null;
      let nearer: [number, number] | null = null;
      let asks = 0, asksInAction = 0, differ = 0, differInAction = 0, farthest = 0, farthestTick = -1, none = 0;
      const ms: number[] = [];
      const moneyGap = (k: Thing, at: readonly [number, number]): { g: number; id: string } => {
        const own = footprintOf({ ...k, p: [at[0], k.p[1], at[1]] } as Thing);
        let g = Infinity, id = "";
        for (const t of world.things.list as Thing[]) {
          if (!t || t === k || !MONEY.has(t.kind) || t.data.spot === "pot" || t.where !== "table" || t.heldBy !== null || t.data.path === true) continue;
          const d = gapBetween(own, footprintOf(t));
          if (d < g) { g = d; id = t.id; }
        }
        return { g, id };
      };
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
        if (lost < 0) { if (!shown(world, "keys_lost")) continue; lost = world.tick; }
        if (began >= 0) { if (world.tick > began + 400) break; continue; }
        if (!kept) {
          if (typeof k.data.takeX !== "number" || typeof k.data.takeZ !== "number") continue;
          kept = [k.data.takeX, k.data.takeZ]; nearer = kept; keptTick = world.tick;
          console.log(`ZZK seed ${seed}: keys_lost shown ${lost}; kept on tick ${keptTick} (${mm(kept[0])}, ${mm(kept[1])}), ${mm(Math.hypot(kept[0] - point[0], kept[1] - point[1]))} mm from the point, money ${mm(moneyGap(k, kept).g)} mm`);
          continue;
        }
        if (k.data.path === true || typeof k.data.takeX !== "number") {
          began = world.tick;
          const end = moneyGap(k, kept), endN = moneyGap(k, nearer!);
          console.log(`ZZK seed ${seed}: the way is seen begun on tick ${began} (${began - lost} ticks after keys_lost is shown); the place kept has money at ${mm(end.g)} mm (${end.id}); the nearer-kept place (${mm(nearer![0])}, ${mm(nearer![1])}) is ${mm(Math.hypot(nearer![0] - kept[0], nearer![1] - kept[1]))} mm from the place kept, money at ${mm(endN.g)} mm (${endN.id})`);
          continue;
        }
        const sal = world.men[DEALER];
        const inAction = sal.action === "take the keys";
        if (inAction && actionSince < 0) {
          actionSince = sal.actionSince;
          for (const m of marksOf(sal, DEALER)) if (m.mark === "grab") grab = m.tick;
          const S = sal as unknown as { actionUntil: number; variant: number; args?: unknown; busyUntil: number | null };
          console.log(`ZZK seed ${seed}: take the keys seen on tick ${world.tick}: since ${sal.actionSince}, until ${S.actionUntil}, variant ${S.variant}, args ${JSON.stringify(S.args)}, busyUntil ${String(S.busyUntil)}; marks ${marksOf(sal, DEALER).map((m) => `${m.mark} ${m.tick}`).join(", ")}`);
        }
        const owner = k.owner; k.owner = null;
        const t0 = performance.now();
        const to = freePlaceNear(world.things, k.id, point, REST_CLEAR_M);
        ms.push(performance.now() - t0);
        k.owner = owner;
        asks++; if (inAction) asksInAction++;
        if (!to) { none++; continue; }
        const off = Math.hypot(to[0] - kept[0], to[1] - kept[1]);
        if (off > 0.0005) {
          differ++; if (inAction) differInAction++;
          if (off > farthest) { farthest = off; farthestTick = world.tick; }
          if (differ <= 6) console.log(`ZZK seed ${seed} tick ${world.tick}${inAction ? " (in take the keys)" : ""}: the ask answers (${mm(to[0])}, ${mm(to[1])}), ${mm(off)} mm from the place kept, money ${mm(moneyGap(k, to).g)} mm`);
        }
        if (inAction && Math.hypot(to[0] - point[0], to[1] - point[1]) < Math.hypot(nearer![0] - point[0], nearer![1] - point[1]) - 1e-9) nearer = to;
      }
      ms.sort((a, b) => a - b);
      const k = (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
      console.log(
        `ZZK seed ${seed} END: keys_lost ${lost}; take the keys since ${actionSince}, grab mark ${grab}, way seen begun ${began}; asks ${asks} (${asksInAction} in take the keys); answers off the place kept ${differ} (${differInAction} in take the keys), the farthest ${mm(farthest)} mm at tick ${farthestTick}; no answer ${none}; ` +
        `one ask ms: median ${ms.length ? ms[Math.floor(ms.length / 2)]!.toFixed(3) : "none"}, largest ${ms.length ? ms[ms.length - 1]!.toFixed(3) : "none"}, sum ${ms.reduce((a, b) => a + b, 0).toFixed(1)}; 400 ticks after the way began (tick ${world.tick}) the keys at (${mm(k.p[0])}, ${mm(k.p[2])}), owner ${String(k.owner)}. Headset: UNKNOWN.`,
      );
    }, 240000);
  }
});
