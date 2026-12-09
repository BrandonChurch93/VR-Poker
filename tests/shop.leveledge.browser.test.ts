// THE HANGING SMOKE'S SHEETS ARE CUT BY THE TABLE'S TOP: A LEVEL EDGE ACROSS THE CLOTH (the lead's B4642, Dec 8, 2026).
//
// FOUND by the readers of the flare's sheet and by the print that followed: while the flare burns, a sheet of the
// hanging smoke (shop.flare.haze.N, a wide soft square that faces the lens, src/shop/flare3d.ts) reaches down through
// the table. The table's top hides the part of it that is behind the cloth, so the sheet's veil ends along ONE LEVEL
// LINE of px across the cloth: above the line the cloth wears the veil, below it the cloth is bare. The line walks
// down the picture as the burn goes on (the sheets drift).
//
// THE ROW. The take gag.use.flare.strike, the view "eyes" as tools/still.mjs draws it, 1360 by 765, both tiers, at
// tick 950 (the lead's) and at tick 1500 (late in the burn, the shop's choosing: the flare burns ticks 350 to 1550):
// over the cloth, from one row of px to the row below it, the hanging smoke's share of the picture steps by no more
// than LEVEL_EDGE_STEP_MOST in any channel.
//
// HOW IT IS MEASURED.
//   - Three pictures of the same tick: AS DRAWN; WITHOUT THE SHEETS (the sheets of the hanging smoke drawn at no
//     strength, every other thing as it is); BARE (every shape of the flare's left out).
//   - The hanging smoke's share at a px is AS DRAWN less WITHOUT THE SHEETS, in each channel, in the picture's own
//     levels (0 to 255).
//   - A px is of the cloth when the line from the lens through its middle comes down on the table's top inside the
//     felt's round (TABLE.feltY, TABLE.feltRadius), and it and every px against it by a side or by a corner are
//     greener than they are red in the BARE picture (a card, a chip, a hand, a glass are not).
//   - A row step is read on the px of the cloth that have a px of the cloth straight below them, AND where the
//     picture WITHOUT THE SHEETS itself steps by no more than this row's own bar between the two px in any channel.
//     Why the last: a veil over a cloth that steps shows that step thinned, and the bare cloth has two level steps of
//     its own in this take (rows 484/485 and 558/559, MEASURED Dec 8, 2026: green -6.3 and -10.3; they are the
//     light's, named to the lead in the shop's Mail 134). Those are not the sheets' edge and are not read here.
//   - The step of a pair of rows is the mean, over the px read, of the share above less the share below.
//   - A pair of rows with no px to read (the cloth without the sheets steps over the bar at every px of it) is one
//     this row is BLIND on. Each is told by its rows in the print; the row holds only that more pairs are read than
//     are not. An edge that stood on a blind pair alone would not be seen: the two ticks are there because it walks.
//
// THE BAR, the lead's to turn (B4642): 1.0 a row step in each channel. ITS REASON: the readers' control on plain
// cloth, where no sheet is cut, steps from -0.9 to +0.4 from one row to the next.
//
// THE SAME EDGE ON THE TABLE'S RIM (the lead's B4863, Dec 9, 2026). FOUND by the second reader of the sheet m382 in
// the picture as it stands: an arch on the right of the rim (about x 1017 to 1105, rows 680 to 692 at tick 1500) and
// a slant on the left of it. The rim is a ring, so the sheet's cut is not one whole level row of it as it is on the
// cloth: it is a short level stretch here and another there. So the rim's row reads short runs, not whole rows.
//   - A px is of the rim when the line from the lens through its middle comes down on the rail's top (TABLE.feltY
//     and TABLE.railRise) outside the felt's round and inside the table's (TABLE.feltRadius, TABLE.radius), AND the
//     rail is what is seen there: the BARE picture differs at that px from a fourth picture, BARE WITH THE RAIL LEFT
//     OUT (the meshes RAIL_MESHES). A hand, a sleeve or a glass over the rail is not the rail and is not read (a
//     first wording without this read a man's hand lying on the rail, rough, tick 950, row 523/524).
//   - A px is read when the px straight below it is of the rim too and the picture WITHOUT THE SHEETS steps by no
//     more than the bar between the two, as on the cloth.
//   - A RUN is RIM_RUN_PX read px side by side in one row. Its step, in each channel, is the mean over the run of
//     the hanging smoke's share above less the share below. No run steps by more than the same bar.
//   - WHY RIM_RUN_PX IS WHAT IT IS: one px alone carries the picture's own rounding (a whole level either way); the
//     shortest level stretch found over the bar as it stands was 12 px wide (film, tick 950, row 637, x 317 to 328,
//     MEASURED Dec 9, 2026), and a run must lie whole inside a stretch to tell it.
//
// HOW THE PICTURES ARE CUT INTO HOOKS (the lead's B4914 (4), Dec 9, 2026). No hook of this file is given longer than
// the standing browser files of the shop's group give theirs (HOOK_MS). A tick needs four pictures, and on film four
// do not fit in one hook of that length. So: one hook opens a tier's page and loads the take; four hooks draw a
// tick's four pictures, one picture a hook, and the last of them does the sums; one hook closes the page before the
// next tier's is opened (one page at a time). What a hook leaves for the next is kept in the page itself
// (window.levelEdge). Each hook prints its own seconds. The rows and their sums are as they were.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { TABLE } from "../src/scenes/table/layout";
import { HAZE } from "../src/shop/flare";

