// Procedural V1 ceiling fan geometry and live-lit materials (M167/M171, room-005).
// Built in code so the baked GLB and lightmap stay untouched:
//  - `room.fan`: ceiling cup (flush to shell.ceiling), downrod, and flared lower collar over fan.hub
//  - `room.fan.rotor`: flat-drum motor housing (part 0), dark vented louver band with rim fillets (part 1),
//    4 smooth curved copper/bronze blade irons (part 2), 4 gently tapered round-tip satin red-brown wood
//    blades with naturally lamp-lit bevel edges (part 3, blade 0 wobbles), and compact rounded darker
//    switch housing (part 5)
//  - `room.fan.tassel`: thin pull chain and dark oxblood-red tassel hanging straight from the switch housing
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
    if (key !== "position" && key !== "normal" && key !== "uv" && key !== "aBladeUv") flat.deleteAttribute(key);
  }
  if (!flat.getAttribute("normal")) flat.computeVertexNormals();
  const count = flat.getAttribute("position").count;
  if (!flat.getAttribute("uv")) flat.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  if (attrName === "aFanPart" && !flat.getAttribute("aBladeUv")) {
    flat.setAttribute("aBladeUv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  }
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
  if (tier === "rough") {
    // B599 rough-tier draw budget: fold stationary pull chain + tassel into `room.fan` (-1 draw, 0 visual loss).
    const rodNonIdx = merged.index ? merged.toNonIndexed() : merged.clone();
    merged.dispose();
    rodNonIdx.deleteAttribute("aRodPart");
    const rodCount = rodNonIdx.getAttribute("position").count;
    const rodPart = new Float32Array(rodCount);
    rodPart.fill(-1);
    rodNonIdx.setAttribute("aTasselPart", new THREE.BufferAttribute(rodPart, 1));
    const tasselRaw = buildFanTasselGeometry(tier);
    const tasselNonIdx = tasselRaw.index ? tasselRaw.toNonIndexed() : tasselRaw;
    if (tasselNonIdx !== tasselRaw) tasselRaw.dispose();
    const combined = mergeGeometries([rodNonIdx, tasselNonIdx], false);
    rodNonIdx.dispose();
    tasselNonIdx.dispose();
    if (!combined) throw new Error("room: failed to merge rough fan rod + tassel geometry");
    combined.computeBoundingBox();
    combined.computeBoundingSphere();
    return combined;
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Builds one narrow shallow-bowed metal blade iron (M171 pt 4 / M179 pt 1 / M183 pt 2) that leaves
 * the hub under the vented band, dips gently in open air, and rises smoothly to grip the blade's root
 * so from the seat it reads as V1's near-level line into the blade's lit edge.
 */
const buildCurvedIron = (tier: Tier): THREE.BufferGeometry => {
  const steps = tier === "rough" ? 12 : 20;
  // Leaves under the vented band (ventBottomY = -0.024), dips gently to y = -0.0285 around r = 0.092
  // in clear open air below the band rim, then rises smoothly to grip the blade root (root = 0.132).
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.032, -0.024, 0),
      new THREE.Vector3(0.064, -0.0265, 0),
      new THREE.Vector3(0.092, -0.0285, 0),
      new THREE.Vector3(0.112, -0.0235, 0),
      new THREE.Vector3(0.131, -0.0115, 0),
      new THREE.Vector3(0.146, -0.006, 0),
      new THREE.Vector3(0.163, -0.005, 0),
    ],
    false,
    "centripetal",
  );

  // Narrow rounded metal arm (~10 mm wide, ~7.5 mm thick) flaring gently only at the blade-root mounting foot.
  const widthAt = (t: number): number => {
    if (t < 0.72) {
      return 0.0105 - 0.0012 * Math.sin((t / 0.72) * Math.PI);
    }
    if (t < 0.90) {
      const u = (t - 0.72) / 0.18;
      const s = u * u * (3 - 2 * u);
      return 0.0105 + 0.0065 * s;
    }
    const u = (t - 0.90) / 0.10;
    const s = u * u * (3 - 2 * u);
    return 0.017 - 0.006 * s;
  };
  const thickAt = (t: number): number => {
    if (t < 0.75) return 0.0078;
    const u = (t - 0.75) / 0.25;
    return 0.0078 - 0.0032 * u;
  };

  // 12-point smooth rounded oval cross-section swept along the curve tangent for crisp curved-metal specular.
  const ringN = tier === "rough" ? 8 : 12;
  const rings: [number, number, number][][] = [];
  const ringNormals: [number, number, number][][] = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const p = curve.getPoint(t);
    const tang = curve.getTangent(t).normalize();
    // Curve lies in XY plane (z=0), so local "up" normal is (-tang.y, tang.x, 0) and side is (0, 0, 1).
    const upX = -tang.y;
    const upY = tang.x;
    const hw = widthAt(t) * 0.5;
    const ht = thickAt(t) * 0.5;
    const ring: [number, number, number][] = [];
    const nrm: [number, number, number][] = [];
    for (let k = 0; k < ringN; k++) {
      const a = (k / ringN) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Slightly flattened top/bottom oval for crisp metallic highlights.
      const vy = sa * ht;
      const vz = ca * hw;
      ring.push([p.x + upX * vy, p.y + upY * vy, vz]);
      const ny = sa / Math.max(ht, 1e-4);
      const nz = ca / Math.max(hw, 1e-4);
      const nxW = upX * ny;
      const nyW = upY * ny;
      const len = Math.hypot(nxW, nyW, nz) || 1;
      nrm.push([nxW / len, nyW / len, nz / len]);
    }
    rings.push(ring);
    ringNormals.push(nrm);
  }

  const positions: number[] = [];
  const normals: number[] = [];
  const pushVert = (v: [number, number, number], n: [number, number, number]) => {
    positions.push(v[0], v[1], v[2]);
    normals.push(n[0], n[1], n[2]);
  };
  for (let s = 0; s < steps; s++) {
    const r0 = rings[s];
    const r1 = rings[s + 1];
    const n0 = ringNormals[s];
    const n1 = ringNormals[s + 1];
    for (let k = 0; k < ringN; k++) {
      const kn = (k + 1) % ringN;
      pushVert(r0[k], n0[k]);
      pushVert(r1[k], n1[k]);
      pushVert(r1[kn], n1[kn]);
      pushVert(r0[k], n0[k]);
      pushVert(r1[kn], n1[kn]);
      pushVert(r0[kn], n0[kn]);
    }
  }
  // End caps.
  for (const [sIdx, flip] of [
    [0, true],
    [steps, false],
  ] as const) {
    const p = curve.getPoint(sIdx / steps);
    const tang = curve.getTangent(sIdx / steps).normalize();
    const cn: [number, number, number] = flip ? [-tang.x, -tang.y, 0] : [tang.x, tang.y, 0];
    const center: [number, number, number] = [p.x, p.y, p.z];
    const ring = rings[sIdx];
    for (let k = 0; k < ringN; k++) {
      const kn = (k + 1) % ringN;
      if (flip) {
        pushVert(center, cn);
        pushVert(ring[kn], cn);
        pushVert(ring[k], cn);
      } else {
        pushVert(center, cn);
        pushVert(ring[k], cn);
        pushVert(ring[kn], cn);
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return g;
};

/**
 * Builds one gently tapered, round-tip satin red-brown wood blade paddle (M171 pt 5).
 * Single continuous wood material (part 3) with a smooth rounded 3-step bevel perimeter so
 * edges catch warm lamp light naturally by their surface normals — no painted bright outline.
 * Stores `uv = (signedZ / localHalfWidth, x)` for smooth film-tier rotational shutter feathering.
 */
const buildBladePaddle = (tier: Tier, reach: number): THREE.BufferGeometry => {
  const root = 0.132;
  const tipLen = 0.044; // sleek rounded elliptical tip
  const xTipStart = reach - tipLen;
  const wRoot = 0.034; // half-width at root (68 mm)
  const wPeak = 0.045; // widest half-width around 62% span (90 mm)
  const wTip = 0.039; // gently tapered half-width entering the round tip (78 mm)
  const halfT = 0.0040; // 8.0 mm blade thickness
  const bevelIn = 0.0042;
  const sideSegs = tier === "rough" ? 5 : 9;
  const arcSegs = tier === "rough" ? 8 : 14;

  // Smooth gently-tapered half-width profile from root to xTipStart.
  const halfWidthAt = (x: number): number => {
    const u = Math.max(0, Math.min(1, (x - root) / (xTipStart - root)));
    // Gentle swell to 0.62 then smooth taper toward the round tip.
    const swell = Math.sin(u * Math.PI);
    return wRoot + (wTip - wRoot) * u + (wPeak - (wRoot + wTip) * 0.5) * swell * 0.85;
  };

  // Build outline in (x, z) plane, counter-clockwise when viewed from +y.
  const outline: [number, number][] = [];
  // Root edge start (-z)
  outline.push([root, -wRoot]);
  // Leading edge (-z) from root to tip start
  for (let k = 1; k <= sideSegs; k++) {
    const u = k / sideSegs;
    const x = root + (xTipStart - root) * u;
    outline.push([x, -halfWidthAt(x)]);
  }
  // Smooth elliptical rounded tip from -z around +x tip to +z
  for (let k = 1; k <= arcSegs; k++) {
    const a = -Math.PI * 0.5 + (Math.PI * k) / arcSegs;
    const x = xTipStart + tipLen * Math.cos(a);
    const z = wTip * Math.sin(a);
    outline.push([x, z]);
  }
  // Trailing edge (+z) from tip start back to root
  for (let k = 1; k <= sideSegs; k++) {
    const u = k / sideSegs;
    const x = xTipStart - (xTipStart - root) * u;
    outline.push([x, halfWidthAt(x)]);
  }

  const n = outline.length;
  // Compute smooth outward unit 2D normal at every outline vertex.
  const outN: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const prev = outline[(i - 1 + n) % n];
    const next = outline[(i + 1) % n];
    // Tangent along CCW outline (viewed from +y, x right, z down): (tx, tz) -> outward normal is (-tz, tx) or (tz, -tx).
    // Check at tip (x = reach, z = 0): prev has z < 0, next has z > 0, so tz > 0 -> outward (+x) is (+tz, -tx).
    const tx = next[0] - prev[0];
    const tz = next[1] - prev[1];
    const len = Math.hypot(tx, tz) || 1;
    outN.push([tz / len, -tx / len]);
  }

  // Normalized local half-width at any outline point for UV feather coordinate.
  const uvOf = (x: number, z: number): [number, number] => {
    const hw = x <= xTipStart ? halfWidthAt(x) : Math.max(0.012, wTip * Math.sqrt(Math.max(0, 1 - Math.pow((x - xTipStart) / tipLen, 2))));
    return [Math.max(-1, Math.min(1, z / hw)), x];
  };

  // 5 bevel rings around the perimeter:
  // 0: bottom flat face inner boundary (y = -halfT, inset bevelIn)
  // 1: lower bevel shoulder (y = -halfT * 0.72, inset bevelIn * 0.28)
  // 2: outer rounded rim (y = 0, inset 0)
  // 3: upper bevel shoulder (y = +halfT * 0.72, inset bevelIn * 0.28)
  // 4: top flat face inner boundary (y = +halfT, inset bevelIn)
  const ringDefs: readonly [number, number, number, number][] = [
    [-halfT, bevelIn, 0.0, -1.0],
    [-halfT * 0.72, bevelIn * 0.28, 0.68, -0.73],
    [0.0, 0.0, 1.0, 0.0],
    [halfT * 0.72, bevelIn * 0.28, 0.68, 0.73],
    [halfT, bevelIn, 0.0, 1.0],
  ];

  const pos: number[] = [];
  const nrm: number[] = [];
  const uvs: number[] = [];
  const pushV = (p: [number, number, number], nn: [number, number, number], u: [number, number]) => {
    pos.push(p[0], p[1], p[2]);
    nrm.push(nn[0], nn[1], nn[2]);
    uvs.push(u[0], u[1]);
  };

  const cx = (root + reach) * 0.5;
  const ringVerts: [number, number, number][][] = ringDefs.map(([y, inset]) =>
    outline.map(([x, z], i) => [x - outN[i][0] * inset, y, z - outN[i][1] * inset]),
  );
  const ringNorms: [number, number, number][][] = ringDefs.map(([, , nr, ny]) =>
    outN.map(([nx, nz]) => [nx * nr, ny, nz * nr]),
  );
  const ringUvs: [number, number][][] = ringDefs.map(([, inset]) =>
    outline.map(([x, z], i) => uvOf(x - outN[i][0] * inset, z - outN[i][1] * inset)),
  );

  // Bottom wood face (-y, ring 0) and Top wood face (+y, ring 4)
  const botCenter: [number, number, number] = [cx, -halfT, 0];
  const topCenter: [number, number, number] = [cx, halfT, 0];
  const botN: [number, number, number] = [0, -1, 0];
  const topN: [number, number, number] = [0, 1, 0];
  const centerUv: [number, number] = [0, cx];

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    // Bottom face (winding for -y normal)
    pushV(botCenter, botN, centerUv);
    pushV(ringVerts[0][i], botN, ringUvs[0][i]);
    pushV(ringVerts[0][j], botN, ringUvs[0][j]);
    // Top face (winding for +y normal)
    pushV(topCenter, topN, centerUv);
    pushV(ringVerts[4][j], topN, ringUvs[4][j]);
    pushV(ringVerts[4][i], topN, ringUvs[4][i]);

    // 4 smooth rounded bevel strips around the perimeter (ring 0 -> 1 -> 2 -> 3 -> 4)
    for (let r = 0; r < 4; r++) {
      const v00 = ringVerts[r][i];
      const v01 = ringVerts[r][j];
      const v10 = ringVerts[r + 1][i];
      const v11 = ringVerts[r + 1][j];
      const n00 = ringNorms[r][i];
      const n01 = ringNorms[r][j];
      const n10 = ringNorms[r + 1][i];
      const n11 = ringNorms[r + 1][j];
      const u00 = ringUvs[r][i];
      const u01 = ringUvs[r][j];
      const u10 = ringUvs[r + 1][i];
      const u11 = ringUvs[r + 1][j];
      pushV(v00, n00, u00);
      pushV(v10, n10, u10);
      pushV(v11, n11, u11);
      pushV(v00, n00, u00);
      pushV(v11, n11, u11);
      pushV(v01, n01, u01);
    }
  }

  const pitch = THREE.MathUtils.degToRad(7);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("aBladeUv", new THREE.Float32BufferAttribute(uvs, 2));
  g.rotateX(pitch);
  return tagPart(g, "aFanPart", 3);
};

