// B4816: Vince headSkinGrade dark-crease / lip-seam redness bars on rough and film tiers.
// Before Mend 1 (2afd8001f): smoothstep(0.14, 0.26, sgL) fell toward 0 in dark baked creases
// (lips' seam, lid folds, nose wing, hair edge), leaving raw red-orange outlines (117-129 px
// with R/G > 2.0 in the mouth band; 2,022-2,909 px with R/G > 2.2 across the face).
// After Mend 1: luminance-normalized warmth gate grades dark creases on Vince's head while
// keeping teeth, mouth inside, cheek/forehead/chin skin, and Sal/Donnie untouched.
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
const SEAT_EYE = [0, 1.25, 0.898] as const;

describe("B4816: Vince headSkinGrade dark-crease and lip-seam bars", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 5300 + Math.floor(Math.random() * 200);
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await page.route("**/src/world/lights.ts*", async (route: any) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });
    await page.goto(
      `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 120000 });

    const res = await page.evaluate(
      async ({ eye, W, H }: { eye: readonly [number, number, number]; W: number; H: number }) => {
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();

        function resetRest() {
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
            m.lookSince = 1080;
          }
          w.talk.speaking.length = 0;
          w.tick = 1200;
        }

        function setD2r04f11() {
          resetRest();
          const m = w.men.Vince;
          m.lineId = "D2.r04";
          m.lineSince = 1200;
          m.lineUntil = 1260;
          w.talk.speaking.push({ who: "Vince", lineId: "D2.r04", since: 1200, until: 1260 });
          w.tick = 1211;
        }

        resetRest();
        api.still("eyes");
        const T = (window as any).__THREE_REF;
        const root = (window as any).__WORLD_ROOT;
        root.updateMatrixWorld(true);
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
        const c = new T.Box3().setFromObject(headMesh).getCenter(new T.Vector3());
        const look = [c.x, c.y + 0.005, c.z];
        api.setCamera(eye, look, 20.0);

        const geo = headMesh.geometry;
        const pos = geo.getAttribute("position");
        const uv = geo.getAttribute("uv");
        const part = geo.getAttribute("_part");
        const texImg = headMesh.material.map.image;
        const tcv = document.createElement("canvas");
        tcv.width = texImg.width;
        tcv.height = texImg.height;
        const tg = tcv.getContext("2d")!;
        tg.drawImage(texImg, 0, 0);
        const td = tg.getImageData(0, 0, texImg.width, texImg.height).data;
        const srgbToLin = (u: number) => {
          const x = u / 255;
          return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        };

        const cam = new T.PerspectiveCamera(20.0, W / H, 0.05, 50);
        cam.position.set(eye[0], eye[1], eye[2]);
        cam.lookAt(look[0], look[1], look[2]);
        cam.updateMatrixWorld(true);
        cam.updateProjectionMatrix();

        async function measurePose() {
          const url = api.still("eyes");
          const img = new Image();
          img.src = url;
          await img.decode();
          const cv = document.createElement("canvas");
          cv.width = W;
          cv.height = H;
          const g = cv.getContext("2d")!;
          g.drawImage(img, 0, 0);
          const rgba = g.getImageData(0, 0, W, H).data;

          // Band counts for raw red-orange seam pixels
          let faceRedPx = 0;
          for (let y = 100; y < 440; y++) {
            for (let x = 340; x < 620; x++) {
              const i = (y * W + x) * 4;
              const r = rgba[i], gg = rgba[i + 1];
              if (r > 40 && r / Math.max(gg, 1) > 2.2) faceRedPx++;
            }
          }
          let mouthRedPx = 0;
          for (let y = 300; y < 380; y++) {
            for (let x = 420; x < 540; x++) {
              const i = (y * W + x) * 4;
              const r = rgba[i], gg = rgba[i + 1];
              if (r > 40 && r / Math.max(gg, 1) > 2.0) mouthRedPx++;
            }
          }

          root.updateMatrixWorld(true);
          const regs: Record<string, { r: number; g: number; n: number; maxRG: number }> = {
            lips_seam: { r: 0, g: 0, n: 0, maxRG: 0 },
            lid_folds: { r: 0, g: 0, n: 0, maxRG: 0 },
            cheek_skin: { r: 0, g: 0, n: 0, maxRG: 0 },
          };
          const seen: Record<string, Set<number>> = {
            lips_seam: new Set(),
            lid_folds: new Set(),
            cheek_skin: new Set(),
          };
          const v = new T.Vector3();
          for (let i = 0; i < pos.count; i++) {
            if (part.getX(i) > 0.5) continue;
            const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            const u = uv.getX(i), vv = uv.getY(i);
            const tx = Math.max(0, Math.min(texImg.width - 1, Math.round(u * (texImg.width - 1))));
            const ty = Math.max(0, Math.min(texImg.height - 1, Math.round(vv * (texImg.height - 1))));
            const ti = (ty * texImg.width + tx) * 4;
            const lr = srgbToLin(td[ti]), lg = srgbToLin(td[ti + 1]), lb = srgbToLin(td[ti + 2]);
            const sgL = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
            const rb = lr - lb;

            let reg: string | null = null;
            if (sgL >= 0.26 && rb >= 0.09 && Math.abs(x) > 0.025 && Math.abs(x) < 0.068 && y > -0.075 && y < -0.015 && z > 0.015) {
              reg = "cheek_skin";
            } else if (sgL > 0.01 && sgL < 0.25 && rb > 0.005) {
              if (Math.abs(x) < 0.042 && y > -0.115 && y < -0.075 && z > 0.020) reg = "lips_seam";
              else if (Math.abs(x) > 0.012 && Math.abs(x) < 0.056 && y > -0.022 && y < 0.026 && z > 0.015) reg = "lid_folds";
            }
            if (!reg) continue;
            v.set(x, y, z).applyMatrix4(headMesh.matrixWorld).project(cam);
            const px = Math.round((v.x * 0.5 + 0.5) * W);
            const py = Math.round((-v.y * 0.5 + 0.5) * H);
            if (px < 0 || px >= W || py < 0 || py >= H) continue;
            const key = py * W + px;
            if (seen[reg].has(key)) continue;
            seen[reg].add(key);
            const pi = key * 4;
            const pr = rgba[pi], pg = rgba[pi + 1], pb = rgba[pi + 2];
            if (pr + pg + pb < 18) continue;
            const rg = pr / Math.max(pg, 1);
            regs[reg].r += pr;
            regs[reg].g += pg;
            regs[reg].n++;
            if (rg > regs[reg].maxRG) regs[reg].maxRG = rg;
          }

          return {
            faceRedPx,
            mouthRedPx,
            lipsRG: regs.lips_seam.n ? regs.lips_seam.r / Math.max(regs.lips_seam.g, 1) : 0,
            lidMaxRG: regs.lid_folds.maxRG,
            cheekRG: regs.cheek_skin.n ? regs.cheek_skin.r / Math.max(regs.cheek_skin.g, 1) : 0,
          };
        }

        resetRest();
        const rest = await measurePose();
        setD2r04f11();
        const f11 = await measurePose();
        return { rest, f11 };
      },
      { eye: SEAT_EYE, W, H },
    );

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(
      `${tier}: Vince lip seam and dark creases stay within redness bars at rest and D2.r04 f11`,
      async () => {
        const { rest, f11 } = await measureTier(tier);
        for (const [label, m] of [
          ["rest", rest],
          ["f11", f11],
        ] as const) {
          expect(m.mouthRedPx, `${tier} ${label} mouthRedPx`).toBeLessThanOrEqual(20);
          expect(m.faceRedPx, `${tier} ${label} faceRedPx`).toBeLessThanOrEqual(500);
          expect(m.lipsRG, `${tier} ${label} lipsRG vs cheekRG+0.15`).toBeLessThanOrEqual(m.cheekRG + 0.15);
          expect(m.lidMaxRG, `${tier} ${label} lidMaxRG`).toBeLessThanOrEqual(2.7);
        }
      },
      150000,
    );
  }
});
