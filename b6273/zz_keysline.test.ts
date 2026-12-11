// A reading probe, not a test of the repo (B6273 (1), the third run): the six lost nights stepped whole as
// tests/table.keysask steps a night; on every tick, a line on the keys' place before the dealer: what lies
// within 8 mm (5 + 3) of the keys' outline laid at the usual place, and, while a place is kept (keys_lost to
// the way's begin), at the kept place. Prints only. No src line changed.
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { takenPoint } from "../src/scenes/table/keysend";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { halfOf, isFlat } from "../src/scenes/table/things";

const DEALER = config.game.dealer as ManName;
const SEEDS = (process.env.ZZ_SEEDS ?? "14,11,13,12,7,3").split(",").map(Number);
const USUAL: [number, number] = [-0.08298, -0.45951];
const NEAR_M = 0.008;
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(2) : "none");
type Row = { id: string; kind: string; cls: string; ticks: number; first: number; last: number; least: number; inKept: number };
// The three classes: standing (at rest, not flat, or flat with its top 4 mm or more over the felt), thin (at rest, flat, top under 4 mm), going (on a way or in the air).
const classOf = (t: Thing): string => {
  if (t.data.path === true || t.where === "air") return "going";
  if (t.where !== "table" || t.heldBy !== null) return "";
  return !isFlat(t) || t.p[1] + halfOf(t) - TABLE.feltY >= 0.004 ? "standing" : "thin";
};

describe("zz keysline", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: what lies at the keys' place, tick by tick`, async () => {
      await readTheList();
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const point = takenPoint(DEALER);
      const rows = new Map<string, Row>();
      const ticksBy: Record<string, number> = { standing: 0, thin: 0, going: 0 };
      const keptBy: Record<string, number> = { standing: 0, thin: 0, going: 0 };
      let lyingTicks = 0, keptTicks = 0, lost = -1, begun = -1, keptAt: [number, number] | null = null, keptMoved = 0, endAt: [number, number] | null = null, endUnder = NaN;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        n.engine.step(1);
        const list = world.things.list;
        const keys = list.find((t) => t && t.kind === "keys");
        if (!keys) continue;
        const kept = typeof keys.data.takeX === "number" && typeof keys.data.takeZ === "number" ? ([keys.data.takeX, keys.data.takeZ] as [number, number]) : null;
        if (kept && lost < 0) lost = world.tick;
        if (kept && keptAt && Math.hypot(kept[0] - keptAt[0], kept[1] - keptAt[1]) > 1e-9) keptMoved++;
        if (kept) keptAt = kept;
        if (begun < 0 && lost >= 0 && keys.data.path === true) begun = world.tick;
        if (begun >= 0) { if (keys.data.path !== true && !endAt) { endAt = [keys.p[0], keys.p[2]]; endUnder = keys.p[1] - halfOf(keys) - TABLE.feltY; } continue; }
        // The keys as they lie, on the table, on no way, in no hand: their outline is laid at the place.
        if (keys.where !== "table" || keys.data.path === true || keys.heldBy !== null) continue;
        lyingTicks++;
        if (kept) keptTicks++;
        const at = kept ?? USUAL;
        let own: ReturnType<typeof footprintOf> | null = null;
        const seen: Record<string, boolean> = {};
        for (const t of list) {
          if (!t || t === keys) continue;
          if (Math.abs(t.p[0] - at[0]) > 0.25 || Math.abs(t.p[2] - at[1]) > 0.25) continue;
          const cls = classOf(t);
          if (!cls) continue;
          own ??= footprintOf({ ...keys, p: [at[0], keys.p[1], at[1]] } as Thing);
          const g = gapBetween(own, footprintOf(t));
          if (!(g < NEAR_M)) continue;
          const key = `${t.id}|${cls}`;
          const r = rows.get(key) ?? { id: t.id, kind: t.kind, cls, ticks: 0, first: world.tick, last: world.tick, least: Infinity, inKept: 0 };
          r.ticks++; r.last = world.tick; r.least = Math.min(r.least, g); if (kept) r.inKept++;
          rows.set(key, r);
          if (!seen[cls]) { seen[cls] = true; ticksBy[cls]!++; if (kept) keptBy[cls]!++; }
        }
      }
      console.log(`ZZL seed ${seed}: night over ${String(world.game.over)} on world tick ${world.tick}; his point (${mm(point[0])}, ${mm(point[1])}); keys lying on ${lyingTicks} ticks read; a place kept from world tick ${lost} on ${keptTicks} ticks read, at ${keptAt ? `(${mm(keptAt[0])}, ${mm(keptAt[1])})` : "none"}, changed on ${keptMoved} ticks; the way begun on ${begun}; the keys end at ${endAt ? `(${mm(endAt[0])}, ${mm(endAt[1])}), under side ${mm(endUnder)} mm over the felt` : "not seen"}`);
      console.log(`ZZL seed ${seed}: ticks with a thing under 8 mm of the keys' outline at the place: WHILE KEPT standing ${keptBy.standing}, thin ${keptBy.thin}, going ${keptBy.going}; ALL TICKS READ (the usual place when none is kept) standing ${ticksBy.standing}, thin ${ticksBy.thin}, going ${ticksBy.going}`);
      const all = [...rows.values()].sort((a, b) => b.ticks - a.ticks);
      const byKind: Record<string, { things: number; ticks: number; least: number; kept: number }> = {};
      for (const r of all) { const k = `${r.cls} ${r.kind}`; const b = (byKind[k] ??= { things: 0, ticks: 0, least: Infinity, kept: 0 }); b.things++; b.ticks += r.ticks; b.least = Math.min(b.least, r.least); b.kept += r.inKept; }
      for (const [k, b] of Object.entries(byKind)) console.log(`ZZK seed ${seed}: ${k}: ${b.things} things, ${b.ticks} thing-ticks, least ${mm(b.least)} mm, while kept ${b.kept} thing-ticks`);
      for (const r of all.filter((x) => x.cls === "standing").slice(0, 8)) console.log(`ZZT seed ${seed}: standing ${r.id} (${r.kind}): ${r.ticks} ticks, ${r.first} to ${r.last}, least ${mm(r.least)} mm, while kept ${r.inKept}`);
      for (const r of all.filter((x) => x.inKept > 0 && x.cls !== "standing").slice(0, 8)) console.log(`ZZT seed ${seed}: while kept, ${r.cls} ${r.id} (${r.kind}): ${r.inKept} ticks, least ${mm(r.least)} mm`);
      console.log(`ZZL seed ${seed} done. Headset: UNKNOWN.`);
      expect(world.tick).toBeGreaterThan(0);
    }, 240000);
  }
});
