// B2222 (3) / B2252 (1): Donnie's eye whites must be at least as light (Rec.709 luma)
// as the lower-lid skin directly beneath each eye on both tiers at 13.3 and 26.3 degrees
// (no lum cut, tight boxes per B2018 (1)).
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Box = readonly [number, number, number, number];
type Anchor = "L" | "R";
type BoxOffset = readonly [Anchor, number, number, number, number];

// B3623 / B3638: boxes laid from Donnie's projected eyeball centres (viewL, viewR)
// at the exact offsets and sizes the fixed boxes had on 5a33567c2 (640x360, tick 1260).
const OFFSETS_BY_DEG: Record<string, Record<string, BoxOffset>> = {
  "13.3": {
    L_white: ["L", -25.45, -2.85, 9, 7],
    L_lid: ["L", -23.45, 10.15, 27, 6],
    R_white: ["R", -20.14, -0.74, 9, 7],
    R_lid: ["R", -20.14, 13.26, 35, 6],
  },
  "26.3": {
    L_white: ["L", -12.77, -1.47, 5, 4],
    L_lid: ["L", -11.77, 4.53, 14, 4],
    R_white: ["R", -10.01, -0.91, 5, 4],
    R_lid: ["R", -10.01, 6.09, 18, 4],
  },
};

