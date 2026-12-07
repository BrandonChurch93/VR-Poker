// B2701: Sal rest-pose iris visible lower edge is one downward-convex arc (no notch of lid or sclera
// cutting up into the iris disc above its lowest flanks), on both tiers (rough and film).
// View matches g58 rows 3–4 (world_light_m193): preset=hand.before-draw, seed=1987, tick=1260 (f630),
// 640x480, fov=13.3 deg from SEAT_EYE [0, 1.25, 0.898] aimed at [midX, midY - 0.04, midZ], dart=0.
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
const MAX_NOTCH_PX = 1;

interface IrisArcMeasure {
  width: number;
  leftFlankY: number;
  rightFlankY: number;
  minMidBotY: number;
  notchPx: number;
}

function measureIrisLowerArc(rgba: number[], bw: number, bh: number): IrisArcMeasure {
  const luma = new Float32Array(bw * bh);
  for (let i = 0; i < bw * bh; i++) {
    luma[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];
  }
  // Iris mask: dark pixels (luma < 95) inside the tight 44x34 eyeball-centered box.
  // Pick the connected component nearest the box center (cx, cy).
  const mask = new Uint8Array(bw * bh);
  for (let i = 0; i < bw * bh; i++) if (luma[i] < 95) mask[i] = 1;
  const lbl = new Int32Array(bw * bh);
  const q = new Int32Array(bw * bh);
  let cid = 0;
  let bestCid = 0;
  let bestScore = -1e9;
  const cx0 = bw * 0.5, cy0 = bh * 0.5;
  for (let i = 0; i < bw * bh; i++) {
    if (!mask[i] || lbl[i]) continue;
    cid++;
    let head = 0, tail = 0, sx = 0, sy = 0;
    lbl[i] = cid; q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % bw, y = (cur - x) / bw;
      sx += x; sy += y;
      if (x > 0 && mask[cur - 1] && !lbl[cur - 1]) { lbl[cur - 1] = cid; q[tail++] = cur - 1; }
      if (x + 1 < bw && mask[cur + 1] && !lbl[cur + 1]) { lbl[cur + 1] = cid; q[tail++] = cur + 1; }
      if (y > 0 && mask[cur - bw] && !lbl[cur - bw]) { lbl[cur - bw] = cid; q[tail++] = cur - bw; }
      if (y + 1 < bh && mask[cur + bw] && !lbl[cur + bw]) { lbl[cur + bw] = cid; q[tail++] = cur + bw; }
    }
    if (tail < 40) continue;
    const dist = Math.hypot(sx / tail - cx0, sy / tail - cy0);
    const score = tail - dist * 15;
    if (score > bestScore) { bestScore = score; bestCid = cid; }
  }
  if (!bestCid) return { width: 0, leftFlankY: 0, rightFlankY: 0, minMidBotY: 0, notchPx: 99 };

  const colBot = new Int32Array(bw).fill(-1);
  let xMin = bw, xMax = -1;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (lbl[y * bw + x] === bestCid) {
        if (x < xMin) xMin = x;
        if (x > xMax) xMax = x;
        if (y > colBot[x]) colBot[x] = y;
      }
    }
  }
  const width = xMax - xMin + 1;
  if (width < 12) return { width, leftFlankY: 0, rightFlankY: 0, minMidBotY: 0, notchPx: 99 };

  const flankSpan = Math.max(3, Math.floor(width * 0.28));
  let leftFlankY = -1;
  for (let x = xMin; x < xMin + flankSpan; x++) if (colBot[x] > leftFlankY) leftFlankY = colBot[x];
  let rightFlankY = -1;
  for (let x = xMax - flankSpan + 1; x <= xMax; x++) if (colBot[x] > rightFlankY) rightFlankY = colBot[x];
  const midStart = xMin + Math.floor(width * 0.22);
  const midEnd = xMax - Math.floor(width * 0.22);
  let minMidBotY = bh;
  for (let x = midStart; x <= midEnd; x++) {
    if (colBot[x] !== -1 && colBot[x] < minMidBotY) minMidBotY = colBot[x];
  }
  const chordBase = Math.min(leftFlankY, rightFlankY);
  const notchPx = Math.max(0, chordBase - minMidBotY);
  return { width, leftFlankY, rightFlankY, minMidBotY, notchPx };
}

