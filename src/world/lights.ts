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
/** Shared uniforms updated in-place by `lights.set()` with zero per-frame allocations. */
export interface EyePointUniforms {
  uEyeBulbPos: { value: THREE.Vector3 };
  uEyeBulbColor: { value: THREE.Vector3 };
}

const EYE_PARS_ANCHOR = "#include <lights_pars_begin>";
const EYE_END_ANCHOR = "#include <lights_fragment_end>";

/**
 * Pure GLSL injector for the built-eye cornea catchlight (B532, adapted from M70 for Join 37's men rig).
 * Adds ONLY the specular + clearcoat reflection of the real overhead bulb (`uEyeBulbPos`, `uEyeBulbColor`)
 * evaluated on a virtual cornea dome (`cornea` of ball radius) centered on the eyeball node's local `+Z`
 * (`normalMatrix * vec3(0,0,1)`). Runs solely on tagged `eyeball_L` / `eyeball_R` materials; outputs zero
 * when `uEyeBulbColor` is black (lamp off).
 */
export const injectEyePointShader = (
  fragmentShader: string,
  cfg: EyesPointConfig,
  bias: readonly [number, number] = [0, 0],
): string => {
  if (!fragmentShader.includes(EYE_PARS_ANCHOR) || !fragmentShader.includes(EYE_END_ANCHOR)) {
    throw new Error("three.js physical fragment shader anchors missing for B532 eyesPoint");
  }
  const keep = 1 - cfg.cornea;
  const keep2 = keep * keep;
  const rough = cfg.roughness;
  const bx = bias[0];
  const by = bias[1];
  const pars = [
    EYE_PARS_ANCHOR,
    "uniform vec3 uEyeBulbPos;",
    "uniform vec3 uEyeBulbColor;",
    "uniform mat3 normalMatrix;",
    "uniform mat4 modelViewMatrix;",
  ].join("\n");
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
    `      vec3 wAt = ( sqrt( ${keep2.toFixed(6)} * ( wLean * wLean - 1.0 ) + 1.0 ) - ${keep.toFixed(6)} * wLean ) * wHalf + ${keep.toFixed(6)} * wForward;`,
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
    "    }",
    "  }",
    "}",
    "#endif",
  ].join("\n");
  return fragmentShader.replace(EYE_PARS_ANCHOR, pars).replace(EYE_END_ANCHOR, mirror);
};

/**
 * Tags all built `eyeball_L` / `eyeball_R` mesh materials under `root` once with the B532 catchlight hook.
 * Returns the number of newly tagged materials. Skips non-PBR materials and materials declaring `W_EYE_OWN_POINT`.
 */
export const tagBuiltEyes = (
  root: THREE.Object3D,
  uniforms: EyePointUniforms,
  cfg: EyesPointConfig | null,
  seen: WeakSet<THREE.Material>,
): number => {
  if (!cfg) return 0;
  let added = 0;
  const isUnderSal = (obj: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur.name === "sal.built") return true;
      cur = cur.parent;
    }
    return false;
  };
  const tagOne = (mat: THREE.Material, bias: readonly [number, number]): void => {
    if (seen.has(mat)) return;
    seen.add(mat);
    if (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
    if (mat.defines && EYE_OWN_POINT in mat.defines) return;
    const prevCompile = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey;
    const keySuffix = `|world.eye-point.${cfg.cornea.toFixed(3)}.${cfg.roughness.toFixed(3)}.${bias[0].toFixed(3)}.${bias[1].toFixed(3)}`;
    mat.onBeforeCompile = (shader, renderer) => {
      if (prevCompile) prevCompile.call(mat, shader, renderer);
      shader.uniforms.uEyeBulbPos = uniforms.uEyeBulbPos;
      shader.uniforms.uEyeBulbColor = uniforms.uEyeBulbColor;
      shader.fragmentShader = injectEyePointShader(shader.fragmentShader, cfg, bias);
    };
    mat.customProgramCacheKey = () => `${prevKey ? prevKey.call(mat) : ""}${keySuffix}`;
    mat.needsUpdate = true;
    added++;
  };
  const tagMesh = (mesh: THREE.Mesh, bias: readonly [number, number]): void => {
    if (!mesh.isMesh || !mesh.material) return;
    if (Array.isArray(mesh.material)) {
      for (const m of mesh.material) tagOne(m, bias);
    } else {
      tagOne(mesh.material, bias);
    }
  };
  root.traverse((obj) => {
    if (!EYE_NODE_NAMES.has(obj.name)) return;
    const bias: readonly [number, number] = isUnderSal(obj) ? cfg.salBias : [0, 0];
    if ((obj as THREE.Mesh).isMesh) {
      tagMesh(obj as THREE.Mesh, bias);
    } else {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) tagMesh(child as THREE.Mesh, bias);
      });
    }
  });
  return added;
};

export interface LightsNow extends GroupLevels {
  /** The bulb and the point it hangs from, in room space, now. */
  bulb: readonly [number, number, number];
  pivot: readonly [number, number, number];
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
  /** Shared catchlight uniforms updated by `set()` (B532; zero extra lights or draws). */
  eyePoint: EyePointUniforms;
  set(now: LightsNow, frame: FrameInfo): void;
}

