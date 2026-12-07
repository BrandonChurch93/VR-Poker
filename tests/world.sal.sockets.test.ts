// B1801 (4) & B1900 (2)-(5): Sal +0.12 brow-to-lid socket fill (0.24 -> 0.36) on both tiers (rough & film).
// Each tier reads its own 0.24 baseline and 0.36 lifted still in one page load (two stills) on the heads given,
// with bars unchanged: lift >= 3.0 (and <= 9.0), sd(L) >= 12.0, hue within 2.0 deg of Sal's cheek.
// Clauses split per tier and per eye; clauses NOT MET on 0ae59098 (Sal rough aff95238 / film 2f17afb7) stay as
// expected failures (it.fails) named NOT MET with their measured numbers and bars unchanged.
import { beforeAll, describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

// B1910 (2): eye-anchored box offsets (px at 640x640, fov=14.0) matching the original 778d5252 boxes
// (sock 85x26 above each eye center, cheek 90x65 below left eye) so head pitch keeps boxes on socket skin.
const EYE_SEARCH = {
  left: [150, 245, 255, 295] as const,
  right: [380, 245, 485, 295] as const,
};
const REL_BOXES = {
  sock: [-42, -44, 43, -18] as const,
  cheek: [-37, 86, 53, 151] as const,
};

type PatchLab = { L: number; sdL: number; a: number; b: number; hue: number };
type TierPatches = { sockL: PatchLab; sockR: PatchLab; cheek: PatchLab };
type TierResult = { base: TierPatches; lifted: TierPatches; eyes: { l: [number, number]; r: [number, number] }; ms: number };

const measureSal = async (tier: "rough" | "film"): Promise<TierResult> => {
  const t0 = Date.now();
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page } = await launch({ width: 640, height: 640 });
  const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
  await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
  });
  try {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    const out = await page.evaluate(
      async ({ eyeSearch, relBoxes }: { eyeSearch: typeof EYE_SEARCH; relBoxes: typeof REL_BOXES }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const setStrength = (window as any).__setSalBrowBandStrength as ((v: number) => void) | undefined;
        if (typeof setStrength !== "function") {
          throw new Error("__setSalBrowBandStrength hook missing from lights.ts");
        }
        const w = api.state();
        const SEAT_EYE = [0, 1.32, 0.85];
        w.tick = 1260;
        w.talk.speaking.length = 0;
        const m = w.men.Sal;
        m.lineId = null;
        m.lastLineId = null;
        m.lineSince = 0;
        m.lineUntil = 0;
        m.action = "idle";
        m.actionSince = 0;
        m.actionUntil = 0;
        m.temper = 0;
        m.tells = [];
        m.lookPoint = SEAT_EYE;
        m.lookFromPoint = SEAT_EYE;
        m.lookFromEyes = SEAT_EYE;
        m.lookFromShoulders = SEAT_EYE;
        m.lookFromStand = SEAT_EYE;
        m.lookSince = 1080;
        api.setCamera(SEAT_EYE, [0.0, 1.26, -0.62], 14.0);

        const srgbToLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        const fLab = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
        const renderStill = async (strength: number): Promise<CanvasRenderingContext2D> => {
          setStrength(strength);
          const url: string = api.still("eyes");
          const im = new Image();
          im.src = url;
          await im.decode();
          const cv = document.createElement("canvas");
          cv.width = im.width;
          cv.height = im.height;
          const ctx = cv.getContext("2d")!;
          ctx.drawImage(im, 0, 0);
          return ctx;
        };

        const findPupil = (ctx: CanvasRenderingContext2D, [x0, y0, x1, y1]: readonly [number, number, number, number]): [number, number] => {
          const wBox = x1 - x0;
          const hBox = y1 - y0;
          const d = ctx.getImageData(x0, y0, wBox, hBox).data;
          const lum = new Float64Array(wBox * hBox);
          let minLum = Infinity;
          for (let i = 0; i < lum.length; i++) {
            const l = 0.2126 * d[i * 4]! + 0.7152 * d[i * 4 + 1]! + 0.0722 * d[i * 4 + 2]!;
            lum[i] = l;
            if (l < minLum) minLum = l;
          }
          const thresh = minLum + 12;
          let sx = 0;
          let sy = 0;
          let cnt = 0;
          for (let y = 0; y < hBox; y++) {
            for (let x = 0; x < wBox; x++) {
              if (lum[y * wBox + x]! <= thresh) {
                sx += x0 + x;
                sy += y0 + y;
                cnt++;
              }
            }
          }
          return cnt > 0 ? [Math.round(sx / cnt), Math.round(sy / cnt)] : [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)];
        };

        const sample = (ctx: CanvasRenderingContext2D, [x0, y0, x1, y1]: readonly [number, number, number, number]): PatchLab => {
          const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          const n = d.length / 4;
          const Ls = new Float64Array(n);
          let sumL = 0;
          let sumA = 0;
          let sumB = 0;
          for (let i = 0; i < n; i++) {
            const r = srgbToLin(d[i * 4]! / 255);
            const g = srgbToLin(d[i * 4 + 1]! / 255);
            const b = srgbToLin(d[i * 4 + 2]! / 255);
            const X = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
            const Y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
            const Z = r * 0.0193339 + g * 0.119192 + b * 0.9503041;
            const fx = fLab(X / 0.95047);
            const fy = fLab(Y / 1.0);
            const fz = fLab(Z / 1.08883);
            const L = 116 * fy - 16;
            Ls[i] = L;
            sumL += L;
            sumA += 500 * (fx - fy);
            sumB += 200 * (fy - fz);
          }
          const meanL = sumL / n;
          let varL = 0;
          for (let i = 0; i < n; i++) {
            const dl = Ls[i]! - meanL;
            varL += dl * dl;
          }
          const a = sumA / n;
          const b = sumB / n;
          const hue = (Math.atan2(b, a) * 180) / Math.PI;
          return { L: meanL, sdL: Math.sqrt(varL / n), a, b, hue };
        };

        const ctxBase = await renderStill(0.24);
        const ctxLifted = await renderStill(0.36);
        const eyeL = findPupil(ctxLifted, eyeSearch.left);
        const eyeR = findPupil(ctxLifted, eyeSearch.right);
        const shiftBox = ([cx, cy]: [number, number], [dx0, dy0, dx1, dy1]: readonly [number, number, number, number]) =>
          [cx + dx0, cy + dy0, cx + dx1, cy + dy1] as const;
        const boxes = {
          sockL: shiftBox(eyeL, relBoxes.sock),
          sockR: shiftBox(eyeR, relBoxes.sock),
          cheek: shiftBox(eyeL, relBoxes.cheek),
        };
        const readCtx = (ctx: CanvasRenderingContext2D): TierPatches => ({
          sockL: sample(ctx, boxes.sockL),
          sockR: sample(ctx, boxes.sockR),
          cheek: sample(ctx, boxes.cheek),
        });
        return { base: readCtx(ctxBase), lifted: readCtx(ctxLifted), eyes: { l: eyeL, r: eyeR } };
      },
      { eyeSearch: EYE_SEARCH, relBoxes: REL_BOXES },
    );
    return { ...out, ms: Date.now() - t0 };
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