describe('sal rest-pose iris lower arc (B2701)', () => {
  let srv: ChildProcess | null = null;
  let browser: any = null;
  let baseUrl = '';
  let takeText = '';

  beforeAll(async () => {
    await readTheList();
    takeText = worldTakeText(makeWorldTake({ preset: 'hand.before-draw', seed: 1987, captions: false, ticks: 1320 }));
    const port = 4500 + Math.floor(Math.random() * 400);
    baseUrl = `http://127.0.0.1:${port}/`;
    srv = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--bypass-lock'], {
      cwd: ROOT, stdio: 'ignore', detached: true,
    });
    browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-vsync',
        '--disable-frame-rate-limit', '--force-color-profile=srgb', '--force-device-scale-factor=1',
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

  for (const tier of ['film', 'rough'] as const) {
    it(`${tier}: rest-pose iris lower edge is one arc with no upward notch (<= ${MAX_NOTCH_PX}px) on both eyes`, async () => {
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      try {
        await page.goto(`${baseUrl}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&dart=0&width=64&height=48`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 90_000 });
        await page.evaluate(() => (window as any).vrPoker.ready);
        const patches = await page.evaluate(async ({ seatEye, w, h, tkText }) => {
          const v = (window as any).vrPoker;
          v.setCaptions(false);
          await v.loadTake(tkText);
          v.setFormat(64, 48);
          await v.frame(630);
          let root = (window as any).vrPokerWorld?.lights?.group;
          while (root && root.parent) root = root.parent;
          const mount = root.getObjectByName('sal_head_mount');
          root.updateMatrixWorld(true);
          const eL = mount.getObjectByName('eyeball_L').matrixWorld.elements;
          const eR = mount.getObjectByName('eyeball_R').matrixWorld.elements;
          const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
          const target = [mid[0], mid[1] - 0.04, mid[2]];
          v.setFormat(w, h);
          v.setCamera(seatEye, target, 13.3);
          await v.frame(630);
          const pngUrl = await v.png();
          const img = new Image();
          await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = pngUrl; });
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d')!;
          ctx.drawImage(img, 0, 0);

          // Project world point using pinhole camera (seatEye -> target, fovY=13.3 deg, up=[0,1,0]).
          const sub = (a: number[], b: number[]) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
          const norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0]/l, a[1]/l, a[2]/l]; };
          const cross = (a: number[], b: number[]) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
          const dot = (a: number[], b: number[]) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
          const fwd = norm(sub(target, seatEye));
          const right = norm(cross(fwd, [0, 1, 0]));
          const up = cross(right, fwd);
          const f = (h * 0.5) / Math.tan((13.3 * Math.PI / 180) * 0.5);
          const proj = (p: number[]) => {
            const d = sub(p, seatEye);
            const z = dot(d, fwd);
            return [Math.round(w * 0.5 + (dot(d, right) / z) * f), Math.round(h * 0.5 - (dot(d, up) / z) * f)];
          };
          const [rx, ry] = proj([eR[12], eR[13], eR[14]]);
          const [lx, ly] = proj([eL[12], eL[13], eL[14]]);
          const bw = 44, bh = 34;
          return {
            bw, bh, rx, ry, lx, ly,
            eyeR: Array.from(ctx.getImageData(rx - bw / 2, ry - bh / 2, bw, bh).data),
            eyeL: Array.from(ctx.getImageData(lx - bw / 2, ly - bh / 2, bw, bh).data),
          };
        }, { seatEye: SEAT_EYE, w: W, h: H, tkText: takeText });

        const mR = measureIrisLowerArc(patches.eyeR, patches.bw, patches.bh);
        const mL = measureIrisLowerArc(patches.eyeL, patches.bw, patches.bh);
        console.log(
          `B2701_IRIS_ARC (${tier}, R@(${patches.rx},${patches.ry}), L@(${patches.lx},${patches.ly})): ` +
          `eyeR width=${mR.width}px leftY=${mR.leftFlankY} rightY=${mR.rightFlankY} minMidY=${mR.minMidBotY} notch=${mR.notchPx}px; ` +
          `eyeL width=${mL.width}px leftY=${mL.leftFlankY} rightY=${mL.rightFlankY} minMidY=${mL.minMidBotY} notch=${mL.notchPx}px`,
        );
        const failures: string[] = [];
        if (mR.notchPx > MAX_NOTCH_PX) failures.push(`${tier} eyeR lower-iris notch ${mR.notchPx}px > ${MAX_NOTCH_PX}px`);
        if (mL.notchPx > MAX_NOTCH_PX) failures.push(`${tier} eyeL lower-iris notch ${mL.notchPx}px > ${MAX_NOTCH_PX}px`);
        expect(failures).toEqual([]);
      } finally {
        await page.close();
      }
    }, 180_000);
  }
});
