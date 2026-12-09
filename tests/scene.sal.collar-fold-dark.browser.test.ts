// B4454 & B4611: SAL'S ROUGH COLLAR, THE DARK PX AT THE WINGS' FOLD UNDER THE CHIN (sheet m335, row 4).
//
// A reader of sheet m335 named black slits where the collar meets the skin under the chin on the rough tier:
// 36 px in three pieces, x 209 to 257, y 301 to 313 of the 480 x 360 cell, none on film. The print by parts
// (kit/notes/sal2, B4454): all 36 are front faces of the collar's two wings (mesh sal_body), 7 triangles at
// file height 1.047 to 1.062, with the collar's own cream under them; they are dark because five points of
// those triangles (5602, 5636, 5669, 6620, 6687) carry a stored normal that points down, 97 to 151 degrees
// from the face. Not the head (the same px with three head files), not the collar's yield (weight 0 there),
// not the paint. The wings stand so since 40af3526e.
//
// WHAT IS READ. The page's own still at the frame of that sheet, staged as the head's builder staged it:
// night.first, seed 1988, line F1.03, frame 124, dart=0, captions off; the eye at the seat (0, 1.25, 0.898),
// the aim at the midpoint of Sal's two eyeballs with y less 0.04 m, 26.3 degrees, 480 x 360. In the box
// x 209 to 257, y 301 to 313 (both ends in) the px whose luma (0.2126 R + 0.7152 G + 0.0722 B of the still's
// bytes) is under 40 are counted.
//
// THE BAR (B4611): 0 px under luma 40 in the box. Rough is an expected fail BY NAME by the lead's ruling
// B4611 (36 px on 49c6e2735): no mend before sheet m354's answers. Film holds the bar (its least luma in the
// box is 51) and is a plain row.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { makeWorldTake, worldTakeText } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type Tier = "rough" | "film";
const W = 480;
const H = 360;
const SEAT_EYE = [0, 1.25, 0.898];
const BOX = { x0: 209, x1: 257, y0: 301, y1: 313 };
const DARK_UNDER = 40;
const DARK_AT_MOST = 0;

interface Read { dark: number; least: number; pieces: string }

