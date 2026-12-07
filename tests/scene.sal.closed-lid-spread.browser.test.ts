// B2242 (6): Sal closed-lid mean colour, spread, and L-vs-R symmetry at full blink (w=1.00)
// from s9's camera (480x480, fov=26.3 deg, dart=0).
// Compares rough (lots 7-12) against film (lots 1-6) inside one box per eye:
//   - R (pic-left):  x=[180..214), y=[243..252)
//   - L (pic-right): x=[266..300), y=[243..252)
// Bars:
//   1. Each eye mean RGB of rough within 12 of film per channel.
//   2. Each eye RGB spread (stdNorm) of rough <= 1.25 * film stdNorm (spread of lots 1-6 plus a quarter).
//   3. L-vs-R max channel mean difference of rough <= 1.25 * film L-vs-R max diff.
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "film" | "rough";

interface EyeBoxStats {
  mean: [number, number, number];
  std: [number, number, number];
  stdNorm: number;
}

interface TierLidStats {
  R: EyeBoxStats;
  L: EyeBoxStats;
  lrMaxDiff: number;
}

async function measureClosedLidBoxes(): Promise<Record<TierName, TierLidStats>> {
  const port = 4560 + Math.floor(Math.random() * 400);
  const srv = spawn(
    "npx",
    ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
    { cwd: ROOT, stdio: "ignore", detached: true },
  );
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid, "SIGTERM");
    } catch {
      // ignore
    }
  };

  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/`);
      if (r.ok) break;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  const out = {} as Record<TierName, TierLidStats>;
  const W = 480;
  const H = 480;

  try {
    for (const tier of ["film", "rough"] as TierName[]) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.route("**/src/world/lights.ts*", async (route: any) => {
          const resp = await route.fetch();
          const body = (await resp.text()).replaceAll(
            "while (rootObj.parent) rootObj = rootObj.parent;",
            "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
          );
          return route.fulfill({ response: resp, body });
        });

        await page.goto(
          `http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`,
          { waitUntil: "domcontentloaded", timeout: 120_000 },
        );
        await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), undefined, {
          timeout: 120_000,
        });
        await page.evaluate(() => (window as any).vrPoker.ready);
        await page.evaluate(
          ([w, h]: [number, number]) => {
            (window as any).vrPoker.setFormat(64, 64);
            (window as any).vrPoker.still("room.v1", 0);
            (window as any).vrPoker.setFormat(w, h);
          },
          [W, H],
        );

        const stats = await page.evaluate(() => {
          const T = (window as any).__THREE_REF;
          const root = (window as any).__WORLD_ROOT;
          const mount = root.getObjectByName("sal_head_mount");
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          root.updateMatrixWorld(true);
          const pL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
          const pR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
          const mid = pL.clone().add(pR).multiplyScalar(0.5);

          mount.traverse((o: any) => {
            if (o.isMesh && o.visible && o.morphTargetDictionary?.eyeBlinkLeft !== undefined) {
              const arr = new Array(o.morphTargetInfluences.length).fill(0);
              arr[o.morphTargetDictionary.eyeBlinkLeft] = 1.0;
              arr[o.morphTargetDictionary.eyeBlinkRight] = 1.0;
              o.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          });
          root.updateMatrixWorld(true);
          (window as any).vrPoker.setCamera([0, 1.25, 0.898], [mid.x, mid.y - 0.01, mid.z], 26.3);
          (window as any).vrPoker.still("room.v1", 0);

          const gl = document.querySelector("canvas") as HTMLCanvasElement;
          const tmp = document.createElement("canvas");
          tmp.width = gl.width;
          tmp.height = gl.height;
          const c2 = tmp.getContext("2d")!;
          c2.drawImage(gl, 0, 0);
          const data = c2.getImageData(0, 0, gl.width, gl.height).data;

          const boxStats = (x0: number, x1: number, y0: number, y1: number) => {
            let sr = 0, sg = 0, sb = 0, n = 0;
            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const i = (y * gl.width + x) * 4;
                sr += data[i];
                sg += data[i + 1];
                sb += data[i + 2];
                n++;
              }
            }
            const mr = sr / n, mg = sg / n, mb = sb / n;
            let vr = 0, vg = 0, vb = 0;
            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const i = (y * gl.width + x) * 4;
                vr += (data[i] - mr) ** 2;
                vg += (data[i + 1] - mg) ** 2;
                vb += (data[i + 2] - mb) ** 2;
              }
            }
            const dr = Math.sqrt(vr / n), dg = Math.sqrt(vg / n), db = Math.sqrt(vb / n);
            const stdNorm = Math.sqrt(dr * dr + dg * dg + db * db);
            return {
              mean: [mr, mg, mb] as [number, number, number],
              std: [dr, dg, db] as [number, number, number],
              stdNorm,
            };
          };

          const R = boxStats(180, 214, 243, 252);
          const L = boxStats(266, 300, 243, 252);
          const lrMaxDiff = Math.max(
            Math.abs(R.mean[0] - L.mean[0]),
            Math.abs(R.mean[1] - L.mean[1]),
            Math.abs(R.mean[2] - L.mean[2]),
          );
          return { R, L, lrMaxDiff };
        });

        out[tier] = stats;
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    stopSrv();
  }

  return out;
}

describe("Sal closed-lid colour, spread, and L/R symmetry (B2242 (6))", () => {
  it("keeps rough closed lids within 12 mean RGB of film, spread <= 1.25x film, and L/R match <= 1.25x film", async () => {
    const res = await measureClosedLidBoxes();
    const failures: string[] = [];

    for (const eye of ["R", "L"] as const) {
      const f = res.film[eye];
      const r = res.rough[eye];
      for (let c = 0; c < 3; c++) {
        const diff = Math.abs(r.mean[c] - f.mean[c]);
        if (diff > 12) {
          failures.push(
            `eye=${eye} ch=${c}: rough mean ${r.mean[c].toFixed(1)} vs film ${f.mean[c].toFixed(1)} (|diff|=${diff.toFixed(1)} > 12)`,
          );
        }
      }
      const spreadBar = f.stdNorm * 1.25;
      if (r.stdNorm > spreadBar) {
        failures.push(
          `eye=${eye}: rough stdNorm=${r.stdNorm.toFixed(1)} > 1.25x film (${f.stdNorm.toFixed(1)} -> bar ${spreadBar.toFixed(1)})`,
        );
      }
    }

    const lrBar = Math.max(8, res.film.lrMaxDiff * 1.25);
    if (res.rough.lrMaxDiff > lrBar) {
      failures.push(
        `L-vs-R max mean diff: rough=${res.rough.lrMaxDiff.toFixed(1)} > bar ${lrBar.toFixed(1)} (film=${res.film.lrMaxDiff.toFixed(1)})`,
      );
    }

    expect(failures, failures.join("\n")).toEqual([]);
  }, 180_000);
});
