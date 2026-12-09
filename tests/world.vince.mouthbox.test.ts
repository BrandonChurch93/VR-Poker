// B2388 (1) + B3999 (5): Contract for Vince's mouthBox on both tiers (13.3 deg from seat, rest & laugh).
// Excludes Vince's mouth-inside (_part in {3, 4, 5}) via a GPU mark pass so the switch-darkened
// mouth cavity (held separately by tests/world.vince.mouth-inside.browser.test.ts) is not counted
// as an unwanted shadow band under the nose/lips.
// Outside-mouth bar = 3500 minus the inside-mouth dark count on 52ab0b73 (before 596962f5):
//   - rough: 3500 - 1089 = 2411 (52ab0b73 laugh: 2737 total = 1089 inside + 1648 outside; rest: 2580 outside)
//   - film:  3500 - 1304 = 2196 (52ab0b73 laugh: 2348 total = 1304 inside + 1044 outside; rest: 2456 outside)
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface Page {
  route: (
    url: string,
    handler: (route: {
      fetch: () => Promise<{ text: () => Promise<string> }>;
      fulfill: (o: Record<string, unknown>) => Promise<void>;
    }) => Promise<void>,
  ) => Promise<void>;
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
}

const ROOT = process.cwd();
const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

const TIER_BARS = {
  rough: { oldBar: 3500, insideBefore: 1089, outsideBar: 2411 },
  film: { oldBar: 3500, insideBefore: 1304, outsideBar: 2196 },
} as const;

