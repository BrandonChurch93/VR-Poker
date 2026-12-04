// Procedural overhead enamel lamp shade, warm-lit reflector interior, and glowing bulb (room-001).
// Built in swinging space (origin at lamp.pivot) so it swings identically with world.room.lamp.
// Hangs level at rest (zero tilt, M159); all dimensions come from layout.ts (lamp.drawn).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { look } from "../../core/config";
import { STAND_IN_COLOUR } from "../../core/parts";
import { worldMaterial, type Tier } from "../../world";
import { lamp } from "./layout";

/** Linear HDR multiplier for the bulb so look.lightGroups.lamp.bulb renders pure incandescent white after ACES. */
export const BULB_HDR_GAIN = 22.0;

/** Keeps only the ceiling chain links from the GLB's room.lamp geometry (above the dome's neck). */
const extractChain = (glbLamp: THREE.BufferGeometry, cutY: number, shiftY: number): THREE.BufferGeometry | null => {
  const flat = glbLamp.index ? glbLamp.toNonIndexed() : glbLamp.clone();
  const pos = flat.getAttribute("position");
  const norm = flat.getAttribute("normal");
  const keptPos: number[] = [];
  const keptNorm: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    if (cy < cutY) continue;
    for (let k = 0; k < 3; k++) {
      keptPos.push(pos.getX(i + k), pos.getY(i + k) + shiftY, pos.getZ(i + k));
      if (norm) keptNorm.push(norm.getX(i + k), norm.getY(i + k), norm.getZ(i + k));
    }
  }
  if (keptPos.length === 0) return null;
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keptPos, 3));
  if (keptNorm.length === keptPos.length) out.setAttribute("normal", new THREE.Float32BufferAttribute(keptNorm, 3));
  else out.computeVertexNormals();
  return out;
};

const stripToPosNorm = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const flat = g.index ? g.toNonIndexed() : g.clone();
  for (const key of Object.keys(flat.attributes)) {
    if (key !== "position" && key !== "normal") flat.deleteAttribute(key);
  }
  if (!flat.getAttribute("normal")) flat.computeVertexNormals();
  return flat;
};

/**
 * Shallow rounded-bowl dome radius at normalized dome height u in [0, 1] (above the rolled lip tuck).
 * Curves smoothly inward with rounded shoulders that narrow toward the top neck, matching V1's silhouette.
 */
const domeRadiusAt = (u: number, rBase: number, rNeck: number): number => {
  // Shallow rounded-bowl shoulder: gently curved shoulders narrowing smoothly toward the top neck (matches V1).
  const t = Math.max(0, Math.min(1, u));
  const arc = Math.pow(Math.max(0, 1 - Math.pow(t, 1.55)), 0.58);
  return rNeck + (rBase - rNeck) * arc;
};

export interface LampGeometries {
  outer: THREE.BufferGeometry;
  inside: THREE.BufferGeometry;
  bulb: THREE.BufferGeometry;
}

