// THE STRUCK FLARE AND THE FAR WALL, FROM THE SEAT, BOTH TIERS, TICK 950 (the lead's B5253 (5), B5269 (1), (2), (4),
// B5294 (2), (3), Dec 9, 2026).
//
// FOUND (the lead, on the flare's sheets): the flare lights the far wall and the ceiling nearly as much as the cloth
// it stands on. THE LEAD'S BAR: on the drawn picture the cloth round the flare rises at least 4 times as much as
// the far wall. "The far wall is the shop's line, not the light's" (B5269 (1)). MEASURED before any build
// (kit/notes/shop/FLARE-HAZE-BARS.md on the shop's notes branch): 1.57 on rough and 1.58 on film; of the wall's
// +34.73 the haze's own light is about 29.4 and the glare 6.6 to 8.6.
//
// HOW IT IS MEASURED. The picture is the still from the seat (the view "eyes") at 1360 by 765, frame 475 (tick
// 950) of the take gag.use.flare.strike, on each tier. Lum is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit
// px. A RISE is the mean Lum of a part of the picture less the mean Lum of the same part of THE DRAW WITH NO
// FLARE, which is the lead's (B5269 (2)): "the same tick with the glare, the pieces, world.light.flare AND the
// light's baked flare level all out". The baked level is the uniform uFlareLevel of the room's baked materials,
// which the room sets again before every draw of the scene (src/scenes/room/shapes.ts): a film still draws the
// scene 16 times, so the row sets it to 0 before EVERY draw and holds that it did (the shop's first tool set it
// once and was out in 1 draw of 16).
//   THE FAR WALL: the box (850,120)-(1050,260). THE CEILING: the box (480,10)-(880,80); said, no bar.
//   THE CLOTH: the ring 25 to 55 px about the burning end, cloth px alone, found as tests/shop.flareglow.browser
//   finds them (a px is cloth when, in the draw with no flare of the same tier, it and every px within 2 px of it
//   is greener than it is red). The burning end is the flare's own tip through the still's camera; no px is
//   pinned.
//   THE STICK'S BOX: 40 px to either side of the burning end and from 20 to 220 px above it.
//
// THE ROWS.
//   H1. cloth over wall at least 4 (the lead's number), each tier.
//   H5. WHAT THE PLAYER SEES OF THE SMOKE NEAR THE STICK IS KEPT (B5269 (4): "your words for that, with a
//       number"; the shop's words and numbers, the lead's to strike). The plume is the puffs that leave the burning
//       end and rise. (a) The px of the stick's box that the puffs move by 2 levels or more (the picture against
//       the same with the puffs not drawn) are no fewer than on the commit before the trial: 5,539 rough, 5,603
//       film. (b) The box's rise is no less than the picture's of the commit before the trial with no haze at all:
//       +33.37 rough, +33.55 film. The haze may stop lighting the box; a trial may not darken it under that.
//   The ceiling's rise is printed beside H1 (B5269 (4): "the ceiling said beside it").
//   H8. THE FLARE'S SMOKE STAYS IN SIGHT, A GUARD (the lead's B5420 (2), B5428 (3), B5447 (1), Dec 9, 2026: "A
//       row for smoke in sight is needed"; "the readers' ground for smoke in sight is the plume and the puffs,
//       not the veil"; "the floor is the lowest count read as in sight"). A px is LIFTED by the puffs when its
//       Lum is 8 levels or more over the same px of the picture with the puffs not drawn (the level of the
//       shop's counts that the lead took in B5420 (1)). Over the whole frame the puffs lift no fewer px than in
//       the lowest of the pictures in which two blind readers, asked no question of it, found the smoke in
//       sight with no edge, band or cut-off (the shop's sheet flare_wall_05: both readers, all six pictures,
//       both tiers, the flare as it stood at 1d8e54bf and the far wall's trial). MEASURED Dec 9, 2026 by this
//       file: as it stood 29,421 rough and 29,393 film, THE FLOOR; on the trial 33,040 and 32,988.
//       IT IS A GUARD AND NOT A FAULT'S ROW: it holds as it stood and on the trial. ITS WEAK PLACE: no picture
//       read as NOT in sight exists, so the floor is the readers' lowest and not the edge of sight.
//       The same count in the far wall's box, and the count of px the puffs darken, are printed and not asked.
//       The row reads H5 (a)'s two pictures: no still is drawn for it.
// NOT ON NOTHING: before a px is read the rows hold that the flare burns at tick 950, that its tip's point lies in
// the frame, that the three things were left out by name, and that the cloth ring carries cloth px.
//
// THE PIECES ARE TOLD APART by the two attributes the shop's own drawer gives each of them in the one shape
// shop.flare.pieces (src/shop/pieces3d.ts): aThin over 0.5 is a haze sheet, aKind's first number over 0.5 a puff.
// A piece is not drawn by its colour and alpha set to 0 before every draw of the scene, and put back after.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

