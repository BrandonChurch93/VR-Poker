// B1905 (3) / B2737 (1) / B2846 (4) / B2913 (1): Sal tight-spark eye catchlight (g62 4/4, g63 12/12)
// at night.first tick 0 (upright rest, dart=0) across 13.3 deg (960x540), 26.3 deg (960x540), and
// 70 deg seat (1760x990) on both rough and film, with a disc-visibility NOT READ guard (B2913 (1)(a)),
// plus a no-bar 6-eye printout at hand.before-draw tick 0 (B2913 (1)(b)).
//
// MEASURED ON vs OFF at night.first tick 0 (dart=0):
//   rough 13.3 deg (960x540):
//     ON : eyeR px>=200=12 span=3x4 top=242.1 (discMed=24.5, +217.7) | eyeL px>=200=12 span=4x4 top=241.3 (discMed=24.2, +217.1)
//     OFF: eyeR px>=200=0  span=0x0 top=174.7 (discMed=24.2)         | eyeL px>=200=0  span=0x0 top=181.9 (discMed=24.0)
//   rough 26.3 deg (960x540):
//     ON : eyeR px>=200=3  span=2x2 top=241.3 (discMed=24.0, +217.3) | eyeL px>=200=3  span=2x2 top=238.8 (discMed=24.2, +214.6)
//     OFF: eyeR px>=200=0  span=0x0 top=178.0 (discMed=23.1)         | eyeL px>=200=0  span=0x0 top=187.7 (discMed=24.0)
//   rough 70 deg (1760x990):
//     ON : eyeR px>=200=1  span=1x1 top=238.1 (discMed=24.4, +213.7) | eyeL px>=200=2  span=1x2 top=226.7 (discMed=23.6, +203.1)
//     OFF: eyeR px>=200=0  span=0x0 top=186.4 (discMed=23.7)         | eyeL px>=200=0  span=0x0 top=181.8 (discMed=21.7)
//   film 13.3 deg (960x540):
//     ON : eyeR px>=200=13 span=4x4 top=241.3 (discMed=29.2, +212.0) | eyeL px>=200=14 span=4x4 top=240.5 (discMed=29.4, +211.1)
//     OFF: eyeR px>=200=0  span=0x0 top=156.5 (discMed=29.4)         | eyeL px>=200=0  span=0x0 top=162.2 (discMed=29.4)
//   film 26.3 deg (960x540):
//     ON : eyeR px>=200=4  span=2x3 top=238.9 (discMed=28.2, +210.7) | eyeL px>=200=4  span=2x2 top=235.6 (discMed=29.4, +206.2)
//     OFF: eyeR px>=200=0  span=0x0 top=152.4 (discMed=28.4)         | eyeL px>=200=0  span=0x0 top=161.2 (discMed=28.4)
//   film 70 deg (1760x990):
//     ON : eyeR px>=200=1  span=1x1 top=231.9 (discMed=30.2, +201.7) | eyeL px>=200=2  span=1x2 top=227.7 (discMed=30.2, +197.6)
//     OFF: eyeR px>=200=0  span=0x0 top=150.1 (discMed=29.7)         | eyeL px>=200=0  span=0x0 top=159.4 (discMed=29.4)
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type ManKey = "sal" | "vince" | "donnie";
type TierKey = "rough" | "film";

interface EyeGlintRead {
  discPx: number;
  discMed: number;
  pxOver200: number;
  spanX: number;
  spanY: number;
  spanMax: number;
  topLum: number;
  overMed: number;
  cx: number;
  cy: number;
  boxR: number;
}

interface LensRead {
  fov: number;
  w: number;
  h: number;
  perMan: Record<string, { eyeR: EyeGlintRead; eyeL: EyeGlintRead }>;
}

