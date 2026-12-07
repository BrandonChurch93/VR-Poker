// B2123 (2): Sal whole blink (eyeBlinkLeft=1.0, eyeBlinkRight=1.0) eyeball occlusion check.
// Bar: 0 px of the eyeball showing at weight 1.0, both eyes (eyeR, eyeL), both tiers (rough, film),
// at 26.3 degrees (3x close) and from the seat (70 degrees), with dart=0.
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "rough" | "film";
type ViewTag = "fov26" | "fov70";

interface EyeBallRead {
  ballPx: number;
  whitePx: number;
}

interface TierViewRead {
  tier: TierName;
  view: ViewTag;
  fov: number;
  eyeR: EyeBallRead;
  eyeL: EyeBallRead;
}

async function measureWholeBlinkBall(): Promise<TierViewRead[]> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid, "SIGTERM");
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
    const H = 480;
    const results: TierViewRead[] = [];

    for (const tier of ["rough", "film"] as const) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.route(
          "**/src/world/lights.ts*",
          async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
            const resp = await route.fetch();
            const body = (await resp.text()).replaceAll(
              "while (rootObj.parent) rootObj = rootObj.parent;",
              "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
            );
            return route.fulfill({ response: resp, body });
          },
        );

        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`, {
          waitUntil: "domcontentloaded",
          timeout: 120_000,
        });
        await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
          timeout: 120_000,
        });
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(
          ([w, h]: [number, number]) => {
            const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (s: string, t: number) => void } }).vrPoker;
            v.setFormat(64, 64);
            v.still("room.v1", 0);
            v.setFormat(w, h);
          },
          [W, H] as [number, number],
        );

        const tierReads: TierViewRead[] = await page.evaluate(
          ({ tierName, w, h }: { tierName: TierName; w: number; h: number }) => {
            const T = (window as unknown as { __THREE_REF: typeof import("three") }).__THREE_REF;
            const root = (window as unknown as { __WORLD_ROOT: import("three").Object3D }).__WORLD_ROOT;
            const v = (window as unknown as {
              vrPoker: { setCamera: (p: number[], a: number[], f: number) => void; still: (s: string, t: number) => void };
            }).vrPoker;

            const mount = root.getObjectByName("sal_head_mount");
            if (!mount) throw new Error("sal_head_mount not found");
            const ballL = mount.getObjectByName("eyeball_L");
            const ballR = mount.getObjectByName("eyeball_R");
            if (!ballL || !ballR) throw new Error("eyeballs not found");

            let headMesh: import("three").Mesh | null = null;
            mount.traverse((o) => {
              const m = o as import("three").Mesh;
              if (m.isMesh && m.visible && m.morphTargetDictionary?.eyeBlinkLeft !== undefined) headMesh = m;
            });
            if (!headMesh) throw new Error("head mesh not found");
            const hm = headMesh as import("three").Mesh;
            const dict = hm.morphTargetDictionary!;
            const arr = new Array(hm.morphTargetInfluences!.length).fill(0);
            arr[dict.eyeBlinkLeft] = 1.0;
            arr[dict.eyeBlinkRight] = 1.0;
            hm.morphTargetInfluences = new Proxy(arr, { set: () => true });
            root.updateMatrixWorld(true);

            const pL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
            const pR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
            const mid = pL.clone().add(pR).multiplyScalar(0.5);
            const place = [0, 1.25, 0.898];

            const readCanvas = () => {
              const gl = document.querySelector("canvas")!;
              const c = document.createElement("canvas");
              c.width = gl.width;
              c.height = gl.height;
              const g = c.getContext("2d")!;
              g.drawImage(gl, 0, 0);
              return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height };
            };

            const out: TierViewRead[] = [];
            for (const [view, fov] of [
              ["fov26", 26.3],
              ["fov70", 70],
            ] as const) {
              v.setCamera(place, [mid.x, mid.y - 0.01, mid.z], fov);
              ballL.visible = true;
              ballR.visible = true;
              v.still("room.v1", 0);
              const wb = readCanvas();
              ballL.visible = false;
              ballR.visible = false;
              v.still("room.v1", 0);
              const nb = readCanvas();
              ballL.visible = true;
              ballR.visible = true;

              const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
              cam.position.set(place[0], place[1], place[2]);
              cam.lookAt(mid.x, mid.y - 0.01, mid.z);
              cam.updateMatrixWorld(true);
              cam.updateProjectionMatrix();
              const proj = (pt: import("three").Vector3) => {
                const p = pt.clone().project(cam);
                return { x: (p.x * 0.5 + 0.5) * wb.pw, y: (-p.y * 0.5 + 0.5) * wb.ph };
              };
              const prR = proj(pR);
              const prL = proj(pL);
              const iod = Math.hypot(prL.x - prR.x, prL.y - prR.y);
              const rx = Math.max(8, Math.round(iod * 0.34));
              const ry = Math.max(8, Math.round(iod * 0.34));

              const countBox = (pr: { x: number; y: number }): EyeBallRead => {
                let ballPx = 0;
                let whitePx = 0;
                for (let x = Math.max(0, Math.round(pr.x - rx)); x <= Math.min(wb.pw - 1, Math.round(pr.x + rx)); x++) {
                  for (let y = Math.max(0, Math.round(pr.y - ry)); y <= Math.min(wb.ph - 1, Math.round(pr.y + ry)); y++) {
                    const i = (y * wb.pw + x) * 4;
                    const d = Math.abs(wb.data[i] - nb.data[i]) + Math.abs(wb.data[i + 1] - nb.data[i + 1]) + Math.abs(wb.data[i + 2] - nb.data[i + 2]);
                    if (d > 12) {
                      ballPx++;
                      if (wb.data[i] > 140 && wb.data[i + 1] > 100) whitePx++;
                    }
                  }
                }
                return { ballPx, whitePx };
              };

              out.push({ tier: tierName, view, fov, eyeR: countBox(prR), eyeL: countBox(prL) });
            }
            return out;
          },
          { tierName: tier, w: W, h: H },
        );

        results.push(...tierReads);
      } finally {
        await ctx.close();
      }
    }
    return results;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("scene.sal.whole-blink (B2123 (2))", () => {
  it(
    "shows 0 px of eyeball at weight 1.0, both eyes, both tiers, at 26.3 deg and from the seat (70 deg)",
    async () => {
      const reads = await measureWholeBlinkBall();
      for (const r of reads) {
        console.log(
          `[whole-blink] ${r.tier} ${r.view} (${r.fov}deg): eyeR ballPx=${r.eyeR.ballPx} (white=${r.eyeR.whitePx}) | eyeL ballPx=${r.eyeL.ballPx} (white=${r.eyeL.whitePx})`,
        );
      }
      for (const r of reads) {
        expect(r.eyeR.ballPx, `${r.tier} ${r.view} eyeR ballPx`).toBe(0);
        expect(r.eyeL.ballPx, `${r.tier} ${r.view} eyeL ballPx`).toBe(0);
      }
    },
    240_000,
  );
});