describe("B2388 (1) + B3999 (5) Vince mouthBox cut clears dark shadow band outside mouth-inside (13.3 deg, both tiers)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    port = 4700 + Math.floor(Math.random() * 250);
    srv = spawn(
      path.join(ROOT, "node_modules/.bin/vite"),
      ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
      { cwd: ROOT, stdio: "ignore", detached: true },
    );
    let ready = false;
    for (let i = 0; i < 150; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/`);
        if (r.ok) {
          ready = true;
          break;
        }
      } catch {
        // waiting for Vite dev server
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!ready) throw new Error(`Vite server did not start on port ${port}`);
    const launched = (await launch({ width: 1280, height: 720 })) as {
      browser: { close: () => Promise<void> };
      page: Page;
    };
    browser = launched.browser;
    page = launched.page;
    await page.route("**/audio/*/voice/*.json", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
    });
    await page.route("**/src/world/lights.ts*", async (route) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    if (srv?.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already exited
      }
    }
  }, 30_000);

  for (const tier of ["rough", "film"] as const) {
    const { oldBar, insideBefore, outsideBar } = TIER_BARS[tier];
    it(
      `keeps Vince's mouth-patch px outside mouth-inside (_part 3..5) under lum 25 <= ${outsideBar} (${oldBar} - ${insideBefore} on 52ab0b73) at rest and laugh (C6.21) on ${tier}`,
      async () => {
        if (!page) throw new Error("browser not ready");
        await page.goto(
          `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
          { waitUntil: "domcontentloaded" },
        );
        await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

        const measureExpr = async (
          expr: "rest" | "laugh",
        ): Promise<{ totalDark: number; insideDark: number; outsideDark: number }> =>
          page!.evaluate(async (ex: "rest" | "laugh") => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const win = window as any;
            const api = win.vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;
            w.tick = baseTick + 60;
            w.talk.speaking.length = 0;
            const m = w.men.Vince;
            m.lineId = null;
            m.lastLineId = null;
            m.lineSince = 0;
            m.lineUntil = 0;
            m.action = "idle";
            m.actionSince = 0;
            m.actionUntil = 0;
            m.temper = 0;
            m.tells = [];
            if (ex === "laugh") {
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
              m.lineId = "C6.21";
              m.lastLineId = "C6.21";
              m.lineSince = baseTick;
              m.lineUntil = endTick;
              m.action = "laugh";
              m.variant = 0;
              m.actionSince = baseTick;
              m.actionUntil = endTick;
            }
            m.lookPoint = SEAT_EYE;
            m.lookFromPoint = SEAT_EYE;
            m.lookFromEyes = SEAT_EYE;
            m.lookFromShoulders = SEAT_EYE;
            m.lookFromStand = SEAT_EYE;
            m.lookSince = baseTick - 120;
            api.setCamera(SEAT_EYE, [-0.827, 1.26, 0.0], 13.3);
            const dataUrl: string = api.still("eyes");

            // GPU _part mask pass on Vince's head at the exact same pose and camera
            const root = win.__WORLD_ROOT;
            const T = win.__THREE_REF;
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
            const origMat = headMesh.material;
            const origColor = headMesh.geometry.getAttribute("color");
            const partAttr = headMesh.geometry.getAttribute("_part");
            const colArr = new Float32Array(partAttr.count * 3);
            for (let i = 0; i < partAttr.count; i++) {
              const p = Math.round(partAttr.getX(i));
              if (p === 0) colArr[i * 3] = 1;
              else if (p === 1 || p === 2) colArr[i * 3 + 1] = 1;
              else if (p >= 3 && p <= 5) colArr[i * 3 + 2] = 1;
            }
            headMesh.geometry.setAttribute("color", new T.BufferAttribute(colArr, 3));
            const maskMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: origMat.side });
            const hidden: Array<{ o: { visible: boolean }; v: boolean }> = [];
            root.traverse((o: any) => {
              if (o.isMesh && o !== headMesh) {
                hidden.push({ o, v: o.visible });
                o.visible = false;
              }
            });
            headMesh.material = maskMat;
            const maskUrl: string = api.still("eyes");
            headMesh.material = origMat;
            if (origColor) headMesh.geometry.setAttribute("color", origColor);
            else headMesh.geometry.deleteAttribute("color");
            for (const h of hidden) h.o.visible = h.v;

            const decode = (url: string) =>
              new Promise<ImageData>((res, rej) => {
                const img = new Image();
                img.onload = () => {
                  const c = document.createElement("canvas");
                  c.width = img.width;
                  c.height = img.height;
                  const ctx = c.getContext("2d")!;
                  ctx.drawImage(img, 0, 0);
                  res(ctx.getImageData(0, 0, c.width, c.height));
                };
                img.onerror = () => rej(new Error("img load failed"));
                img.src = url;
              });

            const [fD, mD] = await Promise.all([decode(dataUrl), decode(maskUrl)]);
            const W = fD.width;
            let totalDark = 0;
            let insideDark = 0;
            let outsideDark = 0;
            for (let y = 340; y < 660; y++) {
              for (let x = 440; x < 840; x++) {
                const idx = (y * W + x) * 4;
                const lum = 0.2126 * fD.data[idx]! + 0.7152 * fD.data[idx + 1]! + 0.0722 * fD.data[idx + 2]!;
                if (lum < 25) {
                  totalDark++;
                  const isInside = mD.data[idx + 2]! > 180 && mD.data[idx]! < 80 && mD.data[idx + 1]! < 80;
                  if (isInside) insideDark++;
                  else outsideDark++;
                }
              }
            }
            return { totalDark, insideDark, outsideDark };
          }, expr);

        const rest = await measureExpr("rest");
        const laugh = await measureExpr("laugh");
        console.log(
          `[B3999(5) Vince ${tier}] darkPx(<25) outside mouth-inside: rest=${rest.outsideDark} (inside=${rest.insideDark}), laugh=${laugh.outsideDark} (inside=${laugh.insideDark}, total=${laugh.totalDark}) (bar <= ${outsideBar})`,
        );
        expect(rest.outsideDark, `${tier} rest outsideDark=${rest.outsideDark} (bar <= ${outsideBar})`).toBeLessThanOrEqual(
          outsideBar,
        );
        expect(laugh.outsideDark, `${tier} laugh outsideDark=${laugh.outsideDark} (bar <= ${outsideBar})`).toBeLessThanOrEqual(
          outsideBar,
        );
      },
      240_000,
    );
  }
});
