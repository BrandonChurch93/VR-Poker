// Procedural overhead enamel lamp shade, warm-lit reflector interior, and glowing bulb (room-001).
// Built in swinging space (origin at lamp.pivot) so it swings identically with world.room.lamp.
// Hangs level at rest (zero tilt, M159); all dimensions come from layout.ts (lamp.drawn).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { look } from "../../core/config";
import { STAND_IN_COLOUR } from "../../core/parts";
import { worldMaterial, type Tier } from "../../world";
import { lamp } from "./layout";

/** Linear HDR multiplier for the bulb so look.lightGroups.lamp.bulb renders pure incandescent white after ACES + G3 grade. */
export const BULB_HDR_GAIN = 45.0;

/** Keeps only the ceiling chain links from the GLB's room.lamp geometry (strictly above the GLB's cap collar, zero spikes). */
const extractChain = (glbLamp: THREE.BufferGeometry, cutY: number, shiftY: number, maxRadius = 0.020): THREE.BufferGeometry | null => {
  const flat = glbLamp.index ? glbLamp.toNonIndexed() : glbLamp.clone();
  const pos = flat.getAttribute("position");
  const norm = flat.getAttribute("normal");
  const keptPos: number[] = [];
  const keptNorm: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    let keep = true;
    for (let k = 0; k < 3; k++) {
      const vx = pos.getX(i + k);
      const vy = pos.getY(i + k);
      const vz = pos.getZ(i + k);
      if (vy < cutY || Math.hypot(vx, vz) > maxRadius) {
        keep = false;
        break;
      }
    }
    if (!keep) continue;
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

/**
 * Room-space Y of the dome's inner reflector wall at radial distance `radius` from the lamp axis (at rest).
 * Anchors the pull cord's upper end strictly at the dome's inside wall so nothing pokes out or hangs loose (M163 1b).
 */
export const lampDomeInsideY = (radius: number, rimYOverride?: number): number => {
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const R = lamp.drawn.shadeRadius;
  const H = lamp.drawn.shadeHigh;
  const rBase = R - 0.0085;
  const rNeck = 0.044;
  const yWallStart = 0.014;
  const inset = 0.0035;
  const rOuterTarget = Math.min(rBase, Math.max(rNeck, radius + inset));
  const arc = Math.min(1, Math.max(0, (rOuterTarget - rNeck) / (rBase - rNeck)));
  const u = Math.pow(Math.max(0, 1 - Math.pow(arc, 1 / 0.58)), 1 / 1.55);
  return rimY + yWallStart + (H - yWallStart) * u - inset * 0.35;
};

export interface LampGeometries {
  outer: THREE.BufferGeometry;
  inside: THREE.BufferGeometry;
  bulb: THREE.BufferGeometry;
}

export const buildLampGeometries = (tier: Tier, glbLamp: THREE.BufferGeometry, rimYOverride?: number): LampGeometries => {
  const segs = tier === "rough" ? 40 : 72;
  const insideSegs = tier === "rough" ? 32 : 72;
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const rimLocalY = rimY - lamp.pivot[1];
  const R = lamp.drawn.shadeRadius;
  const H = lamp.drawn.shadeHigh;
  const rBase = R - 0.0085; // dome wall tucks inward above the proud rolled lip
  const rNeck = 0.044;
  const yWallStart = 0.014;
  const domeSteps = tier === "rough" ? 14 : 22;
  const insideSteps = tier === "rough" ? 10 : 22;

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

  // Keep only pure GLB chain links strictly above the GLB's cap collar (M163 Point 7: removes cap comb of spikes).
  const glbChainCutY = lamp.rimY - lamp.pivot[1] + lamp.shadeHigh + 0.038;
  const chainShiftY = rimLocalY + H + 0.048 - glbChainCutY;
  const chain = extractChain(glbLamp, glbChainCutY, Math.min(0, chainShiftY), 0.020);
  const outer = chain ? (mergeGeometries([stripToPosNorm(dome), stripToPosNorm(chain)], false) ?? stripToPosNorm(dome)) : stripToPosNorm(dome);

  // 2. Inset warm reflector interior (top-to-bottom for inward/downward FrontSide normals,
  //    3.5 mm inset from outer shell so zero z-fighting or rim bleed).
  const inset = 0.0035;
  const innerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, H - 0.007),
    new THREE.Vector2(rNeck - inset * 0.5, H - 0.005),
  ];
  for (let i = insideSteps - 1; i >= 0; i--) {
    const u = i / insideSteps;
    const y = yWallStart + (H - yWallStart) * u - inset * 0.35;
    innerProfile.push(new THREE.Vector2(Math.max(0.002, domeRadiusAt(u, rBase, rNeck) - inset), y));
  }
  innerProfile.push(
    new THREE.Vector2(R - 0.006, 0.0075),
    new THREE.Vector2(R - 0.004, 0.0015),
  );
  const inside = new THREE.LatheGeometry(innerProfile, insideSegs);
  inside.translate(0, rimLocalY, 0);
  inside.computeVertexNormals();

  // 3. Smooth oblate frosted incandescent bulb dome tucked gently inside the mouth so only the rounded
  //    lower curve peeks cleanly past the front lip with soft curvature (no vertical/square corners, M163 Point 7).
  const by = lamp.drawn.bulbAboveRim;
  const brX = lamp.drawn.bulbRadius * 1.12;
  const brY = lamp.drawn.bulbRadius * 0.86;
  const bulbProfile: THREE.Vector2[] = [];
  const globeSteps = tier === "rough" ? 12 : 32;
  const phiStart = -Math.PI / 2;
  const phiEnd = 0.78;
  const maxBulbY = H - 0.008;
  for (let i = 0; i <= globeSteps; i++) {
    const phi = phiStart + (phiEnd - phiStart) * (i / globeSteps);
    const r = Math.max(0.0008, brX * Math.cos(phi));
    const y = Math.min(maxBulbY - 0.004, by + brY * Math.sin(phi));
    bulbProfile.push(new THREE.Vector2(r, y));
  }
  // Smooth tapered glass neck into the socket, staying cleanly inside the reflector dome.
  bulbProfile.push(
    new THREE.Vector2(brX * 0.48, Math.min(maxBulbY - 0.002, by + brY * 0.90)),
    new THREE.Vector2(brX * 0.32, Math.min(maxBulbY, by + brY * 1.05)),
    new THREE.Vector2(0.0008, Math.min(maxBulbY, by + brY * 1.08)),
  );
  const bulbSegs = tier === "rough" ? 28 : 80;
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
    // Smooth glossy porcelain-enamel finish + broad shoulder sheen + subtle glints + soft warm-lit rolled lip (V1).
    float localY = wAt.y - uShadeGeom.x;
    float rHoriz = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    float isDome = step(-0.01, localY) * step(localY, uShadeGeom.z + 0.012);

    // Very gentle low-frequency glazed-enamel surface undulation (smooth, zero high-frequency stipple/aliasing).
    float glazeWave = sin(ang * 10.0 + localY * 36.0) * cos(ang * 6.0 - localY * 28.0);
    float glazeMask = isDome * smoothstep(0.014, 0.032, localY) * (1.0 - smoothstep(uShadeGeom.z * 0.88, uShadeGeom.z, localY));

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);
    // Overhead & warm room-bounce highlight directions in view space for broad pale shoulder sheen & subtle glints.
    vec3 L_sheenL = normalize((viewMatrix * vec4(-0.56, 0.62, 0.55, 0.0)).xyz);
    vec3 L_sheenR = normalize((viewMatrix * vec4(0.54, 0.62, 0.57, 0.0)).xyz);
    vec3 L_glintL = normalize((viewMatrix * vec4(-0.64, 0.36, 0.68, 0.0)).xyz);
    vec3 L_glintR = normalize((viewMatrix * vec4(0.58, 0.46, 0.67, 0.0)).xyz);

    // Smooth normal with barely perceptible glaze undulation so the shoulder sheen reads as glossy porcelain enamel.
    vec3 Ns = normalize(N + vec3(glazeWave * 0.0045 * glazeMask, -glazeWave * 0.0035 * glazeMask, 0.0));
    float specL = pow(max(dot(Ns, normalize(L_sheenL + V)), 0.0), 24.0);
    float specR = pow(max(dot(Ns, normalize(L_sheenR + V)), 0.0), 28.0);
    float glintL = pow(max(dot(Ns, normalize(L_glintL + V)), 0.0), 130.0);
    float glintR = pow(max(dot(Ns, normalize(L_glintR + V)), 0.0), 160.0);

    // Rich glossy hunter-green enamel dome calibrated to V1 (Lab 38.9, -18.7, 20.7, C 27.0; M163 Point 7) + soft warm-lit rolled lip.
    float litFactor = mix(0.20, 1.0, uLampLevel);
    float isLip = smoothstep(0.014, 0.002, localY) * smoothstep(uShadeGeom.y * 0.85, uShadeGeom.y, rHoriz);
    float lipCrease = smoothstep(0.008, 0.013, localY) * (1.0 - smoothstep(0.013, 0.020, localY)) * smoothstep(uShadeGeom.y * 0.84, uShadeGeom.y * 0.96, rHoriz);
    // Subtle crease shadow right in the concave tuck above the proud rolled bead (no black-ring crush on the lip itself).
    reflectedLight.indirectDiffuse *= mix(1.0, 0.70, lipCrease);

    // Push enamel dome toward V1's olive-hunter green enamel (Lab 38.9, -18.7, 20.7, C 27.0; M163 Point 7).
    float domeBody = isDome * (1.0 - isLip);
    reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(0.60, 1.24, 0.58), domeBody);
    reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(0.60, 1.24, 0.58), domeBody);

    float shoulderLift = domeBody * (0.14 + 0.17 * smoothstep(0.015, 0.095, localY));
    reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.50, 1.32, 0.50) * shoulderLift * litFactor;

    // Soft warm bounce on the lower/outer rolled lip so it catches warm incandescent bounce from the mouth like V1.
    float lipUnder = isLip * smoothstep(0.012, -0.001, localY);
    vec3 lipWarmBounce = (diffuseColor.rgb * vec3(0.40, 0.68, 0.38) + vec3(0.044, 0.036, 0.018)) * (0.34 + 0.66 * lipUnder);
    reflectedLight.indirectDiffuse += lipWarmBounce * isLip * litFactor;

    // Smooth broad pale glossy enamel shoulder sheen (green-tinted so it preserves enamel chroma) + subtle crisp glints.
    vec3 sheenCol = vec3(0.26, 0.56, 0.28) * (0.50 * specL + 0.42 * specR);
    float lipGlint = isLip * pow(max(dot(N, normalize(L_glintL + V)), 0.0), 38.0);
    vec3 crispGlint = vec3(0.95, 1.10, 0.92) * (0.44 * glintL + 0.36 * glintR + 0.42 * lipGlint);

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
    vec3 coreMul = vec3(4.15, 2.22, 0.82);
    vec3 midMul = vec3(3.85, 2.02, 0.70);
    vec3 amberMul = vec3(2.80, 1.24, 0.32);
    vec3 lipLineMul = vec3(4.00, 2.15, 0.78);
    vec3 edgeFadeMul = vec3(0.90, 0.42, 0.16);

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
