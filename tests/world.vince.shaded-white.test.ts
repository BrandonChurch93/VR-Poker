// B2574 (1) + B2550: Row-first contract for Vince's shaded eye white on both rough and film tiers at 13.3 deg close.
// Tight sclera boxes with NO lum cut (B2018 (1)), checking the three F2 bars from B2574 (1):
//   1. white lum over skin under the eye (F2 0.93..0.98; proposed band [0.65, 1.12])
//   2. share of core within 3 lum of median (F2 15%..27%; bar <= 45%)
//   3. green less blue G - B (F2 10..15; bar <= 22)
// Plus lamp-out check (uEyeLamp === 0 when lamp is out).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { config } from "../src/core/config";
import { blinkAt } from "../src/faces/live";
import { buildLights, type LightsNow } from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const pickNonBlinkTick = (seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 300; t++) {
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, "Vince", k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking tick found for Vince after ${startTick}`);
};

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 33,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

describe("B2574 (1) / B2550 Vince shaded eye white (F2 bars, both tiers, 13.3 deg)", () => {
  it("drops eye sclera fill uniform uEyeLamp to 0 when lamp is out on both tiers", () => {
    const root = new THREE.Group();
    const vinceRoot = new THREE.Group();
    vinceRoot.name = "vince.built";
    const vinceSclera = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const vinceEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), vinceSclera);
    vinceEye.name = "eyeball_R";
    vinceRoot.add(vinceEye);
    root.add(vinceRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    for (const tier of ["rough", "film"] as const) {
      lights.set(lightsNow(1), frame(tier));
      expect(lights.eyePoint.uEyeLamp.value).toBe(1);
      lights.set(lightsNow(0), frame(tier));
      expect(lights.eyePoint.uEyeLamp.value).toBe(0);
    }
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Vince's eye whites shaded, cream-neutral, and balanced against under-eye skin on ${tier}`,
      async () => {
        const tick = pickNonBlinkTick(1987, 1200);
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        try {
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

          const m = await page.evaluate(async (nonBlinkTick: number) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            w.tick = nonBlinkTick;
            w.talk.speaking.length = 0;
            const vince = w.men.Vince;
            vince.action = "idle";
            vince.temper = 0;
            vince.tells = [];
            vince.lookPoint = SEAT_EYE;
            vince.lookFromPoint = SEAT_EYE;
            vince.lookFromEyes = SEAT_EYE;
            vince.lookFromShoulders = SEAT_EYE;
            vince.lookFromStand = SEAT_EYE;
            vince.lookSince = nonBlinkTick - 120;
            api.setCamera(SEAT_EYE, [-0.827, 1.32, 0.0], 13.3);

            const dataUrl: string = await api.still("eyes");
            const img = new Image();
            await new Promise<void>((res, rej) => {
              img.onload = () => res();
              img.onerror = (e) => rej(e);
              img.src = dataUrl;
            });
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);

            const readBox = (x0: number, y0: number, x1: number, y1: number) => {
              const W = x1 - x0;
              const H = y1 - y0;
              const d = ctx.getImageData(x0, y0, W, H).data;
              const n = W * H;
              const lums: number[] = [];
              let sr = 0;
              let sg = 0;
              let sb = 0;
              for (let i = 0; i < d.length; i += 4) {
                const r = d[i]!;
                const g = d[i + 1]!;
                const b = d[i + 2]!;
                sr += r;
                sg += g;
                sb += b;
                lums.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
              }
              const meanLum = lums.reduce((a, v) => a + v, 0) / n;
              const sorted = [...lums].sort((a, b) => a - b);
              const med = sorted[Math.floor(n / 2)]!;
              const w3 = lums.filter((v) => Math.abs(v - med) <= 3.0).length / n;
              const sd = Math.sqrt(lums.reduce((a, v) => a + (v - meanLum) ** 2, 0) / n);
              const rM = sr / n;
              const gM = sg / n;
              const bM = sb / n;
              return { r: rM, g: gM, b: bM, lum: meanLum, sd, w3, gb: gM - bM, rb: rM - bM };
            };

            const lInner = readBox(548, 314, 570, 336);
            const rOuter = readBox(830, 314, 854, 336);
            const lSkin = readBox(480, 404, 550, 424);
            const rSkin = readBox(780, 404, 845, 424);
            return {
              lInner,
              rOuter,
              lSkin,
              rSkin,
              ratioL: lInner.lum / Math.max(lSkin.lum, 1),
              ratioR: rOuter.lum / Math.max(rSkin.lum, 1),
            };
          }, tick);

          console.log(
            `MEASURED Vince sclera (${tier}, 13.3 deg rest): ` +
              `L_in rgb=(${m.lInner.r.toFixed(1)},${m.lInner.g.toFixed(1)},${m.lInner.b.toFixed(1)}) lum=${m.lInner.lum.toFixed(1)} w3=${(m.lInner.w3 * 100).toFixed(1)}% G-B=${m.lInner.gb.toFixed(1)} ratio=${m.ratioL.toFixed(3)} | ` +
              `R_out rgb=(${m.rOuter.r.toFixed(1)},${m.rOuter.g.toFixed(1)},${m.rOuter.b.toFixed(1)}) lum=${m.rOuter.lum.toFixed(1)} w3=${(m.rOuter.w3 * 100).toFixed(1)}% G-B=${m.rOuter.gb.toFixed(1)} ratio=${m.ratioR.toFixed(3)}`,
          );

          // 1. White lum over under-eye skin (F2 0.93..0.98; proposed band [0.65, 1.12])
          expect(m.ratioL, `${tier} L white/skin`).toBeGreaterThanOrEqual(0.65);
          expect(m.ratioL, `${tier} L white/skin`).toBeLessThanOrEqual(1.12);
          expect(m.ratioR, `${tier} R white/skin`).toBeGreaterThanOrEqual(0.65);
          expect(m.ratioR, `${tier} R white/skin`).toBeLessThanOrEqual(1.12);

          // 2. Share of core within 3 lum of median (F2 15%..27%; bar <= 45%, vs flat orange 82..94%)
          expect(m.lInner.w3, `${tier} L w3`).toBeLessThanOrEqual(0.45);
          expect(m.rOuter.w3, `${tier} R w3`).toBeLessThanOrEqual(0.45);

          // 3. Green less blue G - B (F2 10..15; bar <= 22, vs flat orange 35..38)
          expect(m.lInner.gb, `${tier} L G-B`).toBeLessThanOrEqual(22);
          expect(m.rOuter.gb, `${tier} R G-B`).toBeLessThanOrEqual(22);
        } finally {
          await browser.close();
          await served.close();
        }
      },
      120_000,
    );
  }
});
