// B4517 (1): Donnie laugh-hold lower-lip cap (k055_p22) — no pixel with a channel at 255
// on Donnie's lower lip at the laugh's hold (F1.31 peak) on both rough and film tiers.
// Copy (F3 laugh): 0 px at 255 on lower lip.
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 1280;
const H = 720;
const SEAT_EYE = [0, 1.25, 0.898] as const;
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

// Lower-lip region in 1280x720 close-up (camera [0.827, 1.26, 0], fov 26.3),
// matching m342 cell x 160..276, y 262..312 (+500, +190 offset).
const LOWER_LIP_BOX = { x0: 660, x1: 776, y0: 452, y1: 502 };

describe("B4517 (1): Donnie laugh-hold lower lip has 0 px at 255 on both tiers", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4700 + Math.floor(Math.random() * 200);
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
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!ready) throw new Error("vite dev server failed to start");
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
  }, 60000);

  afterAll(async () => {
    if (browser) await browser.close();
    if (srv?.pid) {
      try {
        process.kill(-srv.pid, "SIGTERM");
      } catch {}
    }
  }, 30000);

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route("**/audio/*/voice/*.json", async (route: any) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(PEAK_SOUND),
      });
    });
    await page.goto(
      `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 120000 });

    const res = await page.evaluate(
      async ({ eye, box }: { eye: readonly [number, number, number]; box: typeof LOWER_LIP_BOX }) => {
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();
        const baseTick = 1200;
        const endTick = baseTick + 240;
        const m = w.men.Donnie;
        m.temper = 0;
        m.tells = [];
        m.lookPoint = eye;
        m.lookFromPoint = eye;
        m.lookFromEyes = eye;
        m.lookFromShoulders = eye;
        m.lookFromStand = eye;
        m.lookSince = baseTick - 120;
        w.tick = baseTick + 60;
        w.talk.speaking.length = 0;
        w.talk.speaking.push({
          lineId: "F1.31",
          speaker: "Donnie",
          what: "cue",
          startTick: baseTick,
          endTick,
          cutTick: null,
          momentId: null,
        });
        m.lineId = "F1.31";
        m.lastLineId = "F1.31";
        m.lineSince = baseTick;
        m.lineUntil = endTick;
        m.action = "laugh";
        m.variant = 0;
        m.actionSince = baseTick;
        m.actionUntil = endTick;

        api.setCamera(eye, [0.827, 1.26, 0], 26.3);
        const frameB64 = api.still("eyes");
        const img = new Image();
        img.src = frameB64;
        await img.decode();
        const cv = document.createElement("canvas");
        cv.width = img.width;
        cv.height = img.height;
        const g = cv.getContext("2d")!;
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, img.width, img.height).data;

        let lipPx = 0;
        let at255 = 0;
        let maxCh = 0;
        for (let y = box.y0; y <= box.y1; y++) {
          for (let x = box.x0; x <= box.x1; x++) {
            const i = (y * img.width + x) * 4;
            const r = d[i];
            const gg = d[i + 1];
            const b = d[i + 2];
            // Lower-lip skin pixels (warm peach/salmon, excluding dark mouth cavity and neutral teeth glints)
            if (r > gg && gg >= b && r - b >= 40) {
              lipPx++;
              const mx = Math.max(r, gg, b);
              if (mx > maxCh) maxCh = mx;
              if (mx === 255) at255++;
            }
          }
        }
        return { lipPx, at255, maxCh };
      },
      { eye: SEAT_EYE, box: LOWER_LIP_BOX },
    );
    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(`Donnie ${tier} laugh hold has 0 lower-lip px with a channel at 255`, async () => {
      const m = await measureTier(tier);
      console.log(`[B4517 Donnie ${tier}] lipPx=${m.lipPx} at255=${m.at255} maxCh=${m.maxCh}`);
      expect(m.lipPx).toBeGreaterThan(500);
      expect(m.at255).toBe(0);
    }, 120000);
  }
});
