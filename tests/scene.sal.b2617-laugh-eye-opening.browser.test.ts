// B2617 (6) / B2649 (3): Sal laughing eye opening (F1.03 f124, close 13.3 deg, dart=0), both tiers, each eye.
// Bars read off the copy of F1's laughing face:
//   F1 eyeR: noseward_slant = -9.4 deg, mid_h = 20.0 px (16.7% of 120 px), brightest = 254/255.
//   F1 eyeL: noseward_slant = -3.6 deg, mid_h = 18.0 px (20.2% of 89 px),  brightest = 255/255.
// Bars:
//   1. Opening line slant against inter-eye corner line <= 0.0 deg (+ = slants down toward nose).
//   2. Opening middle height >= 16.0% and <= 26.0% of eye width (1.3x F1's larger eye 20.2%, B2649 (3)).
//   3. Brightest px inside the opening >= 220/255 (with readTheList() so Sal looks at You, B2682).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { readTheList } from '../src/sound/testing/listread.ts';
import { makeWorldTake, worldTakeText } from '../src/capture/worldtake.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');

const W = 640;
const H = 480;
const SEAT_EYE: [number, number, number] = [0, 1.25, 0.898];
const BOX_R: [number, number, number, number] = [175, 148, 285, 208];
const BOX_L: [number, number, number, number] = [355, 154, 465, 214];

const MAX_NOSEWARD_SLANT_DEG = 0.0;
const MIN_MID_H_SHARE = 0.16;
const MAX_MID_H_SHARE = 0.26;
const MIN_GLINT_LUMA = 220;

interface EyeMeasure {
  xl: number;
  yl: number;
  xr: number;
  yr: number;
  w: number;
  midH: number;
  hShare: number;
  slope: number;
  brightest: number;
}