/**
 * Builds V1's complete rotating fan assembly (`room.fan.rotor`) in hub-local space:
 *  - Part 0: Flat-drum upper motor housing with top/bottom rim fillets
 *  - Part 1: Dark vented louver band under the drum with solid rim fillets (M171 pt 3)
 *  - Part 5: Compact rounded darker switch housing (~24 px tall, M171 pt 2)
 *  - Part 2: Four smooth curved copper/bronze blade irons (M171 pt 4)
 *  - Part 3: Four gently tapered round-tip satin red-brown wood blades (M171 pt 5; blade 0 wobbles)
 * Hub parts (0, 1, 5, 2) are merged before blades (3) so opaque hub parts write depth first.
 */
export const buildFanRotorGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 24 : 44;
  const H = fan.housing;
  const drumR = H.drumAcross / 2; // 0.1025 m
  const ventR = H.ventAcross / 2; // 0.092 m
  const switchR = H.switchAcross / 2; // 0.037 m
  const reach = fan.across / 2; // 0.45 m
  const parts: THREE.BufferGeometry[] = [];

  // 1. Flat-drum upper motor housing with crisp cylindrical side and rounded top/bottom rim fillets (part 0).
  const drumPts: THREE.Vector2[] = [
    new THREE.Vector2(ventR + 0.002, H.drumBottomY),
    new THREE.Vector2(drumR - 0.002, H.drumBottomY + 0.0018),
    new THREE.Vector2(drumR, H.drumBottomY + 0.0055),
    new THREE.Vector2(drumR, H.drumTopY - 0.0075),
    new THREE.Vector2(drumR - 0.004, H.drumTopY - 0.0028),
    new THREE.Vector2(drumR - 0.014, H.drumTopY),
    new THREE.Vector2(0.001, H.drumTopY),
  ];
  const drumRaw = new THREE.LatheGeometry(drumPts, segs);
  parts.push(tagPart(drumRaw, "aFanPart", 0));
  drumRaw.dispose();

  // 2. Recessed vertical dark vented louver band under the flat drum with crisp top & bottom rim fillets (part 1).
  const ventPts: THREE.Vector2[] = [
    new THREE.Vector2(switchR - 0.002, H.ventBottomY),
    new THREE.Vector2(ventR - 0.005, H.ventBottomY),
    new THREE.Vector2(ventR + 0.001, H.ventBottomY + 0.0025),
    new THREE.Vector2(ventR - 0.001, H.ventBottomY + 0.0055),
    new THREE.Vector2(ventR - 0.001, H.drumBottomY - 0.0045),
    new THREE.Vector2(ventR + 0.002, H.drumBottomY - 0.0015),
    new THREE.Vector2(ventR + 0.002, H.drumBottomY),
  ];
  const ventRaw = new THREE.LatheGeometry(ventPts, segs);
  parts.push(tagPart(ventRaw, "aFanPart", 1));
  ventRaw.dispose();

  // 3. Downward-narrowing switch housing rounded off underneath like V1 (M179 pt 3, part 5).
  const swH = H.ventBottomY - H.switchBottomY; // 0.048 m
  const domeTopY = H.switchBottomY + swH * 0.46;
  const domeR = switchR * 0.87;
  const domeH = domeTopY - H.switchBottomY;
  const switchPts: THREE.Vector2[] = [];
  const domeSteps = tier === "rough" ? 5 : 9;
  for (let i = 0; i <= domeSteps; i++) {
    // Smooth rounded hemisphere/ellipsoid from bottom pole (i=0) up to dome shoulder (i=domeSteps).
    const a = (i / domeSteps) * (Math.PI * 0.5);
    const r = Math.max(0.0005, domeR * Math.sin(a));
    const y = domeTopY - domeH * Math.cos(a);
    switchPts.push(new THREE.Vector2(r, y));
  }
  // Gentle downward-narrowing upper barrel from dome shoulder up to the vented band underside.
  switchPts.push(new THREE.Vector2(switchR * 0.93, H.switchBottomY + swH * 0.76));
  switchPts.push(new THREE.Vector2(switchR, H.ventBottomY - 0.003));
  switchPts.push(new THREE.Vector2(switchR - 0.002, H.ventBottomY));
  const switchRaw = new THREE.LatheGeometry(switchPts, segs);
  parts.push(tagPart(switchRaw, "aFanPart", 5));
  switchRaw.dispose();

  // 4. Four smooth curved copper/bronze blade irons (part 2).
  for (let i = 0; i < fan.blades; i++) {
    const yaw = (i / fan.blades) * Math.PI * 2;
    const dip = i === 0 ? -fan.wobble : 0;
    const ironRaw = buildCurvedIron(tier);
    if (dip !== 0) ironRaw.rotateZ(dip);
    ironRaw.rotateY(yaw);
    parts.push(tagPart(ironRaw, "aFanPart", 2));
    ironRaw.dispose();
  }

  // 5. Four gently tapered round-tip satin red-brown wood blades (part 3; merged after hub).
  for (let i = 0; i < fan.blades; i++) {
    const yaw = (i / fan.blades) * Math.PI * 2;
    const dip = i === 0 ? -fan.wobble : 0;
    const woodGeo = buildBladePaddle(tier, reach);
    if (dip !== 0) woodGeo.rotateZ(dip);
    woodGeo.rotateY(yaw);
    parts.push(woodGeo);
  }

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error("room: failed to merge fan rotor geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Builds V1's stationary pull-chain stud on the switch housing's left flank (below the irons' sweep,
 * clear through a full 360-deg turn, M183 pt 1), thin pull chain, and small dark red tassel hanging
 * to `fan.housing.tasselOffset` (hub-local space, placed at `fan.hub`).
 */