const hueDiffDeg = (h1: number, h2: number): number => {
  let d = Math.abs(h1 - h2) % 360;
  if (d > 180) d = 360 - d;
  return d;
};

describe("B1801 (4) & B1900 Sal +0.12 brow-to-lid socket fill (both tiers)", () => {
  it("exports SAL_BROW_BAND_STRENGTH at 0.36 (0.24 + 0.12)", () => {
    expect(lights.SAL_BROW_BAND_STRENGTH).toBeCloseTo(0.36, 4);
  });

  describe("rough", () => {
    let res: TierResult;
    beforeAll(async () => {
      res = await measureSal("rough");
      if (process.env.SAL_SOCK_LOG) {
        const dL = res.lifted.sockL.L - res.base.sockL.L;
        const dR = res.lifted.sockR.L - res.base.sockR.L;
        const hL = hueDiffDeg(res.lifted.sockL.hue, res.lifted.cheek.hue);
        const hR = hueDiffDeg(res.lifted.sockR.hue, res.lifted.cheek.hue);
        console.log(
          `[sal-sock] rough (${res.ms}ms) base=(${res.base.sockL.L.toFixed(2)}, ${res.base.sockR.L.toFixed(2)}) lifted=(${res.lifted.sockL.L.toFixed(2)}, ${res.lifted.sockR.L.toFixed(2)}) d=(+${dL.toFixed(2)}, +${dR.toFixed(2)}) sd=(${res.lifted.sockL.sdL.toFixed(2)}, ${res.lifted.sockR.sdL.toFixed(2)}) dh=(${hL.toFixed(2)}, ${hR.toFixed(2)})`,
        );
      }
    }, 180_000);

    it("lifts Sal's left socket band L by 3.0..9.0 above 0.24 baseline on rough", () => {
      const dL = res.lifted.sockL.L - res.base.sockL.L;
      expect(dL, `rough sockL lift ${dL.toFixed(2)}`).toBeGreaterThanOrEqual(3.0);
      expect(dL, `rough sockL lift ${dL.toFixed(2)}`).toBeLessThanOrEqual(9.0);
    });

    it("lifts Sal's right socket band L by 3.0..9.0 above 0.24 baseline on rough", () => {
      const dR = res.lifted.sockR.L - res.base.sockR.L;
      expect(dR, `rough sockR lift ${dR.toFixed(2)}`).toBeGreaterThanOrEqual(3.0);
      expect(dR, `rough sockR lift ${dR.toFixed(2)}`).toBeLessThanOrEqual(9.0);
    });

    it.fails("NOT MET on rough aff95238 eye-anchored (sdL 8.41 vs >= 12.0): keeps Sal's left socket sd(L) >= 12 on rough", () => {
      expect(res.lifted.sockL.sdL, `rough sockL sdL ${res.lifted.sockL.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(12.0);
    });

    it.fails("NOT MET on rough aff95238 eye-anchored (sdL 6.93 vs >= 12.0): keeps Sal's right socket sd(L) >= 12 on rough", () => {
      expect(res.lifted.sockR.sdL, `rough sockR sdL ${res.lifted.sockR.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(12.0);
    });

    it.fails("NOT MET on rough aff95238 eye-anchored (dh 3.00 deg vs <= 2.0): keeps Sal's left socket hue within 2 deg of cheek on rough", () => {
      const hL = hueDiffDeg(res.lifted.sockL.hue, res.lifted.cheek.hue);
      expect(hL, `rough sockL hue diff ${hL.toFixed(2)} deg`).toBeLessThanOrEqual(2.0);
    });

    it.fails("NOT MET on rough aff95238 eye-anchored (dh 4.23 deg vs <= 2.0): keeps Sal's right socket hue within 2 deg of cheek on rough", () => {
      const hR = hueDiffDeg(res.lifted.sockR.hue, res.lifted.cheek.hue);
      expect(hR, `rough sockR hue diff ${hR.toFixed(2)} deg`).toBeLessThanOrEqual(2.0);
    });
  });

  describe("film", () => {
    let res: TierResult;
    beforeAll(async () => {
      res = await measureSal("film");
      if (process.env.SAL_SOCK_LOG) {
        const dL = res.lifted.sockL.L - res.base.sockL.L;
        const dR = res.lifted.sockR.L - res.base.sockR.L;
        const hL = hueDiffDeg(res.lifted.sockL.hue, res.lifted.cheek.hue);
        const hR = hueDiffDeg(res.lifted.sockR.hue, res.lifted.cheek.hue);
        console.log(
          `[sal-sock] film (${res.ms}ms) base=(${res.base.sockL.L.toFixed(2)}, ${res.base.sockR.L.toFixed(2)}) lifted=(${res.lifted.sockL.L.toFixed(2)}, ${res.lifted.sockR.L.toFixed(2)}) d=(+${dL.toFixed(2)}, +${dR.toFixed(2)}) sd=(${res.lifted.sockL.sdL.toFixed(2)}, ${res.lifted.sockR.sdL.toFixed(2)}) dh=(${hL.toFixed(2)}, ${hR.toFixed(2)})`,
        );
      }
    }, 180_000);

    it("lifts Sal's left socket band L by 3.0..9.0 above 0.24 baseline on film", () => {
      const dL = res.lifted.sockL.L - res.base.sockL.L;
      expect(dL, `film sockL lift ${dL.toFixed(2)}`).toBeGreaterThanOrEqual(3.0);
      expect(dL, `film sockL lift ${dL.toFixed(2)}`).toBeLessThanOrEqual(9.0);
    });

    it("lifts Sal's right socket band L by 3.0..9.0 above 0.24 baseline on film", () => {
      const dR = res.lifted.sockR.L - res.base.sockR.L;
      expect(dR, `film sockR lift ${dR.toFixed(2)}`).toBeGreaterThanOrEqual(3.0);
      expect(dR, `film sockR lift ${dR.toFixed(2)}`).toBeLessThanOrEqual(9.0);
    });

    it.fails("NOT MET on film 2f17afb7 eye-anchored (sdL 9.32 vs >= 12.0): keeps Sal's left socket sd(L) >= 12 on film", () => {
      expect(res.lifted.sockL.sdL, `film sockL sdL ${res.lifted.sockL.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(12.0);
    });

    it.fails("NOT MET on film 2f17afb7 eye-anchored (sdL 7.64 vs >= 12.0): keeps Sal's right socket sd(L) >= 12 on film", () => {
      expect(res.lifted.sockR.sdL, `film sockR sdL ${res.lifted.sockR.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(12.0);
    });

    it.fails("NOT MET on film 2f17afb7 eye-anchored (dh 3.26 deg vs <= 2.0): keeps Sal's left socket hue within 2 deg of cheek on film", () => {
      const hL = hueDiffDeg(res.lifted.sockL.hue, res.lifted.cheek.hue);
      expect(hL, `film sockL hue diff ${hL.toFixed(2)} deg`).toBeLessThanOrEqual(2.0);
    });

    it.fails("NOT MET on film 2f17afb7 eye-anchored (dh 3.85 deg vs <= 2.0): keeps Sal's right socket hue within 2 deg of cheek on film", () => {
      const hR = hueDiffDeg(res.lifted.sockR.hue, res.lifted.cheek.hue);
      expect(hR, `film sockR hue diff ${hR.toFixed(2)} deg`).toBeLessThanOrEqual(2.0);
    });
  });
});
