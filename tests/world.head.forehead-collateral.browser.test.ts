// B4203 / B4244 (2): Outside-forehead collateral guard for head forehead/crown look edits.
// Bar: pixels with max(|dR|,|dG|,|dB|) > 8 outside the forehead/crown region (y >= 220 on fov=19 rest close-up) === 0.
// Proved RED first on the dropped ungated Sal s008_k0043_p058 crown shoulder.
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
const BROW_Y = 220;

describe("B4244 (2): Outside-forehead collateral guard (px > 8 outside forehead/crown === 0)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4600 + Math.floor(Math.random() * 300);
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

  async function captureMan(man: "Sal" | "Donnie", tier: "rough" | "film", mode: "active" | "off" | "ungated-sal-shoulder") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route("**/src/world/lights.ts*", async (route: any) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      if (mode === "off") {
        // Disable any marked forehead-edit block so we compare active vs clean baseline.
        body = body.replace(/\/\* FOREHEAD_EDIT_START \*\/[\s\S]*?\/\* FOREHEAD_EDIT_END \*\//g, "");
      } else if (mode === "ungated-sal-shoulder") {
        // Inject the dropped ungated Sal s008_k0043_p058 shoulder for RED-FIRST proof.
        body = body.replace(
          "${salBrowSnippet}",
          '${salBrowSnippet}${manKey === "sal" ? "\\n  { vec3 shTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular; float shY = dot(shTot, vec3(0.2126, 0.7152, 0.0722)); if (shY > 0.043) { float shNew = 0.043 + (shY - 0.043) / (1.0 + (shY - 0.043) * 5.8); float shS = mix(1.0, shNew / shY, 0.80); reflectedLight.directDiffuse *= shS; reflectedLight.indirectDiffuse *= shS; reflectedLight.directSpecular *= shS; } }" : ""}',
        );
      }
      await route.fulfill({ response: resp, body });
    });

    await page.goto(
      `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 120000 });

    const b64: string = await page.evaluate(
      async ({ eye, manName }: { eye: readonly [number, number, number]; manName: string }) => {
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();
        for (const nm of ["Sal", "Vince", "Donnie"]) {
          const m = w.men[nm];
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
        api.still("eyes");
        const root = (window as any).__WORLD_ROOT;
        const T = (window as any).__THREE_REF;
        root.updateMatrixWorld(true);
        let headMesh: any = null;
        root.traverse((o: any) => {
          if (o.isMesh && o.name === "head") {
            let p = o;
            while (p) {
              if (p.name && p.name.toLowerCase().includes(manName.toLowerCase())) {
                headMesh = o;
                break;
              }
              p = p.parent;
            }
          }
        });
        const box = new T.Box3().setFromObject(headMesh);
        const c = box.getCenter(new T.Vector3());
        api.setCamera(eye, [c.x, c.y + (manName === "Sal" ? 0.05 : 0.01), c.z], 19.0);
        return api.still("eyes");
      },
      { eye: SEAT_EYE, manName: man },
    );

    const decoded = await page.evaluate(async (dataUrl: string) => {
      const img = new Image();
      img.src = dataUrl;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.width;
      cv.height = img.height;
      const g = cv.getContext("2d")!;
      g.drawImage(img, 0, 0);
      return Array.from(g.getImageData(0, 0, img.width, img.height).data);
    }, b64);

    await ctx.close();
    return new Uint8Array(decoded);
  }

  function countOutsideCollateral(a: Uint8Array, b: Uint8Array) {
    let diffAll = 0;
    let diffOutside = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        if (d > 8) {
          diffAll++;
          if (y >= BROW_Y) diffOutside++;
        }
      }
    }
    return { diffAll, diffOutside };
  }

  const trialUngated = process.env.TRIAL_UNGATED_SHOULDER === "1";

  it(
    trialUngated
      ? "RED-FIRST check: dropped ungated Sal s008_k0043_p058 shoulder causes outside-forehead collateral"
      : "Donnie forehead edit leaves 0 px > 8 outside forehead/crown (y >= 220) on rough tier",
    async () => {
      const man = trialUngated ? "Sal" : "Donnie";
      const base = await captureMan(man, "rough", "off");
      const active = await captureMan(man, "rough", trialUngated ? "ungated-sal-shoulder" : "active");
      const { diffAll, diffOutside } = countOutsideCollateral(active, base);
      console.log(`[collateral ${man} rough] diffAll=${diffAll} diffOutside(y>=${BROW_Y})=${diffOutside}`);
      expect(diffOutside).toBe(0);
    },
    180000,
  );
});
