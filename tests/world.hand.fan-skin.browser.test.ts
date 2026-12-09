// B3216 (2) / m143: the card hand's lightest tenth (p90 luminance of visible skin)
// against the same man's other hand on the exact same fan-held frame, both tiers.
// Red on 078f4657a; green with the cone-outside overhead-bulb directional hand key.
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 1280;
const H = 720;
const mouseKeys = JSON.parse(fs.readFileSync(path.join(ROOT, "src/hands/mouse-keys.json"), "utf8")).keys as Array<{
  do: string;
  codes: string[];
}>;
const TURN_CODE = mouseKeys.find((k) => k.do === "turn")!.codes[0]!;

describe("B3216 (2) / m143: card hand lightest tenth vs same man's other hand", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
    srv = spawn(path.join(ROOT, "node_modules/.bin/vite"), ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
      cwd: ROOT,
      stdio: "ignore",
      detached: true,
    });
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
      await new Promise((r) => setTimeout(r, 300));
    }
    if (!ready) throw new Error(`Vite server did not start on port ${port}`);
    browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    });
  }, 120_000);

  afterAll(async () => {
    if (srv?.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already exited
      }
    }
    if (browser) {
      await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 5_000))]);
    }
  }, 30_000);

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();

    await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (o: unknown) => Promise<void> }) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });

    await page.goto(
      `http://127.0.0.1:${port}/?mode=live&preset=hand.before-draw&seed=1987&tier=${tier}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120_000 },
    );
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
      timeout: 120_000,
    });

    const res = await page.evaluate(async (turnCode: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const win = window as any;
      const v = win.vrPoker;
      await v.ready;
      v.sit();
      const settle = (most: number) => {
        let ticks = 0;
        let last: number[] | null = null;
        for (; ticks < most; ticks++) {
          const w = v.step(1);
          const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
          const still = last && now.every((n: number, i: number) => Math.abs(n - last![i]!) < 1e-6);
          last = now;
          if (ticks > 60 && still) break;
        }
        return ticks;
      };
      const tap = (code: string) => {
        v.mouse({ type: "key", code, down: true });
        v.step(3);
        v.mouse({ type: "key", code, down: false });
      };
      settle(600);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const list = v.state().things.list as any[];
      const his = list
        .filter((t) => t.kind === "card" && t.data && t.data.seat === "You" && t.where === "table" && t.heldBy === null)
        .sort((p, q) => p.p[0] - q.p[0]);
      const fan = { id: "fan.You", p: his[2].p };
      const xy = v.mouseAt(fan.p);
      v.mouse({ type: "move", x: xy[0], y: xy[1] });
      settle(600);
      v.mouse({ type: "down" });
      let w = v.state();
      let heldAt = -1;
      for (let i = 1; i <= 300 && heldAt < 0; i++) {
        w = v.step(1);
        if (w.hands.left.holds === fan.id || w.hands.right.holds === fan.id) heldAt = i;
      }
      tap(turnCode);
      v.step(20);
      settle(900);
      w = v.state();
      const fanSide: "left" | "right" = w.hands.left.holds === fan.id ? "left" : "right";
      const frameB64 = v.still("eyes");

      // Exact depth-occluded GPU mask pass:
      // card-holding hand skin = pure red (1,0,0), other hand skin = pure blue (0,0,1), everything else = black.
      const root = win.__WORLD_ROOT;
      const T = win.__THREE_REF;
      const blackMat = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const saved: Array<{ m: any; mat: any; col?: any }> = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      root.traverse((o: any) => {
        if (!o.isMesh) return;
        const name = String(o.name || "");
        const isLeftSkin = name === "left_hand" || name === "left_hand_clay";
        const isRightSkin = name === "right_hand" || name === "right_hand_clay";
        if (isLeftSkin || isRightSkin) {
          const isFanHand = (fanSide === "left" && isLeftSkin) || (fanSide === "right" && isRightSkin);
          const partAttr = o.geometry?.getAttribute?.("_part");
          if (partAttr) {
            const origCol = o.geometry.getAttribute("color");
            saved.push({ m: o, mat: o.material, col: origCol });
            const arr = new Float32Array(partAttr.count * 3);
            for (let i = 0; i < partAttr.count; i++) {
              if (Math.round(partAttr.getX(i)) === 0) {
                arr[i * 3 + (isFanHand ? 0 : 2)] = 1;
              }
            }
            o.geometry.setAttribute("color", new T.BufferAttribute(arr, 3));
            o.material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
          } else {
            saved.push({ m: o, mat: o.material });
            o.material = new T.MeshBasicMaterial({ color: isFanHand ? 0xff0000 : 0x0000ff, toneMapped: false });
          }
        } else {
          saved.push({ m: o, mat: o.material });
          o.material = blackMat;
        }
      });
      const maskB64 = v.still("eyes");
      for (const s of saved) {
        s.m.material = s.mat;
        if (s.col !== undefined) s.m.geometry.setAttribute("color", s.col);
      }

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

      const [fD, mD] = await Promise.all([decode(frameB64), decode(maskB64)]);
      const fanLums: number[] = [];
      const restLums: number[] = [];
      for (let i = 0; i < mD.data.length; i += 4) {
        const mR = mD.data[i]!;
        const mG = mD.data[i + 1]!;
        const mB = mD.data[i + 2]!;
        const lum = 0.2126 * fD.data[i]! + 0.7152 * fD.data[i + 1]! + 0.0722 * fD.data[i + 2]!;
        if (mR > 180 && mG < 80 && mB < 80) fanLums.push(lum);
        else if (mB > 180 && mR < 80 && mG < 80) restLums.push(lum);
      }
      fanLums.sort((a, b) => a - b);
      restLums.sort((a, b) => a - b);
      const pct = (a: number[], q: number) => (a.length ? Number(a[Math.min(a.length - 1, Math.floor(a.length * q))]!.toFixed(1)) : 0);
      const fanP90 = pct(fanLums, 0.9);
      const restP90 = pct(restLums, 0.9);
      return {
        tick: w.tick,
        fanSide,
        fanPx: fanLums.length,
        fanP10: pct(fanLums, 0.1),
        fanP50: pct(fanLums, 0.5),
        fanP90,
        restPx: restLums.length,
        restP10: pct(restLums, 0.1),
        restP50: pct(restLums, 0.5),
        restP90,
        ratio: restP90 > 0 ? Number((fanP90 / restP90).toFixed(3)) : 0,
      };
    }, TURN_CODE);

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(`keeps the card hand's lightest tenth within 78% of the same man's other hand (${tier})`, async () => {
      const m = await measureTier(tier);
      console.log(`MEASURED ${tier}:`, JSON.stringify(m));
      expect(m.fanPx).toBeGreaterThan(1000);
      expect(m.restPx).toBeGreaterThan(1000);
      expect(m.restP90).toBeGreaterThan(100);
      expect(m.fanP90).toBeGreaterThanOrEqual(m.restP90 * 0.78);
    }, 180_000);
  }
});
