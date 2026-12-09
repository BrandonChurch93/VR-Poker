// THE GLASSES' WALLS AS ONE SHAPE DRAW THE SAME PICTURE AS EACH WALL BY ITSELF (the lead's B4266 (1), Dec 8, 2026:
// "Write the measure as a row (0 px differ between A and B in each of the four groups, at the drawn size)").
//
// The walls' one shape (src/shop/roughthing.ts, tests/shop.onewalls.test.ts) is drawn at ONE place in the order of
// the frame's see-through shapes, where each wall took its own. This file reads what that does to the picture in
// the night tests/shop.alldraws.browser counts (the preset shop.flare, a bottle rocket and four glasses bought at
// ticks 40 to 120, the flare struck at tick 1500), on the rough tier at 1360 by 765, in the four groups of the
// sheet the blind readers were sent (the clerk's m315):
//
//   G1  from the seat (the view room.v1), tick 1498, before the flare is struck
//   G2  from the seat, tick 1620, the flare lit
//   G3  the player's eyes, tick 1498
//   G4  the player's eyes, tick 1620
//
// Each is drawn twice, on a page asked `?shopOneWalls=off` (every wall by itself) and on a page asked
// `?shopOneWalls=one`, and the two stills are compared px for px at the size they were drawn: over the whole frame,
// and over the sheet's crop (x 760 to 999, y 470 to 699), where the two glasses in view stand.
//
// WHAT IT DOES NOT READ: a view in which one of the shop's glasses is seen through another. None of the four has one.
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset).
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { usePress } from "../src/shop/gags";
import { WALL_SHAPE_NAME } from "../src/shop/roughthing";

const PRESET = "shop.flare";
const LAST_TICK = 1900;
const STRIKE_TICK = 1500;
const BOUGHT = ["bottle_rocket", "glass", "glass", "glass", "glass"] as const;
const SCRIPT = [
  ...BOUGHT.map((id, i) => ({ tick: 40 + i * 20, presses: [`shop.buy:${id}`] })),
  { tick: STRIKE_TICK, presses: [usePress({ item: "flare", kind: "strike" })] },
];
const WIDTH = 1360;
const HEIGHT = 765;
const GROUPS = [
  { name: "G1", view: "room.v1", tick: 1498, what: "from the seat, before the flare is struck" },
  { name: "G2", view: "room.v1", tick: 1620, what: "from the seat, the flare lit" },
  { name: "G3", view: "eyes", tick: 1498, what: "the player's eyes, before the flare is struck" },
  { name: "G4", view: "eyes", tick: 1620, what: "the player's eyes, the flare lit" },
] as const;
/** The sheet's crop: the two glasses in view. */
const CROP = { x0: 760, y0: 470, x1: 1000, y1: 700 } as const;

interface Drawn {
  urls: Record<string, string>;
  calls: Record<string, number>;
  /** The walls' one shape: whether it is there and seen, and how many walls and triangles it holds. */
  shape: { there: boolean; seen: boolean; things: number; triangles: number };
  /** How many glasses' own see-through walls are drawn by themselves, and how many glasses are in the room. */
  ownWalls: number;
  glasses: number;
  /** Against the stills handed in: the px that differ, group by group. */
  differ: Record<string, { whole: number; crop: number; most: number; w: number; h: number }>;
}

