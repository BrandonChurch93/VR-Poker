// B901 (3b) + B1064: Flag-gated room draw-call merge.
// Merges three groups of room draws with zero visual change from the seat:
//   Group 1 (8 draws -> 1 draw, -7 draws, 11,334 tris on rough): static baked `worldMaterial("plain")`
//     DoubleSide room props at room origin (room.radio, room.calendar, room.dartboard, room.neon-sign,
//     room.door, room.crates, room.kegs, room.phone) into one mesh switched by vertex attribute `aRoomProp`.
//   Group 2 (2 draws -> 1 draw, -1 draw, 1,672 tris on rough): self-lit MeshBasicMaterial lamp interior
//     and bulb (room.lamp.inside + room.lamp.bulb) hanging on the same `swinging` parent, switched by `aLampPart`.
//   Group 3 (2 draws -> 1 draw, -1 draw, 576 tris on rough): static live-lit `worldMaterial("plain")`
//     DoubleSide ceiling-fan rod/cup (+ rough tassel) and doorway beads rail (room.fan + room.beads.rail)
//     at room origin, preserving object-space `wAt` via `aObjPos` and switching by `aStaticPart`.
// Total room draws when enabled: 20 -> 11 (-9 draws, -45%), same 39,154 triangles on rough.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { look } from "../../core/config";
import { STAND_IN_COLOUR } from "../../core/parts";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { dartboardTexture } from "./dartboard";
import { BULB_HDR_GAIN } from "./lamp";
import { door, lamp, places, shell } from "./layout";
import { calendarTexture, DOOR_HEAD_DRAWN_HIGH } from "./surfaces";

/** On by default (B1064); override with `?roomMerge=0` / `?roomMerge=1` or `{ mergeDraws }`. */
export const ROOM_MERGE_DEFAULT = true;

export const MERGED_BAKED_PROP_NAMES = [
  "room.radio",
  "room.calendar",
  "room.dartboard",
  "room.neon-sign",
  "room.door",
  "room.crates",
  "room.kegs",
  "room.phone",
] as const;

export type MergedBakedPropName = (typeof MERGED_BAKED_PROP_NAMES)[number];

/** Normalizes attributes across the 8 static baked prop geometries and merges them into one BufferGeometry. */
export const mergeBakedPropsGeometry = (entries: ReadonlyArray<{ name: MergedBakedPropName; geometry: THREE.BufferGeometry }>): THREE.BufferGeometry => {
  const parts: THREE.BufferGeometry[] = [];
  for (const { name, geometry } of entries) {
    const propId = MERGED_BAKED_PROP_NAMES.indexOf(name);
    const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    if (!flat.getAttribute("normal")) flat.computeVertexNormals();
    const count = flat.getAttribute("position").count;
    if (!flat.getAttribute("uv")) flat.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    const propAttr = new Float32Array(count);
    propAttr.fill(propId);
    flat.setAttribute("aRoomProp", new THREE.Float32BufferAttribute(propAttr, 1));
    if (!flat.getAttribute("aPhoneCradle")) {
      flat.setAttribute("aPhoneCradle", new THREE.Float32BufferAttribute(new Float32Array(count), 1));
    }
    // Strip any extra attributes not shared across all 8 geometries so mergeGeometries never fails.
    for (const key of Object.keys(flat.attributes)) {
      if (key !== "position" && key !== "normal" && key !== "uv" && key !== "aRoomProp" && key !== "aPhoneCradle") {
        flat.deleteAttribute(key);
      }
    }
    parts.push(flat);
  }
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error("room merge: failed to merge static baked prop geometries");
  return merged;
};

