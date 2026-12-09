// B1355 (4) / B1377 (6) / B1570 (3) / B1757 (3): shade-gated lamp-scaled sclera fill on Vince's clay_eye material only.
// Counts ONLY visible pixels of Vince's eyeball sclera surface via a sclera-surface mark pass (never lid skin, never fixed boxes),
// in a named non-blinking rest state asked of blinkAt (not a fixed tick number).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { blinkAt } from "../src/faces/live";
import {
  buildLights,
  injectEyePointShader,
  VINCE_EYE_SCLERA_FILL,
  VINCE_EYE_SCLERA_TARGET,
  VINCE_EYE_LID_SHADE,
  VINCE_EYE_SCLERA_CAP,
  VINCE_EYE_WHITE_FLOORS,
  checkVinceEyeWhiteFloors,
  type LightsNow,
} from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const frame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 33,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow = (lamp: number): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

const DUMMY_FRAG = `#include <lights_pars_begin>\n#include <lights_fragment_end>\n`;

// V1 & F2 Vince sclera reference values (from /tmp copies of V1 and F2, B1570 (3) / B3890 (2)):
const V1_VIEWER_L = [225.8, 151.2, 120.1] as const;
const V1_VIEWER_R = [221.8, 141.8, 109.2] as const;
const F2_VIEWER_L = [190.5, 170.1, 157.9] as const;
const F2_LEFT_MAX_DIFF = 12.0;

// B2893 (2) / B3890 (2): carried w72/w72c neutral sclera targets (film retaken at f46038e3 pose; bar of 6 unchanged):
const W72C_TARGETS: Readonly<Record<"rough" | "film", { L: readonly [number, number, number]; R: readonly [number, number, number] }>> = {
  rough: { L: [204.9, 160.8, 151.9], R: [192.1, 160.9, 157.0] },
  film: { L: [198.6, 158.3, 150.3], R: [191.1, 161.3, 157.5] },
};

type ScleraRead = { rgb: [number, number, number]; n: number; bn: number; px255: number; px235?: number };

const maxChDiff = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));

/**
 * Sample lit RGBA strictly at pixels marked as visible sclera of Vince's eyeballs in the mark pass:
 * - Viewer-L eye (`eyeball_R`) is marked emissive green * sclera albedo (`mg > 150 && mg - max(mr, mb) > 100`).
 * - Viewer-R eye (`eyeball_L`) is marked emissive blue  * sclera albedo (`mb > 150 && mb - max(mr, mg) > 100`).
 * All other meshes (head, lids, brow) render black/neutral-specular (`R >= G >= B`), so lid skin can never pass.
 * Colour mean averages the lit sclera interior within the mark mask (`lr > 175 && lg > 115 && lb > 80`) to avoid
 * 1-px anti-aliased iris/lid-crease rim bleed, while `n` counts all visible marked sclera pixels.
 */
export const readScleraFromMarkPass = (
  litRgba: Uint8ClampedArray,
  maskRgba: Uint8ClampedArray,
): { L: ScleraRead; R: ScleraRead } => {
  const mk = () => ({ n: 0, px255: 0, px235: 0, r: 0, g: 0, b: 0, bn: 0, ar: 0, ag: 0, ab: 0 });
  const accL = mk();
  const accR = mk();
  for (let i = 0; i < maskRgba.length; i += 4) {
    const mr = maskRgba[i]!;
    const mg = maskRgba[i + 1]!;
    const mb = maskRgba[i + 2]!;
    const isL = mg > 150 && mg - Math.max(mr, mb) > 100;
    const isR = mb > 150 && mb - Math.max(mr, mg) > 100;
    if (!isL && !isR) continue;
    const acc = isL ? accL : accR;
    const lr = litRgba[i]!;
    const lg = litRgba[i + 1]!;
    const lb = litRgba[i + 2]!;
    acc.n += 1;
    acc.ar += lr;
    acc.ag += lg;
    acc.ab += lb;
    if (lr === 255 || lg === 255 || lb === 255) acc.px255 += 1;
    if (lr > 235 || lg > 235 || lb > 235) acc.px235 += 1;
    if (lr > 175 && lg > 115 && lb > 95) {
      acc.r += lr;
      acc.g += lg;
      acc.b += lb;
      acc.bn += 1;
    }
  }
  const fmt = (a: ReturnType<typeof mk>): ScleraRead => {
    const rgb: [number, number, number] =
      a.bn > 0
        ? [a.r / a.bn, a.g / a.bn, a.b / a.bn]
        : [a.ar / Math.max(a.n, 1), a.ag / Math.max(a.n, 1), a.ab / Math.max(a.n, 1)];
    return { rgb, n: a.n, bn: a.bn, px255: a.px255, px235: a.px235 };
  };
  return { L: fmt(accL), R: fmt(accR) };
};

