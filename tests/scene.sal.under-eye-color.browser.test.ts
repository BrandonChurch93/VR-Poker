// B1924 (3) + B1935 (5): Sal under-eye skin colour parity (<= 6 CIELAB at rest, 26.3 deg, dart=0)
// and eye-surround / cheek luminance ratio in [0.85, 1.25] on BOTH tiers across rest, cards (quarter floor),
// blink_half, and laugh_peak (26.3 deg, dart=0).
// Boxes (in 480x270 px relative to projected eyeball_R / eyeball_L centers, scaled by iod = pL.x - pR.x):
//   under-eye box : dx in [-0.25*iod, +0.25*iod], dy in [+0.18*iod, +0.40*iod]
//   cheek box     : dx outward [-0.45*iod, +0.10*iod] (eyeR) / [-0.10*iod, +0.45*iod] (eyeL), dy in [+0.45*iod, +0.72*iod]
// Both rows fail on f429db07c (dark brown band from MEN_SKIN_GRADE brow-mask exclusion).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type PoseName = "rest" | "cards" | "blink_half" | "laugh_peak";

interface BoxStats {
  r: number;
  g: number;
  b: number;
  lum: number;
  L: number;
  a: number;
  bLab: number;
  count: number;
}

interface EyeMeasure {
  under: BoxStats;
  cheek: BoxStats;
  ratio: number;
}

function srgbToLab(r8: number, g8: number, b8: number): { L: number; a: number; bLab: number } {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = lin(r8);
  const g = lin(g8);
  const b = lin(b8);
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    bLab: 200 * (fy - fz),
  };
}

function deltaE76(c1: BoxStats, c2: BoxStats): number {
  return Math.hypot(c1.L - c2.L, c1.a - c2.a, c1.bLab - c2.bLab);
}

