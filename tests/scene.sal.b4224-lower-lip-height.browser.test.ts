// B4224 (3): NOT MET red row — lower-lip height / cigar thickness at laugh (F1.03 f124).
// Drawn natively at 480x360 (dart=0, fov=13.3, zero post-draw scaling).
// Measure: H_lip = vertical px at mouth centre (x=238, 3-col mean) from first lip px below dark opening (L<55)
//          to darkest chin-fold row below (y_lip_top+12..y_lip_top+45);
//          T_vert = median vertical cigar barrel thickness at x=335..355 (step 5).
// Copy F1 (480x360): H_lip = 33 px, T_vert = 48.0 px -> H_lip / T_vert = 0.688.
// Bar: H_lip / T_vert >= 0.688 (F1's exact figure by the same measure).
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
const MIN_LIP_RATIO = 0.688;

function measureLipHeightRatio(rgba: number[], w: number, h: number) {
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

  const colM = colMean(238, 0, h);
  let lastDark = 200;
  for (let y = 200; y < 300; y++) {
    if (colM[y] < 55) lastDark = y;
  }
  const yLipTop = lastDark + 1;
  const yEnd = Math.min(h - 1, yLipTop + 46);
  let yFold = yLipTop + 12;
  for (let y = yLipTop + 13; y < yEnd; y++) {
    if (colM[y] < colM[yFold]) yFold = y;
  }
  const hLip = yFold - yLipTop;
  const ratio = Number((hLip / tVert).toFixed(3));
  return { hLip, tVert, ratio, yLipTop, yFold };
}

describe("B4224 (3): NOT MET — lower-lip height / cigar thickness (native 480x360, F1 bar 0.688)", () => {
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
    it(`${tier}: H_lip / T_vert >= ${MIN_LIP_RATIO} (F1 copy figure)`, async () => {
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
        const m = measureLipHeightRatio(rgba, W, H);
        console.log(`B4224_LOWER_LIP_HEIGHT (${tier}, 480x360): H_lip=${m.hLip}px (y=${m.yLipTop}..${m.yFold}) T_vert=${m.tVert}px ratio=${m.ratio}`);
        expect(m.ratio, `${tier} H_lip / T_vert`).toBeGreaterThanOrEqual(MIN_LIP_RATIO);
      } finally {
        await page.close();
      }
    }, 180_000);
  }
});
