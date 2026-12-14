// The live lights that match the room's three baked groups, for everything that moves (the men, the hands, loose
// things): the lamp as a spot with a shadow, the men's light rig (two non-shadow spots per seat anchored at rest
// geometry with swing-modulated intensity, Call 242 / M151), the neon as a point, the fill as a sky-and-ground light,
// and a stand-in for the lamp's bounce (kit/03-METHOD.md stores bounce per group).
// Every number is config/look.json's. Nothing random: where the bulb is drawn inside the shutter comes from the frame.
import * as THREE from "three";
import { look } from "../core/config";
import type { FrameInfo } from "../core/world";
import {
  eyesPointConfig,
  liveLampCone,
  liveStrengths,
  menRigConfig,
  menSwingGain,
  SEAT_DIRECTIONS,
  SEAT_NAMES,
  type EyesPointConfig,
  type GroupLevels,
  type MenSpotSpec,
  type SeatName,
} from "./look";

/** Built eyeball node names (`src/faces/names.ts`: `eyeball_L`, `eyeball_R`) that carry the B532 catchlight. */
export const EYE_NODE_NAMES: ReadonlySet<string> = new Set(["eyeball_L", "eyeball_R"]);
/** Material define opting out of the built-eye cornea catchlight (stand-in `eyeMaterial` keeps its own specular). */
export const EYE_OWN_POINT = "W_EYE_OWN_POINT";

/**
 * Unified per-man skin grade and felt-bounce table (B1269 (2)/(3), B1281 (2), B1292 (1)/(2)).
 * Applied identically on both `rough` and `film` tiers so the two tiers match within a few counts;
 * dark brows/hair (low albedo luminance) and lips/mouth interior (rest-pose local mouth ellipsoid)
 * are masked out so they remain at their ungraded base.
 */
export interface MenSkinGradeSpec {
  readonly grade: readonly [number, number, number];
  readonly roughMin: number;
  readonly feltStrength: number;
  /** Optional film-tier feltStrength override (B2802: Vince film 0.205 clears +12 over-disc floor). */
  readonly feltStrengthFilm?: number;
  readonly feltLo: number;
  readonly feltHi: number;
  readonly shadowHi: number;
  readonly shadowLo: number;
  readonly downCap: number;
  readonly pitchFade: number;
  /** Soft linear-luminance knee on direct diffuse (0 = off); keeps Sal's forehead sculpted below p99 240. */
  readonly crownSoftCap: number;
  /** B4439 (1): Optional floor on the directional felt-facing weight (`mix(feltFloor, 1.0, hfFelt)`). */
  readonly feltFloor?: number;
  /** Rest-pose local-space mouth/lip exclusion ellipsoid `[cx, cy, cz, rx, ry, rz]`. */
  readonly mouthBox: readonly [number, number, number, number, number, number];
}

/** B1576 (6) / B1615 (2) / B1801 (4): lamp-scaled warm indirect fill on Sal's brow-to-lid skin band (0.24 + 0.12 = 0.36). */
export const SAL_BROW_BAND_STRENGTH = 0.36;

/** B1724 (1)-(2) / B2765 (2) / B2802: lamp-scaled indirect fill on Vince's brow-to-lid socket band (0.42x of 0.25 = 0.105, both tiers), cool-neutral tinted so socket G/R stays near V1/F2 rather than orange-red. */
export const VINCE_BROW_BAND_STRENGTH = 0.105;
export const VINCE_BROW_BAND_TINT: readonly [number, number, number] = [0.455, 1.138, 1.23];

/** B2765 (2) / B2802 floors for Vince's upper-lid fold and brow band across rough and film tiers. */
export const VINCE_LID_FOLD_FLOORS = {
  maxPctSkinUnderLum15: 2.0,
  minBrowLowerOutlineStep: 50,
  minLumOverDisc: 12,
} as const;

export const checkVinceLidFoldFloors = (m: {
  pctSkinUnderLum15: number;
  browLowerOutlineStep?: number;
  minLumOverDisc: number;
}): string[] => {
  const failed: string[] = [];
  if (m.pctSkinUnderLum15 > VINCE_LID_FOLD_FLOORS.maxPctSkinUnderLum15) failed.push("fold_lt15");
  if (
    m.browLowerOutlineStep !== undefined &&
    m.browLowerOutlineStep < VINCE_LID_FOLD_FLOORS.minBrowLowerOutlineStep
  ) {
    failed.push("brow_step");
  }
  if (m.minLumOverDisc < VINCE_LID_FOLD_FLOORS.minLumOverDisc) failed.push("over_disc");
  return failed;
};

/** B1761 (2): lamp-scaled shade-modulated indirect fill on Donnie's brow-to-lid socket band (both tiers), skin-matched tint so hue stays within 2 deg of cheek. */
export const DONNIE_BROW_BAND_STRENGTH = 0.12;
export const DONNIE_BROW_BAND_TINT: readonly [number, number, number] = [1.08, 0.96, 0.9];
/**
 * B3031 (4) / B3164 (1) / m123 (8/8 both readers: mo2 4/4, tz4 4/4):
 * Attenuates overhead direct+indirect light on Donnie's upward-facing lower-lid pad
 * (which tilts up toward man-top-donnie at the laugh peak) while leaving pixels outside
 * the lower-lid band untouched and dropping to 0 when the lamp is out.
 */
export const DONNIE_LOWER_LID_LAUGH_SHADE = {
  minScale: 0.30,
  xLo: 0.014,
  xHi: 0.022,
  xOutLo: 0.078,
  xOutHi: 0.092,
  yLo: -0.020,
  yHi: -0.011,
  yTopLo: 0.005,
  yTopHi: 0.012,
  zLo: -0.012,
  zHi: 0.008,
  upLo: -0.05,
  upHi: 0.28,
} as const;

/**
 * B4326 (1) (m322 Lot A, k040_p15): forehead-gated soft highlight knee on Donnie's head.
 * Strictly gated by vHeadRestPos.y in [0.022, 0.038] so cheeks, mouth, jaw, and lower face stay 0-px untouched.
 */
export const DONNIE_FOREHEAD_KNEE = {
  yLo: 0.022,
  yHi: 0.038,
  knee: 0.40,
  slope: 1.5,
} as const;

/**
 * B7835 (1): mid-face-gated soft highlight knee on Donnie's head (vHeadRestPos.y in [-0.074,-0.064] to [0.022,0.038]).
 * Separate from DONNIE_FOREHEAD_KNEE so forehead collateral guard stays untouched.
 */
export const DONNIE_MIDFACE_KNEE = {
  yLo: -0.074,
  yLoFull: -0.064,
  yHiFull: 0.022,
  yHi: 0.038,
  zLo: -0.016,
  zHi: -0.002,
  xHiFull: 0.074,
  xHi: 0.086,
  knee: 0.60,
  slope: 2.0,
} as const;

/** B1570 (4) / B1615 (4): RGB direct+indirect multiplier on Donnie's hair (film donnie_clay_hair & rough hair mask). */
export const DONNIE_HAIR_HUE_SCALE: readonly [number, number, number] = [0.695, 1.5, 2.08];

/** B1570 (5) / B1615 (5): lamp-scaled warm indirect fill on Donnie's shadowed upper neck (donnie_clay_skin). */
export const DONNIE_NECK_FILL_STRENGTH = 0.4;

export const MEN_SKIN_GRADE: Readonly<Record<"sal" | "vince" | "donnie", MenSkinGradeSpec>> = {
  sal: {
    grade: [1.56, 1.82, 1.72],
    roughMin: 0.96,
    feltStrength: 0.19,
    feltLo: -0.24,
    feltHi: 0.52,
    shadowHi: 0.30,
    shadowLo: 0.02,
    downCap: 0.42,
    pitchFade: 0.85,
    crownSoftCap: 0.28,
    mouthBox: [0.0, -0.072, 0.048, 0.058, 0.032, 0.075],
  },
  vince: {
    // B4680 (m364 Lot B): drop Vince cheek redness and match copy hue/sat/R/G/R/B on both tiers.
    grade: [0.38, 0.84, 1.11],
    roughMin: 0.95,
    feltStrength: 0.419,
    feltStrengthFilm: 0.533,
    feltLo: -0.24,
    feltHi: 0.52,
    shadowHi: 0.36,
    shadowLo: 0.02,
    downCap: 0.42,
    pitchFade: 0.85,
    crownSoftCap: 0,
    feltFloor: 0.55,
    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018],
  },
  donnie: {
    grade: [1.92, 2.48, 2.28],
    roughMin: 0.91,
    feltStrength: 0.14,
    feltLo: 0.20,
    feltHi: 0.64,
    shadowHi: 0.24,
    shadowLo: 0.015,
    downCap: 0.55,
    pitchFade: 0.85,
    crownSoftCap: 0,
    mouthBox: [0.0, -0.084, 0.010, 0.036, 0.012, 0.018],
  },
};

export interface MenBodySkinGradeSpec {
  /** Linear albedo multiplier `[r, g, b]` for hands and neck. */
  readonly grade: readonly [number, number, number];
  /** Minimum surface roughness so rough & film specular stay matched. */
  readonly roughMin: number;
  /** Lamp-scaled indirect shadow bounce `[r, g, b]` when directDiffuse is low (zero at lamp=0). */
  readonly shadowBounce: readonly [number, number, number];
  readonly shadowLo: number;
  readonly shadowHi: number;
  /** Soft-knee highlight compression (`capStart`, `capKnee`; 0 disables). */
  readonly capStart: number;
  readonly capKnee: number;
  /** Optional film-vs-rough albedo compensation on `rough` vertex-colored `*_painted` draws. */
  readonly roughComp: readonly [number, number, number];
}

/**
 * B1332 (3): carries the men's skin grade to their hands and necks on both tiers
 * (`sal_clay_skin`, `vince_clay_skin`/`vince_painted`, `donnie_clay_skin`/`donnie_painted`).
 * On `*_painted` rough draws, a strict vertex-color skin mask isolates hands/neck from clothes.
 */
export const MEN_BODY_SKIN_GRADE: Readonly<Record<"sal" | "vince" | "donnie", MenBodySkinGradeSpec>> = {
  sal: {
    grade: [1.58, 2.26, 2.50],
    roughMin: 0.94,
    shadowBounce: [0.52, 0.72, 1.15],
    shadowLo: 0.01,
    shadowHi: 0.16,
    capStart: 0.30,
    capKnee: 0.20,
    roughComp: [1.0, 0.96, 0.95],
  },
  vince: {
    grade: [0.71, 0.79, 1.05],
    roughMin: 0.94,
    shadowBounce: [0.92, 0.78, 0.88],
    shadowLo: 0.02,
    shadowHi: 0.36,
    capStart: 0.120,
    capKnee: 0.055,
    roughComp: [1.04, 0.96, 0.90],
  },
  donnie: {
    grade: [0.65, 0.72, 0.76],
    roughMin: 0.94,
    shadowBounce: [0.45, 0.30, 0.36],
    shadowLo: 0.01,
    shadowHi: 0.28,
    capStart: 0.04,
    capKnee: 0.068,
    roughComp: [0.88, 0.86, 0.82],
  },
};

export const MEN_BODY_SKIN_MATS: Readonly<Record<string, { man: "sal" | "vince" | "donnie"; painted: boolean }>> = {
  sal_clay_skin: { man: "sal", painted: false },
  vince_clay_skin: { man: "vince", painted: false },
  "vince.built.clay": { man: "vince", painted: false },
  vince_painted: { man: "vince", painted: true },
  donnie_clay_skin: { man: "donnie", painted: false },
  "donnie.built.clay": { man: "donnie", painted: false },
  donnie_painted: { man: "donnie", painted: true },
};

const manKeyOfHead = (obj: THREE.Object3D): "sal" | "vince" | "donnie" | null => {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    const n = cur.name.toLowerCase();
    if (n.includes("sal")) return "sal";
    if (n.includes("vince")) return "vince";
    if (n.includes("donnie")) return "donnie";
    cur = cur.parent;
  }
  return null;
};
/** Shared uniforms updated in-place by `lights.set()` with zero per-frame allocations. */
export interface EyePointUniforms {
  uEyeBulbPos: { value: THREE.Vector3 };
  uEyeBulbColor: { value: THREE.Vector3 };
  uEyeLamp: { value: number };
  uEyeSpecKnee?: { value: number };
}

/**
 * Soft-clip knee for the B532 eye catchlight specular peak (B1958 (2)).
 * Lifted from 0.85 to 3.0 so the catchlight clears >= 235 lum on the dark disc
 * on both tiers while leaving every pixel outside the eyes unchanged.
 */
export const EYE_SPEC_KNEE = 3.60;

/**
 * Lamp-scaled sclera fill on Vince's `clay_eye` material (B1355 (4) / B1377 (6) / B2808 / B2846 w72_cap 4/4).
 * Neutral ivory fill with no flat-orange target so sclera keeps natural shading and 0 px over 235;
 * scales with `now.lamp` and drops to 0 when the lamp is out.
 */
