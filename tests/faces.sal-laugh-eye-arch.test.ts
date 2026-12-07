// B2554 (Dec 7, 2026): Sal's laugh-peak eye opening shape on both tiers at s44's close camera
// (640x480, 13.3 deg upright from seat eye [0, 1.25, 0.898], F1.03 peak frame 124 / tick 248):
// - Arch's share (arch / (arch + sag), ends taken at 12% and 88% of opening width): first bar >= 0.65
//   (copy F1: 0.86 and 0.76; shipped B as it stands: ~0.35..0.49).
// - Lower edge's sag over width (sag / width): copy F1 0.03..0.04 (bar <= 0.05).
// - Bright core (pale-ball highlight inside iris) kept whole: >= 18 px per eye on film, >= 12 px on rough.
// Unmet shape bars are written as it.fails (B2554 / B2555, owed by Sal's head builder for the lower-lid shapes).
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const W = 640;
const H = 480;
const FOV_DEG = 13.3;
const SEAT_EYE: [number, number, number] = [0, 1.25, 0.898];

type EyeArchRead = {
  width: number;
  arch: number;
  sag: number;
  archShare: number;
  sagOverWidth: number;
  brightCorePx: number;
};

type TierArchResult = {
  eyeR: EyeArchRead; // Sal's right eye (viewer-left)
  eyeL: EyeArchRead; // Sal's left eye (viewer-right)
};

