// B1355 (4) / B1377 (6) / B1570 (3): shade-gated lamp-scaled sclera fill on Vince's clay_eye material only.
// Zero new draws, zero new lights; scales by lamp and drops to 0 when the lamp is out.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import { buildLights, injectEyePointShader, VINCE_EYE_SCLERA_FILL, type LightsNow } from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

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

const DUMMY_FRAG = `#include <lights_pars_begin>\n#include <lights_fragment_end>\n`;

// V1 Vince sclera targets (from VR Poker - R4 V1 - 2720x1530.png, B1570 (3)):
const V1_VIEWER_L = [225.8, 151.2, 120.1] as const;
const V1_VIEWER_R = [221.8, 141.8, 109.2] as const;

type ScleraRead = { rgb: [number, number, number]; n: number; px255: number };

const maxChDiff = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));

describe("B1355 (4) / B1377 (6) / B1570 (3) Vince clay_eye shade-gated sclera fill", () => {
  it("injects uEyeLamp shade-gated sclera target on Vince's clay_eye only and drops to 0 when lamp is out", () => {
    const cfg = { cornea: 0.45, roughness: 0.14, strength: 1.5, salBias: [0, 0] as const };
    const withoutFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], null);
    const withFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], VINCE_EYE_SCLERA_FILL);
    expect(withoutFill).not.toContain("uEyeLamp");
    expect(withFill).toContain("uniform float uEyeLamp;");
    expect(withFill).toContain("if ( uEyeLamp > 0.0 )");

    const root = new THREE.Group();
    const vinceRoot = new THREE.Group();
    vinceRoot.name = "vince.built";
    const vinceSclera = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const vinceIris = new THREE.MeshStandardMaterial({ name: "clay_iris" });
    const vinceEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), [vinceSclera, vinceIris]);
    vinceEye.name = "eyeball_R";
    vinceRoot.add(vinceEye);
    root.add(vinceRoot);

    const salRoot = new THREE.Group();
    salRoot.name = "sal.built";
    const salEyeMat = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const salEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), salEyeMat);
    salEye.name = "eyeball_R";
    salRoot.add(salEye);
    root.add(salRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    // Vince's clay_eye carries shade-gated .st. target (not iris, not Sal's clay_eye)
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".sf.");
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".st.");
    expect(vinceIris.customProgramCacheKey?.()).not.toContain(".sf.");
    expect(salEyeMat.customProgramCacheKey?.()).not.toContain(".sf.");

    // Scales with lamp and drops to 0 when lamp is out
    lights.set(lightsNow(0.4), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.4, 5);
    lights.set(lightsNow(0), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps both Vince eye whites within 12/ch of V1, <= 17/ch apart, and 0 px at 255 on ${tier} across room.v1 t33, seat rest, and seat laugh`,
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
        await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
        });
        try {
          const readSclera = async (
            dataUrl: string,
            boxes: { L: readonly [number, number, number, number]; R: readonly [number, number, number, number] },
            minB: number,
          ): Promise<{ L: ScleraRead; R: ScleraRead }> =>
            page.evaluate(
              async ({
                url,
                boxes: b,
                minB: mb,
              }: {
                url: string;
                boxes: { L: readonly [number, number, number, number]; R: readonly [number, number, number, number] };
                minB: number;
              }) => {
                const img = new Image();
                await new Promise<void>((res, rej) => {
                  img.onload = () => res();
                  img.onerror = () => rej(new Error("img load failed"));
                  img.src = url;
                });
                const c = document.createElement("canvas");
                c.width = img.width;
                c.height = img.height;
                const ctx = c.getContext("2d")!;
                ctx.drawImage(img, 0, 0);
                const sample = ([x0, y0, x1, y1]: readonly [number, number, number, number]) => {
                  const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
                  let r = 0;
                  let g = 0;
                  let bl = 0;
                  let n = 0;
                  let px255 = 0;
                  for (let i = 0; i < d.length; i += 4) {
                    const rv = d[i]!;
                    const gv = d[i + 1]!;
                    const bv = d[i + 2]!;
                    if (rv > 175 && gv > 115 && bv > mb) {
                      r += rv;
                      g += gv;
                      bl += bv;
                      n++;
                      if (rv === 255 || gv === 255 || bv === 255) px255++;
                    }
                  }
                  return { rgb: [r / Math.max(n, 1), g / Math.max(n, 1), bl / Math.max(n, 1)] as [number, number, number], n, px255 };
                };
                return { L: sample(b.L), R: sample(b.R) };
              },
              { url: dataUrl, boxes, minB },
            );

          const assertEyes = (label: string, res: { L: ScleraRead; R: ScleraRead }) => {
            expect(res.L.n, `${label} L sclera px`).toBeGreaterThan(20);
            expect(res.R.n, `${label} R sclera px`).toBeGreaterThan(20);
            const dL = maxChDiff(res.L.rgb, V1_VIEWER_L);
            const dR = maxChDiff(res.R.rgb, V1_VIEWER_R);
            const dLR = maxChDiff(res.L.rgb, res.R.rgb);
            expect(dL, `${label} L=${res.L.rgb.map((v) => v.toFixed(1))} vs V1_L (d=${dL.toFixed(1)})`).toBeLessThanOrEqual(12);
            expect(dR, `${label} R=${res.R.rgb.map((v) => v.toFixed(1))} vs V1_R (d=${dR.toFixed(1)})`).toBeLessThanOrEqual(12);
            expect(dLR, `${label} |L-R|=${dLR.toFixed(1)}`).toBeLessThanOrEqual(17);
            expect(res.L.px255, `${label} L px255`).toBe(0);
            expect(res.R.px255, `${label} R px255`).toBe(0);
          };

          await page.setViewportSize({ width: 1280, height: 720 });
          await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`, {
            waitUntil: "domcontentloaded",
          });
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          const v1Url = await page.evaluate(async () => {
            const api = (window as unknown as { vrPoker: { ready: Promise<void>; still: (cam: string, f?: number) => string } }).vrPoker;
            await api.ready;
            return api.still("room.v1", 33);
          });
          const v1Res = await readSclera(v1Url, { L: [140, 190, 200, 220], R: [220, 195, 265, 228] }, 95);
          assertEyes(`${tier} room.v1 t33`, v1Res);

          for (const expr of ["rest", "laugh"] as const) {
            const url = await page.evaluate((e: "rest" | "laugh") => {
              /* eslint-disable @typescript-eslint/no-explicit-any */
              const api = (window as any).vrPoker;
              const w = api.state();
              const SEAT_EYE = [0, 1.32, 0.85];
              const baseTick = 1200;
              w.tick = baseTick + 60;
              w.talk.speaking.length = 0;
              const m = w.men.Vince;
              m.lineId = null;
              m.lastLineId = null;
              m.lineSince = 0;
              m.lineUntil = 0;
              m.action = "idle";
              m.actionSince = 0;
              m.actionUntil = 0;
              m.temper = 0;
              m.tells = [];
              if (e === "laugh") {
                const endTick = baseTick + 240;
                w.talk.speaking.push({ lineId: "D2.r04", speaker: "Vince", what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null });
                m.lineId = "D2.r04";
                m.lastLineId = "D2.r04";
                m.lineSince = baseTick;
                m.lineUntil = endTick;
                m.action = "laugh";
                m.variant = 0;
                m.actionSince = baseTick;
                m.actionUntil = endTick;
              }
              m.lookPoint = SEAT_EYE;
              m.lookFromPoint = SEAT_EYE;
              m.lookFromEyes = SEAT_EYE;
              m.lookFromShoulders = SEAT_EYE;
              m.lookFromStand = SEAT_EYE;
              m.lookSince = baseTick - 120;
              api.setCamera(SEAT_EYE, [-0.859, 1.23, 0], 20);
              return api.still("eyes");
            }, expr);
            const seatBoxes =
              expr === "rest"
                ? { L: [548, 182, 638, 203] as const, R: [750, 178, 831, 198] as const }
                : { L: [510, 194, 597, 214] as const, R: [782, 180, 863, 200] as const };
            const res = await readSclera(url, seatBoxes, 90);
            assertEyes(`${tier} seat ${expr}`, res);
          }
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close();
          await served.close();
        }
      },
      180_000,
    );
  }
});