export const buildFanTasselGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 8 : 16;
  const H = fan.housing;
  const [tx, ty, tz] = H.tasselOffset;
  const fobTopY = ty + H.tasselHigh * 0.5;
  const fobBotY = ty - H.tasselHigh * 0.5;
  const fobR = H.tasselAcross * 0.5;

  // Radial direction from hub axis toward the tassel (left flank of switch housing in V1).
  const rTassel = Math.hypot(tx, tz) || 1;
  const ux = tx / rTassel;
  const uz = tz / rTassel;
  const yAxis = new THREE.Vector3(0, 1, 0);

  // Small stationary grommet/stud on the switch housing's lower left flank (y = -0.052 m,
  // matching V1's stud near (812, 124)), strictly below the irons' lowest sweep across a full turn.
  const studY = -0.052;
  const studInnerR = 0.029;
  const studOuterR = 0.036;
  const studRadius = 0.0034;
  const studLen = studOuterR - studInnerR;
  const studMidR = (studInnerR + studOuterR) * 0.5;
  const studRaw = new THREE.CylinderGeometry(studRadius * 0.85, studRadius, studLen, Math.max(8, segs), 1, false);
  studRaw.applyMatrix4(
    new THREE.Matrix4().makeRotationFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(yAxis, new THREE.Vector3(ux, 0, uz)),
    ),
  );
  studRaw.translate(ux * studMidR, studY, uz * studMidR);
  const stud = tagPart(studRaw, "aTasselPart", 0);
  studRaw.dispose();

  // Thin pull chain from the stationary stud's outer tip down to the top of the dark red tassel.
  const chainStart = new THREE.Vector3(ux * studOuterR, studY, uz * studOuterR);
  const chainEnd = new THREE.Vector3(tx, fobTopY, tz);
  const chainVec = chainEnd.clone().sub(chainStart);
  const chainLen = Math.max(0.02, chainVec.length());
  const chainMid = chainStart.clone().add(chainEnd).multiplyScalar(0.5);
  const chainRaw = new THREE.CylinderGeometry(0.0013, 0.0013, chainLen, Math.max(6, segs >> 1), 1, false);
  chainRaw.applyMatrix4(
    new THREE.Matrix4().makeRotationFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(yAxis, chainVec.clone().normalize()),
    ),
  );
  chainRaw.translate(chainMid.x, chainMid.y, chainMid.z);
  const chain = tagPart(chainRaw, "aTasselPart", 0);
  chainRaw.dispose();

  // Small tapered dark oxblood-red tassel fob centered at (tx, ty, tz).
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

  const merged = mergeGeometries([stud, chain, fob], false);
  stud.dispose();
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
    if (tier === "rough") {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nattribute float aTasselPart;\nvarying float vTasselPart;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvTasselPart = aTasselPart;`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nuniform float uFanLampLevel;\nvarying float vTasselPart;`)
        .replace(
          "#include <roughnessmap_fragment>",
          `  if (vTasselPart > -0.5) {
    float tId = floor(vTasselPart + 0.5);
    if (tId < 0.5) {
      diffuseColor.rgb = vec3(0.24, 0.16, 0.13);
    } else {
      diffuseColor.rgb = vec3(0.24, 0.115, 0.095);
    }
  }
#include <roughnessmap_fragment>
  if (vTasselPart > -0.5) {
    roughnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.34 : 0.50;
  }`,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
  if (vTasselPart > -0.5) {
    metalnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.60 : 0.06;
  }`,
        )
        .replace("#include <lights_fragment_begin>", FAN_LIGHTS_BEGIN_NO_NEON)
        .replace(
          "#include <lights_fragment_end>\n#endif",
          `#include <lights_fragment_end>
#endif
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    if (vTasselPart > -0.5) {
      float tIdL = floor(vTasselPart + 0.5);
      vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.58, 0.0, 1.0)).xyz + vViewPosition);
      vec3 halfLamp = normalize(toLampV + toEyeV);
      float wrap = 0.45 + 0.55 * max(dot(nV, toLampV), 0.0);
      if (tIdL < 0.5) {
        reflectedLight.indirectDiffuse += vec3(0.048, 0.032, 0.026) * wrap * uFanLampLevel;
      } else {
        float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12;
        reflectedLight.indirectDiffuse += vec3(0.088, 0.044, 0.036) * wrap * uFanLampLevel;
        reflectedLight.directSpecular += vec3(0.45, 0.22, 0.18) * spec * uFanLampLevel;
      }
    } else {
      vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
      vec3 toUpperV = normalize((viewMatrix * vec4(0.25, 2.30, -0.35, 1.0)).xyz + vViewPosition);
      vec3 halfLamp = normalize(toLampV + toEyeV);
      vec3 halfUpper = normalize(toUpperV + toEyeV);
      float ndl = max(dot(nV, toLampV), 0.0);
      float spec = pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.95 + pow(max(dot(nV, halfUpper), 0.0), 26.0) * 0.55;
      float wrap = 0.38 + 0.62 * max(dot(nV, toLampV), 0.0);
      reflectedLight.indirectDiffuse += vec3(0.11, 0.075, 0.062) * wrap * uFanLampLevel;
      reflectedLight.directSpecular += vec3(1.15, 0.90, 0.76) * (spec + 0.16 * ndl) * uFanLampLevel;
    }
  }`,
        );
      return;
    }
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
  material.customProgramCacheKey = () => (tier === "rough" ? "world.room.fan.rod.rough.v6" : "world.room.fan.rod.v5");
  return material;
};

/**
 * Live-lit V1 fan rotor material (`room.fan.rotor`, M171 form pass):
 *  - Part 0: warm brushed rose-bronze flat drum (luma ~135..173)
 *  - Part 1: dark vented metal band with solid rim fillets & 24 pill louvers (luma ~46..60)
 *  - Part 5: compact rounded switch housing, darker than drum (luma ~76..119)
 *  - Part 2: curved copper/bronze blade irons catching warm lamp light
 *  - Part 3: gently tapered satin red-brown wood blades (underside ~[92..95, 58..60, 50..53]),
 *    edges lit naturally by lamp direction (bright on lower-right, soft on upper pair, none on lower-left)
 * Includes smooth angular edge feathering (`uFanBlurArc`) on `film` tier so spinning blades blur smoothly
 * without stepped ghost edges. Drops `world.light.neon` and goes strictly dark at `?lamp=0`.
 */
export const fanRotorMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  if (tier === "film") {
    material.transparent = true;
    material.depthWrite = true;
    material.depthTest = true;
  }
  material.color.set("#9e7262");
  material.metalness = 0.45;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#6d4d40");
  (u.wRough.value as THREE.Vector2).set(0.24, 0.42);
  (u.wStain.value as THREE.Vector4).y = 0.05;

  const extra = {
    uFanLampLevel: { value: 1.0 },
    uFanBlurArc: { value: 0.0 },
  };
  Object.assign(u, extra);

  const H = fan.housing;
  const ventBotY = H.ventBottomY.toFixed(4);
  const ventSpanY = Math.max(0.005, H.drumBottomY - H.ventBottomY).toFixed(4);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float aFanPart;
attribute vec2 aBladeUv;
varying float vFanPart;
varying vec2 vBladeUv;
varying vec3 vFromHubV;
uniform float uFanBlurArc;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vFanPart = aFanPart;
vBladeUv = aBladeUv;
vFromHubV = mat3(modelViewMatrix) * transformed;
if (uFanBlurArc > 0.0001 && aFanPart > 2.5 && aFanPart < 3.5) {
  // Smooth film shutter feathering: slightly widen blade tangent edges so 16 samples overlap seamlessly.
  float rB = length(transformed.xz);
  if (rB > 0.08) {
    float sgn = aBladeUv.x >= 0.0 ? 1.0 : -1.0;
    float edgeW = smoothstep(0.55, 1.0, abs(aBladeUv.x));
    float deltaA = sgn * edgeW * (uFanBlurArc / 11.0);
    float cA = cos(deltaA);
    float sA = sin(deltaA);
    vec2 rotXZ = vec2(transformed.x * cA - transformed.z * sA, transformed.x * sA + transformed.z * cA);
    transformed.xz = rotXZ;
  }
}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uFanLampLevel;
uniform float uFanBlurArc;
varying float vFanPart;
varying vec2 vBladeUv;
varying vec3 vFromHubV;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float pId = floor(vFanPart + 0.5);
  {
    float r = length(wAt.xz);
    float ang = atan(wAt.z, wAt.x);
    if (pId < 0.5) {
      // Part 0: Flat drum — warm brushed rose-bronze (V1 luma 135..173).
      float lathe = 0.95 + 0.05 * sin(wAt.y * 170.0);
      diffuseColor.rgb = vec3(0.46, 0.305, 0.258) * lathe;
    } else if (pId < 1.5) {
      // Part 1: Dark vented louver band under the drum (V1 luma 46..60), solid top & bottom rim fillets.
      float bandV = clamp((wAt.y - (${ventBotY})) / (${ventSpanY}), 0.0, 1.0);
      float inLouvers = smoothstep(0.16, 0.28, bandV) * smoothstep(0.84, 0.72, bandV);
      float slotWave = smoothstep(0.24, 0.72, abs(sin(ang * 12.0)));
      float ventShade = mix(1.0, mix(0.36, 0.96, slotWave), inLouvers);
      diffuseColor.rgb = vec3(0.25, 0.168, 0.148) * ventShade;
    } else if (pId < 2.5) {
      // Part 2: Compact curved copper/bronze blade irons catching warm lamp light.
      diffuseColor.rgb = vec3(0.35, 0.20, 0.145);
    } else if (pId < 3.5) {
      // Part 3: Gently tapered satin red-brown mahogany/walnut wood blades (V1 ~[92..95, 58..60, 50..53]).
      float grain = 0.93 + 0.07 * sin(ang * 58.0 + r * 42.0);
      diffuseColor.rgb = vec3(0.35, 0.21, 0.175) * grain;
      if (uFanBlurArc > 0.0001) {
        float edgeDist = clamp(1.0 - abs(vBladeUv.x), 0.0, 1.0);
        float feather = clamp((uFanBlurArc / 7.5) * vBladeUv.y / 0.052, 0.10, 0.62);
        diffuseColor.a = smoothstep(0.0, feather, edgeDist);
      }
    } else {
      // Part 5: Compact cylindrical-to-rounded switch housing — darker than drum, brighter than vented band (V1 luma 76..119).
      float latheS = 0.96 + 0.04 * sin(wAt.y * 220.0);
      diffuseColor.rgb = vec3(0.32, 0.215, 0.185) * latheS;
    }
  }
#include <roughnessmap_fragment>
  if (pId < 0.5) roughnessFactor = 0.25;
  else if (pId < 1.5) roughnessFactor = 0.44;
  else if (pId < 2.5) roughnessFactor = 0.19;
  else if (pId < 3.5) roughnessFactor = 0.34;
  else roughnessFactor = 0.32;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  {
    float pIdM = floor(vFanPart + 0.5);
    if (pIdM < 0.5) metalnessFactor = 0.56;
    else if (pIdM < 1.5) metalnessFactor = 0.42;
    else if (pIdM < 2.5) metalnessFactor = 0.78;
    else if (pIdM < 3.5) metalnessFactor = 0.08;
    else metalnessFactor = 0.50;
  }`,
      )
      .replace("#include <lights_fragment_begin>", FAN_LIGHTS_BEGIN_NO_NEON)
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Warm lamp-side diffuse lift & directional specular gleam (strictly scaled by uFanLampLevel).
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
    float pIdL = floor(vFanPart + 0.5);
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 toBounceV = normalize((viewMatrix * vec4(0.05, 1.40, 0.05, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.20, 2.25, -0.35, 1.0)).xyz + vViewPosition);
    vec3 halfLamp = normalize(toLampV + toEyeV);
    vec3 halfBounce = normalize(toBounceV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float fresnel = pow(1.0 - ndv, 2.6);
    float ndlLamp = max(dot(nV, toLampV), 0.0);
    float wrapLamp = 0.40 + 0.60 * ndlLamp;
    float wrapBounce = 0.55 + 0.45 * max(dot(nV, toBounceV), 0.0);
    if (pIdL < 0.5) {
      // Part 0: Flat drum — warm rose-bronze sheen (V1 luma 135..173).
      float spec = pow(max(dot(nV, halfUpper), 0.0), 18.0) * 0.46 + pow(max(dot(nV, halfLamp), 0.0), 12.0) * 0.34;
      reflectedLight.indirectDiffuse += vec3(0.125, 0.080, 0.066) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.95, 0.68, 0.55) * (spec + 0.08 * fresnel) * uFanLampLevel;
    } else if (pIdL < 1.5) {
      // Part 1: Dark vented metal band — reads as dark pewter band (V1 luma 46..60), not a black hole.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 16.0) * 0.16;
      reflectedLight.indirectDiffuse += vec3(0.064, 0.042, 0.036) * (0.58 + 0.42 * ndlLamp) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.42, 0.29, 0.23) * spec * uFanLampLevel;
    } else if (pIdL < 2.5) {
      // Part 2: Narrow bowed metal blade irons — lamp-side arms catch curved-metal specular from the fan's light;
      // analytic hub/switch-housing ray-sphere shadow keeps far-side (left) arms dark when the hub blocks the lamp.
      float tHub = max(0.0, -dot(vFromHubV, toLampV));
      float dHub = length(vFromHubV + tHub * toLampV);
      float hubShadow = tHub <= 0.0001 ? 1.0 : smoothstep(0.038, 0.088, dHub);
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 1.35 + pow(max(dot(nV, halfBounce), 0.0), 10.0) * 0.35;
      reflectedLight.indirectDiffuse += vec3(0.072, 0.040, 0.028) * mix(0.28, wrapLamp, hubShadow) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.92, 0.54, 0.34) * (spec + 0.14 * fresnel) * hubShadow * uFanLampLevel;
    } else if (pIdL < 3.5) {
      // Part 3: Satin red-brown wood blades — underside warm red-brown (~[92..95, 58..60, 50..53]),
      // and rounded bevel edges naturally catch warm lamp light ONLY where normal faces the lamp!
      float directRim = pow(ndlLamp, 1.6);
      float rimSpec = pow(max(dot(nV, halfLamp), 0.0), 16.0) * smoothstep(0.18, 0.72, ndlLamp);
      float softSpec = pow(max(dot(nV, halfBounce), 0.0), 12.0) * 0.08;
      reflectedLight.indirectDiffuse += vec3(0.124, 0.074, 0.063) * wrapBounce * uFanLampLevel;
      reflectedLight.directDiffuse += vec3(0.78, 0.38, 0.24) * directRim * smoothstep(0.32, 0.85, ndlLamp) * uFanLampLevel;
      reflectedLight.directSpecular += vec3(1.70, 0.90, 0.60) * (rimSpec * 0.92 + softSpec) * uFanLampLevel;
    } else {
      // Part 5: Compact rounded switch housing — noticeably darker than drum, brighter than vented band (V1 luma 76..119).
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.28 + pow(max(dot(nV, halfUpper), 0.0), 18.0) * 0.18;
      reflectedLight.indirectDiffuse += vec3(0.072, 0.048, 0.041) * wrapLamp * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.70, 0.50, 0.41) * (spec + 0.05 * fresnel) * uFanLampLevel;
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => (tier === "film" ? "world.room.fan.rotor.v5.film" : "world.room.fan.rotor.v5.rough");
  return material;
};

