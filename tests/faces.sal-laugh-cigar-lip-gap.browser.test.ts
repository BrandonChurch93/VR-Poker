// B4637 (2) (Dec 8, 2026): Sal's lower lip stays up at the cigar during laugh peak on both tiers
// at s44's close camera (640x480, 13.3 deg upright from seat eye [0, 1.25, 0.898], F1.03 peak frame 124 / tick 248).
// Measures the vertical dark mouth-cavity gap (px) directly beneath the brown cigar barrel down to
// the lower lip/teeth at six fixed columns (x = 360, 365, 370, 375, 380, 385).
// Bar (B4637 (2)): no more than the carried recipe's reading plus 1 px on both tiers.
// Carried recipe (597ff2d5) readings:
//   film:  gaps [8, 7, 7, 6, 5, 4] px -> mean 6.17 px (bar <= 7.17 px), max 8 px (bar <= 9 px)
//   rough: gaps [3, 2, 1, 1, 0, 0] px -> mean 1.17 px (bar <= 2.17 px), max 3 px (bar <= 4 px)
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const W = 640;
const H = 480;
const FOV_DEG = 13.3;
const SEAT_EYE: [number, number, number] = [0, 1.25, 0.898];
const COLS = [360, 365, 370, 375, 380, 385] as const;

const CARRIED_BAR = {
  film: { meanMaxPx: 6.17 + 1.0, maxPx: 8 + 1 },
  rough: { meanMaxPx: 1.17 + 1.0, maxPx: 3 + 1 },
} as const;

type CigarGapCol = {
  x: number;
  cigarBot: number;
  lipTop: number;
  gapPx: number;
};

type TierCigarGapResult = {
  cols: CigarGapCol[];
  meanGapPx: number;
  maxGapPx: number;
};

describe("B4637 (2): Sal laugh-peak lower-lip-to-cigar gap (640x480 @ 13.3 deg)", () => {
  for (const tier of ["film", "rough"] as const) {
    describe(tier, () => {
      let read!: TierCigarGapResult;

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
            async ({
              seatEye,
              fov,
              w,
              h,
              cols,
            }: {
              seatEye: [number, number, number];
              fov: number;
              w: number;
              h: number;
              cols: readonly number[];
            }) => {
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

              const raw = await v.png();
              const pngUrl: string = typeof raw === "string" ? raw : raw.dataUrl;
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

              const out: CigarGapCol[] = [];
              for (const x of cols) {
                let cigarBot: number | null = null;
                let lipTop: number | null = null;
                for (let y = 350; y < 410; y++) {
                  const idx = (y * w + x) * 4;
                  const r = data[idx]!;
                  const g = data[idx + 1]!;
                  const b = data[idx + 2]!;
                  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                  const isBright = lum >= 60;
                  const isCavity = !isBright && r >= 24 && r >= 3.6 * Math.max(g, 1);
                  if (cigarBot === null) {
                    if (isCavity || isBright) {
                      cigarBot = y - 1;
                      if (isBright) {
                        lipTop = y;
                        break;
                      }
                    }
                  } else if (isBright) {
                    lipTop = y;
                    break;
                  }
                }
                const cb = cigarBot ?? 350;
                const lt = lipTop ?? 410;
                out.push({ x, cigarBot: cb, lipTop: lt, gapPx: Math.max(0, lt - cb - 1) });
              }
              const meanGapPx = out.reduce((s, col) => s + col.gapPx, 0) / out.length;
              const maxGapPx = Math.max(...out.map((col) => col.gapPx));
              return { cols: out, meanGapPx, maxGapPx };
              /* eslint-enable @typescript-eslint/no-explicit-any */
            },
            { seatEye: SEAT_EYE, fov: FOV_DEG, w: W, h: H, cols: COLS },
          );
        } finally {
          await browser.close();
          await served.close();
        }
      }, 180000);

      it("locks onto the cigar barrel bottom edge at all six fixed columns", () => {
        for (const col of read.cols) {
          expect(col.cigarBot, `tier=${tier} x=${col.x} cigarBot=${col.cigarBot}`).toBeGreaterThanOrEqual(360);
          expect(col.cigarBot, `tier=${tier} x=${col.x} cigarBot=${col.cigarBot}`).toBeLessThanOrEqual(376);
        }
      });

      it("keeps the gap under the cigar within the carried recipe reading plus 1 px", () => {
        const bar = CARRIED_BAR[tier];
        const detail = read.cols.map((c) => `${c.x}:${c.gapPx}`).join(" ");
        expect(
          read.meanGapPx,
          `tier=${tier} mean=${read.meanGapPx.toFixed(2)}px > ${bar.meanMaxPx.toFixed(2)}px (${detail})`,
        ).toBeLessThanOrEqual(bar.meanMaxPx);
        expect(
          read.maxGapPx,
          `tier=${tier} max=${read.maxGapPx}px > ${bar.maxPx}px (${detail})`,
        ).toBeLessThanOrEqual(bar.maxPx);
      });
    });
  }
});
