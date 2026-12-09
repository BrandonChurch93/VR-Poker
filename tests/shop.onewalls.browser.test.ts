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
// THE PAIR (the lead's B4287 (2), B4322 (4)). None of the four groups has a view in which one of the shop's glasses
// is seen through another, and no night of the shop's gives one, so the second half of this file places two: in
// the same take, from tick 1300 on, one resting glass at (0.26, 0.7825, 0.12) and another 0.08 m nearer the head
// (0, 1.2, 0.9) on the line to it over the felt, a glass being 0.078 m across. Drawn from the player's eyes on
// ticks 1498 and 1620, in both orders (the later-bought glass the nearer, and the earlier-bought), each wall by
// itself against the walls' shape: 0 px may differ. Before the layers the one shape differed on 693 to 705 px
// (MEASURED Dec 8, 2026, x 826 to 871, y 550 to 571) and two blind readers of two (the clerk's m320) read the far
// glass's filling as lying behind the near wall only where each wall is drawn by itself.
// A 0 here is worth nothing if the pair is not in the picture (the first place tried lay behind the caption's
// box and read 0): the pair's own row says the placed pair changes the picture inside the sheet's crop.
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

/** The pair: two of the bought glasses placed from tick PAIR_FROM so that the far one is seen through the near one. */
const PAIR_FROM = 1300;
const PAIR_FAR = [0.26, 0.7825, 0.12] as const;
const PAIR_HEAD = [0, 1.2, 0.9] as const;
const PAIR_GAP_M = 0.08;
const PAIR_NEAR = ((): readonly [number, number, number] => {
  const dx = PAIR_HEAD[0] - PAIR_FAR[0];
  const dz = PAIR_HEAD[2] - PAIR_FAR[2];
  const l = Math.hypot(dx, dz);
  return [PAIR_FAR[0] + (dx / l) * PAIR_GAP_M, PAIR_FAR[1], PAIR_FAR[2] + (dz / l) * PAIR_GAP_M];
})();
const PAIR_GROUPS = [
  { name: "T1498", view: "eyes", tick: 1498, what: "the player's eyes, before the flare is struck" },
  { name: "T1620", view: "eyes", tick: 1620, what: "the player's eyes, the flare lit" },
] as const;
const PAIR_ORDERS = [
  { name: "the later-bought glass the nearer", near: "bought.4", far: "bought.3" },
  { name: "the earlier-bought glass the nearer", near: "bought.3", far: "bought.4" },
] as const;
interface Pair { near: string; far: string; also?: readonly { id: string; at: readonly number[] }[] }
/** A drawing with, when a pair was asked, how many of the take's lists of things from PAIR_FROM there are and how many places were written in them. */
type Placed = Drawn & { placed: number; slices: number };

const drawn = async (walls: "off" | "one", against: Record<string, string> | null, groups: readonly { name: string; view: string; tick: number }[] = GROUPS, pair: Pair | null = null): Promise<Placed> => {
  const { page, close } = await openPage({ width: WIDTH, height: HEIGHT, tier: "rough", seed: config.seed, query: { preset: PRESET, shopOneWalls: walls } });
  try {
    return (await page.evaluate(
      async ({ preset, script, lastTick, groups, ticksAFrame, against, crop, shapeName, pair }: { pair: { near: string; far: string; nearAt: number[]; farAt: number[]; from: number; also: { id: string; at: number[] }[] } | null; preset: string; script: { tick: number; presses: string[] }[]; lastTick: number; groups: { name: string; view: string; tick: number }[]; ticksAFrame: number; against: Record<string, string> | null; crop: { x0: number; y0: number; x1: number; y1: number }; shapeName: string }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset, script, ticks: lastTick });
        let placed = 0;
        let slices = 0;
        if (pair) {
          const take = JSON.parse(made.text);
          for (const [tick, slice] of take.slices.things) {
            if (tick < pair.from) continue;
            slices += 1;
            for (const thing of slice.list) {
              if (thing.id === pair.near) { thing.p = [...pair.nearAt]; placed += 1; }
              if (thing.id === pair.far) { thing.p = [...pair.farAt]; placed += 1; }
              for (const more of pair.also) if (thing.id === more.id) { thing.p = [...more.at]; placed += 1; }
            }
          }
          await v.loadTake(JSON.stringify(take));
        } else await v.loadTake(made.text);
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
        return { urls, calls, shape: { there: !!shape, seen: !!shape && seen(shape), things: shape ? shape.userData.things : 0, triangles: shape ? shape.userData.triangles : 0 }, ownWalls, glasses, differ, placed, slices };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { preset: PRESET, script: SCRIPT, lastTick: LAST_TICK, groups: groups.map((g) => ({ name: g.name, view: g.view, tick: g.tick })), ticksAFrame: config.clock.tickHz / config.clock.captureFps, against, crop: CROP, shapeName: WALL_SHAPE_NAME, pair: pair ? { near: pair.near, far: pair.far, nearAt: [...PAIR_NEAR], farAt: [...PAIR_FAR], from: PAIR_FROM, also: (pair.also ?? []).map((m) => ({ id: m.id, at: [...m.at] })) } : null },
    )) as Placed;
  } finally {
    await close();
  }
};