/**
 * Live-lit pull chain (aged bronze) & small dark oxblood-red tassel fob (V1 median [113, 61, 50]).
 * Drops `world.light.neon` and goes strictly dark at `?lamp=0`.
 */
export const fanTasselMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#722b25");
  material.metalness = 0.12;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#521c18");
  (u.wRough.value as THREE.Vector2).set(0.42, 0.56);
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
    diffuseColor.rgb = vec3(0.24, 0.16, 0.13);
  } else {
    // Dark oxblood-red tassel matching V1 median [113, 61, 50] (M171 pt 6).
    diffuseColor.rgb = vec3(0.24, 0.115, 0.095);
  }
#include <roughnessmap_fragment>
  roughnessFactor = tId < 0.5 ? 0.34 : 0.50;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = floor(vTasselPart + 0.5) < 0.5 ? 0.60 : 0.06;`,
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
      reflectedLight.indirectDiffuse += vec3(0.048, 0.032, 0.026) * wrap * uFanLampLevel;
    } else {
      // Dark oxblood tassel under lamp (V1 median [113, 61, 50]), strictly dark when lamp is out.
      float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12;
      reflectedLight.indirectDiffuse += vec3(0.088, 0.044, 0.036) * wrap * uFanLampLevel;
      reflectedLight.directSpecular += vec3(0.45, 0.22, 0.18) * spec * uFanLampLevel;
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.tassel.v5";
  return material;
};
