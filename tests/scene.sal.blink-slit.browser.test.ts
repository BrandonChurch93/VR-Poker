// B2242 (5) / B3078 (1): Sal blink slit opening height & black bar check from s9's camera (480x480, fov=26.3 deg, dart=0).
// Each eye (R = pic-left, L = pic-right), each tier (film, rough), at w=0.50, 0.75, 1.00.
// Bar: eyeball-mask opening height and count <= b2e0d531e (the pair s9 was cut against), and no black bar > 2 px on the lit frame.
// Old lit-rule (lum < 55 || (r - b < 45 && lum > 110)) is retained as a read with no bar; it missed sclera lit between lum 55 and 110.
//
// Old lit-rule baseline measured on b2e0d531e (for reference, no bar):
//   film:  0.50 R(h=1, n=6)  L(h=0, n=0) | 0.75 R(h=0, n=0)  L(h=0, n=0) | 1.00 R(h=0, n=0) L(h=0, n=0)
//   rough: 0.50 R(h=2, n=25) L(h=2, n=7) | 0.75 R(h=2, n=10) L(h=1, n=1) | 1.00 R(h=2, n=6) L(h=0, n=0)
//
// Eyeball-mask baseline measured on b2e0d531e (eyeball_L/R = 0x00ff00, head/lids = 0x000000, g >= 96 && r < 64 && b < 64):
//   film:  0.50 R(h=2, n=11) L(h=2, n=11) | 0.75 R(h=0, n=0) L(h=0, n=0) | 1.00 R(h=0, n=0) L(h=0, n=0)
//   rough: 0.50 R(h=2, n=25) L(h=2, n=7)  | 0.75 R(h=0, n=0) L(h=1, n=2) | 1.00 R(h=0, n=0) L(h=0, n=0)
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "film" | "rough";
type EyeName = "R" | "L";

interface SlitMetrics {
  hOpen: number;
  nOpen: number;
  hLitOpen: number;
  nLitOpen: number;
  hDark30: number;
  wDark30: number;
}

interface SlitRow {
  tier: TierName;
  w: number;
  R: SlitMetrics;
  L: SlitMetrics;
}

// Eyeball-mask baseline measured on b2e0d531e (the pair sheet s9 was cut against), same camera & boxes.
const BASELINE: Record<TierName, Record<string, Record<EyeName, { hOpen: number; nOpen: number }>>> = {
  film: {
    "0.50": { R: { hOpen: 2, nOpen: 11 }, L: { hOpen: 2, nOpen: 11 } },
    "0.75": { R: { hOpen: 0, nOpen: 0 }, L: { hOpen: 0, nOpen: 0 } },
    "1.00": { R: { hOpen: 0, nOpen: 0 }, L: { hOpen: 0, nOpen: 0 } },
  },
  rough: {
    "0.50": { R: { hOpen: 2, nOpen: 25 }, L: { hOpen: 2, nOpen: 7 } },
    "0.75": { R: { hOpen: 0, nOpen: 0 }, L: { hOpen: 1, nOpen: 2 } },
    "1.00": { R: { hOpen: 0, nOpen: 0 }, L: { hOpen: 0, nOpen: 0 } },
  },
};

