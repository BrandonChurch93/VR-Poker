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
  openW: number;
  openMid: number;
  discLeft: number;
  discRight: number;
  discMid: number;
  discW: number;
  discH: number;
  discShare: number;
  discThresh: number;
  /** Positive = disc center is toward picture-left of opening middle on yMid. */
  stepTowardPicLeft: number;
};

type GazeRead = {
  missLDeg: number;
  missRDeg: number;
  rayLYawDeg: number;
  rayLPitchDeg: number;
  wantLYawDeg: number;
  wantLPitchDeg: number;
  rayRYawDeg: number;
  rayRPitchDeg: number;
  wantRYawDeg: number;
  wantRPitchDeg: number;
  /** Projected screen X (640x480) of each eyeball's painted disc middle under the active turn. */
  projPicLeftX: number; // eyeball_R
  projPicRightX: number; // eyeball_L
};

type ManDiscResult = {
  picLeft: EyeDiscMeasure;
  picRight: EyeDiscMeasure;
  noseSumPx: number;
  maxAbsStepPx: number;
  headYawDeg: number;
  headPitchDeg: number;
  gaze?: GazeRead;
};

describe("B2295 (2), (3) & B2551 / B2575: Donnie & Vince drawn eye discs & gaze miss (640x480 @ 13.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    describe(tier, () => {
      let donnie!: ManDiscResult;
      let vince!: ManDiscResult;
      let vinceLook64!: ManDiscResult;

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

          const measureMan = async (man: "Donnie" | "Vince", tick: number, lookOn = true): Promise<ManDiscResult> =>
            page.evaluate(
              async ({
                manName,
                t,
                seatEye,
                target,
                fov,
                lookOn: useLook,
              }: {
                manName: "Donnie" | "Vince";
                t: number;
                seatEye: [number, number, number];
                target: [number, number, number];
                fov: number;
                lookOn: boolean;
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
                let camEyeUsed: [number, number, number] = seatEye;
                let camTgtUsed: [number, number, number] = target;
                let restLookPt: [number, number, number] | null = null;
                if (manName === "Vince" && !useLook) {
                  // B2551 (Row A): read Vince with the look at rest (no conjugate turn toward seat),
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
                  camEyeUsed = camPos;
                  camTgtUsed = pMid;
                  restLookPt = camPos;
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
                  const colLumas = new Map<number, number[]>();
                  let openLeft = mask.w;
                  let openRight = -1;
                  let openTop = mask.h;
                  let openBot = -1;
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
                      if (x < openLeft) openLeft = x;
                      if (x > openRight) openRight = x;
                      if (y < openTop) openTop = y;
                      if (y > openBot) openBot = y;
                      const luma = 0.299 * alb.data[idx]! + 0.587 * alb.data[idx + 1]! + 0.114 * alb.data[idx + 2]!;
                      let arr = colLumas.get(x);
                      if (!arr) {
                        arr = [];
                        colLumas.set(x, arr);
                      }
                      arr.push(luma);
                    }
                  }
                  const openW = openRight >= openLeft ? openRight - openLeft + 1 : 0;
                  // Per-column lower-quartile (p25) luma ignores 1-2 px upper-lid shadow rims while
                  // catching the dark iris even when bright catchlights or sclera fill the column.
                  const cols: Array<{ x: number; p25: number }> = [];
                  for (let x = openLeft; x <= openRight; x++) {
                    const arr = colLumas.get(x);
                    if (!arr || arr.length === 0) continue;
                    arr.sort((a, b) => a - b);
                    cols.push({ x, p25: arr[Math.floor(arr.length * 0.25)]! });
                  }
                  const sortedVals = cols.map((c) => c.p25).sort((a, b) => a - b);
                  const colP10 = sortedVals.length > 0 ? sortedVals[Math.floor(0.1 * (sortedVals.length - 1))]! : 0;
                  const colP85 = sortedVals.length > 0 ? sortedVals[Math.floor(0.85 * (sortedVals.length - 1))]! : 0;
                  const discThresh = Math.min(95, colP10 + 0.45 * (colP85 - colP10));

                  // Longest contiguous dark-column run (excludes 1-3 px corner shadow specks).
                  let bestL = mask.w;
                  let bestR = -1;
                  let bestLen = 0;
                  let runL = -1;
                  let runR = -1;
                  for (const c of cols) {
                    if (c.p25 < discThresh) {
                      if (runL < 0) runL = c.x;
                      runR = c.x;
                      const len = runR - runL + 1;
                      if (len > bestLen) {
                        bestLen = len;
                        bestL = runL;
                        bestR = runR;
                      }
                    } else {
                      runL = -1;
                    }
                  }
                  const discLeft = bestL;
                  const discRight = bestR;
                  const yMid = Math.round((openTop + openBot) / 2);
                  const openMid = (openLeft + openRight) / 2;
                  const discMid = (discLeft + discRight) / 2;
                  const discW = discRight >= discLeft ? discRight - discLeft + 1 : 0;
                  const discH = openBot >= openTop ? openBot - openTop + 1 : 0;
                  const discShare = openW > 0 ? discW / openW : 1;
                  return {
                    yMid,
                    openLeft,
                    openRight,
                    openW,
                    openMid,
                    discLeft,
                    discRight,
                    discMid,
                    discW,
                    discH,
                    discShare,
                    discThresh,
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

                let gaze: GazeRead | undefined;
                if (manName === "Vince") {
                  // B2575 (2), (3): ray from ball's middle (node origin (0,0,0), R=28mm sphere) through painted
                  // dark disc's middle (luma < 85), vs look point, and projected screen X under the active turn.
                  root.updateMatrixWorld(true);
                  let mount: any = null;
                  let eyeL: any = null;
                  let eyeR: any = null;
                  root.traverse((o: any) => {
                    if (o.name === "vince_head_mount") mount = o;
                  });
                  mount.traverse((o: any) => {
                    if (o.name === "eyeball_L") eyeL = o;
                    if (o.name === "eyeball_R") eyeR = o;
                  });
                  const findMesh = (n: any) => {
                    if (n.isMesh) return n;
                    let f: any = null;
                    n.traverse((c: any) => {
                      if (!f && c.isMesh) f = c;
                    });
                    return f;
                  };
                  const meshL = findMesh(eyeL);
                  const meshR = findMesh(eyeR);
                  const discLocalOf = (mesh: any) => {
                    const pos = mesh.geometry.getAttribute("position");
                    const uv = mesh.geometry.getAttribute("uv");
                    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
                    const tex = mat.map;
                    const img = tex.image;
                    const cv = document.createElement("canvas");
                    cv.width = img.width;
                    cv.height = img.height;
                    const cx = cv.getContext("2d")!;
                    cx.drawImage(img, 0, 0);
                    const id = cx.getImageData(0, 0, cv.width, cv.height).data;
                    let dx = 0;
                    let dy = 0;
                    let dz = 0;
                    let rSum = 0;
                    let n = 0;
                    for (let i = 0; i < pos.count; i++) {
                      const u = ((uv.getX(i) % 1) + 1) % 1;
                      const vRaw = ((uv.getY(i) % 1) + 1) % 1;
                      const v = tex.flipY ? 1 - vRaw : vRaw;
                      const px = Math.min(cv.width - 1, Math.max(0, Math.floor(u * cv.width)));
                      const py = Math.min(cv.height - 1, Math.max(0, Math.floor(v * cv.height)));
                      const k = (py * cv.width + px) * 4;
                      const luma = 0.299 * id[k]! + 0.587 * id[k + 1]! + 0.114 * id[k + 2]!;
                      if (luma < 85) {
                        const x = pos.getX(i);
                        const y = pos.getY(i);
                        const z = pos.getZ(i);
                        dx += x;
                        dy += y;
                        dz += z;
                        rSum += Math.hypot(x, y, z);
                        n++;
                      }
                    }
                    const r = n > 0 ? rSum / n : 0.028;
                    const len = Math.hypot(dx, dy, dz) || 1;
                    return [(r * dx) / len, (r * dy) / len, (r * dz) / len] as [number, number, number];
                  };
                  const xform = (e: number[], p: [number, number, number]): [number, number, number] => [
                    e[0]! * p[0] + e[4]! * p[1] + e[8]! * p[2] + e[12]!,
                    e[1]! * p[0] + e[5]! * p[1] + e[9]! * p[2] + e[13]!,
                    e[2]! * p[0] + e[6]! * p[1] + e[10]! * p[2] + e[14]!,
                  ];
                  const norm = (v: [number, number, number]): [number, number, number] => {
                    const l = Math.hypot(v[0], v[1], v[2]) || 1;
                    return [v[0] / l, v[1] / l, v[2] / l];
                  };
                  const sub = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
                    a[0] - b[0],
                    a[1] - b[1],
                    a[2] - b[2],
                  ];
                  const dot = (a: [number, number, number], b: [number, number, number]) =>
                    a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
                  const cross = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
                    a[1] * b[2] - a[2] * b[1],
                    a[2] * b[0] - a[0] * b[2],
                    a[0] * b[1] - a[1] * b[0],
                  ];
                  const angDeg = (a: [number, number, number], b: [number, number, number]) =>
                    (Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) * 180) / Math.PI;
                  const mL = meshL.matrixWorld.elements;
                  const mR = meshR.matrixWorld.elements;
                  const mM = mount.matrixWorld.elements;
                  const cL = xform(mL, [0, 0, 0]);
                  const cR = xform(mR, [0, 0, 0]);
                  const dL = xform(mL, discLocalOf(meshL));
                  const dR = xform(mR, discLocalOf(meshR));
                  const rayL = norm(sub(dL, cL));
                  const rayR = norm(sub(dR, cR));
                  const lookPt = useLook ? seatEye : restLookPt!;
                  const wantL = norm(sub(lookPt, cL));
                  const wantR = norm(sub(lookPt, cR));
                  const ypInMount = (v: [number, number, number]) => {
                    const mx = norm([mM[0]!, mM[1]!, mM[2]!]);
                    const my = norm([mM[4]!, mM[5]!, mM[6]!]);
                    const mz = norm([mM[8]!, mM[9]!, mM[10]!]);
                    const rx = dot(v, mx);
                    const ry = dot(v, my);
                    const rz = dot(v, mz);
                    return {
                      yaw: (Math.atan2(rx, rz) * 180) / Math.PI,
                      pitch: (Math.atan2(ry, Math.hypot(rx, rz)) * 180) / Math.PI,
                    };
                  };
                  const projX = (pt: [number, number, number]) => {
                    const f = norm(sub(camTgtUsed, camEyeUsed));
                    const r = norm(cross(f, [0, 1, 0]));
                    const rel = sub(pt, camEyeUsed);
                    const cz = dot(rel, f);
                    const cx = dot(rel, r);
                    const fy = 1 / Math.tan((fov * Math.PI) / 360);
                    const fx = fy / (mask.w / mask.h);
                    return (((cx * fx) / cz) * 0.5 + 0.5) * mask.w;
                  };
                  const ypRayL = ypInMount(rayL);
                  const ypWantL = ypInMount(wantL);
                  const ypRayR = ypInMount(rayR);
                  const ypWantR = ypInMount(wantR);
                  gaze = {
                    missLDeg: angDeg(rayL, wantL),
                    missRDeg: angDeg(rayR, wantR),
                    rayLYawDeg: ypRayL.yaw,
                    rayLPitchDeg: ypRayL.pitch,
                    wantLYawDeg: ypWantL.yaw,
                    wantLPitchDeg: ypWantL.pitch,
                    rayRYawDeg: ypRayR.yaw,
                    rayRPitchDeg: ypRayR.pitch,
                    wantRYawDeg: ypWantR.yaw,
                    wantRPitchDeg: ypWantR.pitch,
                    projPicLeftX: projX(dR),
                    projPicRightX: projX(dL),
                  };
                }

                return { picLeft, picRight, noseSumPx, maxAbsStepPx, headYawDeg, headPitchDeg, gaze };
              },
              { manName: man, t: tick, seatEye: SEAT_EYE, target: TARGET_BY_MAN[man], fov: FOV_DEG, lookOn },
            );

          donnie = await measureMan("Donnie", donnieTick, true);
          vince = await measureMan("Vince", vinceTick, false);
          vinceLook64 = await measureMan("Vince", 64, true);
          console.log(
            `MEASURED B2295 (2) Donnie ${tier} (tick=${donnieTick}, head yaw=${donnie.headYawDeg.toFixed(1)}): ` +
              `picL(R) open=[${donnie.picLeft.openLeft}..${donnie.picLeft.openRight}](w=${donnie.picLeft.openW}) disc=[${donnie.picLeft.discLeft}..${donnie.picLeft.discRight}](w=${donnie.picLeft.discW}, share=${donnie.picLeft.discShare.toFixed(2)}, thr=${donnie.picLeft.discThresh.toFixed(1)}) towardNose=${(-donnie.picLeft.stepTowardPicLeft).toFixed(1)}px | ` +
              `picR(L) open=[${donnie.picRight.openLeft}..${donnie.picRight.openRight}](w=${donnie.picRight.openW}) disc=[${donnie.picRight.discLeft}..${donnie.picRight.discRight}](w=${donnie.picRight.discW}, share=${donnie.picRight.discShare.toFixed(2)}, thr=${donnie.picRight.discThresh.toFixed(1)}) towardNose=${donnie.picRight.stepTowardPicLeft.toFixed(1)}px | ` +
              `noseSum=${donnie.noseSumPx.toFixed(1)}px (bar <= 2.5)`,
          );
          console.log(
            `MEASURED B2551 Row A Vince ${tier} at rest (tick=${vinceTick}, look off): ` +
              `picL(R) open=[${vince.picLeft.openLeft}..${vince.picLeft.openRight}](w=${vince.picLeft.openW}) disc=[${vince.picLeft.discLeft}..${vince.picLeft.discRight}](w=${vince.picLeft.discW}, share=${vince.picLeft.discShare.toFixed(2)}, thr=${vince.picLeft.discThresh.toFixed(1)}) stepL=${vince.picLeft.stepTowardPicLeft.toFixed(1)}px | ` +
              `picR(L) open=[${vince.picRight.openLeft}..${vince.picRight.openRight}](w=${vince.picRight.openW}) disc=[${vince.picRight.discLeft}..${vince.picRight.discRight}](w=${vince.picRight.discW}, share=${vince.picRight.discShare.toFixed(2)}, thr=${vince.picRight.discThresh.toFixed(1)}) stepL=${vince.picRight.stepTowardPicLeft.toFixed(1)}px | ` +
              `maxAbsStep=${vince.maxAbsStepPx.toFixed(1)}px (bar <= 7)`,
          );
          const gRest = vince.gaze!;
          const g64 = vinceLook64.gaze!;
          const err64R = Math.abs(vinceLook64.picLeft.discMid - g64.projPicLeftX);
          const err64L = Math.abs(vinceLook64.picRight.discMid - g64.projPicRightX);
          console.log(
            `MEASURED B2575 (2) Row B Vince ${tier} at tick=64 (look on You): ` +
              `picL(R) open=[${vinceLook64.picLeft.openLeft}..${vinceLook64.picLeft.openRight}](w=${vinceLook64.picLeft.openW}) disc=[${vinceLook64.picLeft.discLeft}..${vinceLook64.picLeft.discRight}](w=${vinceLook64.picLeft.discW}, share=${vinceLook64.picLeft.discShare.toFixed(2)}, thr=${vinceLook64.picLeft.discThresh.toFixed(1)}) drawn=${vinceLook64.picLeft.discMid.toFixed(1)}px vs turnedProj=${g64.projPicLeftX.toFixed(1)}px (diff=${err64R.toFixed(1)}px) | ` +
              `picR(L) open=[${vinceLook64.picRight.openLeft}..${vinceLook64.picRight.openRight}](w=${vinceLook64.picRight.openW}) disc=[${vinceLook64.picRight.discLeft}..${vinceLook64.picRight.discRight}](w=${vinceLook64.picRight.discW}, share=${vinceLook64.picRight.discShare.toFixed(2)}, thr=${vinceLook64.picRight.discThresh.toFixed(1)}) drawn=${vinceLook64.picRight.discMid.toFixed(1)}px vs turnedProj=${g64.projPicRightX.toFixed(1)}px (diff=${err64L.toFixed(1)}px) | ` +
              `maxDiff=${Math.max(err64R, err64L).toFixed(1)}px (bar <= 7)`,
          );
          console.log(
            `MEASURED B2575 (3) Vince ${tier} gaze ray miss (deg): ` +
              `rest L=${gRest.missLDeg.toFixed(2)} (ray yaw=${gRest.rayLYawDeg.toFixed(2)} pitch=${gRest.rayLPitchDeg.toFixed(2)} vs want yaw=${gRest.wantLYawDeg.toFixed(2)} pitch=${gRest.wantLPitchDeg.toFixed(2)}), ` +
              `R=${gRest.missRDeg.toFixed(2)} (ray yaw=${gRest.rayRYawDeg.toFixed(2)} pitch=${gRest.rayRPitchDeg.toFixed(2)} vs want yaw=${gRest.wantRYawDeg.toFixed(2)} pitch=${gRest.wantRPitchDeg.toFixed(2)}) | ` +
              `tick64 L=${g64.missLDeg.toFixed(2)} (ray yaw=${g64.rayLYawDeg.toFixed(2)} pitch=${g64.rayLPitchDeg.toFixed(2)} vs want yaw=${g64.wantLYawDeg.toFixed(2)} pitch=${g64.wantLPitchDeg.toFixed(2)}), ` +
              `R=${g64.missRDeg.toFixed(2)} (ray yaw=${g64.rayRYawDeg.toFixed(2)} pitch=${g64.rayRPitchDeg.toFixed(2)} vs want yaw=${g64.wantRYawDeg.toFixed(2)} pitch=${g64.wantRPitchDeg.toFixed(2)})`,
          );
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close();
          await served.close();
        }
      }, 180_000);

      // B3271 (2)(b): Donnie headShare 0.80 / eyeComfortYaw 10 (m134 Slot 1, b0fb0ddf / c1c16b694)
      // turns Donnie's head further toward the seat, lowering film nose-sum from 3.0 px to 2.0 px (<= 2.5 px bar).
      // Rough also passes. B3059 (2c) it.fails mark struck.
      it(`Donnie (${tier}): two discs' steps toward the nose add up to <= 2.5 px (B2295 (2))`, () => {
        expect(donnie.picLeft.discW, `${tier} Donnie picL disc visible`).toBeGreaterThan(10);
        expect(donnie.picRight.discW, `${tier} Donnie picR disc visible`).toBeGreaterThan(10);
        expect(donnie.picLeft.discShare, `${tier} Donnie picL disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        expect(donnie.picRight.discShare, `${tier} Donnie picR disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        expect(donnie.noseSumPx, `${tier} Donnie nose-sum px (B2295 (2))`).toBeLessThanOrEqual(2.5);
      });

      // B2551 / B2575 (2) Row A: read with Vince's look at rest (no conjugate turn toward seat), bar <= 7 px unchanged.
      // Both rough (maxAbsStep = 5.5 px) and film (maxAbsStep = 5.5 px) pass; B2324 (2) it.fails removed.
      it(`Vince (${tier}) Row A: at rest with look off, each disc's step off its opening's middle is <= 7 px (B2295 (3), B2551)`, () => {
        expect(vince.picLeft.discW, `${tier} Vince picL disc visible`).toBeGreaterThan(10);
        expect(vince.picRight.discW, `${tier} Vince picR disc visible`).toBeGreaterThan(10);
        expect(vince.picLeft.discShare, `${tier} Vince picL disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        expect(vince.picRight.discShare, `${tier} Vince picR disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        expect(vince.maxAbsStepPx, `${tier} Vince max |step| px (B2295 (3), B2551)`).toBeLessThanOrEqual(7);
      });

      // B2575 (2) Row B: at tick 64 with look held on You, drawn disc middle against the place the ball's own
      // turn (-11.07 / -16.96 deg) puts the file's painted disc, bar <= 7 px.
      // Historical record (B2551): reading tick 64 against the rest opening middle gave 0.5 / 9.5 px (rough) and
      // 1.5 / 8.5 px (film) because the conjugate look turn (-14.02 deg right toward SEAT_EYE at -15.93 deg) moves
      // both discs picture-left inside the openings.
      it(`Vince (${tier}) Row B: at tick 64 with look on You, drawn disc matches turned ball disc place within <= 7 px (B2575 (2))`, () => {
        expect(vinceLook64.picLeft.discW, `${tier} Vince tick64 picL disc visible`).toBeGreaterThan(10);
        expect(vinceLook64.picRight.discW, `${tier} Vince tick64 picR disc visible`).toBeGreaterThan(10);
        expect(vinceLook64.picLeft.discShare, `${tier} Vince tick64 picL disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        expect(vinceLook64.picRight.discShare, `${tier} Vince tick64 picR disc/open <= 0.7`).toBeLessThanOrEqual(0.7);
        const g64 = vinceLook64.gaze!;
        expect(
          Math.abs(vinceLook64.picLeft.discMid - g64.projPicLeftX),
          `${tier} Vince tick64 picL(R) drawn vs turned proj px (B2575 (2))`,
        ).toBeLessThanOrEqual(7);
        expect(
          Math.abs(vinceLook64.picRight.discMid - g64.projPicRightX),
          `${tier} Vince tick64 picR(L) drawn vs turned proj px (B2575 (2))`,
        ).toBeLessThanOrEqual(7);
      });

      // B2575 (3): expected failure — angle between ball-middle-to-painted-disc-middle ray and look point
      // exceeds 2 deg in both eyes at rest and at tick 64 on both tiers (mend to be ruled by lead after numbers).
      // Built (MEASURED): rough rest L=14.58 R=16.03 deg, tick64 L=14.07 R=14.73 deg;
      // film rest L=15.90 R=15.35 deg, tick64 L=15.23 R=14.35 deg (bar <= 2 deg).
      it.fails(`Vince (${tier}): ball-to-painted-disc ray hits look point within <= 2 deg at rest and at tick 64 (B2575 (3))`, () => {
        const gRest = vince.gaze!;
        const g64 = vinceLook64.gaze!;
        expect(gRest.missLDeg, `${tier} Vince rest L miss deg`).toBeLessThanOrEqual(2);
        expect(gRest.missRDeg, `${tier} Vince rest R miss deg`).toBeLessThanOrEqual(2);
        expect(g64.missLDeg, `${tier} Vince tick64 L miss deg`).toBeLessThanOrEqual(2);
        expect(g64.missRDeg, `${tier} Vince tick64 R miss deg`).toBeLessThanOrEqual(2);
      });

      // B3234 (3) & B3278 (1): With the look held on the seat (You), each disc's mirror-symmetric place
      // in its opening (noseL = sharePicL - 0.5, noseR = 0.5 - sharePicR) must agree between the two eyes
      // within <= 0.06 of opening width (no one-sided sidelong drift), and Donnie's discs must each sit
      // within <= 0.06 of their opening middle.
      it(`Donnie (${tier}): two eyes' disc places in their openings agree within <= 0.06 and sit near center with look on You (B3234 (3), B3278 (1))`, () => {
        const sharePicL = (donnie.picLeft.discMid - donnie.picLeft.openLeft) / Math.max(1, donnie.picLeft.openW);
        const sharePicR = (donnie.picRight.discMid - donnie.picRight.openLeft) / Math.max(1, donnie.picRight.openW);
        const noseL = sharePicL - 0.5;
        const noseR = 0.5 - sharePicR;
        const asym = Math.abs(noseL - noseR);
        console.log(
          `MEASURED B3234 (3) Donnie ${tier} (look on You): sharePicL=${sharePicL.toFixed(3)} (noseL=${noseL.toFixed(3)}) | sharePicR=${sharePicR.toFixed(3)} (noseR=${noseR.toFixed(3)}) | asym=${asym.toFixed(3)} (bar <= 0.060)`,
        );
        expect(asym, `${tier} Donnie |noseL - noseR| (B3234 (3))`).toBeLessThanOrEqual(0.06);
        expect(Math.abs(sharePicL - 0.5), `${tier} Donnie |sharePicL - 0.5| (B3278 (1))`).toBeLessThanOrEqual(0.06);
        expect(Math.abs(sharePicR - 0.5), `${tier} Donnie |sharePicR - 0.5| (B3278 (1))`).toBeLessThanOrEqual(0.06);
      });

      it(`Vince (${tier}): two eyes' mirror-symmetric disc places in their openings agree within <= 0.06 with look on You (B3234 (3))`, () => {
        const sharePicL = (vinceLook64.picLeft.discMid - vinceLook64.picLeft.openLeft) / Math.max(1, vinceLook64.picLeft.openW);
        const sharePicR = (vinceLook64.picRight.discMid - vinceLook64.picRight.openLeft) / Math.max(1, vinceLook64.picRight.openW);
        const noseL = sharePicL - 0.5;
        const noseR = 0.5 - sharePicR;
        const asym = Math.abs(noseL - noseR);
        console.log(
          `MEASURED B3234 (3) Vince ${tier} tick=64 (look on You): sharePicL=${sharePicL.toFixed(3)} (noseL=${noseL.toFixed(3)}) | sharePicR=${sharePicR.toFixed(3)} (noseR=${noseR.toFixed(3)}) | asym=${asym.toFixed(3)} (bar <= 0.060)`,
        );
        expect(asym, `${tier} Vince |noseL - noseR| (B3234 (3))`).toBeLessThanOrEqual(0.06);
      });

      // B3107: NOT MET — Vince's two eyes looking at You disagree horizontally: picR(L) disc sits toward the nose
      // relative to picL(R). Built (MEASURED, tick=64): rough picL=0.483 vs picR=0.363 (diff 0.120);
      // film picL=0.477 vs picR=0.380 (diff 0.097) vs bar <= 0.050. Split between Vince's head/socket 3/4 geometry
      // & rest asymmetry in vince-head.{film,rough}.glb (Vince's head's builder: ~0.053 of film's 0.097 gap) and
      // 4.93 deg L-vs-R convergence in src/faces/live.ts lookAtTick (faces' owner: ~0.044 of film's 0.097 gap).
      it.fails(`Vince (${tier}): two eyes' horizontal disc shares agree within <= 0.05 at tick 64 looking at You (B3107)`, () => {
        const sharePicL = (vinceLook64.picLeft.discMid - vinceLook64.picLeft.openLeft) / Math.max(1, vinceLook64.picLeft.openW);
        const sharePicR = (vinceLook64.picRight.discMid - vinceLook64.picRight.openLeft) / Math.max(1, vinceLook64.picRight.openW);
        console.log(
          `MEASURED B3107 Vince ${tier} tick=64 (look on You): picL(R) share=${sharePicL.toFixed(3)} | picR(L) share=${sharePicR.toFixed(3)} | diff=${(sharePicL - sharePicR).toFixed(3)} (bar <= 0.050)`,
        );
        expect(Math.abs(sharePicL - sharePicR), `${tier} Vince tick64 |sharePicL - sharePicR| (B3107)`).toBeLessThanOrEqual(0.05);
      });
    });
  }
});
