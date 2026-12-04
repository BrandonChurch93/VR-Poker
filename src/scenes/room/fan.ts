// Procedural V1 ceiling fan geometry and live-lit materials (M167, room-005).
// Built in code so the baked GLB and lightmap stay untouched:
//  - `room.fan`: ceiling cup (flush to shell.ceiling), downrod, and flared lower collar over fan.hub
//  - `room.fan.rotor`: flat-drum housing, darker vented band, flat-bottom switch housing, 4 curved
//    copper blade irons, and 4 sharp red-brown wood blades with lit copper edge (blade 0 wobbles)
//  - `room.fan.tassel`: thin pull chain and small red tassel hanging left of the rod
// Every fan material drops `world.light.neon` (the only PointLight in src/world/lights.ts) so the
// fan takes zero pink neon light while the beads and three men stay untouched.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldMaterial, type Tier } from "../../world";
import { fan, shell } from "./layout";

/**
 * Fragment chunk with point-light direct lighting disabled.
 * Drops `world.light.neon` (the only `THREE.PointLight` in `src/world/lights.ts` line 88)
 * on all fan materials (rotor, rod, cup, chain, tassel) per Manager M167 point 4.
 * Spot lights and hemisphere lights (fill, lamp-bounce) remain active.
 */
export const FAN_LIGHTS_BEGIN_NO_NEON = THREE.ShaderChunk.lights_fragment_begin.replace(
  "#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )",
  "// M167 pt 4: drop world.light.neon (the only PointLight in lights.ts) on fan materials.\n#if 0",
);

const tagPart = (g: THREE.BufferGeometry, attrName: string, partId: number): THREE.BufferGeometry => {
  const flat = g.index ? g.toNonIndexed() : g.clone();
  for (const key of Object.keys(flat.attributes)) {
    if (key !== "position" && key !== "normal" && key !== "uv") flat.deleteAttribute(key);
  }
  if (!flat.getAttribute("normal")) flat.computeVertexNormals();
  const count = flat.getAttribute("position").count;
  if (!flat.getAttribute("uv")) flat.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  const arr = new Float32Array(count);
  arr.fill(partId);
  flat.setAttribute(attrName, new THREE.Float32BufferAttribute(arr, 1));
  return flat;
};

/**
 * Builds the static ceiling cup (flush to shell.ceiling), downrod, and stepped collar where
 * the rod meets V1's flat-drum housing. Built in hub-local space (placed at `fan.hub`).
 */
