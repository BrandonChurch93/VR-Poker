// B3074 (3), B3108: the page's own counts on Donnie's upper teeth at his laugh's peak, close from the seat's eye
// (1600 x 900 at 26.3 degrees, as the readers' sheets m110 and m122 hold him), on both tiers.
//
// The page draws him twice with the same face held: once as it stands (his lamps), once with the paint of his head alone
// (every material under donnie_head_mount swapped for one that takes no light, then put back). The second picture gives
// the upper row's outline whatever the light does to it; the counts are read on the first, inside that outline.
//
// (1) THE DARK OVER THE TOOTH TOPS (B3074 (3)): in each column of the row, the px under lum DARK that stand in one run
//     right above the first lit px of the tooth (lum LIT or more). The copy of F3 holds 0 (reader ka7 on sheet m110, who
//     counts 199 to 510 px on the six cells of that sheet: rough 510, 416, 398; film 275, 199, 212). The bar is the
//     copy's 0; it is the lead's to set.
// (2) THE SLITS, the page's count (B3108 (ii)): the columns of the row (SLIT_ENDS at each end left out) whose light,
//     as a mean over the column's own stretch of the outline, is under SLIT_SHARE of the row's median. A bar for rough
//     (0 columns); on film a reading with no bar until a reader sees slits on film.
//
// A trial head can be laid under the page without touching the tree: DONNIE_MOUTHPAGE_ROUGH=/path/head.glb and
// DONNIE_MOUTHPAGE_FILM=/path/head.glb (the page is then served that file as his head of that tier; the row says so).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 1600;
const H = 900;
const SEAT_EYE = [0, 1.25, 0.898] as const;
const AIM = [0.827, 1.26, 0] as const;
const FOV = 26.3;
/** His laugh's peak as the unit rows and the readers' sheets hold it (F1.31's widest mouth). */
const LAUGH_PEAK: Record<string, number> = { jawOpen: 0.6, mouthSmileLeft: 1.0, mouthSmileRight: 1.0, cheekSquintLeft: 0.75, cheekSquintRight: 0.75, mouthLowerDownLeft: 1.0, mouthLowerDownRight: 1.0, mouthUpperUpLeft: 0.25, mouthUpperUpRight: 0.25, browOuterUpLeft: 0.34, browOuterUpRight: 0.38, browInnerUp: 0.36 };
/** The part of the picture that holds his mouth at this camera (px). */
const BOX = { x0: 642, y0: 443, x1: 962, y1: 661 } as const;
const DARK = 70;
const LIT = 90;
const SLIT_SHARE = 0.8;
const SLIT_ENDS = 6;
const DARK_OVER_TOPS_BAR = 0;
const SLIT_COLUMNS_BAR = 0;

interface Read {
  columns: number;
  first: number;
  last: number;
  outlinePx: number;
  rowLight: number;
  rowMedian: number;
  darkOverTops: number;
  darkColumns: number;
  darkTallest: number;
  darkAboveOutline: number;
  slits: number[];
  slitsUnder07: number;
  meshesSwapped: number;
  shapesSet: number;
}

const runsOf = (xs: number[]): string => {
  const out: [number, number][] = [];
  for (const x of xs) { if (out.length && out[out.length - 1]![1] === x - 1) out[out.length - 1]![1] = x; else out.push([x, x]); }
  return out.map(([a, b]) => `${a}+${b - a + 1}`).join(" ") || "none";
};