async function measurePresetPoses(
  preset: string,
  poses: PoseName[],
  roughOverridePath?: string,
  saveStillsDir?: string,
): Promise<Record<"rough" | "film", Record<string, { eyeR: EyeMeasure; eyeL: EyeMeasure }>>> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid);
    } catch {
      // ignore
    }
  };

  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  try {
    for (let i = 0; i < 60; i++) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    const W = 480;
    const H = 270;
    const overrideBuf = roughOverridePath ? fs.readFileSync(roughOverridePath) : null;
    if (saveStillsDir) fs.mkdirSync(saveStillsDir, { recursive: true });
    const result = {} as Record<"rough" | "film", Record<string, { eyeR: EyeMeasure; eyeL: EyeMeasure }>>;

    // Load laugh peak frame weights from D2.10 if available, else standard F1 laugh weights
    const laughPath = path.join(ROOT, "public/faces/D2.10.json");
    let laughMorphs: Record<string, number> = {
      jawOpen: 0.45,
      mouthSmileLeft: 0.72,
      mouthSmileRight: 0.72,
      cheekSquintLeft: 0.65,
      cheekSquintRight: 0.65,
      eyeSquintLeft: 0.425,
      eyeSquintRight: 0.35,
    };
    if (fs.existsSync(laughPath)) {
      const d2 = JSON.parse(fs.readFileSync(laughPath, "utf8"));
      const frames = d2.frames ?? d2.samples ?? [];
      if (Array.isArray(frames) && frames.length > 70 && frames[70]?.weights) {
        laughMorphs = frames[70].weights;
      }
    }

    for (const tier of ["rough", "film"] as const) {
      const tierRes: Record<string, { eyeR: EyeMeasure; eyeL: EyeMeasure }> = {};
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
        if (tier === "rough" && overrideBuf) {
          await page.route("**/assets/men/sal-head.rough.glb*", (route: { fulfill: (opts: unknown) => Promise<void> }) =>
            route.fulfill({ status: 200, contentType: "model/gltf-binary", body: overrideBuf }),
          );
        }

        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=${preset}&dart=0`, {
          waitUntil: "domcontentloaded",
          timeout: 120_000,
        });
        await page.waitForFunction(
          () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
          undefined,
          { timeout: 120_000 },
        );
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(([w, h]: [number, number]) => {
          const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);
        }, [W, H]);

        const raw = await page.evaluate(({ w, h, poses: poseList, laughW, wantPngs }: { w: number; h: number; poses: PoseName[]; laughW: Record<string, number>; wantPngs: boolean }) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          const v = win.vrPoker;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);

          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");

          const headMeshes: any[] = [];
          mount.traverse((o: any) => {
            if (o.isMesh && o.visible && o.morphTargetDictionary) {
              headMeshes.push(o);
            }
          });

          const setMorphs = (m: Record<string, number> | null) => {
            if (!m) return;
            for (const mesh of headMeshes) {
              const arr = new Array(mesh.morphTargetInfluences.length).fill(0);
              for (const [k, val] of Object.entries(m)) {
                const idx = mesh.morphTargetDictionary[k];
                if (idx !== undefined) arr[idx] = val;
              }
              mesh.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          };

          const place: [number, number, number] = [0, 1.25, 0.898];
          const fov = 26.3;

          const morphMap: Record<PoseName, Record<string, number> | null> = {
            rest: {},
            cards: null,
            blink_half: { eyeBlinkLeft: 0.5, eyeBlinkRight: 0.5 },
            laugh_peak: laughW,
          };

          const out: Record<string, any> = {};
          const pngs: Record<string, string> = {};

          for (const pname of poseList) {
            setMorphs(morphMap[pname]);
            root.updateMatrixWorld(true);
            const posL0 = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
            const posR0 = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
            const mid = posL0.clone().add(posR0).multiplyScalar(0.5);
            const aim: [number, number, number] = [mid.x, mid.y, mid.z];

            v.setCamera(place, aim, fov);
            v.still("room.v1", 0);

            root.updateMatrixWorld(true);
            const posL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
            const posR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());

            const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
            cam.position.set(place[0], place[1], place[2]);
            cam.lookAt(aim[0], aim[1], aim[2]);
            cam.updateMatrixWorld(true);
            cam.updateProjectionMatrix();

            const proj = (p: any) => {
              const q = p.clone().project(cam);
              return { x: Math.round(((q.x + 1) * 0.5) * w), y: Math.round(((1 - q.y) * 0.5) * h) };
            };
            const pR = proj(posR);
            const pL = proj(posL);

            const canvas = document.querySelector("canvas") as HTMLCanvasElement;
            const c2 = document.createElement("canvas");
            c2.width = w;
            c2.height = h;
            const g2 = c2.getContext("2d")!;
            g2.drawImage(canvas, 0, 0, w, h);
            const px = g2.getImageData(0, 0, w, h).data;
            if (wantPngs) pngs[pname] = c2.toDataURL("image/png");

            const meanBox = (c: { x: number; y: number }, dx0: number, dx1: number, dy0: number, dy1: number) => {
              const x0 = Math.max(0, c.x + dx0);
              const x1 = Math.min(w - 1, c.x + dx1);
              const y0 = Math.max(0, c.y + dy0);
              const y1 = Math.min(h - 1, c.y + dy1);
              let sr = 0;
              let sg = 0;
              let sb = 0;
              let n = 0;
              for (let y = y0; y <= y1; y++) {
                for (let x = x0; x <= x1; x++) {
                  const idx = (y * w + x) * 4;
                  sr += px[idx];
                  sg += px[idx + 1];
                  sb += px[idx + 2];
                  n++;
                }
              }
              const r = sr / n;
              const g = sg / n;
              const b = sb / n;
              return { r, g, b, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b, count: n };
            };

            const iod = Math.max(12, Math.abs(pL.x - pR.x));
            const measureEye = (c: { x: number; y: number }, side: "R" | "L") => {
              const uDx = Math.round(0.25 * iod);
              const uDy0 = Math.round(0.18 * iod);
              const uDy1 = Math.round(0.40 * iod);
              const cDy0 = Math.round(0.45 * iod);
              const cDy1 = Math.round(0.72 * iod);
              const cDx0 = side === "R" ? -Math.round(0.45 * iod) : -Math.round(0.10 * iod);
              const cDx1 = side === "R" ? Math.round(0.10 * iod) : Math.round(0.45 * iod);
              const under = meanBox(c, -uDx, uDx, uDy0, uDy1);
              const cheek = meanBox(c, cDx0, cDx1, cDy0, cDy1);
              return { under, cheek, ratio: under.lum / Math.max(cheek.lum, 1e-6) };
            };

            out[pname] = { eyeR: measureEye(pR, "R"), eyeL: measureEye(pL, "L") };
          }

          return { out, pngs };
          /* eslint-enable @typescript-eslint/no-explicit-any */
        }, { w: W, h: H, poses, laughW: laughMorphs, wantPngs: Boolean(saveStillsDir) });

        if (saveStillsDir) {
          for (const [pose, dataUrl] of Object.entries(raw.pngs)) {
            const b64 = (dataUrl as string).replace(/^data:image\/png;base64,/, "");
            fs.writeFileSync(path.join(saveStillsDir, `${tier}_${pose}.png`), Buffer.from(b64, "base64"));
          }
        }

        const finishBox = (m: { r: number; g: number; b: number; lum: number; count: number }): BoxStats => ({
          ...m,
          ...srgbToLab(m.r, m.g, m.b),
        });
        for (const pose of poses) {
          const p = raw.out[pose];
          tierRes[pose] = {
            eyeR: { under: finishBox(p.eyeR.under), cheek: finishBox(p.eyeR.cheek), ratio: p.eyeR.ratio },
            eyeL: { under: finishBox(p.eyeL.under), cheek: finishBox(p.eyeL.cheek), ratio: p.eyeL.ratio },
          };
        }
      } finally {
        await ctx.close();
      }
      result[tier] = tierRes;
    }
    return result;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("B1924 (3) + B1935 (5): Sal under-eye colour (<= 6 CIELAB) and eye/cheek ratio (0.85..1.25) at 26.3 deg, dart=0", () => {
  it("rest under-eye box matches film within 6 CIELAB, and eye/cheek ratio stands in [0.85, 1.25] at rest, blink_half, and laugh_peak on both tiers", async () => {
    const override = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const saveDir = process.env.SAL_SAVE_STILLS_DIR || undefined;
    const poses: PoseName[] = ["rest", "blink_half", "laugh_peak"];
    const res = await measurePresetPoses("hand.before-draw", poses, override, saveDir);

    const fmt = (c: BoxStats) => `RGB(${c.r.toFixed(1)},${c.g.toFixed(1)},${c.b.toFixed(1)}) Lab(${c.L.toFixed(1)},${c.a.toFixed(1)},${c.bLab.toFixed(1)})`;

    const dR = deltaE76(res.rough.rest.eyeR.under, res.film.rest.eyeR.under);
    const dL = deltaE76(res.rough.rest.eyeL.under, res.film.rest.eyeL.under);
    console.log(`MEASURED B1924 (3) eyeR (viewer-left) : rough ${fmt(res.rough.rest.eyeR.under)} | film ${fmt(res.film.rest.eyeR.under)} | dE76=${dR.toFixed(2)}`);
    console.log(`MEASURED B1924 (3) eyeL (viewer-right): rough ${fmt(res.rough.rest.eyeL.under)} | film ${fmt(res.film.rest.eyeL.under)} | dE76=${dL.toFixed(2)}`);

    for (const pose of poses) {
      const rR = res.rough[pose].eyeR.ratio;
      const rL = res.rough[pose].eyeL.ratio;
      const fR = res.film[pose].eyeR.ratio;
      const fL = res.film[pose].eyeL.ratio;
      console.log(
        `MEASURED B1935 (5) ${pose.padEnd(10)}: rough eyeR/cheek=${rR.toFixed(3)} eyeL/cheek=${rL.toFixed(3)} | film eyeR/cheek=${fR.toFixed(3)} eyeL/cheek=${fL.toFixed(3)}`,
      );
    }

    expect(dR, `B1924 (3) eyeR dE76=${dR.toFixed(2)} > 6.0`).toBeLessThanOrEqual(6.0);
    expect(dL, `B1924 (3) eyeL dE76=${dL.toFixed(2)} > 6.0`).toBeLessThanOrEqual(6.0);

    for (const tier of ["rough", "film"] as const) {
      for (const pose of poses) {
        for (const side of ["eyeR", "eyeL"] as const) {
          const r = res[tier][pose][side].ratio;
          expect(r, `B1935 (5) ${tier} ${pose} ${side} eye/cheek=${r.toFixed(3)} < 0.85`).toBeGreaterThanOrEqual(0.85);
          expect(r, `B1935 (5) ${tier} ${pose} ${side} eye/cheek=${r.toFixed(3)} > 1.25`).toBeLessThanOrEqual(1.25);
        }
      }
    }
  }, 180_000);

  it("look-at-cards (review.hand) eye/cheek ratio stands in [0.85, 1.25] on both tiers", async () => {
    const override = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const saveDir = process.env.SAL_SAVE_STILLS_DIR || undefined;
    const res = await measurePresetPoses("review.hand", ["cards"], override, saveDir);

    const rR = res.rough.cards.eyeR.ratio;
    const rL = res.rough.cards.eyeL.ratio;
    const fR = res.film.cards.eyeR.ratio;
    const fL = res.film.cards.eyeL.ratio;
    console.log(
      `MEASURED B1935 (5) ${"cards".padEnd(10)}: rough eyeR/cheek=${rR.toFixed(3)} eyeL/cheek=${rL.toFixed(3)} | film eyeR/cheek=${fR.toFixed(3)} eyeL/cheek=${fL.toFixed(3)}`,
    );

    for (const tier of ["rough", "film"] as const) {
      for (const side of ["eyeR", "eyeL"] as const) {
        const r = res[tier].cards[side].ratio;
        expect(r, `B1935 (5) ${tier} cards ${side} eye/cheek=${r.toFixed(3)} < 0.85`).toBeGreaterThanOrEqual(0.85);
        expect(r, `B1935 (5) ${tier} cards ${side} eye/cheek=${r.toFixed(3)} > 1.25`).toBeLessThanOrEqual(1.25);
      }
    }
  }, 180_000);
});