function detectEye(rgba: number[], bw: number, bh: number, x0: number, y0: number): EyeMeasure {
  const luma = new Float32Array(bw * bh);
  const rb = new Float32Array(bw * bh);
  for (let i = 0; i < bw * bh; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    rb[i] = r - b;
  }
  const skinStartY = Math.floor(bh * 0.72);
  const skinLuma: number[] = [];
  const skinRb: number[] = [];
  for (let y = skinStartY; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      skinLuma.push(luma[y * bw + x]);
      skinRb.push(rb[y * bw + x]);
    }
  }
  skinLuma.sort((a, b) => a - b);
  skinRb.sort((a, b) => a - b);
  const medLuma = skinLuma[Math.floor(skinLuma.length / 2)];
  const medRb = skinRb[Math.floor(skinRb.length / 2)];

  const raw = new Uint8Array(bw * bh);
  const botCut = bh - Math.max(5, Math.floor(bh / 6));
  for (let y = 3; y < botCut; y++) {
    for (let x = 0; x < bw; x++) {
      const idx = y * bw + x;
      const isIris = luma[idx] < medLuma * 0.58;
      const isScleraCool = rb[idx] < medRb * 0.68 && luma[idx] > medLuma * 0.45;
      const isScleraBright = luma[idx] > medLuma * 1.12 && rb[idx] < medRb * 0.92;
      if (isIris || isScleraCool || isScleraBright) raw[idx] = 1;
    }
  }

  const lbl = new Int32Array(bw * bh);
  const sizes: number[] = [0];
  const ySums: number[] = [0];
  let cid = 0;
  const q = new Int32Array(bw * bh);
  for (let i = 0; i < bw * bh; i++) {
    if (!raw[i] || lbl[i]) continue;
    cid++;
    let head = 0, tail = 0, ySum = 0;
    lbl[i] = cid; q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % bw, cy = (cur - cx) / bw;
      ySum += cy;
      if (cx > 0 && raw[cur - 1] && !lbl[cur - 1]) { lbl[cur - 1] = cid; q[tail++] = cur - 1; }
      if (cx + 1 < bw && raw[cur + 1] && !lbl[cur + 1]) { lbl[cur + 1] = cid; q[tail++] = cur + 1; }
      if (cy > 0 && raw[cur - bw] && !lbl[cur - bw]) { lbl[cur - bw] = cid; q[tail++] = cur - bw; }
      if (cy + 1 < bh && raw[cur + bw] && !lbl[cur + bw]) { lbl[cur + bw] = cid; q[tail++] = cur + bw; }
    }
    sizes.push(tail);
    ySums.push(ySum / tail);
  }
  if (cid === 0) return { xl: x0, yl: y0, xr: x0 + 1, yr: y0, w: 1, midH: 0, hShare: 0, slope: 0, brightest: 0 };
  let mainId = 1;
  for (let c = 2; c <= cid; c++) if (sizes[c] > sizes[mainId]) mainId = c;
  const opening = new Uint8Array(bw * bh);
  const minKeep = Math.max(6, Math.floor(0.08 * sizes[mainId]));
  for (let i = 0; i < bw * bh; i++) {
    const c = lbl[i];
    if (c && (c === mainId || (sizes[c] >= minKeep && Math.abs(ySums[c] - ySums[mainId]) <= 10))) {
      opening[i] = 1;
    }
  }

  let xMin = bw, xMax = -1, brightest = 0;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const idx = y * bw + x;
      if (!opening[idx]) continue;
      if (x < xMin) xMin = x;
      if (x > xMax) xMax = x;
      if (luma[idx] > brightest) brightest = luma[idx];
    }
  }
  const eyeW = Math.max(1, xMax - xMin + 1);
  const span = Math.max(2, Math.round(eyeW * 0.06));
  let xlS = 0, ylS = 0, cl = 0, xrS = 0, yrS = 0, cr = 0;
  for (let y = 0; y < bh; y++) {
    for (let x = xMin; x <= xMax; x++) {
      if (!opening[y * bw + x]) continue;
      if (x <= xMin + span) { xlS += x; ylS += y; cl++; }
      if (x >= xMax - span) { xrS += x; yrS += y; cr++; }
    }
  }
  const xl = x0 + (cl ? xlS / cl : xMin);
  const yl = y0 + (cl ? ylS / cl : bh / 2);
  const xr = x0 + (cr ? xrS / cr : xMax);
  const yr = y0 + (cr ? yrS / cr : bh / 2);

  const cxList: number[] = [];
  const ymList: number[] = [];
  const chList: number[] = [];
  const xA = xMin + Math.floor(eyeW * 0.15);
  const xB = xMax - Math.floor(eyeW * 0.15);
  for (let x = xA; x <= xB; x++) {
    let ymin = bh, ymax = -1;
    for (let y = 0; y < bh; y++) {
      if (opening[y * bw + x]) {
        if (y < ymin) ymin = y;
        if (y > ymax) ymax = y;
      }
    }
    if (ymax >= ymin) {
      cxList.push(x0 + x);
      ymList.push(y0 + 0.5 * (ymin + ymax));
      chList.push(ymax - ymin + 1);
    }
  }
  let slope = 0;
  if (cxList.length >= 3) {
    const mx = cxList.reduce((a, b) => a + b, 0) / cxList.length;
    const my = ymList.reduce((a, b) => a + b, 0) / ymList.length;
    let num = 0, den = 0;
    for (let i = 0; i < cxList.length; i++) {
      num += (cxList[i] - mx) * (ymList[i] - my);
      den += (cxList[i] - mx) * (cxList[i] - mx);
    }
    slope = den > 0 ? num / den : 0;
  }
  const midStart = Math.max(0, Math.floor(chList.length / 2) - Math.max(1, Math.floor(chList.length / 10)));
  const midEnd = Math.min(chList.length, Math.floor(chList.length / 2) + Math.max(1, Math.floor(chList.length / 10)) + 1);
  const midSlice = chList.slice(midStart, midEnd).sort((a, b) => a - b);
  const midH = midSlice.length ? midSlice[Math.floor(midSlice.length / 2)] : 0;

  return { xl, yl, xr, yr, w: eyeW, midH, hShare: midH / eyeW, slope, brightest };
}