async function readTier(tier: "rough" | "film"): Promise<{ read: Read; head: string }> {
  const port = 4900 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
  const stopSrv = () => { try { if (srv.pid) process.kill(-srv.pid); } catch { /* gone */ } };
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    for (let i = 0; i < 60; i++) {
      try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
    }
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      // the page's own src/world/lights.ts is served with one line added that names the scene's root on window
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      const trial = tier === "rough" ? process.env.DONNIE_MOUTHPAGE_ROUGH : process.env.DONNIE_MOUTHPAGE_FILM;
      if (trial) {
        const buf = fs.readFileSync(trial);
        await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route: { fulfill: (opts: unknown) => Promise<void> }) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }));
      }
      await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), { timeout: 240_000 });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      const read = await page.evaluate(async (a: { eye: number[]; aim: number[]; fov: number; shapes: Record<string, number>; box: { x0: number; y0: number; x1: number; y1: number }; dark: number; lit: number; share: number; ends: number }): Promise<Read> => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const win = window as any;
        const api = win.vrPoker;
        const w = api.state();
        w.tick = 1260; w.talk.speaking.length = 0;
        const m = w.men.Donnie;
        m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0; m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
        m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = a.eye; m.lookSince = 1080;
        api.setCamera(a.eye, a.aim, a.fov);
        api.still("eyes");
        // the hook stands once the page has drawn
        const T = win.__THREE_REF, root = win.__WORLD_ROOT;
        if (!root || !T) throw new Error("the page gave no hook to its scene");
        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
        // the face held against the page's own writing while the two pictures are drawn, then put back
        const meshes: any[] = [];
        mount.traverse((o: any) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); });
        const kept = meshes.map((o) => o.morphTargetInfluences.slice());
        let shapesSet = 0;
        for (const o of meshes) for (const [k, i] of Object.entries(o.morphTargetDictionary as Record<string, number>)) {
          if (k in a.shapes) { o.morphTargetInfluences[i] = a.shapes[k]; shapesSet++; } else if (!k.startsWith("eye")) o.morphTargetInfluences[i] = 0;
        }
        const real = meshes.map((o) => o.morphTargetInfluences);
        meshes.forEach((o) => { o.morphTargetInfluences = new Proxy(o.morphTargetInfluences, { set: () => true }); });
        const pixels = async (url: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("the still did not load")); img.src = url; });
          const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
          const g = c.getContext("2d")!; g.drawImage(img, 0, 0);
          if (img.width !== 1600 || img.height !== 900) throw new Error(`the still is ${img.width} x ${img.height}`);
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        let lamps: Uint8ClampedArray, paint: Uint8ClampedArray; let meshesSwapped = 0;
        const swapped: [any, any][] = [];
        try {
          lamps = await pixels(api.still("eyes"));
          mount.traverse((o: any) => {
            if (!o.isMesh || !o.material) return;
            const bare = (mat: any): any => new T.MeshBasicMaterial({ map: mat.map ?? null, color: mat.color ? mat.color.clone() : 0xffffff, vertexColors: !!mat.vertexColors, side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity ?? 1, alphaTest: mat.alphaTest ?? 0, toneMapped: false });
            swapped.push([o, o.material]);
            o.material = Array.isArray(o.material) ? o.material.map(bare) : bare(o.material);
            meshesSwapped++;
          });
          paint = await pixels(api.still("eyes"));
        } finally {
          for (const [o, mat] of swapped) o.material = mat;
          meshes.forEach((o, i) => { o.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i]!.length; k++) o.morphTargetInfluences[k] = kept[i]![k]; });
        }
        const WW = 1600;
        const lum = (d: Uint8ClampedArray, x: number, y: number): number => { const i = (y * WW + x) * 4; return 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!; };
        const tooth = (x: number, y: number): boolean => {
          const i = (y * WW + x) * 4; const r = paint[i]!, g = paint[i + 1]!, b = paint[i + 2]!;
          const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
          return lum(paint, x, y) > 0.55 * 255 && (hi - lo) / (hi + 1e-6) < 0.3;
        };
        const { x0, y0, x1, y1 } = a.box;
        let yMin = 1e9, yMax = -1;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (tooth(x, y)) { yMin = Math.min(yMin, y); yMax = Math.max(yMax, y); }
        const yMid = (yMin + yMax) >> 1;
        const cols: { x: number; top: number; end: number; light: number }[] = [];
        let outlinePx = 0, lightSum = 0;
        for (let x = x0; x < x1; x++) {
          let top = -1;
          for (let y = y0; y < y1; y++) if (tooth(x, y)) { top = y; break; }
          if (top < 0 || top > yMid) continue;
          let end = top; while (end + 1 < y1 && tooth(x, end + 1)) end++;
          let s = 0; for (let y = top; y <= end; y++) s += lum(lamps, x, y);
          cols.push({ x, top, end, light: s / (end - top + 1) }); outlinePx += end - top + 1; lightSum += s;
        }
        if (!cols.length) return { columns: 0, first: 0, last: 0, outlinePx: 0, rowLight: 0, rowMedian: 0, darkOverTops: 0, darkColumns: 0, darkTallest: 0, darkAboveOutline: 0, slits: [], slitsUnder07: 0, meshesSwapped, shapesSet };
        const sorted = cols.map((c) => c.light).sort((p, q) => p - q);
        const median = (sorted[(sorted.length - 1) >> 1]! + sorted[sorted.length >> 1]!) / 2;
        const first = cols[0]!.x, last = cols[cols.length - 1]!.x;
        const inside = cols.filter((c) => c.x > first + a.ends && c.x < last - a.ends);
        let darkOverTops = 0, darkColumns = 0, darkTallest = 0, darkAboveOutline = 0;
        for (const c of cols) {
          let from = c.end + 1;
          for (let y = c.top; y <= c.end; y++) if (lum(lamps, c.x, y) >= a.lit) { from = y; break; }
          let n = 0; for (let y = from - 1; y > 0 && lum(lamps, c.x, y) < a.dark; y--) n++;
          darkOverTops += n; if (n) darkColumns++; darkTallest = Math.max(darkTallest, n);
          for (let y = c.top - 1; y > 0 && lum(lamps, c.x, y) < a.dark; y--) darkAboveOutline++;
        }
        return {
          columns: cols.length, first, last, outlinePx, rowLight: +(lightSum / outlinePx / 255).toFixed(3), rowMedian: +(median / 255).toFixed(3),
          darkOverTops, darkColumns, darkTallest, darkAboveOutline,
          slits: inside.filter((c) => c.light < a.share * median).map((c) => c.x), slitsUnder07: inside.filter((c) => c.light < 0.7 * median).length, meshesSwapped, shapesSet,
        };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      }, { eye: [...SEAT_EYE], aim: [...AIM], fov: FOV, shapes: LAUGH_PEAK, box: { ...BOX }, dark: DARK, lit: LIT, share: SLIT_SHARE, ends: SLIT_ENDS });
      return { read, head: trial ? `the trial head ${trial}` : "the tree's own head" };
    } finally {
      await ctx.close();
    }
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("the page's own counts on Donnie's upper teeth at his laugh's peak, close from the seat's eye (1600 x 900 at 26.3 degrees; B3074 (3), B3108)", () => {
  const reads = new Map<string, Promise<{ read: Read; head: string }>>();
  const of = (tier: "rough" | "film"): Promise<{ read: Read; head: string }> => {
    if (!reads.has(tier)) reads.set(tier, readTier(tier));
    return reads.get(tier)!;
  };
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: no dark px stands between his lip's edge and the tops of his upper teeth (the copy of F3: ${DARK_OVER_TOPS_BAR}; reader ka7 on sheet m110 counts 199 to 510)`, async () => {
      const { read: r, head } = await of(tier);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns, x ${r.first} to ${r.last}, outline ${r.outlinePx} px (${r.meshesSwapped} meshes drawn with paint alone, ${r.shapesSet} shapes set); the dark over the tooth tops ${r.darkOverTops} px in ${r.darkColumns} columns, the tallest run ${r.darkTallest} px (px under lum ${DARK} right above the first px of the tooth at lum ${LIT} or more; bar ${DARK_OVER_TOPS_BAR}); above the outline's own top ${r.darkAboveOutline} px. Beside it, reader ka7 on sheet m110: rough 510, 416, 398; film 275, 199, 212; the copy 0`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.shapesSet, "the laugh's shapes were set on his head").toBeGreaterThan(0);
      expect(r.darkOverTops, `dark px over the tooth tops in ${r.darkColumns} of ${r.columns} columns, the tallest run ${r.darkTallest} px`).toBeLessThanOrEqual(DARK_OVER_TOPS_BAR);
    }, 480_000);
    it(tier === "rough"
      ? `${tier}: no column inside his upper row (the ${SLIT_ENDS} at each end left out) is lit under ${SLIT_SHARE} of the row's median on the page's still (B3108 (ii), the page's count of the slits between his teeth)`
      : `${tier}: the reading with no bar (B3108 (ii), until a reader sees slits on film) of the columns inside his upper row (the ${SLIT_ENDS} at each end left out) lit under ${SLIT_SHARE} of the row's median on the page's still`, async () => {
      const { read: r, head } = await of(tier);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: the page's count of the slits: ${r.slits.length} columns of ${r.columns} lit under ${SLIT_SHARE} of the row's median (${runsOf(r.slits.map((x) => x - BOX.x0))}, counted from the box's left edge at x ${BOX.x0}); under 0.7: ${r.slitsUnder07}; the row's light ${r.rowLight} of white as a mean, ${r.rowMedian} as the columns' median${tier === "rough" ? `; bar ${SLIT_COLUMNS_BAR}` : "; no bar"}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      if (tier === "rough") expect(r.slits.length, `columns lit under ${SLIT_SHARE} of the row's median: ${runsOf(r.slits.map((x) => x - BOX.x0))}`).toBeLessThanOrEqual(SLIT_COLUMNS_BAR);
    }, 480_000);
  }
});
