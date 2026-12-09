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
// at 1360 by 765, frame 475 (tick 950) of the take gag.use.flare.strike. Only px of the CLOTH are read: the
// house card's top edge lies across the same rows (y 580 to 581, a step of 16.1 in R with or without the glow),
// and the stick, the die, the bills and the dotted line are not the glow either. A px is cloth when, in the same
// frame drawn on the rough tier with no piece of the flare, it and every px within 2 px of it is greener than it
// is red (the cloth is green; nothing else there is). Two neighbouring rows are set against each other over the
// columns that are cloth in both.
//
// WHERE THE BRIGHT END IS (the lead's B4370 (3), Dec 8, 2026). The row FINDS it; no pair of px is pinned. The
// end is the flare's own tip in the world (what the shop's drawer last drew its light round: vrPokerShop.flare().tip),
// put through the camera the still was drawn with. The 12 px window, rows (b), (c), (d), the glow's width and the
// part of the picture read all lie round that point. WHY: the readers measured the end at x 782, y 547 on the lay
// of the table of sheet m281; the table's serve places (src/scenes/table/serve-places.json) then put the flare
// 0.05 m along, the end stood 45.8 px away (the tip's point from x 784.7, y 556.0 to x 830.5, y 554.9), and the
// pinned pair read the window's corner: R 239 against "over 240", with the end itself at R 255 where it lay. A later
// lay cannot turn the row that way again. The readers' pictures of the glow (m281 and after) are OF THE OLD LAY.
// The glow's width keeps the readers' two distances from their end: 86 px to the left of it, 85 px to the right.
// NOT ON NOTHING (the lead's B4397 (1)): before a px is read the row holds that the flare burns at tick 950 (the
// drawer's own light over 0, and the world's flare row lit at or before the tick and not yet out) and that the
// tip's point lies inside the frame. SEEN RED with the old pair handed to it in the tip's place, on the lay that
// moved the flare: the palest px of the window at x 771, y 558, R 239.
// WHERE THE FLOOR IS READ (the shop's default of Dec 8, 2026, 7:18 PM MT, the lead's to turn). Row (d) read its
// two patches straight under the end. On the lay of the serve places the flare is turned so that its stick runs
// from the end toward the seat: 25 px straight under the end lay the stick's edge (1 cloth px of 25) and 85 px
// under it the player's hand (0 of 25), so the row could not read. It now reads the same 25 px and 85 px from the
// end ALONG THE STICK'S OWN LINE PAST THE TIP (from the flare's place in the world to its tip, both through the
// still's camera), where the stick cannot lie. The 12 stands. Straight under is still printed, with no bar.
// A PATCH THAT IS NOT CLOTH IS NO READ (the lead's B4428): each of the two patches must carry at least 13 cloth px
// of its 25, else the row says it cannot read, and is red.
// THE FLARE'S LIGHT IS A PIECE OF THE FLARE (the lead's B5162 (1), Dec 9, 2026). The world's flare light
// (world.light.flare, the light's 34fcb834) came after these rows were written and stayed lit in the frame "with
// no piece of the flare": MEASURED on 4385871d, 6,874 of the ring's 7,536 px were not greener than red under it,
// 50 px were left as cloth, and rows (b) and (d) could not read. The frame the cloth is found in now leaves out
// every light whose name carries "flare", as it leaves out the flare's shapes. No bar and no number of a row moves.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

const TAKE = "gag.use.flare.strike";
const TICK = 950;
const SIZE = { width: 1360, height: 765 } as const;
/** The window round the tip's point in which the bright end is looked for (the row's own 12 px, as it was). */
const END_WINDOW_PX = 12;
/**
 * The glow's width about the bright end: the level edge ran from x 696 to x 867 with the end at x 782 (tz4 on
 * sheet m281; vq7 x 695 to 867), so 86 px to the left of the end and 85 px to the right of it.
 */