async function measureSlits(): Promise<SlitRow[]> {
  const port = 4520 + Math.floor(Math.random() * 400);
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

  const rows: SlitRow[] = [];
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

        const cam = await page.evaluate(() => {
          const T = (window as any).__THREE_REF;
          const root = (window as any).__WORLD_ROOT;
          const mount = root.getObjectByName("sal_head_mount");
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          root.updateMatrixWorld(true);
          const pL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
          const pR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
          const mid = pL.clone().add(pR).multiplyScalar(0.5);
          return {
            place: [0, 1.25, 0.898],
            look: [mid.x, mid.y - 0.01, mid.z],
          };
        });

        for (const bw of [0.5, 0.75, 1.0]) {
          const res = await page.evaluate(
            ({ place, look, bw }: { place: number[]; look: number[]; bw: number }) => {
              const T = (window as any).__THREE_REF;
              const root = (window as any).__WORLD_ROOT;
              const mount = root.getObjectByName("sal_head_mount");
              mount.traverse((o: any) => {
                if (o.isMesh && o.visible && o.morphTargetDictionary?.eyeBlinkLeft !== undefined) {
                  const arr = new Array(o.morphTargetInfluences.length).fill(0);
                  arr[o.morphTargetDictionary.eyeBlinkLeft] = bw;
                  arr[o.morphTargetDictionary.eyeBlinkRight] = bw;
                  o.morphTargetInfluences = new Proxy(arr, { set: () => true });
                }
              });
              root.updateMatrixWorld(true);
              (window as any).vrPoker.setCamera(place, look, 26.3);
              (window as any).vrPoker.still("room.v1", 0);

              const gl = document.querySelector("canvas") as HTMLCanvasElement;
              const grab = () => {
                const tmp = document.createElement("canvas");
                tmp.width = gl.width;
                tmp.height = gl.height;
                const c2 = tmp.getContext("2d")!;
                c2.drawImage(gl, 0, 0);
                return c2.getImageData(0, 0, gl.width, gl.height).data;
              };
              const litData = grab();

              // Flat-colour lid-vs-eyeball mask pass (independent of light & sclera colour).
              // Hide unrelated scene objects during the mask pass so SwiftShader only rasterizes Sal's head + eyeballs.
              const keepAncestors = new Set<any>();
              for (let p = mount; p; p = p.parent) keepAncestors.add(p);
              const hidden: Array<[any, boolean]> = [];
              const hideOthers = (obj: any) => {
                if (obj === mount) return;
                if (!keepAncestors.has(obj)) {
                  if (obj.visible) {
                    hidden.push([obj, true]);
                    obj.visible = false;
                  }
                  return;
                }
                for (const c of obj.children ?? []) hideOthers(c);
              };
              hideOthers(root);
              const saved: Array<[any, any]> = [];
              const eyeMat = new T.MeshBasicMaterial({ color: 0x00ff00, toneMapped: false });
              const lidMat = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
              const isEyeObj = (obj: any) => {
                let p = obj;
                while (p) {
                  if (p.name === "eyeball_L" || p.name === "eyeball_R") return true;
                  p = p.parent;
                }
                return false;
              };
              mount.traverse((o: any) => {
                if (o.isMesh) {
                  saved.push([o, o.material]);
                  o.material = isEyeObj(o) ? eyeMat : lidMat;
                }
              });
              (window as any).vrPoker.still("room.v1", 0);
              const maskData = grab();
              for (const [o, m] of saved) o.material = m;
              for (const [o, v] of hidden) o.visible = v;
              eyeMat.dispose();
              lidMat.dispose();

              const measureBox = (x0: number, x1: number, y0: number, y1: number) => {
                let hOpen = 0;
                let nOpen = 0;
                let hLitOpen = 0;
                let nLitOpen = 0;
                let hDark30 = 0;
                let wDark30 = 0;
                for (let x = x0; x < x1; x++) {
                  let colOpen = 0;
                  let colLitOpen = 0;
                  let colDark30 = 0;
                  for (let y = y0; y < y1; y++) {
                    const idx = (y * gl.width + x) * 4;
                    const r = litData[idx];
                    const g = litData[idx + 1];
                    const b = litData[idx + 2];
                    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                    const isDark55 = lum < 55;
                    const isDark30 = lum < 30;
                    const isSclera = r - b < 45 && lum > 110;
                    if (isDark55 || isSclera) {
                      colLitOpen++;
                      nLitOpen++;
                    }
                    if (isDark30) {
                      colDark30++;
                    }
                    const mr = maskData[idx];
                    const mg = maskData[idx + 1];
                    const mb = maskData[idx + 2];
                    if (mg >= 96 && mr < 64 && mb < 64) {
                      colOpen++;
                      nOpen++;
                    }
                  }
                  if (colOpen > hOpen) hOpen = colOpen;
                  if (colLitOpen > hLitOpen) hLitOpen = colLitOpen;
                  if (colDark30 > hDark30) hDark30 = colDark30;
                  if (colDark30 > 0) wDark30++;
                }
                return { hOpen, nOpen, hLitOpen, nLitOpen, hDark30, wDark30 };
              };

              return {
                R: measureBox(170, 222, 245, 258),
                L: measureBox(258, 310, 245, 258),
              };
            },
            { place: cam.place, look: cam.look, bw },
          );
          rows.push({ tier, w: bw, R: res.R, L: res.L });
        }
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    stopSrv();
  }

  return rows;
}

describe("Sal blink slit opening and black bar (B2242 (5) / B3078 (1))", () => {
  it("keeps eyeball-mask slit opening <= b2e0d531e baseline and no black bar > 2 px on both tiers", async () => {
    const rows = await measureSlits();
    const failures: string[] = [];
    for (const row of rows) {
      const wk = row.w.toFixed(2);
      const base = BASELINE[row.tier][wk];
      console.log(
        `MEASURED B3078(1) blink-slit ${row.tier} w=${wk}: ` +
          `R mask(${row.R.hOpen},${row.R.nOpen}) lit(${row.R.hLitOpen},${row.R.nLitOpen}) d30(${row.R.hDark30},${row.R.wDark30}) | ` +
          `L mask(${row.L.hOpen},${row.L.nOpen}) lit(${row.L.hLitOpen},${row.L.nLitOpen}) d30(${row.L.hDark30},${row.L.wDark30})`,
      );
      for (const eye of ["R", "L"] as EyeName[]) {
        const m = row[eye];
        const b = base[eye];
        const tag = `${row.tier} w=${wk} eye=${eye}`;
        if (m.hOpen > Math.min(2, b.hOpen)) {
          failures.push(`${tag}: hOpen=${m.hOpen}px > bar ${Math.min(2, b.hOpen)}px`);
        }
        if (m.nOpen > b.nOpen) {
          failures.push(`${tag}: nOpen=${m.nOpen}px > baseline ${b.nOpen}px`);
        }
        if (m.hDark30 > 2 || m.wDark30 > 2) {
          failures.push(`${tag}: black bar h=${m.hDark30}px w=${m.wDark30}px > 2px`);
        }
        if (row.w === 1.0 && m.hDark30 > 0) {
          failures.push(`${tag}: full blink black bar h=${m.hDark30}px > 0px`);
        }
      }
    }
    expect(failures, failures.join("\n")).toEqual([]);
  }, 180_000);
});