/** The lead's B4642: the most the hanging smoke's share may step from one row of px to the next, in each channel. */
const LEVEL_EDGE_STEP_MOST = 1.0;

const TAKE = "gag.use.flare.strike";
const TICKS = [950, 1500] as const;
const VIEW = { width: 1360, height: 765 } as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];

/** The longest a hook of this file may take: what the standing browser files of the shop's group give theirs (B4914 (4)). */
const HOOK_MS = 240_000;

/** The rim's row: read px side by side in one row that make one run (see the head of this file for why this many). */
const RIM_RUN_PX = 9;
/** The meshes that are the rail in the table's own model (src/scenes/table/draw.ts names them so). */
const RAIL_MESHES = ["tablerail", "tablerailtape"] as const;

/** One pair of rows of px: `y` and the row below it. */
interface RowPair { y: number; cloth: number; read: number; step: [number, number, number]; share: [number, number, number] }
/** One run of the rim: RIM_RUN_PX px from `x` in row `y`, and the same px one row below. */
interface RimRun { y: number; x: number; step: [number, number, number] }
interface Rim { found: string[]; ring: number; seen: number; read: number; runs: number; over: number; overRows: number[]; greatest: RimRun[] }
interface Read { tick: number; w: number; h: number; sheets: number; burning: boolean; rows: RowPair[]; rim: Rim }

/** What a step in the page is told. */
const TOLD = {
  seed: config.seed,
  take: TAKE,
  heights: Array.from({ length: HAZE.sheets }, (_, i) => HAZE.lowY + ((HAZE.highY - HAZE.lowY) * (i + 0.5)) / HAZE.sheets),
  // The narrowest a sheet is made (src/shop/flare3d.ts: HAZE.acrossM * (0.75 + 0.5 * a lot between 0 and 1)).
  across: HAZE.acrossM * 0.75,
  feltY: TABLE.feltY,
  feltRadius: TABLE.feltRadius,
  most: LEVEL_EDGE_STEP_MOST,
  railY: TABLE.feltY + TABLE.railRise,
  radius: TABLE.radius,
  run: RIM_RUN_PX,
  rails: [...RAIL_MESHES],
};
type Told = typeof TOLD & { tick: number };
/** The page as tools/lib/page.mjs opens it. */
interface Opened { page: { evaluate: (step: unknown, told: Told) => Promise<unknown> }; close: () => Promise<void> }

// THE STEPS. Each runs in the page, so each stands alone: nothing of this file is in reach inside one.
/* eslint-disable @typescript-eslint/no-explicit-any */
/** Loads the take and keeps the scene for the steps that follow. */
const loadIn = async ({ seed, take }: Told): Promise<void> => {
  const w = window as any;
  const v = w.vrPoker;
  const made = await v.makeTake({ preset: take, seed });
  await v.loadTake(made.text);
  let scene = w.vrPokerWorld.lights.group;
  while (scene.parent) scene = scene.parent;
  w.levelEdge = { scene, was: scene.onBeforeRender };
};

