// B3391: A hand or sleeve reaching by a man's head is lit as that head is:
// - hand lit/flat Lum ratio within a tenth (+-10%) of Sal's brow lit/flat ratio;
// - no stretch of the reaching sleeve over 2x or under 0.5x of Sal's jacket lit/flat ratio;
// - 0 px moved (0 reach gain) in any still without a reach.
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 960;
const H = 540;
const SEAT_EYE: readonly [number, number, number] = [0, 1.25, 0.898];

describe("B3391: reaching hand & sleeve lit as the man's head (0 px moved without reach)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
    srv = spawn(
      path.join(ROOT, "node_modules/.bin/vite"),
      ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
      { cwd: ROOT, stdio: "ignore", detached: true },
    );
    let ready = false;
    for (let i = 0; i < 200; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/`);
        if (r.ok) {
          ready = true;
          break;
        }
      } catch {
        // waiting for dev server
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!ready) throw new Error("vite failed to start");
    browser = await chromium.launch({
      headless: true,
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
      ],
    });
  }, 90_000);

  afterAll(async () => {
    if (srv?.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already stopped
      }
    }
    if (browser) {
      await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
    }
  });

  it("rough: forehead & crown reach match Sal's brow/jacket ratios; 0 reach gain at rest", async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route(
      "**/src/world/lights.ts*",
      async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
        const resp = await route.fetch();
        let body = await resp.text();
        body = body.replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        await route.fulfill({ response: resp, body });
      },
    );
    try {
      await page.goto(
        `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=rough&w=${W}&h=${H}&dart=0`,
        { waitUntil: "domcontentloaded", timeout: 120_000 },
      );
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });

      const res = await page.evaluate(
        async ({ eye }: { eye: readonly [number, number, number] }) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const api = (window as any).vrPoker;
          await api.ready;
          const w = api.state();
          api.setCamera(eye, [0, 1.12, -0.45], 70);

          // Rest check first (no reach)
          w.hands.right.tracked = true;
          w.hands.left.tracked = true;
          w.hands.right.wrist.p = [0.22, 0.90, 0.42];
          w.hands.right.wrist.q = [0, 0, 0, 1];
          w.hands.left.wrist.p = [-0.22, 0.90, 0.42];
          w.hands.left.wrist.q = [0, 0, 0, 1];
          if (w.hands.more) {
            w.hands.more.right.real.p = [0.22, 0.90, 0.42];
            w.hands.more.left.real.p = [-0.22, 0.90, 0.42];
          }
          api.still("eyes");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const getReachGains = () => (typeof (window as any).__getHandReachGains === "function" ? (window as any).__getHandReachGains() : null);
          const restGains = getReachGains();

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const root = (window as any).__WORLD_ROOT;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const T = (window as any).__THREE_REF;
          const decode = (b64: string) =>
            new Promise<ImageData>((resolve) => {
              const img = new Image();
              img.onload = () => {
                const c = document.createElement("canvas");
                c.width = img.width;
                c.height = img.height;
                const g = c.getContext("2d")!;
                g.drawImage(img, 0, 0);
                resolve(g.getImageData(0, 0, img.width, img.height));
              };
              img.src = b64;
            });

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let rightHandMesh: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let salHeadMesh: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const salBodyMeshes: any[] = [];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          root.traverse((o: any) => {
            if (!o.isMesh) return;
            if (o.name === "right_hand") rightHandMesh = o;
            let p = o;
            let isSal = false;
            while (p) {
              if (p.name && p.name.toLowerCase().includes("sal")) {
                isSal = true;
                break;
              }
              p = p.parent;
            }
            if (isSal && o.name === "head") salHeadMesh = o;
            else if (isSal && o.name !== "head") salBodyMeshes.push(o);
          });

          const measurePose = async (wristP: readonly [number, number, number]) => {
            w.hands.right.wrist.p = [...wristP];
            w.hands.right.wrist.q = [-0.45, 0, 0, 0.893];
            if (w.hands.more) w.hands.more.right.real.p = [...wristP];
            const litB64 = api.still("eyes");
            const gains = getReachGains();

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const saved: Array<[any, any]> = [];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const swapToBasic = (m: any) => {
              if (!m) return;
              saved.push([m, m.material]);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const conv = (mat: any) =>
                new T.MeshBasicMaterial({
                  color: mat.color ? mat.color.clone() : new T.Color(1, 1, 1),
                  map: mat.map || null,
                  vertexColors: Boolean(mat.vertexColors),
                  skinning: Boolean(mat.skinning),
                });
              m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material);
            };
            swapToBasic(rightHandMesh);
            swapToBasic(salHeadMesh);
            for (const bm of salBodyMeshes) swapToBasic(bm);
            const flatB64 = api.still("eyes");
            for (const [m, mat] of saved) m.material = mat;

            rightHandMesh.visible = false;
            const noHandB64 = api.still("eyes");
            rightHandMesh.visible = true;

            const dLit = await decode(litB64);
            const dFlat = await decode(flatB64);
            const dNoHand = await decode(noHandB64);
            const lumAt = (d: ImageData, i: number) => {
              const k = i * 4;
              return 0.2126 * d.data[k]! + 0.7152 * d.data[k + 1]! + 0.0722 * d.data[k + 2]!;
            };

            const handSkin: number[] = [];
            const sleevePts: Array<{ i: number; y: number }> = [];
            for (let y = 0; y < dLit.height; y++) {
              for (let x = 0; x < dLit.width; x++) {
                const i = y * dLit.width + x;
                const k = i * 4;
                const diff =
                  Math.abs(dLit.data[k]! - dNoHand.data[k]!) +
                  Math.abs(dLit.data[k + 1]! - dNoHand.data[k + 1]!) +
                  Math.abs(dLit.data[k + 2]! - dNoHand.data[k + 2]!);
                if (diff <= 6) continue;
                const fr = dFlat.data[k]!;
                const fb = dFlat.data[k + 2]!;
                if (fr - fb > 18 && fr > 80) handSkin.push(i);
                else if (fb - fr > 8) sleevePts.push({ i, y });
              }
            }
            let minY = 9999;
            for (const p of sleevePts) if (p.y < minY) minY = p.y;
            const stretches: [number[], number[], number[], number[]] = [[], [], [], []];
            for (const p of sleevePts) {
              const dy = p.y - minY;
              if (dy < 40) stretches[0].push(p.i);
              else if (dy < 80) stretches[1].push(p.i);
              else if (dy < 120) stretches[2].push(p.i);
              else stretches[3].push(p.i);
            }
            const rightSet = new Set([...handSkin, ...sleevePts.map((p) => p.i)]);
            const browPx: number[] = [];
            for (let y = 195; y < 230; y++) {
              for (let x = 440; x < 500; x++) {
                const i = y * dLit.width + x;
                if (rightSet.has(i)) continue;
                const k = i * 4;
                if (dFlat.data[k]! - dFlat.data[k + 2]! > 18 && dFlat.data[k]! > 90) browPx.push(i);
              }
            }
            const jacketPx: number[] = [];
            for (let y = 285; y < 335; y++) {
              for (let x = 405; x < 455; x++) {
                const i = y * dLit.width + x;
                if (rightSet.has(i)) continue;
                const k = i * 4;
                const fr = dFlat.data[k]!;
                const fg = dFlat.data[k + 1]!;
                const fb = dFlat.data[k + 2]!;
                if (fr < 120 && fg < 120 && fb < 130 && fr + fg + fb > 30) jacketPx.push(i);
              }
            }
            const ratioOf = (idxs: number[]) => {
              if (!idxs.length) return 0;
              let lS = 0;
              let fS = 0;
              for (const i of idxs) {
                lS += lumAt(dLit, i);
                fS += lumAt(dFlat, i);
              }
              return Number((lS / Math.max(fS, 0.1)).toFixed(3));
            };
            return {
              gains,
              handRatio: ratioOf(handSkin),
              browRatio: ratioOf(browPx),
              jacketRatio: ratioOf(jacketPx),
              sleeves: stretches.map((s) => ratioOf(s)),
            };
          };

          const forehead = await measurePose([0.08, 1.30, -0.52]);
          const crown = await measurePose([0.08, 1.44, -0.56]);
          return { restGains, forehead, crown };
        },
        { eye: SEAT_EYE },
      );

      for (const pose of [res.forehead, res.crown]) {
        expect(Math.abs(pose.handRatio - pose.browRatio)).toBeLessThanOrEqual(pose.browRatio * 0.1);
        for (const sr of pose.sleeves) {
          if (sr > 0) {
            expect(sr).toBeGreaterThanOrEqual(pose.jacketRatio * 0.5);
            expect(sr).toBeLessThanOrEqual(pose.jacketRatio * 2.0);
          }
        }
        expect(pose.gains).not.toBeNull();
        expect(pose.gains.right).toBeGreaterThan(0);
        expect(pose.gains.left).toBe(0);
      }
      expect(res.restGains).not.toBeNull();
      expect(res.restGains.left).toBe(0);
      expect(res.restGains.right).toBe(0);
    } finally {
      await ctx.close();
    }
  }, 90_000);
});