export const buildLampGeometries = (tier: Tier, glbLamp: THREE.BufferGeometry, rimYOverride?: number): LampGeometries => {
  const segs = tier === "rough" ? 48 : 72;
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const rimLocalY = rimY - lamp.pivot[1];
  const R = lamp.drawn.shadeRadius;
  const H = lamp.drawn.shadeHigh;
  const rBase = R - 0.0085; // dome wall tucks inward above the proud rolled lip
  const rNeck = 0.044;
  const yWallStart = 0.014;
  const domeSteps = 22;

  // 1. Outer glossy hunter-green enamel dome: proud rolled lip extending past the dome wall at both tips,
  //    rounded shoulders narrowing toward the top, and neck collar meeting the chain (bottom-to-top for outward normals).
  const outerProfile: THREE.Vector2[] = [
    new THREE.Vector2(R - 0.009, 0.0045),
    new THREE.Vector2(R - 0.003, -0.0018),
    new THREE.Vector2(R + 0.0020, -0.0002),
    new THREE.Vector2(R + 0.0045, 0.0042),
    new THREE.Vector2(R + 0.0020, 0.0092),
    new THREE.Vector2(R - 0.0040, 0.0124),
    new THREE.Vector2(rBase, yWallStart),
  ];
  for (let i = 1; i <= domeSteps; i++) {
    const u = i / domeSteps;
    const y = yWallStart + (H - yWallStart) * u;
    outerProfile.push(new THREE.Vector2(domeRadiusAt(u, rBase, rNeck), y));
  }
  // Neck collar and brass-style socket cap rising to meet the ceiling chain cleanly.
  outerProfile.push(
    new THREE.Vector2(0.038, H + 0.008),
    new THREE.Vector2(0.036, H + 0.028),
    new THREE.Vector2(0.022, H + 0.040),
    new THREE.Vector2(0.014, H + 0.056),
    new THREE.Vector2(0.001, H + 0.060),
  );
  const dome = new THREE.LatheGeometry(outerProfile, segs, Math.PI);
  dome.translate(0, rimLocalY, 0);
  dome.computeVertexNormals();

  // Keep GLB chain links above the GLB's original neck and align their base to our dome's socket top.
  const glbNeckCutY = lamp.rimY - lamp.pivot[1] + lamp.shadeHigh + 0.02;
  const chainShiftY = rimLocalY + H + 0.052 - glbNeckCutY;
  const chain = extractChain(glbLamp, glbNeckCutY, Math.min(0, chainShiftY));
  const outer = chain ? (mergeGeometries([stripToPosNorm(dome), stripToPosNorm(chain)], false) ?? stripToPosNorm(dome)) : stripToPosNorm(dome);

  // 2. Inset warm reflector interior (top-to-bottom for inward/downward FrontSide normals,
  //    3.5 mm inset from outer shell so zero z-fighting or rim bleed).
  const inset = 0.0035;
  const innerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, H - 0.007),
    new THREE.Vector2(rNeck - inset * 0.5, H - 0.005),
  ];
  for (let i = domeSteps - 1; i >= 0; i--) {
    const u = i / domeSteps;
    const y = yWallStart + (H - yWallStart) * u - inset * 0.35;
    innerProfile.push(new THREE.Vector2(Math.max(0.002, domeRadiusAt(u, rBase, rNeck) - inset), y));
  }
  innerProfile.push(
    new THREE.Vector2(R - 0.006, 0.0075),
    new THREE.Vector2(R - 0.004, 0.0015),
  );
  const inside = new THREE.LatheGeometry(innerProfile, segs);
  inside.translate(0, rimLocalY, 0);
  inside.computeVertexNormals();

  // 3. Smooth spherical/pear incandescent bulb globe peeking at top-center of the mouth (no polygon facets, no flat top).
  const by = lamp.drawn.bulbAboveRim;
  const br = lamp.drawn.bulbRadius;
  const bulbProfile: THREE.Vector2[] = [];
  // Bottom pole (-PI/2) smoothly around the globe up to +0.82 rad above equator.
  const globeSteps = 22;
  const phiStart = -Math.PI / 2;
  const phiEnd = 0.82;
  for (let i = 0; i <= globeSteps; i++) {
    const phi = phiStart + (phiEnd - phiStart) * (i / globeSteps);
    const r = Math.max(0.0008, br * Math.cos(phi));
    const y = by + br * Math.sin(phi);
    bulbProfile.push(new THREE.Vector2(r, y));
  }
  // Smooth tapered glass neck into the socket.
  bulbProfile.push(
    new THREE.Vector2(br * 0.50, by + br * 0.94),
    new THREE.Vector2(br * 0.42, by + br * 1.18),
    new THREE.Vector2(br * 0.38, by + br * 1.40),
    new THREE.Vector2(0.0008, by + br * 1.46),
  );
  const bulbSegs = tier === "rough" ? 40 : 64;
  const bulb = new THREE.LatheGeometry(bulbProfile, bulbSegs, Math.PI);
  bulb.translate(0, rimLocalY, 0);
  bulb.computeVertexNormals();

  return { outer, inside, bulb };
};

// Suppress pointLights (eliminates unshadowed world.light.neon pink specular sliver on the right lip tip, M159 2i)
// and spotLights (eliminates internal wide-cone dark horizontal band across the opaque exterior, M159 2f).
const SHADE_LIGHTS_BEGIN = THREE.ShaderChunk.lights_fragment_begin
  .replace("#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0")
  .replace("#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )", "#if 0");

