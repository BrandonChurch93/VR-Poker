// THE STRUCK FLARE'S GLOW ON THE CLOTH, FROM THE SEAT, FILM TIER, TICK 950 (the lead's B4064, Dec 8, 2026).
//
// FOUND by the two blind readers of sheet m281 (tz4 and vq7), in every picture of the flare, with and without the
// trial of one shape: the glow about the bright end stops at one level straight edge between rows y 567 and
// y 568, from x 696 to x 867; R falls by 50 to 56 across it. The lead's word: NOT MET, the worst fault of the
// flare's look. TRACED (the shop, 2:26 PM MT, rough tier, the same frame drawn with one piece changed at a time):
// the step is the glow's piece alone. With the glow not drawn the step is 0.1; with the glow drawn with no depth
// test 0.3; with the glare not drawn 92.2 (the glare, drawn over everything, hides part of it). The glow is a
// sheet that faces the lens, and the table's top cuts it.
//
// THE ROWS (the lead's numbers, not mine):
//   (b) across any two neighbouring rows within 55 px of the bright end, the mean R over the glow's width differs
//       by at most 12;
//   (c) the falling-off: R is over 240 on at most 0.35 of the ring 25 to 55 px out from the bright end.
//
// HOW IT IS MEASURED. The picture is the film still from the seat (the view "eyes", as tools/still.mjs draws it)
// at 1360 by 765, frame 475 (tick 950) of the take gag.use.flare.strike. The bright end's middle and the glow's
// width are the readers' measures on that picture: x 782, y 547; x 696 to 867. Only px of the CLOTH are read: the
// house card's top edge lies across the same rows (y 580 to 581, a step of 16.1 in R with or without the glow),
// and the stick, the die, the bills and the dotted line are not the glow either. A px is cloth when, in the same
// frame drawn on the rough tier with no piece of the flare, it and every px within 2 px of it is greener than it
// is red (the cloth is green; nothing else there is). Two neighbouring rows are set against each other over the
// columns that are cloth in both.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

const TAKE = "gag.use.flare.strike";
const TICK = 950;
const SIZE = { width: 1360, height: 765 } as const;
/** The bright end's middle on the film still of tick 950: reader tz4 on sheet m281 (x 782.0, y 547.1; vq7 the same edge). */
const END = { x: 782, y: 547 } as const;
/** The glow's width: the level edge ran from x 696 to x 867 (tz4; vq7 x 695 to 867). */
const WIDTH = { x0: 696, x1: 867 } as const;
/** The lead's numbers (B4064 (b), (c)). */
const NEAR_PX = 55;
const ROW_STEP_MOST = 12;
const RING = { from: 25, to: 55 } as const;
const BRIGHT_R = 240;
const RING_BRIGHT_MOST = 0.35;
/**
 * The floor (the lead's B4216 (2), with no new number): the cloth this far under the bright end reads at least the
 * bar's own row step (ROW_STEP_MOST) in R over the cloth this far under it. So that rows (b) and (c) are not met
 * by a glow that is not there.
 */
const FLOOR = { nearPx: 25, farPx: 85 } as const;
/** The part of the picture read, wide enough for the ring, the width, the floor's far patch and the 2 px about a px. */
const BOX = { x0: WIDTH.x0 - 4, y0: END.y - NEAR_PX - 4, x1: WIDTH.x1 + 4, y1: END.y + FLOOR.farPx + 6 } as const;
const CLOTH_ABOUT_PX = 2;

interface Read { w: number; h: number; rgb: number[] }