// B2262 (4) close-view (13.3 deg, 640x360) upper-lid band vs mid-sclera boxes on both eyes:
const SHADE_OFFSETS_13_3: Record<"L_upper" | "L_mid" | "R_upper" | "R_mid", BoxOffset> = {
  L_upper: ["L", -24.45, -1.85, 7, 2],
  L_mid: ["L", -24.45, 1.15, 7, 3],
  R_upper: ["R", -19.14, -0.74, 8, 2],
  R_mid: ["R", -19.14, 3.26, 8, 3],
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

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

interface BoxStat {
  r: number;
  g: number;
  b: number;
  lum: number;
}

describe("B2252 (1) Donnie eye whites lum >= lower lid skin (13.3 & 26.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps each Donnie eye white at least as light as its lower lid on ${tier} at 13.3 and 26.3 deg`,
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 640, height: 360 });
        try {
          await page.addInitScript(HOOK_SCENE_CAMERA);
          await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
            await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
          });
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=360`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

          for (const deg of [13.3, 26.3] as const) {
            const offsets: Record<string, BoxOffset> =
              deg === 13.3
                ? { ...OFFSETS_BY_DEG[String(deg)]!, ...SHADE_OFFSETS_13_3 }
                : { ...OFFSETS_BY_DEG[String(deg)]! };
            const stats = await page.evaluate(
              async ({ fovDeg, off }: { fovDeg: number; off: Record<string, BoxOffset> }) => {
                /* eslint-disable @typescript-eslint/no-explicit-any */
                const api = (window as any).vrPoker;
                await api.ready;
                const w = api.state();
                const SEAT_EYE = [0, 1.25, 0.898];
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
                api.setCamera(SEAT_EYE, [0.827, 1.26, 0], fovDeg);
                const dataUrl: string = api.still("eyes");
                const img = new Image();
                await new Promise<void>((res, rej) => {
                  img.onload = () => res();
                  img.onerror = () => rej(new Error("img load failed"));
                  img.src = dataUrl;
                });
                const c = document.createElement("canvas");
                c.width = img.width;
                c.height = img.height;
                const ctx = c.getContext("2d")!;
                ctx.drawImage(img, 0, 0);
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
                  return [((cx / cw) * 0.5 + 0.5) * img.width, (0.5 - (cy / cw) * 0.5) * img.height];
                };
                const pts = [proj(mount.getObjectByName("eyeball_L")), proj(mount.getObjectByName("eyeball_R"))].sort(
                  (a, b) => a[0] - b[0],
                );
                const cL = pts[0]!;
                const cR = pts[1]!;
                const b: Record<string, Box> = {};
                for (const [k, [side, dx, dy, bw, bh]] of Object.entries(off)) {
                  const a = side === "L" ? cL : cR;
                  const x0 = Math.round(a[0] + dx);
                  const y0 = Math.round(a[1] + dy);
                  b[k] = [x0, y0, x0 + bw, y0 + bh];
                }
                const out: Record<string, BoxStat> = {};
                for (const [k, [x0, y0, x1, y1]] of Object.entries(b)) {
                  const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
                  let sr = 0;
                  let sg = 0;
                  let sb = 0;
                  const n = d.length / 4;
                  for (let i = 0; i < d.length; i += 4) {
                    sr += d[i]!;
                    sg += d[i + 1]!;
                    sb += d[i + 2]!;
                  }
                  const r = sr / n;
                  const g = sg / n;
                  const bl = sb / n;
                  out[k] = { r, g, b: bl, lum: 0.2126 * r + 0.7152 * g + 0.0722 * bl };
                }
                // B2301 (3): row-by-row mean luma down each eye's sclera under the upper lid (13.3 deg, 640x360)
                const rowProfile = (x0: number, x1: number, yStart: number, yEnd: number): number[] => {
                  const rows: number[] = [];
                  for (let y = yStart; y <= yEnd; y++) {
                    const d = ctx.getImageData(x0, y, x1 - x0, 1).data;
                    let s = 0;
                    const n = d.length / 4;
                    for (let i = 0; i < d.length; i += 4) {
                      s += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
                    }
                    rows.push(s / n);
                  }
                  return rows;
                };
                const profiles =
                  fovDeg === 13.3
                    ? {
                        L: rowProfile(b.L_upper![0], b.L_upper![2], b.L_upper![1] - 1, b.L_mid![3] - 1),
                        R: rowProfile(b.R_upper![0], b.R_upper![2], b.R_upper![1] - 1, b.R_mid![3] - 1),
                      }
                    : null;
                return { out, profiles };
              },
              { fovDeg: deg, off: offsets },
            );
            const boxStats = stats.out;

            console.log(
              `[B2252 ${tier} ${deg}deg] L_white=${boxStats.L_white!.lum.toFixed(1)} L_lid=${boxStats.L_lid!.lum.toFixed(1)} | R_white=${boxStats.R_white!.lum.toFixed(1)} R_lid=${boxStats.R_lid!.lum.toFixed(1)}`,
            );
            expect(
              boxStats.L_white!.lum,
              `${tier} ${deg}deg L_white lum=${boxStats.L_white!.lum.toFixed(1)} < L_lid lum=${boxStats.L_lid!.lum.toFixed(1)}`,
            ).toBeGreaterThanOrEqual(boxStats.L_lid!.lum);
            expect(
              boxStats.R_white!.lum,
              `${tier} ${deg}deg R_white lum=${boxStats.R_white!.lum.toFixed(1)} < R_lid lum=${boxStats.R_lid!.lum.toFixed(1)}`,
            ).toBeGreaterThanOrEqual(boxStats.R_lid!.lum);

            if (deg === 13.3) {
              const lDrop = boxStats.L_mid!.lum - boxStats.L_upper!.lum;
              const rDrop = boxStats.R_mid!.lum - boxStats.R_upper!.lum;
              const sideDrop = boxStats.L_mid!.lum - boxStats.R_mid!.lum;
              console.log(
                `[B2262(4) ${tier} 13.3deg shade] L_upper=${boxStats.L_upper!.lum.toFixed(1)} L_mid=${boxStats.L_mid!.lum.toFixed(1)} (drop=${lDrop.toFixed(1)}) | R_upper=${boxStats.R_upper!.lum.toFixed(1)} R_mid=${boxStats.R_mid!.lum.toFixed(1)} (drop=${rDrop.toFixed(1)}) | sideDrop(L-R)=${sideDrop.toFixed(1)}`,
              );
              expect(lDrop, `${tier} 13.3deg L upper-lid shade drop=${lDrop.toFixed(1)} < 12`).toBeGreaterThanOrEqual(12);
              expect(rDrop, `${tier} 13.3deg R upper-lid shade drop=${rDrop.toFixed(1)} < 12`).toBeGreaterThanOrEqual(12);
              expect(sideDrop, `${tier} 13.3deg shaded-side drop (L_mid - R_mid)=${sideDrop.toFixed(1)} < 10`).toBeGreaterThanOrEqual(10);

              // B2301 (3): darkest row of the upper-lid shade lies within 2 px of the lid's edge (<= 1 row at 640x360)
              // and luma rises monotonically downward with no row darker than the one above it.
              for (const side of ["L", "R"] as const) {
                const prof = stats.profiles![side];
                let minIdx = 0;
                for (let i = 1; i < prof.length; i++) {
                  if (prof[i]! < prof[minIdx]!) minIdx = i;
                }
                console.log(
                  `[B2301(3) ${tier} 13.3deg ${side}] rows=${prof.map((v: number) => v.toFixed(1)).join(",")} minIdx=${minIdx}`,
                );
                expect(
                  minIdx,
                  `${tier} 13.3deg ${side} darkest row at idx=${minIdx} (> 1 row / 2 px from lid edge)`,
                ).toBeLessThanOrEqual(1);
                for (let i = minIdx + 1; i < prof.length; i++) {
                  expect(
                    prof[i]!,
                    `${tier} 13.3deg ${side} row ${i} (${prof[i]!.toFixed(1)}) darker than row ${i - 1} (${prof[i - 1]!.toFixed(1)})`,
                  ).toBeGreaterThanOrEqual(prof[i - 1]!);
                }
              }
            }
          }
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close();
          await served.close();
        }
      },
      120_000,
    );
  }
});