/** Player-hand mesh names that receive the warm lamp-linked fill (and `_part`-gated cuff lift on `rough`). */
export const HAND_FILL_NAMES = new Set([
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

/** Player-hand denim cuff mesh names without `_part` (`film` tier) that receive the cuff lift directly. */
export const HAND_CUFF_LIFT_NAMES = new Set([
  "left_denim_cuff",
  "right_denim_cuff",
]);

/** Hand GLB meshes intentionally outside fill/lift (identical watch dial on both tiers; rough shadow-only proxies). */
export const HAND_EXEMPT_NAMES = new Set([
  "left_watch_dial",
  "left_hand_shadow",
  "right_hand_shadow",
]);

/** Shared uniform for state-gated held-card fill (`cardHeldSeat > 0` on `"every card"`, B1224 / B1236 (3)). Zero when lamp is off. */
export const HELD_CARD_FILL_UNIFORM = { value: new THREE.Vector3(0, 0, 0) };

export const buildLights = (parent: THREE.Object3D, neonAt: readonly [number, number, number]): WorldLights => {
  const g = look.lightGroups;
  const lampColour = new THREE.Color(g.lamp.colour);
  const eyePoint: EyePointUniforms = {
    uEyeBulbPos: { value: new THREE.Vector3() },
    uEyeBulbColor: { value: new THREE.Vector3() },
  };
  const eyeSeen = new WeakSet<THREE.Material>();
  let eyeTaggedCount = 0;
  let eyeScanCalls = 0;
  const handSeen = new WeakSet<THREE.Material>();
  let handTaggedCount = 0;
  let handScanCalls = 0;
  const uHandFillColor = { value: new THREE.Vector3(0, 0, 0) };
  const HAND_FILL_STRENGTH = 0.38;
  const headFeltSeen = new WeakSet<THREE.Material>();
  let headFeltTaggedCount = 0;
  let headFeltScanCalls = 0;
  const uHeadFeltLamp = { value: new THREE.Vector3(0, 0, 0) };
  const uSalRimColor = { value: new THREE.Vector3(0, 0, 0) };
  const trialQuery = typeof location === "undefined" ? null : new URLSearchParams(location.search);
  const MEN_GRADE_OFF = trialQuery?.get("mengrade") === "0" || trialQuery?.get("mengrade") === "tripo";
  const SAL_RIM_OFF = trialQuery?.get("salrim") === "0";
  const SAL_HAND_OFF = trialQuery?.get("salhand") === "0";
  const DONNIE_WRAP_OFF = trialQuery?.get("donniewrap") === "0";
  const DONNIE_HAIR_OFF = trialQuery?.get("donniehair") === "0";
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
  const uMenHandsTint = { value: 0 };
  const parseRgbParam = (key: string): THREE.Vector3 | null => {
    const raw = trialQuery?.get(key);
    if (!raw) return null;
    const parts = raw.split(",").map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    return new THREE.Vector3(parts[0], parts[1], parts[2]);
  };
  const TRIPO_PRESET = trialQuery?.get("mengrade") === "tripo";
  const TRIPO_D_OVERRIDE = parseRgbParam("dgrade");
  const TRIPO_V_OVERRIDE = parseRgbParam("vgrade");
  const TRIPO_S_OVERRIDE = parseRgbParam("sgrade");
  const TRIPO_TIERS = {
    rough: {
      donnie: new THREE.Vector3(0.82, 1.46, 1.52),
      vince: new THREE.Vector3(0.54, 1.20, 1.42),
      sal: new THREE.Vector3(0.88, 0.80, 0.72),
    },
    film: {
      donnie: new THREE.Vector3(0.85, 1.54, 1.56),
      vince: new THREE.Vector3(0.74, 1.09, 1.26),
      sal: new THREE.Vector3(0.88, 0.80, 0.72),
    },
  } as const;
  const TRIPO_GRADE_ACTIVE = Boolean(TRIPO_PRESET || TRIPO_D_OVERRIDE || TRIPO_V_OVERRIDE || TRIPO_S_OVERRIDE);
  const tripoGradeSeen = new WeakSet<THREE.Material>();
  let tripoGradeTaggedCount = 0;
  let tripoGradeScanCalls = 0;
  const uTripoGradeLamp = { value: 0 };
  const uTripoDonnieRgb = { value: new THREE.Vector3(1, 1, 1) };
  const uTripoVinceRgb = { value: new THREE.Vector3(1, 1, 1) };
  const uTripoSalRgb = { value: new THREE.Vector3(1, 1, 1) };
  const TRIPO_ONE = new THREE.Vector3(1, 1, 1);
  type ManKey = "donnie" | "vince" | "sal";
  const manKeyFromObject = (o: THREE.Object3D): ManKey | null => {
    let cur: THREE.Object3D | null = o;
    while (cur) {
      if (cur.name === "sal.built" || cur.name.startsWith("world.bench.sal-head")) return "sal";
      if (cur.name === "vince.built") return "vince";
      if (cur.name === "donnie.built") return "donnie";
      cur = cur.parent;
    }
    return null;
  };
  const HEAD_SKIN_MATS = new Set(["clay_head", "clay_head.002", "clay_head.004", "donnie_clay_face", "vince_clay_face", "sal_clay_face"]);
  const HEAD_HAIR_MATS = new Set(["sal_clay_hair", "vince_clay_hair", "donnie_clay_hair"]);
  const parseNumParam = (key: string): number | null => {
    const raw = trialQuery?.get(key);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  // B1034 (6) Per-man, per-tier men's light rig trial (key/top, fill, face shadow map strength; OFF by default).
  const parseLightTriple = (key: string): { top: number; fill: number; shadow: number | null } | null => {
    const raw = trialQuery?.get(key);
    if (!raw) return null;
    const parts = raw.split(",").map(Number);
    if (parts.length < 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) return null;
    const sh = parts.length >= 3 && Number.isFinite(parts[2]) ? parts[2] : null;
    return { top: parts[0], fill: parts[1], shadow: sh };
  };
  const MEN_LIGHT_TRIAL_ON = trialQuery?.get("menlight") === "trial";
  const MEN_LIGHT_OVERRIDES: Record<SeatName, { top: number; fill: number; shadow: number | null } | null> = {
    sal: parseLightTriple("sal_l"),
    vince: parseLightTriple("vince_l"),
    donnie: parseLightTriple("donnie_l"),
  };
  const MEN_LIGHT_TRIAL_TABLE: Record<"rough" | "film", Record<SeatName, { top: number; fill: number; shadow: number | null }>> = {
    rough: {
      sal: { top: 0.98, fill: 0.38, shadow: null },
      vince: { top: 1.78, fill: 0.0, shadow: null },
      donnie: { top: 2.45, fill: 0.0, shadow: null },
    },
    film: {
      sal: { top: 1.15, fill: 1.65, shadow: 1.0 },
      vince: { top: 2.35, fill: 0.65, shadow: 0.92 },
      donnie: { top: 3.50, fill: 0.0, shadow: 0.05 },
    },
  };
  const HEAD_FELT_TRIAL_SCALE: Record<ManKey, number> = {
    sal: 0.90,
    vince: 0.88,
    donnie: 0.0,
  };
  // B1127 (2) Per-man baked rest-pose skin AO exponent (one exponent per man across both tiers; OFF unless ?menlight=trial).
  const HEAD_AO_STRENGTH: Record<ManKey, number> = {
    sal: parseNumParam("sal_ao") ?? 1.05,
    vince: parseNumParam("vince_ao") ?? 0.35,
    donnie: parseNumParam("donnie_ao") ?? 0.0,
  };
  const headAoSeen = new WeakSet<THREE.Material>();
  let headAoTaggedCount = 0;
  let headAoScanCalls = 0;
  const HEAD_SHADOW_OFF = trialQuery?.get("headshadow") === "0";
  const HEAD_FELT_OFF = trialQuery?.get("headfelt") === "0";
  const FLAT_HEAD_ON = trialQuery?.get("flathead") === "1";
  const NEON_OFF = trialQuery?.get("neon") === "0";
  const menLightGainOf = (seat: SeatName, tier: string): { top: number; fill: number; shadow: number | null } => {
    const ov = MEN_LIGHT_OVERRIDES[seat];
    if (ov) return ov;
    if (!MEN_LIGHT_TRIAL_ON) return { top: 1, fill: 1, shadow: null };
    return tier === "rough" ? MEN_LIGHT_TRIAL_TABLE.rough[seat] : MEN_LIGHT_TRIAL_TABLE.film[seat];
  };
  // B1025 (2) Hair roughness trial (OFF by default; starts from files' own: Vince 0.4183, Sal 0.6637, Donnie 0.6380 @ 25edc1cb).
  const HAIR_ROUGH_PRESET = trialQuery?.get("hairrough") === "tripo";
  const HAIR_D_OVERRIDE = parseNumParam("dhairr");
  const HAIR_V_OVERRIDE = parseNumParam("vhairr");
  const HAIR_S_OVERRIDE = parseNumParam("shairr");
  const HAIR_ROUGH_TIERS = {
    rough: { donnie: 0.32, vince: 0.25, sal: 0.35 },
    film: { donnie: 0.32, vince: 0.25, sal: 0.35 },
  } as const;
  const HAIR_ROUGH_ACTIVE = Boolean(HAIR_ROUGH_PRESET || HAIR_D_OVERRIDE !== null || HAIR_V_OVERRIDE !== null || HAIR_S_OVERRIDE !== null);
  const hairRoughSeen = new WeakSet<THREE.Material>();
  let hairRoughTaggedCount = 0;
  let hairRoughScanCalls = 0;
  const NEON_MASK_ON = trialQuery?.get("neonmask") === "1";
  const neonMaskSeen = new WeakSet<THREE.Material>();
  let neonMaskTaggedCount = 0;
  let neonMaskScanCalls = 0;
  const uNeonHeadMask = { value: 0 };
  const uNeonWorldPos = { value: new THREE.Vector3(neonAt[0], neonAt[1], neonAt[2]) };
  const NEON_MASK_LIGHTS_BEGIN = THREE.ShaderChunk.lights_fragment_begin.replace(
    "getPointLightInfo( pointLight, geometryPosition, directLight );",
    "getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\t{\n\t\t\tvec3 nmDir = normalize( uNeonWorldPos - vNeonHeadCenter );\n\t\t\tfloat nmProj = dot( vNeonWorldPos - vNeonHeadCenter, nmDir );\n\t\t\tfloat nmMask = smoothstep( -0.010, 0.020, nmProj );\n\t\t\tdirectLight.color *= mix( 1.0, nmMask, uNeonHeadMask );\n\t\t}",
  );
  const HEAD_WRAP_BY_MAN: Partial<Record<ManKey, number>> = {
    donnie: 0.05,
  };
  const uHeadWrapScale = { value: 0 };
  const uDonnieHairGain = { value: 0 };
  const donnieHairSeen = new WeakSet<THREE.Material>();
  let donnieHairTaggedCount = 0;
  let donnieHairScanCalls = 0;
  const salHandSeen = new WeakSet<THREE.Material>();
  let salHandTaggedCount = 0;
  let salHandScanCalls = 0;
  const uSalHandTint = { value: 0 };
  const HEAD_FELT_SPECS: Record<ManKey, { strength: number; feltLo: number; feltHi: number; shadowHi: number; shadowLo: number; downCap: number; pitchFade: number }> = {
    sal: { strength: 0.57, feltLo: -0.28, feltHi: 0.52, shadowHi: 0.34, shadowLo: 0.02, downCap: 0.22, pitchFade: 0.78 },
    vince: { strength: 0.28, feltLo: -0.24, feltHi: 0.52, shadowHi: 0.30, shadowLo: 0.02, downCap: 0.42, pitchFade: 0.85 },
    donnie: { strength: 0.22, feltLo: 0.20, feltHi: 0.64, shadowHi: 0.16, shadowLo: 0.015, downCap: 0.55, pitchFade: 0.85 },
  };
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
      const gain = menLightGainOf(seat, frame.tier);
      const trialActive = Boolean(MEN_LIGHT_TRIAL_ON || MEN_LIGHT_OVERRIDES[seat]);
      placeMenSpot(men[seat].top, menCfg.top, restX, restY, restZ, ux, uz, seatScale * gain.top);
      men[seat].top.castShadow = menCast;
      if (menCast && topShadowCfg) {
        men[seat].top.shadow.intensity = gain.shadow ?? topShadowCfg.intensity;
      }
      const fillSpec = trialActive
        ? { ...menCfg.fill, dy: -0.78, ty: 1.13, angleDegrees: 16 }
        : menCfg.fill;
      placeMenSpot(men[seat].fill, fillSpec, restX, restY, restZ, ux, uz, seatScale * gain.fill);
    }
    const neonReachLit = typeof (g.neon as { reachWhenLitM?: number }).reachWhenLitM === "number"
      ? (g.neon as { reachWhenLitM: number }).reachWhenLitM
      : g.neon.reachM;
    neon.distance = THREE.MathUtils.lerp(g.neon.reachM, neonReachLit, Math.min(1, Math.max(0, now.lamp)));
    neon.intensity = NEON_OFF ? 0 : live.neon;
    fill.intensity = live.fill;
    bounce.intensity = live.bounce;
    const eyeCfg = eyesPointConfig();
    eyePoint.uEyeBulbPos.value.set(now.bulb[0], now.bulb[1], now.bulb[2]);
    if (eyeCfg) {
      // Tag built eyeballs even at lamp=0 so neon never leaves a hard specular point on the inner eye (B588 (3)).
      if (eyeTaggedCount < 6 && (eyeScanCalls < 4 || eyeScanCalls % 30 === 0)) {
        eyeTaggedCount += tagBuiltEyes(parent, eyePoint, eyeCfg, eyeSeen);
      }
      eyeScanCalls++;
    }
    if (eyeCfg && now.lamp > 0) {
      const s = now.lamp * eyeCfg.strength;
      eyePoint.uEyeBulbColor.value.set(lampColour.r * s, lampColour.g * s, lampColour.b * s);
    } else {
      eyePoint.uEyeBulbColor.value.set(0, 0, 0);
    }
    const targetHandMeshes = frame.tier === "film" ? 10 : 2;
    if (handTaggedCount < targetHandMeshes && (handScanCalls < 4 || handScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const isFill = HAND_FILL_NAMES.has(o.name);
        const isCuffLift = HAND_CUFF_LIFT_NAMES.has(o.name);
        if (!isFill && !isCuffLift) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || handSeen.has(mat)) continue;
          handSeen.add(mat);
          handTaggedCount++;
          const hasPartAttr = !isCuffLift && Boolean(m.geometry?.attributes?._part);
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          const tagSuffix = isCuffLift
            ? "|handCuffLiftV1"
            : `|handFillV1${hasPartAttr ? "|sleeveV1" : ""}`;
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}${tagSuffix}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uHandFillColor = uHandFillColor;
            if (isCuffLift) {
              shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform vec3 uHandFillColor;")
                .replace(
                  "#include <map_fragment>",
                  `#include <map_fragment>
if (dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  float cY = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(cY), 0.18) * vec3(1.65, 2.20, 2.00);
}`,
                )
                .replace(
                  "#include <lights_fragment_end>",
                  `#include <lights_fragment_end>
{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  float lampOn = step(0.0001, dot(uHandFillColor, vec3(1.0)));
  vec3 cuffFill = vec3(0.19, 0.27, 0.38) * lampOn;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * cuffFill * (0.45 + 0.55 * hfShadow) * (0.55 + 0.45 * hfView);
}`,
                );
            } else if (hasPartAttr) {
              shader.vertexShader = shader.vertexShader
                .replace("#include <common>", "#include <common>\nattribute float _part;\nvarying float vHandPart;")
                .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHandPart = _part;");
              shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform vec3 uHandFillColor;\nvarying float vHandPart;")
                .replace(
                  "#include <map_fragment>",
                  `#include <map_fragment>
if (vHandPart > 0.5 && vHandPart < 1.5 && dot(uHandFillColor, vec3(1.0)) > 0.0001) {
  float cY = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(cY), 0.18) * vec3(1.65, 2.20, 2.00);
}`,
                )
                .replace(
                  "#include <lights_fragment_end>",
                  `#include <lights_fragment_end>
{
  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);
  float hfView = clamp(normal.z, 0.0, 1.0);
  if (vHandPart > 0.5 && vHandPart < 1.5) {
    float lampOn = step(0.0001, dot(uHandFillColor, vec3(1.0)));
    vec3 cuffFill = vec3(0.19, 0.27, 0.38) * lampOn;
    reflectedLight.indirectDiffuse += diffuseColor.rgb * cuffFill * (0.45 + 0.55 * hfShadow) * (0.55 + 0.45 * hfView);
  } else {
    reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));
  }
}`,
                );
            } else {
              shader.fragmentShader = shader.fragmentShader
                .replace(
                  "#include <common>",
                  "#include <common>\nuniform vec3 uHandFillColor;",
                )
                .replace(
                  "#include <lights_fragment_end>",
                  "#include <lights_fragment_end>\n{\n  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n  float hfShadow = smoothstep(0.28, 0.04, hfDirectY);\n  float hfView = clamp(normal.z, 0.0, 1.0);\n  reflectedLight.indirectDiffuse += diffuseColor.rgb * uHandFillColor * (hfShadow * (0.45 + 0.55 * hfView));\n}",
                );
            }
          };
          mat.needsUpdate = true;
        }
      });
    }
    handScanCalls++;
    if (now.lamp > 0) {
      const hs = Math.min(1, now.lamp) * HAND_FILL_STRENGTH;
      uHandFillColor.value.set(lampColour.r * hs, lampColour.g * hs, lampColour.b * hs);
      const cs = now.lamp * g.lamp.men.fill.strength;
      HELD_CARD_FILL_UNIFORM.value.set(lampColour.r * cs, lampColour.g * cs, lampColour.b * cs);
    } else {
      uHandFillColor.value.set(0, 0, 0);
      HELD_CARD_FILL_UNIFORM.value.set(0, 0, 0);
    }
    if (frame.tier === "rough" && headFeltTaggedCount < 3 && (headFeltScanCalls < 4 || headFeltScanCalls % 30 === 0)) {
      const t0 = typeof performance !== "undefined" ? performance.now() : 0;
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || o.name !== "head") return;
        const manKey = manKeyFromObject(o);
        if (!manKey) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || headFeltSeen.has(mat) || !HEAD_SKIN_MATS.has(mat.name)) continue;
          const baseSpec = HEAD_FELT_SPECS[manKey];
          const spec = MEN_LIGHT_TRIAL_ON
            ? { ...baseSpec, strength: baseSpec.strength * HEAD_FELT_TRIAL_SCALE[manKey] }
            : baseSpec;
          headFeltSeen.add(mat);
          headFeltTaggedCount++;
          const gradeScale =
            !MEN_GRADE_OFF && manKey === "vince"
              ? "vec3(0.965, 1.008, 1.205)"
              : null;
          const salRimOn = !SAL_RIM_OFF && manKey === "sal";
          const wrapBase = !DONNIE_WRAP_OFF ? (HEAD_WRAP_BY_MAN[manKey] ?? 0) : 0;
          const donnieHairMaskOn = !DONNIE_HAIR_OFF && manKey === "donnie";
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () =>
            `${prevKey ? prevKey() : ""}|headFeltV3:${manKey}:${mat.name}${gradeScale ? "|mg1" : ""}${salRimOn ? "|sr2" : ""}${wrapBase > 0 ? `|hw:${wrapBase}` : ""}${donnieHairMaskOn ? "|dh2" : ""}${MEN_LIGHT_TRIAL_ON ? "|mlt1" : ""}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uHeadFeltLamp = uHeadFeltLamp;
            if (salRimOn) shader.uniforms.uSalRimColor = uSalRimColor;
            if (wrapBase > 0) shader.uniforms.uHeadWrapScale = uHeadWrapScale;
            if (donnieHairMaskOn) shader.uniforms.uDonnieHairGain = uDonnieHairGain;
            shader.vertexShader = shader.vertexShader
              .replace(
                "#include <common>",
                `#include <common>\nvarying vec3 vHeadFeltWorldPos;\nvarying vec3 vHeadFeltWorldNormal;\nvarying float vHeadFeltBackPitch;\nvarying float vHeadFeltObjNormalY;\nvarying float vHeadOriginWorldX;${donnieHairMaskOn ? "\nvarying vec3 vHeadLocalPos;" : ""}`,
              )
              .replace(
                "#include <worldpos_vertex>",
                `#include <worldpos_vertex>\n{\n  vec4 hfWp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n    hfWp = instanceMatrix * hfWp;\n  #endif\n  hfWp = modelMatrix * hfWp;\n  vHeadFeltWorldPos = hfWp.xyz;\n  vHeadFeltWorldNormal = normalize(mat3(modelMatrix) * objectNormal);\n  vHeadFeltObjNormalY = normalize(objectNormal).y;\n  vHeadOriginWorldX = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x;\n  vec3 hfHeadUp = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));\n  vec2 hfOutXZ = normalize(hfWp.xz + vec2(1e-5));\n  vHeadFeltBackPitch = smoothstep(0.04, 0.34, dot(hfHeadUp.xz, hfOutXZ));${donnieHairMaskOn ? "\n  vHeadLocalPos = transformed;" : ""}\n}`,
              );
            const gradeSnippet = gradeScale
              ? `\n  if (dot(uHeadFeltLamp, vec3(1.0)) > 0.0001) {\n    reflectedLight.directDiffuse *= ${gradeScale};\n    reflectedLight.indirectDiffuse *= ${gradeScale};\n  }`
              : "";
            const rimSnippet = salRimOn
              ? `\n  {\n    float srDir = smoothstep(0.42, 0.85, dot(hfN, normalize(vec3(0.95, 0.04, 0.22))));\n    float srFres = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 3.5);\n    float srUp = smoothstep(-0.45, 0.10, hfN.y);\n    float srSide = smoothstep(0.056, 0.086, vHeadFeltWorldPos.x - vHeadOriginWorldX);\n    reflectedLight.indirectDiffuse += uSalRimColor * (srDir * srFres * srUp * srSide * 2.55);\n  }`
              : "";
            const donnieHairSnippet = donnieHairMaskOn
              ? `\n  if (uDonnieHairGain > 0.0001) {\n    float dhL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float dhRegion = max(smoothstep(0.050, 0.062, vHeadLocalPos.y), smoothstep(-0.035, -0.055, vHeadLocalPos.z));\n    float dhMask = dhRegion * (1.0 - smoothstep(0.08, 0.14, dhL));\n    vec3 dhScale = mix(vec3(1.0), vec3(0.560, 0.715, 1.640), uDonnieHairGain * dhMask);\n    reflectedLight.directDiffuse *= dhScale;\n    reflectedLight.indirectDiffuse *= dhScale;\n  }`
              : "";
            let fs = shader.fragmentShader
              .replace(
                "#include <common>",
                `#include <common>\nuniform vec3 uHeadFeltLamp;${salRimOn ? "\nuniform vec3 uSalRimColor;" : ""}${wrapBase > 0 ? `\nuniform float uHeadWrapScale;\nconst float HEAD_WRAP_W = ${wrapBase.toFixed(4)};` : ""}${donnieHairMaskOn ? "\nuniform float uDonnieHairGain;\nvarying vec3 vHeadLocalPos;" : ""}\nvarying vec3 vHeadFeltWorldPos;\nvarying vec3 vHeadFeltWorldNormal;\nvarying float vHeadFeltBackPitch;\nvarying float vHeadFeltObjNormalY;\nvarying float vHeadOriginWorldX;`,
              )
              .replace(
                "#include <lights_fragment_end>",
                `#include <lights_fragment_end>\n{\n  vec3 hfN = normalize(vHeadFeltWorldNormal);\n  vec3 hfToFelt = normalize(vec3(0.0, 0.72, 0.0) - vHeadFeltWorldPos);\n  float hfFelt = smoothstep(${spec.feltLo.toFixed(3)}, ${spec.feltHi.toFixed(3)}, dot(hfN, hfToFelt));\n  float hfDownCap = 1.0 - ${spec.downCap.toFixed(3)} * smoothstep(-0.10, -0.70, hfN.y);\n  float hfPitchCap = 1.0 - ${spec.pitchFade.toFixed(3)} * vHeadFeltBackPitch * smoothstep(-0.02, -0.42, vHeadFeltObjNormalY);\n  float hfDirectY = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));\n  float hfShadow = smoothstep(${spec.shadowHi.toFixed(3)}, ${spec.shadowLo.toFixed(3)}, hfDirectY);\n  reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp * ${spec.strength.toFixed(3)}) * (hfShadow * hfFelt * hfDownCap * hfPitchCap);${gradeSnippet}${rimSnippet}${donnieHairSnippet}\n}`,
              );
            if (wrapBase > 0) {
              fs = fs.replace(
                "#include <lights_physical_pars_fragment>",
                THREE.ShaderChunk.lights_physical_pars_fragment.replace(
                  "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );",
                  "float hw = HEAD_WRAP_W * uHeadWrapScale;\n\tfloat dotNLWrap = clamp( ( dot( geometryNormal, directLight.direction ) + hw ) / ( ( 1.0 + hw ) * ( 1.0 + hw ) ), 0.0, 1.0 );\n\treflectedLight.directDiffuse += ( hw > 0.0 ? ( dotNLWrap * directLight.color ) : irradiance ) * BRDF_Lambert( material.diffuseContribution );",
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
    if (frame.tier === "rough" && now.lamp > 0) {
      const fs = Math.min(1, now.lamp);
      uHeadFeltLamp.value.set(
        HEAD_FELT_OFF ? 0 : lampColour.r * fs,
        HEAD_FELT_OFF ? 0 : lampColour.g * fs,
        HEAD_FELT_OFF ? 0 : lampColour.b * fs,
      );
      uHeadWrapScale.value = !DONNIE_WRAP_OFF ? fs : 0;
    } else {
      uHeadFeltLamp.value.set(0, 0, 0);
      uHeadWrapScale.value = 0;
    }
    if (FLAT_HEAD_ON && headAoScanCalls < 4) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        if (!manKeyFromObject(o)) return;
        const m = o as THREE.Mesh;
        if ((m.userData as Record<string, unknown>).__flatApplied) return;
        (m.userData as Record<string, unknown>).__flatApplied = true;
        const toBasic = (mat: THREE.Material) => {
          const std = mat as THREE.MeshStandardMaterial;
          return new THREE.MeshBasicMaterial({
            name: mat.name,
            map: std.map ?? null,
            color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
            side: mat.side,
            transparent: mat.transparent,
            opacity: mat.opacity,
          });
        };
        m.material = Array.isArray(m.material) ? m.material.map(toBasic) : toBasic(m.material);
      });
    }
    if (frame.tier === "rough" && now.neon > 0) {
      const ns = Math.min(1, now.neon);
      uSalRimColor.value.set(0.24 * ns, 0.05 * ns, 1.0 * ns);
    } else {
      uSalRimColor.value.set(0, 0, 0);
    }
    if (MEN_LIGHT_TRIAL_ON && headAoTaggedCount < 3 && (headAoScanCalls < 4 || headAoScanCalls % 30 === 0)) {
      const tierKey: "rough" | "film" = frame.tier === "film" ? "film" : "rough";
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const manKey = manKeyFromObject(o);
        if (!manKey) return;
        const m = o as THREE.Mesh;
        if (!m.geometry || !m.geometry.attributes || !m.geometry.attributes._head_ao) return;
        const strength = Math.max(0, Math.min(4.0, HEAD_AO_STRENGTH[manKey]));
        if (strength <= 0) return;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || headAoSeen.has(mat)) continue;
          if (!HEAD_SKIN_MATS.has(mat.name)) continue;
          headAoSeen.add(mat);
          headAoTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|headAoV2:${tierKey}:${manKey}:${strength.toFixed(3)}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.vertexShader = shader.vertexShader
              .replace("#include <common>", "#include <common>\nattribute float _head_ao;\nvarying float vHeadAo;")
              .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvHeadAo = _head_ao;");
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nvarying float vHeadAo;")
              .replace(
                "#include <aomap_fragment>",
                `#include <aomap_fragment>\n{\n  float headAoMul = pow(clamp(vHeadAo, 0.05, 1.0), ${strength.toFixed(3)});\n  reflectedLight.directDiffuse *= headAoMul;\n  reflectedLight.indirectDiffuse *= headAoMul;\n}`,
              );
          };
          mat.needsUpdate = true;
        }
      });
    }
    headAoScanCalls++;
    if (!SAL_HAND_OFF && salHandTaggedCount < 2 && (salHandScanCalls < 4 || salHandScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || salHandSeen.has(mat) || mat.name !== "sal_clay_skin") continue;
          salHandSeen.add(mat);
          salHandTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|salHandV1`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uSalHandTint = uSalHandTint;
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uSalHandTint;")
              .replace(
                "#include <lights_fragment_end>",
                "#include <lights_fragment_end>\n{\n  if (uSalHandTint > 0.0001) {\n    vec3 shScale = mix(vec3(1.0), vec3(0.890, 1.020, 1.360), uSalHandTint);\n    reflectedLight.directDiffuse *= shScale;\n    reflectedLight.indirectDiffuse *= shScale;\n  }\n}",
              );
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
            shader.vertexShader = shader.vertexShader
              .replace("#include <common>", "#include <common>\nvarying vec3 vDonnieHairLocalPos;")
              .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvDonnieHairLocalPos = transformed;");
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uDonnieHairGain;\nvarying vec3 vDonnieHairLocalPos;")
              .replace(
                "#include <lights_fragment_end>",
                "#include <lights_fragment_end>\n{\n  if (uDonnieHairGain > 0.0001) {\n    float dhRegion = max(smoothstep(0.050, 0.062, vDonnieHairLocalPos.y), smoothstep(-0.035, -0.055, vDonnieHairLocalPos.z));\n    vec3 dhScale = mix(vec3(1.0), vec3(0.560, 0.715, 1.640), uDonnieHairGain * dhRegion);\n    reflectedLight.directDiffuse *= dhScale;\n    reflectedLight.indirectDiffuse *= dhScale;\n  }\n}",
              );
          };
          mat.needsUpdate = true;
        }
      });
    }
    donnieHairScanCalls++;
    uDonnieHairGain.value = !DONNIE_HAIR_OFF && now.lamp > 0 ? Math.min(1, now.lamp) : 0;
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
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uMenHandsTint;")
              .replace(
                "#include <lights_fragment_end>",
                `#include <lights_fragment_end>\n{\n  if (uMenHandsTint > 0.0001) {\n    vec3 mhScale = mix(vec3(1.0), ${hspec.scale}, ${weightExpr});\n    reflectedLight.directDiffuse *= mhScale;\n    reflectedLight.indirectDiffuse *= mhScale;\n  }\n}`,
              );
          };
          mat.needsUpdate = true;
        }
      });
    }
    menHandsScanCalls++;
    uMenHandsTint.value = !MEN_HANDS_OFF && now.lamp > 0 ? Math.min(1, now.lamp) : 0;
    if (TRIPO_GRADE_ACTIVE && tripoGradeTaggedCount < 6 && (tripoGradeScanCalls < 4 || tripoGradeScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const manKey = manKeyFromObject(o);
        if (!manKey) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || tripoGradeSeen.has(mat) || !HEAD_SKIN_MATS.has(mat.name)) continue;
          const uRgb = manKey === "donnie" ? uTripoDonnieRgb : manKey === "vince" ? uTripoVinceRgb : uTripoSalRgb;
          tripoGradeSeen.add(mat);
          tripoGradeTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|tripoGradeV3:${manKey}:${mat.name}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uTripoGradeLamp = uTripoGradeLamp;
            shader.uniforms.uTripoGradeRgb = uRgb;
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uTripoGradeLamp;\nuniform vec3 uTripoGradeRgb;")
              .replace(
                "#include <lights_fragment_end>",
                "#include <lights_fragment_end>\n{\n  if (uTripoGradeLamp > 0.0001) {\n    float tgL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));\n    float tgSkin = smoothstep(0.05, 0.11, tgL) * smoothstep(0.06, 0.14, diffuseColor.r - diffuseColor.b);\n    vec3 tgScale = mix(vec3(1.0), uTripoGradeRgb, uTripoGradeLamp * tgSkin);\n    reflectedLight.directDiffuse *= tgScale;\n    reflectedLight.indirectDiffuse *= tgScale;\n  }\n}",
              );
          };
          mat.needsUpdate = true;
        }
      });
    }
    tripoGradeScanCalls++;
    const tripoTierSet = frame.tier === "rough" ? TRIPO_TIERS.rough : TRIPO_TIERS.film;
    uTripoDonnieRgb.value.copy(TRIPO_D_OVERRIDE ?? (TRIPO_PRESET ? tripoTierSet.donnie : TRIPO_ONE));
    uTripoVinceRgb.value.copy(TRIPO_V_OVERRIDE ?? (TRIPO_PRESET ? tripoTierSet.vince : TRIPO_ONE));
    uTripoSalRgb.value.copy(TRIPO_S_OVERRIDE ?? (TRIPO_PRESET ? tripoTierSet.sal : TRIPO_ONE));
    uTripoGradeLamp.value = TRIPO_GRADE_ACTIVE && now.lamp > 0 ? Math.min(1, now.lamp) : 0;
    if (HAIR_ROUGH_ACTIVE && hairRoughTaggedCount < 6 && (hairRoughScanCalls < 4 || hairRoughScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      const tierRough = frame.tier === "rough" ? HAIR_ROUGH_TIERS.rough : HAIR_ROUGH_TIERS.film;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const manKey = manKeyFromObject(o);
        if (!manKey) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || hairRoughSeen.has(mat) || !HEAD_HAIR_MATS.has(mat.name)) continue;
          const std = mat as THREE.MeshStandardMaterial;
          if (typeof std.roughness !== "number") continue;
          const target =
            manKey === "donnie"
              ? (HAIR_D_OVERRIDE ?? (HAIR_ROUGH_PRESET ? tierRough.donnie : null))
              : manKey === "vince"
                ? (HAIR_V_OVERRIDE ?? (HAIR_ROUGH_PRESET ? tierRough.vince : null))
                : (HAIR_S_OVERRIDE ?? (HAIR_ROUGH_PRESET ? tierRough.sal : null));
          if (target === null) continue;
          hairRoughSeen.add(mat);
          hairRoughTaggedCount++;
          std.roughness = Math.max(0.04, Math.min(1.0, target));
          std.needsUpdate = true;
        }
      });
    }
    hairRoughScanCalls++;
    if (HEAD_SHADOW_OFF && frame.tier === "rough") {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || (o as THREE.SkinnedMesh).isSkinnedMesh) return;
        if (!manKeyFromObject(o)) return;
        let cur: THREE.Object3D | null = o;
        let inHead = Boolean((o as THREE.Mesh).morphTargetDictionary);
        let isCigar = false;
        while (cur) {
          const nm = cur.name.toLowerCase();
          if (nm.includes("cigar")) isCigar = true;
          if (cur.name === "head" || nm.includes("head")) inHead = true;
          cur = cur.parent;
        }
        if (inHead && !isCigar) (o as THREE.Mesh).castShadow = false;
      });
    }
    if (NEON_MASK_ON && neonMaskTaggedCount < 6 && (neonMaskScanCalls < 4 || neonMaskScanCalls % 30 === 0)) {
      let rootObj: THREE.Object3D = parent;
      while (rootObj.parent) rootObj = rootObj.parent;
      rootObj.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const manKey = manKeyFromObject(o);
        if (!manKey) return;
        const m = o as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (!mat || neonMaskSeen.has(mat) || !HEAD_SKIN_MATS.has(mat.name)) continue;
          neonMaskSeen.add(mat);
          neonMaskTaggedCount++;
          const prevCompile = mat.onBeforeCompile;
          const prevKey = mat.customProgramCacheKey?.bind(mat);
          mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|neonMaskV2:${manKey}:${mat.name}`;
          mat.onBeforeCompile = (shader, renderer) => {
            prevCompile?.(shader, renderer);
            shader.uniforms.uNeonHeadMask = uNeonHeadMask;
            shader.uniforms.uNeonWorldPos = uNeonWorldPos;
            shader.vertexShader = shader.vertexShader
              .replace("#include <common>", "#include <common>\nvarying vec3 vNeonWorldPos;\nvarying vec3 vNeonHeadCenter;")
              .replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\n{\n  vec4 nmWp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n    nmWp = instanceMatrix * nmWp;\n  #endif\n  vNeonWorldPos = (modelMatrix * nmWp).xyz;\n  vNeonHeadCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n}",
              );
            shader.fragmentShader = shader.fragmentShader
              .replace("#include <common>", "#include <common>\nuniform float uNeonHeadMask;\nuniform vec3 uNeonWorldPos;\nvarying vec3 vNeonWorldPos;\nvarying vec3 vNeonHeadCenter;")
              .replace("#include <lights_fragment_begin>", NEON_MASK_LIGHTS_BEGIN);
          };
          mat.needsUpdate = true;
        }
      });
    }
    neonMaskScanCalls++;
    uNeonWorldPos.value.copy(neon.position);
    uNeonHeadMask.value = NEON_MASK_ON && now.neon > 0 ? 1 : 0;
  };
  return { group, lamp, wide, men, neon, eyePoint, set };
};