export const assertVinceEyewhite = (
  label: string,
  res: { L: ScleraRead; R: ScleraRead },
  tier: "rough" | "film" = label.startsWith("film") ? "film" : "rough",
): void => {
  expect(res.L.n, `${label} L sclera px`).toBeGreaterThan(20);
  expect(res.R.n, `${label} R sclera px`).toBeGreaterThan(20);
  expect(res.L.bn, `${label} L inner sclera px`).toBeGreaterThanOrEqual(10);
  expect(res.R.bn, `${label} R inner sclera px`).toBeGreaterThanOrEqual(10);
  const tgt = W72C_TARGETS[tier];
  const dL = maxChDiff(res.L.rgb, tgt.L);
  const dR = maxChDiff(res.R.rgb, tgt.R);
  const dLR = maxChDiff(res.L.rgb, res.R.rgb);
  const dV1L = maxChDiff(res.L.rgb, V1_VIEWER_L);
  const dV1R = maxChDiff(res.R.rgb, V1_VIEWER_R);
  console.log(
    `MEASURED B2893 ${label}: L=${res.L.n}px (bn=${res.L.bn}, ${res.L.rgb.map((v) => v.toFixed(1)).join(",")}, vs w72c d=${dL.toFixed(1)}, vs V1_L d=${dV1L.toFixed(1)}, >235:${res.L.px235 ?? 0}, 255:${res.L.px255}) ` +
      `R=${res.R.n}px (bn=${res.R.bn}, ${res.R.rgb.map((v) => v.toFixed(1)).join(",")}, vs w72c d=${dR.toFixed(1)}, vs V1_R d=${dV1R.toFixed(1)}, >235:${res.R.px235 ?? 0}, 255:${res.R.px255}) |L-R|=${dLR.toFixed(1)}`,
  );
  expect(dL, `${label} L=${res.L.rgb.map((v) => v.toFixed(1))} vs w72c_L (d=${dL.toFixed(1)})`).toBeLessThanOrEqual(6);
  expect(dR, `${label} R=${res.R.rgb.map((v) => v.toFixed(1))} vs w72c_R (d=${dR.toFixed(1)})`).toBeLessThanOrEqual(6);
  if (tier === "film") {
    const dF2L = maxChDiff(res.L.rgb, F2_VIEWER_L);
    expect(dF2L, `${label} L=${res.L.rgb.map((v) => v.toFixed(1))} vs F2_L (d=${dF2L.toFixed(1)})`).toBeLessThanOrEqual(
      F2_LEFT_MAX_DIFF,
    );
  }
  expect(dLR, `${label} |L-R|=${dLR.toFixed(1)}`).toBeLessThanOrEqual(17);
  expect(res.L.px255, `${label} L px255`).toBe(0);
  expect(res.R.px255, `${label} R px255`).toBe(0);
  expect(res.L.px235 ?? 0, `${label} L px235`).toBe(0);
  expect(res.R.px235 ?? 0, `${label} R px235`).toBe(0);
};

