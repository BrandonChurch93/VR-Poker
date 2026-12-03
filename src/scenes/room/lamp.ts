// Procedural overhead enamel lamp shade, warm-lit reflector interior, and glowing bulb (room-001).
// Built in swinging space (origin at lamp.pivot) so it swings identically with world.room.lamp.
// Targets V1's silhouette: curved hunter-green enamel dome visible from the side at top of frame,
// ~530x89 px pale warm-cream underside ellipse, and luminous white bulb peeking out at top-center.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Tier } from "../../world";
import { lamp } from "./layout";

const RIM_LOCAL_Y = 1.523 - lamp.pivot[1];
const SHADE_R = 0.200;
const SHADE_H = 0.145;
const SHADE_TILT_X = (10.9 * Math.PI) / 180;

const toLocalMatrix = (): THREE.Matrix4 => {
  const m = new THREE.Matrix4().makeTranslation(0, RIM_LOCAL_Y, 0);
  m.multiply(new THREE.Matrix4().makeRotationX(SHADE_TILT_X));
  return m;
};

/** Keeps only the ceiling chain links from the GLB's room.lamp geometry (above the dome's neck). */
const extractChain = (glbLamp: THREE.BufferGeometry): THREE.BufferGeometry | null => {
  const flat = glbLamp.index ? glbLamp.toNonIndexed() : glbLamp.clone();
  const pos = flat.getAttribute("position");
  const norm = flat.getAttribute("normal");
  const cutY = RIM_LOCAL_Y + SHADE_H + 0.025;
  const keptPos: number[] = [];
  const keptNorm: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    if (cy < cutY) continue;
    for (let k = 0; k < 3; k++) {
      keptPos.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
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

export interface LampGeometries {
  outer: THREE.BufferGeometry;
  inside: THREE.BufferGeometry;
  bulb: THREE.BufferGeometry;
}

export const buildLampGeometries = (tier: Tier, glbLamp: THREE.BufferGeometry): LampGeometries => {
  const segs = tier === "rough" ? 40 : 64;
  const xform = toLocalMatrix();
  const R = SHADE_R;
  const H = SHADE_H;

  // 1. Outer green enamel dome + rolled rim lip + neck collar (bottom-to-top for outward normals).
  const outerProfile: THREE.Vector2[] = [
    new THREE.Vector2(R - 0.004, 0.004),
    new THREE.Vector2(R + 0.001, -0.002),
    new THREE.Vector2(R + 0.006, 0.002),
    new THREE.Vector2(R + 0.006, 0.010),
    new THREE.Vector2(R * 0.975, H * 0.16),
    new THREE.Vector2(R * 0.925, H * 0.34),
    new THREE.Vector2(R * 0.84, H * 0.54),
    new THREE.Vector2(R * 0.71, H * 0.74),
    new THREE.Vector2(R * 0.52, H * 0.90),
    new THREE.Vector2(0.056, H),
    new THREE.Vector2(0.048, H + 0.008),
    new THREE.Vector2(0.046, H + 0.026),
    new THREE.Vector2(0.028, H + 0.036),
    new THREE.Vector2(0.001, H + 0.038),
  ];
  const dome = new THREE.LatheGeometry(outerProfile, segs, Math.PI);
  dome.applyMatrix4(xform);
  dome.computeVertexNormals();
  const chain = extractChain(glbLamp);
  const outer = chain ? (mergeGeometries([stripToPosNorm(dome), stripToPosNorm(chain)], false) ?? stripToPosNorm(dome)) : stripToPosNorm(dome);

  // 2. Inset warm-cream reflector interior (top-to-bottom for inward/downward FrontSide normals,
  //    4 mm inset from outer shell so zero z-fighting or rim bleed).
  const inset = 0.004;
  const innerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, H - 0.008),
    new THREE.Vector2(0.054, H - 0.006),
    new THREE.Vector2(R * 0.52 - inset, H * 0.90 - inset),
    new THREE.Vector2(R * 0.71 - inset, H * 0.74 - inset * 0.5),
    new THREE.Vector2(R * 0.84 - inset, H * 0.54),
    new THREE.Vector2(R * 0.925 - inset, H * 0.34),
    new THREE.Vector2(R * 0.975 - inset, H * 0.16),
    new THREE.Vector2(R - inset, 0.004),
  ];
  const inside = new THREE.LatheGeometry(innerProfile, segs);
  // Subtle radial warm reflector gradient: brightest near the bulb/center, softly warmer near the rim.
  const pos = inside.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const rFrac = Math.min(1, Math.hypot(pos.getX(i), pos.getZ(i)) / R);
    const rimShade = rFrac * rFrac;
    colors[i * 3] = 1.0 - 0.07 * rimShade;
    colors[i * 3 + 1] = 0.97 - 0.13 * rimShade;
    colors[i * 3 + 2] = 0.88 - 0.22 * rimShade;
  }
  inside.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  inside.applyMatrix4(xform);
  inside.computeVertexNormals();

  // 3. Luminous incandescent bulb globe peeking out at top-center of the pale underside.
  const by = 0.050;
  const br = 0.038;
  const bulbProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, by - br),
    new THREE.Vector2(br * 0.50, by - br * 0.86),
    new THREE.Vector2(br * 0.84, by - br * 0.52),
    new THREE.Vector2(br * 1.00, by - br * 0.08),
    new THREE.Vector2(br * 0.96, by + br * 0.36),
    new THREE.Vector2(br * 0.74, by + br * 0.74),
    new THREE.Vector2(br * 0.44, by + br * 1.05),
    new THREE.Vector2(br * 0.40, by + br * 1.75),
    new THREE.Vector2(0.001, by + br * 1.85),
  ];
  const bulb = new THREE.LatheGeometry(bulbProfile, Math.max(24, Math.floor(segs / 2)), Math.PI);
  bulb.applyMatrix4(xform);
  bulb.computeVertexNormals();

  return { outer, inside, bulb };
};