/** Single baked MeshPhysicalMaterial reproducing all 8 static `worldMaterial("plain")` room props bit-for-bit. */
export const mergedBakedPropsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;

  const calTex = calendarTexture(tier);
  const dartTex = dartboardTexture(tier);

  const radioRow = places.find((p) => p.id === "radio");
  const calRow = places.find((p) => p.id === "calendar");
  const dartRow = places.find((p) => p.id === "dartboard");
  const phoneRow = places.find((p) => p.id === "phone");

  const doorLeft = door.x - door.width / 2;
  const doorRight = door.x + door.width / 2;
  const calCy = calRow ? calRow.at[1] : 1.15;
  const calCz = calRow ? calRow.at[2] : -0.33;
  const calCh = calRow ? calRow.size[1] : 0.42;
  const calCw = calRow ? calRow.size[2] : 0.26;

  // Convert hex colours to linear vec3 matching Three.js Color.set(hex)
  const lin = (hex: string): THREE.Vector3 => {
    const c = new THREE.Color(hex);
    return new THREE.Vector3(c.r, c.g, c.b);
  };

  const extra = {
    uRadioPos: { value: new THREE.Vector3(radioRow ? radioRow.at[0] : -0.902, radioRow ? radioRow.at[1] : 0.958, radioRow ? radioRow.at[2] : -0.89) },
    uRadioSize: { value: new THREE.Vector3(radioRow ? radioRow.size[0] : 0.202, radioRow ? radioRow.size[1] : 0.144, radioRow ? radioRow.size[2] : 0.068) },
    uRadioRot: { value: new THREE.Vector2(1.0, 0.0) },
    uCalMap: { value: calTex },
    uCalBounds: { value: new THREE.Vector4(calCz - calCw * 0.5, calCz + calCw * 0.5, calCy - calCh * 0.5, calCy + calCh * 0.5) },
    uDartMap: { value: dartTex },
    uDartCenter: { value: new THREE.Vector3(dartRow ? dartRow.at[0] : -0.465, dartRow ? dartRow.at[1] : 1.75, dartRow ? dartRow.size[0] / 2 : 0.225) },
    uDoorFrame: { value: new THREE.Vector4(doorLeft, doorRight, door.height, door.frame) },
    uDoorHead: { value: new THREE.Vector3(DOOR_HEAD_DRAWN_HIGH, shell.zBack, door.x) },
    uPhonePos: { value: new THREE.Vector3(phoneRow ? phoneRow.at[0] : 1.64, phoneRow ? phoneRow.at[1] : 1.53, phoneRow ? phoneRow.at[2] : -1.965) },
    uPhoneSize: { value: new THREE.Vector3(phoneRow ? phoneRow.size[0] : 0.35, phoneRow ? phoneRow.size[1] : 0.37, phoneRow ? phoneRow.size[2] : 0.07) },
    uNeonColA: { value: lin("#2c1824") },
    uNeonColB: { value: lin("#20101a") },
    uDoorColA: { value: lin("#95818f") },
    uDoorColB: { value: lin("#7b6976") },
    uCrateColA: { value: lin("#cca690") },
    uCrateColB: { value: lin("#a3826e") },
    uKegColA: { value: lin("#826764") },
    uKegColB: { value: lin("#6c5451") },
    uPhoneColA: { value: lin("#cac3bc") },
    uPhoneColB: { value: lin("#b0aaa4") },
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const crateBoxesGlsl = places
    .filter((p) => p.id.startsWith("crates."))
    .map((row) => {
      const [cx, cy, cz] = row.at;
      const [sx, sy, sz] = row.size;
      const hx = (sx * 0.5 - 0.032).toFixed(4);
      const hy = (sy * 0.5 - 0.019).toFixed(4);
      const hz = (sz * 0.5 - 0.032).toFixed(4);
      return `  if (abs(p.x - (${cx.toFixed(4)})) < ${hx} && abs(p.y - (${cy.toFixed(4)})) < ${hy} && abs(p.z - (${cz.toFixed(4)})) < ${hz}) return 1.0;`;
    })
    .join("\n");

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float aRoomProp;
attribute float aPhoneCradle;
varying float vRoomProp;
varying float vPhoneCradle;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
  vRoomProp = aRoomProp;
  vPhoneCradle = aPhoneCradle;`,
      );

    // Patch worldMaterial's base uniforms to per-prop local copies inside fragmentShader
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying float vRoomProp;
varying float vPhoneCradle;
uniform vec3 uRadioPos;
uniform vec3 uRadioSize;
uniform vec2 uRadioRot;
uniform sampler2D uCalMap;
uniform vec4 uCalBounds;
uniform sampler2D uDartMap;
uniform vec3 uDartCenter;
uniform vec4 uDoorFrame;
uniform vec3 uDoorHead;
uniform vec3 uPhonePos;
uniform vec3 uPhoneSize;
uniform vec3 uNeonColA;
uniform vec3 uNeonColB;
uniform vec3 uDoorColA;
uniform vec3 uDoorColB;
uniform vec3 uCrateColA;
uniform vec3 uCrateColB;
uniform vec3 uKegColA;
uniform vec3 uKegColB;
uniform vec3 uPhoneColA;
uniform vec3 uPhoneColB;
float isCrateInnerGap(vec3 p) {
${crateBoxesGlsl}
  return 0.0;
}`,
      )
      .replace(
        "g *= wDetail.y;",
        `int mPropId = int(vRoomProp + 0.5);
    vec4 mDetail = wDetail;
    vec3 mColourB = wColourB;
    vec4 mStain = wStain;
    if (mPropId == 3) { diffuseColor.rgb = uNeonColA; mColourB = uNeonColB; mStain.y = 0.02; }
    else if (mPropId == 4) { diffuseColor.rgb = uDoorColA; mColourB = uDoorColB; mStain.y = 0.06; }
    else if (mPropId == 5) { diffuseColor.rgb = uCrateColA; mColourB = uCrateColB; mStain.y = 0.05; mDetail.z = 0.08; }
    else if (mPropId == 6) { diffuseColor.rgb = uKegColA; mColourB = uKegColB; mStain.y = 0.04; mDetail.y = 0.0001; mDetail.z = 0.04; }
    else if (mPropId == 7) { diffuseColor.rgb = uPhoneColA; mColourB = uPhoneColB; mStain.y = 0.05; }
    g *= mDetail.y;`,
      )
      .replace("diffuseColor.rgb = mix(diffuseColor.rgb, wColourB, clamp(wTone, 0.0, 1.0));", "diffuseColor.rgb = mix(diffuseColor.rgb, mColourB, clamp(wTone, 0.0, 1.0));")
      .replace("diffuseColor.rgb *= (1.0 + wStain.y * slow) * (1.0 - wDetail.z * (1.0 - wHeight));", "diffuseColor.rgb *= (1.0 + mStain.y * slow) * (1.0 - mDetail.z * (1.0 - wHeight));")
      .replace(
        "roughnessFactor = mix(wRough.x, wRough.y, clamp(wTone, 0.0, 1.0));",
        `vec2 mRough = wRough;
  if (mPropId == 3) mRough = vec2(0.94, 0.99);
  else if (mPropId == 4) mRough = vec2(0.68, 0.86);
  else if (mPropId == 5) mRough = vec2(0.64, 0.86);
  else if (mPropId == 6) mRough = vec2(0.24, 0.36);
  else if (mPropId == 7) mRough = vec2(0.42, 0.58);
  roughnessFactor = mix(mRough.x, mRough.y, clamp(wTone, 0.0, 1.0));`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  int mPropId = int(vRoomProp + 0.5);
  float radioMetalMask = 0.0;
  float radioRough = 0.56;
  float doorBrassMask = 0.0;
  float crateSeamMask = 0.0;
  vec3 crateBaseAlbedo = diffuseColor.rgb;
  float kegBandMask = 0.0;
  float kegRibCrevice = 0.0;
  float kegChime = 0.0;
  float kegSlotCutout = 0.0;
  float kegSlotRim = 0.0;
  float kegBrush = 1.0;
  float phoneSpecMask = 0.0;
  float phoneMetalMask = 0.0;
  float phoneCordMask = 0.0;
  float phoneCradleMask = ${tier === "rough" ? "step(0.5, vPhoneCradle)" : "0.0"};

  if (mPropId == 0) {
    // room.radio
    vec3 dp = wRoom - uRadioPos;
    float lx = dp.x * uRadioRot.x - dp.z * uRadioRot.y;
    float lz = dp.x * uRadioRot.y + dp.z * uRadioRot.x;
    float ly = dp.y;
    float hw = uRadioSize.x * 0.5;
    float hh = uRadioSize.y * 0.5;
    float hd = uRadioSize.z * 0.5;
    bool isAerial = ly > hh + 0.002;
    bool isFront = !isAerial && lz > hd - 0.005;
    if (isAerial) {
      diffuseColor.rgb = vec3(0.66, 0.64, 0.60);
      radioMetalMask = 0.72;
      radioRough = 0.26;
    } else if (isFront) {
      float nx = lx / hw;
      float ny = ly / hh;
      float brush = 0.96 + 0.04 * sin(ly * 280.0 + lx * 18.0);
      bool inDialBox = nx >= -0.84 && nx <= 0.84 && ny >= 0.34 && ny <= 0.78;
      bool inGrilleBox = nx >= -0.84 && nx <= 0.14 && ny >= -0.76 && ny <= 0.16;
      vec2 ringOffset = vec2(lx - hw * 0.67, ly + hh * 0.30);
      float ringR = length(ringOffset);
      float ringOuter = min(hw, hh) * 0.42;
      if (inDialBox) {
        float du = (nx + 0.84) / 1.68;
        float dv = (ny - 0.34) / 0.44;
        bool bezel = du < 0.025 || du > 0.975 || dv < 0.10 || dv > 0.90;
        if (bezel) {
          diffuseColor.rgb = vec3(0.54, 0.42, 0.40) * brush;
          radioMetalMask = 0.18;
          radioRough = 0.44;
        } else {
          vec3 dialCol = vec3(0.15, 0.13, 0.115);
          float majorTicks = smoothstep(0.76, 0.95, sin(du * 76.0)) * smoothstep(0.26, 0.36, dv) * (1.0 - smoothstep(0.66, 0.76, dv));
          float bandLine = exp(-pow((dv - 0.50) / 0.055, 2.0));
          dialCol = mix(dialCol, vec3(0.50, 0.46, 0.40), clamp(majorTicks * 0.46 + bandLine * 0.28, 0.0, 1.0));
          diffuseColor.rgb = dialCol;
          radioMetalMask = 0.06;
          radioRough = 0.36;
        }
      } else if (inGrilleBox) {
        float gv = (ny + 0.76) / 0.92;
        float slatPhase = fract(gv * 12.0);
        float slatBar = smoothstep(0.12, 0.30, slatPhase) * (1.0 - smoothstep(0.70, 0.88, slatPhase));
        vec3 slotCol = vec3(0.54, 0.42, 0.40);
        vec3 barCol = vec3(0.66, 0.52, 0.50) * brush;
        diffuseColor.rgb = mix(slotCol, barCol, slatBar);
        radioMetalMask = 0.08;
        radioRough = mix(0.56, 0.48, slatBar);
      } else if (ringR < ringOuter) {
        if (ringR > ringOuter * 0.78) {
          vec2 rd = ringOffset / (ringR + 1e-4);
          float glintUL = smoothstep(0.35, 0.96, dot(rd, normalize(vec2(-0.55, 0.84))));
          float glintLR = smoothstep(0.45, 0.96, dot(rd, normalize(vec2(0.65, -0.76))));
          float glint = clamp(glintUL + glintLR * 0.85, 0.0, 1.0);
          vec3 rimBase = vec3(0.15, 0.115, 0.135);
          vec3 rimHi = vec3(0.86, 0.72, 0.64);
          diffuseColor.rgb = mix(rimBase, rimHi, glint * 0.88);
          radioMetalMask = mix(0.14, 0.38, glint);
          radioRough = mix(0.50, 0.26, glint);
        } else {
          float radial = ringR / (ringOuter * 0.78);
          float dome = 0.88 + 0.18 * (1.0 - radial * radial);
          diffuseColor.rgb = vec3(0.215, 0.165, 0.195) * dome;
          radioMetalMask = 0.16;
          radioRough = 0.40;
        }
      } else {
        float edgeTrim = smoothstep(0.006, 0.0, min(hw - abs(lx), hh - abs(ly)));
        vec3 faceCol = vec3(0.65, 0.51, 0.49) * brush;
        diffuseColor.rgb = mix(faceCol, vec3(0.38, 0.31, 0.28), edgeTrim * 0.55);
        radioMetalMask = 0.12;
        radioRough = 0.50;
      }
    } else {
      float woodGrain = 0.92 + 0.08 * sin(lz * 180.0 + ly * 45.0);
      diffuseColor.rgb = vec3(0.32, 0.27, 0.22) * woodGrain;
      radioMetalMask = 0.06;
      radioRough = 0.60;
    }
  } else if (mPropId == 1) {
    // room.calendar
    if (wNormal.x > 0.2) {
      float cu = clamp((uCalBounds.y - wRoom.z) / (uCalBounds.y - uCalBounds.x), 0.002, 0.998);
      float cv = clamp((uCalBounds.w - wRoom.y) / (uCalBounds.w - uCalBounds.z), 0.002, 0.998);
      float nailD = length(vec2(cu - 0.5, (cv - 0.03) * 1.6));
      if (nailD < 0.032) {
        diffuseColor.rgb = vec3(0.28, 0.26, 0.24);
      } else {
        diffuseColor.rgb = texture2D(uCalMap, vec2(cu, cv)).rgb;
      }
    } else {
      diffuseColor.rgb = vec3(0.66, 0.62, 0.56);
    }
  } else if (mPropId == 2) {
    // room.dartboard
    vec2 dPos = (wRoom.xy - uDartCenter.xy) / uDartCenter.z;
    float dR = length(dPos);
    if (wNormal.z > 0.2 && dR <= 1.04) {
      vec2 dUv = clamp(dPos * 0.5 + 0.5, 0.002, 0.998);
      diffuseColor.rgb = texture2D(uDartMap, dUv).rgb;
    } else {
      diffuseColor.rgb = vec3(0.015, 0.013, 0.012);
    }
  } else if (mPropId == 4) {
    // room.door
    float dLeft = uDoorFrame.x;
    float dRight = uDoorFrame.y;
    float dH = uDoorFrame.z;
    float fW = uDoorFrame.w;
    float hH = uDoorHead.x;
    float zBack = uDoorHead.y;
    float dX = uDoorHead.z;
    if (wRoom.y < 0.04) {
      float centerWear = exp(-pow((wRoom.x - dX) / 0.28, 2.0));
      float tGrain = 0.88 + 0.12 * sin(wRoom.z * 95.0 + sin(wRoom.x * 5.0) * 1.4);
      vec3 oakBase = diffuseColor.rgb * 0.55 * mix(0.76, 1.08, centerWear) * tGrain;
      doorBrassMask = smoothstep(zBack - 0.025, zBack - 0.008, wRoom.z) * (1.0 - smoothstep(zBack + 0.018, zBack + 0.032, wRoom.z)) * smoothstep(0.45, 0.85, wNormal.y);
      float brassScuff = 0.86 + 0.14 * sin(wRoom.x * 38.0 + wRoom.z * 55.0);
      vec3 brassCol = vec3(0.42, 0.30, 0.14) * brassScuff;
      diffuseColor.rgb = mix(oakBase, brassCol, doorBrassMask * 0.90);
    } else {
      float u;
      float along;
      if (wRoom.y >= dH - 0.005) {
        u = clamp((wRoom.y - dH) / hH, 0.0, 1.0);
        along = wRoom.x;
      } else if (wRoom.x < 0.5 * (dLeft + dRight)) {
        u = clamp((dLeft - wRoom.x) / fW, 0.0, 1.0);
        along = wRoom.y;
      } else {
        u = clamp((wRoom.x - dRight) / fW, 0.0, 1.0);
        along = wRoom.y;
      }
      float innerShade = 1.0 - 0.08 * smoothstep(0.08, 0.0, u);
      float outerShade = 1.0 - 0.06 * smoothstep(0.92, 1.0, u);
      float miterLine = 0.0;
      if (wRoom.y >= dH - 0.012 && wRoom.y <= dH + hH + 0.012) {
        float dy = wRoom.y - dH;
        float dxL = dLeft - wRoom.x;
        float dxR = wRoom.x - dRight;
        if (dxL > -0.005 && dxL < fW + 0.005) miterLine = max(miterLine, exp(-pow((dy - dxL * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        if (dxR > -0.005 && dxR < fW + 0.005) miterLine = max(miterLine, exp(-pow((dy - dxR * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
      }
      float grain = 0.96 + 0.028 * sin(u * 42.0 + sin(along * 5.0) * 1.2) + 0.012 * sin(u * 105.0 + along * 8.0);
      float recess = wRoom.z < zBack + 0.005 ? 0.78 : 1.0;
      diffuseColor.rgb = diffuseColor.rgb * innerShade * outerShade * grain * recess * (1.0 - 0.16 * miterLine);
    }
  } else if (mPropId == 5) {
    // room.crates
    if (isCrateInnerGap(wRoom) > 0.5) {
      diffuseColor.rgb *= 0.44;
      crateSeamMask = 0.85;
    } else if (abs(wNormal.y) > 0.55) {
      float lidPitch = 0.112;
      float lidIdx = floor(wRoom.z / lidPitch);
      float lidU = fract(wRoom.z / lidPitch);
      crateSeamMask = 1.0 - smoothstep(0.006, 0.036, min(lidU, 1.0 - lidU));
      float h = fract(sin(lidIdx * 91.7 + 17.3) * 43758.5453);
      float grain = 0.94 + 0.06 * sin(lidU * 26.0 + sin(wRoom.x * 4.5 + h * 6.28) * 1.5);
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(0.90, 1.07, h) * grain, diffuseColor.rgb * 0.72, crateSeamMask * 0.55);
    } else {
      float along = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
      float crateW = 0.445;
      float crateH = (wRoom.x < -0.75 && wRoom.z > -1.35) ? 0.37 : 0.56;
      float uCrate = fract((along + 2.0) / crateW);
      float vCrate = fract(max(wRoom.y, 0.0) / crateH);
      float cRow = floor(max(wRoom.y, 0.0) / crateH);
      float cCol = floor((along + 2.0) / crateW);
      float edgeU = min(uCrate, 1.0 - uCrate);
      float edgeV = min(vCrate, 1.0 - vCrate);
      bool isVertSlat = edgeU < 0.12;
      bool isHorizRail = !isVertSlat && edgeV < 0.10;
      float innerFrameGroove =
        (exp(-pow((edgeU - 0.12) / 0.016, 2.0)) * step(0.09, edgeV) * 0.50) +
        (exp(-pow((edgeV - 0.10) / 0.016, 2.0)) * step(0.11, edgeU) * 0.50);
      float stackSeam = 1.0 - smoothstep(0.004, 0.022, edgeV);
      if (isVertSlat) {
        float h = fract(sin((cCol * 37.1 + cRow * 11.7) * 12.9898) * 43758.5453);
        float vGrain = 0.95 + 0.05 * sin(uCrate * 90.0 + sin(wRoom.y * 5.0 + h * 6.28) * 1.4);
        float outerWear = smoothstep(0.045, 0.006, edgeU);
        vec3 slatCol = diffuseColor.rgb * mix(0.94, 1.06, h) * vGrain;
        slatCol = mix(slatCol, slatCol * 1.10 + vec3(0.008, 0.006, 0.005), outerWear * 0.25);
        diffuseColor.rgb = mix(slatCol, slatCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else if (isHorizRail) {
        float h = fract(sin((cCol * 53.3 + cRow * 29.1) * 12.9898) * 43758.5453);
        float hGrain = 0.95 + 0.05 * sin(vCrate * 90.0 + sin(along * 5.5 + h * 6.28) * 1.5);
        vec3 railCol = diffuseColor.rgb * mix(0.93, 1.06, h) * hGrain;
        diffuseColor.rgb = mix(railCol, railCol * 0.70, stackSeam * 0.55);
        crateSeamMask = stackSeam * 0.6;
      } else {
        float innerV = (vCrate - 0.10) / 0.80;
        float plankF = innerV * 3.0;
        float pIdx = floor(plankF);
        float pU = fract(plankF);
        float plankSeam = 1.0 - smoothstep(0.008, 0.048, min(pU, 1.0 - pU));
        float h = fract(sin((pIdx * 41.7 + cRow * 17.3 + cCol * 67.9) * 12.9898) * 43758.5453);
        float pGrain = 0.94 + 0.06 * sin(pU * 26.0 + sin(along * 5.8 + h * 6.28) * 1.6);
        vec3 plankCol = diffuseColor.rgb * mix(0.92, 1.06, h) * pGrain * mix(0.96, 1.04, smoothstep(0.15, 0.85, pU));
        crateSeamMask = clamp(max(plankSeam * 0.60, innerFrameGroove * 0.55), 0.0, 1.0);
        diffuseColor.rgb = mix(plankCol, plankCol * 0.70, crateSeamMask * 0.52);
      }
    }
  } else if (mPropId == 6) {
    // room.kegs
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    float ribShadow = exp(-pow((h - 0.312) / 0.017, 2.0)) + exp(-pow((h - 0.646) / 0.017, 2.0));
    float ribCrest = exp(-pow((h - 0.338) / 0.017, 2.0)) + exp(-pow((h - 0.672) / 0.017, 2.0));
    kegRibCrevice = clamp(ribShadow, 0.0, 1.0);
    float chimeStep = exp(-pow((h - 0.105) / 0.016, 2.0)) + exp(-pow((h - 0.895) / 0.016, 2.0));
    float chimeLip = smoothstep(0.065, 0.0, h) + smoothstep(0.935, 1.0, h);
    kegChime = clamp(chimeStep * 0.85 + chimeLip * 0.70, 0.0, 1.0);
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    vec2 nHoriz = normalize(vec2(wNormal.x, wNormal.z) + vec2(1e-5));
    vec2 slotFace = normalize(vec2(0.24, 0.97));
    float azSin = nHoriz.x * slotFace.y - nHoriz.y * slotFace.x;
    float azCos = dot(nHoriz, slotFace);
    if (sideFace > 0.35 && azCos > 0.65 && h > 0.82 && h < 0.985) {
      vec2 sp = vec2(azSin, (h - 0.918) * 3.8);
      vec2 q = abs(sp) - vec2(0.18, 0.045);
      float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
      kegSlotCutout = 1.0 - smoothstep(-0.012, 0.012, sd);
      kegSlotRim = smoothstep(-0.010, 0.014, sd) * (1.0 - smoothstep(0.014, 0.058, sd));
    }
    float steelMod = kegBrush * (1.0 - 0.32 * kegRibCrevice - 0.16 * kegChime + 0.22 * ribCrest + 0.30 * kegSlotRim);
    float stackShade = mix(0.28, 1.24, smoothstep(0.68, 1.22, wRoom.y));
    kegBandMask = sideFace * smoothstep(0.39, 0.415, h) * (1.0 - smoothstep(0.565, 0.59, h));
    float wear = clamp(0.88 + 0.12 * sin(wRoom.x * 19.0 + wRoom.z * 17.0 + h * 11.0), 0.76, 1.0);
    vec3 ochrePaint = vec3(0.215, 0.145, 0.036) * wear * stackShade * (1.0 - 0.20 * kegRibCrevice);
    vec3 steelBase = diffuseColor.rgb * steelMod * stackShade;
    steelBase = mix(steelBase, steelBase * 0.42, kegSlotCutout * 0.88);
    diffuseColor.rgb = mix(steelBase, ochrePaint, kegBandMask * 0.78);
  } else if (mPropId == 7) {
    // room.phone
    if (phoneCradleMask > 0.5) {
      diffuseColor.rgb = vec3(0.112, 0.116, 0.126);
    } else {
      vec3 lp = wRoom - uPhonePos;
      float hw = uPhoneSize.x * 0.5;
      float hh = uPhoneSize.y * 0.5;
      float hd = uPhoneSize.z * 0.5;
      bool isCord = lp.y < -hh + 0.006;
      bool isHandset = !isCord && lp.x < -0.020 && lp.z > hd + 0.002;
      bool isKeys = !isCord && !isHandset && lp.x > -0.015 && lp.z > hd + 0.0022;
      if (isCord) {
        float coilFacing = clamp(0.58 + 0.42 * wNormal.z, 0.46, 1.0);
        float coilTop = clamp(0.74 + 0.26 * wNormal.y, 0.58, 1.0);
        diffuseColor.rgb = vec3(0.185, 0.145, 0.165) * coilFacing * coilTop;
        phoneCordMask = 1.0;
        phoneSpecMask = 0.56;
      } else if (isHandset) {
        vec3 bakelite = vec3(0.068, 0.064, 0.070);
        float cupDist = min(
          length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y - uPhoneSize.y * 0.325)),
          length(vec2(lp.x + uPhoneSize.x * 0.275, lp.y + uPhoneSize.y * 0.325))
        );
        float cupRim = exp(-pow((cupDist - 0.036) / 0.0045, 2.0));
        float handleSheen = 0.76 + 0.28 * pow(clamp(wNormal.z, 0.0, 1.0), 1.4);
        diffuseColor.rgb = bakelite * handleSheen * (1.0 + 0.22 * cupRim);
        phoneSpecMask = 0.88;
      } else if (isKeys) {
        if (wNormal.z > 0.65) {
          diffuseColor.rgb = vec3(0.62, 0.59, 0.53);
          phoneSpecMask = 0.70;
        } else {
          diffuseColor.rgb = vec3(0.14, 0.13, 0.12);
          phoneSpecMask = 0.20;
        }
      } else {
        float edgeX = abs(lp.x) / max(hw, 0.01);
        float edgeY = abs(lp.y) / max(hh, 0.01);
        float chamfer = smoothstep(0.86, 0.99, max(edgeX, edgeY));
        float rightRim = smoothstep(0.76, 0.96, lp.x / max(hw, 0.01));
        float rightSideFace = smoothstep(0.12, 0.60, wNormal.x);
        float topGrad = 0.90 + 0.22 * clamp(lp.y / max(hh, 0.01), -1.0, 1.0);
        vec3 bodyCol = diffuseColor.rgb * topGrad * (1.0 - 0.20 * chamfer) * (1.0 - 0.64 * max(rightRim, rightSideFace));
        if (lp.z > hd - 0.008 && lp.x < -0.010) {
          float bayMask = smoothstep(-0.010, -0.042, lp.x) * (1.0 - smoothstep(0.88, 0.96, edgeY));
          bodyCol *= mix(1.0, 0.52, bayMask);
        }
        if (lp.z > hd - 0.008 && lp.x > -0.004 && lp.x < hw - 0.024 && lp.y > 0.068 && lp.y < 0.108) {
          float lx = (lp.x - (-0.004)) / max((hw - 0.024) - (-0.004), 0.01);
          float ly = (lp.y - 0.068) / (0.108 - 0.068);
          float lEdge = max(abs(lx - 0.5) * 2.0, abs(ly - 0.5) * 2.0);
          if (lEdge > 0.86) {
            bodyCol = vec3(0.24, 0.23, 0.21);
            phoneMetalMask = 0.55;
          } else {
            float textLine = smoothstep(0.30, 0.75, sin(ly * 24.0)) * smoothstep(0.12, 0.24, lx) * (1.0 - smoothstep(0.76, 0.88, lx));
            bodyCol = mix(vec3(0.60, 0.56, 0.48), vec3(0.28, 0.26, 0.24), textLine * 0.36);
          }
        }
        if (lp.z > hd - 0.008 && lp.x > 0.004 && lp.x < hw - 0.032 && lp.y > 0.132 && lp.y < 0.148) {
          bodyCol *= 0.62;
        }
        float wallShadow = smoothstep(0.0, -hd, lp.z);
        diffuseColor.rgb = bodyCol * (1.0 - 0.25 * wallShadow);
        phoneSpecMask = 0.38;
      }
    }
  }
#include <roughnessmap_fragment>
  if (mPropId == 0) {
    roughnessFactor = radioRough;
  } else if (mPropId == 1) {
    roughnessFactor = 0.82;
  } else if (mPropId == 4) {
    roughnessFactor = mix(0.80, 0.30, doorBrassMask);
  } else if (mPropId == 5) {
    roughnessFactor = mix(roughnessFactor, 0.88, crateSeamMask);
  } else if (mPropId == 6) {
    roughnessFactor = mix(clamp(roughnessFactor + 0.18 * kegRibCrevice + 0.10 * kegChime - 0.08 * kegSlotRim, 0.20, 0.68), 0.62, kegBandMask);
    roughnessFactor = mix(roughnessFactor, 0.82, kegSlotCutout);
  } else if (mPropId == 7) {
    roughnessFactor = mix(mix(0.52, 0.34, phoneSpecMask), 0.28, phoneMetalMask);
    roughnessFactor = mix(roughnessFactor, 0.44, phoneCordMask);
    roughnessFactor = mix(roughnessFactor, 0.42, phoneCradleMask);
  }`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  if (mPropId == 0) {
    metalnessFactor = radioMetalMask;
  } else if (mPropId == 4) {
    metalnessFactor = mix(metalnessFactor, 0.78, doorBrassMask);
  } else if (mPropId == 6) {
    metalnessFactor = mix(0.50 * (1.0 - 0.35 * kegRibCrevice), 0.08, max(kegBandMask, kegSlotCutout));
  } else if (mPropId == 7) {
    metalnessFactor = mix(metalnessFactor, 0.80, phoneMetalMask);
    metalnessFactor = mix(metalnessFactor, 0.52, phoneCradleMask);
  }`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    if (mPropId == 0 && radioMetalMask > 0.10 && lampLevel > 0.001) {
      vec3 nW = normalize(wNormal);
      vec3 toCamW = normalize(cameraPosition - wRoom);
      vec3 toLampW = normalize(uBulb - wRoom);
      vec3 halfW = normalize(toLampW + toCamW);
      float ndh = max(dot(nW, halfW), 0.0);
      float spec = pow(ndh, 20.0) * 0.16 + pow(ndh, 6.0) * 0.05;
      reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.76, 0.74, 0.72) * radioMetalMask * spec;
    } else if (mPropId == 3) {
      reflectedLight.directSpecular *= 0.0;
      reflectedLight.indirectSpecular *= 0.0;
    } else if (mPropId == 4) {
      if (lampLevel > 0.001 && doorBrassMask > 0.05) {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        vec3 toLampW = normalize(uBulb - wRoom);
        vec3 halfW = normalize(toLampW + toCamW);
        float ndh = max(dot(nW, halfW), 0.0);
        float ndv = max(dot(nW, toCamW), 0.0);
        float brassSpec = (pow(ndh, 28.0) * 0.24 + pow(1.0 - ndv, 3.0) * 0.06) * doorBrassMask;
        reflectedLight.directSpecular += lampLevel * uLampColour * (vec3(0.85, 0.66, 0.34) * brassSpec);
      }
      if (lampLevel > 0.001 && wNormal.y < -0.4 && wRoom.y >= uDoorFrame.z - 0.012 && wRoom.y <= uDoorFrame.z + 0.015 && wRoom.x >= uDoorFrame.x - 0.02 && wRoom.x <= uDoorFrame.y + 0.02) {
        reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, vec3(0.085, 0.032, 0.052) * lampLevel);
      }
    } else if (mPropId == 5 && lampLevel > 0.001) {
      vec3 softGapFloor = crateBaseAlbedo * vec3(0.105, 0.070, 0.048) * lampLevel;
      reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, softGapFloor);
    } else if (mPropId == 6) {
      vec2 nH = vec2(wNormal.x, wNormal.z);
      float nHLen = length(nH);
      if (nHLen > 0.05) {
        nH /= nHLen;
        vec3 toCamW = normalize(cameraPosition - wRoom);
        vec2 vH = normalize(vec2(toCamW.x, toCamW.z) + vec2(1e-5));
        vec2 lH = normalize(vec2(uBulb.x - wRoom.x, uBulb.z - wRoom.z) + vec2(1e-5));
        vec2 hH = normalize(lH + vH);
        float ndh = max(dot(nH, hH), 0.0);
        float ndv = max(dot(normalize(wNormal), toCamW), 0.0);
        float flank = mix(0.60, 1.04, smoothstep(0.12, 0.86, ndh));
        reflectedLight.indirectDiffuse *= mix(flank, mix(0.76, 1.02, smoothstep(0.15, 0.85, ndh)), kegBandMask);
        if (lampLevel > 0.001) {
          float stackSpec = mix(0.45, 1.0, smoothstep(0.32, 1.28, wRoom.y));
          float anisoTight = pow(ndh, 20.0);
          float anisoBroad = pow(ndh, 4.2);
          float fresnel = pow(1.0 - ndv, 3.0);
          float steelFactor = (1.0 - kegBandMask) * (1.0 - 0.55 * kegSlotCutout) * (1.0 - 0.50 * kegRibCrevice) * (1.0 - 0.22 * kegChime) * stackSpec;
          vec3 warmSteelTint = vec3(0.88, 0.66, 0.63) * kegBrush;
          vec3 lampTint = mix(warmSteelTint, uLampColour * warmSteelTint, 0.36);
          vec3 anisoSpec = lampTint * lampLevel * steelFactor * (0.18 * anisoTight + 0.058 * anisoBroad + 0.042 * fresnel + 0.14 * kegSlotRim * anisoBroad);
          vec3 bandSpec = vec3(0.24, 0.17, 0.07) * lampLevel * kegBandMask * stackSpec * (0.045 * pow(ndh, 8.0));
          reflectedLight.directSpecular += anisoSpec + bandSpec;
        }
      }
    } else if (mPropId == 7 && lampLevel > 0.001) {
      if (phoneCradleMask > 0.5) {
        vec3 nV = normalize(normal);
        if (!gl_FrontFacing) nV = -nV;
        vec3 toEyeV = normalize(vViewPosition);
        vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
        vec3 halfV = normalize(toLampV + toEyeV);
        float ndh = max(dot(nV, halfV), 0.0);
        float ndv = max(dot(nV, toEyeV), 0.0);
        float chromeSpec = pow(ndh, 32.0) * 0.28 + pow(ndh, 8.0) * 0.07 + pow(1.0 - ndv, 3.0) * 0.06;
        reflectedLight.directSpecular += lampLevel * vec3(0.88, 0.84, 0.78) * chromeSpec;
      }
      if (phoneSpecMask > 0.05) {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        vec3 toLampW = normalize(uBulb - wRoom);
        vec3 halfW = normalize(toLampW + toCamW);
        float ndh = max(dot(nW, halfW), 0.0);
        float ndv = max(dot(nW, toCamW), 0.0);
        float tight = pow(ndh, 28.0) * 0.16;
        float broad = pow(ndh, 7.0) * 0.045;
        float fresnel = pow(1.0 - ndv, 3.0) * 0.045;
        vec3 specTint = mix(vec3(0.62, 0.58, 0.54), vec3(0.82, 0.80, 0.78), phoneMetalMask);
        reflectedLight.directSpecular += lampLevel * uLampColour * specTint * phoneSpecMask * (tight + broad + fresnel);
      }
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => (tier === "rough" ? "world.room.mergedProps.rough.v1" : "world.room.mergedProps.film.v1");
  return material;
};

/** Merges room.lamp.inside (aLampPart=0) + room.lamp.bulb (aLampPart=1) into one BufferGeometry. */
export const mergeLampGlowGeometry = (insideGeo: THREE.BufferGeometry, bulbGeo: THREE.BufferGeometry): THREE.BufferGeometry => {
  const tag = (src: THREE.BufferGeometry, part: number): THREE.BufferGeometry => {
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const count = g.getAttribute("position").count;
    if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    const arr = new Float32Array(count);
    arr.fill(part);
    g.setAttribute("aLampPart", new THREE.Float32BufferAttribute(arr, 1));
    for (const key of Object.keys(g.attributes)) {
      if (key !== "position" && key !== "normal" && key !== "uv" && key !== "aLampPart") g.deleteAttribute(key);
    }
    return g;
  };
  const a = tag(insideGeo, 0);
  const b = tag(bulbGeo, 1);
  const merged = mergeGeometries([a, b], false);
  a.dispose();
  b.dispose();
  if (!merged) throw new Error("room merge: failed to merge lamp inside + bulb");
  return merged;
};

/** Single MeshBasicMaterial rendering both lamp interior radial glow and HDR bulb with zero visual change. */
export const mergedLampGlowMaterial = (rimYOverride?: number): {
  material: THREE.MeshBasicMaterial;
  uniforms: {
    uLampLevel: { value: number };
    flagged: { value: number };
    uFlagColour: { value: THREE.Color };
  };
} => {
  const rimY = rimYOverride ?? lamp.drawn.rimY;
  const rimLocalY = rimY - lamp.pivot[1];
  const insideBase = new THREE.Color(look.lightGroups.lamp.shadeInside);
  const bulbBase = new THREE.Color(look.lightGroups.lamp.bulb);
  const material = new THREE.MeshBasicMaterial({ color: insideBase, side: THREE.FrontSide });
  material.name = "room.lamp.inside+bulb";

  const uniforms = {
    uLampLevel: { value: 1.0 },
    uWhenOff: { value: look.lightGroups.lamp.shadeInsideWhenOff },
    uBaseColour: { value: insideBase.clone() },
    uBulbBase: { value: bulbBase.clone() },
    uBulbWhenOff: { value: look.lightGroups.lamp.bulbWhenOff },
    uBulbHdrGain: { value: BULB_HDR_GAIN },
    uInsideGeom: { value: new THREE.Vector3(rimLocalY, lamp.drawn.shadeRadius - 0.0035, lamp.drawn.shadeHigh) },
    flagged: { value: 0.0 },
    uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) },
  };
  (material as unknown as { uniforms: typeof uniforms }).uniforms = uniforms;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aLampPart;\nvarying vec3 vInsidePos;\nvarying float vLampPart;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vInsidePos = transformed;\n  vLampPart = aLampPart;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vInsidePos;
varying float vLampPart;
uniform float uLampLevel;
uniform float uWhenOff;
uniform vec3 uBaseColour;
uniform vec3 uBulbBase;
uniform float uBulbWhenOff;
uniform float uBulbHdrGain;
uniform vec3 uInsideGeom;
uniform float flagged;
uniform vec3 uFlagColour;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `  if (flagged > 0.5) {
    outgoingLight = uFlagColour;
  } else if (vLampPart > 0.5) {
    outgoingLight = uBulbBase * mix(uBulbWhenOff, uBulbHdrGain, uLampLevel);
  } else {
    float rFrac = clamp(length(vInsidePos.xz) / uInsideGeom.y, 0.0, 1.0);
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
  material.customProgramCacheKey = () => "world.room.lamp.mergedGlow.v1";
  return { material, uniforms };
};

const FAN_RAIL_LIGHTS_BEGIN = THREE.ShaderChunk.lights_fragment_begin
  .replace("pointLight = pointLights[ i ];", "if ( vStaticPart > 1.5 ) {\n\t\tpointLight = pointLights[ i ];")
  .replace(
    "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS",
    "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t\t}\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_SPOT_LIGHTS",
  );

/**
 * Merges static `room.fan` (rod + cup + collar, plus rough tassel) at `fanOffset` with static
 * `room.beads.rail` at `railOffset` into one room-origin BufferGeometry.
 * Preserves each part's original object-space position in `aObjPos` so `worldMaterial` procedural
 * grain/stain (`wAt`) matches the unmerged draws bit-for-bit.
 * `aStaticPart`: -1 = fan rod, 0 = rough chain/stud, 1 = rough tassel, 2 = beads rail.
 */
export const mergeFanRailGeometry = (
  fanRodGeo: THREE.BufferGeometry,
  fanOffset: readonly [number, number, number],
  beadsRailGeo: THREE.BufferGeometry,
  railOffset: readonly [number, number, number],
): THREE.BufferGeometry => {
  const prep = (
    src: THREE.BufferGeometry,
    offset: readonly [number, number, number],
    partSource: "tasselAttr" | number,
  ): THREE.BufferGeometry => {
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const posAttr = g.getAttribute("position") as THREE.BufferAttribute;
    const count = posAttr.count;
    if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    // Capture original object-space position before translating to room origin.
    const objPos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      objPos[i * 3] = posAttr.getX(i);
      objPos[i * 3 + 1] = posAttr.getY(i);
      objPos[i * 3 + 2] = posAttr.getZ(i);
    }
    g.setAttribute("aObjPos", new THREE.Float32BufferAttribute(objPos, 3));
    const partArr = new Float32Array(count);
    if (partSource === "tasselAttr") {
      const tasselAttr = g.getAttribute("aTasselPart") as THREE.BufferAttribute | undefined;
      if (tasselAttr) {
        for (let i = 0; i < count; i++) partArr[i] = tasselAttr.getX(i);
      } else {
        partArr.fill(-1);
      }
    } else {
      partArr.fill(partSource);
    }
    g.setAttribute("aStaticPart", new THREE.Float32BufferAttribute(partArr, 1));
    for (const key of Object.keys(g.attributes)) {
      if (key !== "position" && key !== "normal" && key !== "uv" && key !== "aObjPos" && key !== "aStaticPart") {
        g.deleteAttribute(key);
      }
    }
    g.translate(offset[0], offset[1], offset[2]);
    return g;
  };
  const a = prep(fanRodGeo, fanOffset, "tasselAttr");
  const b = prep(beadsRailGeo, railOffset, 2);
  const merged = mergeGeometries([a, b], false);
  a.dispose();
  b.dispose();
  if (!merged) throw new Error("room merge: failed to merge fan rod + beads rail");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

/**
 * Single live-lit MeshPhysicalMaterial reproducing `fanRodMaterial` (aStaticPart <= 1) and
 * `beadsRailMaterial` (aStaticPart == 2) bit-for-bit, keeping `world.light.neon` dropped on the
 * fan rod and active on the beads rail.
 */
export const mergedFanRailMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#b08977");
  material.metalness = 0.62;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#7a5c4e");
  (u.wRough.value as THREE.Vector2).set(0.22, 0.34);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const railA = new THREE.Color("#8b5a6d");
  const railB = new THREE.Color("#72485a");
  const extra = {
    uLampLevel: { value: 1.0 },
    uRailColA: { value: new THREE.Vector3(railA.r, railA.g, railA.b) },
    uRailColB: { value: new THREE.Vector3(railB.r, railB.g, railB.b) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute vec3 aObjPos;
attribute float aStaticPart;
varying float vStaticPart;`,
      )
      .replace(
        "wAt = transformed;",
        `wAt = aObjPos;
  vStaticPart = aStaticPart;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uLampLevel;
uniform vec3 uRailColA;
uniform vec3 uRailColB;
varying float vStaticPart;`,
      )
      .replace(
        "diffuseColor.rgb = mix(diffuseColor.rgb, wColourB, clamp(wTone, 0.0, 1.0));",
        `vec3 mColourB = wColourB;
    if (vStaticPart > 1.5) {
      diffuseColor.rgb = uRailColA;
      mColourB = uRailColB;
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, mColourB, clamp(wTone, 0.0, 1.0));`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  if (vStaticPart > -0.5 && vStaticPart < 1.5) {
    float tId = floor(vStaticPart + 0.5);
    if (tId < 0.5) {
      diffuseColor.rgb = vec3(0.24, 0.16, 0.13);
    } else {
      diffuseColor.rgb = vec3(0.24, 0.115, 0.095);
    }
  }
#include <roughnessmap_fragment>
  if (vStaticPart > 1.5) {
    roughnessFactor = 0.94;
  } else if (vStaticPart > -0.5) {
    roughnessFactor = floor(vStaticPart + 0.5) < 0.5 ? 0.34 : 0.50;
  }`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  if (vStaticPart > 1.5) {
    metalnessFactor = 0.0;
  } else if (vStaticPart > -0.5) {
    metalnessFactor = floor(vStaticPart + 0.5) < 0.5 ? 0.60 : 0.06;
  }`,
      )
      .replace("#include <lights_fragment_begin>", FAN_RAIL_LIGHTS_BEGIN)
      .replace(
        "#include <lights_fragment_maps>",
        `#include <lights_fragment_maps>
  if (vStaticPart > 1.5) {
    #if defined( RE_IndirectDiffuse )
      iblIrradiance = vec3(0.0);
    #endif
    #if defined( RE_IndirectSpecular )
      radiance = vec3(0.0);
    #endif
  }`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    if (vStaticPart > 1.5) {
      reflectedLight.directSpecular *= 0.0;
      reflectedLight.directDiffuse *= mix(0.28, 1.0, uLampLevel);
      reflectedLight.indirectDiffuse += vec3(0.22, 0.075, 0.135) * mix(0.35, 1.0, uLampLevel);
    } else if (uLampLevel > 0.001) {
      vec3 nV = normalize(normal);
      if (!gl_FrontFacing) nV = -nV;
      vec3 toEyeV = normalize(vViewPosition);
      if (vStaticPart > -0.5) {
        float tIdL = floor(vStaticPart + 0.5);
        vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.58, 0.0, 1.0)).xyz + vViewPosition);
        vec3 halfLamp = normalize(toLampV + toEyeV);
        float wrap = 0.45 + 0.55 * max(dot(nV, toLampV), 0.0);
        if (tIdL < 0.5) {
          reflectedLight.indirectDiffuse += vec3(0.048, 0.032, 0.026) * wrap * uLampLevel;
        } else {
          float spec = pow(max(dot(nV, halfLamp), 0.0), 14.0) * 0.12;
          reflectedLight.indirectDiffuse += vec3(0.088, 0.044, 0.036) * wrap * uLampLevel;
          reflectedLight.directSpecular += vec3(0.45, 0.22, 0.18) * spec * uLampLevel;
        }
      } else {
        vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.62, 0.0, 1.0)).xyz + vViewPosition);
        vec3 toUpperV = normalize((viewMatrix * vec4(0.25, 2.30, -0.35, 1.0)).xyz + vViewPosition);
        vec3 halfLamp = normalize(toLampV + toEyeV);
        vec3 halfUpper = normalize(toUpperV + toEyeV);
        float ndl = max(dot(nV, toLampV), 0.0);
        float spec = pow(max(dot(nV, halfLamp), 0.0), 18.0) * 0.95 + pow(max(dot(nV, halfUpper), 0.0), 26.0) * 0.55;
        float wrap = 0.38 + 0.62 * max(dot(nV, toLampV), 0.0);
        reflectedLight.indirectDiffuse += vec3(0.11, 0.075, 0.062) * wrap * uLampLevel;
        reflectedLight.directSpecular += vec3(1.15, 0.90, 0.76) * (spec + 0.16 * ndl) * uLampLevel;
      }
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => (tier === "rough" ? "world.room.mergedFanRail.rough.v1" : "world.room.mergedFanRail.film.v1");
  return material;
};