/** Ask the faces' blink function for a non-blinking tick (no hardcoded tick number). */
const pickNonBlinkTick = (seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 300; t++) {
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, "Vince", k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking tick found for Vince after ${startTick}`);
};

describe("B1355 (4) / B1377 (6) / B1570 (3) / B1757 (3) Vince clay_eye shade-gated sclera fill", () => {
  it("injects uEyeLamp shade-gated sclera target on Vince's clay_eye only and drops to 0 when lamp is out", () => {
    const cfg = { cornea: 0.45, roughness: 0.14, strength: 1.5, salBias: [0, 0] as const };
    const withoutFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], null);
    const withFill = injectEyePointShader(DUMMY_FRAG, cfg, [0, 0], VINCE_EYE_SCLERA_FILL);
    expect(withoutFill).not.toContain("uEyeLamp");
    expect(withFill).toContain("uniform float uEyeLamp;");
    expect(withFill).toContain("if ( uEyeLamp > 0.0 )");

    const root = new THREE.Group();
    const vinceRoot = new THREE.Group();
    vinceRoot.name = "vince.built";
    const vinceSclera = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const vinceIris = new THREE.MeshStandardMaterial({ name: "clay_iris" });
    const vinceEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), [vinceSclera, vinceIris]);
    vinceEye.name = "eyeball_R";
    vinceRoot.add(vinceEye);
    root.add(vinceRoot);

    const salRoot = new THREE.Group();
    salRoot.name = "sal.built";
    const salEyeMat = new THREE.MeshStandardMaterial({ name: "clay_eye" });
    const salEye = new THREE.Mesh(new THREE.SphereGeometry(0.01), salEyeMat);
    salEye.name = "eyeball_R";
    salRoot.add(salEye);
    root.add(salRoot);

    const lights = buildLights(root, [1.2, 2.0, -1.9]);
    lights.set(lightsNow(1), frame("film"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(1);

    // Vince's clay_eye carries neutral-ivory .sf. fill + .ls. sphere/local-up upper-lid shade + .cap. ceiling, no flat-orange .st. target (B2846 / w72_cap)
    expect(VINCE_EYE_SCLERA_TARGET).toBeNull();
    expect(VINCE_EYE_SCLERA_FILL).toEqual([0.18, 0.31, 0.28]);
    expect(VINCE_EYE_LID_SHADE).toEqual({ floor: 0.2, lo: -0.24, hi: 0.06 });
    expect(VINCE_EYE_SCLERA_CAP).toBe(0.72);
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".sf.");
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".ls.");
    expect(vinceSclera.customProgramCacheKey?.()).toContain(".cap.");
    expect(vinceSclera.customProgramCacheKey?.()).not.toContain(".st.");
    expect(vinceIris.customProgramCacheKey?.()).not.toContain(".sf.");
    expect(salEyeMat.customProgramCacheKey?.()).not.toContain(".sf.");

    // Scales with lamp and drops to 0 when lamp is out
    lights.set(lightsNow(0.4), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBeCloseTo(0.4, 5);
    lights.set(lightsNow(0), frame("rough"));
    expect(lights.eyePoint.uEyeLamp.value).toBe(0);
  });

  it("B2808 / B2846 (1) w72_cap floors: rejects flat plate (>0.30), px > 235, lid drop < 25, nose strip > 25 under outer, and far > 25 under near (both tiers, 13.3 and 26.3 deg)", () => {
    expect(VINCE_EYE_WHITE_FLOORS).toEqual({
      minLidShadeDrop: 25,
      maxPxOver235: 0,
      maxFlatPlateFrac: 0.3,
      maxNoseStripDrop: 25,
      maxFarUnderNear: 25,
    });
    // Pre-w71 flat orange rough fails drop, >235, flat plate
    expect(checkVinceEyeWhiteFloors({ lidShadeDrop: 0.1, pxOver235: 197, flatPlateFrac: 0.86 })).toEqual([
      "lid_drop",
      "over_235",
      "flat_plate",
    ]);
    // 9b6779a98 (w71) fails nose-side strip (65..77 > 25) and far-under-near (56..61 > 25) on both tiers
    expect(
      checkVinceEyeWhiteFloors({
        lidShadeDrop: 45.5,
        pxOver235: 0,
        flatPlateFrac: 0.04,
        noseStripDrop: 77.3,
        farUnderNear: 61.0,
      }),
    ).toEqual(["nose_strip", "far_eye"]);
    expect(
      checkVinceEyeWhiteFloors({
        lidShadeDrop: 46.6,
        pxOver235: 0,
        flatPlateFrac: 0.04,
        noseStripDrop: 77.3,
        farUnderNear: 56.0,
      }),
    ).toEqual(["nose_strip", "far_eye"]);
    // Uncapped w72 fails >235 (39 rough, 12 film)
    expect(
      checkVinceEyeWhiteFloors({
        lidShadeDrop: 38.0,
        pxOver235: 39,
        flatPlateFrac: 0.27,
        noseStripDrop: 0.4,
        farUnderNear: 2.2,
      }),
    ).toEqual(["over_235"]);
    // Capped w72_cap clears every bar on rough and film (13.3 deg and 26.3 deg)
    expect(
      checkVinceEyeWhiteFloors({
        lidShadeDrop: 37.8,
        pxOver235: 0,
        flatPlateFrac: 0.27,
        noseStripDrop: 7.4,
        farUnderNear: 6.7,
      }),
    ).toEqual([]);
    expect(
      checkVinceEyeWhiteFloors({
        lidShadeDrop: 37.5,
        pxOver235: 0,
        flatPlateFrac: 0.23,
        noseStripDrop: 7.5,
        farUnderNear: 14.2,
      }),
    ).toEqual([]);
    // Shader injects smooth sphere vector wBall, eyeball-local +Y wUpV, and linear diffuse ceiling wCap
    const withW72 = injectEyePointShader(
      DUMMY_FRAG,
      { cornea: 0.42, roughness: 0.052, strength: 22, salBias: [0.18, -0.17] },
      [0.08, -0.06],
      VINCE_EYE_SCLERA_FILL,
      null,
      false,
      null,
      VINCE_EYE_LID_SHADE,
      VINCE_EYE_SCLERA_CAP,
    );
    expect(withW72).toContain("modelViewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 )");
    expect(withW72).toContain("geometryPosition - modelViewMatrix[ 3 ].xyz");
    expect(withW72).toContain("float wCap = mix( 1.0, min( 1.0, 0.7200");
  });

  it("teeth (B1757 (3)): fails with lids closed down to 19 px of visible sclera", () => {
    const px = 100;
    const lit = new Uint8ClampedArray(px * 4);
    const mask = new Uint8ClampedArray(px * 4);
    for (let i = 0; i < 19; i++) {
      lit.set([226, 151, 120, 255], i * 4);
      mask.set([20, 240, 20, 255], i * 4); // viewer-L sclera (19 px <= 20)
    }
    for (let i = 20; i < 60; i++) {
      lit.set([222, 142, 109, 255], i * 4);
      mask.set([10, 10, 240, 255], i * 4); // viewer-R sclera (40 px > 20)
    }
    const res = readScleraFromMarkPass(lit, mask);
    expect(res.L.n).toBe(19);
    expect(res.R.n).toBe(40);
    expect(() => assertVinceEyewhite("lids-closed-19px", res)).toThrow(/expected 19 to be greater than 20/);
  });

  it("teeth (B1757 (3)): fails with the white unseen under a brightly lit lid", () => {
    const px = 200;
    const lit = new Uint8ClampedArray(px * 4);
    const mask = new Uint8ClampedArray(px * 4);
    // Every pixel is brightly lit lid skin (would have passed old r>175, g>115, b>95 box filter),
    // with warm/neutral specular on the mask (R >= G >= B) and 0 sclera-surface pixels.
    for (let i = 0; i < px; i++) {
      lit.set([225, 148, 112, 255], i * 4);
      mask.set([180, 150, 120, 255], i * 4);
    }
    const res = readScleraFromMarkPass(lit, mask);
    expect(res.L.n).toBe(0);
    expect(res.R.n).toBe(0);
    expect(() => assertVinceEyewhite("lit-lid-unseen-white", res)).toThrow(/expected 0 to be greater than 20/);
  });

  it("teeth (B3870 (1)): fails when counted inner sclera px bn < 10 (5-px sample cannot pass)", () => {
    const px = 80;
    const lit = new Uint8ClampedArray(px * 4);
    const mask = new Uint8ClampedArray(px * 4);
    // 32 marked L pixels, only 5 passing the interior brightness threshold (bn = 5); 40 interior R pixels.
    for (let i = 0; i < 32; i++) {
      mask.set([0, 220, 0, 255], i * 4);
      lit.set(i < 5 ? [192, 159, 152, 255] : [120, 95, 80, 255], i * 4);
    }
    for (let i = 32; i < 72; i++) {
      mask.set([0, 0, 220, 255], i * 4);
      lit.set([191, 161, 157, 255], i * 4);
    }
    const res = readScleraFromMarkPass(lit, mask);
    expect(res.L.n).toBe(32);
    expect(res.L.bn).toBe(5);
    expect(res.R.bn).toBe(40);
    expect(() => assertVinceEyewhite("film-thin-5px-inner", res, "film")).toThrow(/expected 5 to be greater than or equal to 10/);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      tier === "film"
        ? "keeps both Vince eye whites > 20 sclera px, within 6/ch of retaken w72c (bar of 6 stays red by name), left <= 12.0 from F2 (pins where it stands, no claim against F2), <= 17/ch apart, 0 px > 235, and 0 px at 255 on film in named rest state"
        : "keeps both Vince eye whites > 20 sclera px, within 6/ch of w72c, <= 17/ch apart, 0 px > 235, and 0 px at 255 on rough in named rest state",
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
        await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
        });
        const restTick = pickNonBlinkTick(1987, 1);
        try {
          await page.setViewportSize({ width: 1280, height: 720 });
          await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`, {
            waitUntil: "domcontentloaded",
          });
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
          await page.evaluate(async () => {
            await (window as unknown as { vrPoker: { ready: Promise<void> } }).vrPoker.ready;
          });

          const measureRest = async (view: "room.v1" | "seat.rest"): Promise<{ L: ScleraRead; R: ScleraRead }> =>
            page.evaluate(
              async ({ v, tick }: { v: "room.v1" | "seat.rest"; tick: number }) => {
                /* eslint-disable @typescript-eslint/no-explicit-any */
                const api = (window as any).vrPoker;
                const w = api.state();
                const SEAT_EYE = [0, 1.32, 0.85];
                w.tick = tick;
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
                m.lookPoint = SEAT_EYE;
                m.lookFromPoint = SEAT_EYE;
                m.lookFromEyes = SEAT_EYE;
                m.lookFromShoulders = SEAT_EYE;
                m.lookFromStand = SEAT_EYE;
                m.lookSince = tick - 180;

                const shoot = () => {
                  if (v === "room.v1") {
                    api.setCamera(null);
                    return api.still("room.v1");
                  }
                  api.setCamera(SEAT_EYE, [-0.859, 1.23, 0], 20);
                  return api.still("eyes");
                };

                const litUrl: string = shoot();

                // Fast Vince-only sclera-surface mark pass: non-Vince meshes hidden, shadows off,
                // Vince head/lids rendered black (preserving exact depth occlusion),
                // Vince eyeball_R (viewer-L) pure emissive green * albedo map, eyeball_L (viewer-R) pure emissive blue * albedo map.
                let root = (window as any).vrPokerWorld.lights.group;
                while (root.parent) root = root.parent;
                const savedVis = new Map<any, boolean>();
                const savedCast = new Map<any, boolean>();
                const savedMat = new Map<any, any>();
                const clones: any[] = [];
                const manOf = (obj: any): string | null => {
                  let cur = obj;
                  while (cur) {
                    const n = String(cur.name || "").toLowerCase();
                    if (n.includes("vince")) return "vince";
                    cur = cur.parent;
                  }
                  return null;
                };
                root.traverse((o: any) => {
                  if (!o.isMesh) return;
                  savedCast.set(o, o.castShadow);
                  o.castShadow = false;
                  if (manOf(o) !== "vince") {
                    savedVis.set(o, o.visible);
                    o.visible = false;
                    return;
                  }
                  if (!o.material) return;
                  savedMat.set(o, o.material);
                  const origMats = Array.isArray(o.material) ? o.material : [o.material];
                  const vEye = o.name === "eyeball_L" || o.name === "eyeball_R";
                  const nextMats = origMats.map((mat: any) => {
                    const c = mat.clone();
                    c.toneMapped = false;
                    c.onBeforeCompile = () => {};
                    c.customProgramCacheKey = () => (vEye ? `b1757_eye_${o.name}` : "b1757_black");
                    if (c.color) c.color.setRGB(0, 0, 0);
                    if (c.emissive) {
                      if (vEye) {
                        c.emissiveMap = mat.map || null;
                        c.emissive.setRGB(0, o.name === "eyeball_R" ? 1 : 0, o.name === "eyeball_L" ? 1 : 0);
                        c.emissiveIntensity = 1;
                      } else {
                        c.emissiveMap = null;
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

                const maskUrl: string = shoot();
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
                  return ctx.getImageData(0, 0, im.width, im.height).data;
                };
                const dLit = readRgba(litIm);
                const dMask = readRgba(maskIm);
                const mk = () => ({ n: 0, px255: 0, px235: 0, r: 0, g: 0, b: 0, bn: 0, ar: 0, ag: 0, ab: 0 });
                const accL = mk();
                const accR = mk();
                for (let i = 0; i < dMask.length; i += 4) {
                  const mr = dMask[i]!;
                  const mg = dMask[i + 1]!;
                  const mb = dMask[i + 2]!;
                  const isL = mg > 150 && mg - Math.max(mr, mb) > 100;
                  const isR = mb > 150 && mb - Math.max(mr, mg) > 100;
                  if (!isL && !isR) continue;
                  const acc = isL ? accL : accR;
                  const lr = dLit[i]!;
                  const lg = dLit[i + 1]!;
                  const lb = dLit[i + 2]!;
                  acc.n += 1;
                  acc.ar += lr;
                  acc.ag += lg;
                  acc.ab += lb;
                  if (lr === 255 || lg === 255 || lb === 255) acc.px255 += 1;
                  if (lr > 235 || lg > 235 || lb > 235) acc.px235 += 1;
                  if (lr > 175 && lg > 115 && lb > 95) {
                    acc.r += lr;
                    acc.g += lg;
                    acc.b += lb;
                    acc.bn += 1;
                  }
                }
                const fmt = (a: ReturnType<typeof mk>): ScleraRead => {
                  const rgb: [number, number, number] =
                    a.bn > 0
                      ? [a.r / a.bn, a.g / a.bn, a.b / a.bn]
                      : [a.ar / Math.max(a.n, 1), a.ag / Math.max(a.n, 1), a.ab / Math.max(a.n, 1)];
                  return { rgb, n: a.n, bn: a.bn, px255: a.px255, px235: a.px235 };
                };
                return { L: fmt(accL), R: fmt(accR) };
              },
              { v: view, tick: restTick },
            );

          const res = await measureRest("room.v1");
          if (process.env.VINCE_EYEWHITE_LOG) {
            console.log(
              `[eyewhite] ${tier} room.v1 tick=${restTick} L=${res.L.n}px (${res.L.rgb.map((x) => x.toFixed(1)).join(",")}, >235:${res.L.px235 ?? 0}, 255:${res.L.px255}) R=${res.R.n}px (${res.R.rgb.map((x) => x.toFixed(1)).join(",")}, >235:${res.R.px235 ?? 0}, 255:${res.R.px255})`,
            );
          }
          assertVinceEyewhite(`${tier} room.v1`, res, tier);
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close();
          await served.close();
        }
      },
      180_000,
    );
  }
});