export const buildFanRodGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 14 : 28;
  const H = fan.housing;
  const drop = shell.ceiling - fan.hub[1]; // 0.684 m
  const cupR = H.cupAcross / 2;
  const rodR = H.rodRadius;

  // Ceiling canopy cup: flush at y = drop (shell.ceiling), tapering smoothly to the downrod.
  const cupPts: THREE.Vector2[] = [
    new THREE.Vector2(rodR, drop - H.cupHigh),
    new THREE.Vector2(0.022, drop - H.cupHigh),
    new THREE.Vector2(0.038, drop - H.cupHigh * 0.72),
    new THREE.Vector2(0.056, drop - H.cupHigh * 0.36),
    new THREE.Vector2(cupR, drop - 0.01),
    new THREE.Vector2(cupR, drop),
    new THREE.Vector2(0.001, drop),
  ];
  const cup = tagPart(new THREE.LatheGeometry(cupPts, segs), "aRodPart", 0);

  // Downrod from cup down to the lower collar.
  const rodTop = drop - H.cupHigh + 0.01;
  const rodBottom = H.drumTopY + 0.012;
  const rodLen = Math.max(0.05, rodTop - rodBottom);
  const rodRaw = new THREE.CylinderGeometry(rodR, rodR, rodLen, segs, 1, false);
  rodRaw.translate(0, rodBottom + rodLen * 0.5, 0);
  const rod = tagPart(rodRaw, "aRodPart", 1);
  rodRaw.dispose();

  // Stepped flared collar where the rod meets the top of the flat drum housing (V1 detail).
  const collarPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, H.drumTopY - 0.002),
    new THREE.Vector2(0.03, H.drumTopY - 0.002),
    new THREE.Vector2(0.029, H.drumTopY + 0.006),
    new THREE.Vector2(0.023, H.drumTopY + 0.014),
    new THREE.Vector2(0.018, H.drumTopY + 0.022),
    new THREE.Vector2(rodR + 0.003, H.drumTopY + 0.026),
    new THREE.Vector2(rodR, H.drumTopY + 0.028),
  ];
  const collar = tagPart(new THREE.LatheGeometry(collarPts, segs), "aRodPart", 2);

  const merged = mergeGeometries([cup, rod, collar], false);
  cup.dispose();
  rod.dispose();
  collar.dispose();
  if (!merged) throw new Error("room: failed to merge fan rod geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Builds one curved copper blade iron sweeping from the underside of the vented band
 * outward and upward to cradle a blade root.
 */
const buildCurvedIron = (tier: Tier): THREE.BufferGeometry => {
  const steps = tier === "rough" ? 6 : 12;
  // Centerline points (r, y, w) from under the vented band out along the blade underside.
  const spine: readonly [number, number, number][] = [
    [0.038, -0.018, 0.024],
    [0.062, -0.022, 0.026],
    [0.088, -0.018, 0.022],
    [0.114, -0.009, 0.02],
    [0.142, -0.006, 0.026],
    [0.176, -0.0055, 0.032],
    [0.21, -0.005, 0.022],
  ];
  const sampleSpine = (t: number): [number, number, number] => {
    const f = t * (spine.length - 1);
    const i = Math.min(spine.length - 2, Math.floor(f));
    const u = f - i;
    const a = spine[i];
    const b = spine[i + 1];
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  };

  // Rectangular bevelled cross-section (8 points around perimeter) swept along the spine.
  const thick = 0.0055;
  const rings: [number, number, number][][] = [];
  for (let s = 0; s <= steps; s++) {
    const [r, y, w] = sampleSpine(s / steps);
    const hw = w * 0.5;
    const ht = thick * 0.5;
    rings.push([
      [r, y - ht, -hw * 0.85],
      [r, y - ht, hw * 0.85],
      [r, y, hw],
      [r, y + ht, hw * 0.85],
      [r, y + ht, -hw * 0.85],
      [r, y, -hw],
    ]);
  }
  const positions: number[] = [];
  const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  const ringN = rings[0].length;
  for (let s = 0; s < steps; s++) {
    const r0 = rings[s];
    const r1 = rings[s + 1];
    for (let k = 0; k < ringN; k++) {
      const kn = (k + 1) % ringN;
      pushTri(r0[k], r1[k], r1[kn]);
      pushTri(r0[k], r1[kn], r0[kn]);
    }
  }
  // End caps.
  for (const [ring, flip] of [
    [rings[0], true],
    [rings[steps], false],
  ] as const) {
    const cx = ring[0][0];
    const cy = (ring[0][1] + ring[3][1]) * 0.5;
    const center: [number, number, number] = [cx, cy, 0];
    for (let k = 0; k < ringN; k++) {
      const kn = (k + 1) % ringN;
      if (flip) pushTri(center, ring[kn], ring[k]);
      else pushTri(center, ring[k], ring[kn]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  return g;
};

/**
 * Builds one crisp wooden fan blade paddle (part 3 = wood faces, part 4 = lit copper edge trim).
 * Spans from r = 0.118 to `reach` (= fan.across / 2 = 0.45 m), centered at y = 0, pitched 7 deg.
 */
const buildBladePaddle = (tier: Tier, reach: number): THREE.BufferGeometry[] => {
  const root = 0.118;
  const cornerR = 0.022;
  const wRoot = 0.044; // half-width at root (0.088 m wide)
  const wTip = 0.058; // half-width near tip (0.116 m wide)
  const halfT = 0.0036; // 7.2 mm thick
  const sideSegs = tier === "rough" ? 4 : 8;
  const arcSegs = tier === "rough" ? 5 : 10;

  // Outline in (x, z) plane, counter-clockwise when viewed from +y.
  const outline: [number, number][] = [];
  // Root edge (-z to +z)
  outline.push([root, -wRoot]);
  // Leading edge (from root to tip-corner)
  const xCorner = reach - cornerR;
  for (let k = 1; k <= sideSegs; k++) {
    const u = k / sideSegs;
    const x = root + (xCorner - root) * u;
    const z = -(wRoot + (wTip - wRoot) * u);
    outline.push([x, z]);
  }
  // Rounded tip from -z corner around +x tip to +z corner
  for (let k = 1; k <= arcSegs; k++) {
    const a = -Math.PI * 0.5 + (Math.PI * k) / arcSegs;
    const x = xCorner + cornerR * Math.cos(a);
    const z = (wTip - cornerR) * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7) + cornerR * Math.sin(a);
    outline.push([x, z]);
  }
  // Trailing edge (from tip-corner back to root)
  for (let k = 1; k <= sideSegs; k++) {
    const u = k / sideSegs;
    const x = xCorner - (xCorner - root) * u;
    const z = wTip - (wTip - wRoot) * u;
    outline.push([x, z]);
  }

  const n = outline.length;
  const cx = (root + reach) * 0.5;
  const facePos: number[] = [];
  const edgePos: number[] = [];
  const pushTri = (arr: number[], a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
    arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  for (let i = 0; i < n; i++) {
    const [x0, z0] = outline[i];
    const [x1, z1] = outline[(i + 1) % n];
    // Top wood face (+y)
    pushTri(facePos, [cx, halfT, 0], [x1, halfT, z1], [x0, halfT, z0]);
    // Bottom wood face (-y)
    pushTri(facePos, [cx, -halfT, 0], [x0, -halfT, z0], [x1, -halfT, z1]);
    // Perimeter copper edge strip
    pushTri(edgePos, [x0, -halfT, z0], [x0, halfT, z0], [x1, halfT, z1]);
    pushTri(edgePos, [x0, -halfT, z0], [x1, halfT, z1], [x1, -halfT, z1]);
  }

  const pitch = THREE.MathUtils.degToRad(7);
  const faceGeo = new THREE.BufferGeometry();
  faceGeo.setAttribute("position", new THREE.Float32BufferAttribute(facePos, 3));
  faceGeo.rotateX(pitch);
  faceGeo.computeVertexNormals();

  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePos, 3));
  edgeGeo.rotateX(pitch);
  edgeGeo.computeVertexNormals();

  return [tagPart(faceGeo, "aFanPart", 3), tagPart(edgeGeo, "aFanPart", 4)];
};

/**
 * Builds V1's complete rotating fan assembly (`room.fan.rotor`) in hub-local space:
 *  - Part 0: Flat-drum motor housing (rows 50-88) & flat-bottom switch housing (rows 112-150)
 *  - Part 1: Darker vented band under the drum (rows 88-110)
 *  - Part 2: Four curved copper blade irons
 *  - Part 3: Four sharp red-brown wooden blades (blade 0 dips by `fan.wobble`)
 *  - Part 4: Lit copper bevel edge around each blade
 */
export const buildFanRotorGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 24 : 48;
  const H = fan.housing;
  const drumR = H.drumAcross / 2; // 0.105 m
  const ventR = H.ventAcross / 2; // 0.092 m
  const switchR = H.switchAcross / 2; // 0.044 m
  const reach = fan.across / 2; // 0.45 m
  const parts: THREE.BufferGeometry[] = [];

  // 1. Flat-drum upper motor housing (part 0).
  const drumPts: THREE.Vector2[] = [
    new THREE.Vector2(ventR, H.drumBottomY),
    new THREE.Vector2(drumR - 0.004, H.drumBottomY + 0.003),
    new THREE.Vector2(drumR, H.drumBottomY + 0.009),
    new THREE.Vector2(drumR, H.drumTopY - 0.011),
    new THREE.Vector2(drumR - 0.005, H.drumTopY - 0.004),
    new THREE.Vector2(drumR - 0.016, H.drumTopY),
    new THREE.Vector2(0.001, H.drumTopY),
  ];
  const drumRaw = new THREE.LatheGeometry(drumPts, segs);
  parts.push(tagPart(drumRaw, "aFanPart", 0));
  drumRaw.dispose();

  // 2. Darker vented band under the flat drum (part 1).
  const ventPts: THREE.Vector2[] = [
    new THREE.Vector2(switchR, H.ventBottomY),
    new THREE.Vector2(ventR - 0.014, H.ventBottomY),
    new THREE.Vector2(ventR - 0.006, H.ventBottomY + 0.009),
    new THREE.Vector2(ventR, H.drumBottomY - 0.004),
    new THREE.Vector2(ventR, H.drumBottomY),
  ];
  const ventRaw = new THREE.LatheGeometry(ventPts, segs);
  parts.push(tagPart(ventRaw, "aFanPart", 1));
  ventRaw.dispose();

  // 3. Small flat-bottom switch housing below the vented band (part 0).
  const switchPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, H.switchBottomY - 0.003),
    new THREE.Vector2(0.011, H.switchBottomY - 0.003),
    new THREE.Vector2(0.014, H.switchBottomY),
    new THREE.Vector2(switchR - 0.005, H.switchBottomY),
    new THREE.Vector2(switchR, H.switchBottomY + 0.005),
    new THREE.Vector2(switchR, H.ventBottomY),
    new THREE.Vector2(switchR - 0.004, H.ventBottomY),
  ];
  const switchRaw = new THREE.LatheGeometry(switchPts, segs);
  parts.push(tagPart(switchRaw, "aFanPart", 0));
  switchRaw.dispose();

  // 4. Four curved copper blade irons and four wooden blades with lit copper edge.
  for (let i = 0; i < fan.blades; i++) {
    const yaw = (i / fan.blades) * Math.PI * 2;
    const dip = i === 0 ? -fan.wobble : 0;

    const ironRaw = buildCurvedIron(tier);
    if (dip !== 0) ironRaw.rotateZ(dip);
    ironRaw.rotateY(yaw);
    parts.push(tagPart(ironRaw, "aFanPart", 2));
    ironRaw.dispose();

    const [woodGeo, edgeGeo] = buildBladePaddle(tier, reach);
    if (dip !== 0) {
      woodGeo.rotateZ(dip);
      edgeGeo.rotateZ(dip);
    }
    woodGeo.rotateY(yaw);
    edgeGeo.rotateY(yaw);
    parts.push(woodGeo, edgeGeo);
  }

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error("room: failed to merge fan rotor geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Builds V1's thin pull chain and small red tassel hanging left of the rod at `fan.housing.tasselOffset`
 * (hub-local space, placed at `fan.hub`).
 */
export const buildFanTasselGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 8 : 16;
  const H = fan.housing;
  const [tx, ty, tz] = H.tasselOffset;
  const topY = H.switchBottomY + 0.004;
  const fobTopY = ty + H.tasselHigh * 0.5;
  const fobBotY = ty - H.tasselHigh * 0.5;
  const fobR = H.tasselAcross * 0.5;

  // Thin pull chain from switch housing underside down to the top of the red tassel.
  const chainLen = Math.max(0.02, topY - fobTopY);
  const chainRaw = new THREE.CylinderGeometry(0.0014, 0.0014, chainLen, Math.max(6, segs >> 1), 1, false);
  chainRaw.translate(tx, fobTopY + chainLen * 0.5, tz);
  const chain = tagPart(chainRaw, "aTasselPart", 0);
  chainRaw.dispose();

  // Small tapered red tassel fob centered at (tx, ty, tz), ~8 px wide x 18 px high in V1.
  const fobPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, fobBotY),
    new THREE.Vector2(fobR * 0.72, fobBotY + H.tasselHigh * 0.06),
    new THREE.Vector2(fobR, fobBotY + H.tasselHigh * 0.28),
    new THREE.Vector2(fobR * 0.92, fobBotY + H.tasselHigh * 0.58),
    new THREE.Vector2(fobR * 0.62, fobBotY + H.tasselHigh * 0.84),
    new THREE.Vector2(fobR * 0.32, fobTopY),
    new THREE.Vector2(0.0, fobTopY),
  ];
  const fobRaw = new THREE.LatheGeometry(fobPts, segs);
  fobRaw.translate(tx, 0, tz);
  const fob = tagPart(fobRaw, "aTasselPart", 1);
  fobRaw.dispose();

  const merged = mergeGeometries([chain, fob], false);
  chain.dispose();
  fob.dispose();
  if (!merged) throw new Error("room: failed to merge fan tassel geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Live-lit brushed-bronze material for the ceiling cup, downrod, and lower collar (`room.fan`).
 * Out of the light map, drops `world.light.neon`, and goes strictly dark at `?lamp=0`.
 */
export const fanRodMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#b08977");
  material.metalness = 0.62;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#7a5c4e");
  (u.wRough.value as THREE.Vector2).set(0.22, 0.34);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const extra = { uFanLampLevel: { value: 1.0 } };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uFanLampLevel;`)
      .replace("#include <lights_fragment_begin>", FAN_LIGHTS_BEGIN_NO_NEON)
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    // Lamp-side warm specular highlight matching V1's bright lit edge on the rod (~[221, 185, 164]).
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.25, 2.30, -0.35, 1.0)).xyz + vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndl = max(dot(nV, toLampV), 0.0);
    float spec = pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.95 + pow(max(dot(nV, halfUpper), 0.0), 26.0) * 0.55;
    float wrap = 0.38 + 0.62 * max(dot(nV, toLampV), 0.0);
    reflectedLight.indirectDiffuse += vec3(0.11, 0.075, 0.062) * wrap * uFanLampLevel;
    reflectedLight.directSpecular += vec3(1.15, 0.90, 0.76) * (spec + 0.16 * ndl) * uFanLampLevel;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.rod.v4";
  return material;
};

/**
 * Live-lit V1 fan rotor material (`room.fan.rotor`):
 *  - Part 0: warm brushed rose-bronze flat drum & switch housing (V1 ~[113, 78, 69])
 *  - Part 1: darker vented band with radial louver slots
 *  - Part 2: bright copper curved blade irons
 *  - Part 3: warm red-brown mahogany wood blades (V1 ~[81, 51, 36])
 *  - Part 4: lit copper edge trim along each blade
 * Drops `world.light.neon` and goes strictly dark at `?lamp=0`.
 */
export const fanRotorMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#9e7262");
  material.metalness = 0.45;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#6d4d40");
  (u.wRough.value as THREE.Vector2).set(0.24, 0.42);
  (u.wStain.value as THREE.Vector4).y = 0.05;

  const extra = { uFanLampLevel: { value: 1.0 } };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float aFanPart;\nvarying float vFanPart;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvFanPart = aFanPart;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uFanLampLevel;\nvarying float vFanPart;`)
      .replace(
        "#include <roughnessmap_fragment>",
        `  float pId = floor(vFanPart + 0.5);
  {
    float r = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    if (pId < 0.5) {
      // Part 0: Flat drum & flat-bottom switch housing — warm brushed bronze-pewter (V1 ~[113, 78, 69]).
      float lathe = 0.94 + 0.06 * sin(wAt.y * 160.0);
      diffuseColor.rgb = vec3(0.42, 0.27, 0.23) * lathe;
    } else if (pId < 1.5) {
      // Part 1: Darker vented band under the drum with 24 radial louver slots.
      float slot = smoothstep(0.15, 0.65, abs(sin(ang * 12.0)));
      float band = mix(0.32, 0.88, slot);
      diffuseColor.rgb = vec3(0.22, 0.145, 0.125) * band;
    } else if (pId < 2.5) {
      // Part 2: Curved copper blade irons catching warm lamp light.
      diffuseColor.rgb = vec3(0.48, 0.27, 0.18);
    } else if (pId < 3.5) {
      // Part 3: Red-brown mahogany/walnut wooden blades (V1 left blade ~[81, 51, 36]).
      float grain = 0.91 + 0.09 * sin(ang * 64.0 + r * 36.0);
      diffuseColor.rgb = vec3(0.25, 0.13, 0.085) * grain;
    } else {
      // Part 4: Lit copper bevel edge on blades.
      diffuseColor.rgb = vec3(0.72, 0.36, 0.20);
    }
  }
#include <roughnessmap_fragment>
  if (pId < 0.5) roughnessFactor = 0.26;
  else if (pId < 1.5) roughnessFactor = 0.48;
  else if (pId < 2.5) roughnessFactor = 0.24;
  else if (pId < 3.5) roughnessFactor = 0.42;
  else roughnessFactor = 0.22;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  {
    float pIdM = floor(vFanPart + 0.5);
    if (pIdM < 0.5) metalnessFactor = 0.56;
    else if (pIdM < 1.5) metalnessFactor = 0.40;
    else if (pIdM < 2.5) metalnessFactor = 0.68;
    else if (pIdM < 3.5) metalnessFactor = 0.06;
    else metalnessFactor = 0.65;
  }`,
      )
      .replace("#include <lights_fragment_begin>", FAN_LIGHTS_BEGIN_NO_NEON)
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Warm lamp-side diffuse lift & copper-bronze specular gleam (strictly scaled by uFanLampLevel).
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    float pIdL = floor(vFanPart + 0.5);
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toBounceV = normalize((viewMatrix * vec4(0.05, 1.45, 0.05, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.20, 2.25, -0.35, 1.0)).xyz + vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    vec3 halfBounce = normalize(toBounceV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float fresnel = pow(1.0 - ndv, 2.6);
    float wrapLamp = 0.42 + 0.58 * max(dot(nV, toLampV), 0.0);
    float wrapBounce = 0.50 + 0.50 * dot(nV, toBounceV);
    if (pIdL < 0.5) {
      // Flat drum & switch housing: warm rose-bronze sheen (V1 ~[113, 78, 69]).
      float spec = pow(max(dot(nV, halfUpper), 0.0), 18.0) * 0.44 + pow(max(dot(nV, halfLamp), 0.0), 12.0) * 0.28;
      reflectedLight.indirectDiffuse += vec3(0.105, 0.066, 0.054) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.88, 0.62, 0.50) * (spec + 0.08 * fresnel) * uFanLampLevel;
    } else if (pIdL < 1.5) {
      // Darker vented band: recessed contrast under drum.
      reflectedLight.indirectDiffuse += vec3(0.028, 0.017, 0.014) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.40, 0.26, 0.20) * pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12 * uFanLampLevel;
    } else if (pIdL < 2.5) {
      // Curved copper irons: warm metallic highlight catching the lamp.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 16.0) * 0.62 + pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.28;
      reflectedLight.indirectDiffuse += vec3(0.09, 0.048, 0.030) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.98, 0.58, 0.36) * (spec + 0.12 * fresnel) * uFanLampLevel;
    } else if (pIdL < 3.5) {
      // Red-brown wood blades (V1 left blade ~[81, 51, 36]).
      float spec = pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.10 + pow(max(dot(nV, halfLamp), 0.0), 8.0) * 0.06;
      reflectedLight.indirectDiffuse += vec3(0.048, 0.025, 0.015) * wrapBounce * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.55, 0.32, 0.20) * (spec + 0.035 * fresnel) * uFanLampLevel;
    } else {
      // Lit copper edge on blades: crisp warm copper rim highlight facing the lamp.
      float ndl = max(dot(nV, toLampV), 0.0);
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.95;
      reflectedLight.indirectDiffuse += vec3(0.24, 0.10, 0.045) * (0.35 + 0.65 * ndl) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(1.30, 0.68, 0.35) * (spec + 0.28 * ndl) * uFanLampLevel;
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.rotor.v4";
  return material;
};

