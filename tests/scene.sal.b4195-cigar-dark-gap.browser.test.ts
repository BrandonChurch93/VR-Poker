// B4195 / B4224 (4): NOT MET red row — dark gap between cigar's lower side and lower lip at laugh (F1.03 f124).
// Drawn natively at 480x360 (dart=0, fov=13.3, zero post-draw scaling).
// Measure: vertical count of dark cavity px (L < 22, 3-col mean, y=235..299) across x = 272..296 (step 8)
//          divided by cigar barrel thickness T_vert (median vertical span at x=335..355 step 5).
// Copy F1 (480x360): max dark gap = 4 px / 48.0 px = 0.083 T_vert (mean 1.75 px = 0.036 T_vert).
// Bar: maxGap / T_vert <= 0.167 (2x F1 max; F1 itself is 0.083).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { readTheList } from "../src/sound/testing/listread";
import { makeWorldTake, worldTakeText } from "../src/capture/worldtake";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 480;
const H = 360;
const SEAT_EYE: [number, number, number] = [0, 1.25, 0.898];
const MAX_GAP_RATIO = 0.167;

function measureDarkGap(rgba: number[], w: number, h: number) {
  const luma = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
  };
  const colMean = (x: number, y0: number, y1: number) => {
    const out: number[] = [];
    for (let y = y0; y < y1; y++) {
      out.push((luma(x - 1, y) + luma(x, y) + luma(x + 1, y)) / 3);
    }
    return out;
  };
  const tVals: number[] = [];
  for (let x = 335; x <= 355; x += 5) {
    const col = colMean(x, 210, 320);
    const d: number[] = [];
    for (let i = 0; i < col.length - 1; i++) d.push(col[i + 1] - col[i]);
    let topI = 0;
    const half = Math.floor(d.length / 2);
    for (let i = 1; i < half; i++) if (d[i] < d[topI]) topI = i;
    let botI = topI + 15;
    for (let i = topI + 16; i < d.length; i++) if (d[i] > d[botI]) botI = i;
    tVals.push(botI - topI);
  }
  tVals.sort((a, b) => a - b);
  const tVert = tVals.length % 2 === 1 ? tVals[(tVals.length - 1) / 2] : (tVals[tVals.length / 2 - 1] + tVals[tVals.length / 2]) / 2;
  const gaps: number[] = [];
  for (const x of [272, 280, 288, 296]) {
    const col = colMean(x, 235, 300);
    gaps.push(col.filter((v) => v < 22).length);
  }
  const maxGapPx = Math.max(...gaps);
  const meanGapPx = Number((gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(2));
  const maxRatio = Number((maxGapPx / tVert).toFixed(3));
  return { tVert, maxGapPx, meanGapPx, maxRatio, h };
}

describe("B4195: NOT MET — dark gap under cigar at laugh (native 480x360, F1 bar 0.083 T_vert)", () => {
  let srv: ChildProcess | null = null;
  let browser: any = null;
  let baseUrl = "";
  let takeText = "";

  beforeAll(async () => {
    await readTheList();
    takeText = worldTakeText(makeWorldTake({ preset: "night.first", seed: 1988, line: "F1.03", captions: false }));
    const port = 4500 + Math.floor(Math.random() * 400);
    baseUrl = `http://127.0.0.1:${port}/`;
    srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
      cwd: ROOT, stdio: "ignore", detached: true,
    });
    browser = await chromium.launch({
      headless: true,
      args: [
        "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
        "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-vsync",
        "--disable-frame-rate-limit", "--force-color-profile=srgb", "--force-device-scale-factor=1",
      ],
    });
    for (let i = 0; i < 60; i++) {
      try { const r = await fetch(baseUrl); if (r.ok) break; } catch {}
      await new Promise((r) => setTimeout(r, 250));
    }
  }, 60_000);

  afterAll(async () => {
    if (browser) await browser.close();
    try { if (srv?.pid) process.kill(-srv.pid); } catch {}
  });

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: max dark gap (L<22, x=272..296) / T_vert <= ${MAX_GAP_RATIO} (2x F1 max 0.083)`, async () => {
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      try {
        await page.goto(
          `${baseUrl}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&dart=0&width=64&height=48`,
          { waitUntil: "domcontentloaded" },
        );
        await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 90_000 });
        await page.evaluate(() => (window as any).vrPoker.ready);
        const rgba: number[] = await page.evaluate(async ({ seatEye, w, h, tkText }: any) => {
          const v = (window as any).vrPoker;
          v.setCaptions(false);
          await v.loadTake(tkText);
          v.setFormat(64, 48);
          await v.frame(124);
          let root = (window as any).vrPokerWorld?.lights?.group;
          while (root && root.parent) root = root.parent;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);
          const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
          const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
          const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
          v.setFormat(w, h);
          v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], 13.3);
          await v.frame(124);
          const url = await v.png();
          const img = new Image();
          await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url; });
          const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
          const ctx = cv.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          return Array.from(ctx.getImageData(0, 0, w, h).data);
        }, { seatEye: SEAT_EYE, w: W, h: H, tkText: takeText });
        const m = measureDarkGap(rgba, W, H);
        console.log(`B4195_CIGAR_DARK_GAP (${tier}, 480x360): maxGap=${m.maxGapPx}px meanGap=${m.meanGapPx}px T_vert=${m.tVert}px ratio=${m.maxRatio}`);
        expect(m.maxRatio, `${tier} dark gap under cigar / T_vert`).toBeLessThanOrEqual(MAX_GAP_RATIO);
      } finally {
        await page.close();
      }
    }, 180_000);
  }
});