const readBox = async (tier: "film" | "rough", withFlare: boolean): Promise<Read> => {
  const { page, close } = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: TAKE } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame, box, withFlare }: { seed: number; take: string; frame: number; box: { x0: number; y0: number; x1: number; y1: number }; withFlare: boolean }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset: take, seed });
        await v.loadTake(made.text);
        let url: string = await v.still("eyes", frame);
        if (!withFlare) {
          let scene = w.vrPokerWorld.lights.group;
          while (scene.parent) scene = scene.parent;
          scene.traverse((o: any) => {
            let p = o;
            let ofFlare = false;
            while (p) {
              if (typeof p.name === "string" && p.name.startsWith("shop.flare")) ofFlare = true;
              p = p.parent;
            }
            if (ofFlare && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) o.layers.mask = 0;
          });
          url = await v.still("eyes", frame);
        }
        const img = new Image();
        img.src = url;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const g = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
        g.drawImage(img, 0, 0);
        const bw = box.x1 - box.x0 + 1;
        const bh = box.y1 - box.y0 + 1;
        const d = g.getImageData(box.x0, box.y0, bw, bh).data;
        const rgb: number[] = [];
        for (let i = 0; i < bw * bh; i++) rgb.push(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        return { w: img.naturalWidth, h: img.naturalHeight, rgb };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: TICK / (config.clock.tickHz / config.clock.captureFps), box: BOX, withFlare },
    )) as Read;
  } finally {
    await close();
  }
};