const TAKE = "gag.use.flare.strike";
const TICK = 950;
const SIZE = { width: 1360, height: 765 } as const;
/** The lead's number (B5253 (5), B5269 (4)). */
const CLOTH_OVER_WALL_LEAST = 4;
/** A wall that does not rise meets H1: under this much mean Lum no ratio is taken. */
const NO_RISE = 0.005;
const WALL = { x0: 850, y0: 120, x1: 1050, y1: 260 } as const;
const CEILING = { x0: 480, y0: 10, x1: 880, y1: 80 } as const;
/** The ring of tests/shop.flareglow.browser.test.ts, row (c). */
const RING = { from: 25, to: 55 } as const;
const CLOTH_ABOUT_PX = 2;
const STICK = { side: 40, from: 20, to: 220 } as const;
/** A px is moved when its Lum is this many levels or more from the other picture's. */
const MOVED_LEVELS = 2;
/** H8: a px is lifted when its Lum is this many levels or more over the same px with the puffs not drawn. */
const LIFTED_LEVELS = 8;
/** H8: the px the puffs lift in the lowest of the pictures in which two readers found the smoke in sight (see the head of this file). */
const PUFFS_LIFT_LEAST = { rough: 29421, film: 29393 } as const;
/** H5 (a) and (b): the pictures before the trial, MEASURED Dec 9, 2026 by the shop's tool farwall2b on the tree b45d9627 (its draws A, the
 * puffs left out, and 4, the haze sheets left out), kept on the shop's notes branch; that tree's flare is f5032321's. */
const PUFFS_PX_LEAST = { rough: 5539, film: 5603 } as const;
const STICK_RISE_LEAST = { rough: 33.37, film: 33.55 } as const;

type Tier = "rough" | "film";
interface Spec { hide: readonly ("glare" | "pieces" | "light")[]; baked: number | null; cut: "puff" | null }
interface Drawn {
  w: number;
  h: number;
  b64: string;
  left: string[];
  renders: number;
  bakedSets: number;
  bakedWas: number[];
  pieces: number;
  cut: number;
  point: [number, number] | null;
  burn: { light: number; since: number | null; until: number | null };
}
const AS_DRAWN: Spec = { hide: [], baked: null, cut: null };
const NO_FLARE: Spec = { hide: ["glare", "pieces", "light"], baked: 0, cut: null };
const NO_PUFFS: Spec = { hide: [], baked: null, cut: "puff" };

type Page = { evaluate: <A, R>(fn: (a: A) => Promise<R>, a: A) => Promise<R> };