const WIDTH_ABOUT_END = { left: 782 - 696, right: 867 - 782 } as const;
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
/** The least cloth px of a floor patch's 25 for it to be a read (the lead's B4428: "1 px of 25 is no read"). */
const FLOOR_PATCH_CLOTH_LEAST = 13;
/**
 * The part of the picture read about the end, wide enough for the ring, the width, the floor's far patch whichever
 * way the stick's line runs, and the 2 px about a px.
 */
const BOX_ABOUT_END = { left: Math.max(WIDTH_ABOUT_END.left + 4, FLOOR.farPx + 6), up: Math.max(NEAR_PX + 4, FLOOR.farPx + 6), right: Math.max(WIDTH_ABOUT_END.right + 4, FLOOR.farPx + 6), down: FLOOR.farPx + 6 } as const;
const CLOTH_ABOUT_PX = 2;

interface Px { x: number; y: number }
interface Box { x0: number; y0: number; x1: number; y1: number }
/** What says the flare burns on the tick drawn: the light the shop's drawer drew it with, and the world's row of it. */
interface Burn { light: number; since: number | null; until: number | null }
/**
 * `tip`: the flare's tip in the world; `point`: that tip through the still's camera, in px; both null when not
 * reached. `place`: the flare's own place in the world (its thing's p); `placePoint`: that through the same camera.
 * `box` and `rgb` are read only when the flare burns and the point lies inside the picture.
 * `out`: what the frame with no piece of the flare leaves out: how many of the flare's shapes, and which lights.
 */
interface Read { w: number; h: number; tip: number[] | null; point: [number, number] | null; place: number[] | null; placePoint: [number, number] | null; burn: Burn; box: Box | null; rgb: number[]; out: { shapes: number; lights: string[] } }

