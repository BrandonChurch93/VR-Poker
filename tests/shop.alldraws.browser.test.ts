// THE SHOP'S DRAWS ON THE ROUGH TIER WITH ITS THINGS OUT, COUNTED BY THE RENDERER (the lead's B4147 (2b), Dec 8, 2026).
//
// The rough frame has a cap of 100 draws and the shop a share of 10 of them (config/showcase.json, budgets.rough:
// drawCalls, shares.shop.draws). tests/shop.flaredraws.browser reads the struck flare alone. This file reads a
// night in which the shop's things that cost draws are out together, as the shop's print of Dec 8, 2026 had them
// (the take the print called w6): on the preset shop.flare a bottle rocket and four glasses are bought (ticks 40
// to 120), the flare is struck at tick 1500 and the rocket is launched at tick 1560. At ticks 1498, 1520, 1580,
// 1620 and 1700 the frame is drawn on the rough tier and the renderer's own count of draws is read, twice:
//
//   FROM THE SEAT: the view room.v1, as the player sits. What is outside the view is not drawn.
//   AT THE BOUND:  the same view with no shape of the shop's left out for being outside the view (frustumCulled
//                  off on the shop's shapes alone). The player's head turns in the headset; this is the most the
//                  shop can draw at that tick whichever way he looks.
//
// HOW IT COUNTS, as tests/shop.flaredraws.browser counts:
//   the shop's draws = the renderer's count of the frame, less its count of the same frame drawn with every
//                      shape under a group whose name starts "shop." not seen.
// Both passes are in the renderer's count: the main pass and the lamp's shadow pass.
//
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset), at 320 by 180.
// No bar is made here: 10 is read from config/showcase.json.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { usePress } from "../src/shop/gags";

const PRESET = "shop.flare";
const LAST_TICK = 1900;
const STRIKE_TICK = 1500;
const LAUNCH_TICK = 1560;
/** What is bought, in order, 20 ticks apart from tick 40. */
const BOUGHT = ["bottle_rocket", "glass", "glass", "glass", "glass"] as const;
const SCRIPT = [
  ...BOUGHT.map((id, i) => ({ tick: 40 + i * 20, presses: [`shop.buy:${id}`] })),
  { tick: STRIKE_TICK, presses: [usePress({ item: "flare", kind: "strike" })] },
  { tick: LAUNCH_TICK, presses: [usePress({ item: "bottle_rocket", kind: "launch" })] },
];
const TICKS = [1498, 1520, 1580, 1620, 1700] as const;
const SHOP_SHARE = config.budgets.rough.shares.shop.draws;

interface Counted { tick: number; seat: number; bound: number; bought: string[]; flareLit: boolean; each: Record<string, string> }

describe("the shop's things out together on the rough tier: the shop's draws from the seat and at the bound, by the renderer's count (B4147 (2b))", () => {
  let counted: Counted[] = [];
  let closePage: (() => Promise<void>) | undefined;
  beforeAll(async () => {
    const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: PRESET } });
    closePage = close;
    counted = (await page.evaluate(
      async ({ preset, script, lastTick, ticks, ticksAFrame }: { preset: string; script: { tick: number; presses: string[] }[]; lastTick: number; ticks: number[]; ticksAFrame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset, script, ticks: lastTick });
        await v.loadTake(made.text);
        const VIEW = "room.v1";
        v.still(VIEW, ticks[0] / ticksAFrame);
        let scene = w.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const game = scene.getObjectByName("the game");
        const out: any[] = [];
        for (const tick of ticks) {
          const frame = tick / ticksAFrame;
          v.still(VIEW, frame);
          const world = v.state();
          const all: { o: any; mask: number; culled: boolean; shop: boolean; path: string }[] = [];
          const walk = (o: any, path: string[], seen: boolean): void => {
            const here = seen && o.visible;
            const p = [...path, String(o.name ?? "")];
            if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) all.push({ o, mask: o.layers.mask, culled: o.frustumCulled, shop: p.some((x) => x.startsWith("shop.")), path: p.filter((x) => x.startsWith("shop.")).slice(1).join(" > ") });
            for (const c of o.children) walk(c, p, here);
          };
          for (const c of game.children) walk(c, [], game.visible);
          const draws = (keep: (s: { shop: boolean }) => boolean): number => {
            for (const s of all) s.o.layers.mask = keep(s) ? s.mask : 0;
            v.still(VIEW, frame);
            return v.stats().calls as number;
          };
          const withoutShop = draws((s) => !s.shop);
          const seat = draws(() => true) - withoutShop;
          for (const s of all) if (s.shop) s.o.frustumCulled = false;
          const bound = draws(() => true) - withoutShop;
          const each: Record<string, string> = {};
          for (const s of all) {
            if (!s.shop) continue;
            if (each[s.path] !== undefined) { each[s.path] += "+"; continue; }
            each[s.path] = String(draws((x) => !x.shop || x === s) - withoutShop);
          }
          for (const s of all) s.o.frustumCulled = s.culled;
          draws(() => true);
          out.push({
            tick, seat, bound, each,
            bought: (world.things.list as any[]).filter((t) => t.data && t.data.bought && t.where !== "away").map((t) => String(t.kind)),
            flareLit: !!world.shop.flare && tick >= world.shop.flare.since && tick < world.shop.flare.until,
          });
        }
        return out;
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { preset: PRESET, script: SCRIPT, lastTick: LAST_TICK, ticks: [...TICKS], ticksAFrame: config.clock.tickHz / config.clock.captureFps },
    )) as Counted[];
    for (const c of counted) console.log(`MEASURED rough 320x180, ${PRESET} with ${BOUGHT.join(", ")} bought, the flare struck at ${STRIKE_TICK} and the rocket launched at ${LAUNCH_TICK}, tick ${c.tick}: the shop draws ${c.seat} from the seat and ${c.bound} at the bound, against ${SHOP_SHARE}; bought things in the room: ${c.bought.join(", ")}; each of the shop's shapes drawn alone at the bound (a + is one more shape of the same name): ${JSON.stringify(c.each)}`);
  }, 240_000);
  afterAll(async () => { await closePage?.(); });

  it("the five ticks were counted; the rocket and the four glasses are in the room before the strike, and the flare is lit after it", () => {
    expect(counted.map((c) => c.tick)).toEqual([...TICKS]);
    const first = counted[0];
    expect(first.bought.filter((k) => k === "glass").length, "glasses in the room at the first tick").toBe(4);
    expect(first.bought.filter((k) => k === "bottle_rocket").length, "rockets in the room at the first tick").toBe(1);
    expect(first.flareLit, "the flare is lit before it is struck").toBe(false);
    expect(counted[1].flareLit, `the flare is not lit at tick ${TICKS[1]}`).toBe(true);
  });
  for (const tick of TICKS) {
    it(`tick ${tick}, from the seat: the shop draws no more than its share of ${SHOP_SHARE}`, () => {
      const c = counted.find((x) => x.tick === tick) as Counted;
      expect(c.seat, `tick ${tick}: the shop's draws from the seat; each shape ${JSON.stringify(c.each)}`).toBeLessThanOrEqual(SHOP_SHARE);
    });
    it(`tick ${tick}, at the bound: the shop draws no more than its share of ${SHOP_SHARE}`, () => {
      const c = counted.find((x) => x.tick === tick) as Counted;
      expect(c.bound, `tick ${tick}: the shop's draws at the bound; each shape ${JSON.stringify(c.each)}`).toBeLessThanOrEqual(SHOP_SHARE);
    });
  }
});