const drawn = async (walls: "off" | "one", against: Record<string, string> | null): Promise<Drawn> => {
  const { page, close } = await openPage({ width: WIDTH, height: HEIGHT, tier: "rough", seed: config.seed, query: { preset: PRESET, shopOneWalls: walls } });
  try {
    return (await page.evaluate(
      async ({ preset, script, lastTick, groups, ticksAFrame, against, crop, shapeName }: { preset: string; script: { tick: number; presses: string[] }[]; lastTick: number; groups: { name: string; view: string; tick: number }[]; ticksAFrame: number; against: Record<string, string> | null; crop: { x0: number; y0: number; x1: number; y1: number }; shapeName: string }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset, script, ticks: lastTick });
        await v.loadTake(made.text);
        const urls: Record<string, string> = {};
        const calls: Record<string, number> = {};
        for (const g of groups) {
          urls[g.name] = await v.still(g.view, g.tick / ticksAFrame);
          calls[g.name] = v.stats().calls as number;
        }
        let scene = w.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const shape = scene.getObjectByName(shapeName);
        const seen = (o: any): boolean => {
          for (let p = o; p; p = p.parent) if (!p.visible) return false;
          return true;
        };
        let ownWalls = 0;
        let glasses = 0;
        scene.traverse((o: any) => {
          if (o.name !== "shop.prop.glass") return;
          glasses += 1;
          o.traverse((m: any) => {
            if (m.isMesh && m.material && m.material.transparent && seen(m)) ownWalls += 1;
          });
        });
        const pixels = async (url: string): Promise<{ w: number; h: number; d: Uint8ClampedArray }> => {
          const img = new Image();
          img.src = url;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const g = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
          g.drawImage(img, 0, 0);
          return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };
        };
        const differ: Record<string, { whole: number; crop: number; most: number; w: number; h: number }> = {};
        if (against) {
          for (const g of groups) {
            const a = await pixels(against[g.name]);
            const b = await pixels(urls[g.name]);
            let whole = a.w === b.w && a.h === b.h ? 0 : a.w * a.h;
            let inCrop = 0;
            let most = 0;
            if (a.w === b.w && a.h === b.h) {
              for (let y = 0; y < a.h; y++) {
                for (let x = 0; x < a.w; x++) {
                  const i = (y * a.w + x) * 4;
                  const d = Math.max(Math.abs(a.d[i] - b.d[i]), Math.abs(a.d[i + 1] - b.d[i + 1]), Math.abs(a.d[i + 2] - b.d[i + 2]));
                  if (d === 0) continue;
                  whole += 1;
                  if (d > most) most = d;
                  if (x >= crop.x0 && x < crop.x1 && y >= crop.y0 && y < crop.y1) inCrop += 1;
                }
              }
            }
            differ[g.name] = { whole, crop: inCrop, most, w: b.w, h: b.h };
          }
        }
        return { urls, calls, shape: { there: !!shape, seen: !!shape && seen(shape), things: shape ? shape.userData.things : 0, triangles: shape ? shape.userData.triangles : 0 }, ownWalls, glasses, differ };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { preset: PRESET, script: SCRIPT, lastTick: LAST_TICK, groups: GROUPS.map((g) => ({ name: g.name, view: g.view, tick: g.tick })), ticksAFrame: config.clock.tickHz / config.clock.captureFps, against, crop: CROP, shapeName: WALL_SHAPE_NAME },
    )) as Drawn;
  } finally {
    await close();
  }
};

describe("the glasses' walls as one shape against each wall by itself, px for px on the rough tier (B4266 (1))", () => {
  let off: Drawn;
  let one: Drawn;
  beforeAll(async () => {
    off = await drawn("off", null);
    one = await drawn("one", off.urls);
    for (const g of GROUPS) {
      const d = one.differ[g.name];
      console.log(`MEASURED rough ${d.w}x${d.h}, ${PRESET} with ${BOUGHT.join(", ")} bought and the flare struck at ${STRIKE_TICK}, ${g.name} (${g.what}; view ${g.view}, tick ${g.tick}): ${d.whole} px differ of ${d.w * d.h} between each wall by itself and the walls as one shape (the most in a channel ${d.most}); in the sheet's crop ${d.crop} of ${(CROP.x1 - CROP.x0) * (CROP.y1 - CROP.y0)}; the frame's draws ${off.calls[g.name]} and ${one.calls[g.name]}`);
    }
  }, 240_000);

  it("the two drawings are two: asked off there is no walls' shape and each of the four glasses' walls is drawn by itself; asked one the shape holds the four walls, none is drawn by itself, and every frame has fewer draws", () => {
    expect([off.glasses, one.glasses]).toEqual([4, 4]);
    expect(off.shape.there, "asked off: the walls' one shape").toBe(false);
    expect(off.ownWalls, "asked off: walls drawn by themselves").toBe(4);
    expect(one.shape, "asked one: the walls' one shape").toEqual({ there: true, seen: true, things: 4, triangles: 160 });
    expect(one.ownWalls, "asked one: walls drawn by themselves").toBe(0);
    for (const g of GROUPS) expect(one.calls[g.name], `${g.name}: the frame's draws with the one shape, against ${off.calls[g.name]} without`).toBeLessThan(off.calls[g.name]);
  });
  for (const g of GROUPS) {
    it(`${g.name}, ${g.what}: 0 px differ between each wall by itself and the walls as one shape, at the drawn size`, () => {
      const d = one.differ[g.name];
      expect([d.w, d.h]).toEqual([WIDTH, HEIGHT]);
      expect(d.whole, `${g.name}: px that differ in the whole frame (the most in a channel ${d.most})`).toBe(0);
      expect(d.crop, `${g.name}: px that differ in the sheet's crop`).toBe(0);
    });
  }
});
