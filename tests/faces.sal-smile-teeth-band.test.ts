// B3212 (3) (m126 ruling, Sal's smile Kind A: mouthSmile 0.90, jawOpen 0.24, mouthUpperUp 0.20):
// At full smile weight (body.smile = 1) on both tiers (rough and film) at 640x480 @ 13.3 deg:
// 1. Upper teeth's band height over pupils' distance >= 0.071
//    (red on landed S3: 0.0688 rough / 0.0685 film; passing on Kind A: 0.0749 rough / 0.0725 film).
// 2. Upper teeth's share of the mouth opening (teethPx / (teethPx + darkMouthPx)) >= 0.275
//    (red on landed S3 jawOpen 0.43: 0.2438 rough / 0.2528 film; passing on Kind A jawOpen 0.24 + upperUp 0.20: 0.3052 rough / 0.2890 film).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces";
import { worldWith } from "./faces.helpers";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const W = 640;
const H = 480;
const SEAT_EYE: [number, number, number] = [0, 1.25, 0.898];
const MIN_TEETH_OVER_PUPILS = 0.071;
const MIN_TEETH_SHARE = 0.275;

describe("B3212 (3) / m126: Sal smile Kind A upper-teeth band & opening share (640x480 @ 13.3 deg, both tiers)", () => {
  it("keeps upper-teeth band >= 0.071 of pupils' distance and >= 0.275 of mouth opening on rough and film", async () => {
    const world = worldWith(1988, "Sal", null, 0);
    const face = faceAt({ man: "Sal", world, tick: 120, config, body: { smile: 1 } });
    const smileShapes = face.shapes;

    const site = await frozenSite();
    const served = await serveDirs([site.dir, site.publicDir]);
    const { browser, page } = await launch({ width: W, height: H });
    const results: Record<
      string,
      { meanTeethPx: number; pupilDistPx: number; ratio: number; teethShare: number; darkPx: number; teethPx: number }
    > = {};
    try {
      await page.setViewportSize({ width: W, height: H });
      for (const tier of ["rough", "film"] as const) {
        await page.goto(
          `${served.address}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&width=${W}&height=${H}`,
          { waitUntil: "domcontentloaded" },
        );
        await page.waitForFunction(
          () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
          null,
          { timeout: 90000 },
        );
        results[tier] = await page.evaluate(
          async ({ seatEye, w, h, shapes }: { seatEye: [number, number, number]; w: number; h: number; shapes: Record<string, number> }) => {
            const v = (window as unknown as { vrPoker: any }).vrPoker;
            await v.ready;
            v.setFormat(w, h);
            v.setCaptions(false);
            const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
            await v.loadTake(tk.text);
            await v.frame(10);

            let root = (window as unknown as { vrPokerWorld?: any }).vrPokerWorld?.lights?.group;
            while (root && root.parent) root = root.parent;
            root.updateMatrixWorld(true);
            const mount = root.getObjectByName("sal_head_mount");
            let headMesh: any = null;
            mount.traverse((o: any) => {
              if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) headMesh = o;
            });
            const dict = headMesh.morphTargetDictionary;
            const orig = headMesh.onBeforeRender;
            headMesh.onBeforeRender = function (...args: unknown[]) {
              for (let i = 0; i < headMesh.morphTargetInfluences.length; i++) headMesh.morphTargetInfluences[i] = 0;
              for (const [k, val] of Object.entries(shapes)) {
                const idx = dict[k];
                if (idx !== undefined) headMesh.morphTargetInfluences[idx] = val as number;
              }
              if (typeof orig === "function") return orig.apply(this, args);
            };

            const ballL = mount.getObjectByName("eyeball_L");
            const ballR = mount.getObjectByName("eyeball_R");
            const eL = ballL.matrixWorld.elements;
            const eR = ballR.matrixWorld.elements;
            const sMid: [number, number, number] = [
              (eL[12] + eR[12]) * 0.5,
              (eL[13] + eR[13]) * 0.5,
              (eL[14] + eR[14]) * 0.5,
            ];
            v.setCamera(seatEye, [sMid[0], sMid[1] - 0.04, sMid[2]], 13.3);
            await v.frame(10);

            const cam = v.camera?.() ?? (window as unknown as { vrPokerWorld?: any }).vrPokerWorld?.camera;
            let pupilDistPx = 152;
            if (cam) {
              cam.updateMatrixWorld(true);
              const mvp = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse);
              const proj = (x: number, y: number, z: number) => {
                const p = cam.position.clone().set(x, y, z).applyMatrix4(mvp);
                return [(p.x * 0.5 + 0.5) * w, (-p.y * 0.5 + 0.5) * h] as const;
              };
              const pL = proj(eL[12], eL[13], eL[14]);
              const pR = proj(eR[12], eR[13], eR[14]);
              pupilDistPx = Math.hypot(pL[0] - pR[0], pL[1] - pR[1]);
            }

            const dataUrl: string = v.png();
            const img = await new Promise<HTMLImageElement>((res, rej) => {
              const el = new Image();
              el.onload = () => res(el);
              el.onerror = rej;
              el.src = dataUrl;
            });
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0, w, h);
            const data = ctx.getImageData(0, 0, w, h).data;

            const x0 = 260;
            const x1 = 350;
            const y0 = 315;
            const y1 = 395;
            let teethPx = 0;
            let darkPx = 0;
            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const idx = (y * w + x) * 4;
                const r = data[idx]!;
                const g = data[idx + 1]!;
                const b = data[idx + 2]!;
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                const br = b / Math.max(r, 1);
                const gr = g / Math.max(r, 1);
                if (lum < 25) darkPx++;
                else if (lum > 110 && br > 0.58 && gr > 0.72) teethPx++;
              }
            }
            const meanTeethPx = teethPx / (x1 - x0);
            const ratio = meanTeethPx / Math.max(pupilDistPx, 1);
            const teethShare = teethPx / Math.max(teethPx + darkPx, 1);
            return {
              meanTeethPx: Number(meanTeethPx.toFixed(2)),
              pupilDistPx: Number(pupilDistPx.toFixed(1)),
              ratio: Number(ratio.toFixed(4)),
              teethShare: Number(teethShare.toFixed(4)),
              darkPx,
              teethPx,
            };
          },
          { seatEye: SEAT_EYE, w: W, h: H, shapes: smileShapes },
        );
        console.log(
          `MEASURED B3212 (3) Sal ${tier} smile: upperTeeth=${results[tier]!.meanTeethPx} px, pupilDist=${results[tier]!.pupilDistPx} px, ratio=${results[tier]!.ratio} (>=${MIN_TEETH_OVER_PUPILS}), teethShare=${results[tier]!.teethShare} (>=${MIN_TEETH_SHARE})`,
        );
      }
    } finally {
      await browser.close();
      await served.close();
    }
    expect(results.rough!.ratio, "Sal rough smile upper-teeth / pupils' distance").toBeGreaterThanOrEqual(MIN_TEETH_OVER_PUPILS);
    expect(results.film!.ratio, "Sal film smile upper-teeth / pupils' distance").toBeGreaterThanOrEqual(MIN_TEETH_OVER_PUPILS);
    expect(results.rough!.teethShare, "Sal rough smile upper-teeth share of opening").toBeGreaterThanOrEqual(MIN_TEETH_SHARE);
    expect(results.film!.teethShare, "Sal film smile upper-teeth share of opening").toBeGreaterThanOrEqual(MIN_TEETH_SHARE);
  }, 180000);
});