/** `end`: the bright end to read about; null = this page finds it itself, from the flare's tip. */
const readBox = async (tier: "film" | "rough", withFlare: boolean, end: Px | null): Promise<Read> => {
  const { page, close } = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: TAKE } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame, tick, about, end, withFlare }: { seed: number; take: string; frame: number; tick: number; about: { left: number; up: number; right: number; down: number }; end: { x: number; y: number } | null; withFlare: boolean }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const w = window as any;
        const v = w.vrPoker;
        const made = await v.makeTake({ preset: take, seed });
        await v.loadTake(made.text);
        let scene = w.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        // The camera the still is drawn with: read as the scene is drawn, the first one with a perspective.
        let lens: { inverse: number[]; projection: number[] } | null = null;
        const was = scene.onBeforeRender;
        scene.onBeforeRender = function (this: unknown, ...a: any[]) {
          if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) };
          return was.apply(this, a);
        };
        let url: string = await v.still("eyes", frame);
        scene.onBeforeRender = was;
        const drawn = w.vrPokerShop && typeof w.vrPokerShop.flare === "function" ? w.vrPokerShop.flare() : null;
        const tip: number[] | null = drawn && Array.isArray(drawn.tip) ? [drawn.tip[0], drawn.tip[1], drawn.tip[2]] : null;
        const row = v.state()?.shop?.flare ?? null;
        const thing = row && Array.isArray(v.state()?.things?.list) ? v.state().things.list.find((t: any) => t && t.id === row.thing) : null;
        const place: number[] | null = thing && Array.isArray(thing.p) && thing.p.length === 3 ? [thing.p[0], thing.p[1], thing.p[2]] : null;
        const burn = { light: drawn && Number.isFinite(drawn.light) ? Number(drawn.light) : 0, since: row && Number.isFinite(row.since) ? Number(row.since) : null, until: row && Number.isFinite(row.until) ? Number(row.until) : null };
        const out: { shapes: number; lights: string[] } = { shapes: 0, lights: [] };
        if (!withFlare) {
          scene.traverse((o: any) => {
            let p = o;
            let ofFlare = false;
            while (p) {
              if (typeof p.name === "string" && p.name.startsWith("shop.flare")) ofFlare = true;
              p = p.parent;
            }
            if (ofFlare && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) {
              o.layers.mask = 0;
              out.shapes++;
            }
            // The flare's light is a piece of the flare (B5162 (1)): a light is not drawn with, as a shape is not
            // drawn, when no layer of it is the camera's.
            if (o.isLight && typeof o.name === "string" && /flare/i.test(o.name)) {
              o.layers.mask = 0;
              out.lights.push(o.name);
            }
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
        // The tip through that camera, in px of the picture (column-major matrices, as three.js keeps them).
        const seen = lens as { inverse: number[]; projection: number[] } | null;
        const pxOf = (at: number[] | null): [number, number] | null => {
          if (!at || !seen) return null;
          const through = (m: number[], p: number[]): number[] => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]);
          const q = through(seen.projection, through(seen.inverse, [at[0], at[1], at[2], 1]));
          return q[3] > 0 ? [((q[0] / q[3] + 1) / 2) * c.width, ((1 - q[1] / q[3]) / 2) * c.height] : null;
        };
        const point = pxOf(tip);
        const placePoint = pxOf(place);
        // No px is read of a flare that does not burn on this tick, or whose tip is not in the picture.
        const burns = burn.light > 0 && burn.since !== null && burn.until !== null && burn.since <= tick && tick < burn.until;
        const inside = point !== null && point[0] >= 0 && point[0] < c.width && point[1] >= 0 && point[1] < c.height;
        const about_ = end ?? (point ? { x: Math.round(point[0]), y: Math.round(point[1]) } : null);
        if (!about_ || !burns || !inside) return { w: img.naturalWidth, h: img.naturalHeight, tip, point, place, placePoint, burn, box: null, rgb: [], out };
        const box = { x0: about_.x - about.left, y0: about_.y - about.up, x1: about_.x + about.right, y1: about_.y + about.down };
        const bw = box.x1 - box.x0 + 1;
        const bh = box.y1 - box.y0 + 1;
        const d = g.getImageData(box.x0, box.y0, bw, bh).data;
        const rgb: number[] = [];
        for (let i = 0; i < bw * bh; i++) rgb.push(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        return { w: img.naturalWidth, h: img.naturalHeight, tip, point, place, placePoint, burn, box, rgb, out };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: TICK / (config.clock.tickHz / config.clock.captureFps), tick: TICK, about: BOX_ABOUT_END, end, withFlare },
    )) as Read;
  } finally {
    await close();
  }
};

