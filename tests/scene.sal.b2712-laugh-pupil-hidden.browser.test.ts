// B2712 (2) / B2726: Sal F1.03 f124 (close 13.3 deg, dart=0, readTheList()) pupil hidden share on both tiers.
// Bars: each pupil hidden <= 20.0% of bare pupil height, and |eyeR - eyeL| <= 15.0 percentage points within each tier.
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
const MAX_HIDDEN_PCT = 20.0;
const MAX_ASYM_PCT = 15.0;

function measurePupilHidden(normRgba: number[], bareRgba: number[], bw: number, bh: number) {
  // Find dark iris centroid on bare eyeball (luma < 95).
  let sx = 0, sy = 0, n = 0;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const i = (y * bw + x) * 4;
      const lum = 0.2126 * bareRgba[i] + 0.7152 * bareRgba[i + 1] + 0.0722 * bareRgba[i + 2];
      if (lum < 95) { sx += x; sy += y; n++; }
    }
  }
  const cx = n ? sx / n : bw * 0.5;
  const cy = n ? sy / n : bh * 0.5;
  const r2 = 5.5 * 5.5;
  let bareRows = 0, visRows = 0, barePx = 0, visPx = 0;
  for (let y = 0; y < bh; y++) {
    let anyBare = false, anyVis = false;
    for (let x = 0; x < bw; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r2) continue;
      anyBare = true;
      barePx++;
      const i = (y * bw + x) * 4;
      const d = Math.max(
        Math.abs(normRgba[i] - bareRgba[i]),
        Math.abs(normRgba[i + 1] - bareRgba[i + 1]),
        Math.abs(normRgba[i + 2] - bareRgba[i + 2]),
      );
      if (d < 35) { anyVis = true; visPx++; }
    }
    if (anyBare) bareRows++;
    if (anyVis) visRows++;
  }
  const hiddenPct = bareRows ? Number((100 * (1 - visRows / bareRows)).toFixed(1)) : 100;
  return { bareRows, visRows, barePx, visPx, hiddenPct };
}

describe('sal laughing pupil hidden share (B2712 (2))', () => {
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

  for (const tier of ['rough', 'film'] as const) {
    it(`${tier}: F1.03 f124 each pupil hidden <= ${MAX_HIDDEN_PCT}% and |eyeR - eyeL| <= ${MAX_ASYM_PCT} pts`, async () => {
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      try {
        await page.goto(`${baseUrl}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&dart=0&width=64&height=48`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 90_000 });
        await page.evaluate(() => (window as any).vrPoker.ready);
        const patches = await page.evaluate(async ({ seatEye, w, h, tkText }) => {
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
          const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
          v.setFormat(w, h);
          v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], 13.3);
          await v.frame(124);
          const normUrl = await v.png();

          const headMesh = mount.getObjectByName('head');
          const mats = Array.isArray(headMesh.material) ? headMesh.material : [headMesh.material];
          for (const m of mats) m.visible = false;
          await v.frame(124);
          const bareUrl = await v.png();
          for (const m of mats) m.visible = true;

          const grab = async (url: string) => {
            const img = new Image();
            await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = url; });
            const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
            const ctx = cv.getContext('2d')!;
            ctx.drawImage(img, 0, 0);
            return {
              eyeR: Array.from(ctx.getImageData(185, 155, 90, 50).data),
              eyeL: Array.from(ctx.getImageData(365, 160, 90, 50).data),
            };
          };
          return { bw: 90, bh: 50, norm: await grab(normUrl), bare: await grab(bareUrl) };
        }, { seatEye: SEAT_EYE, w: W, h: H, tkText: takeText });

        const r = measurePupilHidden(patches.norm.eyeR, patches.bare.eyeR, patches.bw, patches.bh);
        const l = measurePupilHidden(patches.norm.eyeL, patches.bare.eyeL, patches.bw, patches.bh);
        const asym = Number(Math.abs(r.hiddenPct - l.hiddenPct).toFixed(1));
        console.log(
          `B2712_PUPIL_HIDDEN (${tier}): ` +
          `eyeR=${r.hiddenPct}% (${r.visRows}/${r.bareRows}px h, ${r.visPx}/${r.barePx}px area) | ` +
          `eyeL=${l.hiddenPct}% (${l.visRows}/${l.bareRows}px h, ${l.visPx}/${l.barePx}px area) | asym=${asym}pts`,
        );
        const failures: string[] = [];
        if (r.hiddenPct > MAX_HIDDEN_PCT) failures.push(`${tier} eyeR pupil hidden ${r.hiddenPct}% > ${MAX_HIDDEN_PCT}%`);
        if (l.hiddenPct > MAX_HIDDEN_PCT) failures.push(`${tier} eyeL pupil hidden ${l.hiddenPct}% > ${MAX_HIDDEN_PCT}%`);
        if (asym > MAX_ASYM_PCT) failures.push(`${tier} pupil hidden asym ${asym}pts > ${MAX_ASYM_PCT}pts`);
        expect(failures).toEqual([]);
      } finally {
        await page.close();
      }
    }, 180_000);
  }
});