describe("B2554: Sal laugh-peak eye opening arch share, lower-lid sag/width, and bright core (640x480 @ 13.3 deg)", () => {
  for (const tier of ["film", "rough"] as const) {
    describe(tier, () => {
      let read!: TierArchResult;

      beforeAll(async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: W, height: H });
        try {
          await page.setViewportSize({ width: W, height: H });
          await page.goto(
            `${served.address}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&width=${W}&height=${H}`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), null, {
            timeout: 90000,
          });

          read = await page.evaluate(
            async ({ seatEye, fov, w, h }: { seatEye: [number, number, number]; fov: number; w: number; h: number }) => {
              /* eslint-disable @typescript-eslint/no-explicit-any */
              const v = (window as any).vrPoker;
              await v.ready;
              v.setFormat(w, h);
              v.setCaptions(false);
              const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
              await v.loadTake(tk.text);
              await v.frame(124);

              let root = (window as any).vrPokerWorld?.lights?.group;
              while (root && root.parent) root = root.parent;
              const mount = root.getObjectByName("sal_head_mount");
              root.updateMatrixWorld(true);
              const ballL = mount.getObjectByName("eyeball_L");
              const ballR = mount.getObjectByName("eyeball_R");
              const eL = ballL.matrixWorld.elements;
              const eR = ballR.matrixWorld.elements;
              const mid: [number, number, number] = [
                (eL[12] + eR[12]) * 0.5,
                (eL[13] + eR[13]) * 0.5,
                (eL[14] + eR[14]) * 0.5,
              ];
              v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], fov);
              await v.frame(124);

              const pngUrl: string = v.png();
              const img = new Image();
              img.src = pngUrl;
              await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = (e) => reject(e);
              });
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const ctx = c.getContext("2d")!;
              ctx.drawImage(img, 0, 0);
              const data = ctx.getImageData(0, 0, w, h).data;

              const measureBox = (x0: number, x1: number, y0: number, y1: number): EyeArchRead => {
                const bw = x1 - x0;
                const bh = y1 - y0;
                const scleraPb = new Uint8Array(bw * bh);
                const dark = new Uint8Array(bw * bh);
                const pb = new Uint8Array(bw * bh);
                for (let y = 0; y < bh; y++) {
                  for (let x = 0; x < bw; x++) {
                    const idx = ((y0 + y) * w + (x0 + x)) * 4;
                    const r = data[idx]!;
                    const g = data[idx + 1]!;
                    const b = data[idx + 2]!;
                    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                    const br = b / Math.max(r, 1);
                    const isSclera = br > 0.5 && lum > 165;
                    const isPb = br > 0.62 && lum > 105;
                    const isDark = lum < 85;
                    const pos = y * bw + x;
                    if (isPb) pb[pos] = 1;
                    if (isSclera || isPb) scleraPb[pos] = 1;
                    if (isDark) dark[pos] = 1;
                  }
                }
                // Restrict dark iris pixels to the vertical band of sclera/pale-ball so brow shadow cannot bridge in
                let spMinY = bh;
                let spMaxY = -1;
                for (let y = 0; y < bh; y++) {
                  for (let x = 0; x < bw; x++) {
                    if (scleraPb[y * bw + x]) {
                      if (y < spMinY) spMinY = y;
                      if (y > spMaxY) spMaxY = y;
                    }
                  }
                }
                const raw = new Uint8Array(bw * bh);
                for (let y = 0; y < bh; y++) {
                  const inBand = y >= spMinY - 1 && y <= spMaxY + 2;
                  for (let x = 0; x < bw; x++) {
                    const pos = y * bw + x;
                    if (scleraPb[pos] || (inBand && dark[pos])) raw[pos] = 1;
                  }
                }
                // 1-px dilation for connected component across 1-px anti-aliased iris rim
                const dil = new Uint8Array(bw * bh);
                for (let y = 0; y < bh; y++) {
                  for (let x = 0; x < bw; x++) {
                    if (!raw[y * bw + x]) continue;
                    for (let dy = -1; dy <= 1; dy++) {
                      const ny = y + dy;
                      if (ny < 0 || ny >= bh) continue;
                      for (let dx = -1; dx <= 1; dx++) {
                        const nx = x + dx;
                        if (nx >= 0 && nx < bw) dil[ny * bw + nx] = 1;
                      }
                    }
                  }
                }
                // Seed nearest raw pixel to box center
                const cy = bh >> 1;
                const cx = bw >> 1;
                let bestIdx = -1;
                let bestD2 = Infinity;
                for (let y = 0; y < bh; y++) {
                  for (let x = 0; x < bw; x++) {
                    if (!raw[y * bw + x]) continue;
                    const d2 = (y - cy) * (y - cy) + (x - cx) * (x - cx);
                    if (d2 < bestD2) {
                      bestD2 = d2;
                      bestIdx = y * bw + x;
                    }
                  }
                }
                if (bestIdx < 0) return { width: 0, arch: 0, sag: 0, archShare: 0, sagOverWidth: 0, brightCorePx: 0 };
                const vis = new Uint8Array(bw * bh);
                const queue: number[] = [bestIdx];
                vis[bestIdx] = 1;
                for (let head = 0; head < queue.length; head++) {
                  const cur = queue[head]!;
                  const y = Math.floor(cur / bw);
                  const x = cur - y * bw;
                  const nbrs = [
                    y > 0 ? cur - bw : -1,
                    y + 1 < bh ? cur + bw : -1,
                    x > 0 ? cur - 1 : -1,
                    x + 1 < bw ? cur + 1 : -1,
                  ];
                  for (const nb of nbrs) {
                    if (nb >= 0 && dil[nb] && !vis[nb]) {
                      vis[nb] = 1;
                      queue.push(nb);
                    }
                  }
                }
                let xMin = bw;
                let xMax = -1;
                const colTop = new Int32Array(bw).fill(bh);
                const colBot = new Int32Array(bw).fill(-1);
                let brightCorePx = 0;
                for (let y = 0; y < bh; y++) {
                  for (let x = 0; x < bw; x++) {
                    const pos = y * bw + x;
                    if (!vis[pos] || !raw[pos]) continue;
                    if (pb[pos]) brightCorePx++;
                    if (x < xMin) xMin = x;
                    if (x > xMax) xMax = x;
                    if (y < colTop[x]!) colTop[x] = y;
                    if (y > colBot[x]!) colBot[x] = y;
                  }
                }
                if (xMax < xMin) return { width: 0, arch: 0, sag: 0, archShare: 0, sagOverWidth: 0, brightCorePx };
                const width = xMax - xMin + 1;
                const x12 = xMin + Math.round(0.12 * (width - 1));
                const x88 = xMin + Math.round(0.88 * (width - 1));
                if (colBot[x12]! < 0 || colBot[x88]! < 0) {
                  return { width, arch: 0, sag: 0, archShare: 0, sagOverWidth: 0, brightCorePx };
                }
                const top12 = colTop[x12]!;
                const bot12 = colBot[x12]!;
                const top88 = colTop[x88]!;
                const bot88 = colBot[x88]!;
                let arch = 0;
                let sag = 0;
                for (let x = x12; x <= x88; x++) {
                  if (colBot[x]! < 0) continue;
                  const t = (x - x12) / Math.max(x88 - x12, 1);
                  const topChord = top12 + t * (top88 - top12);
                  const botChord = bot12 + t * (bot88 - bot12);
                  arch = Math.max(arch, topChord - colTop[x]!);
                  sag = Math.max(sag, colBot[x]! - botChord);
                }
                const archShare = arch + sag > 0 ? arch / (arch + sag) : 0;
                return {
                  width,
                  arch,
                  sag,
                  archShare,
                  sagOverWidth: sag / Math.max(width, 1),
                  brightCorePx,
                };
              };

              return {
                eyeR: measureBox(190, 285, 155, 210),
                eyeL: measureBox(355, 455, 155, 210),
              };
            },
            { seatEye: SEAT_EYE, fov: FOV_DEG, w: W, h: H },
          );
          console.log(
            `faces: Sal ${tier} laugh peak (F1.03 f124): ` +
              `eyeR(share=${read.eyeR.archShare.toFixed(3)}, arch=${read.eyeR.arch.toFixed(1)}, sag=${read.eyeR.sag.toFixed(1)}, sag/w=${read.eyeR.sagOverWidth.toFixed(3)}, core=${read.eyeR.brightCorePx}px) ` +
              `eyeL(share=${read.eyeL.archShare.toFixed(3)}, arch=${read.eyeL.arch.toFixed(1)}, sag=${read.eyeL.sag.toFixed(1)}, sag/w=${read.eyeL.sagOverWidth.toFixed(3)}, core=${read.eyeL.brightCorePx}px)`,
          );
        } finally {
          await browser.close();
          await served.close();
        }
      }, 180000);

      // B2554: Unmet bar on shipped B (film 0.372 / 0.479, sag/w 0.086 / 0.092; rough 0.311 / 0.298, sag/w 0.058 / 0.059).
      // Weights alone cannot reach >= 0.65; owed by Sal's head builder (B2555) for the lower-lid shapes.
      it.fails("arch share >= 0.65 and lower-lid sag/width <= 0.05 on both eyes", () => {
        expect(read.eyeR.archShare, `${tier} eyeR archShare`).toBeGreaterThanOrEqual(0.65);
        expect(read.eyeL.archShare, `${tier} eyeL archShare`).toBeGreaterThanOrEqual(0.65);
        expect(read.eyeR.sagOverWidth, `${tier} eyeR sag/w`).toBeLessThanOrEqual(0.05);
        expect(read.eyeL.sagOverWidth, `${tier} eyeL sag/w`).toBeLessThanOrEqual(0.05);
      });

      it("bright core inside the iris is kept whole (not cut by the lower lid)", () => {
        const minCore = tier === "film" ? 18 : 12;
        expect(read.eyeR.brightCorePx, `${tier} eyeR brightCorePx`).toBeGreaterThanOrEqual(minCore);
        expect(read.eyeL.brightCorePx, `${tier} eyeL brightCorePx`).toBeGreaterThanOrEqual(minCore);
      });
    });
  }
});
