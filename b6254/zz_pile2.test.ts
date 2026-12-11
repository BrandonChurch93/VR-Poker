// A reading probe, not a test of the repo (B6254 (2)): seed 14 stepped as tests/table.keysask steps a night; on world
// tick 29,476 the top stack of a pile is set down on the felt at the keys' kept place; prints only. No src line changed.
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { takenPoint } from "../src/scenes/table/keysend";
import { freePlaceNear } from "../src/scenes/table/queries";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M, TABLE } from "../src/scenes/table/layout";
import { halfOf, isFlat } from "../src/scenes/table/things";

const DEALER = config.game.dealer as ManName;
const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(2) : "none");
const at = (t: Thing) => `(${mm(t.p[0])}, ${mm(t.p[2])}) mm, ${mm(t.p[1] - halfOf(t) - TABLE.feltY)} mm under side over the felt`;

describe("zz pile2", () => {
  it("seed 14: a made-up stack at the keys' kept place before the way begins", async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 14, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const point = takenPoint(DEALER);
    let pile: Thing | null = null;
    let put: [number, number] = [0, 0];
    let K: [number, number] | null = null;
    let begun = -1;
    let keptChanged = 0;
    let lastK: [number, number, number] | null = null;
    let lastS: [number, number, number] | null = null;
    let bigK = 0; let bigKTick = -1; let bigS = 0; let done = -1;
    for (let i = 0; i < 400_000 && !world.game.over && (begun < 0 || world.tick < begun + 1500); i++) {
      n.engine.step(1);
      const things = world.things;
      const keys = things.list.find((t) => t && t.kind === "keys")!;
      const kept = typeof keys.data.takeX === "number" && typeof keys.data.takeZ === "number" ? ([keys.data.takeX, keys.data.takeZ] as [number, number]) : null;
      if (kept && K && (Math.abs(kept[0] - K[0]) > 1e-9 || Math.abs(kept[1] - K[1]) > 1e-9)) { keptChanged++; console.log(`ZZP world tick ${world.tick}: the kept place changed to (${mm(kept[0])}, ${mm(kept[1])})`); }
      if (kept) K = K ?? kept;
      if (world.tick === 29476 && kept && !pile) {
        const tops = things.list.filter((t) => t && t.id.startsWith("stack") && isFlat(t) && t.where === "table" && t.data.path !== true && t.heldBy === null && !things.list.some((o) => o && o !== t && (o.where === "table" || o.where === "air") && Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) < 0.02 && o.p[1] > t.p[1] + 0.0005));
        const lying = tops.filter((t) => t.p[1] - halfOf(t) - TABLE.feltY > 0.001);
        const thick = lying.filter((t) => 2 * halfOf(t) >= 0.004);
        const alone = thick.length > 0 ? thick : lying.length > 0 ? lying : tops;
        alone.sort((a, b) => Math.hypot(b.p[0] - kept[0], b.p[2] - kept[1]) - Math.hypot(a.p[0] - kept[0], a.p[2] - kept[1]) || (a.id < b.id ? -1 : 1));
        console.log(`ZZP world tick ${world.tick}: K (${mm(kept[0])}, ${mm(kept[1])}), ${mm(Math.hypot(kept[0] - point[0], kept[1] - point[1]))} mm from his point; stacks with nothing over them ${tops.length}, of them on a pile (under side over 1 mm up) ${lying.length}, of those 4 mm high or more ${thick.length}`);
        if (alone.length > 0) {
          pile = alone[0]!;
          console.log(`ZZP the stack made up as the pile: ${pile.id}, kind ${pile.kind}, owner ${String(pile.owner)}, ${mm(2 * halfOf(pile))} mm high, it lay at ${at(pile)}, asleep ${String(pile.asleep)}, data ${JSON.stringify(pile.data).slice(0, 300)}`);
          pile.p[0] = kept[0];
          pile.p[2] = kept[1];
          pile.p[1] = TABLE.feltY + halfOf(pile);
          pile.v[0] = 0; pile.v[1] = 0; pile.v[2] = 0;
          put = [kept[0], kept[1]];
          const own = footprintOf({ ...keys, p: [kept[0], keys.p[1], kept[1]] } as Thing);
          console.log(`ZZP set down at K: the keys' outline at K to the stack's outline ${mm(gapBetween(own, footprintOf(pile)))} mm`);
        }
      }
      if (pile && world.tick >= 29476 && world.tick <= 29483) {
        const was = keys.owner;
        let again: [number, number] | null = null;
        if (kept) { keys.owner = null; again = freePlaceNear(things, keys.id, point, REST_CLEAR_M); keys.owner = was; }
        console.log(`ZZP world tick ${world.tick}: kept ${kept ? `(${mm(kept[0])}, ${mm(kept[1])})` : "none"}; an ask made afresh ${again ? `(${mm(again[0])}, ${mm(again[1])}), ${mm(Math.hypot(again[0] - point[0], again[1] - point[1]))} mm from his point, ${mm(Math.hypot(again[0] - put[0], again[1] - put[1]))} mm from K` : "not made or none"}; keys ${at(keys)}, path ${String(keys.data.path)}, owner ${String(keys.owner)}; the stack ${at(pile)}, ${mm(Math.hypot(pile.p[0] - put[0], pile.p[2] - put[1]))} mm from where it was put`);
      }
      if (begun < 0 && K && keys.data.path === true) {
        begun = world.tick;
        const d = keys.data as Record<string, unknown>;
        console.log(`ZZP the way seen begun on world tick ${world.tick}: to (${mm(Number(d.toX))}, ${mm(Number(d.toZ))}), ${mm(Math.hypot(Number(d.toX) - K[0], Number(d.toZ) - K[1]))} mm from K; the kept place changed on ${keptChanged} ticks`);
      }
      if (pile && begun > 0) {
        if (lastK) { const s = Math.hypot(keys.p[0] - lastK[0], keys.p[1] - lastK[1], keys.p[2] - lastK[2]); if (s > bigK) { bigK = s; bigKTick = world.tick; } }
        if (lastS) bigS = Math.max(bigS, Math.hypot(pile.p[0] - lastS[0], pile.p[1] - lastS[1], pile.p[2] - lastS[2]));
        if (done < 0 && keys.data.path !== true && world.tick > begun) { done = world.tick; console.log(`ZZP the way seen ended on world tick ${world.tick} (${world.tick - begun} after): keys ${at(keys)}, where ${keys.where}, on ${String(keys.data.on)}, asleep ${String(keys.asleep)}; largest step of the keys ${mm(bigK)} mm on world tick ${bigKTick}, of the stack ${mm(bigS)} mm`); }
      }
      if (pile) { lastK = [keys.p[0], keys.p[1], keys.p[2]]; lastS = [pile.p[0], pile.p[1], pile.p[2]]; }
      if (pile && begun > 0 && world.tick > begun && ((world.tick - begun) % (done < 0 ? 10 : 250) === 0 || world.tick === done)) {
        console.log(`ZZP world tick ${world.tick} (${world.tick - begun} after): keys ${at(keys)}, where ${keys.where}, path ${String(keys.data.path)}, owner ${String(keys.owner)}; the stack ${at(pile)}, ${mm(Math.hypot(pile.p[0] - put[0], pile.p[2] - put[1]))} mm from where it was put; outline to outline ${mm(gapBetween(footprintOf(keys), footprintOf(pile)))} mm; keys ${mm(Math.hypot(keys.p[0] - put[0], keys.p[2] - put[1]))} mm from K`);
      }
    }
    console.log(`ZZP ended on world tick ${world.tick}, night over ${String(world.game.over)}, the way begun ${begun}, ended ${done}, a pile ${pile ? pile.id : "none"}; the kept place changed on ${keptChanged} ticks; largest step of the keys ${mm(bigK)} mm on world tick ${bigKTick}, of the stack ${mm(bigS)} mm. Headset: UNKNOWN.`);
    expect(world.tick).toBeGreaterThanOrEqual(29476);
  }, 120000);
});