const load = async (page: Page): Promise<void> => {
  await page.evaluate(
    async ({ seed, take }: { seed: number; take: string }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const v = (window as any).vrPoker;
      const made = await v.makeTake({ preset: take, seed });
      await v.loadTake(made.text);
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { seed: config.seed, take: TAKE },
  );
};

const draw = async (page: Page, spec: Spec): Promise<Drawn> =>
  page.evaluate(
    async ({ frame, spec }: { frame: number; spec: Spec }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const w = window as any;
      const v = w.vrPoker;
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const is = {
        glare: (o: any) => o.name === "shop.flare.glare" && (o.isMesh || o.isSprite),
        pieces: (o: any) => o.name === "shop.flare.pieces" && o.isMesh,
        light: (o: any) => o.isLight && o.name === "world.light.flare",
      };
      const saved: [any, number][] = [];
      const left: string[] = [];
      let mesh: any = null;
      scene.traverse((o: any) => {
        if (is.pieces(o)) mesh = o;
        for (const k of spec.hide) {
          if (is[k](o)) {
            saved.push([o, o.layers.mask]);
            o.layers.mask = 0;
            left.push(o.name);
          }
        }
      });
      const got = { renders: 0, bakedSets: 0, bakedWas: [] as number[], pieces: 0, cut: 0 };
      const levels: any[] = [];
      const levelWas: number[] = [];
      const colourWas = new Map<number, [number, number, number, number]>();
      let lens: { inverse: number[]; projection: number[] } | null = null;
      const was = scene.onBeforeRender;
      scene.onBeforeRender = function (this: unknown, ...a: any[]) {
        got.renders++;
        if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { inverse: Array.from(a[2].matrixWorldInverse.elements), projection: Array.from(a[2].projectionMatrix.elements) };
        const ret = was.apply(this, a);
        if (mesh) {
          const geo = mesh.geometry;
          const n = Math.round(geo.drawRange.count / 6);
          got.pieces = n;
          if (spec.cut === "puff") {
            const colour = geo.getAttribute("aColor");
            const kind = geo.getAttribute("aKind");
            const thin = geo.getAttribute("aThin");
            let cut = 0;
            for (let k = 0; k < n; k++) {
              if (thin.getX(k * 4) > 0.5 || !(kind.getX(k * 4) > 0.5)) continue;
              for (let c = 0; c < 4; c++) {
                const i = k * 4 + c;
                if (!colourWas.has(i)) colourWas.set(i, [colour.getX(i), colour.getY(i), colour.getZ(i), colour.getW(i)]);
                colour.setXYZW(i, 0, 0, 0, 0);
              }
              cut++;
            }
            colour.needsUpdate = true;
            got.cut = cut;
          }
        }
        if (spec.baked !== null) {
          let set = false;
          scene.traverse((o: any) => {
            const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
            for (const m of ms) {
              const u = m && m.uniforms && m.uniforms.uFlareLevel;
              if (!u) continue;
              if (!levels.includes(u)) {
                levels.push(u);
                levelWas.push(u.value);
              }
              u.value = spec.baked;
              set = true;
            }
          });
          if (set) got.bakedSets++;
        }
        return ret;
      };
      let url: string;
      try {
        url = await v.still("eyes", frame);
      } finally {
        scene.onBeforeRender = was;
        levels.forEach((u, i) => {
          u.value = levelWas[i];
        });
        for (const [o, m] of saved) o.layers.mask = m;
        if (mesh && colourWas.size > 0) {
          const colour = mesh.geometry.getAttribute("aColor");
          for (const [i, c] of colourWas) colour.setXYZW(i, c[0], c[1], c[2], c[3]);
          colour.needsUpdate = true;
        }
      }
      got.bakedWas = levelWas;
      const flare = w.vrPokerShop && typeof w.vrPokerShop.flare === "function" ? w.vrPokerShop.flare() : null;
      const tip: number[] | null = flare && Array.isArray(flare.tip) ? [flare.tip[0], flare.tip[1], flare.tip[2]] : null;
      const row = v.state()?.shop?.flare ?? null;
      const burn = { light: flare && Number.isFinite(flare.light) ? Number(flare.light) : 0, since: row && Number.isFinite(row.since) ? Number(row.since) : null, until: row && Number.isFinite(row.until) ? Number(row.until) : null };
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const rgb = new Uint8Array(c.width * c.height * 3);
      for (let i = 0; i < c.width * c.height; i++) {
        rgb[i * 3] = d[i * 4];
        rgb[i * 3 + 1] = d[i * 4 + 1];
        rgb[i * 3 + 2] = d[i * 4 + 2];
      }
      let s = "";
      for (let i = 0; i < rgb.length; i += 0x8000) s += String.fromCharCode(...rgb.subarray(i, i + 0x8000));
      const seen = lens as { inverse: number[]; projection: number[] } | null;
      let point: [number, number] | null = null;
      if (tip && seen) {
        const through = (m: number[], p: number[]): number[] => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]);
        const q = through(seen.projection, through(seen.inverse, [tip[0], tip[1], tip[2], 1]));
        if (q[3] > 0) point = [((q[0] / q[3] + 1) / 2) * c.width, ((1 - q[1] / q[3]) / 2) * c.height];
      }
      return { w: c.width, h: c.height, b64: btoa(s), left, renders: got.renders, bakedSets: got.bakedSets, bakedWas: got.bakedWas, pieces: got.pieces, cut: got.cut, point, burn };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { frame: TICK / (config.clock.tickHz / config.clock.captureFps), spec },
  );