describe('sal laughing eye opening (B2617 (6))', () => {
  let srv: ChildProcess | null = null;
  let browser: any = null;
  let baseUrl = '';

  let takeText = '';

  beforeAll(async () => {
    await readTheList();
    takeText = worldTakeText(makeWorldTake({ preset: 'night.first', seed: 1988, line: 'F1.03', captions: false }));
    const port = 4500 + Math.floor(Math.random() * 400);
    baseUrl = `http://127.0.0.1:${port}/`;
    srv = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--bypass-lock'], {
      cwd: ROOT,
      stdio: 'ignore',
      detached: true,
    });
    browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--disable-gpu-vsync',
        '--disable-frame-rate-limit',
        '--force-color-profile=srgb',
        '--force-device-scale-factor=1',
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

  const cache = new Map<'rough' | 'film', { eR: EyeMeasure; eL: EyeMeasure; faceDeg: number; slantR: number; slantL: number }>();

  async function measureTier(tier: 'rough' | 'film') {
    const hit = cache.get(tier);
    if (hit) return hit;
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    try {
      await page.goto(`${baseUrl}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&dart=0&width=64&height=48`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 90_000 });
      await page.evaluate(() => (window as any).vrPoker.ready);
      const patches = await page.evaluate(async ({ seatEye, w, h, boxR, boxL, takeText: tkText }) => {
        const v = (window as any).vrPoker;
        v.setCaptions(false);
        await v.loadTake(tkText);
        v.setFormat(64, 48);
        await v.frame(124);
        let root = (window as any).vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName('sal_head_mount');
        root.updateMatrixWorld(true);
        const eL = mount.getObjectByName('eyeball_L').matrixWorld.elements;
        const eR = mount.getObjectByName('eyeball_R').matrixWorld.elements;
        const mid = [(eL[12]+eR[12])*0.5, (eL[13]+eR[13])*0.5, (eL[14]+eR[14])*0.5];
        v.setFormat(w, h);
        v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], 13.3);
        await v.frame(124);
        const pngUrl = await v.png();
        const img = new Image();
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = pngUrl; });
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        return {
          eyeR: Array.from(ctx.getImageData(boxR[0], boxR[1], boxR[2] - boxR[0], boxR[3] - boxR[1]).data),
          eyeL: Array.from(ctx.getImageData(boxL[0], boxL[1], boxL[2] - boxL[0], boxL[3] - boxL[1]).data),
        };
      }, { seatEye: SEAT_EYE, w: W, h: H, boxR: BOX_R, boxL: BOX_L, takeText });

      const eR = detectEye(patches.eyeR, BOX_R[2] - BOX_R[0], BOX_R[3] - BOX_R[1], BOX_R[0], BOX_R[1]);
      const eL = detectEye(patches.eyeL, BOX_L[2] - BOX_L[0], BOX_L[3] - BOX_L[1], BOX_L[0], BOX_L[1]);
      const faceDeg = (Math.atan2(eL.yr - eR.yl, eL.xr - eR.xl) * 180) / Math.PI;
      const slantR = (Math.atan(eR.slope) * 180) / Math.PI - faceDeg;
      const slantL = -((Math.atan(eL.slope) * 180) / Math.PI - faceDeg);

      console.log(
        `B2617_LAUGH_EYES (${tier}, faceRoll=${faceDeg.toFixed(1)}deg):\n` +
        `  eyeR: nosewardSlant=${slantR.toFixed(1)}deg, midH=${eR.midH}px (${(eR.hShare * 100).toFixed(1)}% of ${eR.w}px), brightest=${eR.brightest.toFixed(1)}/255\n` +
        `  eyeL: nosewardSlant=${slantL.toFixed(1)}deg, midH=${eL.midH}px (${(eL.hShare * 100).toFixed(1)}% of ${eL.w}px), brightest=${eL.brightest.toFixed(1)}/255`,
      );
      const res = { eR, eL, faceDeg, slantR, slantL };
      cache.set(tier, res);
      return res;
    } finally {
      await page.close();
    }
  }

  for (const tier of ['rough', 'film'] as const) {
    it(`${tier}: F1.03 f124 close 13.3 deg (dart=0) eye opening slant <= 0 deg and mid height in [16.0%, 26.0%] of width`, async () => {
      const { eR, eL, slantR, slantL } = await measureTier(tier);
      const failures: string[] = [];
      for (const [label, slant, eye] of [['eyeR', slantR, eR], ['eyeL', slantL, eL]] as const) {
        if (slant > MAX_NOSEWARD_SLANT_DEG) failures.push(`${tier} ${label} nosewardSlant ${slant.toFixed(1)}deg > ${MAX_NOSEWARD_SLANT_DEG}deg`);
        if (eye.hShare < MIN_MID_H_SHARE) failures.push(`${tier} ${label} midH ${eye.midH}px (${(eye.hShare * 100).toFixed(1)}% < 16.0%)`);
        if (eye.hShare > MAX_MID_H_SHARE) failures.push(`${tier} ${label} midH ${eye.midH}px (${(eye.hShare * 100).toFixed(1)}% > 26.0%)`);
      }
      expect(failures).toEqual([]);
    }, 180_000);

    it(`${tier}: F1.03 f124 laugh glint >= 220/255 with readTheList() (B2682)`, async () => {
      const { eR, eL } = await measureTier(tier);
      const failures: string[] = [];
      for (const [label, eye] of [['eyeR', eR], ['eyeL', eL]] as const) {
        if (eye.brightest < MIN_GLINT_LUMA) failures.push(`${tier} ${label} brightest ${eye.brightest.toFixed(1)} < ${MIN_GLINT_LUMA}`);
      }
      expect(failures).toEqual([]);
    }, 180_000);
  }
});