/** The four groups with each wall by itself and nothing placed: drawn once for both halves of the file. */
let plain: Promise<Drawn> | null = null;
const plainOff = (): Promise<Drawn> => (plain ??= drawn("off", null));

describe("the glasses' walls as one shape against each wall by itself, px for px on the rough tier (B4266 (1))", () => {
  let off: Drawn;
  let one: Drawn;
  beforeAll(async () => {
    off = await plainOff();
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

describe("one resting glass seen through another from the player's eyes: the walls' shape against each wall by itself, px for px on the rough tier (B4287 (2), B4322 (4))", () => {
  const got: { off: Placed; one: Placed }[] = [];
  beforeAll(async () => {
    const unplaced = await plainOff();
    for (const order of PAIR_ORDERS) {
      const pair = { near: order.near, far: order.far };
      // each wall by itself, read against the same ticks with nothing placed: is the pair in the picture?
      const off = await drawn("off", { T1498: unplaced.urls.G3, T1620: unplaced.urls.G4 }, PAIR_GROUPS, pair);
      const one = await drawn("one", off.urls, PAIR_GROUPS, pair);
      got.push({ off, one });
      for (const g of PAIR_GROUPS) {
        const d = one.differ[g.name];
        const seen = off.differ[g.name];
        console.log(`MEASURED rough ${d.w}x${d.h}, the pair (far glass at ${PAIR_FAR.join(", ")}, near glass at ${PAIR_NEAR.map((n) => n.toFixed(4)).join(", ")}; ${order.name}: near ${order.near}, far ${order.far}), ${g.what} (view ${g.view}, tick ${g.tick}): ${d.whole} px differ of ${d.w * d.h} between each wall by itself and the walls' shape (in the sheet's crop ${d.crop}; the most in a channel ${d.most}); the placed pair against nothing placed, each wall by itself: ${seen.crop} px differ in the crop; frame draws ${off.calls[g.name]} and ${one.calls[g.name]} (tests/shop.onewalls.browser.test.ts)`);
      }
    }
  }, 480_000);

  for (const [i, order] of PAIR_ORDERS.entries()) {
    it(`${order.name}: the two glasses are placed in every list of things the take holds from tick ${PAIR_FROM} and the placed pair is in the picture (it changes the sheet's crop on both ticks)`, () => {
      const { off, one } = got[i];
      expect(off.slices, "the take's lists of things from that tick").toBeGreaterThan(0);
      expect([off.placed, one.placed, one.slices], "places written in the take: two in each list, the same in both drawings").toEqual([2 * off.slices, 2 * off.slices, off.slices]);
      expect(off.ownWalls, "asked off: walls drawn by themselves").toBe(4);
      expect([one.shape.there, one.shape.seen, one.ownWalls], "asked one: the walls' shape there and seen, no wall by itself").toEqual([true, true, 0]);
      for (const g of PAIR_GROUPS) expect(off.differ[g.name].crop, `${g.name}: px of the crop the placed pair changes`).toBeGreaterThan(0);
    });
    for (const g of PAIR_GROUPS) {
      it(`${order.name}, ${g.what}: 0 px differ between each wall by itself and the walls' shape, at the drawn size`, () => {
        const d = got[i].one.differ[g.name];
        expect([d.w, d.h]).toEqual([WIDTH, HEIGHT]);
        expect(d.whole, `${g.name}: px that differ in the whole frame (the most in a channel ${d.most})`).toBe(0);
      });
    }
  }
});

// THE LAYERS' OWN ORDER (found Dec 8, 2026, 8:34 PM MT by reading three.js r185, WebGLRenderer.js lines 1904 to 1921):
// three.js sorts a see-through shape by the middle of its geometry's bounding sphere, not by the place the shape
// stands at. The pair above cannot show it: its two layers hold one wall each. Here the pair stands as above and
// the two other bought glasses are put down near the player and aside (ASIDE), where no glass lies before or
// behind them as the head sees: they belong to the far glass's layer, whose middle then lies nearer the eyes than
// the near glass of the pair. A layer sorted by its middle is drawn after the near glass's layer, and the far
// glass is drawn over the glass before it.
// The second glass aside stands off the hand (the lead's B4556 (2)): at (-0.25, 0.7825, 0.45) it stood in the player's
// left sleeve, and 2 px differed there; at the place below 1 px differs (x 871, y 591, G 76 against 77), MEASURED
// Dec 8, 2026.
const ASIDE = [
  { id: "bought.5", at: [0, 0.7825, 0.42] },
  { id: "bought.6", at: [0.4, 0.7825, 0.36] },
] as const;

describe("the pair with the two other glasses put down near the player and aside: the walls' shape against each wall by itself, px for px on the rough tier (the layers' own order)", () => {
  let off: Placed;
  let one: Placed;
  beforeAll(async () => {
    const unplaced = await plainOff();
    const pair = { near: PAIR_ORDERS[0].near, far: PAIR_ORDERS[0].far, also: ASIDE };
    off = await drawn("off", { T1498: unplaced.urls.G3, T1620: unplaced.urls.G4 }, PAIR_GROUPS, pair);
    one = await drawn("one", off.urls, PAIR_GROUPS, pair);
    for (const g of PAIR_GROUPS) {
      const d = one.differ[g.name];
      console.log(`MEASURED rough ${d.w}x${d.h}, the pair (${PAIR_ORDERS[0].name}) with ${ASIDE.map((m) => `${m.id} at ${m.at.join(", ")}`).join(" and ")}, ${g.what} (view ${g.view}, tick ${g.tick}): ${d.whole} px differ of ${d.w * d.h} between each wall by itself and the walls' shape (in the sheet's crop ${d.crop}; the most in a channel ${d.most}); the placed glasses change ${off.differ[g.name].whole} px of the frame, ${off.differ[g.name].crop} of the crop; draws ${off.calls[g.name]} each by itself, ${one.calls[g.name]} as the shape`);
    }
  }, 480_000);

  it(`the four glasses are placed in every list of things the take holds from tick ${PAIR_FROM} and are in the picture`, () => {
    expect(off.slices, "the take's lists of things from that tick").toBeGreaterThan(0);
    expect([off.placed, one.placed, one.slices], "places written in the take: four in each list, the same in both drawings").toEqual([4 * off.slices, 4 * off.slices, off.slices]);
    expect(off.ownWalls, "asked off: walls drawn by themselves").toBe(4);
    expect([one.shape.there, one.shape.seen, one.ownWalls], "asked one: the walls' shape there and seen, no wall by itself").toEqual([true, true, 0]);
    for (const g of PAIR_GROUPS) expect(off.differ[g.name].whole, `${g.name}: px of the frame the placed glasses change`).toBeGreaterThan(off.differ[g.name].crop);
  });
  for (const g of PAIR_GROUPS) {
    it(`${g.what}: 0 px differ between each wall by itself and the walls' shape, at the drawn size`, () => {
      const d = one.differ[g.name];
      expect([d.w, d.h]).toEqual([WIDTH, HEIGHT]);
      expect(d.whole, `${g.name}: px that differ in the whole frame (the most in a channel ${d.most})`).toBe(0);
    });
  }
});