/** The first picture of a tick. */
const drawnIn = async ({ tick }: Told): Promise<void> => {
  const w = window as any;
  const v = w.vrPoker;
  const kept = w.levelEdge;
  const { scene, was } = kept;
  const frame = tick / 2;
  // AS DRAWN, and the lens that drew it.
  let lens: { world: number[]; unproject: number[] } | null = null;
  scene.onBeforeRender = function (...a: any[]) {
    if (!lens && a[2] && a[2].isPerspectiveCamera) lens = { world: Array.from(a[2].matrixWorld.elements), unproject: Array.from(a[2].projectionMatrixInverse.elements) };
    return was.apply(this, a);
  };
  const drawn = await v.still("eyes", frame);
  scene.onBeforeRender = was;
  kept.drawn = drawn;
  kept.lens = lens;
  kept.burning = !!v.state()?.shop?.flare;
};

/** The second picture of a tick. */
const withoutIn = async ({ tick, heights, across }: Told): Promise<void> => {
  const w = window as any;
  const v = w.vrPoker;
  const kept = w.levelEdge;
  const { scene, was } = kept;
  const frame = tick / 2;
  // WITHOUT THE SHEETS: the hanging smoke's sheets are the pieces of the flare's set as wide as a sheet is
  // made and at a sheet's own height; each is drawn at no strength.
  let sheets = 0;
  scene.onBeforeRender = function (...a: any[]) {
    scene.traverse((o: any) => {
      if (o.name !== "shop.flare.pieces" || !o.isMesh) return;
      const g = o.geometry;
      const n = g.drawRange.count / 6;
      const p = g.attributes.position;
      const s = g.attributes.aSize;
      const c = g.attributes.aColor;
      let k = 0;
      for (let i = 0; i < n; i++) {
        const y = p.getY(i * 4) + o.position.y;
        if (!(s.getX(i * 4) >= across - 1e-4 && heights.some((h) => Math.abs(h - y) < 1e-4))) continue;
        k++;
        for (let q = 0; q < 4; q++) c.setW(i * 4 + q, 0);
      }
      c.needsUpdate = true;
      sheets = k;
    });
    return was.apply(this, a);
  };
  const without = await v.still("eyes", frame);
  scene.onBeforeRender = was;
  kept.without = without;
  kept.sheets = sheets;
};

/** The third picture of a tick. The flare's shapes stay left out for the fourth. */
const bareIn = async ({ tick }: Told): Promise<void> => {
  const w = window as any;
  const v = w.vrPoker;
  const kept = w.levelEdge;
  const { scene } = kept;
  const frame = tick / 2;
  // BARE: every shape of the flare's left out.
  const hid: [any, number][] = [];
  scene.traverse((o: any) => {
    let p = o;
    let ofFlare = false;
    while (p) {
      if (typeof p.name === "string" && p.name.startsWith("shop.flare")) ofFlare = true;
      p = p.parent;
    }
    if (ofFlare && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) {
      hid.push([o, o.layers.mask]);
      o.layers.mask = 0;
    }
  });
  kept.hid = hid;
  kept.bare = await v.still("eyes", frame);
};

