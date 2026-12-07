// B2486 (4)(a): Row-first contract for Sal's under-eye pale stripe over the red-brown cheek band.
// On v46 both blind readers found a hard-edged pale stripe under each eye with a 40..71 lum fall
// below the stripe's crest (against F1's copy span of 12..30 lum).
// Fails first on 0bcf97f84 across both tiers (rough & film), rest & laugh peak, close (13.3 deg) & seat (70 deg).
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

// Max allowed fall below the under-eye stripe crest onto the cheek band below it (B2510 (2): <= 24 rest, <= 32 laugh).
const MAX_STRIPE_FALL_LUM_REST = 24;
const MAX_STRIPE_FALL_LUM_LAUGH = 32;
// B2543 + B2560: Laugh peak upper lip must stay lit relative to the cheeks beside it (no dark moustache slab).
const MIN_UPPER_LIP_TO_CHEEK = 0.78;

// Render at 640x360 (16:9) so both rough and film finish comfortably inside timeout.
const W_CAP = 640;
const H_CAP = 360;

describe("B2486 (4)(a) Sal under-eye stripe fall within F1 copy span (both tiers, rest & laugh, 13.3 & 70 deg)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Sal's under-eye crest-to-cheek fall within bars and laugh upper-lip ratio >= ${MIN_UPPER_LIP_TO_CHEEK} on ${tier}`,
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: W_CAP, height: H_CAP });
        try {
          await page.route(
            "**/audio/*/voice/*.json",
            async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
              await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify(PEAK_SOUND),
              });
            },
          );
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W_CAP}&h=${H_CAP}`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

          const results = await page.evaluate(async () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;

            const measureProfile = async (
              expr: "rest" | "laugh",
              fov: 13.3 | 70,
              // Boxes specified in 1280x720 reference coordinates, scaled to canvas size.
              refBoxL: [number, number, number, number],
              refBoxR: [number, number, number, number],
              crestFrac: number,
            ) => {
              w.tick = baseTick + 60;
              w.talk.speaking.length = 0;
              const m = w.men.Sal;
              m.lineId = null;
              m.lastLineId = null;
              m.lineSince = 0;
              m.lineUntil = 0;
              m.action = "idle";
              m.actionSince = 0;
              m.actionUntil = 0;
              m.temper = 0;
              m.tells = [];
              if (expr === "laugh") {
                const endTick = baseTick + 240;
                w.talk.speaking.push({
                  lineId: "F1.03",
                  speaker: "Sal",
                  what: "cue",
                  startTick: baseTick,
                  endTick,
                  cutTick: null,
                  momentId: null,
                });
                m.lineId = "F1.03";
                m.lastLineId = "F1.03";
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
              if (fov < 20) api.setCamera(SEAT_EYE, [0.0, 1.29, -0.88], fov);
              else api.setCamera(SEAT_EYE, [0.0, 1.08, -0.55], fov);

              const dataUrl: string = await api.still("eyes");
              const img = new Image();
              await new Promise<void>((res, rej) => {
                img.onload = () => res();
                img.onerror = (e) => rej(e);
                img.src = dataUrl;
              });
              const c = document.createElement("canvas");
              c.width = img.width;
              c.height = img.height;
              const ctx = c.getContext("2d")!;
              ctx.drawImage(img, 0, 0);
              const sx = img.width / 1280;
              const sy = img.height / 720;

              const readFall = (refBox: [number, number, number, number]) => {
                const x0 = Math.round(refBox[0] * sx);
                const y0 = Math.round(refBox[1] * sy);
                const x1 = Math.max(x0 + 2, Math.round(refBox[2] * sx));
                const y1 = Math.max(y0 + 4, Math.round(refBox[3] * sy));
                const W = x1 - x0;
                const H = y1 - y0;
                const d = ctx.getImageData(x0, y0, W, H).data;
                const prof: number[] = [];
                for (let y = 0; y < H; y++) {
                  let s = 0;
                  for (let x = 0; x < W; x++) {
                    const idx = (y * W + x) * 4;
                    s += 0.2126 * d[idx]! + 0.7152 * d[idx + 1]! + 0.0722 * d[idx + 2]!;
                  }
                  prof.push(s / W);
                }
                const crestLim = Math.max(2, Math.round(H * crestFrac));
                let bestI = 0;
                let crest = -1;
                for (let i = 0; i < Math.min(crestLim, H); i++) {
                  if (prof[i]! > crest) {
                    crest = prof[i]!;
                    bestI = i;
                  }
                }
                let trough = 255;
                for (let i = bestI; i < H; i++) {
                  if (prof[i]! < trough) trough = prof[i]!;
                }
                return { crest, trough, fall: crest - trough };
              };

              const readMean = (refBox: [number, number, number, number]) => {
                const x0 = Math.round(refBox[0] * sx);
                const y0 = Math.round(refBox[1] * sy);
                const x1 = Math.max(x0 + 2, Math.round(refBox[2] * sx));
                const y1 = Math.max(y0 + 2, Math.round(refBox[3] * sy));
                const W = x1 - x0;
                const H = y1 - y0;
                const d = ctx.getImageData(x0, y0, W, H).data;
                let s = 0;
                for (let i = 0; i < d.length; i += 4) {
                  s += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
                }
                return s / (W * H);
              };

              const upperLip =
                expr === "laugh" && fov < 20
                  ? (() => {
                      const lip = readMean([545, 455, 735, 505]);
                      const cL = readMean([415, 445, 485, 495]);
                      const cR = readMean([795, 445, 865, 495]);
                      const cheek = 0.5 * (cL + cR);
                      return { lip, cL, cR, cheek, ratio: lip / cheek };
                    })()
                  : null;

              return { expr, fov, L: readFall(refBoxL), R: readFall(refBoxR), upperLip };
            };

            return [
              // 13.3 deg close: below lower eyelid down across the cheek band
              await measureProfile("rest", 13.3, [470, 415, 555, 525], [725, 415, 810, 525], 0.45),
              await measureProfile("laugh", 13.3, [470, 335, 555, 435], [725, 335, 810, 435], 0.45),
              // 70 deg seat: Sal's under-eye crest down onto the cheek band
              await measureProfile("rest", 70, [612, 297, 626, 315], [654, 297, 668, 315], 0.45),
              await measureProfile("laugh", 70, [612, 283, 626, 298], [654, 283, 668, 298], 0.45),
            ];
          });

          for (const r of results) {
            console.log(
              `MEASURED Sal stripe (${tier}, ${r.expr}, ${r.fov} deg): L ${r.L.crest.toFixed(1)}->${r.L.trough.toFixed(1)} (fall ${r.L.fall.toFixed(1)}) | R ${r.R.crest.toFixed(1)}->${r.R.trough.toFixed(1)} (fall ${r.R.fall.toFixed(1)})`,
            );
            if (r.upperLip) {
              console.log(
                `MEASURED Sal laugh upper lip (${tier}): lip=${r.upperLip.lip.toFixed(1)} cheek=${r.upperLip.cheek.toFixed(1)} (L=${r.upperLip.cL.toFixed(1)} R=${r.upperLip.cR.toFixed(1)}) ratio=${r.upperLip.ratio.toFixed(3)}`,
              );
            }
          }
          for (const r of results) {
            const maxFall = r.expr === "rest" ? MAX_STRIPE_FALL_LUM_REST : MAX_STRIPE_FALL_LUM_LAUGH;
            expect(r.L.fall, `${tier} ${r.expr} ${r.fov}deg L fall`).toBeLessThanOrEqual(maxFall);
            expect(r.R.fall, `${tier} ${r.expr} ${r.fov}deg R fall`).toBeLessThanOrEqual(maxFall);
            if (r.upperLip) {
              expect(r.upperLip.ratio, `${tier} laugh upperLip/cheek ratio`).toBeGreaterThanOrEqual(
                MIN_UPPER_LIP_TO_CHEEK,
              );
            }
          }
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close().catch(() => {});
          await served.close().catch(() => {});
        }
      },
      240_000,
    );
  }
});