describe.each<Tier>(["rough", "film"])("the struck flare and the far wall, from the seat, %s tier, tick 950 (B5253 (5), B5269)", (tier) => {
  let close: (() => Promise<void>) | null = null;
  let page: Page | null = null;
  let asDrawn: Drawn | null = null;
  let noFlare: Drawn | null = null;
  let noPuffs: Drawn | null = null;
  let PIC: Uint8Array = new Uint8Array(0);
  let BASE: Uint8Array = new Uint8Array(0);
  let PUFFLESS: Uint8Array = new Uint8Array(0);
  let END = { x: NaN, y: NaN };
  const W = SIZE.width;
  const lum = (rgb: Uint8Array, x: number, y: number): number => 0.2126 * rgb[(y * W + x) * 3] + 0.7152 * rgb[(y * W + x) * 3 + 1] + 0.0722 * rgb[(y * W + x) * 3 + 2];
  const green = (x: number, y: number): boolean => BASE[(y * W + x) * 3 + 1] > BASE[(y * W + x) * 3];
  const cloth = (x: number, y: number): boolean => {
    for (let dy = -CLOTH_ABOUT_PX; dy <= CLOTH_ABOUT_PX; dy++) for (let dx = -CLOTH_ABOUT_PX; dx <= CLOTH_ABOUT_PX; dx++) if (!green(x + dx, y + dy)) return false;
    return true;
  };
  const boxPx = (b: { x0: number; y0: number; x1: number; y1: number }): [number, number][] => {
    const out: [number, number][] = [];
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) out.push([x, y]);
    return out;
  };
  const ringPx = (): [number, number][] => {
    const out: [number, number][] = [];
    for (let y = END.y - RING.to; y <= END.y + RING.to; y++) {
      for (let x = END.x - RING.to; x <= END.x + RING.to; x++) {
        const far = Math.hypot(x - END.x, y - END.y);
        if (far >= RING.from && far <= RING.to && cloth(x, y)) out.push([x, y]);
      }
    }
    return out;
  };
  const stickBox = () => ({ x0: END.x - STICK.side, y0: END.y - STICK.to, x1: END.x + STICK.side, y1: END.y - STICK.from });
  const mean = (rgb: Uint8Array, px: [number, number][]): number => px.reduce((s, [x, y]) => s + lum(rgb, x, y), 0) / px.length;
  const rise = (px: [number, number][]): number => mean(PIC, px) - mean(BASE, px);
  const signed = (n: number): string => `${n >= 0 ? "+" : ""}${n.toFixed(2)}`;

  // One page for the tier, and one still to a hook: a film still draws the scene 16 times.
  beforeAll(async () => {
    const opened = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: TAKE } });
    close = opened.close;
    page = opened.page as Page;
    await load(page);
    asDrawn = await draw(page, AS_DRAWN);
    PIC = new Uint8Array(Buffer.from(asDrawn.b64, "base64"));
  }, 240_000);
  beforeAll(async () => {
    noFlare = await draw(page!, NO_FLARE);
    BASE = new Uint8Array(Buffer.from(noFlare.b64, "base64"));
  }, 240_000);
  beforeAll(async () => {
    noPuffs = await draw(page!, NO_PUFFS);
    PUFFLESS = new Uint8Array(Buffer.from(noPuffs.b64, "base64"));
    if (asDrawn?.point) END = { x: Math.round(asDrawn.point[0]), y: Math.round(asDrawn.point[1]) };
  }, 240_000);
  afterAll(async () => {
    if (close) await close();
    asDrawn = null;
    noFlare = null;
    noPuffs = null;
    PIC = new Uint8Array(0);
    BASE = new Uint8Array(0);
    PUFFLESS = new Uint8Array(0);
  });

  it("not on nothing: the three pictures are 1360 by 765, the flare burns at tick 950 with its tip in the frame, the draw with no flare left out the glare, the pieces and the flare's light by name and held the baked level at 0 in every draw of the scene, and the puffs were found", () => {
    const d = asDrawn!;
    const stands = `${tier} still, tick ${TICK}: the drawer's light ${d.burn.light}, the world's flare row since ${d.burn.since} until ${d.burn.until}; the tip's point ${JSON.stringify(d.point)} of ${d.w}x${d.h}`;
    for (const p of [asDrawn!, noFlare!, noPuffs!]) expect([p.w, p.h], stands).toEqual([SIZE.width, SIZE.height]);
    expect(d.burn.light, `the flare burns: ${stands}`).toBeGreaterThan(0);
    expect(d.burn.since !== null && d.burn.until !== null && d.burn.since <= TICK && TICK < d.burn.until, `the world's flare row is lit: ${stands}`).toBe(true);
    expect(d.point, `the tip's point is reached: ${stands}`).not.toBeNull();
    expect(d.point![0] >= RING.to + CLOTH_ABOUT_PX && d.point![0] < d.w - RING.to - CLOTH_ABOUT_PX && d.point![1] >= STICK.to && d.point![1] < d.h - RING.to - CLOTH_ABOUT_PX, `the ring and the stick's box about the tip's point lie in the frame: ${stands}`).toBe(true);
    const n = noFlare!;
    expect([...n.left].sort(), `left out of the draw with no flare: ${n.left.join(", ") || "nothing"}`).toEqual(["shop.flare.glare", "shop.flare.pieces", "world.light.flare"]);
    expect(n.bakedWas.length, "the room's baked materials carry the flare's level (uFlareLevel)").toBeGreaterThan(0);
    expect(Math.max(...n.bakedWas), `the baked level was over 0 before it was put out: ${n.bakedWas.join(" ")}`).toBeGreaterThan(0);
    expect(n.bakedSets, `the baked level was set to 0 before every draw of the scene: ${n.bakedSets} sets in ${n.renders} draws`).toBe(n.renders);
    expect(n.renders, "the still drew the scene").toBeGreaterThan(0);
    expect(noPuffs!.cut, `puffs found in the ${noPuffs!.pieces} pieces of shop.flare.pieces`).toBeGreaterThan(0);
    expect(ringPx().length, "the cloth ring carries cloth px").toBeGreaterThan(0);
    console.log(`MEASURED ${stands}; the burning end x ${END.x} y ${END.y}; the draw with no flare left out ${n.left.join(", ")}, the baked level ${n.bakedWas.map((x) => x.toFixed(3)).join(" ")} set to 0 ${n.bakedSets} times in ${n.renders} draws; ${noPuffs!.cut} puffs of ${noPuffs!.pieces} pieces; cloth px in the ring ${ringPx().length}`);
  });

  it(`H1: the cloth round the burning end rises at least ${CLOTH_OVER_WALL_LEAST} times as much as the far wall, over the draw with no flare`, () => {
    const wall = rise(boxPx(WALL));
    const ceiling = rise(boxPx(CEILING));
    const ring = rise(ringPx());
    const stick = rise(boxPx(stickBox()));
    const told = `${tier}, mean Lum over the draw with no flare: the far wall ${signed(wall)}, the ceiling ${signed(ceiling)}, the cloth ring ${signed(ring)} (${ringPx().length} cloth px), the stick's box ${signed(stick)}; cloth over wall ${wall > NO_RISE ? (ring / wall).toFixed(2) : "no rise on the wall"}`;
    console.log(`MEASURED ${told}`);
    expect(ring, `the cloth rises under the flare: ${told}`).toBeGreaterThan(0);
    if (wall > NO_RISE) expect(ring / wall, told).toBeGreaterThanOrEqual(CLOTH_OVER_WALL_LEAST);
  });

  it(`H5 (a): the puffs move no fewer px of the stick's box by ${MOVED_LEVELS} levels or more than before the trial (${PUFFS_PX_LEAST.rough} rough, ${PUFFS_PX_LEAST.film} film)`, () => {
    const px = boxPx(stickBox());
    const moved = px.filter(([x, y]) => Math.abs(lum(PIC, x, y) - lum(PUFFLESS, x, y)) >= MOVED_LEVELS).length;
    const told = `${tier}: the puffs move ${moved} of the stick's box's ${px.length} px by ${MOVED_LEVELS} levels or more`;
    console.log(`MEASURED ${told}`);
    expect(moved, told).toBeGreaterThanOrEqual(PUFFS_PX_LEAST[tier]);
  });

  it(`H5 (b): the stick's box rises no less than the picture with no haze did before the trial (+${STICK_RISE_LEAST.rough} rough, +${STICK_RISE_LEAST.film} film)`, () => {
    const stick = rise(boxPx(stickBox()));
    const told = `${tier}: the stick's box rises ${signed(stick)} over the draw with no flare`;
    console.log(`MEASURED ${told}`);
    expect(stick, told).toBeGreaterThanOrEqual(STICK_RISE_LEAST[tier]);
  });

  it(`H8, a guard: the flare's smoke stays in sight: the puffs lift no fewer px of the frame by ${LIFTED_LEVELS} levels or more than in the lowest of the pictures in which two readers found it in sight (${PUFFS_LIFT_LEAST.rough} rough, ${PUFFS_LIFT_LEAST.film} film)`, () => {
    const count = { frame: 0, wall: 0, darkened: 0 };
    for (let y = 0; y < SIZE.height; y++) {
      for (let x = 0; x < W; x++) {
        const by = lum(PIC, x, y) - lum(PUFFLESS, x, y);
        if (by <= -LIFTED_LEVELS) count.darkened++;
        if (by < LIFTED_LEVELS) continue;
        count.frame++;
        if (x >= WALL.x0 && x <= WALL.x1 && y >= WALL.y0 && y <= WALL.y1) count.wall++;
      }
    }
    const told = `${tier}: the ${noPuffs!.cut} puffs lift ${count.frame} of the frame's ${W * SIZE.height} px by ${LIFTED_LEVELS} levels of Lum or more, ${count.wall} of them in the far wall's box (${boxPx(WALL).length} px); they darken ${count.darkened} px by as much`;
    console.log(`MEASURED ${told}`);
    expect(noPuffs!.cut, "puffs were found and not drawn").toBeGreaterThan(0);
    expect(count.frame, told).toBeGreaterThanOrEqual(PUFFS_LIFT_LEAST[tier]);
  });
});