describe("the struck flare's glow on the cloth, from the seat, film tier, tick 950 (B4064)", () => {
  const bw = BOX.x1 - BOX.x0 + 1;
  let film: Read | null = null;
  let bare: Read | null = null;
  const at = (r: Read, x: number, y: number, ch: 0 | 1 | 2): number => r.rgb[((y - BOX.y0) * bw + (x - BOX.x0)) * 3 + ch];
  const green = (x: number, y: number): boolean => at(bare!, x, y, 1) > at(bare!, x, y, 0);
  const cloth = (x: number, y: number): boolean => {
    for (let dy = -CLOTH_ABOUT_PX; dy <= CLOTH_ABOUT_PX; dy++) for (let dx = -CLOTH_ABOUT_PX; dx <= CLOTH_ABOUT_PX; dx++) if (!green(x + dx, y + dy)) return false;
    return true;
  };
  beforeAll(async () => {
    // One page at a time: the film still first, then the rough one with no piece of the flare.
    film = await readBox("film", true);
    bare = await readBox("rough", false);
  }, 240_000);
  afterAll(() => {
    film = null;
    bare = null;
  });

  it("the two pictures are 1360 by 765, and the bright end is where the readers measured it", () => {
    expect([film!.w, film!.h, bare!.w, bare!.h]).toEqual([SIZE.width, SIZE.height, SIZE.width, SIZE.height]);
    let brightest = { r: -1, x: 0, y: 0 };
    for (let y = END.y - 12; y <= END.y + 12; y++) for (let x = END.x - 12; x <= END.x + 12; x++) if (at(film!, x, y, 0) + at(film!, x, y, 1) + at(film!, x, y, 2) > brightest.r) brightest = { r: at(film!, x, y, 0) + at(film!, x, y, 1) + at(film!, x, y, 2), x, y };
    console.log(`MEASURED film ${SIZE.width}x${SIZE.height}, ${TAKE}, tick ${TICK}: the palest px within 12 px of x ${END.x}, y ${END.y} is at x ${brightest.x}, y ${brightest.y} (R ${at(film!, brightest.x, brightest.y, 0)}, G ${at(film!, brightest.x, brightest.y, 1)}, B ${at(film!, brightest.x, brightest.y, 2)})`);
    expect(at(film!, brightest.x, brightest.y, 0), "the bright end is bright").toBeGreaterThan(BRIGHT_R);
    expect(at(film!, brightest.x, brightest.y, 1), "the bright end is pale, not the stick's red").toBeGreaterThan(175);
  });

  it(`(b) across any two neighbouring rows within ${NEAR_PX} px of the bright end, the mean R over the glow's width on the cloth differs by at most ${ROW_STEP_MOST}`, () => {
    const steps: { y: number; d: number; n: number; a: number; b: number }[] = [];
    for (let y = END.y - NEAR_PX; y < END.y + NEAR_PX; y++) {
      let a = 0;
      let b = 0;
      let n = 0;
      for (let x = WIDTH.x0; x <= WIDTH.x1; x++) {
        if (!cloth(x, y) || !cloth(x, y + 1)) continue;
        a += at(film!, x, y, 0);
        b += at(film!, x, y + 1, 0);
        n++;
      }
      if (n > 0) steps.push({ y, d: Math.abs(a / n - b / n), n, a: a / n, b: b / n });
    }
    const worst = [...steps].sort((p, q) => q.d - p.d);
    const over = steps.filter((s) => s.d > ROW_STEP_MOST);
    const told = `pairs of neighbouring rows read ${steps.length} of ${2 * NEAR_PX} (the others have no cloth px in the width); pairs that differ by more than ${ROW_STEP_MOST}: ${over.length}; the greatest: ${worst.slice(0, 3).map((s) => `${s.d.toFixed(1)} between y ${s.y} and y ${s.y + 1} (R ${s.a.toFixed(0)} and ${s.b.toFixed(0)}, ${s.n} cloth px)`).join("; ")}`;
    console.log(`MEASURED film, tick ${TICK}: ${told}`);
    expect(steps.length, told).toBeGreaterThan(NEAR_PX);
    expect(worst[0].d, told).toBeLessThanOrEqual(ROW_STEP_MOST);
  });

  it(`(c) the falling-off: R is over ${BRIGHT_R} on at most ${RING_BRIGHT_MOST} of the cloth px of the ring ${RING.from} to ${RING.to} px out from the bright end`, () => {
    let ring = 0;
    let bright = 0;
    let upper = 0;
    let upperBright = 0;
    for (let y = END.y - RING.to; y <= END.y + RING.to; y++) {
      for (let x = END.x - RING.to; x <= END.x + RING.to; x++) {
        const far = Math.hypot(x - END.x, y - END.y);
        if (far < RING.from || far > RING.to || !cloth(x, y)) continue;
        ring++;
        const is = at(film!, x, y, 0) > BRIGHT_R;
        if (is) bright++;
        if (y < END.y) {
          upper++;
          if (is) upperBright++;
        }
      }
    }
    const told = `the ring's cloth px ${ring}; with R over ${BRIGHT_R}: ${bright}, ${(bright / Math.max(1, ring)).toFixed(3)} of them (above the bright end ${upperBright} of ${upper}, ${(upperBright / Math.max(1, upper)).toFixed(3)}; below it ${bright - upperBright} of ${ring - upper}, ${((bright - upperBright) / Math.max(1, ring - upper)).toFixed(3)})`;
    console.log(`MEASURED film, tick ${TICK}: ${told}`);
    expect(ring, told).toBeGreaterThan(0);
    expect(bright / ring, told).toBeLessThanOrEqual(RING_BRIGHT_MOST);
  });

  it(`(d) the floor: the cloth ${FLOOR.nearPx} px under the bright end reads at least ${ROW_STEP_MOST} in R over the cloth ${FLOOR.farPx} px under it`, () => {
    /** Mean R of the cloth px of the 5 by 5 about a point, and how many they are. */
    const patch = (cx: number, cy: number): { r: number; n: number } => {
      let sum = 0;
      let n = 0;
      for (let y = cy - 2; y <= cy + 2; y++) {
        for (let x = cx - 2; x <= cx + 2; x++) {
          if (!cloth(x, y)) continue;
          sum += at(film!, x, y, 0);
          n++;
        }
      }
      return { r: n > 0 ? sum / n : NaN, n };
    };
    const near = patch(END.x, END.y + FLOOR.nearPx);
    const far = patch(END.x, END.y + FLOOR.farPx);
    const told = `the cloth ${FLOOR.nearPx} px under the bright end: mean R ${near.r.toFixed(1)} over ${near.n} cloth px of 25; ${FLOOR.farPx} px under it: mean R ${far.r.toFixed(1)} over ${far.n} cloth px of 25; the first over the second by ${(near.r - far.r).toFixed(1)}, against at least ${ROW_STEP_MOST}`;
    console.log(`MEASURED film, tick ${TICK}: ${told}`);
    expect(near.n, told).toBeGreaterThan(0);
    expect(far.n, told).toBeGreaterThan(0);
    expect(near.r - far.r, told).toBeGreaterThanOrEqual(ROW_STEP_MOST);
  });
});