export const VINCE_EYE_SCLERA_FILL: readonly [number, number, number] = [0.28, 0.29, 0.30];
/** B4915 (2) / B5135 (3): rough-only per-eyeball sclera fill on Vince's clay_eye keeping R/B within 0.03 of base at both eyes (eyeball_R = viewer L, eyeball_L = viewer R). */
export const VINCE_EYE_SCLERA_FILL_ROUGH: readonly [number, number, number] = [0.355, 0.305, 0.340];
export const VINCE_EYE_SCLERA_FILL_ROUGH_R: readonly [number, number, number] = [0.310, 0.295, 0.315];
/** B2808 / B2846 (1): Vince uses neutral ivory lamp-scaled sclera fill + sphere/local-up upper-lid shade + diffuse ceiling with no flat-orange target. */
export const VINCE_EYE_SCLERA_TARGET: readonly [number, number, number] | null = null;
/** B2765 (3) / B2808 / B2846 (1) w72_cap (4/4): upper-lid overhang shade on Vince's eyeball sphere via smooth sphere vector `wBall` and eyeball-local `+Y`. */
export const VINCE_EYE_LID_SHADE = {
  floor: 0.2,
  lo: -0.24,
  hi: 0.06,
} as const;
/** B2846 (1): linear diffuse ceiling on Vince's sclera (`directDiffuse + indirectDiffuse`) so 0 px exceed R 235 on both tiers without touching `directSpecular`. */
export const VINCE_EYE_SCLERA_CAP = 0.72;
/** B2765 (3) / B2808 / B2846 (1) floors for Vince's eye whites on both tiers (13.3 and 26.3 deg). */
export const VINCE_EYE_WHITE_FLOORS = {
  minLidShadeDrop: 25,
  maxPxOver235: 0,
  maxFlatPlateFrac: 0.3,
  maxNoseStripDrop: 25,
  maxFarUnderNear: 25,
} as const;

export const checkVinceEyeWhiteFloors = (m: {
  lidShadeDrop: number;
  pxOver235: number;
  flatPlateFrac: number;
  noseStripDrop?: number;
  farUnderNear?: number;
}): string[] => {
  const failed: string[] = [];
  if (m.lidShadeDrop < VINCE_EYE_WHITE_FLOORS.minLidShadeDrop) failed.push("lid_drop");
  if (m.pxOver235 > VINCE_EYE_WHITE_FLOORS.maxPxOver235) failed.push("over_235");
  if (m.flatPlateFrac > VINCE_EYE_WHITE_FLOORS.maxFlatPlateFrac) failed.push("flat_plate");
  if (m.noseStripDrop !== undefined && m.noseStripDrop > VINCE_EYE_WHITE_FLOORS.maxNoseStripDrop) {
    failed.push("nose_strip");
  }
  if (m.farUnderNear !== undefined && m.farUnderNear > VINCE_EYE_WHITE_FLOORS.maxFarUnderNear) {
    failed.push("far_eye");
  }
  return failed;
};

/**
 * Lamp-scaled sclera fill on Sal's eye materials (`clay_eye_atlas` on rough, `clay_eye.001` on film; B1404 (3)).
 * Lifts Sal's eye whites to V1's target with zero new draws and zero new lights;
 * scales with `now.lamp` and drops to 0 when the lamp is out.
 */
export const SAL_EYE_SCLERA_FILL_ROUGH: readonly [number, number, number] = [0.54, 0.54, 0.48];
/** B3031 (1) / m98 (6/6 both readers): Sal film neutral-ivory sclera fill + upper-lid/side-ball shade + 0.70 diffuse cap. */
export const SAL_EYE_SCLERA_FILL_FILM: readonly [number, number, number] = [0.40, 0.68, 0.66];
export const SAL_EYE_LID_SHADE_FILM = {
  floor: 0.44,
  lo: -0.08,
  hi: 0.36,
  sideFloor: 0.72,
  sideLo: 0.58,
  sideHi: 0.90,
  // B3412 / B3444 (2): lower-lid rim contact shade on Sal film sclera (>= 3 levels margin on both eyes at blink_half).
  lowerFloor: 0.84,
  lowerLo: -0.10,
  lowerHi: -0.30,
} as const;
export const SAL_EYE_SCLERA_CAP_FILM = 0.70;
/** B2737 (1) / w64 (4/4): Sal uses neutral lamp-scaled sclera fill (`SAL_EYE_SCLERA_FILL_*`) with no flat orange target so sclera keeps natural shading and stays under 235. */
export const SAL_EYE_SCLERA_TARGET: readonly [number, number, number] | null = null;

/**
 * Lamp-scaled sclera fill on Donnie's `donnie_clay_eye` material (both tiers; B1404 (4)).
 * Lifts Donnie's eye whites to V1's target with zero new draws and zero new lights;
 * scales with `now.lamp` and drops to 0 when the lamp is out.
 */
/** Linear diffuse radiance target `[R, G, B]` for Donnie's shade-gated sclera fill (B2262 (4)). */
export const DONNIE_EYE_SCLERA_TARGET: readonly [number, number, number] = [0.76, 0.56, 0.40];
export const DONNIE_EYE_SCLERA_FILL: readonly [number, number, number] = [0.33, 0.08, 0.035];

const EYE_PARS_ANCHOR = "#include <lights_pars_begin>";
const EYE_END_ANCHOR = "#include <lights_fragment_end>";

/** Injects each GLSL declaration line at `anchor` only if its identifier is not already present in `src`. */
const injectDeclsOnce = (src: string, anchor: string, decls: readonly string[]): string => {
  const missing = decls.filter((line) => {
    const m = line.match(/\b([A-Za-z_][A-Za-z0-9_]*)\s*(?:=|;)/);
    return !m || !new RegExp(`\\b${m[1]}\\b`).test(src);
  });
  return missing.length > 0 ? src.replace(anchor, `${anchor}\n${missing.join("\n")}`) : src;
};

/** Injects a GLSL block at `anchor` at most once per shader source, keyed by a unique comment marker. */
const injectBlockOnce = (src: string, anchor: string, marker: string, body: string): string => {
  const tag = `/* ${marker} */`;
  if (src.includes(tag)) return src;
  return src.replace(anchor, `${anchor}\n${tag}\n${body}`);
};

/**
 * Pure GLSL injector for the built-eye cornea catchlight (B532, adapted from M70 for Join 37's men rig).
 * Adds ONLY the specular + clearcoat reflection of the real overhead bulb (`uEyeBulbPos`, `uEyeBulbColor`)
 * evaluated on a virtual cornea dome (`cornea` of ball radius) centered on the eyeball node's local `+Z`
 * (`normalMatrix * vec3(0,0,1)`). Runs solely on tagged `eyeball_L` / `eyeball_R` materials; outputs zero
 * when `uEyeBulbColor` is black (lamp off).
 * When `scleraFill` is provided (Vince's `clay_eye` only, B1355 (4)), also adds a lamp-scaled indirect
 * diffuse fill masked to bright sclera pixels (`smoothstep(0.18, 0.35, diffuseColor.g)`), leaving iris,
 * pupil, and specular catchlight untouched and outputting zero when `uEyeLamp <= 0`.
 */
export const injectEyePointShader = (
  fragmentShader: string,
  cfg: EyesPointConfig,
  bias: readonly [number, number] = [0, 0],
  scleraFill: readonly [number, number, number] | null = null,
  scleraTarget: readonly [number, number, number] | null = null,
  scleraPull = false,
  donnieShade: readonly [number, number] | null = null,
  lidShade: {
    readonly floor: number;
    readonly lo: number;
    readonly hi: number;
    readonly sideFloor?: number;
    readonly sideLo?: number;
    readonly sideHi?: number;
    readonly lowerFloor?: number;
    readonly lowerLo?: number;
    readonly lowerHi?: number;
  } | null = null,
  scleraCap = 0,
): string => {
  if (!fragmentShader.includes(EYE_PARS_ANCHOR) || !fragmentShader.includes(EYE_END_ANCHOR)) {
    throw new Error("three.js physical fragment shader anchors missing for B532 eyesPoint");
  }
  if (fragmentShader.includes("/* world.lights:eyePoint */")) return fragmentShader;
  const keep = 1 - cfg.cornea;
  const keep2 = keep * keep;
  const rough = cfg.roughness;
  const bx = bias[0];
  const by = bias[1];
  const parsDecls = [
    "uniform vec3 uEyeBulbPos;",
    "uniform vec3 uEyeBulbColor;",
    "uniform float uEyeSpecKnee;",
    "uniform mat3 normalMatrix;",
    "uniform mat4 modelViewMatrix;",
  ];
  if (scleraFill || scleraTarget) parsDecls.push("uniform float uEyeLamp;");
  const scleraLines = scleraTarget
    ? donnieShade
      ? [
          "  if ( uEyeLamp > 0.0 ) {",
          // B2262 (5): floor 0.22..0.34 zeroes the 12 pupil-rim vertices (G=0.195) while covering all sclera (G>=0.315).
          "    float wSclera = smoothstep( 0.22, 0.34, diffuseColor.g );",
          "    float wEyeSpecPeak = max( reflectedLight.directSpecular.r, max( reflectedLight.directSpecular.g, reflectedLight.directSpecular.b ) );",
          "    float wSpecHold = 1.0 - smoothstep( 0.45, 0.75, wEyeSpecPeak );",
          "    vec3 wRefV = ( viewMatrix * vec4( 0.857, 1.2909, 0.0, 1.0 ) ).xyz;",
          "    vec3 wUpV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );",
          "    vec3 wSideV = normalize( ( viewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz );",
          "    float wRelY = dot( ( -vViewPosition ) - wRefV, wUpV );",
          "    vec3 wEyeCenterV = ( modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;",
          "    float wSideZ = dot( wEyeCenterV - wRefV, wSideV );",
          // B2301 (2)-(3): S2 (lidFloor, sideFloor) monotonic upper-lid overhang shade (darkest at lid edge, rising downward).
          `    float wLidShade = mix( 1.25, ${donnieShade[0].toFixed(4)}, smoothstep( -0.0010, 0.0036, wRelY ) );`,
          `    float wSideShade = mix( ${donnieShade[1].toFixed(4)}, 1.0, smoothstep( -0.025, 0.025, -wSideZ ) );`,
          "    vec3 wTarget = vec3( " +
            `${scleraTarget[0].toFixed(4)}, ${scleraTarget[1].toFixed(4)}, ${scleraTarget[2].toFixed(4)} ) * ( wLidShade * wSideShade );`,
          "    vec3 wBase = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular;",
          "    vec3 wFill = ( wTarget - wBase ) * 0.96;",
          "    reflectedLight.indirectDiffuse += wFill * uEyeLamp * wSclera * wSpecHold;",
          "  }",
        ]
      : [
          "  if ( uEyeLamp > 0.0 ) {",
          "    float wSclera = smoothstep( 0.18, 0.32, diffuseColor.g );",
          "    float wEyeSpecPeak = max( reflectedLight.directSpecular.r, max( reflectedLight.directSpecular.g, reflectedLight.directSpecular.b ) );",
          scleraPull
            ? "    float wSpecHold = 1.0 - smoothstep( 0.45, 0.75, wEyeSpecPeak );"
            : "    float wSpecHold = 1.0 - smoothstep( 0.05, 0.25, wEyeSpecPeak );",
          scleraPull
            ? "    vec3 wBase = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular;"
            : "    vec3 wBase = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;",
          scleraPull
            ? `    vec3 wFill = ( vec3( ${scleraTarget[0].toFixed(4)}, ${scleraTarget[1].toFixed(4)}, ${scleraTarget[2].toFixed(4)} ) - wBase ) * 0.985;`
            : `    vec3 wFill = max( vec3( 0.0 ), vec3( ${scleraTarget[0].toFixed(4)}, ${scleraTarget[1].toFixed(4)}, ${scleraTarget[2].toFixed(4)} ) - wBase ) * 0.92;`,
          "    reflectedLight.indirectDiffuse += wFill * uEyeLamp * wSclera * wSpecHold;",
          "  }",
        ]
    : scleraFill
      ? [
          "  if ( uEyeLamp > 0.0 ) {",
          `    float wSclera = smoothstep( ${lidShade ? "0.18, 0.32" : "0.24, 0.38"}, diffuseColor.g );`,
          "    float wEyeSpecPeak = max( reflectedLight.directSpecular.r, max( reflectedLight.directSpecular.g, reflectedLight.directSpecular.b ) );",
          `    float wSpecHold = 1.0 - smoothstep( ${lidShade ? "0.45, 0.75" : "0.05, 0.25"}, wEyeSpecPeak );`,
          `    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( ${scleraFill[0].toFixed(4)}, ${scleraFill[1].toFixed(4)}, ${scleraFill[2].toFixed(4)} ) * uEyeLamp * wSclera * wSpecHold;`,
          ...(lidShade
            ? [
                "    vec3 wUpV = normalize( ( modelViewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );",
                "    vec3 wLidN = normalize( geometryPosition - modelViewMatrix[ 3 ].xyz );",
                "    float wUpN = dot( wLidN, wUpV );",
                `    float wLidShade = mix( 1.0, ${lidShade.floor.toFixed(4)}, smoothstep( ${lidShade.lo.toFixed(4)}, ${lidShade.hi.toFixed(4)}, wUpN ) );`,
                ...(lidShade.lowerFloor !== undefined && lidShade.lowerLo !== undefined && lidShade.lowerHi !== undefined
                  ? [
                      `    wLidShade *= mix( 1.0, ${lidShade.lowerFloor.toFixed(4)}, smoothstep( ${(-lidShade.lowerLo).toFixed(4)}, ${(-lidShade.lowerHi).toFixed(4)}, -wUpN ) );`,
                    ]
                  : []),
                ...(lidShade.sideFloor !== undefined && lidShade.sideLo !== undefined && lidShade.sideHi !== undefined
                  ? [
                      "    vec3 wFwdV = normalize( ( modelViewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz );",
                      "    float wFwdN = clamp( dot( wLidN, wFwdV ), 0.0, 1.0 );",
                      `    float wSideShade = mix( ${lidShade.sideFloor.toFixed(4)}, 1.0, smoothstep( ${lidShade.sideLo.toFixed(4)}, ${lidShade.sideHi.toFixed(4)}, wFwdN ) );`,
                      "    float wMul = mix( 1.0, wLidShade * wSideShade, wSclera );",
                    ]
                  : ["    float wMul = mix( 1.0, wLidShade, wSclera );"]),
                "    reflectedLight.directDiffuse *= wMul;",
                "    reflectedLight.indirectDiffuse *= wMul;",
              ]
            : []),
          ...(scleraCap > 0
            ? [
                "    vec3 wScleraSum = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;",
                "    float wSumMax = max( wScleraSum.r, max( wScleraSum.g, wScleraSum.b ) );",
                `    float wCap = mix( 1.0, min( 1.0, ${scleraCap.toFixed(4)} / max( wSumMax, 0.0001 ) ), wSclera );`,
                "    reflectedLight.directDiffuse *= wCap;",
                "    reflectedLight.indirectDiffuse *= wCap;",
              ]
            : []),
          "  }",
        ]
      : [];
  const mirror = [
    EYE_END_ANCHOR,
    "#ifdef STANDARD",
    "{",
    "  reflectedLight.directSpecular = vec3( 0.0 );",
    "  #ifdef USE_CLEARCOAT",
    "  clearcoatSpecularDirect = vec3( 0.0 );",
    "  #endif",
    "  float wEyeLum = max( uEyeBulbColor.r, max( uEyeBulbColor.g, uEyeBulbColor.b ) );",
    "  if ( wEyeLum > 0.0 ) {",
    "    vec3 wBulbView = ( viewMatrix * vec4( uEyeBulbPos, 1.0 ) ).xyz;",
    "    vec3 wLightDir = normalize( wBulbView - geometryPosition );",
    `    vec3 wForward = normalize( normalMatrix * vec3( ${bx.toFixed(6)}, ${by.toFixed(6)}, 1.0 ) );`,
    "    vec3 wHalf = normalize( wLightDir + geometryViewDir );",
    "    float wLean = dot( wHalf, wForward );",
    "    if ( wLean > 0.0 ) {",
    "      vec3 wTan = wHalf - wLean * wForward;",
    "      float wTanLen = length( wTan );",
    "      vec3 wHalfCap = ( wTanLen > 0.42 ) ? normalize( wForward * sqrt( 1.0 - 0.42 * 0.42 ) + ( wTan / wTanLen ) * 0.42 ) : wHalf;",
    "      float wLeanCap = dot( wHalfCap, wForward );",
    `      vec3 wAt = ( sqrt( ${keep2.toFixed(6)} * ( wLeanCap * wLeanCap - 1.0 ) + 1.0 ) - ${keep.toFixed(6)} * wLeanCap ) * wHalfCap + ${keep.toFixed(6)} * wForward;`,
    "      vec3 wBall = normalize( geometryPosition - modelViewMatrix[ 3 ].xyz );",
    "      vec3 wCornea = wBall - wAt + wHalf;",
    "      wCornea /= max( length( wCornea ), 0.0001 );",
    "      PhysicalMaterial wWet = material;",
    `      wWet.roughness = ${rough.toFixed(6)};`,
    "      #ifdef USE_CLEARCOAT",
    `      wWet.clearcoatRoughness = ${rough.toFixed(6)};`,
    "      #endif",
    "      IncidentLight wEyeLight;",
    "      wEyeLight.direction = wLightDir;",
    "      wEyeLight.color = uEyeBulbColor;",
    "      wEyeLight.visible = true;",
    "      vec3 wGiven = reflectedLight.directDiffuse;",
    "      RE_Direct( wEyeLight, geometryPosition, wCornea, geometryViewDir, wCornea, wWet, reflectedLight );",
    "      reflectedLight.directDiffuse = wGiven;",
    "      #ifdef USE_CLEARCOAT",
    "      vec3 wEyeSpec = ( reflectedLight.directSpecular + clearcoatSpecularDirect * material.clearcoat ) / ( 1.0 + 0.65 * material.clearcoat );",
    "      clearcoatSpecularDirect = vec3( 0.0 );",
    "      #else",
    "      vec3 wEyeSpec = reflectedLight.directSpecular;",
    "      #endif",
    "      wEyeSpec *= 2.0;",
    "      float wSpecMax = max( wEyeSpec.r, max( wEyeSpec.g, wEyeSpec.b ) );",
    "      if ( wSpecMax > 0.0001 ) {",
    "        float wKnee = ( wSpecMax * uEyeSpecKnee ) / ( uEyeSpecKnee + wSpecMax );",
    "        wEyeSpec *= ( wKnee / wSpecMax );",
    "      }",
    "      reflectedLight.directSpecular = wEyeSpec;",
    "    }",
    "  }",
    ...scleraLines,
    "}",
    "#endif",
  ].join("\n");
  const withPars = injectDeclsOnce(fragmentShader, EYE_PARS_ANCHOR, parsDecls);
  return injectBlockOnce(withPars, EYE_END_ANCHOR, "world.lights:eyePoint", mirror.replace(`${EYE_END_ANCHOR}\n`, ""));
};

