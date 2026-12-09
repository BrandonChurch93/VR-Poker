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
  shiftedCigarBot: number[];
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
              const tgt: [number, number, number] = [mid[0], mid[1] - 0.04, mid[2]];
              v.setCamera(seatEye, tgt, fov);
              await v.frame(124);
              root.updateMatrixWorld(true);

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

              // B4966: take the cigar barrel's bottom directly from the cigar mesh's own projected
              // lower edge at each fixed column rather than scanning from a fixed y=350 (where a
              // lowered cigar places its lit upper half lum >= 60 at y=350).
              const sub = (a: readonly number[], b: readonly number[]) => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
              const cross = (a: readonly number[], b: readonly number[]) => [
                a[1]! * b[2]! - a[2]! * b[1]!,
                a[2]! * b[0]! - a[0]! * b[2]!,
                a[0]! * b[1]! - a[1]! * b[0]!,
              ];
              const dot = (a: readonly number[], b: readonly number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
              const norm = (a: readonly number[]) => {
                const l = Math.hypot(a[0]!, a[1]!, a[2]!);
                return [a[0]! / l, a[1]! / l, a[2]! / l];
              };
              const fwd = norm(sub(tgt, seatEye));
              const right = norm(cross(fwd, [0, 1, 0]));
              const up = cross(right, fwd);
              const f = 1 / Math.tan((fov * Math.PI) / 360);
              const aspect = w / h;
              const project = (p: readonly number[]): [number, number] => {
                const d = sub(p, seatEye);
                const cx = dot(d, right);
                const cy = dot(d, up);
                const cz = dot(d, fwd);
                const ndcX = (cx * f) / aspect / cz;
                const ndcY = (cy * f) / cz;
                return [(ndcX * 0.5 + 0.5) * w, (0.5 - ndcY * 0.5) * h];
              };

              const cigarObj = mount.getObjectByName("cigar");
              if (!cigarObj) throw new Error("Sal cigar node not found");
              const measureBarrelBots = (dyWorld = 0): number[] => {
                const bots = cols.map(() => -1);
                cigarObj.traverse((o: any) => {
                  if (!o.isMesh) return;
                  const geom = o.geometry;
                  const pos = geom.attributes.position;
                  const idx = geom.index;
                  const m = o.matrixWorld.elements;
                  const xf = (i: number) => {
                    const x = pos.getX(i);
                    const y = pos.getY(i);
                    const z = pos.getZ(i);
                    return [
                      m[0] * x + m[4] * y + m[8] * z + m[12],
                      m[1] * x + m[5] * y + m[9] * z + m[13] + dyWorld,
                      m[2] * x + m[6] * y + m[10] * z + m[14],
                    ];
                  };
                  const triCount = idx ? idx.count / 3 : pos.count / 3;
                  for (let t = 0; t < triCount; t++) {
                    const i0 = idx ? idx.getX(t * 3) : t * 3;
                    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
                    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
                    const p0 = project(xf(i0));
                    const p1 = project(xf(i1));
                    const p2 = project(xf(i2));
                    const minX = Math.min(p0[0], p1[0], p2[0]);
                    const maxX = Math.max(p0[0], p1[0], p2[0]);
                    for (let ci = 0; ci < cols.length; ci++) {
                      const x = cols[ci]! + 0.5;
                      if (x < minX || x > maxX) continue;
                      const edges: Array<[[number, number], [number, number]]> = [
                        [p0, p1],
                        [p1, p2],
                        [p2, p0],
                      ];
                      for (const [a, b] of edges) {
                        if ((a[0] <= x && b[0] >= x) || (b[0] <= x && a[0] >= x)) {
                          const dx = b[0] - a[0];
                          const y =
                            Math.abs(dx) < 1e-9 ? Math.max(a[1], b[1]) : a[1] + ((x - a[0]) / dx) * (b[1] - a[1]);
                          if (y > bots[ci]!) bots[ci] = y;
                        }
                      }
                    }
                  }
                });
                return bots.map((v) => (v >= 0 ? Math.floor(v) : -1));
              };

              const barrelBots = measureBarrelBots(0);
              // B4966 eyes-open check: move the cigar +30 mm up by hand in the test's own scene and
              // verify its lower edge reads outside [360, 376].
              const shiftedCigarBot = measureBarrelBots(0.03);

              const out: CigarGapCol[] = [];
              for (let ci = 0; ci < cols.length; ci++) {
                const x = cols[ci]!;
                const cb = barrelBots[ci]!;
                let lipTop: number | null = null;
                if (cb >= 0) {
                  for (let y = cb + 1; y < 410; y++) {
                    const idx = (y * w + x) * 4;
                    const r = data[idx]!;
                    const g = data[idx + 1]!;
                    const b = data[idx + 2]!;
                    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                    if (lum >= 60) {
                      lipTop = y;
                      break;
                    }
                  }
                }
                const lt = lipTop ?? 410;
                out.push({ x, cigarBot: cb, lipTop: lt, gapPx: cb >= 0 ? Math.max(0, lt - cb - 1) : 410 });
              }
              const meanGapPx = out.reduce((s, col) => s + col.gapPx, 0) / out.length;
              const maxGapPx = Math.max(...out.map((col) => col.gapPx));
              return { cols: out, meanGapPx, maxGapPx, shiftedCigarBot };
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
        // B4966 eyes-open check: shifting the cigar upward by 30 mm moves its lower edge outside [360, 376].
        for (let i = 0; i < COLS.length; i++) {
          const sb = read.shiftedCigarBot[i]!;
          expect(sb, `tier=${tier} x=${COLS[i]} shiftedCigarBot=${sb} must fall outside [360, 376]`).toBeLessThan(360);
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
