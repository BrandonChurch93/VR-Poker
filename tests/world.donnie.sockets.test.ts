// B1761 (2): Donnie 0.12 brow-to-lid socket fill on both tiers (rough & film).
// Verifies socket band mean L rises by 8..14 above untouched baseline and hue stays within 2 deg of Donnie's cheek.
import { describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

// Untouched Donnie socket baselines (MEASURED on ebb446c71 at seat [0,1.32,0.85] -> [0.999,1.255,-0.205], fov=14, 640x640, tick=1260):
const UNTOUCHED_L = {
  rough: { sockL: 47.94, sockR: 41.88 },
  film: { sockL: 47.26, sockR: 40.75 },
} as const;

type Anchor = "L" | "R";
type BoxOffset = readonly [Anchor, number, number, number, number];

// B3623 / B3638 / B3655 (2): boxes laid from Donnie's projected eyeball centres (viewL, viewR).
// Each socket's hue is compared against its own side's cheek (cheekL under L eye, cheekR under R eye),
// matching V1 Donnie where each socket sits within 1 deg of its own cheek (0.95 / 0.47 deg) while
// across lit/shaded sides sockL vs cheekR is 7.99 deg.
const BOX_OFFSETS: Record<"sockL" | "sockR" | "cheekL" | "cheekR", BoxOffset> = {
  sockL: ["L", -72.21, -55.7, 80, 30],
  sockR: ["R", -65.96, -53.61, 80, 30],
  cheekL: ["L", -72.21, 59.345, 80, 65],
  cheekR: ["R", -25.96, 59.345, 80, 65],
};

const HOOK_SCENE_CAMERA = () => {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const t = new EventTarget();
  (window as any).__THREE_DEVTOOLS__ = t;
  (window as any).__lastScene = null;
  (window as any).__lastCamera = null;
  t.addEventListener("observe", (e: Event) => {
    const o = (e as CustomEvent).detail;
    if (!o || !o.isWebGLRenderer) return;
    const draw = o.render;
    o.render = function (s: any, c: any) {
      if (s && s.isScene && s.getObjectByName("donnie_head_mount")) {
        (window as any).__lastScene = s;
        (window as any).__lastCamera = c;
      }
      return draw.call(this, s, c);
    };
  });
};

type PatchLab = { L: number; sdL: number; a: number; b: number; hue: number };

const measureDonnie = async (
  tier: "rough" | "film",
): Promise<{ sockL: PatchLab; sockR: PatchLab; cheekL: PatchLab; cheekR: PatchLab }> => {
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page } = await launch({ width: 640, height: 640 });
  const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
  await page.addInitScript(HOOK_SCENE_CAMERA);
  await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
  });
  try {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return await page.evaluate(async (offsets: typeof BOX_OFFSETS) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      const SEAT_EYE = [0, 1.32, 0.85];
      w.tick = 1260;
      w.talk.speaking.length = 0;
      const m = w.men.Donnie;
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
      api.setCamera(SEAT_EYE, [0.999, 1.255, -0.205], 14.0);
      const url: string = api.still("eyes");
      const im = new Image();
      im.src = url;
      await im.decode();
      const cv = document.createElement("canvas");
      cv.width = im.width;
      cv.height = im.height;
      const ctx = cv.getContext("2d")!;
      ctx.drawImage(im, 0, 0);

      const s = (window as any).__lastScene;
      const cam = (window as any).__lastCamera;
      const mount = s?.getObjectByName("donnie_head_mount");
      if (!mount || !cam) throw new Error("donnie_head_mount or camera missing");
      const proj = (obj: any): [number, number] => {
        obj.updateWorldMatrix(true, false);
        const e = obj.matrixWorld.elements;
        const wx = e[12];
        const wy = e[13];
        const wz = e[14];
        const mv = cam.matrixWorldInverse.elements;
        const vx = mv[0] * wx + mv[4] * wy + mv[8] * wz + mv[12];
        const vy = mv[1] * wx + mv[5] * wy + mv[9] * wz + mv[13];
        const vz = mv[2] * wx + mv[6] * wy + mv[10] * wz + mv[14];
        const p = cam.projectionMatrix.elements;
        const cx = p[0] * vx + p[4] * vy + p[8] * vz + p[12];
        const cy = p[1] * vx + p[5] * vy + p[9] * vz + p[13];
        const cw = p[3] * vx + p[7] * vy + p[11] * vz + p[15];
        return [((cx / cw) * 0.5 + 0.5) * im.width, (0.5 - (cy / cw) * 0.5) * im.height];
      };
      const pts = [proj(mount.getObjectByName("eyeball_L")), proj(mount.getObjectByName("eyeball_R"))].sort(
        (a, b) => a[0] - b[0],
      );
      const cL = pts[0]!;
      const cR = pts[1]!;
      const boxFrom = ([side, dx, dy, bw, bh]: BoxOffset): readonly [number, number, number, number] => {
        const a = side === "L" ? cL : cR;
        const x0 = Math.round(a[0] + dx);
        const y0 = Math.round(a[1] + dy);
        return [x0, y0, x0 + bw, y0 + bh];
      };
      const boxes = {
        sockL: boxFrom(offsets.sockL),
        sockR: boxFrom(offsets.sockR),
        cheekL: boxFrom(offsets.cheekL),
        cheekR: boxFrom(offsets.cheekR),
      };

      const srgbToLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
      const fLab = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
      const sample = ([x0, y0, x1, y1]: readonly [number, number, number, number]): PatchLab => {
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
        const meanA = sumA / n;
        const meanB = sumB / n;
        const hue = ((Math.atan2(meanB, meanA) * 180) / Math.PI + 360) % 360;
        return { L: meanL, sdL: Math.sqrt(varL / n), a: meanA, b: meanB, hue };
      };
      return {
        sockL: sample(boxes.sockL),
        sockR: sample(boxes.sockR),
        cheekL: sample(boxes.cheekL),
        cheekR: sample(boxes.cheekR),
      };
    }, BOX_OFFSETS);
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