describe("Sal's collar under the chin at F1.03 frame 124 from the seat: no dark px at the wings' fold (B4454, B4611)", () => {
  let srv: ChildProcess | null = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;
  let baseUrl = "";
  let takeText = "";

  beforeAll(async () => {
    await readTheList();
    takeText = worldTakeText(makeWorldTake({ preset: "night.first", seed: 1988, line: "F1.03", captions: false }));
    const port = 4500 + Math.floor(Math.random() * 400);
    baseUrl = `http://127.0.0.1:${port}/`;
    srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
    browser = await chromium.launch({
      headless: true,
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-gpu-vsync",
        "--disable-frame-rate-limit",
        "--force-color-profile=srgb",
        "--force-device-scale-factor=1",
      ],
    });
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(baseUrl);
        if (r.ok) break;
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }, 60_000);

  afterAll(async () => {
    if (browser) await browser.close();
    try {
      if (srv?.pid) process.kill(-srv.pid);
    } catch {
      // gone
    }
  });

  async function read(tier: Tier): Promise<Read> {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    try {
      await page.goto(`${baseUrl}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&dart=0&width=64&height=48`, { waitUntil: "domcontentloaded" });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 90_000 });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await page.evaluate(() => (window as any).vrPoker.ready);
      const px: number[] = await page.evaluate(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async ({ seatEye, w, h, box, tkText }: any) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const v = (window as any).vrPoker;
          v.setCaptions(false);
          await v.loadTake(tkText);
          v.setFormat(64, 48);
          await v.frame(124);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let root = (window as any).vrPokerWorld?.lights?.group;
          while (root && root.parent) root = root.parent;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);
          const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
          const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
          const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
          v.setFormat(w, h);
          v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], 26.3);
          await v.frame(124);
          const pngUrl = await v.png();
          const img = new Image();
          await new Promise<void>((res, rej) => {
            img.onload = () => res();
            img.onerror = rej;
            img.src = pngUrl;
          });
          const cv = document.createElement("canvas");
          cv.width = w;
          cv.height = h;
          const ctx = cv.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          return Array.from(ctx.getImageData(box.x0, box.y0, box.x1 - box.x0 + 1, box.y1 - box.y0 + 1).data);
        },
        { seatEye: SEAT_EYE, w: W, h: H, box: BOX, tkText: takeText },
      );
      const bw = BOX.x1 - BOX.x0 + 1;
      const bh = BOX.y1 - BOX.y0 + 1;
      expect(px.length, `${tier}: the box's bytes`).toBe(bw * bh * 4);
      const darkAt = new Uint8Array(bw * bh);
      let dark = 0;
      let least = 255;
      for (let i = 0; i < bw * bh; i++) {
        const luma = 0.2126 * px[i * 4]! + 0.7152 * px[i * 4 + 1]! + 0.0722 * px[i * 4 + 2]!;
        if (luma < least) least = luma;
        if (luma < DARK_UNDER) {
          darkAt[i] = 1;
          dark++;
        }
      }
      // the pieces of the dark px (joined by side or corner), for the row's words
      const seen = new Uint8Array(bw * bh);
      const pieces: string[] = [];
      for (let i = 0; i < bw * bh; i++) {
        if (!darkAt[i] || seen[i]) continue;
        const stack = [i];
        seen[i] = 1;
        let n = 0;
        let x0 = bw, x1 = -1, y0 = bh, y1 = -1;
        while (stack.length) {
          const k = stack.pop()!;
          const x = k % bw;
          const y = (k - x) / bw;
          n++;
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= bw || yy >= bh) continue;
            const q = yy * bw + xx;
            if (darkAt[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
          }
        }
        pieces.push(`${n} px x ${BOX.x0 + x0} to ${BOX.x0 + x1} y ${BOX.y0 + y0} to ${BOX.y0 + y1}`);
      }
      const got = { dark, least, pieces: pieces.join("; ") };
      console.log(`B4611_COLLAR_FOLD_DARK ${tier}: ${dark} px under luma ${DARK_UNDER} in the box x ${BOX.x0} to ${BOX.x1}, y ${BOX.y0} to ${BOX.y1}; least luma ${least.toFixed(1)}${pieces.length ? `; pieces: ${got.pieces}` : ""}`);
      return got;
    } finally {
      await page.close();
    }
  }

  // EXPECTED FAIL BY NAME (the lead's ruling B4611): "rough collar, dark px at the wings' fold under the chin:
  // stored normals" (m335 row 4). 36 px on 49c6e2735 in three pieces: 21 px x 209 to 218 y 301 to 311; 10 px
  // x 253 to 257 y 308 to 310; 5 px x 250 to 253 y 312 to 313; least luma 11.8. No mend before sheet m354's
  // answers and the lead's word. When the wings' normals are mended this row turns red as an expected fail
  // that passes: take the mark off then, in the commit of the mend.
  it.fails(
    "B4611, expected red by name (rough collar, dark px at the wings' fold under the chin: stored normals): rough: at most 0 px under luma 40 in the box x 209 to 257, y 301 to 313",
    async () => {
      const got = await read("rough");
      expect(got.dark, `rough: ${got.dark} px under luma ${DARK_UNDER} (${got.pieces}); least luma ${got.least.toFixed(1)}`).toBeLessThanOrEqual(DARK_AT_MOST);
    },
    180_000,
  );

  it(
    "film: at most 0 px under luma 40 in the box x 209 to 257, y 301 to 313",
    async () => {
      const got = await read("film");
      expect(got.dark, `film: ${got.dark} px under luma ${DARK_UNDER} (${got.pieces}); least luma ${got.least.toFixed(1)}`).toBeLessThanOrEqual(DARK_AT_MOST);
    },
    180_000,
  );
});
