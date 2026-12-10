// B5554 (2): On a Vince head whose mesh carries userData.mouthInside, with skin grade ON,
// darkening albedo around the mouth corners must NOT cause R to rise on any pixel in either
// corner box of the film laugh close (C6.21, tick 60, 13.3 deg, 1280 x 720, hand.before-draw).
// Corner boxes match scratch/vince_head_second/trace_b5526/count.py:
//   close cell: 720 x 450 at (235, 195)
//   line under lower teeth: cell y in [268..278], x in [336..399]
//   left corner: cell x < 320 and not on line
//   right corner: cell x >= 440 and not on line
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
const CAM_AIM = [-0.827, 1.26, 0] as const;
const CAM_FOV = 13.3;
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

describe("B5554 (2): Vince mouthInside head keeps crease mask under skin grade", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4900 + Math.floor(Math.random() * 300);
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
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!ready) throw new Error("vite dev server failed to start");
    browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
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

  it("on a head marked mouthInside, grade on, R rises on 0 px of the two corner boxes when albedo darkens", async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route("**/audio/*/voice/*.json", (route: any) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }),
    );
    await page.route("**/src/world/lights.ts*", async (route: any) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj;",
      );
      body = body.replace(
        "const vinceMouthOn =",
        'if (manKey === "vince") m.userData.mouthInside = { by: "b5554-test" };\n          const vinceMouthOn =',
      );
      await route.fulfill({ response: resp, body });
    });

    await page.goto(
      `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=film&w=${W}&h=${H}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 120000 });

    const counts = await page.evaluate(
      async ({
        eye,
        aim,
        fov,
      }: {
        eye: readonly [number, number, number];
        aim: readonly [number, number, number];
        fov: number;
      }) => {
        const api = (window as any).vrPoker;
        await api.ready;
        api.step(60);
        const w = api.state();
        const baseTick = 1200;
        w.tick = baseTick + 60;
        w.talk.speaking.length = 0;
        for (const man of ["Sal", "Vince", "Donnie"]) {
          const m = w.men[man];
          m.lineId = null;
          m.lastLineId = null;
          m.lineSince = 0;
          m.lineUntil = 0;
          m.action = "idle";
          m.actionSince = 0;
          m.actionUntil = 0;
          m.temper = 0;
          m.tells = [];
          m.lookPoint = eye;
          m.lookFromPoint = eye;
          m.lookFromEyes = eye;
          m.lookFromShoulders = eye;
          m.lookFromStand = eye;
          m.lookSince = baseTick - 120;
        }
        const v = w.men.Vince;
        const endTick = baseTick + 240;
        w.talk.speaking.push({
          lineId: "C6.21",
          speaker: "Vince",
          what: "cue",
          startTick: baseTick,
          endTick,
          cutTick: null,
          momentId: null,
        });
        v.lineId = "C6.21";
        v.lastLineId = "C6.21";
        v.lineSince = baseTick;
        v.lineUntil = endTick;
        v.action = "laugh";
        v.variant = 0;
        v.actionSince = baseTick;
        v.actionUntil = endTick;

        api.setCamera(eye, aim, fov);
        const beforeUrl = api.still("eyes");

        // Darken Vince head albedo uniformly (0.55x) — mirrors darkening inner-lip/corner rows.
        // Monotonic darkening must never cause R to rise on any corner-box pixel.
        const root = (window as any).__WORLD_ROOT;
        let headMesh: any = null;
        root.traverse((o: any) => {
          if (o.isMesh && o.name === "head") {
            let p = o;
            while (p) {
              if (p.name && p.name.toLowerCase().includes("vince")) {
                headMesh = o;
                break;
              }
              p = p.parent;
            }
          }
        });
        if (!headMesh) throw new Error("Vince head mesh not found");
        if (!headMesh.userData?.mouthInside) throw new Error("Expected userData.mouthInside on Vince head");
        const mats = Array.isArray(headMesh.material) ? headMesh.material : [headMesh.material];
        for (const mat of mats) {
          if (mat?.color) mat.color.multiplyScalar(0.55);
        }
        const afterUrl = api.still("eyes");

        const decodeCell = async (url: string) => {
          const img = new Image();
          img.src = url;
          await img.decode();
          const cv = document.createElement("canvas");
          cv.width = 720;
          cv.height = 450;
          const g = cv.getContext("2d")!;
          g.drawImage(img, 235, 195, 720, 450, 0, 0, 720, 450);
          return g.getImageData(0, 0, 720, 450).data;
        };

        const A = await decodeCell(beforeUrl);
        const B = await decodeCell(afterUrl);

        let leftMoved = 0,
          leftRRise = 0,
          rightMoved = 0,
          rightRRise = 0;
        for (let y = 0; y < 450; y++) {
          for (let x = 0; x < 720; x++) {
            const onLine = y >= 268 && y <= 278 && x >= 336 && x <= 399;
            if (onLine) continue;
            const inLeft = x < 320;
            const inRight = x >= 440;
            if (!inLeft && !inRight) continue;
            const i = (y * 720 + x) * 4;
            const dMax = Math.max(Math.abs(B[i] - A[i]), Math.abs(B[i + 1] - A[i + 1]), Math.abs(B[i + 2] - A[i + 2]));
            if (dMax <= 1) continue;
            if (inLeft) {
              leftMoved++;
              if (B[i] > A[i]) leftRRise++;
            } else {
              rightMoved++;
              if (B[i] > A[i]) rightRRise++;
            }
          }
        }
        return { leftMoved, leftRRise, rightMoved, rightRRise };
      },
      { eye: SEAT_EYE, aim: CAM_AIM, fov: CAM_FOV },
    );

    await ctx.close();
    expect(counts.leftMoved, "expected moving px in left corner").toBeGreaterThan(0);
    expect(counts.rightMoved, "expected moving px in right corner").toBeGreaterThan(0);
    expect(counts.leftRRise, `left corner R rose on ${counts.leftRRise} of ${counts.leftMoved} moving px`).toBe(0);
    expect(counts.rightRRise, `right corner R rose on ${counts.rightRRise} of ${counts.rightMoved} moving px`).toBe(0);
  }, 180000);
});