// B2913 (1)(a): dark iris/pupil disc pixels (lum < 38; excludes upper-lid crease shadow at lum ~48..55).
// Baselines are Sal's night.first tick 0 disc px; guard fails with "NOT READ" below half of baseline.
const DISC_LUM_MAX = 38;
const NIGHT_FIRST_DISC_BASELINE: Record<TierKey, Record<number, { eyeR: number; eyeL: number }>> = {
  rough: {
    13.3: { eyeR: 442, eyeL: 399 },
    26.3: { eyeR: 113, eyeL: 117 },
    70: { eyeR: 40, eyeL: 41 },
  },
  film: {
    13.3: { eyeR: 449, eyeL: 404 },
    26.3: { eyeR: 117, eyeL: 120 },
    70: { eyeR: 36, eyeL: 36 },
  },
};

describe("B2846 (4) / B2913 (1): Sal tight-spark eye catchlight at night.first tick 0 (both tiers, dart=0)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  /* eslint-disable @typescript-eslint/no-explicit-any */
  let browser: any = null;
  /* eslint-enable @typescript-eslint/no-explicit-any */

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
    srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
      cwd: ROOT,
      stdio: "ignore",
      detached: true,
    });
    for (let i = 0; i < 60; i++) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    browser = await chromium.launch({
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    });
  }, 60_000);

  afterAll(async () => {
    if (browser) await browser.close();
    try {
      if (srv?.pid) process.kill(-srv.pid);
    } catch {
      // ignore
    }
  }, 30_000);

  async function measureTier(
    preset: "night.first" | "hand.before-draw",
    tier: TierKey,
    lenses: ReadonlyArray<{ fov: number; w: number; h: number; men: readonly ManKey[] }>,
    roughOverridePath?: string,
  ): Promise<LensRead[]> {
    const overrideBuf = tier === "rough" && roughOverridePath ? fs.readFileSync(roughOverridePath) : null;
    const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      if (overrideBuf) {
        await page.route("**/assets/men/sal-head.rough.glb*", (route: { fulfill: (opts: unknown) => Promise<void> }) =>
          route.fulfill({ status: 200, contentType: "model/gltf-binary", body: overrideBuf }),
        );
      }

      await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=${preset}&dart=0`, {
        waitUntil: "domcontentloaded",
        timeout: 120_000,
      });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      await page.evaluate(() => {
        const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
        v.setFormat(64, 36);
        v.still("room.v1", 0);
      });

      const reads: LensRead[] = [];
      for (const lens of lenses) {
        const read = await page.evaluate(
          ({ fov, w, h, men, discLumMax }: { fov: number; w: number; h: number; men: readonly ManKey[]; discLumMax: number }): LensRead => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const win = window as any;
            const T = win.__THREE_REF;
            const root = win.__WORLD_ROOT;
            const v = win.vrPoker;
            v.setFormat(w, h);
            root.updateMatrixWorld(true);

            const mountMap: Record<ManKey, string> = {
              sal: "sal_head_mount",
              vince: "vince_head_mount",
              donnie: "donnie_head_mount",
            };

            const getBalls = (man: ManKey) => {
              let mount = root.getObjectByName(mountMap[man]);
              if (!mount) mount = root.getObjectByName(`${man}.built`);
              const ballL = mount.getObjectByName("eyeball_L");
              const ballR = mount.getObjectByName("eyeball_R");
              return {
                posL: ballL.getWorldPosition(new T.Vector3()),
                posR: ballR.getWorldPosition(new T.Vector3()),
              };
            };

            const place: [number, number, number] = [0, 1.25, 0.898];

            const readEye = (px: Uint8ClampedArray, center: { x: number; y: number }, boxR: number): EyeGlintRead => {
              let pxOver200 = 0;
              let minX = 1e9;
              let maxX = -1;
              let minY = 1e9;
              let maxY = -1;
              let topLum = -1;
              const discLums: number[] = [];
              const y0 = Math.max(0, center.y - boxR);
              const y1 = Math.min(h - 1, center.y + boxR);
              const x0 = Math.max(0, center.x - boxR);
              const x1 = Math.min(w - 1, center.x + boxR);
              for (let y = y0; y <= y1; y++) {
                for (let x = x0; x <= x1; x++) {
                  const idx = (y * w + x) * 4;
                  const lum = 0.2126 * px[idx] + 0.7152 * px[idx + 1] + 0.0722 * px[idx + 2];
                  if (lum >= 200) {
                    pxOver200++;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                  }
                  if (lum < discLumMax) discLums.push(lum);
                  if (lum > topLum) topLum = lum;
                }
              }
              discLums.sort((a, b) => a - b);
              const discMed = discLums.length > 0 ? discLums[Math.floor(discLums.length / 2)] : 0;
              const spanX = pxOver200 > 0 ? maxX - minX + 1 : 0;
              const spanY = pxOver200 > 0 ? maxY - minY + 1 : 0;
              return {
                discPx: discLums.length,
                discMed: Number(discMed.toFixed(1)),
                pxOver200,
                spanX,
                spanY,
                spanMax: Math.max(spanX, spanY),
                topLum: Number(topLum.toFixed(1)),
                overMed: Number((topLum - discMed).toFixed(1)),
                cx: center.x,
                cy: center.y,
                boxR,
              };
            };

            const grabPixels = () => {
              const canvas = document.querySelector("canvas") as HTMLCanvasElement;
              const c2 = document.createElement("canvas");
              c2.width = w;
              c2.height = h;
              const g2 = c2.getContext("2d")!;
              g2.drawImage(canvas, 0, 0, w, h);
              return g2.getImageData(0, 0, w, h).data;
            };

            const perMan: Record<string, { eyeR: EyeGlintRead; eyeL: EyeGlintRead }> = {};
            if (fov === 70) {
              const salB = getBalls("sal");
              const salMid = salB.posL.clone().add(salB.posR).multiplyScalar(0.5);
              const aim: [number, number, number] = [salMid.x, salMid.y, salMid.z];
              v.setCamera(place, aim, fov);
              v.still("room.v1", 0);
              const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
              cam.position.set(place[0], place[1], place[2]);
              cam.lookAt(aim[0], aim[1], aim[2]);
              cam.updateMatrixWorld(true);
              cam.updateProjectionMatrix();
              const px = grabPixels();
              for (const man of men) {
                const b = getBalls(man);
                const mid = b.posL.clone().add(b.posR).multiplyScalar(0.5);
                const dist = cam.position.distanceTo(mid);
                const pxPerM = (h * 0.5) / (dist * Math.tan((fov * Math.PI) / 360));
                const boxR = Math.max(4, Math.round(0.011 * pxPerM));
                const proj = (p: any) => {
                  const q = p.clone().project(cam);
                  return { x: Math.round(((q.x + 1) * 0.5) * w), y: Math.round(((1 - q.y) * 0.5) * h) };
                };
                perMan[man] = { eyeR: readEye(px, proj(b.posR), boxR), eyeL: readEye(px, proj(b.posL), boxR) };
              }
            } else {
              for (const man of men) {
                const b = getBalls(man);
                const mid = b.posL.clone().add(b.posR).multiplyScalar(0.5);
                const aim: [number, number, number] = [mid.x, mid.y, mid.z];
                v.setCamera(place, aim, fov);
                v.still("room.v1", 0);
                const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
                cam.position.set(place[0], place[1], place[2]);
                cam.lookAt(aim[0], aim[1], aim[2]);
                cam.updateMatrixWorld(true);
                cam.updateProjectionMatrix();
                const dist = cam.position.distanceTo(mid);
                const pxPerM = (h * 0.5) / (dist * Math.tan((fov * Math.PI) / 360));
                const boxR = Math.max(4, Math.round(0.011 * pxPerM));
                const proj = (p: any) => {
                  const q = p.clone().project(cam);
                  return { x: Math.round(((q.x + 1) * 0.5) * w), y: Math.round(((1 - q.y) * 0.5) * h) };
                };
                const px = grabPixels();
                perMan[man] = { eyeR: readEye(px, proj(b.posR), boxR), eyeL: readEye(px, proj(b.posL), boxR) };
              }
            }
            return { fov, w, h, perMan };
            /* eslint-enable @typescript-eslint/no-explicit-any */
          },
          { fov: lens.fov, w: lens.w, h: lens.h, men: lens.men, discLumMax: DISC_LUM_MAX },
        );
        reads.push(read);
      }
      return reads;
    } finally {
      await ctx.close();
    }
  }

  function checkNightFirstReads(tier: TierKey, reads: LensRead[]) {
    const notReadFailures: string[] = [];
    const sparkFailures: string[] = [];

    for (const lens of reads) {
      const sal = lens.perMan.sal;
      console.log(
        `MEASURED B2913 (1) night.first tick=0 ${tier} fov=${lens.fov} (${lens.w}x${lens.h}): ` +
          `eyeR(disc=${sal.eyeR.discPx} med=${sal.eyeR.discMed} px>=200=${sal.eyeR.pxOver200} span=${sal.eyeR.spanX}x${sal.eyeR.spanY} top=${sal.eyeR.topLum} +${sal.eyeR.overMed}) | ` +
          `eyeL(disc=${sal.eyeL.discPx} med=${sal.eyeL.discMed} px>=200=${sal.eyeL.pxOver200} span=${sal.eyeL.spanX}x${sal.eyeL.spanY} top=${sal.eyeL.topLum} +${sal.eyeL.overMed})`,
      );

      const base = NIGHT_FIRST_DISC_BASELINE[tier][lens.fov];
      for (const eyeKey of ["eyeR", "eyeL"] as const) {
        const e = sal[eyeKey];
        const minDisc = Math.floor(base[eyeKey] * 0.5);
        if (e.discPx < minDisc) {
          notReadFailures.push(`NOT READ: ${tier} fov=${lens.fov} ${eyeKey} discPx=${e.discPx} < half baseline ${minDisc}`);
        }
        if (lens.fov === 13.3) {
          if (e.spanMax < 2 || e.spanMax > 5) {
            sparkFailures.push(`${tier} 13.3 ${eyeKey}: span=${e.spanX}x${e.spanY} outside 2..5 px`);
          }
          if (e.topLum < 230) {
            sparkFailures.push(`${tier} 13.3 ${eyeKey}: topLum=${e.topLum} < 230`);
          }
        } else if (lens.fov === 26.3) {
          if (e.overMed < 60) {
            sparkFailures.push(`${tier} 26.3 ${eyeKey}: overMed=${e.overMed} < 60`);
          }
        } else if (lens.fov === 70) {
          if (e.overMed < 40) {
            sparkFailures.push(`${tier} 70 ${eyeKey}: overMed=${e.overMed} < 40`);
          }
        }
      }
    }

    expect(notReadFailures, notReadFailures.join("; ")).toEqual([]);
    expect(sparkFailures, sparkFailures.join("; ")).toEqual([]);
  }

  function logHandBeforeDrawReads(tier: TierKey, reads: LensRead[]) {
    for (const lens of reads) {
      const parts = (["sal", "vince", "donnie"] as const).map((m) => {
        const r = lens.perMan[m].eyeR;
        const l = lens.perMan[m].eyeL;
        return `${m}[R:disc=${r.discPx},spark=${r.pxOver200} L:disc=${l.discPx},spark=${l.pxOver200}]`;
      });
      console.log(`MEASURED B2913 (1)(b) hand.before-draw tick=0 ${tier} fov=${lens.fov} (${lens.w}x${lens.h}): ${parts.join(" | ")}`);
    }
  }

  it("guards disc visibility (NOT READ) and holds tight spark on rough at 13.3 deg (2..5 px, peak>=230), 26.3 deg (+60 over disc), and 70 deg (+40 over disc)", async () => {
    const override = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const reads = await measureTier(
      "night.first",
      "rough",
      [
        { fov: 13.3, w: 960, h: 540, men: ["sal"] },
        { fov: 26.3, w: 960, h: 540, men: ["sal"] },
        { fov: 70, w: 1760, h: 990, men: ["sal"] },
      ],
      override,
    );
    checkNightFirstReads("rough", reads);
  }, 180_000);

  it("prints B2913 (1)(b) hand.before-draw tick 0 disc px and spark px for all six eyes on rough at 26.3 deg and 70 deg (no bar)", async () => {
    const reads = await measureTier("hand.before-draw", "rough", [
      { fov: 26.3, w: 960, h: 540, men: ["sal", "vince", "donnie"] },
      { fov: 70, w: 1760, h: 990, men: ["sal", "vince", "donnie"] },
    ]);
    logHandBeforeDrawReads("rough", reads);
    expect(reads.length).toBe(2);
  }, 180_000);

  it("guards disc visibility (NOT READ) and holds tight spark on film at 13.3 deg (2..5 px, peak>=230) and 26.3 deg (+60 over disc)", async () => {
    const reads = await measureTier("night.first", "film", [
      { fov: 13.3, w: 960, h: 540, men: ["sal"] },
      { fov: 26.3, w: 960, h: 540, men: ["sal"] },
    ]);
    checkNightFirstReads("film", reads);
  }, 180_000);

  it("guards disc visibility (NOT READ) and holds tight spark on film at 70 deg (+40 over disc)", async () => {
    const reads = await measureTier("night.first", "film", [{ fov: 70, w: 1760, h: 990, men: ["sal"] }]);
    checkNightFirstReads("film", reads);
  }, 180_000);

  it("prints B2913 (1)(b) hand.before-draw tick 0 disc px and spark px for all six eyes on film at 26.3 deg (no bar)", async () => {
    const reads = await measureTier("hand.before-draw", "film", [{ fov: 26.3, w: 960, h: 540, men: ["sal", "vince", "donnie"] }]);
    logHandBeforeDrawReads("film", reads);
    expect(reads.length).toBe(1);
  }, 180_000);

  it("prints B2913 (1)(b) hand.before-draw tick 0 disc px and spark px for all six eyes on film at 70 deg (no bar)", async () => {
    const reads = await measureTier("hand.before-draw", "film", [{ fov: 70, w: 1760, h: 990, men: ["sal", "vince", "donnie"] }]);
    logHandBeforeDrawReads("film", reads);
    expect(reads.length).toBe(1);
  }, 180_000);

  // B3027 (1): Restored B1905 (3) two eye-glint lines on preset=hand.before-draw (looking-down pose,
  // morphTargetInfluences zeroed via Proxy, 800x450, rough 26.3 deg, lum > 200 >= 1), each marked as an
  // expected failure by ruling B3027 (1) because the upper lids leave only 17 and 23 px of disc visible
  // (0 px over 200, top 151.8 / 154.3). Never remove without explicit ruling.
  let legacyLookDownRead: {
    eyeR: { pxOver200: number; topLum: number; discPx: number };
    eyeL: { pxOver200: number; topLum: number; discPx: number };
  } | null = null;

  async function measureLegacyLookDownRough26() {
    if (legacyLookDownRead) return legacyLookDownRead;
    const W = 800;
    const H = 450;
    const overridePath = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const overrideBuf = overridePath ? fs.readFileSync(overridePath) : null;
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      if (overrideBuf) {
        await page.route("**/assets/men/sal-head.rough.glb*", (route: { fulfill: (opts: unknown) => Promise<void> }) =>
          route.fulfill({ status: 200, contentType: "model/gltf-binary", body: overrideBuf }),
        );
      }
      await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=rough&preset=hand.before-draw&dart=0`, {
        waitUntil: "domcontentloaded",
        timeout: 120_000,
      });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      await page.evaluate(
        ([w, h]: [number, number]) => {
          const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);
        },
        [W, H],
      );
      const res = await page.evaluate(
        ({ w, h, discLumMax }: { w: number; h: number; discLumMax: number }) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          const v = win.vrPoker;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const posL = ballL.getWorldPosition(new T.Vector3());
          const posR = ballR.getWorldPosition(new T.Vector3());
          const mid = posL.clone().add(posR).multiplyScalar(0.5);
          const place: [number, number, number] = [0, 1.25, 0.898];
          const aim: [number, number, number] = [mid.x, mid.y, mid.z];

          mount.traverse((o: any) => {
            if (o.isMesh && o.visible && o.morphTargetDictionary) {
              const arr = new Array(o.morphTargetInfluences.length).fill(0);
              o.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          });

          const fov = 26.3;
          v.setCamera(place, aim, fov);
          v.still("room.v1", 0);
          const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
          cam.position.set(place[0], place[1], place[2]);
          cam.lookAt(aim[0], aim[1], aim[2]);
          cam.updateMatrixWorld(true);
          cam.updateProjectionMatrix();

          const proj = (p: any) => {
            const q = p.clone().project(cam);
            return { x: Math.round(((q.x + 1) * 0.5) * w), y: Math.round(((1 - q.y) * 0.5) * h) };
          };
          const dist = cam.position.distanceTo(mid);
          const pxPerM = (h * 0.5) / (dist * Math.tan((fov * Math.PI) / 360));
          const boxR = Math.max(3, Math.round(0.011 * pxPerM));

          const canvas = document.querySelector("canvas") as HTMLCanvasElement;
          const c2 = document.createElement("canvas");
          c2.width = w;
          c2.height = h;
          const g2 = c2.getContext("2d")!;
          g2.drawImage(canvas, 0, 0, w, h);
          const px = g2.getImageData(0, 0, w, h).data;

          const readEye = (center: { x: number; y: number }) => {
            let pxOver200 = 0;
            let topLum = -1;
            let discPx = 0;
            const y0 = Math.max(0, center.y - boxR);
            const y1 = Math.min(h - 1, center.y + boxR);
            const x0 = Math.max(0, center.x - boxR);
            const x1 = Math.min(w - 1, center.x + boxR);
            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                const idx = (y * w + x) * 4;
                const lum = 0.2126 * px[idx] + 0.7152 * px[idx + 1] + 0.0722 * px[idx + 2];
                if (lum > 200) pxOver200++;
                if (lum < discLumMax) discPx++;
                if (lum > topLum) topLum = lum;
              }
            }
            return { pxOver200, topLum: Number(topLum.toFixed(1)), discPx };
          };
          return { eyeR: readEye(proj(posR)), eyeL: readEye(proj(posL)) };
          /* eslint-enable @typescript-eslint/no-explicit-any */
        },
        { w: W, h: H, discLumMax: DISC_LUM_MAX },
      );
      legacyLookDownRead = res;
      console.log(
        `MEASURED B3027 (1) legacy looking-down pose (hand.before-draw, morphs=0, 800x450, rough 26.3): ` +
          `eyeR(px>200=${res.eyeR.pxOver200}, top=${res.eyeR.topLum}, disc=${res.eyeR.discPx}) | ` +
          `eyeL(px>200=${res.eyeL.pxOver200}, top=${res.eyeL.topLum}, disc=${res.eyeL.discPx})`,
      );
      return res;
    } finally {
      await ctx.close();
    }
  }

  it.fails(
    "B3027 (1) expected failure: legacy B1905 (3) looking-down pose (hand.before-draw, morphs=0, rough 26.3 deg, 800x450) eyeR — 0 px over 200 where the lids leave 17 and 23 px of disc",
    async () => {
      const r26 = await measureLegacyLookDownRough26();
      expect(r26.eyeR.pxOver200, `rough 26.3 eyeR px>200=${r26.eyeR.pxOver200}, top=${r26.eyeR.topLum}`).toBeGreaterThanOrEqual(1);
    },
    180_000,
  );

  it.fails(
    "B3027 (1) expected failure: legacy B1905 (3) looking-down pose (hand.before-draw, morphs=0, rough 26.3 deg, 800x450) eyeL — 0 px over 200 where the lids leave 17 and 23 px of disc",
    async () => {
      const r26 = await measureLegacyLookDownRough26();
      expect(r26.eyeL.pxOver200, `rough 26.3 eyeL px>200=${r26.eyeL.pxOver200}, top=${r26.eyeL.topLum}`).toBeGreaterThanOrEqual(1);
    },
    180_000,
  );
});