/**
 * Tags all built `eyeball_L` / `eyeball_R` mesh materials under `root` once with the B532 catchlight hook
 * (and, on Vince's `clay_eye`, the B1355 (4) lamp-scaled sclera fill).
 * Returns the number of newly tagged materials. Skips non-PBR materials and materials declaring `W_EYE_OWN_POINT`.
 */
export const tagBuiltEyes = (
  root: THREE.Object3D,
  uniforms: EyePointUniforms,
  cfg: EyesPointConfig | null,
  seen: WeakSet<THREE.Material>,
  tier: "rough" | "film" | "preview" = "film",
): number => {
  if (!cfg) return 0;
  let added = 0;
  const isUnder = (obj: THREE.Object3D, ancestorName: string): boolean => {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur.name === ancestorName) return true;
      cur = cur.parent;
    }
    return false;
  };
  const tagOne = (
    mat: THREE.Material,
    bias: readonly [number, number],
    underVince: boolean,
    underSal: boolean,
    underDonnie: boolean,
    isVinceRoughViewerR = false,
  ): void => {
    if (seen.has(mat)) return;
    seen.add(mat);
    if (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
    if (mat.defines && EYE_OWN_POINT in mat.defines) return;
    const scleraFill =
      underVince && mat.name === "clay_eye"
        ? tier === "rough"
          ? isVinceRoughViewerR
            ? VINCE_EYE_SCLERA_FILL_ROUGH_R
            : VINCE_EYE_SCLERA_FILL_ROUGH
          : VINCE_EYE_SCLERA_FILL
        : underSal && mat.name === "clay_eye_atlas"
          ? SAL_EYE_SCLERA_FILL_ROUGH
          : underSal && mat.name === "clay_eye.001"
            ? SAL_EYE_SCLERA_FILL_FILM
            : underDonnie && mat.name === "donnie_clay_eye"
              ? DONNIE_EYE_SCLERA_FILL
              : null;
    const scleraTarget: readonly [number, number, number] | null =
      underVince && mat.name === "clay_eye"
        ? VINCE_EYE_SCLERA_TARGET
        : underSal && (mat.name === "clay_eye_atlas" || mat.name === "clay_eye.001")
          ? SAL_EYE_SCLERA_TARGET
          : underDonnie && mat.name === "donnie_clay_eye"
            ? DONNIE_EYE_SCLERA_TARGET
            : null;
    const scleraPull = false;
    const donnieShade: readonly [number, number] | null =
      underDonnie && mat.name === "donnie_clay_eye" ? [0.50, 0.64] : null;
    const lidShade: {
      readonly floor: number;
      readonly lo: number;
      readonly hi: number;
      readonly sideFloor?: number;
      readonly sideLo?: number;
      readonly sideHi?: number;
      readonly lowerFloor?: number;
      readonly lowerLo?: number;
      readonly lowerHi?: number;
    } | null =
      underVince && mat.name === "clay_eye"
        ? VINCE_EYE_LID_SHADE
        : underSal && mat.name === "clay_eye.001"
          ? SAL_EYE_LID_SHADE_FILM
          : null;
    const scleraCap =
      underVince && mat.name === "clay_eye"
        ? VINCE_EYE_SCLERA_CAP
        : underSal && mat.name === "clay_eye.001"
          ? SAL_EYE_SCLERA_CAP_FILM
          : 0;
    const prevCompile = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey;
    const targetKey = (t: readonly [number, number, number] | null): string =>
      t
        ? `.st.${t[0].toFixed(3)}.${t[1].toFixed(3)}.${t[2].toFixed(3)}${scleraPull ? ".p" : ""}${donnieShade ? `.ds.${donnieShade[0].toFixed(2)}.${donnieShade[1].toFixed(2)}` : ""}`
        : "";
    const lidShadeKey = lidShade
      ? `.ls.${lidShade.floor.toFixed(2)}.${lidShade.lo.toFixed(2)}.${lidShade.hi.toFixed(2)}${lidShade.sideFloor !== undefined ? `.ss.${lidShade.sideFloor.toFixed(2)}` : ""}${lidShade.lowerFloor !== undefined ? `.ll.${lidShade.lowerFloor.toFixed(2)}` : ""}`
      : "";
    const capKey = scleraCap > 0 ? `.cap.${scleraCap.toFixed(2)}` : "";
    const scleraKey = scleraFill
      ? `.sf.${scleraFill[0].toFixed(3)}.${scleraFill[1].toFixed(3)}.${scleraFill[2].toFixed(3)}${targetKey(scleraTarget)}${lidShadeKey}${capKey}`
      : "";
    const keySuffix = `|world.eye-point.${cfg.cornea.toFixed(3)}.${cfg.roughness.toFixed(3)}.${bias[0].toFixed(3)}.${bias[1].toFixed(3)}${scleraKey}`;
    mat.onBeforeCompile = (shader, renderer) => {
      if (prevCompile) prevCompile.call(mat, shader, renderer);
      shader.uniforms.uEyeBulbPos = uniforms.uEyeBulbPos;
      shader.uniforms.uEyeBulbColor = uniforms.uEyeBulbColor;
      shader.uniforms.uEyeSpecKnee = uniforms.uEyeSpecKnee ?? { value: EYE_SPEC_KNEE };
      if (scleraFill || scleraTarget) shader.uniforms.uEyeLamp = uniforms.uEyeLamp;
      shader.fragmentShader = injectEyePointShader(
        shader.fragmentShader,
        cfg,
        bias,
        scleraFill,
        scleraTarget,
        scleraPull,
        donnieShade,
        lidShade,
        scleraCap,
      );
    };
    mat.customProgramCacheKey = () => `${prevKey ? prevKey.call(mat) : ""}${keySuffix}`;
    mat.needsUpdate = true;
    added++;
  };
  const tagMesh = (
    mesh: THREE.Mesh,
    bias: readonly [number, number],
    underVince: boolean,
    underSal: boolean,
    underDonnie: boolean,
    isVinceRoughViewerR = false,
  ): void => {
    if (!mesh.isMesh || !mesh.material) return;
    if (Array.isArray(mesh.material)) {
      if (isVinceRoughViewerR) {
        mesh.material = mesh.material.map((m) => (m.name === "clay_eye" ? m.clone() : m));
      }
      for (const m of mesh.material) tagOne(m, bias, underVince, underSal, underDonnie, isVinceRoughViewerR);
    } else {
      if (isVinceRoughViewerR && mesh.material.name === "clay_eye") {
        mesh.material = mesh.material.clone();
      }
      tagOne(mesh.material, bias, underVince, underSal, underDonnie, isVinceRoughViewerR);
    }
  };
  root.traverse((obj) => {
    if (!EYE_NODE_NAMES.has(obj.name) && !obj.name.startsWith("eyeball_L") && !obj.name.startsWith("eyeball_R")) return;
    const underSal = isUnder(obj, "sal.built");
    const underVince = isUnder(obj, "vince.built");
    const underDonnie = isUnder(obj, "donnie.built");
    const isVinceRoughViewerR = underVince && tier === "rough" && obj.name.startsWith("eyeball_L");
    const bias: readonly [number, number] = underSal
      ? (cfg.biasByMan?.sal ?? cfg.salBias)
      : underVince
        ? (cfg.biasByMan?.vince ?? cfg.salBias)
        : underDonnie
          ? (cfg.biasByMan?.donnie ?? cfg.salBias)
          : cfg.salBias;
    if ((obj as THREE.Mesh).isMesh) {
      tagMesh(obj as THREE.Mesh, bias, underVince, underSal, underDonnie, isVinceRoughViewerR);
    } else {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          tagMesh(child as THREE.Mesh, bias, underVince, underSal, underDonnie, isVinceRoughViewerR);
        }
      });
    }
  });
  return added;
};

export interface LightsNow extends GroupLevels {
  /** The bulb and the point it hangs from, in room space, now. */
  bulb: readonly [number, number, number];
  pivot: readonly [number, number, number];
  /** Struck flare tip and level (0..1) from `flareLight`, or null when unlit (B4894 (4)(b)). */
  flare?: { tip: readonly [number, number, number]; level: number } | null;
}
export interface SeatLights {
  top: THREE.SpotLight;
  fill: THREE.SpotLight;
}
export interface WorldLights {
  group: THREE.Group;
  lamp: THREE.SpotLight;
  /** Legacy wide spot (strength 0 and omitted from `group` now that `men` replaces it). */
  wide: THREE.SpotLight;
  /** Per-seat non-shadow men's light rig (steep overhead crown `top` + back-set chest/chin `fill`). */
  men: Record<SeatName, SeatLights>;
  neon: THREE.PointLight;
  /** Struck shop flare red PointLight (0xff3418, reach 6 m, strength 1.6 * level; B4894 (4)(b)). */
  flare: THREE.PointLight;
  /** Shared catchlight uniforms updated by `set()` (B532; zero extra lights or draws). */
  eyePoint: EyePointUniforms;
  set(now: LightsNow, frame: FrameInfo): void;
}