/**
 * Live-lit pull chain (aged bronze) & small red tassel fob (V1 ~[132, 61, 54]).
 * Drops `world.light.neon` and goes strictly dark at `?lamp=0`.
 */
export const fanTasselMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#9e4238");
  material.metalness = 0.12;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#7a2d26");
  (u.wRough.value as THREE.Vector2).set(0.38, 0.52);
  (u.wStain.value as THREE.Vector4).y = 0.03;

  const extra = { uFanLampLevel: { value: 1.0 } };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float aTasselPart;\nvarying float vTasselPart;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvTasselPart = aTasselPart;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uFanLampLevel;\nvarying float vTasselPart;`)
      .replace(
        "#include <roughnessmap_fragment>",
        `  float tId = floor(vTasselPart + 0.5);
  if (tId < 0.5) {
    diffuseColor.rgb = vec3(0.34, 0.22, 0.18);
  } else {
    diffuseColor.rgb = vec3(0.56, 0.17, 0.14);
  }
#include <roughnessmap_fragment>
  roughnessFactor = tId < 0.5 ? 0.30 : 0.44;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.62 : 0.08;`,
      )
      .replace("#include <lights_fragment_begin>", FAN_LIGHTS_BEGIN_NO_NEON)
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    float tIdL = floor(vTasselPart + 0.5);
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.58, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toEyeV = normalize(vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    float wrap = 0.45 + 0.55 * max(dot(nV, toLampV), 0.0);
    if (tIdL < 0.5) {
      reflectedLight.indirectDiffuse += vec3(0.075, 0.048, 0.038) * wrap * uFanLampLevel;
    } else {
      // Warm red tassel glow under lamp (V1 ~[132, 61, 54]), strictly dark when lamp is out.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 12.0) * 0.26;
      reflectedLight.indirectDiffuse += vec3(0.32, 0.082, 0.064) * wrap * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.90, 0.38, 0.30) * spec * uFanLampLevel;
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.tassel.v4";
  return material;
};