/**
 * Glossy dimpled hunter-green porcelain enamel material for the lamp shade's exterior.
 * Wraps worldMaterial("enamel") so it retains stand-in flagging (world.flag.test.ts) and config base colours.
 */
export const lampShadeMaterial = (tier: Tier, rimYOverride?: number): THREE.MeshPhysicalMaterial => {
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const rimLocalY = rimY - lamp.pivot[1];
  const material = worldMaterial("enamel", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.FrontSide;
  material.roughness = 0.16;
  material.clearcoat = 0.92;
  material.clearcoatRoughness = 0.10;

  const extraUniforms = {
    uLampLevel: { value: 1.0 },
    uShadeGeom: { value: new THREE.Vector3(rimLocalY, lamp.drawn.shadeRadius, lamp.drawn.shadeHigh) },
  };
  const existingUniforms = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(existingUniforms, extraUniforms);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extraUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uLampLevel;
uniform vec3 uShadeGeom;`,
      )
      .replace("#include <lights_fragment_begin>", SHADE_LIGHTS_BEGIN)
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
  {
    // Fine porcelain-enamel micro-dimples + glossy shoulder sheen patches + small glints (V1).
    float localY = wAt.y - uShadeGeom.x;
    float rHoriz = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    float isDome = step(-0.01, localY) * step(localY, uShadeGeom.z + 0.012);

    // Fine pebbled/hammered enamel dimple grid across the curved dome shoulders (V1's crisp micro-stipple).
    float dimpleU = ang * 145.0;
    float dimpleV = localY * 1050.0;
    float d1 = sin(dimpleU + dimpleV) * sin(dimpleU - dimpleV);
    float dimpleMask = isDome * smoothstep(0.012, 0.028, localY) * (1.0 - smoothstep(uShadeGeom.z * 0.88, uShadeGeom.z, localY));

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);
    // Overhead & warm room-bounce highlight directions in view space for pale shoulder sheen patches & small glints.
    vec3 L_sheenL = normalize((viewMatrix * vec4(-0.48, 0.68, 0.55, 0.0)).xyz);
    vec3 L_sheenR = normalize((viewMatrix * vec4(0.46, 0.66, 0.59, 0.0)).xyz);
    vec3 L_glintL = normalize((viewMatrix * vec4(-0.66, 0.34, 0.67, 0.0)).xyz);
    vec3 L_glintR = normalize((viewMatrix * vec4(0.58, 0.48, 0.66, 0.0)).xyz);

    // Subtle micro-dimple normal perturbation so pale sheen patches break into fine enameled dimples.
    vec3 Nd = normalize(N + vec3(d1 * 0.024 * dimpleMask, -d1 * 0.018 * dimpleMask, 0.0));
    float specL = pow(max(dot(Nd, normalize(L_sheenL + V)), 0.0), 26.0);
    float specR = pow(max(dot(Nd, normalize(L_sheenR + V)), 0.0), 32.0);
    float glintL = pow(max(dot(Nd, normalize(L_glintL + V)), 0.0), 150.0);
    float glintR = pow(max(dot(Nd, normalize(L_glintR + V)), 0.0), 180.0);

    // Rich forest-green enamel tone: keep rolled lip deep glossy green (not washed-out grey) and gently lift upper shoulders.
    float litFactor = mix(0.20, 1.0, uLampLevel);
    float isLip = smoothstep(0.014, 0.003, localY) * smoothstep(uShadeGeom.y * 0.85, uShadeGeom.y, rHoriz);
    reflectedLight.indirectDiffuse *= mix(1.0, 0.46, isLip);
    float shoulderLift = isDome * (1.0 - isLip) * (0.14 + 0.24 * smoothstep(0.015, 0.095, localY));
    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.85, 1.08, 0.78) * shoulderLift * litFactor;

    // Pale glossy enamel sheen patches on the rounded shoulders + crisp small glints on the rolled lip & shoulder.
    vec3 sheenCol = vec3(0.58, 0.66, 0.52) * (0.62 * specL + 0.50 * specR) * (0.85 + 0.38 * d1 * dimpleMask);
    float lipGlint = isLip * pow(max(dot(N, normalize(L_glintL + V)), 0.0), 48.0);
    vec3 crispGlint = vec3(1.25, 1.20, 1.08) * (0.72 * glintL + 0.55 * glintR + 0.55 * lipGlint) * (0.78 + 0.35 * d1 * dimpleMask);

    reflectedLight.directSpecular += (sheenCol + crispGlint) * isDome * litFactor;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.enamel.lamp-shade";
  return material;
};

/**
 * Warm glowing reflector interior material (MeshBasicMaterial with smooth radial HDR gradient).
 * Reads base colour from config (look.lightGroups.lamp.shadeInside) and scales into HDR linear light
 * so ACES outputs V1's warm luminous [255, 236, 198] glow with a warm inner lip line and soft edge.
 */
export const lampInsideMaterial = (rimYOverride?: number): {
  material: THREE.MeshBasicMaterial;
  uniforms: {
    uLampLevel: { value: number };
    flagged: { value: number };
    uFlagColour: { value: THREE.Color };
  };
} => {
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const rimLocalY = rimY - lamp.pivot[1];
  const baseCol = new THREE.Color(look.lightGroups.lamp.shadeInside);
  const material = new THREE.MeshBasicMaterial({ color: baseCol, side: THREE.FrontSide });
  material.name = "room.lamp.inside";

  const uniforms = {
    uLampLevel: { value: 1.0 },
    uWhenOff: { value: look.lightGroups.lamp.shadeInsideWhenOff },
    uBaseColour: { value: baseCol.clone() },
    uInsideGeom: { value: new THREE.Vector3(rimLocalY, lamp.drawn.shadeRadius - 0.0035, lamp.drawn.shadeHigh) },
    flagged: { value: 0.0 },
    uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) },
  };
  (material as unknown as { uniforms: typeof uniforms }).uniforms = uniforms;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vInsidePos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vInsidePos = transformed;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vInsidePos;
uniform float uLampLevel;
uniform float uWhenOff;
uniform vec3 uBaseColour;
uniform vec3 uInsideGeom;
uniform float flagged;
uniform vec3 uFlagColour;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `  if (flagged > 0.5) {
    outgoingLight = uFlagColour;
  } else {
    float rFrac = clamp(length(vInsidePos.xz) / uInsideGeom.y, 0.0, 1.0);
    // ACES-calibrated warm linear glow:
    // - Main bowl: warm creamy gold ~[254, 236, 198] after ACES so the pure white bulb pops cleanly.
    // - Near rim (rFrac 0.80..0.94): warm amber-peach band ~[252, 217, 160].
    // - Inner lip line (rFrac ~0.955..0.975): warm bright line ~[254, 237, 199] inside the lip.
    // - Outer edge (rFrac 0.975..1.0): soft warm fade into the dark rolled green lip (no hard stepped edge).
    vec3 coreMul = vec3(4.15, 1.78, 0.58);
    vec3 midMul = vec3(3.85, 1.62, 0.48);
    vec3 amberMul = vec3(2.80, 1.02, 0.22);
    vec3 lipLineMul = vec3(4.00, 1.72, 0.54);
    vec3 edgeFadeMul = vec3(0.85, 0.34, 0.11);

    vec3 mul = mix(coreMul, midMul, smoothstep(0.15, 0.72, rFrac));
    mul = mix(mul, amberMul, smoothstep(0.76, 0.92, rFrac));
    float lipLine = smoothstep(0.92, 0.955, rFrac) * (1.0 - smoothstep(0.968, 0.992, rFrac));
    mul = mix(mul, lipLineMul, lipLine * 0.92);
    mul = mix(mul, edgeFadeMul, smoothstep(0.968, 1.0, rFrac));

    vec3 litHdr = uBaseColour * mul;
    vec3 offCol = uBaseColour * uWhenOff;
    outgoingLight = mix(offCol, litHdr, uLampLevel);
  }
#include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "room.lamp.inside.hdr";
  return { material, uniforms };
};