/** Player-hand mesh names that receive the warm lamp-linked fill (and `_part`-gated cuff lift on `rough`). */
export const HAND_FILL_NAMES: ReadonlySet<string> = new Set([
  "left_hand",
  "right_hand",
  "left_hand_clay",
  "right_hand_clay",
  "left_hand_nails",
  "right_hand_nails",
  "left_watch_strap",
  "left_watch_case",
  "left_cuff_button",
  "right_cuff_button",
]);

/** Player-hand skin mesh names (clay skin on `film`, or `_part === 0` on `rough`) that receive the B1332 (2) skin lift. */
export const HAND_SKIN_NAMES: ReadonlySet<string> = new Set([
  "left_hand",
  "right_hand",
  "left_hand_clay",
  "right_hand_clay",
]);

/** B1332 (2) / B2089 (3): Unified player-hand skin grade (identical on `rough` `_part < 0.5` and `film` clay meshes). */
export const PLAYER_HAND_SKIN_GRADE = {
  desat: 0.18,
  scale: [0.62, 0.63, 0.68] as readonly [number, number, number],
} as const;

/** B2089 (3) / B2154 (1): Unified player-hand denim cuff & sleeve grade (identical on `rough` `_part == 1` and `film` denim cuff/sleeve meshes). */
export const PLAYER_HAND_CUFF_GRADE = {
  desat: 0.50,
  scale: [0.68, 0.73, 0.77] as readonly [number, number, number],
} as const;

/** Player-hand denim cuff mesh names without `_part` (`film` tier) that receive the cuff lift directly. */
export const HAND_CUFF_LIFT_NAMES: ReadonlySet<string> = new Set([
  "left_denim_cuff",
  "right_denim_cuff",
]);

/** Hand GLB meshes intentionally outside fill/lift (identical watch dial on both tiers; rough shadow-only proxies). */
export const HAND_EXEMPT_NAMES: ReadonlySet<string> = new Set([
  "left_watch_dial",
  "left_hand_shadow",
  "right_hand_shadow",
]);

/** Sal's `_HEAD_AO` darkening exponent (B1159 (b) / B1236 (2) / B1244 (2)(b)): locked at 0.0 (no `_HEAD_AO` darkening). */
export const SAL_HEAD_AO_EXPONENT = 0.0;

/** Shared uniform for state-gated men's held-card fill (`cardHeldSeat` 1..3 on `"every card"`, B1224 / B1236 (3)). Zero when lamp is off. */
export const HELD_CARD_FILL_UNIFORM = { value: new THREE.Vector3(0, 0, 0) };

/**
 * Shared uniforms for the player's held cards (`cardHeldSeat === 4`, B1271 (4) / B1280 (3)).
 * `HELD_CARD_FILL_YOU_UNIFORM` carries the lamp-scaled fill radiance (zero when lamp is off);
 * `HELD_CARD_FILL_YOU_FROM_UNIFORM` places the fill origin upper-left of the player's seat so the
 * fanned cards receive a natural directional gradient instead of a single flat value.
 */
export const HELD_CARD_FILL_YOU_FROM_POINT: readonly [number, number, number] = [-0.35, 1.30, 0.56];
export const HELD_CARD_FILL_YOU_COLOR: readonly [number, number, number] = [0.65, 1.04, 1.55];
export const HELD_CARD_FILL_YOU_UNIFORM = { value: new THREE.Vector3(0, 0, 0) };
export const HELD_CARD_FILL_YOU_FROM_UNIFORM = { value: new THREE.Vector3(...HELD_CARD_FILL_YOU_FROM_POINT) };

/**
 * B3284 (2): Agreed glTF extras field (`extras.mouthInside` -> `userData.mouthInside`)
 * written by `pipeline/mouth/fit_mouth.py` on the head mesh. When present, the mouth
 * builder's piece carries its own hollow shade, so the game's Vince mouth-inside
 * darkening switch stays OFF on that head.
 */
export const headHasOwnMouthShade = (head: THREE.Object3D): boolean =>
  Boolean(head.userData?.mouthInside || head.parent?.userData?.mouthInside);

