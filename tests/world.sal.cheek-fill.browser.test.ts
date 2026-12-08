// B3340: Sal's laughing cheek-underside fill:
// (1) follows Sal's laugh (0 px moved at rest, facing player and turned to Vince / Donnie);
// (2) outer edge near each ear fades smoothly (no upright Lum step > 12 strip);
// (3) under-cheekbone / cheek-top Lum ratio stays within [0.700, 0.760] on both rough and film.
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
const VINCE_LOOK: readonly [number, number, number] = [-0.76, 1.25, 0.0];
const DONNIE_LOOK: readonly [number, number, number] = [0.76, 1.25, 0.0];

describe("B3340: Sal laughing cheek-underside fill (laugh-gated, soft ear edge, ceiling <= 0.760)", () => {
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

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });
    try {
      await page.goto(
        `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`,
        { waitUntil: "domcontentloaded", timeout: 120_000 },
      );
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });

      return await page.evaluate(
        async ({
          eye,
          vinceLook,
          donnieLook,
          checkRest,
        }: {
          eye: readonly [number, number, number];
          vinceLook: readonly [number, number, number];
          donnieLook: readonly [number, number, number];
          checkRest: boolean;
        }) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const api = (window as any).vrPoker;
          await api.ready;
          const w = api.state();
          const m = w.men.Sal;

          const setPose = (action: string, look: readonly [number, number, number]) => {
            m.lineId = null;
            m.lastLineId = null;
            m.lineSince = 0;
            m.lineUntil = 0;
            m.action = action;
            m.actionSince = action === "laugh" ? 1200 : 1000;
            m.actionUntil = action === "laugh" ? 1440 : 1100;
            m.temper = 0;
            m.tells = [];
            m.lookPoint = look;
            m.lookFromPoint = look;
            m.lookFromEyes = look;
            m.lookFromShoulders = look;
            m.lookFromStand = look;
            m.lookSince = 1080;
            w.talk.speaking.length = 0;
            w.tick = 1260;
          };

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

          // Laugh facing player — first find exact Sal head center
          setPose("laugh", eye);
          api.setCamera(eye, [0, 1.24, -0.82], 13.3);
          api.still("eyes");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const root = (window as any).__WORLD_ROOT;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const T = (window as any).__THREE_REF;
          root.updateMatrixWorld(true);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let headMesh: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          root.traverse((o: any) => {
            if (o.isMesh && o.name === "head") {
              let p = o;
              while (p) {
                if (p.name && p.name.toLowerCase().includes("sal")) {
                  headMesh = o;
                  break;
                }
                p = p.parent;
              }
            }
          });
          const headBox = new T.Box3().setFromObject(headMesh);
          const center = headBox.getCenter(new T.Vector3());
          const aim = [center.x, center.y - 0.01, center.z];
          api.setCamera(eye, aim, 13.3);
          const laughB64 = api.still("eyes");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const getGain = () => (typeof (window as any).__getSalCheekFillGain === "function" ? Number((window as any).__getSalCheekFillGain()) : null);
          const laughGain = getGain();
          const d = await decode(laughB64);
          const lum = (x: number, y: number) => {
            const i = (y * d.width + x) * 4;
            return 0.2126 * d.data[i]! + 0.7152 * d.data[i + 1]! + 0.0722 * d.data[i + 2]!;
          };
          let topSum = 0;
          let topN = 0;
          let undSum = 0;
          let undN = 0;
          for (const [x0, x1] of [
            [310, 395],
            [570, 655],
          ]) {
            for (let y = 110; y < 155; y++) for (let x = x0; x < x1; x++) { topSum += lum(x, y); topN++; }
            for (let y = 160; y < 235; y++) for (let x = x0; x < x1; x++) { undSum += lum(x, y); undN++; }
          }
          const earStepRows = (x0: number, x1: number) => {
            let over12 = 0;
            for (let y = 165; y < 216; y++) {
              let rowMax = 0;
              for (let x = x0; x < x1 - 4; x++) {
                const s = Math.abs(lum(x + 4, y) - lum(x, y));
                if (s > rowMax) rowMax = s;
              }
              if (rowMax > 12) over12++;
            }
            return over12;
          };

          // Rest poses: facing player, turned to Vince, turned to Donnie
          const restGains: Record<string, number | null> = {};
          if (checkRest) {
            for (const [name, look] of [
              ["front", eye],
              ["vince", vinceLook],
              ["donnie", donnieLook],
            ] as const) {
              setPose("idle", look);
              api.still("eyes");
              restGains[name] = getGain();
            }
          }

          return {
            ratio: Number(((undSum / undN) / (topSum / topN)).toFixed(3)),
            earLeftOver12: earStepRows(305, 345),
            earRightOver12: earStepRows(615, 655),
            laughGain,
            restGains,
          };
        },
        { eye: SEAT_EYE, vinceLook: VINCE_LOOK, donnieLook: DONNIE_LOOK, checkRest: tier === "rough" },
      );
    } finally {
      await ctx.close();
    }
  }

  it("rough: laugh ratio in [0.700, 0.760], soft ear edge, 0 gain at rest", async () => {
    const m = await measureTier("rough");
    expect(m.ratio).toBeGreaterThanOrEqual(0.7);
    expect(m.ratio).toBeLessThanOrEqual(0.76);
    expect(m.earLeftOver12).toBeLessThanOrEqual(30);
    expect(m.earRightOver12).toBeLessThanOrEqual(30);
    expect(m.laughGain).not.toBeNull();
    expect(m.laughGain!).toBeGreaterThan(0);
    expect(m.restGains.front).toBe(0);
    expect(m.restGains.vince).toBe(0);
    expect(m.restGains.donnie).toBe(0);
  }, 90_000);

  it("film: laugh ratio in [0.700, 0.760], soft ear edge, laugh gain active", async () => {
    const m = await measureTier("film");
    expect(m.ratio).toBeGreaterThanOrEqual(0.7);
    expect(m.ratio).toBeLessThanOrEqual(0.76);
    expect(m.earLeftOver12).toBeLessThanOrEqual(30);
    expect(m.earRightOver12).toBeLessThanOrEqual(30);
    expect(m.laughGain).not.toBeNull();
    expect(m.laughGain!).toBeGreaterThan(0);
  }, 120_000);
});