/** The fourth picture of a tick, every shape put back, and the sums over the four. */
const sumsIn = async ({ tick, feltY, feltRadius, most, railY, radius, run, rails }: Told): Promise<unknown> => {
  const w = window as any;
  const v = w.vrPoker;
  const kept = w.levelEdge;
  const { scene, drawn, without, lens, sheets, burning } = kept;
  const bareUrl: string = kept.bare;
  const hid: [any, number][] = kept.hid;
  const frame = tick / 2;
  const pxOf = async (url: string): Promise<{ w: number; h: number; d: Uint8ClampedArray }> => {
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
  // BARE WITH THE RAIL LEFT OUT: the rim's row reads only the px where the rail itself is seen.
  const found: string[] = [];
  scene.traverse((o: any) => {
    if (!o.isMesh || !rails.includes(o.name)) return;
    found.push(o.name);
    hid.push([o, o.layers.mask]);
    o.layers.mask = 0;
  });
  const noRailUrl = await v.still("eyes", frame);
  for (const [o, m] of hid) o.layers.mask = m;
  kept.hid = [];
  kept.drawn = kept.without = kept.bare = null;
  const A = await pxOf(drawn);
  const N = await pxOf(without);
  const B = await pxOf(bareUrl);
  const R = await pxOf(noRailUrl);
  const W = A.w;
  const H = A.h;
  // The px whose line from the lens comes down on the table's top inside the felt's round.
  const L = lens!;
  const onFelt = new Uint8Array(W * H);
  const onRing = new Uint8Array(W * H);
  const eye = [L.world[12], L.world[13], L.world[14]];
  const through = (m: number[], x: number, y: number, z: number, ww: number): [number, number, number, number] => [m[0] * x + m[4] * y + m[8] * z + m[12] * ww, m[1] * x + m[5] * y + m[9] * z + m[13] * ww, m[2] * x + m[6] * y + m[10] * z + m[14] * ww, m[3] * x + m[7] * y + m[11] * z + m[15] * ww];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = through(L.unproject, ((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5, 1);
      const p = through(L.world, u[0] / u[3], u[1] / u[3], u[2] / u[3], 1);
      const d = [p[0] / p[3] - eye[0], p[1] / p[3] - eye[1], p[2] / p[3] - eye[2]];
      if (!(d[1] < 0)) continue;
      const t = (feltY - eye[1]) / d[1];
      if (!(t > 0)) continue;
      if (Math.hypot(eye[0] + d[0] * t, eye[2] + d[2] * t) <= feltRadius) onFelt[y * W + x] = 1;
      const tr = (railY - eye[1]) / d[1];
      const rr = Math.hypot(eye[0] + d[0] * tr, eye[2] + d[2] * tr);
      if (tr > 0 && rr > feltRadius && rr <= radius) onRing[y * W + x] = 1;
    }
  const green = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) green[i] = onFelt[i] && B.d[i * 4 + 1] > B.d[i * 4] ? 1 : 0;
  const cloth = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      let ok = 1;
      for (let dy = -1; dy <= 1 && ok; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if (!green[(y + dy) * W + x + dx]) {
            ok = 0;
            break;
          }
      cloth[y * W + x] = ok;
    }
  const rows: any[] = [];
  for (let y = 0; y < H - 1; y++) {
    let both = 0;
    let n = 0;
    const step = [0, 0, 0];
    const share = [0, 0, 0];
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const j = i + W;
      if (!cloth[i] || !cloth[j]) continue;
      both++;
      let level = true;
      for (let c = 0; c < 3; c++) if (Math.abs(N.d[i * 4 + c] - N.d[j * 4 + c]) > most) level = false;
      if (!level) continue;
      n++;
      for (let c = 0; c < 3; c++) {
        const above = A.d[i * 4 + c] - N.d[i * 4 + c];
        const below = A.d[j * 4 + c] - N.d[j * 4 + c];
        step[c] += above - below;
        share[c] += above;
      }
    }
    if (both > 0) rows.push({ y, cloth: both, read: n, step: step.map((q) => (n ? q / n : 0)), share: share.map((q) => (n ? q / n : 0)) });
  }
  // THE RIM: the px of the ring where the rail is seen; runs of read px side by side.
  const rimPx = new Uint8Array(W * H);
  let ring = 0;
  let seen = 0;
  for (let i = 0; i < W * H; i++) {
    if (!onRing[i]) continue;
    ring++;
    if (B.d[i * 4] !== R.d[i * 4] || B.d[i * 4 + 1] !== R.d[i * 4 + 1] || B.d[i * 4 + 2] !== R.d[i * 4 + 2]) {
      rimPx[i] = 1;
      seen++;
    }
  }
  let rimRead = 0;
  let runs = 0;
  let over = 0;
  const overRows = new Set<number>();
  const all: { y: number; x: number; step: number[]; g: number }[] = [];
  for (let y = 0; y < H - 1; y++) {
    let side = 0;
    const sum = [0, 0, 0];
    const steps: number[][] = [];
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const j = i + W;
      let ok = rimPx[i] === 1 && rimPx[j] === 1;
      if (ok) for (let c = 0; c < 3; c++) if (Math.abs(N.d[i * 4 + c] - N.d[j * 4 + c]) > most) ok = false;
      if (!ok) {
        side = 0;
        sum[0] = sum[1] = sum[2] = 0;
        steps.length = 0;
        continue;
      }
      rimRead++;
      const st = [0, 1, 2].map((c) => A.d[i * 4 + c] - N.d[i * 4 + c] - (A.d[j * 4 + c] - N.d[j * 4 + c]));
      steps.push(st);
      for (let c = 0; c < 3; c++) sum[c] += st[c];
      side++;
      if (side > run) {
        const gone = steps.shift()!;
        for (let c = 0; c < 3; c++) sum[c] -= gone[c];
      }
      if (side >= run) {
        const step = sum.map((q) => q / run);
        const g = Math.max(...step.map((q) => Math.abs(q)));
        runs++;
        if (g > most) {
          over++;
          overRows.add(y);
        }
        all.push({ y, x: x - run + 1, step, g });
      }
    }
  }
  all.sort((a, b) => b.g - a.g);
  const rim = { found, ring, seen, read: rimRead, runs, over, overRows: [...overRows].sort((a, b) => a - b), greatest: all.slice(0, 6).map((q) => ({ y: q.y, x: q.x, step: q.step })) };
  return { tick, w: W, h: H, sheets, burning, rows, rim };
};
/* eslint-enable @typescript-eslint/no-explicit-any */

