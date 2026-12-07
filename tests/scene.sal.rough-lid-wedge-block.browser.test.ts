// B2242 (7): Sal rough outer-lid brown wedge (pic-left) and under-brow block (pic-right)
// at full blink (w=1.00) from s9's camera (480x480, fov=26.3 deg, dart=0).
// Both defects were attributed by bench-copy ablation solely to baseColorTexture (sal_mended_albedo_rough).
// Bar: rough mean RGB within Euclidean distance 18 of film in both boxes:
//   - wedge (pic-left outer lid):   x=[175..198), y=[240..252)
//   - block (pic-right under brow): x=[278..304), y=[238..250)
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "film" | "rough";

interface WedgeBlockStats {
  wedge: [number, number, number];
  block: [number, number, number];
}

async function measureWedgeAndBlock(): Promise<Record<TierName, WedgeBlockStats>> {
  const port = 4600 + Math.floor(Math.random() * 350);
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

  const out = {} as Record<TierName, WedgeBlockStats>;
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

        out[tier] = await page.evaluate(() => {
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

          const meanBox = (x0: number, x1: number, y0: number, y1: number): [number, number, number] => {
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
            return [sr / n, sg / n, sb / n];
          };

          return {
            wedge: meanBox(175, 198, 240, 252),
            block: meanBox(278, 304, 238, 250),
          };
        });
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

function rgbDist(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

describe("Sal rough outer-lid brown wedge and under-brow block (B2242 (7))", () => {
  it("keeps rough wedge and under-brow block within 18 RGB of film at full blink", async () => {
    const res = await measureWedgeAndBlock();
    const dWedge = rgbDist(res.rough.wedge, res.film.wedge);
    const dBlock = rgbDist(res.rough.block, res.film.block);
    const failures: string[] = [];
    if (dWedge > 18) {
      failures.push(
        `wedge (picL outer lid): rough=(${res.rough.wedge.map((v) => v.toFixed(1)).join(",")}) vs film=(${res.film.wedge.map((v) => v.toFixed(1)).join(",")}) dist=${dWedge.toFixed(1)} > 18`,
      );
    }
    if (dBlock > 18) {
      failures.push(
        `block (picR under brow): rough=(${res.rough.block.map((v) => v.toFixed(1)).join(",")}) vs film=(${res.film.block.map((v) => v.toFixed(1)).join(",")}) dist=${dBlock.toFixed(1)} > 18`,
      );
    }
    expect(failures, failures.join("\n")).toEqual([]);
  }, 180_000);
});
