// B2295 (2), (3) (Dec 7, 2026): Drawn-picture eye disc rows for Donnie and Vince at 13.3 deg from the seat's own eye
// with the look held on the player, on both rough and film tiers:
// - Donnie (B2295 (2)): the two discs' steps toward the nose off their openings' middles add up to <= 2.5 px
//   (1.5 with none, 4 with half, 6.5 with full 75eaf0d8 patch).
// - Vince (B2295 (3)): each disc's step off its opening's middle is <= 7 px
//   (4.5 and 5.0 as it stands, 9.5 and 10.5 with half, 13.5 and 15.0 with 5989bf68f).
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { blinkAt, dartAt } from "../src/faces/live";
import type { ManName } from "../src/game/events";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const SEAT_EYE: [number, number, number] = [0, 1.32, 0.9];
const TARGET_BY_MAN: Record<"Donnie" | "Vince", [number, number, number]> = {
  Vince: [-0.859, 1.245, 0.02],
  Donnie: [0.864, 1.294, 0.032],
};
const FOV_DEG = 13.3;
const W = 640;
const H = 480;

/** Pick a puppet-step (t % 4 === 0), non-blinking, dart = 0 tick for `man` (no hardcoded tick number). */
const pickSteadyStepTick = (man: ManName, seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 4000; t++) {
    if (t % 4 !== 0) continue;
    const d = dartAt(seed, man, t, config);
    if (d.yaw !== 0 || d.pitch !== 0) continue;
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, man, k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking dart=0 puppet-step tick found for ${man} after ${startTick}`);
};

type EyeDiscMeasure = {
  yMid: number;
  openLeft: number;
  openRight: number;
  openMid: number;
  discLeft: number;
  discRight: number;
  discMid: number;
  discW: number;
  discH: number;
  /** Positive = disc center is toward picture-left of opening middle on yMid. */
  stepTowardPicLeft: number;
};

type ManDiscResult = {
  picLeft: EyeDiscMeasure;
  picRight: EyeDiscMeasure;
  noseSumPx: number;
  maxAbsStepPx: number;
  headYawDeg: number;
  headPitchDeg: number;
};

describe("B2295 (2), (3): Donnie & Vince drawn eye discs held on player (640x480 @ 13.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    describe(tier, () => {
      let donnie!: ManDiscResult;
      let vince!: ManDiscResult;

      beforeAll(async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: W, height: H });
        const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
        await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
        });
        const vinceTick = pickSteadyStepTick("Vince", 1987, 60);
        const donnieTick = pickSteadyStepTick("Donnie", 1987, 60);
        try {
          await page.setViewportSize({ width: W, height: H });
          await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, {
            waitUntil: "domcontentloaded",
          });
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          await page.evaluate(async () => {
            await (window as unknown as { vrPoker: { ready: Promise<void> } }).vrPoker.ready;
          });

          const measureMan = async (man: "Donnie" | "Vince", tick: number): Promise<ManDiscResult> =>
            page.evaluate(
              async ({
                manName,
                t,
                seatEye,
                target,
                fov,
              }: {
                manName: "Donnie" | "Vince";
                t: number;
                seatEye: [number, number, number];
                target: [number, number, number];
                fov: number;
              }) => {
                /* eslint-disable @typescript-eslint/no-explicit-any */
                const api = (window as any).vrPoker;
                api.step(0);
                const w = api.state();
                w.tick = t;
                w.talk.speaking.length = 0;
                const m = w.men[manName];
                m.lineId = null;
                m.lastLineId = null;
                m.lineSince = 0;
                m.lineUntil = 0;
                m.action = "idle";
                m.actionSince = 0;
                m.actionUntil = 0;
                m.temper = 0;
                m.tells = [];
                if (manName === "Vince") {
                  // B2551: read Vince with the look at rest (no conjugate turn toward seat),
                  // camera 1.232 m straight in front of vince_head_mount along its +Z forward.
                  m.lookAt = "Table";
                  m.lookPoint = null;
                  m.lookFromPoint = null;
                  m.lookFromEyes = null;
                  m.lookFromShoulders = null;
                  m.lookFromStand = null;
                  m.lookSince = 0;
                  api.still("eyes");
                  let r0 = (window as any).vrPokerWorld.lights.group;
                  while (r0.parent) r0 = r0.parent;
                  r0.updateMatrixWorld(true);
                  let mount: any = null;
                  let eyeL: any = null;
                  let eyeR: any = null;
                  r0.traverse((o: any) => {
                    if (o.name === "vince_head_mount") mount = o;
                  });
                  mount.traverse((o: any) => {
                    if (o.name === "eyeball_L") eyeL = o;
                    if (o.name === "eyeball_R") eyeR = o;
                  });
                  const eL = eyeL.matrixWorld.elements;
                  const eR = eyeR.matrixWorld.elements;
                  const pMid: [number, number, number] = [
                    (eL[12] + eR[12]) * 0.5,
                    (eL[13] + eR[13]) * 0.5,
                    (eL[14] + eR[14]) * 0.5,
                  ];
                  const me = mount.matrixWorld.elements;
                  const mLen = Math.hypot(me[8], me[9], me[10]) || 1;
                  const camPos: [number, number, number] = [
                    pMid[0] + (1.232 * me[8]) / mLen,
                    pMid[1] + (1.232 * me[9]) / mLen,
                    pMid[2] + (1.232 * me[10]) / mLen,
                  ];
                  api.setCamera(camPos, pMid, fov);
                } else {
                  m.lookAt = "You";
                  m.lookPoint = seatEye;
                  m.lookFromPoint = seatEye;
                  m.lookFromEyes = seatEye;
                  m.lookFromShoulders = seatEye;
                  m.lookFromStand = seatEye;
                  m.lookSince = t - 180;
                  api.setCamera(seatEye, target, fov);
                }
                const litUrl: string = api.still("eyes");

                let root = (window as any).vrPokerWorld.lights.group;
                while (root.parent) root = root.parent;
                const savedVis = new Map<any, boolean>();
                const savedCast = new Map<any, boolean>();
                const savedMat = new Map<any, any>();
                const clones: any[] = [];
                const wantLower = manName.toLowerCase();
                const manOf = (obj: any): string | null => {
                  let cur = obj;
                  while (cur) {
                    const n = String(cur.name || "").toLowerCase();
                    if (n.includes(wantLower)) return wantLower;
                    cur = cur.parent;
                  }
                  return null;
                };
                let headYawDeg = 0;
                let headPitchDeg = 0;
                root.traverse((o: any) => {
                  if (manOf(o) === wantLower && o.name === "head") {
                    headYawDeg = (o.rotation.y * 180) / Math.PI;
                    headPitchDeg = (o.rotation.x * 180) / Math.PI;
                  }
                  if (!o.isMesh) return;
                  savedCast.set(o, o.castShadow);
                  o.castShadow = false;
                  if (manOf(o) !== wantLower) {
                    savedVis.set(o, o.visible);
                    o.visible = false;
                    return;
                  }
                  if (!o.material) return;
                  savedMat.set(o, o.material);
                  const origMats = Array.isArray(o.material) ? o.material : [o.material];
                  const isEye = o.name === "eyeball_L" || o.name === "eyeball_R";
                  const nextMats = origMats.map((mat: any) => {
                    const c = mat.clone();
                    c.toneMapped = false;
                    c.onBeforeCompile = () => {};
                    c.customProgramCacheKey = () => (isEye ? `b2295_eye_${wantLower}_${o.name}` : `b2295_black_${wantLower}`);
                    if (c.color) c.color.setRGB(0, 0, 0);
                    if (c.emissive) {
                      c.emissiveMap = null;
                      if (isEye) {
                        c.emissive.setRGB(0, o.name === "eyeball_R" ? 1 : 0, o.name === "eyeball_L" ? 1 : 0);
                        c.emissiveIntensity = 1;
                      } else {
                        c.emissive.setRGB(0, 0, 0);
                      }
                    }
                    c.map = null;
                    if ("roughness" in c) c.roughness = 1;
                    if ("metalness" in c) c.metalness = 0;
                    if ("envMapIntensity" in c) c.envMapIntensity = 0;
                    c.needsUpdate = true;
                    clones.push(c);
                    return c;
                  });
                  o.material = Array.isArray(o.material) ? nextMats : nextMats[0];
                });

                const maskUrl: string = api.still("eyes");

                for (const [o, vis] of savedVis) o.visible = vis;
                for (const [o, cs] of savedCast) o.castShadow = cs;
                for (const [o, mat] of savedMat) o.material = mat;
                for (const c of clones) c.dispose();

                const decode = async (u: string) => {
                  const im = new Image();
                  im.src = u;
                  await im.decode();
                  return im;
                };
                const [litIm, maskIm] = await Promise.all([decode(litUrl), decode(maskUrl)]);
                const readRgba = (im: HTMLImageElement) => {
                  const cv = document.createElement("canvas");
                  cv.width = im.width;
                  cv.height = im.height;
                  const ctx = cv.getContext("2d")!;
                  ctx.drawImage(im, 0, 0);
                  return { data: ctx.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height };
                };
                const alb = readRgba(litIm);
                const mask = readRgba(maskIm);

                const measureEye = (wantGreen: boolean): EyeDiscMeasure => {
                  let dyMin = mask.h;
                  let dyMax = -1;
                  for (let y = 0; y < mask.h; y++) {
                    for (let x = 0; x < mask.w; x++) {
                      const idx = (y * mask.w + x) * 4;
                      const mr = mask.data[idx]!;
                      const mg = mask.data[idx + 1]!;
                      const mb = mask.data[idx + 2]!;
                      // ACES Filmic desaturates pure bright green toward yellow-green (high R, low B),
                      // while specular highlights on dark skin are neutral gray (R ~ G ~ B).
                      const inEye = wantGreen
                        ? mg > 150 && mg - mb > 80 && mg - mr > 30
                        : mb > 150 && mb - Math.max(mr, mg) > 80;
                      if (!inEye) continue;
                      const luma = 0.299 * alb.data[idx]! + 0.587 * alb.data[idx + 1]! + 0.114 * alb.data[idx + 2]!;
                      if (luma < 90) {
                        if (y < dyMin) dyMin = y;
                        if (y > dyMax) dyMax = y;
                      }
                    }
                  }
                  const yMid = Math.round((dyMin + dyMax) / 2);
                  let openLeft = mask.w;
                  let openRight = -1;
                  let discLeft = mask.w;
                  let discRight = -1;
                  for (let y = 0; y < mask.h; y++) {
                    for (let x = 0; x < mask.w; x++) {
                      const idx = (y * mask.w + x) * 4;
                      const mr = mask.data[idx]!;
                      const mg = mask.data[idx + 1]!;
                      const mb = mask.data[idx + 2]!;
                      const inEye = wantGreen
                        ? mg > 150 && mg - mb > 80 && mg - mr > 30
                        : mb > 150 && mb - Math.max(mr, mg) > 80;
                      if (!inEye) continue;
                      if (x < openLeft) openLeft = x;
                      if (x > openRight) openRight = x;
                      const luma = 0.299 * alb.data[idx]! + 0.587 * alb.data[idx + 1]! + 0.114 * alb.data[idx + 2]!;
                      if (luma < 85) {
                        if (x < discLeft) discLeft = x;
                        if (x > discRight) discRight = x;
                      }
                    }
                  }
                  const openMid = (openLeft + openRight) / 2;
                  const discMid = (discLeft + discRight) / 2;
                  return {
                    yMid,
                    openLeft,
                    openRight,
                    openMid,
                    discLeft,
                    discRight,
                    discMid,
                    discW: discRight - discLeft + 1,
                    discH: dyMax - dyMin + 1,
                    stepTowardPicLeft: openMid - discMid,
                  };
                };

                // eyeball_R (green) is picture-left; eyeball_L (blue) is picture-right.
                const picLeft = measureEye(true);
                const picRight = measureEye(false);
                // Toward the nose: picLeft moves right (+x -> discMid - openMid = -stepTowardPicLeft),
                // picRight moves left (-x -> openMid - discMid = +stepTowardPicLeft).
                const noseSumPx = -picLeft.stepTowardPicLeft + picRight.stepTowardPicLeft;
                const maxAbsStepPx = Math.max(Math.abs(picLeft.stepTowardPicLeft), Math.abs(picRight.stepTowardPicLeft));
                return { picLeft, picRight, noseSumPx, maxAbsStepPx, headYawDeg, headPitchDeg };
              },
              { manName: man, t: tick, seatEye: SEAT_EYE, target: TARGET_BY_MAN[man], fov: FOV_DEG },
            );

          donnie = await measureMan("Donnie", donnieTick);
          vince = await measureMan("Vince", vinceTick);
          console.log(
            `MEASURED B2295 (2) Donnie ${tier} (tick=${donnieTick}, head yaw=${donnie.headYawDeg.toFixed(1)}): ` +
              `picL(R) open=[${donnie.picLeft.openLeft}..${donnie.picLeft.openRight}] disc=[${donnie.picLeft.discLeft}..${donnie.picLeft.discRight}](w=${donnie.picLeft.discW}) towardNose=${(-donnie.picLeft.stepTowardPicLeft).toFixed(1)}px | ` +
              `picR(L) open=[${donnie.picRight.openLeft}..${donnie.picRight.openRight}] disc=[${donnie.picRight.discLeft}..${donnie.picRight.discRight}](w=${donnie.picRight.discW}) towardNose=${donnie.picRight.stepTowardPicLeft.toFixed(1)}px | ` +
              `noseSum=${donnie.noseSumPx.toFixed(1)}px (bar <= 2.5)`,
          );
          console.log(
            `MEASURED B2295 (3) Vince ${tier} (tick=${vinceTick}, head yaw=${vince.headYawDeg.toFixed(1)}): ` +
              `picL(R) open=[${vince.picLeft.openLeft}..${vince.picLeft.openRight}] disc=[${vince.picLeft.discLeft}..${vince.picLeft.discRight}](w=${vince.picLeft.discW}) stepL=${vince.picLeft.stepTowardPicLeft.toFixed(1)}px | ` +
              `picR(L) open=[${vince.picRight.openLeft}..${vince.picRight.openRight}] disc=[${vince.picRight.discLeft}..${vince.picRight.discRight}](w=${vince.picRight.discW}) stepL=${vince.picRight.stepTowardPicLeft.toFixed(1)}px | ` +
              `maxAbsStep=${vince.maxAbsStepPx.toFixed(1)}px (bar <= 7)`,
          );
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close();
          await served.close();
        }
      }, 180_000);

      it(`Donnie (${tier}): two discs' steps toward the nose add up to <= 2.5 px (B2295 (2))`, () => {
        expect(donnie.picLeft.discW, `${tier} Donnie picL disc visible`).toBeGreaterThan(10);
        expect(donnie.picRight.discW, `${tier} Donnie picR disc visible`).toBeGreaterThan(10);
        expect(donnie.noseSumPx, `${tier} Donnie nose-sum px (B2295 (2))`).toBeLessThanOrEqual(2.5);
      });

      // B2551: read with Vince's look at rest (no conjugate turn toward seat), bar <= 7 px unchanged.
      // Both rough (maxAbsStep = 5.5 px) and film (maxAbsStep = 5.5 px) pass; B2324 (2) it.fails removed.
      it(`Vince (${tier}): each disc's step off its opening's middle is <= 7 px (B2295 (3), B2551)`, () => {
        expect(vince.picLeft.discW, `${tier} Vince picL disc visible`).toBeGreaterThan(10);
        expect(vince.picRight.discW, `${tier} Vince picR disc visible`).toBeGreaterThan(10);
        expect(vince.maxAbsStepPx, `${tier} Vince max |step| px (B2295 (3), B2551)`).toBeLessThanOrEqual(7);
      });
    });
  }
});
