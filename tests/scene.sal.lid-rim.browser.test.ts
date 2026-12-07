// B1867 (4): Sal lower-lid rim brightness from the seat at rest, look at his cards, and blink's half.
// On rough, the lower lid's rim lightest px must be no more than 15 luminance levels above film
// at the same pose, each eye named (eyeR = Sal's right / viewer-left, eyeL = Sal's left / viewer-right).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type PoseName = "rest" | "cards" | "blink_half";
type TierName = "rough" | "film";

interface EyeRimRead {
  maxLum: number;
  atX: number;
  atY: number;
  cx: number;
  cy: number;
}

interface PoseTierRead {
  pose: PoseName;
  tier: TierName;
  eyeR: EyeRimRead; // Sal's right eye (viewer-left)
  eyeL: EyeRimRead; // Sal's left eye (viewer-right)
}

async function measureAllPoses(): Promise<PoseTierRead[]> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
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

    const W = 360;
    const H = 202;
    const results: PoseTierRead[] = [];

    const captureGroup = async (preset: string, poses: PoseName[], tier: TierName) => {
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

        await page.goto(
          `http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=${preset}&dart=0`,
          { waitUntil: "domcontentloaded", timeout: 120_000 },
        );
        await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), { timeout: 120_000 });
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(([w, h]: [number, number]) => (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void } }).vrPoker.setFormat(w, h), [W, H]);

        if (preset === "review.hand") {
          await page.evaluate(() => {
            const v = (window as unknown as { vrPoker: { still: (a: string, b: number) => void; state?: () => { tick: number }; step?: (n: number) => void } }).vrPoker;
            const t0 = v.state ? v.state().tick : 8161;
            const steps = Math.max(0, 9920 - t0);
            if (steps > 0 && v.step) v.step(steps);
          });
        }
        // One initial render so Sal's pose and __WORLD_ROOT are populated at small format
        await page.evaluate(([w, h]: [number, number]) => {
          const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);
        }, [W, H]);

        for (const pose of poses) {
          const cap = await page.evaluate(
            ({ poseName, w, h }: { poseName: PoseName; w: number; h: number }): { eyeR: EyeRimRead; eyeL: EyeRimRead } => {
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

              const meshes: any[] = [];
              mount.traverse((o: any) => {
                if (o.isMesh && o.visible && o.morphTargetDictionary) meshes.push(o);
              });

              const saved: Array<{ m: any; raw: number[] }> = [];
              if (poseName === "rest" || poseName === "blink_half") {
                for (const m of meshes) {
                  const raw = Array.from(m.morphTargetInfluences as number[]);
                  saved.push({ m, raw });
                  const arr = new Array(raw.length).fill(0);
                  if (poseName === "blink_half") {
                    const d = m.morphTargetDictionary;
                    if (d.eyeBlinkLeft !== undefined) arr[d.eyeBlinkLeft] = 0.5;
                    if (d.eyeBlinkRight !== undefined) arr[d.eyeBlinkRight] = 0.5;
                  }
                  m.morphTargetInfluences = new Proxy(arr, { set: () => true });
                }
              }

              // B1821 (2): 6x from the seat = 13.3 deg upright
              v.setCamera(place, aim, 13.3);
              v.still("room.v1", 0);

              const glCanvas = document.querySelector("canvas") as HTMLCanvasElement;
              const c2 = document.createElement("canvas");
              c2.width = glCanvas.width;
              c2.height = glCanvas.height;
              const g2 = c2.getContext("2d")!;
              g2.drawImage(glCanvas, 0, 0);
              const imgData = g2.getImageData(0, 0, c2.width, c2.height);
              const px = imgData.data;
              const pw = c2.width;
              const ph = c2.height;

              const cam = new T.PerspectiveCamera(13.3, w / h, 0.05, 50);
              cam.position.set(place[0], place[1], place[2]);
              cam.lookAt(aim[0], aim[1], aim[2]);
              cam.updateMatrixWorld(true);
              cam.updateProjectionMatrix();
              const proj = (pt: any) => {
                const p = pt.clone().project(cam);
                return { x: (p.x * 0.5 + 0.5) * pw, y: (-p.y * 0.5 + 0.5) * ph };
              };
              const pR = proj(posR);
              const pL = proj(posL);
              const iodPx = Math.hypot(pL.x - pR.x, pL.y - pR.y);
              const halfW = iodPx * 0.24;
              const yOffMin = iodPx * 0.12;
              const yOffMax = iodPx * 0.28;

              const readRim = (cx: number, cy: number): EyeRimRead => {
                const x0 = Math.max(0, Math.round(cx - halfW));
                const x1 = Math.min(pw - 1, Math.round(cx + halfW));
                const y0 = Math.max(0, Math.round(cy + yOffMin));
                const y1 = Math.min(ph - 1, Math.round(cy + yOffMax));
                let maxLum = -1;
                let atX = x0;
                let atY = y0;
                for (let y = y0; y <= y1; y++) {
                  for (let x = x0; x <= x1; x++) {
                    const idx = (y * pw + x) * 4;
                    const lum = 0.2126 * px[idx]! + 0.7152 * px[idx + 1]! + 0.0722 * px[idx + 2]!;
                    if (lum > maxLum) {
                      maxLum = lum;
                      atX = x;
                      atY = y;
                    }
                  }
                }
                return { maxLum, atX, atY, cx: Math.round(cx), cy: Math.round(cy) };
              };

              const eyeR = readRim(pR.x, pR.y);
              const eyeL = readRim(pL.x, pL.y);

              for (const s of saved) {
                s.m.morphTargetInfluences = s.raw;
              }
              /* eslint-enable @typescript-eslint/no-explicit-any */

              return { eyeR, eyeL };
            },
            { poseName: pose, w: W, h: H },
          );

          results.push({ pose, tier, eyeR: cap.eyeR, eyeL: cap.eyeL });
        }
      } finally {
        await ctx.close();
      }
    };

    for (const tier of ["rough", "film"] as TierName[]) {
      await captureGroup("hand.before-draw", ["rest", "blink_half"], tier);
      await captureGroup("review.hand", ["cards"], tier);
    }
    return results;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("B1867 (4): Sal lower-lid rim lightest px on rough <= film + 15 from the seat (13.3 deg)", () => {
  it(
    "at rest, look at his cards, and blink half, rough lower-lid rim lightest px is at most 15 levels above film on both eyes",
    async () => {
      const reads = await measureAllPoses();
      const byKey = new Map<string, PoseTierRead>();
      for (const r of reads) byKey.set(`${r.pose}:${r.tier}`, r);

      const failures: string[] = [];
      for (const pose of ["rest", "cards", "blink_half"] as PoseName[]) {
        const rough = byKey.get(`${pose}:rough`)!;
        const film = byKey.get(`${pose}:film`)!;
        const diffR = rough.eyeR.maxLum - film.eyeR.maxLum;
        const diffL = rough.eyeL.maxLum - film.eyeL.maxLum;
        console.log(
          `MEASURED B1867 (4) ${pose}: ` +
            `eyeR(vL) rough=${rough.eyeR.maxLum.toFixed(1)} vs film=${film.eyeR.maxLum.toFixed(1)} (diff=${diffR >= 0 ? "+" : ""}${diffR.toFixed(1)}), ` +
            `eyeL(vR) rough=${rough.eyeL.maxLum.toFixed(1)} vs film=${film.eyeL.maxLum.toFixed(1)} (diff=${diffL >= 0 ? "+" : ""}${diffL.toFixed(1)})`,
        );
        if (diffR > 15) {
          failures.push(`${pose} eyeR(vL): rough ${rough.eyeR.maxLum.toFixed(1)} > film ${film.eyeR.maxLum.toFixed(1)} + 15 (diff +${diffR.toFixed(1)})`);
        }
        if (diffL > 15) {
          failures.push(`${pose} eyeL(vR): rough ${rough.eyeL.maxLum.toFixed(1)} > film ${film.eyeL.maxLum.toFixed(1)} + 15 (diff +${diffL.toFixed(1)})`);
        }
        // B2069 (2): bind blink_half on the low side too (film reading +/- 15, same give as rest).
        if (pose === "blink_half") {
          if (diffR < -15) {
            failures.push(`${pose} eyeR(vL): rough ${rough.eyeR.maxLum.toFixed(1)} < film ${film.eyeR.maxLum.toFixed(1)} - 15 (diff ${diffR.toFixed(1)})`);
          }
          if (diffL < -15) {
            failures.push(`${pose} eyeL(vR): rough ${rough.eyeL.maxLum.toFixed(1)} < film ${film.eyeL.maxLum.toFixed(1)} - 15 (diff ${diffL.toFixed(1)})`);
          }
        }
      }
      expect(failures).toEqual([]);
    },
    300_000,
  );
});
