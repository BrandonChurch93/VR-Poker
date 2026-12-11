// A reading probe, not a test of the repo (B6247 (3)): seed 14 stepped as tests/table.keysask steps a night; on world
// tick 29,476 one stack lying alone on the felt is set down at the keys' kept place; prints only. No src line changed.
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

describe("zz pile", () => {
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
    for (let i = 0; i < 400_000 && !world.game.over && (begun < 0 || world.tick < begun + 400); i++) {
      n.engine.step(1);
      const things = world.things;
      const keys = things.list.find((t) => t && t.kind === "keys")!;
      const kept = typeof keys.data.takeX === "number" && typeof keys.data.takeZ === "number" ? ([keys.data.takeX, keys.data.takeZ] as [number, number]) : null;
      if (kept && K && (Math.abs(kept[0] - K[0]) > 1e-9 || Math.abs(kept[1] - K[1]) > 1e-9)) { keptChanged++; console.log(`ZZP world tick ${world.tick}: the kept place changed to (${mm(kept[0])}, ${mm(kept[1])})`); }
      if (kept) K = K ?? kept;
      if (world.tick === 29476 && kept && !pile) {
        const lying = things.list.filter((t) => t && t.id.startsWith("stack") && isFlat(t) && t.where === "table" && t.data.path !== true && t.heldBy === null && 2 * halfOf(t) >= 0.004 && Math.abs(t.p[1] - halfOf(t) - TABLE.feltY) < 0.001);
        const alone = lying.filter((t) => !things.list.some((o) => o && o !== t && o.where === "table" && Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) < 0.04 && o.p[1] > t.p[1] + 0.001));
        alone.sort((a, b) => Math.hypot(b.p[0] - kept[0], b.p[2] - kept[1]) - Math.hypot(a.p[0] - kept[0], a.p[2] - kept[1]));
        console.log(`ZZP world tick ${world.tick}: K (${mm(kept[0])}, ${mm(kept[1])}), ${mm(Math.hypot(kept[0] - point[0], kept[1] - point[1]))} mm from his point; stacks lying on the felt ${lying.length}, alone ${alone.length}`);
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
      if (pile && begun > 0 && (world.tick - begun) % 50 === 0 && world.tick > begun) {
        console.log(`ZZP world tick ${world.tick} (${world.tick - begun} after): keys ${at(keys)}, where ${keys.where}, path ${String(keys.data.path)}, owner ${String(keys.owner)}; the stack ${at(pile)}, ${mm(Math.hypot(pile.p[0] - put[0], pile.p[2] - put[1]))} mm from where it was put; outline to outline ${mm(gapBetween(footprintOf(keys), footprintOf(pile)))} mm; keys ${mm(Math.hypot(keys.p[0] - put[0], keys.p[2] - put[1]))} mm from K`);
      }
    }
    console.log(`ZZP ended on world tick ${world.tick}, the way begun ${begun}, a pile ${pile ? pile.id : "none"}. Headset: UNKNOWN.`);
    expect(world.tick).toBeGreaterThanOrEqual(29476);
  }, 120000);
});