const told = (v: readonly number[]): string => v.map((q) => (q >= 0 ? "+" : "") + q.toFixed(2)).join(" ");
const greatest = (p: RowPair): number => Math.max(...p.step.map((q) => Math.abs(q)));

describe("the hanging smoke's sheets and the table's top: no level edge across the cloth (B4642)", () => {
  const reads = new Map<string, Read>();
  let opened: Opened | null = null;
  const shut = async (): Promise<void> => {
    const o = opened;
    opened = null;
    if (o) await o.close();
  };
  /** One hook, its own seconds printed. */
  const hook = (what: string, does: () => Promise<void>): void => {
    beforeAll(async () => {
      const from = performance.now();
      await does();
      console.log(`MEASURED the hook "${what}": ${((performance.now() - from) / 1000).toFixed(1)} s of the ${HOOK_MS / 1000} s a hook may take`);
    }, HOOK_MS);
  };
  // One page at a time: a tier's page is closed before the next tier's is opened.
  for (const tier of TIERS) {
    hook(`${tier}: the page is opened and the take loaded`, async () => {
      opened = (await openPage({ width: VIEW.width, height: VIEW.height, tier, seed: config.seed, query: { preset: TAKE } })) as Opened;
      await opened.page.evaluate(loadIn, { ...TOLD, tick: TICKS[0] });
    });
    for (const tick of TICKS) {
      const step: Told = { ...TOLD, tick };
      hook(`${tier}, tick ${tick}: AS DRAWN`, async () => {
        await opened!.page.evaluate(drawnIn, step);
      });
      hook(`${tier}, tick ${tick}: WITHOUT THE SHEETS`, async () => {
        await opened!.page.evaluate(withoutIn, step);
      });
      hook(`${tier}, tick ${tick}: BARE`, async () => {
        await opened!.page.evaluate(bareIn, step);
      });
      hook(`${tier}, tick ${tick}: BARE WITH THE RAIL LEFT OUT, and the sums`, async () => {
        reads.set(`${tier} ${tick}`, (await opened!.page.evaluate(sumsIn, step)) as Read);
      });
    }
    hook(`${tier}: the page is closed`, shut);
  }
  afterAll(async () => {
    reads.clear();
    await shut();
  });

  for (const tier of TIERS)
    for (const tick of TICKS) {
      it(`${tier}, tick ${tick}: the flare burns, every sheet of the hanging smoke is found, and more pairs of rows of the cloth are read than are not`, () => {
        const r = reads.get(`${tier} ${tick}`)!;
        expect([r.w, r.h]).toEqual([VIEW.width, VIEW.height]);
        expect(r.burning).toBe(true);
        expect(r.sheets).toBe(HAZE.sheets);
        // A pair of rows with no px read is one the row is BLIND on: the cloth without the sheets steps by more than
        // the bar at every px of it. They are told by name, never left out in silence.
        const blind = r.rows.filter((p) => p.read === 0);
        const seen = r.rows.filter((p) => p.read > 0);
        const least = seen.reduce((a, p) => (p.read < a.read ? p : a), seen[0]);
        const most = r.rows.reduce((a, p) => (p.cloth > a.cloth ? p : a), r.rows[0]);
        const line = `MEASURED ${tier}, ${TAKE}, tick ${tick}, ${r.w}x${r.h}: ${r.sheets} sheets found; ${r.rows.length} pairs of rows of the cloth, rows ${r.rows[0].y} to ${r.rows[r.rows.length - 1].y + 1}; read ${seen.length}, BLIND ${blind.length}${blind.length ? ` (rows ${blind.map((p) => `${p.y}/${p.y + 1} of ${p.cloth} px`).join(", ")})` : ""}; px read in a pair that is read, least ${least ? `${least.read} (rows ${least.y}/${least.y + 1}, of ${least.cloth} px of the cloth)` : "none"}; widest pair ${most.cloth} px of the cloth (rows ${most.y}/${most.y + 1})`;
        console.log(line);
        expect(seen.length, line).toBeGreaterThan(blind.length);
      });

      it(`${tier}, tick ${tick}: NO LEVEL EDGE: the hanging smoke's share steps by no more than ${LEVEL_EDGE_STEP_MOST.toFixed(1)} from one row of the cloth to the next, in each channel`, () => {
        const r = reads.get(`${tier} ${tick}`)!;
        const over = r.rows.filter((p) => greatest(p) > LEVEL_EDGE_STEP_MOST);
        const worst = [...r.rows].sort((a, b) => greatest(b) - greatest(a)).slice(0, 4);
        const line = `MEASURED ${tier}, ${TAKE}, tick ${tick}: pairs of rows over ${LEVEL_EDGE_STEP_MOST.toFixed(1)}: ${over.length} of ${r.rows.length}; the greatest steps (red green blue): ${worst.map((p) => `rows ${p.y}/${p.y + 1} [${told(p.step)}] on ${p.read} px of ${p.cloth}, the share above [${told(p.share)}]`).join(" | ")}`;
        console.log(line);
        for (const p of r.rows) for (const c of [0, 1, 2]) expect(Math.abs(p.step[c]), `${line} :: rows ${p.y}/${p.y + 1}, channel ${c}`).toBeLessThanOrEqual(LEVEL_EDGE_STEP_MOST);
      });

      it(`${tier}, tick ${tick}: THE RIM: the rail is found by its meshes' names, it is seen, and runs of it are read`, () => {
        const m = reads.get(`${tier} ${tick}`)!.rim;
        const line = `MEASURED ${tier}, ${TAKE}, tick ${tick}: the rail's meshes found: ${m.found.join(", ") || "NONE"}; px of the ring ${m.ring}, of them the rail is seen at ${m.seen}; px read ${m.read}; runs of ${RIM_RUN_PX} read ${m.runs}`;
        console.log(line);
        expect([...m.found].sort(), `THE ROW DID NOT FIND THE RAIL BY ITS MESHES' NAMES :: ${line}`).toEqual([...RAIL_MESHES].sort());
        expect(m.seen, line).toBeGreaterThan(0);
        expect(m.runs, line).toBeGreaterThan(0);
      });

      it(`${tier}, tick ${tick}: NO EDGE ON THE RIM: over no run of ${RIM_RUN_PX} px of the rail side by side does the hanging smoke's share step by more than ${LEVEL_EDGE_STEP_MOST.toFixed(1)} to the row below, in each channel`, () => {
        const m = reads.get(`${tier} ${tick}`)!.rim;
        const line = `MEASURED ${tier}, ${TAKE}, tick ${tick}: runs of the rim over ${LEVEL_EDGE_STEP_MOST.toFixed(1)}: ${m.over} of ${m.runs}${m.over ? ` (rows ${m.overRows.map((y) => `${y}/${y + 1}`).join(", ")})` : ""}; the greatest steps (red green blue): ${m.greatest.map((q) => `rows ${q.y}/${q.y + 1} x ${q.x} to ${q.x + RIM_RUN_PX - 1} [${told(q.step)}]`).join(" | ")}`;
        console.log(line);
        expect(m.over, line).toBe(0);
      });
    }
});