export const buildLights = (parent: THREE.Object3D, neonAt: readonly [number, number, number]): WorldLights => {
  const g = look.lightGroups;
  const lampColour = new THREE.Color(g.lamp.colour);
  const eyePoint: EyePointUniforms = {
    uEyeBulbPos: { value: new THREE.Vector3() },
    uEyeBulbColor: { value: new THREE.Vector3() },
    uEyeLamp: { value: 0 },
    uEyeSpecKnee: { value: EYE_SPEC_KNEE },
  };
  if (typeof window !== "undefined") {
    (window as unknown as { __setEyeSpecKnee?: (v: number) => void }).__setEyeSpecKnee = (v: number) => {
      if (eyePoint.uEyeSpecKnee) eyePoint.uEyeSpecKnee.value = v;
    };
  }
  const eyeSeen = new WeakSet<THREE.Material>();
  let eyeTaggedCount = 0;
  let eyeScanCalls = 0;
  const handSeen = new WeakSet<THREE.Material>();
  let handTaggedCount = 0;
  let handScanCalls = 0;
  const uHandFillColor = { value: new THREE.Vector3(0, 0, 0) };
  /** B3216 (2) / m143: cone-outside directional overhead-bulb key on raised player-hand skin only. */
  const uHandBulbPos = { value: new THREE.Vector3(0, 1.61, 0) };
  const HAND_FAN_KEY_GAIN = 3.0;
  /** B3876 / m258 (2/2 readers: m2, ka7): cone-outside directional overhead-bulb key on player denim sleeves/cuffs. */
  const HAND_CUFF_KEY_GAIN = 4.5;
  const HAND_FILL_STRENGTH = 0.38;
  const headFeltSeen = new WeakSet<THREE.Material>();
  let headFeltTaggedCount = 0;
  let headFeltScanCalls = 0;
  const uHeadFeltLamp = { value: new THREE.Vector3(0, 0, 0) };
  const uSalRimColor = { value: new THREE.Vector3(0, 0, 0) };
  const uSalBrowBandStrength = { value: SAL_BROW_BAND_STRENGTH };
  const uDonnieLowerLidGain = { value: 0 };
  if (typeof window !== "undefined") {
    (window as unknown as { __setSalBrowBandStrength?: (v: number) => void }).__setSalBrowBandStrength = (v: number) => {
      uSalBrowBandStrength.value = v;
    };
  }
  const trialQuery = typeof location === "undefined" ? null : new URLSearchParams(location.search);
  const MEN_GRADE_OFF = trialQuery?.get("mengrade") === "0";
  const SAL_RIM_OFF = trialQuery?.get("salrim") === "0";
  const SAL_HAND_OFF = trialQuery?.get("salhand") === "0";
  const DONNIE_WRAP_OFF = trialQuery?.get("donniewrap") === "0";
  const DONNIE_HAIR_DEFAULT_GAIN = 1.0;
  const donnieHairParam = trialQuery?.get("donniehair");
  const DONNIE_HAIR_SCALE =
    donnieHairParam === null || donnieHairParam === undefined
      ? DONNIE_HAIR_DEFAULT_GAIN
      : Number.isFinite(Number(donnieHairParam))
        ? Math.max(0, Math.min(1, Number(donnieHairParam)))
        : DONNIE_HAIR_DEFAULT_GAIN;
  const DONNIE_HAIR_OFF = DONNIE_HAIR_SCALE <= 0;
  const MEN_HANDS_OFF = trialQuery?.get("menhands") === "0";
  const MEN_HAND_SPECS: Record<string, { scale: string; mask: string | null }> = {
    "vince.built.clay": { scale: "vec3(0.720, 0.525, 0.325)", mask: null },
    vince_clay_skin: { scale: "vec3(0.720, 0.525, 0.325)", mask: null },
    vince_painted: {
      scale: "vec3(0.790, 0.670, 0.520)",
      mask: "smoothstep(0.24, 0.34, diffuseColor.r - diffuseColor.b) * smoothstep(0.10, 0.16, diffuseColor.b)",
    },
    "donnie.built.clay": { scale: "vec3(0.760, 0.645, 0.525)", mask: null },
    donnie_clay_skin: { scale: "vec3(0.760, 0.645, 0.525)", mask: null },
    donnie_painted: {
      scale: "vec3(0.760, 0.675, 0.605)",
      mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",
    },
  };
  const menHandsSeen = new WeakSet<THREE.Material>();
  let menHandsTaggedCount = 0;
  let menHandsScanCalls = 0;
  const heldCardSeen = new WeakSet<THREE.Material>();
  let heldCardTaggedCount = 0;
  let heldCardScanCalls = 0;
  const uMenHandsTint = { value: 0 };
  const HEAD_WRAP_BY_MAT: Record<string, number> = {
    donnie_clay_face: 0.05,
  };
  const uHeadWrapScale = { value: 0 };
  const uDonnieHairGain = { value: 0 };
  const donnieHairSeen = new WeakSet<THREE.Material>();
  let donnieHairTaggedCount = 0;
  let donnieHairScanCalls = 0;
  const salHandSeen = new WeakSet<THREE.Material>();
  const salJacketSeen = new WeakSet<THREE.Material>();
  let salJacketTagged = false;
  let salHandTaggedCount = 0;
  let salHandScanCalls = 0;
  const uSalHandTint = { value: 0 };
  const group = new THREE.Group();
  group.name = "world.lights";
  const cone = liveLampCone(g.lamp);
  const lamp = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, g.lamp.reachM, THREE.MathUtils.degToRad(cone.angleDegrees), cone.softness, 2);
  lamp.name = "world.light.lamp";
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);
  lamp.shadow.bias = g.lamp.shadowBias;
  lamp.shadow.normalBias = g.lamp.shadowNormalBias;
  lamp.shadow.focus = cone.shadowFocus;
  lamp.shadow.radius = g.lamp.shadowRadius;
  lamp.shadow.camera.near = 0.05;
  lamp.shadow.camera.far = g.lamp.reachM;
  const wide = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, 0, THREE.MathUtils.degToRad(g.lamp.wide.angleDegrees), g.lamp.wide.softness, g.lamp.wide.decay);
  wide.name = "world.light.lamp-wide";
  wide.castShadow = false;
  const topShadowCfg = (
    look.lightGroups.lamp.men.top as {
      shadow?: { mapPx: number; bias: number; normalBias: number; radius: number; nearM: number; farM: number; intensity: number };
    }
  ).shadow;
  const makeMenSpot = (name: string, spec: MenSpotSpec, withShadow = false): THREE.SpotLight => {
    const s = new THREE.SpotLight(
      new THREE.Color(g.lamp.colour),
      0,
      0,
      THREE.MathUtils.degToRad(spec.angleDegrees),
      spec.softness,
      spec.decay,
    );
    s.name = name;
    s.castShadow = false;
    if (withShadow && topShadowCfg) {
      s.shadow.mapSize.set(topShadowCfg.mapPx, topShadowCfg.mapPx);
      s.shadow.bias = topShadowCfg.bias;
      s.shadow.normalBias = topShadowCfg.normalBias;
      s.shadow.radius = topShadowCfg.radius;
      s.shadow.intensity = topShadowCfg.intensity;
      s.shadow.camera.near = topShadowCfg.nearM;
      s.shadow.camera.far = topShadowCfg.farM;
    }
    group.add(s, s.target);
    return s;
  };
  const initMen = menRigConfig();
  const men = {
    sal: {
      top: makeMenSpot("world.light.man-top-sal", initMen.top, true),
      fill: makeMenSpot("world.light.man-fill-sal", initMen.fill),
    },
    vince: {
      top: makeMenSpot("world.light.man-top-vince", initMen.top, true),
      fill: makeMenSpot("world.light.man-fill-vince", initMen.fill),
    },
    donnie: {
      top: makeMenSpot("world.light.man-top-donnie", initMen.top, true),
      fill: makeMenSpot("world.light.man-fill-donnie", initMen.fill),
    },
  } satisfies Record<SeatName, SeatLights>;
  const neon = new THREE.PointLight(new THREE.Color(g.neon.colour), 0, g.neon.reachM, 2);
  neon.name = "world.light.neon";
  neon.position.set(neonAt[0], neonAt[1], neonAt[2]);
  const flare = new THREE.PointLight(0xff3418, 0, 6, 2);
  flare.name = "world.light.flare";
  const fill = new THREE.HemisphereLight(new THREE.Color(g.fill.sky), new THREE.Color(g.fill.ground), 0);
  fill.name = "world.light.fill";
  const bounce = new THREE.HemisphereLight(new THREE.Color(g.lamp.bounce.sky), new THREE.Color(g.lamp.bounce.ground), 0);
  bounce.name = "world.light.lamp-bounce";
  group.add(lamp, lamp.target, neon, fill, bounce);
  if (g.lamp.wide.strength > 0) group.add(wide, wide.target);
  parent.add(group);
  const down = new THREE.Vector3();
  const side = new THREE.Vector3();
  const other = new THREE.Vector3();
  const placeMenSpot = (
    spot: THREE.SpotLight,
    spec: MenSpotSpec,
    restX: number,
    restY: number,
    restZ: number,
    ux: number,
    uz: number,
    scale: number,
  ): void => {
    spot.position.set(restX + ux * spec.dr, restY + spec.dy, restZ + uz * spec.dr);
    spot.target.position.set(restX + ux * spec.tr, spec.ty, restZ + uz * spec.tr);
    spot.angle = THREE.MathUtils.degToRad(spec.angleDegrees);
    spot.penumbra = spec.softness;
    spot.decay = spec.decay;
    spot.distance = 0;
    spot.intensity = spec.strength * scale;
  };
  // What each man's top light's shadow map holds (the lead's B2425 (2), Dec 7, 2026): his own head and body and
  // the things on the table (`table`'s `every <kind>` shapes: his glass at his lips shades him), and nothing else.
  // three walks every caster for every casting light and culls by the eye's layers, so the others are left out of
  // a top map in the shape's own shadow hooks, as the far table's caster does it (src/scenes/table/farcast.ts):
  // after the shape's own hook before, the range is set past its end when the shadow camera is another man's top
  // light's (three then makes no draw), and put back before the shape's own hook after. The lamp's map and the
  // eye's own culling are not touched. Only asked for while the top lights cast (film, the lamp on).
  const topMapSeat = new Map<THREE.Camera, SeatName>(SEAT_NAMES.map((seat) => [men[seat].top.shadow.camera, seat]));
  const topMapHook = new WeakMap<THREE.Object3D, THREE.Object3D["onBeforeShadow"]>();
  const holdTopMaps = (): void => {
    let rootObj: THREE.Object3D = parent;
    while (rootObj.parent) rootObj = rootObj.parent;
    rootObj.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh && !(o as THREE.Points).isPoints && !(o as THREE.Line).isLine) return;
      if (!o.castShadow || topMapHook.get(o) === o.onBeforeShadow) return;
      let own: SeatName | null = null;
      for (let cur: THREE.Object3D | null = o; cur && own === null; cur = cur.parent) {
        if (cur.name.startsWith("every ") && cur.parent?.name === "table") return;
        own = SEAT_NAMES.find((seat) => cur!.name === `${seat}.built`) ?? null;
      }
      const before = o.onBeforeShadow;
      const after = o.onAfterShadow;
      let kept: [THREE.BufferGeometry, number, number] | null = null;
      const hook: THREE.Object3D["onBeforeShadow"] = function (this: THREE.Object3D, renderer, object, camera, shadowCamera, geometry, depthMaterial, group) {
        before.call(this, renderer, object, camera, shadowCamera, geometry, depthMaterial, group);
        const seat = topMapSeat.get(shadowCamera);
        if (seat === undefined || seat === own) return;
        kept = [geometry, geometry.drawRange.start, geometry.drawRange.count];
        geometry.setDrawRange((geometry.index ? geometry.index.count : geometry.attributes.position.count) + 3, 0);
      };
      o.onBeforeShadow = hook;
      o.onAfterShadow = function (this: THREE.Object3D, renderer, object, camera, shadowCamera, geometry, depthMaterial, group) {
        if (kept) {
          kept[0].setDrawRange(kept[1], kept[2]);
          kept = null;
        }
        after.call(this, renderer, object, camera, shadowCamera, geometry, depthMaterial, group);
      };
      topMapHook.set(o, hook);
    });
  };
  const set = (now: LightsNow, frame: FrameInfo): void => {
    const live = liveStrengths(now);
    const dx = now.bulb[0] - now.pivot[0];
    const dy = now.bulb[1] - now.pivot[1];
    const dz = now.bulb[2] - now.pivot[2];
    const pendulumLen = Math.hypot(dx, dy, dz);
    down.set(dx, dy, dz).normalize();
    // The bulb is a small ball, not a point: each sample of a frame lights from another spot of it, so the edge of
    // a shadow is soft once the samples are added. The spot is a function of where the sample sits in the shutter.
    const turn = frame.shutter * Math.PI * 2 * 5;
    const out = g.lamp.sourceRadiusM * Math.sqrt((frame.shutter * 7.31) % 1);
    side.set(1, 0, 0).addScaledVector(down, -down.x).normalize();
    other.crossVectors(down, side);
    lamp.position.set(now.bulb[0], now.bulb[1], now.bulb[2]).addScaledVector(side, Math.cos(turn) * out).addScaledVector(other, Math.sin(turn) * out);
    lamp.target.position.copy(lamp.position).add(down);
    lamp.intensity = live.lamp;
    lamp.castShadow = live.lamp > 0;
    const lampShadowPx = frame.tier === "rough" ? 1024 : g.lamp.shadowMapPx;
    if (lamp.shadow.mapSize.width !== lampShadowPx || lamp.shadow.mapSize.height !== lampShadowPx) {
      lamp.shadow.mapSize.set(lampShadowPx, lampShadowPx);
      if (lamp.shadow.map) {
        lamp.shadow.map.dispose();
        lamp.shadow.map = null;
      }
    }
    wide.position.copy(lamp.position);
    wide.target.position.copy(lamp.target.position);
    wide.intensity = live.wide;
    const restX = now.pivot[0];
    const restY = now.pivot[1] - pendulumLen;
    const restZ = now.pivot[2];
    const menCfg = menRigConfig();
    const menCast = Boolean(topShadowCfg) && frame.tier === "film" && live.lamp > 0;
    for (const seat of SEAT_NAMES) {
      const [ux, uz] = SEAT_DIRECTIONS[seat];
      const swingGain = menSwingGain(now.bulb, now.pivot, seat, menCfg.swing);
      const seatScale = now.lamp * menCfg.seats[seat] * swingGain;
      placeMenSpot(men[seat].top, menCfg.top, restX, restY, restZ, ux, uz, seatScale);
      men[seat].top.castShadow = menCast;
      placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale);
    }
    if (menCast) holdTopMaps();
    const neonReachLit = typeof (g.neon as { reachWhenLitM?: number }).reachWhenLitM === "number"
      ? (g.neon as { reachWhenLitM: number }).reachWhenLitM
      : g.neon.reachM;
    neon.distance = THREE.MathUtils.lerp(g.neon.reachM, neonReachLit, Math.min(1, Math.max(0, now.lamp)));
    neon.intensity = live.neon;
    if (now.flare && now.flare.level > 0) {
      flare.position.set(now.flare.tip[0], now.flare.tip[1], now.flare.tip[2]);
      flare.intensity = 1.6 * now.flare.level;
      if (flare.parent !== group) group.add(flare);
    } else {
      flare.intensity = 0;
      if (flare.parent === group) group.remove(flare);
    }
    fill.intensity = live.fill;
    bounce.intensity = live.bounce;
    const eyeCfg = eyesPointConfig();
    eyePoint.uEyeBulbPos.value.set(now.bulb[0], now.bulb[1], now.bulb[2]);
    if (eyeCfg) {
      // Tag built eyeballs even at lamp=0 so neon never leaves a hard specular point on the inner eye (B588 (3)).
      if (eyeTaggedCount < 12 && (eyeScanCalls < 4 || eyeScanCalls % 30 === 0)) {
        eyeTaggedCount += tagBuiltEyes(parent, eyePoint, eyeCfg, eyeSeen, frame.tier);
      }
      eyeScanCalls++;
    }
    if (eyeCfg && now.lamp > 0) {
      const s = now.lamp * eyeCfg.strength;
      eyePoint.uEyeBulbColor.value.set(lampColour.r * s, lampColour.g * s, lampColour.b * s);
      eyePoint.uEyeLamp.value = now.lamp;
    } else {
      eyePoint.uEyeBulbColor.value.set(0, 0, 0);
      eyePoint.uEyeLamp.value = 0;
    }
    const targetHandMeshes = frame.tier === "film" ? 10 : 2;
    if (handTaggedCount < targetHandMeshes && (handScanCalls < 4 || handScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const isFill = HAND_FILL_NAMES.has(o.name);
        const isCuff = HAND_CUFF_LIFT_NAMES.has(o.name);
        if (!isFill && !isCuff) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || handSeen.has(mat)) continue;
          handSeen.add(mat);
          handTaggedCount++;
          const hasPartAttr = Boolean(m.geometry?.attributes?._part);
          const isSkin = HAND_SKIN_NAMES.has(o.name);
          const [hsR, hsG, hsB] = PLAYER_HAND_SKIN_GRADE.scale;
          const hsDesat = PLAYER_HAND_SKIN_GRADE.desat;
          const skinLiftGlsl = `float sY = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(sY), ${hsDesat.toFixed(4)}) * vec3(${hsR.toFixed(4)}, ${hsG.toFixed(4)}, ${hsB.toFixed(4)});`;
          const [hcR, hcG, hcB] = PLAYER_HAND_CUFF_GRADE.scale;
          const hcDesat = PLAYER_HAND_CUFF_GRADE.desat;
          const cuffLiftGlsl = `float cY = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(cY), ${hcDesat.toFixed(4)}) * vec3(${hcR.toFixed(4)}, ${hcG.toFixed(4)}, ${hcB.toFixed(4)});`;
          const fanKeyGlsl = [
            "if (hfShadow > 0.001) {",
            "  float wHCos = dot(normalize(vHandWorldPos - uHandBulbPos), vec3(0.0, -1.0, 0.0));",
            "  float wHConeOut = smoothstep(0.82, 0.72, wHCos);",
            "  float wHGate = hfShadow * wHConeOut;",
            "  if (wHGate > 0.001) {",
            "    vec3 wHBulbV = (viewMatrix * vec4(uHandBulbPos, 1.0)).xyz;",
            "    vec3 wHL = normalize(wHBulbV - geometryPosition);",
            "    float wHNdL = dot(geometryNormal, wHL);",
            "    float wHDiff = pow(clamp((wHNdL + 0.14) / 1.14, 0.0, 1.0), 1.35);",
            "    float wHCrease = mix(0.46, 1.0, smoothstep(-0.35, 0.35, wHNdL));",
            "    reflectedLight.indirectDiffuse *= mix(1.0, wHCrease, wHGate);",
            `    vec3 wHKey = uHandFillColor * vec3(0.96, 1.04, 1.18) * ${HAND_FAN_KEY_GAIN.toFixed(4)};`,
            "    reflectedLight.directDiffuse += diffuseColor.rgb * (wHKey * wHDiff * wHGate);",
            "    vec3 wHHalf = normalize(wHL + geometryViewDir);",
            "    float wHSpec = pow(max(dot(geometryNormal, wHHalf), 0.0), 16.0) * max(wHNdL, 0.0) * 0.05 * (1.0 - material.roughness * 0.65);",
            "    reflectedLight.directSpecular += wHKey * (wHSpec * wHGate);",
            "  }",
            "}",
          ].join("\n");
          const cuffKeyGlsl = [
            "if (hfShadow > 0.001) {",
            "  float wCCos = dot(normalize(vHandWorldPos - uHandBulbPos), vec3(0.0, -1.0, 0.0));",
            "  float wCConeOut = smoothstep(0.82, 0.72, wCCos);",
            "  float wCGate = hfShadow * wCConeOut;",
            "  if (wCGate > 0.001) {",
            "    vec3 wCBulbV = (viewMatrix * vec4(uHandBulbPos, 1.0)).xyz;",
            "    vec3 wCL = normalize(wCBulbV - geometryPosition);",
            "    float wCNdL = dot(geometryNormal, wCL);",
            "    float wCDiff = pow(clamp((wCNdL + 0.14) / 1.14, 0.0, 1.0), 1.35);",
            `    vec3 wCKey = uHandFillColor * vec3(0.96, 1.04, 1.18) * ${HAND_CUFF_KEY_GAIN.toFixed(4)};`,
            "    reflectedLight.directDiffuse += diffuseColor.rgb * (wCKey * wCDiff * wCGate);",
            "  }",
            "}",
          ].join("\n");
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () =>
            `${prevKey ? prevKey() : ""}|${isCuff && !hasPartAttr ? "handCuffLiftV1" : `handFillV2${hasPartAttr ? "|sleeveV1|skinLiftV1" : isSkin ? "|skinLiftV1" : ""}`}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uHandFillColor = uHandFillColor;
            shader.uniforms.uHandBulbPos = uHandBulbPos;
            if (hasPartAttr) {
              let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", [
                "attribute float _part;",
                "varying float vHandPart;",
                "varying vec3 vHandWorldPos;",
              ]);
              vs = injectBlockOnce(vs, "#include <begin_vertex>", "world.lights:handFillV", "vHandPart = _part;");
              vs = injectBlockOnce(
                vs,
                "#include <worldpos_vertex>",
                "world.lights:handFillWP",
                "vHandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
              );
              shader.vertexShader = vs;
              let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
                "uniform vec3 uHandFillColor;",
                "uniform vec3 uHandBulbPos;",
                "varying float vHandPart;",
                "varying vec3 vHandWorldPos;",
              ]);
              fs = injectBlockOnce(
                fs,
                "#include <map_fragment>",
                "world.lights:handFillMap",
                `if (dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  if (vHandPart < 0.5) {
    ${skinLiftGlsl}
  } else if (vHandPart > 0.5 && vHandPart < 1.5) {
    ${cuffLiftGlsl}
  }
}`,
              );
              fs = injectBlockOnce(
                fs,
                "#include <lights_fragment_end>",
                "world.lights:handFillLight",
                `{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  if (vHandPart > 0.5 && vHandPart < 1.5) {
    float lampOn = step(0.0001, dot(uHandFillColor, vec3(1.0)));
    vec3 cuffFill = vec3(0.19, 0.27, 0.38) * lampOn;
    reflectedLight.indirectDiffuse += diffuseColor.rgb * cuffFill * (0.45 + 0.55 * hfShadow) * (0.55 + 0.45 * hfView);
    ${cuffKeyGlsl}
  } else {
    reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));
    if (vHandPart < 0.5) {
      ${fanKeyGlsl}
    }
  }
}`,
              );
              shader.fragmentShader = fs;
            } else if (isCuff) {
              let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", ["varying vec3 vHandWorldPos;"]);
              vs = injectBlockOnce(
                vs,
                "#include <worldpos_vertex>",
                "world.lights:handCuffWP",
                "vHandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
              );
              shader.vertexShader = vs;
              let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
                "uniform vec3 uHandFillColor;",
                "uniform vec3 uHandBulbPos;",
                "varying vec3 vHandWorldPos;",
              ]);
              fs = injectBlockOnce(
                fs,
                "#include <map_fragment>",
                "world.lights:handCuffMap",
                `if (dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  ${cuffLiftGlsl}
}`,
              );
              fs = injectBlockOnce(
                fs,
                "#include <lights_fragment_end>",
                "world.lights:handCuffLight",
                `{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  float lampOn = step(0.0001, dot(uHandFillColor, vec3(1.0)));
  vec3 cuffFill = vec3(0.19, 0.27, 0.38) * lampOn;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * cuffFill * (0.45 + 0.55 * hfShadow) * (0.55 + 0.45 * hfView);
  ${cuffKeyGlsl}
}`,
              );
              shader.fragmentShader = fs;
            } else {
              if (isSkin) {
                let vsS = injectDeclsOnce(shader.vertexShader, "#include <common>", ["varying vec3 vHandWorldPos;"]);
                vsS = injectBlockOnce(
                  vsS,
                  "#include <worldpos_vertex>",
                  "world.lights:handSkinWP",
                  "vHandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
                );
                shader.vertexShader = vsS;
              }
              let frag = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
                "uniform vec3 uHandFillColor;",
                ...(isSkin ? ["uniform vec3 uHandBulbPos;", "varying vec3 vHandWorldPos;"] : []),
              ]);
              if (isSkin) {
                frag = injectBlockOnce(
                  frag,
                  "#include <map_fragment>",
                  "world.lights:handSkinMap",
                  `if (dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  ${skinLiftGlsl}
}`,
                );
              }
              shader.fragmentShader = injectBlockOnce(
                frag,
                "#include <lights_fragment_end>",
                "world.lights:handSkinLight",
                `{\n  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);\n  float hfView = clamp(normal.z, 0.0, 1.0);\n  reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));${isSkin ? `\n${fanKeyGlsl}` : ""}\n}`,
              );
            }
          };
          mat.needsUpdate = true;
        }
      });
    }
    handScanCalls++;
    HELD_CARD_FILL_YOU_FROM_UNIFORM.value.set(
      HELD_CARD_FILL_YOU_FROM_POINT[0],
      HELD_CARD_FILL_YOU_FROM_POINT[1],
      HELD_CARD_FILL_YOU_FROM_POINT[2],
    );
    uHandBulbPos.value.set(now.bulb[0], now.bulb[1], now.bulb[2]);
    if (now.lamp > 0) {
      const hs = Math.min(1, now.lamp) * HAND_FILL_STRENGTH;
      uHandFillColor.value.set(lampColour.r * hs, lampColour.g * hs, lampColour.b * hs);
      const cs = now.lamp * g.lamp.men.fill.strength;
      HELD_CARD_FILL_UNIFORM.value.set(lampColour.r * cs, lampColour.g * cs, lampColour.b * cs);
      const ys = Math.min(1, now.lamp);
      HELD_CARD_FILL_YOU_UNIFORM.value.set(
        HELD_CARD_FILL_YOU_COLOR[0] * ys,
        HELD_CARD_FILL_YOU_COLOR[1] * ys,
        HELD_CARD_FILL_YOU_COLOR[2] * ys,
      );
    } else {
      uHandFillColor.value.set(0, 0, 0);
      HELD_CARD_FILL_UNIFORM.value.set(0, 0, 0);
      HELD_CARD_FILL_YOU_UNIFORM.value.set(0, 0, 0);
    }
    if (headFeltTaggedCount < 3 && (headFeltScanCalls < 4 || headFeltScanCalls % 30 === 0)) {
      const t0 = typeof performance !== "undefined" ? performance.now() : 0;
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || o.name !== "head") return;
        const m = o as THREE.Mesh;
        const manKey = manKeyOfHead(m);
        const skinSpec = manKey ? MEN_SKIN_GRADE[manKey] : undefined;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || headFeltSeen.has(mat) || !skinSpec) continue;
          headFeltSeen.add(mat);
          headFeltTaggedCount++;
          const [gr, gg, gb] = skinSpec.grade;
          const [mcx, mcy, mcz, mrx, mry, mrz] = skinSpec.mouthBox;
          const salRimOn = !SAL_RIM_OFF && mat.name === "clay_head.004";
          const wrapBase = !DONNIE_WRAP_OFF && manKey === "donnie" ? (HEAD_WRAP_BY_MAT.donnie_clay_face ?? 0) : 0;
          const donnieHairMaskOn = !DONNIE_HAIR_OFF && manKey === "donnie";
          // B3284 (2): Vince's mouth-inside switch lands ON for the game's own mouth and stays OFF
          // where the mouth builder's piece carries its own shade (`userData.mouthInside`).
          const vinceMouthOn =
            manKey === "vince" &&
            !headHasOwnMouthShade(m) &&
            Boolean(m.geometry?.getAttribute("_part"));
          // B4915 (1): rough-only dark lid-crease red clamp over placed pair be506651 (0 film change, 0 rough change outside lid box).
          const vinceRoughLidCreaseOn = vinceMouthOn && frame.tier === "rough";
          const skinGradeOn = !MEN_GRADE_OFF;
          const headFeltStrength =
            frame.tier === "film" && skinSpec.feltStrengthFilm !== undefined
              ? skinSpec.feltStrengthFilm
              : skinSpec.feltStrength;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () =>
            `${prevKey ? prevKey() : ""}|headSkinV3:${manKey}:${mat.name}${skinSpec.feltStrengthFilm !== undefined ? `:${frame.tier}` : ""}${skinGradeOn ? "|sg3" : ""}${salRimOn ? "|sr2" : ""}${manKey === "sal" ? "|sb1" : ""}${manKey === "vince" ? "|vb1" : ""}${manKey === "donnie" ? "|db1|dl1|dfhk1" : ""}${wrapBase > 0 ? `|hw:${wrapBase}` : ""}${donnieHairMaskOn ? "|dh2" : ""}${vinceMouthOn ? "|vm3" : ""}${vinceRoughLidCreaseOn ? "|vlc1" : ""}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uHeadFeltLamp = uHeadFeltLamp;
            if (salRimOn) shader.uniforms.uSalRimColor = uSalRimColor;
            if (manKey === "sal") shader.uniforms.uSalBrowBandStrength = uSalBrowBandStrength;
            if (manKey === "donnie") shader.uniforms.uDonnieLowerLidGain = uDonnieLowerLidGain;
            if (wrapBase > 0) shader.uniforms.uHeadWrapScale = uHeadWrapScale;
            if (donnieHairMaskOn) shader.uniforms.uDonnieHairGain = uDonnieHairGain;
            const headVDecls = [
              "varying vec3 vHeadFeltWorldPos;",
              "varying vec3 vHeadFeltWorldNormal;",
              "varying float vHeadFeltBackPitch;",
              "varying float vHeadFeltObjNormalY;",
              "varying float vHeadOriginWorldX;",
              "varying vec3 vHeadRestPos;",
              ...(donnieHairMaskOn ? ["varying vec3 vHeadLocalPos;"] : []),
              ...(vinceMouthOn ? ["attribute float _part;", "varying float vMouthTeeth;", "varying float vMouthInside;"] : []),
            ];
            let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", headVDecls);
            vs = injectBlockOnce(
              vs,
              "#include <worldpos_vertex>",
              "world.lights:headSkinV",
              `{\n  vHeadRestPos = position;\n  vec4 hfWp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n    hfWp = instanceMatrix * hfWp;\n  #endif\n  hfWp = modelMatrix * hfWp;\n  vHeadFeltWorldPos = hfWp.xyz;\n  vHeadFeltWorldNormal = normalize(mat3(modelMatrix) * objectNormal);\n  vHeadFeltObjNormalY = normalize(objectNormal).y;\n  vHeadOriginWorldX = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;\n  vec3 hfHeadUp = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));\n  vec2 hfOutXZ = normalize(hfWp.xz + vec2(1e-5));\n  vHeadFeltBackPitch = smoothstep(0.04, 0.34, dot(hfHeadUp.xz, hfOutXZ));${donnieHairMaskOn ? "\n  vHeadLocalPos = transformed;" : ""}${vinceMouthOn ? "\n  vMouthTeeth = (_part > 0.5 && _part < 2.5) ? 1.0 : 0.0;\n  vMouthInside = (_part > 2.5 && _part < 5.5) ? 1.0 : 0.0;" : ""}\n}`,
            );
            shader.vertexShader = vs;
            const crownSnippet =
              skinGradeOn && skinSpec.crownSoftCap > 0
                ? `\n  {\n    float crUp = smoothstep(-0.08, 0.24, hfN.y);\n    vec3 crTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n    float crY = dot(crTot, vec3(0.2126, 0.7152, 0.0722));\n    if (crUp > 0.001 && crY > 0.30) {\n      float crEx = crY - 0.30;\n      float crNew = 0.30 + (crEx * ${skinSpec.crownSoftCap.toFixed(4)}) / (${skinSpec.crownSoftCap.toFixed(4)} + crEx);\n      float crScale = mix(1.0, crNew / max(crY, 0.0001), crUp);\n      reflectedLight.directDiffuse *= crScale;\n      reflectedLight.indirectDiffuse *= crScale;\n    }\n  }`
                : "";
            const rimSnippet = salRimOn
              ? `\n  {\n    float srDir = smoothstep(0.42, 0.85, dot(hfN, normalize(vec3(0.95, 0.04, 0.22))));\n    float srFres = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 3.5);\n    float srUp = smoothstep(-0.45, 0.10, hfN.y);\n    float srSide = smoothstep(0.056, 0.086, vHeadFeltWorldPos.x - vHeadOriginWorldX);\n    reflectedLight.indirectDiffuse += uSalRimColor * (srDir * srFres * srUp * srSide * 2.55);\n  }`
              : "";
            const salBrowSnippet =
              manKey === "sal"
                ? `\n  {\n    float sbY = smoothstep(-0.012, -0.004, vHeadRestPos.y) * (1.0 - smoothstep(0.022, 0.032, vHeadRestPos.y));\n    float sbZ = smoothstep(0.005, 0.028, vHeadRestPos.z);\n    float sbX = 1.0 - smoothstep(0.068, 0.095, abs(vHeadRestPos.x));\n    float sbL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float sbWarm = smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b) * smoothstep(0.06, 0.14, sbL);\n    float sbMask = sbY * sbZ * sbX * sbWarm * hfShadow;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * uSalBrowBandStrength) * sbMask;\n  }`
                : "";
            const [vtr, vtg, vtb] = VINCE_BROW_BAND_TINT;
            const vinceBrowSnippet =
              manKey === "vince"
                ? `\n  {\n    float vbY = smoothstep(0.008, 0.018, vHeadRestPos.y) * (1.0 - smoothstep(0.036, 0.048, vHeadRestPos.y));\n    float vbZ = smoothstep(-0.005, 0.018, vHeadRestPos.z);\n    float vbX = 1.0 - smoothstep(0.070, 0.102, abs(vHeadRestPos.x));\n    float vbL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float vbWarm = smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b) * smoothstep(0.05, 0.13, vbL);\n    float vbMask = vbY * vbZ * vbX * vbWarm * hfShadow;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * vec3(${vtr.toFixed(3)}, ${vtg.toFixed(3)}, ${vtb.toFixed(3)}) * ${VINCE_BROW_BAND_STRENGTH.toFixed(3)}) * vbMask;\n  }`
                : "";
            const [dtr, dtg, dtb] = DONNIE_BROW_BAND_TINT;
            const donnieBrowSnippet =
              manKey === "donnie"
                ? `\n  {\n    float dbY = smoothstep(0.008, 0.018, vHeadRestPos.y) * (1.0 - smoothstep(0.036, 0.048, vHeadRestPos.y));\n    float dbZ = smoothstep(-0.005, 0.018, vHeadRestPos.z);\n    float dbX = 1.0 - smoothstep(0.070, 0.102, abs(vHeadRestPos.x));\n    float dbL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float dbWarm = smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b) * smoothstep(0.05, 0.13, dbL);\n    float dbCurY = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722));\n    float dbShade = mix(0.45, 1.35, smoothstep(0.015, 0.14, dbCurY));\n    float dbMask = dbY * dbZ * dbX * dbWarm * hfShadow;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * vec3(${dtr.toFixed(3)}, ${dtg.toFixed(3)}, ${dtb.toFixed(3)}) * ${DONNIE_BROW_BAND_STRENGTH.toFixed(3)} * dbShade) * dbMask;\n  }`
                : "";
            const dl = DONNIE_LOWER_LID_LAUGH_SHADE;
            const donnieLowerLidSnippet =
              manKey === "donnie"
                ? `\n  if (uDonnieLowerLidGain > 0.0001) {\n    float dlX = smoothstep(${dl.xLo.toFixed(3)}, ${dl.xHi.toFixed(3)}, abs(vHeadRestPos.x)) * (1.0 - smoothstep(${dl.xOutLo.toFixed(3)}, ${dl.xOutHi.toFixed(3)}, abs(vHeadRestPos.x)));\n    float dlY = smoothstep(${dl.yLo.toFixed(3)}, ${dl.yHi.toFixed(3)}, vHeadRestPos.y) * (1.0 - smoothstep(${dl.yTopLo.toFixed(3)}, ${dl.yTopHi.toFixed(3)}, vHeadRestPos.y));\n    float dlZ = smoothstep(${dl.zLo.toFixed(3)}, ${dl.zHi.toFixed(3)}, vHeadRestPos.z);\n    float dlUp = smoothstep(${dl.upLo.toFixed(2)}, ${dl.upHi.toFixed(2)}, hfN.y);\n    float dlMask = dlX * dlY * dlZ * dlUp * uDonnieLowerLidGain;\n    float dlScale = mix(1.0, ${dl.minScale.toFixed(2)}, dlMask);\n    reflectedLight.directDiffuse *= dlScale;\n    reflectedLight.indirectDiffuse *= dlScale;\n  }`
                : "";
            const dfhk = DONNIE_FOREHEAD_KNEE;
            const donnieForeheadKneeSnippet =
              manKey === "donnie"
                ? `\n  {\n    float dfhM = smoothstep(${dfhk.yLo.toFixed(3)}, ${dfhk.yHi.toFixed(3)}, vHeadRestPos.y);\n    vec3 dfhTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular;\n    float dfhPeak = max(dfhTot.r, max(dfhTot.g, dfhTot.b));\n    if (dfhPeak > ${dfhk.knee.toFixed(3)} && dfhM > 0.0001) {\n      float dfhOver = dfhPeak - ${dfhk.knee.toFixed(3)};\n      float dfhNew = ${dfhk.knee.toFixed(3)} + dfhOver / (1.0 + dfhOver * ${dfhk.slope.toFixed(3)});\n      float dfhS = mix(1.0, dfhNew / dfhPeak, dfhM);\n      reflectedLight.directDiffuse *= dfhS;\n      reflectedLight.indirectDiffuse *= dfhS;\n      reflectedLight.directSpecular *= dfhS;\n    }\n  }`
                : "";
            const donnieLipKneeSnippet =
              manKey === "donnie"
                ? `\n  {\n    float dlpX = 1.0 - smoothstep(0.048, 0.064, abs(vHeadRestPos.x));\n    float dlpY = smoothstep(-0.155, -0.136, vHeadRestPos.y) * (1.0 - smoothstep(-0.074, -0.064, vHeadRestPos.y));\n    float dlpZ = smoothstep(-0.025, -0.005, vHeadRestPos.z);\n    float dlpM = dlpX * dlpY * dlpZ;\n    vec3 dlpTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular;\n    float dlpPeak = max(dlpTot.r, max(dlpTot.g, dlpTot.b));\n    if (dlpPeak > 0.550 && dlpM > 0.0001) {\n      float dlpOver = dlpPeak - 0.550;\n      float dlpNew = 0.550 + dlpOver / (1.0 + dlpOver * 2.200);\n      float dlpS = mix(1.0, dlpNew / dlpPeak, dlpM);\n      reflectedLight.directDiffuse *= dlpS;\n      reflectedLight.indirectDiffuse *= dlpS;\n      reflectedLight.directSpecular *= dlpS;\n    }\n  }`
                : "";
            const dmfk = DONNIE_MIDFACE_KNEE;
            const donnieMidfaceKneeSnippet =
              manKey === "donnie"
                ? `\n  {\n    float dmfM = smoothstep(${dmfk.yLo.toFixed(3)}, ${dmfk.yLoFull.toFixed(3)}, vHeadRestPos.y) * (1.0 - smoothstep(${dmfk.yHiFull.toFixed(3)}, ${dmfk.yHi.toFixed(3)}, vHeadRestPos.y)) * smoothstep(${dmfk.zLo.toFixed(3)}, ${dmfk.zHi.toFixed(3)}, vHeadRestPos.z) * (1.0 - smoothstep(${dmfk.xHiFull.toFixed(3)}, ${dmfk.xHi.toFixed(3)}, abs(vHeadRestPos.x)));\n    vec3 dmfTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular;\n    float dmfPeak = max(dmfTot.r, max(dmfTot.g, dmfTot.b));\n    if (dmfPeak > ${dmfk.knee.toFixed(3)} && dmfM > 0.0001) {\n      float dmfOver = dmfPeak - ${dmfk.knee.toFixed(3)};\n      float dmfNew = ${dmfk.knee.toFixed(3)} + dmfOver / (1.0 + dmfOver * ${dmfk.slope.toFixed(3)});\n      float dmfS = mix(1.0, dmfNew / dmfPeak, dmfM);\n      reflectedLight.directDiffuse *= dmfS;\n      reflectedLight.indirectDiffuse *= dmfS;\n      reflectedLight.directSpecular *= dmfS;\n    }\n  }`
                : "";
            const donnieHairSnippet = donnieHairMaskOn
              ? `\n  if (uDonnieHairGain > 0.0001) {\n    float dhL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float dhRegion = max(smoothstep(0.050, 0.062, vHeadLocalPos.y), smoothstep(-0.035, -0.055, vHeadLocalPos.z));\n    float dhMask = dhRegion * (1.0 - smoothstep(0.08, 0.14, dhL));\n    vec3 dhScale = mix(vec3(1.0), vec3(${DONNIE_HAIR_HUE_SCALE[0].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[1].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[2].toFixed(3)}), uDonnieHairGain * dhMask);\n    reflectedLight.directDiffuse *= dhScale;\n    reflectedLight.indirectDiffuse *= dhScale;\n  }`
              : "";
            const headFDecls = [
              "uniform vec3 uHeadFeltLamp;",
              ...(salRimOn ? ["uniform vec3 uSalRimColor;"] : []),
              ...(manKey === "sal" ? ["uniform float uSalBrowBandStrength;"] : []),
              ...(manKey === "donnie" ? ["uniform float uDonnieLowerLidGain;"] : []),
              ...(wrapBase > 0 ? ["uniform float uHeadWrapScale;", `const float HEAD_WRAP_W = ${wrapBase.toFixed(4)};`] : []),
              ...(donnieHairMaskOn ? ["uniform float uDonnieHairGain;", "varying vec3 vHeadLocalPos;"] : []),
              ...(vinceMouthOn ? ["varying float vMouthTeeth;", "varying float vMouthInside;"] : []),
              "varying vec3 vHeadFeltWorldPos;",
              "varying vec3 vHeadFeltWorldNormal;",
              "varying float vHeadFeltBackPitch;",
              "varying float vHeadFeltObjNormalY;",
              "varying float vHeadOriginWorldX;",
              "varying vec3 vHeadRestPos;",
            ];
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", headFDecls);
            if (skinGradeOn) {
              fs = injectBlockOnce(
                fs,
                "#include <color_fragment>",
                "world.lights:headSkinGrade",
                [
                  "{",
                  "  float sgL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));",
                  `  vec3 sgMouthD = (vHeadRestPos - vec3(${mcx.toFixed(4)}, ${mcy.toFixed(4)}, ${mcz.toFixed(4)})) / vec3(${mrx.toFixed(4)}, ${mry.toFixed(4)}, ${mrz.toFixed(4)});`,
                  "  float sgMouthKeep = 1.0 - smoothstep(0.75, 1.15, length(sgMouthD));",
                  ...(vinceMouthOn
                    ? [
                        "  sgMouthKeep = max(sgMouthKeep, max(step(0.99, vMouthTeeth), step(0.99, vMouthInside)));",
                        "  float sgOrigMask = smoothstep(0.14, 0.26, sgL) * smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b);",
                        "  float sgCreaseMask = smoothstep(0.004, 0.014, sgL) * smoothstep(0.04, 0.14, (diffuseColor.r - diffuseColor.b) / max(diffuseColor.r, 0.001));",
                        "  float sgMask = max(sgOrigMask, sgCreaseMask) * (1.0 - sgMouthKeep);",
                      ]
                    : [
                        "  float sgMask = smoothstep(0.14, 0.26, sgL) * smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b) * (1.0 - sgMouthKeep);",
                      ]),
                  `  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}), sgMask);`,
                  ...(vinceRoughLidCreaseOn
                    ? [
                        "  {",
                        "    float lcX = smoothstep(0.008, 0.014, abs(vHeadRestPos.x)) * (1.0 - smoothstep(0.054, 0.062, abs(vHeadRestPos.x)));",
                        "    float lcY = smoothstep(-0.026, -0.018, vHeadRestPos.y) * (1.0 - smoothstep(0.026, 0.034, vHeadRestPos.y));",
                        "    float lcZ = smoothstep(0.010, 0.018, vHeadRestPos.z);",
                        "    float lcDark = 1.0 - smoothstep(0.14, 0.22, sgL);",
                        "    float lcRed = smoothstep(0.25, 0.55, (diffuseColor.r - diffuseColor.g) / max(diffuseColor.r, 0.001));",
                        "    float lcMask = lcX * lcY * lcZ * lcDark * lcRed * (1.0 - sgMouthKeep);",
                        "    diffuseColor.r = mix(diffuseColor.r, min(diffuseColor.r, diffuseColor.g * 1.05), lcMask);",
                        "  }",
                      ]
                    : []),
                  "}",
                ].join("\n"),
              );
              fs = injectBlockOnce(
                fs,
                "#include <roughnessmap_fragment>",
                "world.lights:headSkinRough",
                `roughnessFactor = max(roughnessFactor, ${skinSpec.roughMin.toFixed(4)});`,
              );
            }
            const headFeltExpr =
              manKey === "vince"
                ? `mix(0.806, ${headFeltStrength.toFixed(3)}, smoothstep(-0.045, -0.005, vHeadRestPos.y))`
                : headFeltStrength.toFixed(3);
            const vinceMouthSnippet = vinceMouthOn
              ? `\n  {\n    float vmScale = mix(1.0, 0.11, step(0.99, vMouthInside));\n    reflectedLight.directDiffuse *= vmScale;\n    reflectedLight.indirectDiffuse *= vmScale;\n    reflectedLight.directSpecular *= vmScale;\n    reflectedLight.indirectSpecular *= vmScale;\n  }`
              : "";
            const salUpperLipSnippet =
              manKey === "sal"
                ? `\n  {\n    float ulAx = abs(vHeadRestPos.x);\n    float ulCorner = smoothstep(0.024, 0.038, ulAx);\n    float ulX = smoothstep(0.068, 0.042, ulAx);\n    float ulYLo = mix(-0.092, -0.105, ulCorner);\n    float ulYLoIn = mix(-0.080, -0.085, ulCorner);\n    float ulY = smoothstep(ulYLo, ulYLoIn, vHeadRestPos.y) * smoothstep(-0.060, -0.068, vHeadRestPos.y);\n    float ulZ = smoothstep(0.020, 0.048, vHeadRestPos.z);\n    float ulDown = smoothstep(-0.15, -0.58, hfN.y);\n    float ulGain = mix(0.340, 1.0, ulCorner);\n    float ulMask = ulX * ulY * ulZ * ulDown * hfShadow * ulGain;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.45, 0.39, 0.35) * uHeadFeltLamp * ulMask;\n  }`
                : "";
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:headSkinLight",
              `{\n  vec3 hfN = normalize(vHeadFeltWorldNormal);\n  vec3 hfToFelt = normalize(vec3(0.0, 0.72, 0.0) - vHeadFeltWorldPos);\n  float hfFelt = ${skinSpec.feltFloor && skinSpec.feltFloor > 0 ? `mix(${skinSpec.feltFloor.toFixed(3)}, 1.0, smoothstep(${skinSpec.feltLo.toFixed(3)}, ${skinSpec.feltHi.toFixed(3)}, dot(hfN, hfToFelt)))` : `smoothstep(${skinSpec.feltLo.toFixed(3)}, ${skinSpec.feltHi.toFixed(3)}, dot(hfN, hfToFelt))`};\n  float hfDownCap = 1.0 - ${skinSpec.downCap.toFixed(3)} * ${manKey === "donnie" ? "smoothstep(-0.02, -0.85, hfN.y)" : "smoothstep(-0.10, -0.70, hfN.y)"};\n  float hfPitchCap = 1.0 - ${skinSpec.pitchFade.toFixed(3)} * vHeadFeltBackPitch * smoothstep(-0.02, -0.42, vHeadFeltObjNormalY);\n  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n  float hfShadow = smoothstep(${skinSpec.shadowHi.toFixed(3)}, ${skinSpec.shadowLo.toFixed(3)}, hfDirectY);\n  vec3 hfMouthD = (vHeadRestPos - vec3(${mcx.toFixed(4)}, ${mcy.toFixed(4)}, ${mcz.toFixed(4)})) / vec3(${mrx.toFixed(4)}, ${mry.toFixed(4)}, ${mrz.toFixed(4)});\n  float hfMouthOut = smoothstep(0.75, 1.15, length(hfMouthD));\n  reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * ${headFeltExpr}) * (hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut);${crownSnippet}${rimSnippet}${salBrowSnippet}${vinceBrowSnippet}${donnieBrowSnippet}${donnieLowerLidSnippet}${donnieForeheadKneeSnippet}${donnieLipKneeSnippet}${donnieMidfaceKneeSnippet}${donnieHairSnippet}${vinceMouthSnippet}${salUpperLipSnippet}\n}`,
            );
            if (wrapBase > 0 && !fs.includes("/* world.lights:headSkinWrap */")) {
              fs = fs.replace(
                "#include <lights_physical_pars_fragment>",
                THREE.ShaderChunk.lights_physical_pars_fragment.replace(
                  "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );",
                  "/* world.lights:headSkinWrap */\n\tfloat hw = HEAD_WRAP_W * uHeadWrapScale;\n\tfloat dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * ( 1.0 + hw ) ), 0.0, 1.0 );\n\treflectedLight.directDiffuse += ( hw > 0.0 ? ( dotNLWrap * directLight.color ) : irradiance ) * BRDF_Lambert( material.diffuseContribution );",
                ),
              );
            }
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
      if (headFeltTaggedCount > 0 && group.userData.headFeltTagMs === undefined && typeof performance !== "undefined") {
        group.userData.headFeltTagMs = Number((performance.now() - t0).toFixed(3));
      }
    }
    headFeltScanCalls++;
    if (now.lamp > 0) {
      const fs = Math.min(1, now.lamp);
      uHeadFeltLamp.value.set(lampColour.r * fs, lampColour.g * fs, lampColour.b * fs);
      uHeadWrapScale.value = !DONNIE_WRAP_OFF ? fs : 0;
      uDonnieLowerLidGain.value = fs;
    } else {
      uHeadFeltLamp.value.set(0, 0, 0);
      uHeadWrapScale.value = 0;
      uDonnieLowerLidGain.value = 0;
    }
    if (frame.tier === "rough" && now.neon > 0) {
      const ns = Math.min(1, now.neon);
      uSalRimColor.value.set(0.24 * ns, 0.05 * ns, 1.0 * ns);
    } else {
      uSalRimColor.value.set(0, 0, 0);
    }
    // B4101 / m289 (2/2 readers: tz4, ty8): shadow-gated felt-bounce on Sal's jacket (j048), independent of skin-grade toggle.
    if (!salJacketTagged && (salHandScanCalls < 4 || salHandScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || o.name !== "sal_jacket") return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || salJacketSeen.has(mat)) continue;
          salJacketSeen.add(mat);
          salJacketTagged = true;
          const prevC = mat.onBeforeCompile;
          const prevK = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevK ? prevK() : ""}|salJacketBounceV1:0.48`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevC?.(shader, renderer);
            shader.uniforms.uSalJacketLamp = uHeadFeltLamp;
            let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", [
              "varying vec3 vSalJWorldPos;",
              "varying vec3 vSalJWorldNormal;",
            ]);
            vs = injectBlockOnce(
              vs,
              "#include <worldpos_vertex>",
              "world.lights:salJacketV",
              "vSalJWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSalJWorldNormal = normalize(mat3(modelMatrix) * objectNormal);",
            );
            shader.vertexShader = vs;
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
              "uniform vec3 uSalJacketLamp;",
              "varying vec3 vSalJWorldPos;",
              "varying vec3 vSalJWorldNormal;",
            ]);
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:salJacketLight",
              `{
  vec3 sjN = normalize(vSalJWorldNormal);
  vec3 sjToFelt = normalize(vec3(0.0, 0.72, 0.0) - vSalJWorldPos);
  float sjFelt = smoothstep(-0.35, 0.45, dot(sjN, sjToFelt));
  float sjDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float sjShadow = smoothstep(0.08, 0.01, sjDirectY);
  reflectedLight.indirectDiffuse += diffuseColor.rgb * (uSalJacketLamp * vec3(1.05, 0.88, 1.02) * 0.4800) * (sjShadow * (0.25 + 0.75 * sjFelt));
}`,
            );
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
    }
    if (!MEN_GRADE_OFF && salHandTaggedCount < 6 && (salHandScanCalls < 4 || salHandScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || salHandSeen.has(mat)) continue;
          const entry = MEN_BODY_SKIN_MATS[mat.name];
          if (!entry) continue;
          salHandSeen.add(mat);
          salHandTaggedCount++;
          const spec = MEN_BODY_SKIN_GRADE[entry.man];
          const isRoughTier = frame.tier === "rough";
          const isDonniePainted = entry.man === "donnie" && entry.painted;
          const gr = spec.grade[0] * (isRoughTier && !isDonniePainted ? spec.roughComp[0] : 1);
          const gg = spec.grade[1] * (isRoughTier && !isDonniePainted ? spec.roughComp[1] : 1);
          const gb = spec.grade[2] * (isRoughTier && !isDonniePainted ? spec.roughComp[2] : 1);
          const [sbr, sbg, sbb] = spec.shadowBounce;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () =>
            `${prevKey ? prevKey() : ""}|menBodySkinV3:${entry.man}:${entry.painted ? "p" : "c"}:${isRoughTier ? "r" : "f"}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uBodySkinLamp = uHeadFeltLamp;
            let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", [
              "varying vec3 vBodySkinWorldPos;",
              "varying float vBodySkinWorldNY;",
            ]);
            vs = injectBlockOnce(
              vs,
              "#include <worldpos_vertex>",
              "world.lights:menBodySkinV",
              "{\n  vec4 bsWp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n    bsWp = instanceMatrix * bsWp;\n  #endif\n  vBodySkinWorldPos = (modelMatrix * bsWp).xyz;\n  vBodySkinWorldNY = normalize(mat3(modelMatrix) * objectNormal).y;\n}",
            );
            shader.vertexShader = vs;
            const isSalRough = entry.man === "sal" && isRoughTier;
            const maskExpr = entry.painted
              ? "float bsMask = smoothstep(0.54, 0.60, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.30, 0.36, diffuseColor.r - diffuseColor.b);"
              : isSalRough
                ? "float bsMask = smoothstep(0.22, 0.28, diffuseColor.r) * smoothstep(0.16, 0.21, diffuseColor.r - diffuseColor.g) * smoothstep(0.18, 0.23, diffuseColor.r - diffuseColor.b) * (1.0 - smoothstep(0.16, 0.22, diffuseColor.g));"
                : "float bsMask = 1.0;";
            const donnieCompExpr = isDonniePainted
              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`
              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;
            const upExpr =
              entry.man === "donnie"
                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"
                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";
            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";
            const capSnippet =
              spec.capKnee > 0
                ? `\n  if (bsSkinMask > 0.001) {\n    vec3 bsTot = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n    float bsY = dot(bsTot, vec3(0.2126, 0.7152, 0.0722));\n    if (bsUp > 0.001 && bsY > ${spec.capStart.toFixed(4)}) {\n      float bsEx = bsY - ${spec.capStart.toFixed(4)};\n      float bsNew = ${spec.capStart.toFixed(4)} + (bsEx * ${spec.capKnee.toFixed(4)}) / (${spec.capKnee.toFixed(4)} + bsEx);\n      float bsCapScale = mix(1.0, bsNew / max(bsY, 0.0001), bsUp * bsSkinMask);\n      reflectedLight.directDiffuse *= bsCapScale;\n      reflectedLight.indirectDiffuse *= bsCapScale;\n    }\n  }`
                : "";
            const donnieHandLift =
              entry.man === "donnie"
                ? `\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\n    reflectedLight.directDiffuse *= bsDonnieLScale;\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`
                : "";
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
              "uniform vec3 uBodySkinLamp;",
              "varying vec3 vBodySkinWorldPos;",
              "varying float vBodySkinWorldNY;",
              "float bsSkinMask = 0.0;",
            ]);
            fs = injectBlockOnce(
              fs,
              "#include <color_fragment>",
              "world.lights:menBodySkinColor",
              [
                "{",
                `  ${maskExpr}`,
                "  bsSkinMask = bsMask;",
                `  ${donnieCompExpr}`,
                "  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * bsGrade, bsMask);",
                "}",
              ].join("\n"),
            );
            fs = injectBlockOnce(
              fs,
              "#include <roughnessmap_fragment>",
              "world.lights:menBodySkinRough",
              `roughnessFactor = mix(roughnessFactor, max(roughnessFactor, ${spec.roughMin.toFixed(4)}), bsSkinMask);`,
            );
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:menBodySkinLight",
              `{\n  if (bsSkinMask > 0.001) {\n    float bsDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n    float bsShadow = smoothstep(${spec.shadowHi.toFixed(4)}, ${spec.shadowLo.toFixed(4)}, bsDirectY);\n    float bsNearFelt = smoothstep(1.02, 0.94, vBodySkinWorldPos.y);\n    ${upExpr}${donnieHandLift}\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * vec3(${sbr.toFixed(4)}, ${sbg.toFixed(4)}, ${sbb.toFixed(4)})) * (bsShadow * bsNearFelt * bsSkinMask${bounceSide});${capSnippet}\n  }\n}`,
            );
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
    }
    salHandScanCalls++;
    uSalHandTint.value = !SAL_HAND_OFF && now.lamp > 0 ? Math.min(1, now.lamp) : 0;
    if (!DONNIE_HAIR_OFF && donnieHairTaggedCount < 2 && (donnieHairScanCalls < 4 || donnieHairScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || donnieHairSeen.has(mat) || mat.name !== "donnie_clay_hair") continue;
          donnieHairSeen.add(mat);
          donnieHairTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|donnieHairV2`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uDonnieHairGain = uDonnieHairGain;
            let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", ["varying vec3 vDonnieHairLocalPos;"]);
            vs = injectBlockOnce(vs, "#include <worldpos_vertex>", "world.lights:donnieHairV", "vDonnieHairLocalPos = transformed;");
            shader.vertexShader = vs;
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
              "uniform float uDonnieHairGain;",
              "varying vec3 vDonnieHairLocalPos;",
            ]);
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:donnieHairLight",
              `{\n  if (uDonnieHairGain > 0.0001) {\n    float dhRegion = max(smoothstep(0.050, 0.062, vDonnieHairLocalPos.y), smoothstep(-0.035, -0.055, vDonnieHairLocalPos.z));\n    vec3 dhScale = mix(vec3(1.0), vec3(${DONNIE_HAIR_HUE_SCALE[0].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[1].toFixed(3)}, ${DONNIE_HAIR_HUE_SCALE[2].toFixed(3)}), uDonnieHairGain * dhRegion);\n    reflectedLight.directDiffuse *= dhScale;\n    reflectedLight.indirectDiffuse *= dhScale;\n  }\n}`,
            );
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
    }
    donnieHairScanCalls++;
    uDonnieHairGain.value = !DONNIE_HAIR_OFF && now.lamp > 0 ? Math.min(1, now.lamp) * DONNIE_HAIR_SCALE : 0;
    if (!MEN_HANDS_OFF && menHandsTaggedCount < 4 && (menHandsScanCalls < 4 || menHandsScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || menHandsSeen.has(mat)) continue;
          const hspec = MEN_HAND_SPECS[mat.name];
          if (!hspec) continue;
          menHandsSeen.add(mat);
          menHandsTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|menHandV1:${mat.name}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uMenHandsTint = uMenHandsTint;
            const weightExpr = hspec.mask ? `uMenHandsTint * (${hspec.mask})` : "uMenHandsTint";
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", ["uniform float uMenHandsTint;"]);
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:menHandLight",
              `{\n  if (uMenHandsTint > 0.0001) {\n    vec3 mhScale = mix(vec3(1.0), ${hspec.scale}, ${weightExpr});\n    reflectedLight.directDiffuse *= mhScale;\n    reflectedLight.indirectDiffuse *= mhScale;\n  }\n}`,
            );
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
    }
    menHandsScanCalls++;
    uMenHandsTint.value = !MEN_HANDS_OFF && now.lamp > 0 ? Math.min(1, now.lamp) : 0;
    if (heldCardTaggedCount < 3 && (heldCardScanCalls < 4 || heldCardScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || o.name !== "every card") return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || heldCardSeen.has(mat)) continue;
          heldCardSeen.add(mat);
          heldCardTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|heldCardYouV1`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uHeldCardFillYou = HELD_CARD_FILL_YOU_UNIFORM;
            shader.uniforms.uHeldCardFillYouFrom = HELD_CARD_FILL_YOU_FROM_UNIFORM;
            let vs = injectDeclsOnce(shader.vertexShader, "#include <common>", [
              "varying vec3 vHeldCardWorldPos;",
              "varying vec3 vHeldCardWorldNormal;",
            ]);
            vs = injectBlockOnce(
              vs,
              "#include <worldpos_vertex>",
              "world.lights:heldCardYouV",
              "{\n  vec4 hcWp = vec4(transformed, 1.0);\n  vec3 hcWn = objectNormal;\n  #ifdef USE_INSTANCING\n    hcWp = instanceMatrix * hcWp;\n    hcWn = mat3(instanceMatrix) * hcWn;\n  #endif\n  vHeldCardWorldPos = (modelMatrix * hcWp).xyz;\n  vHeldCardWorldNormal = normalize(mat3(modelMatrix) * hcWn);\n}",
            );
            shader.vertexShader = vs;
            let fs = injectDeclsOnce(shader.fragmentShader, "#include <common>", [
              "uniform vec3 uHeldCardFillYou;",
              "uniform vec3 uHeldCardFillYouFrom;",
              "varying vec3 vHeldCardWorldPos;",
              "varying vec3 vHeldCardWorldNormal;",
            ]);
            fs = injectBlockOnce(
              fs,
              "#include <lights_fragment_end>",
              "world.lights:heldCardYouLight",
              "{\n  float hcRaised = smoothstep(0.90, 0.96, vHeldCardWorldPos.y) * smoothstep(0.18, 0.30, vHeldCardWorldPos.z);\n  float hcFacing = smoothstep(0.05, 0.35, vHeldCardWorldNormal.z);\n  float hcFaceUv = 1.0;\n  #ifdef USE_MAP\n    hcFaceUv = step(0.33, vMapUv.y);\n  #endif\n  float hcMask = hcRaised * hcFacing * hcFaceUv;\n  if (hcMask > 0.001) {\n    vec3 hcDir = normalize(uHeldCardFillYouFrom - vHeldCardWorldPos);\n    float hcGrad = 0.72 + 0.28 * clamp(dot(normalize(vHeldCardWorldNormal), hcDir), 0.0, 1.0);\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * uHeldCardFillYou * (hcMask * hcGrad * 0.26);\n  }\n}",
            );
            shader.fragmentShader = fs;
          };
          mat.needsUpdate = true;
        }
      });
    }
    heldCardScanCalls++;
  };
  return { group, lamp, wide, men, neon, flare, eyePoint, set };
};
