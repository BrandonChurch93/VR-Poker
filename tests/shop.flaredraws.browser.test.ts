// THE STRUCK FLARE'S DRAWS ON THE ROUGH TIER, COUNTED BY THE RENDERER (the lead's B4000 (2a), Dec 8, 2026).
//
// The rough frame has a cap of 100 draws and the shop a share of 10 of them (config/showcase.json, budgets.rough:
// drawCalls, shares.shop.draws). The road flare is a bought thing that burns for 20 seconds and smokes after;
// each of its sparks, puffs and sheets of haze was a shape and a draw of its own. This file opens the page in the
// real browser on the rough tier, has the flare struck (the take gag.use.flare.strike: struck at tick 350, it
// burns to tick 1550), and at ticks 380, 670, 950, 1550 and 1800 draws the frame from the seat (room.v1) and
// reads the renderer's own count of draws.
//
// HOW IT COUNTS, as the shop's print of Dec 8, 2026 counted (Mail 82):
//   the frame's draws  = the renderer's count of the frame, less the frame's own (the count of the same frame
//                        drawn with no shape of the game seen: what the page draws to put the picture up);
//   the shop's draws   = the renderer's count of the frame, less its count of the same frame drawn with every
//                        shape under a group whose name starts "shop." not seen.
// Both passes are in the renderer's count: the main pass and the lamp's shadow pass.
//
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset), at 320 by 180: the
// renderer's draws of a frame do not move with its size (tests/join.drawlines says so with its numbers).
// No bar is made here: 100 and 10 are read from config/showcase.json.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

const TAKE = "gag.use.flare.strike";
/** The ticks the lead named (B4000, 2a). A still is asked for by its frame: two ticks a frame. */
const TICKS = [380, 670, 950, 1550, 1800] as const;
const FRAME_CAP = config.budgets.rough.drawCalls;
const SHOP_SHARE = config.budgets.rough.shares.shop.draws;

interface Counted { tick: number; renderer: number; framesOwn: number; withoutShop: number; frame: number; shop: number; shopShapes: number; flare: number }

describe("the struck flare on the rough tier: the shop's draws and the frame's, by the renderer's count (B4000 (2a))", () => {
  let counted: Counted[] = [];
  let closePage: (() => Promise<void>) | undefined;
  beforeAll(async () => {
    const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: TAKE } });
    closePage = close;
    counted = (await page.evaluate(
      async ({ seed, take, ticks, ticksAFrame }: { seed: number; take: string; ticks: number[]; ticksAFrame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset: take, seed });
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
          const all: { o: any; mask: number; shop: boolean; flare: boolean }[] = [];
          const walk = (o: any, path: string[], seen: boolean): void => {
            const here = seen && o.visible;
            const p = [...path, String(o.name ?? "")];
            if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) all.push({ o, mask: o.layers.mask, shop: p.some((x) => x.startsWith("shop.")), flare: p.some((x) => x.startsWith("shop.flare")) });
            for (const c of o.children) walk(c, p, here);
          };
          for (const c of game.children) walk(c, [], game.visible);
          const draws = (keep: (s: { shop: boolean }) => boolean): number => {
            for (const s of all) s.o.layers.mask = keep(s) ? s.mask : 0;
            v.still(VIEW, frame);
            return v.stats().calls as number;
          };
          const renderer = draws(() => true);
          const withoutShop = draws((s) => !s.shop);
          const framesOwn = draws(() => false);
          draws(() => true);
          out.push({ tick, renderer, framesOwn, withoutShop, frame: renderer - framesOwn, shop: renderer - withoutShop, shopShapes: all.filter((s) => s.shop).length, flare: all.filter((s) => s.flare).length });
        }
        return out;
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, ticks: [...TICKS], ticksAFrame: config.clock.tickHz / config.clock.captureFps },
    )) as Counted[];
    for (const c of counted) console.log(`MEASURED rough 320x180, ${TAKE}, tick ${c.tick}: the renderer counts ${c.renderer} draws (the frame's own ${c.framesOwn}, without the shop's shapes ${c.withoutShop}); the frame ${c.frame} against ${FRAME_CAP}, the shop ${c.shop} against ${SHOP_SHARE}; the shop's shapes seen ${c.shopShapes}, of them the flare's ${c.flare}`);
  }, 240_000);
  afterAll(async () => { await closePage?.(); });

  it("the five ticks were counted, and the flare is drawn at each", () => {
    expect(counted.map((c) => c.tick)).toEqual([...TICKS]);
    for (const c of counted) expect(c.flare, `tick ${c.tick}: no shape of the flare is seen`).toBeGreaterThan(0);
  });
  for (const tick of TICKS) {
    it(`tick ${tick}: the shop draws no more than its share of ${SHOP_SHARE}`, () => {
      const c = counted.find((x) => x.tick === tick) as Counted;
      expect(c.shop, `tick ${tick}: the shop's draws`).toBeLessThanOrEqual(SHOP_SHARE);
    });
    it(`tick ${tick}: the frame draws no more than its cap of ${FRAME_CAP}`, () => {
      const c = counted.find((x) => x.tick === tick) as Counted;
      expect(c.frame, `tick ${tick}: the frame's draws`).toBeLessThanOrEqual(FRAME_CAP);
    });
  }
});