describe("B1761 (2) Donnie 0.12 brow-to-lid socket fill (both tiers)", () => {
  it("exports DONNIE_BROW_BAND_STRENGTH = 0.12", () => {
    const strength = (lights as Record<string, unknown>).DONNIE_BROW_BAND_STRENGTH;
    expect(strength).toBe(0.12);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `lifts Donnie socket bands by 8..14 L above untouched and keeps hue within 2 deg of cheek on ${tier}`,
      async () => {
        const res = await measureDonnie(tier);
        const base = UNTOUCHED_L[tier];
        const dL = res.sockL.L - base.sockL;
        const dR = res.sockR.L - base.sockR;
        const dhL = Math.abs(res.sockL.hue - res.cheekL.hue);
        const dhR = Math.abs(res.sockR.hue - res.cheekR.hue);
        if (process.env.DONNIE_SOCKETS_LOG) {
          console.log(
            `[donnie-sockets] ${tier} sockL L=${res.sockL.L.toFixed(2)} (+${dL.toFixed(2)}) sd=${res.sockL.sdL.toFixed(2)} hue=${res.sockL.hue.toFixed(2)} (dhL=${dhL.toFixed(2)} vs cheekL=${res.cheekL.hue.toFixed(2)}) | sockR L=${res.sockR.L.toFixed(2)} (+${dR.toFixed(2)}) sd=${res.sockR.sdL.toFixed(2)} hue=${res.sockR.hue.toFixed(2)} (dhR=${dhR.toFixed(2)} vs cheekR=${res.cheekR.hue.toFixed(2)})`,
          );
        }
        expect(dL, `${tier} sockL dL=${dL.toFixed(2)}`).toBeGreaterThanOrEqual(8);
        expect(dL, `${tier} sockL dL=${dL.toFixed(2)}`).toBeLessThanOrEqual(14);
        expect(dR, `${tier} sockR dL=${dR.toFixed(2)}`).toBeGreaterThanOrEqual(8);
        expect(dR, `${tier} sockR dL=${dR.toFixed(2)}`).toBeLessThanOrEqual(14);
        expect(dhL, `${tier} sockL |dh|=${dhL.toFixed(2)}`).toBeLessThanOrEqual(2);
        expect(dhR, `${tier} sockR |dh|=${dhR.toFixed(2)}`).toBeLessThanOrEqual(2);
        expect(res.sockL.sdL, `${tier} sockL sdL=${res.sockL.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(5.5);
        expect(res.sockR.sdL, `${tier} sockR sdL=${res.sockR.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(5.5);
      },
      180_000,
    );
  }
});