describe("the struck flare's glow on the cloth, from the seat, film tier, tick 950 (B4064)", () => {
  let film: Read | null = null;
  let bare: Read | null = null;
  /** The bright end the rows read about: the flare's tip through the film still's camera, to the whole px. Found in beforeAll. */
  let END: Px = { x: NaN, y: NaN };
  /** The glow's width and the part of the picture read, about that end. */
  let WIDTH = { x0: NaN, x1: NaN };
  let BOX: Box = { x0: NaN, y0: NaN, x1: NaN, y1: NaN };
  const at = (r: Read, x: number, y: number, ch: 0 | 1 | 2): number => r.rgb[((y - BOX.y0) * (BOX.x1 - BOX.x0 + 1) + (x - BOX.x0)) * 3 + ch];
  const green = (x: number, y: number): boolean => at(bare!, x, y, 1) > at(bare!, x, y, 0);
  const cloth = (x: number, y: number): boolean => {
    for (let dy = -CLOTH_ABOUT_PX; dy <= CLOTH_ABOUT_PX; dy++) for (let dx = -CLOTH_ABOUT_PX; dx <= CLOTH_ABOUT_PX; dx++) if (!green(x + dx, y + dy)) return false;
    return true;
  };
  beforeAll(async () => {
    // One page at a time: the film still first, which finds the end; then the rough one with no piece of the
    // flare, read about the same end.
    film = await readBox("film", true, null);
    // BEFORE A PX IS READ: the flare burns on this tick, its tip is reached, and the tip's point is in the frame.
    const stands = `film still, tick ${TICK}: the drawer's light ${film.burn.light}, the world's flare row since ${film.burn.since} until ${film.burn.until}; the tip in the world ${JSON.stringify(film.tip)}, its point through the still's camera ${JSON.stringify(film.point)} of ${film.w}x${film.h}`;
    expect(film.burn.light, `the flare burns at tick ${TICK}: ${stands}`).toBeGreaterThan(0);
    expect(film.burn.since !== null && film.burn.until !== null && film.burn.since <= TICK && TICK < film.burn.until, `the world's flare row is lit at tick ${TICK}: ${stands}`).toBe(true);
    expect(film.tip, `the flare's tip is reached: ${stands}`).not.toBeNull();
    expect(film.point, `the tip's point through the still's camera is reached: ${stands}`).not.toBeNull();
    expect(film.point![0] >= 0 && film.point![0] < film.w && film.point![1] >= 0 && film.point![1] < film.h, `the tip's point lies inside the frame: ${stands}`).toBe(true);
    expect(film.box, `the part about the end was read: ${stands}`).not.toBeNull();
    console.log(`MEASURED ${stands}`);
    END = { x: Math.round(film.point![0]), y: Math.round(film.point![1]) };
    WIDTH = { x0: END.x - WIDTH_ABOUT_END.left, x1: END.x + WIDTH_ABOUT_END.right };
    BOX = film.box!;
    bare = await readBox("rough", false, END);
    console.log(`MEASURED rough still with no piece of the flare, tick ${TICK}: left out of it ${bare.out.shapes} of the flare's shapes and ${bare.out.lights.length} light${bare.out.lights.length === 1 ? "" : "s"} named for the flare${bare.out.lights.length ? ` (${bare.out.lights.join(", ")})` : ""}`);
  }, 240_000);
  afterAll(() => {
    film = null;
    bare = null;
  });

  it(`the two pictures are 1360 by 765, and the bright end is at the flare's own tip: within ${END_WINDOW_PX} px of the tip's point through the still's camera`, () => {
    expect([film!.w, film!.h, bare!.w, bare!.h]).toEqual([SIZE.width, SIZE.height, SIZE.width, SIZE.height]);
    const told = `the flare's tip in the world (${film!.tip!.map((n) => n.toFixed(3)).join(", ")}) lies through the film still's camera at x ${film!.point![0].toFixed(1)}, y ${film!.point![1].toFixed(1)}; the end the rows read about: x ${END.x}, y ${END.y}; the glow's width x ${WIDTH.x0} to ${WIDTH.x1}; the part read x ${BOX.x0} to ${BOX.x1}, y ${BOX.y0} to ${BOX.y1}`;
    console.log(`MEASURED film ${SIZE.width}x${SIZE.height}, ${TAKE}, tick ${TICK}: ${told}`);
    // The part read lies whole inside the picture, and the rough still was drawn of the same tip through the same camera.
    expect(BOX.x0 >= 0 && BOX.y0 >= 0 && BOX.x1 < SIZE.width && BOX.y1 < SIZE.height, told).toBe(true);
    expect(bare!.tip, "the rough still's flare lies where the film still's does").toEqual(film!.tip);
    expect(bare!.point!.map((n) => Math.round(n)), "the rough still's camera sees the tip where the film still's does").toEqual([END.x, END.y]);
    expect(bare!.box, told).toEqual(BOX);
    let brightest = { r: -1, x: 0, y: 0 };
    for (let y = END.y - END_WINDOW_PX; y <= END.y + END_WINDOW_PX; y++) for (let x = END.x - END_WINDOW_PX; x <= END.x + END_WINDOW_PX; x++) if (at(film!, x, y, 0) + at(film!, x, y, 1) + at(film!, x, y, 2) > brightest.r) brightest = { r: at(film!, x, y, 0) + at(film!, x, y, 1) + at(film!, x, y, 2), x, y };
    console.log(`MEASURED film ${SIZE.width}x${SIZE.height}, ${TAKE}, tick ${TICK}: the palest px within ${END_WINDOW_PX} px of x ${END.x}, y ${END.y} is at x ${brightest.x}, y ${brightest.y} (R ${at(film!, brightest.x, brightest.y, 0)}, G ${at(film!, brightest.x, brightest.y, 1)}, B ${at(film!, brightest.x, brightest.y, 2)})`);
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

  it(`(d) the floor: the cloth ${FLOOR.nearPx} px from the bright end, along the stick's line past the tip, reads at least ${ROW_STEP_MOST} in R over the cloth ${FLOOR.farPx} px from it`, () => {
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
    // Straight under the end, as the row read until Dec 8, 2026, 7:18 PM MT: printed, no bar.
    const under = { near: patch(END.x, END.y + FLOOR.nearPx), far: patch(END.x, END.y + FLOOR.farPx) };
    console.log(`MEASURED film, tick ${TICK}, NO BAR: straight under the bright end, ${FLOOR.nearPx} px: mean R ${under.near.r.toFixed(1)} over ${under.near.n} cloth px of 25; ${FLOOR.farPx} px: mean R ${under.far.r.toFixed(1)} over ${under.far.n} cloth px of 25; the first over the second by ${(under.near.r - under.far.r).toFixed(1)}`);
    // The stick's own line past the tip: from the flare's place to its tip, in px of the film still.
    expect(film!.placePoint, `the flare's place ${JSON.stringify(film!.place)} is reached through the still's camera`).not.toBeNull();
    const line = { x: film!.point![0] - film!.placePoint![0], y: film!.point![1] - film!.placePoint![1] };
    const long = Math.hypot(line.x, line.y);
    expect(long, `the stick has a length in the picture: its place at ${JSON.stringify(film!.placePoint)}, its tip at ${JSON.stringify(film!.point)}`).toBeGreaterThan(1);
    const along = (px: number): Px => ({ x: Math.round(END.x + (line.x / long) * px), y: Math.round(END.y + (line.y / long) * px) });
    const nearAt = along(FLOOR.nearPx);
    const farAt = along(FLOOR.farPx);
    const near = patch(nearAt.x, nearAt.y);
    const far = patch(farAt.x, farAt.y);
    const told = `the stick's line in the picture runs from its place at x ${film!.placePoint![0].toFixed(1)}, y ${film!.placePoint![1].toFixed(1)} to its tip at x ${film!.point![0].toFixed(1)}, y ${film!.point![1].toFixed(1)}; past the tip, the cloth ${FLOOR.nearPx} px from the bright end (x ${nearAt.x}, y ${nearAt.y}): mean R ${near.r.toFixed(1)} over ${near.n} cloth px of 25; ${FLOOR.farPx} px from it (x ${farAt.x}, y ${farAt.y}): mean R ${far.r.toFixed(1)} over ${far.n} cloth px of 25; the first over the second by ${(near.r - far.r).toFixed(1)}, against at least ${ROW_STEP_MOST}`;
    console.log(`MEASURED film, tick ${TICK}: ${told}`);
    expect(near.n, `THE ROW CANNOT READ: the patch ${FLOOR.nearPx} px from the bright end carries ${near.n} cloth px of 25, under ${FLOOR_PATCH_CLOTH_LEAST}. ${told}`).toBeGreaterThanOrEqual(FLOOR_PATCH_CLOTH_LEAST);
    expect(far.n, `THE ROW CANNOT READ: the patch ${FLOOR.farPx} px from the bright end carries ${far.n} cloth px of 25, under ${FLOOR_PATCH_CLOTH_LEAST}. ${told}`).toBeGreaterThanOrEqual(FLOOR_PATCH_CLOTH_LEAST);
    expect(near.r - far.r, told).toBeGreaterThanOrEqual(ROW_STEP_MOST);
  });
});
