/**
 * B2123 (3) — Sal rough closed-lid colour bar.
 *
 * At whole blink (eyeBlinkLeft=1.0, eyeBlinkRight=1.0, dart=0), both eyes,
 * at 26.3 deg (3x) and from the seat (70 deg, 1x), rough's closed-lid mean
 * RGB must be within 12 of film's in each channel (R, G, B).
 */
import { describe, it, expect } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import net from "node:net";
import { chromium } from "playwright";

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const addr = s.address();
      if (addr && typeof addr === "object") {
        const p = addr.port;
        s.close(() => resolve(p));
      } else {
        s.close(() => reject(new Error("no port")));
      }
    });
    s.on("error", reject);
  });
}

type TierName = "rough" | "film";
type LidMean = { r: number; g: number; b: number; n: number };
type ViewRead = {
  tier: TierName;
  view: "fov26" | "fov70";
  fov: number;
  eyeR: LidMean;
  eyeL: LidMean;
};

const MAX_CHANNEL_DIFF = 12;

describe("scene.sal.closed-lid-colour (B2123 (3))", () => {
  it(
    "holds rough closed-lid mean RGB within 12 of film in each channel, both eyes, at 26.3 deg and 70 deg",
    async () => {
      const port = await freePort();
      const vite: ChildProcess = spawn(
        "npx",
        ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
        { stdio: ["ignore", "pipe", "pipe"] },
      );

      const browser = await chromium.launch({
        headless: true,
        args: [
          "--use-gl=angle",
          "--use-angle=swiftshader",
          "--enable-unsafe-swiftshader",
          "--ignore-gpu-blocklist",
        ],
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
        const byTier: Record<TierName, Record<"fov26" | "fov70", ViewRead>> = {
          rough: {} as Record<"fov26" | "fov70", ViewRead>,
          film: {} as Record<"fov26" | "fov70", ViewRead>,
        };

        for (const tier of ["rough", "film"] as const) {
          const ctx = await browser.newContext({ viewport: { width: W, height: H } });
          const page = await ctx.newPage();
          try {
            await page.route("**/src/world/lights.ts*", async (route) => {
              const resp = await route.fetch();
              const body = (await resp.text()).replaceAll(
                "while (rootObj.parent) rootObj = rootObj.parent;",
                "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
              );
              return route.fulfill({ response: resp, body });
            });

            await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`, {
              waitUntil: "domcontentloaded",
              timeout: 120_000,
            });
            await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), undefined, {
              timeout: 120_000,
            });
            await page.evaluate(() => (window as any).vrPoker.ready);
            await page.evaluate(
              ([w, h]: [number, number]) => {
                const v = (window as any).vrPoker;
                v.setFormat(64, 64);
                v.still("room.v1", 0);
                v.setFormat(w, h);
              },
              [W, H] as [number, number],
            );

            const tierReads: ViewRead[] = await page.evaluate(
              ({ tierName, w, h }: { tierName: TierName; w: number; h: number }) => {
                const T = (window as any).__THREE_REF;
                const root = (window as any).__WORLD_ROOT;
                const v = (window as any).vrPoker;

                const mount = root.getObjectByName("sal_head_mount");
                if (!mount) throw new Error("sal_head_mount not found");
                const ballL = mount.getObjectByName("eyeball_L");
                const ballR = mount.getObjectByName("eyeball_R");
                if (!ballL || !ballR) throw new Error("eyeballs not found");

                let headMesh: any = null;
                mount.traverse((o: any) => {
                  if (o.isMesh && o.visible && o.morphTargetDictionary?.eyeBlinkLeft !== undefined) headMesh = o;
                });
                if (!headMesh) throw new Error("head mesh not found");

                const iL = headMesh.morphTargetDictionary.eyeBlinkLeft;
                const iR = headMesh.morphTargetDictionary.eyeBlinkRight;
                headMesh.morphTargetInfluences[iL] = 1.0;
                headMesh.morphTargetInfluences[iR] = 1.0;

                root.updateMatrixWorld(true);
                const pL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
                const pR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
                const mid = pL.clone().add(pR).multiplyScalar(0.5);
                const place: [number, number, number] = [mid.x, mid.y - 0.01, mid.z + 0.55];

                const readCanvas = () => {
                  const gl = document.querySelector("canvas")!;
                  const c = document.createElement("canvas");
                  c.width = gl.width;
                  c.height = gl.height;
                  const g = c.getContext("2d")!;
                  g.drawImage(gl, 0, 0);
                  return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height };
                };

                const out: ViewRead[] = [];
                for (const [view, fov] of [
                  ["fov26", 26.3],
                  ["fov70", 70],
                ] as const) {
                  v.setCamera(place, [mid.x, mid.y - 0.01, mid.z], fov);
                  v.still("room.v1", 0);
                  const img = readCanvas();

                  const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
                  cam.position.set(place[0], place[1], place[2]);
                  cam.lookAt(mid.x, mid.y - 0.01, mid.z);
                  cam.updateMatrixWorld(true);
                  cam.updateProjectionMatrix();
                  const proj = (pt: any) => {
                    const p = pt.clone().project(cam);
                    return { x: (p.x * 0.5 + 0.5) * img.pw, y: (-p.y * 0.5 + 0.5) * img.ph };
                  };
                  const prR = proj(pR);
                  const prL = proj(pL);
                  const iod = Math.hypot(prL.x - prR.x, prL.y - prR.y);
                  const rx = Math.max(3, Math.round(iod * 0.16));
                  const ryTop = Math.max(1, Math.round(iod * 0.08));
                  const ryBot = Math.max(2, Math.round(iod * 0.13));

                  const sampleLid = (pr: { x: number; y: number }): LidMean => {
                    let sr = 0;
                    let sg = 0;
                    let sb = 0;
                    let n = 0;
                    for (let y = Math.round(pr.y - ryTop); y <= Math.round(pr.y + ryBot); y++) {
                      if (y < 0 || y >= img.ph) continue;
                      for (let x = Math.round(pr.x - rx); x <= Math.round(pr.x + rx); x++) {
                        if (x < 0 || x >= img.pw) continue;
                        const idx = (y * img.pw + x) * 4;
                        sr += img.data[idx];
                        sg += img.data[idx + 1];
                        sb += img.data[idx + 2];
                        n++;
                      }
                    }
                    return {
                      r: Number((sr / n).toFixed(1)),
                      g: Number((sg / n).toFixed(1)),
                      b: Number((sb / n).toFixed(1)),
                      n,
                    };
                  };

                  out.push({
                    tier: tierName,
                    view,
                    fov,
                    eyeR: sampleLid(prR),
                    eyeL: sampleLid(prL),
                  });
                }
                return out;
              },
              { tierName: tier, w: W, h: H },
            );

            for (const r of tierReads) {
              byTier[tier][r.view] = r;
            }
          } finally {
            await ctx.close();
          }
        }

        const diffs: Array<{ view: "fov26" | "fov70"; dR: number[]; dL: number[] }> = [];
        for (const view of ["fov26", "fov70"] as const) {
          const ro = byTier.rough[view];
          const fi = byTier.film[view];
          const dR = [
            Math.abs(ro.eyeR.r - fi.eyeR.r),
            Math.abs(ro.eyeR.g - fi.eyeR.g),
            Math.abs(ro.eyeR.b - fi.eyeR.b),
          ];
          const dL = [
            Math.abs(ro.eyeL.r - fi.eyeL.r),
            Math.abs(ro.eyeL.g - fi.eyeL.g),
            Math.abs(ro.eyeL.b - fi.eyeL.b),
          ];
          diffs.push({ view, dR, dL });
          console.log(
            `[closed-lid-colour] ${view} (${ro.fov}deg): ` +
              `eyeR rough=[${ro.eyeR.r},${ro.eyeR.g},${ro.eyeR.b}] film=[${fi.eyeR.r},${fi.eyeR.g},${fi.eyeR.b}] diff=[${dR.map((x) => x.toFixed(1)).join(",")}] | ` +
              `eyeL rough=[${ro.eyeL.r},${ro.eyeL.g},${ro.eyeL.b}] film=[${fi.eyeL.r},${fi.eyeL.g},${fi.eyeL.b}] diff=[${dL.map((x) => x.toFixed(1)).join(",")}]`,
          );
        }
        for (const { view, dR, dL } of diffs) {
          for (const [ch, idx] of [
            ["R", 0],
            ["G", 1],
            ["B", 2],
          ] as const) {
            expect(dR[idx], `${view} eyeR ${ch} diff`).toBeLessThanOrEqual(MAX_CHANNEL_DIFF);
            expect(dL[idx], `${view} eyeL ${ch} diff`).toBeLessThanOrEqual(MAX_CHANNEL_DIFF);
          }
        }
      } finally {
        await browser.close();
        vite.kill("SIGTERM");
      }
    },
    240_000,
  );
});
