// Room surface & prop materials and geometry refinements for room-004 through room-009.
// Every material wraps worldMaterial() so it inherits the shared baked light map (or live lights),
// ACES tone mapping, and the `standins` diagnostic flag without modifying config/look.json or src/world/.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { door, fan, lamp, places, shelf, shell } from "./layout";

/**
 * room-006: Olive-ochre plaster walls (warm ochre near the lamp, grey-olive away from it),
 * cool grey-olive lower dado band, and muted grey-stone peeled plaster patches without
 * peach bias or heavy brown blotches under Join 37's G3 working grade.
 * Pass 4 adds subtle multi-scale plaster patina, vertical age streaks, lower-wall scuffing,
 * and crisp light-rimmed peeled plaster edges at neutral mean luminance (zero room brightening).
 */
export const wallsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plaster", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Compensate for Join 37 G3 grade [1.13, 0.93, 0.93] + warm lamp #ffe6c2 so upper wall
  // lands on V1's warm olive-ochre (Lab ~ 56.5, 8.5, 23.6) rather than peach (a ~ 18).
  material.color.set("#c8c0b5");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  // Subtle warm-grey exposed plaster under peel (not muddy brown or dark blotch).
  (u.wColourB.value as THREE.Color).set("#9b988f");
  // Grey-olive lower dado coat (replaces mauve-pink #938182).
  (u.wBand.value as THREE.Color).set("#7a8272");
  // Reduce blotchy low-frequency stain (0.25 -> 0.11) while keeping band height/softness.
  const stain = u.wStain.value as THREE.Vector4;
  stain.y = 0.11;
  // Slightly gentler cavity darkening so peel edges read crisp rather than muddy brown.
  const detail = u.wDetail.value as THREE.Vector4;
  detail.z = 0.20;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `  {
    // Wall-plane coordinates for organic plaster trowel patina & subtle vertical aging
    float wallU = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
    float wallV = wRoom.y;
    // Zero-mean multi-scale plaster micro-mottling (keeps average room luminance unchanged)
    float mottle1 = sin(wallU * 4.7 + sin(wallV * 3.1) * 1.4) * cos(wallV * 5.3 - wallU * 2.2);
    float mottle2 = sin(wallU * 17.3 - wallV * 13.7) * cos(wallV * 19.1 + wallU * 11.3);
    float patina = 1.0 + 0.036 * mottle1 + 0.020 * mottle2;
    // Subtle vertical water/smoke patina streaks descending gently on upper/mid walls
    float streakWave = sin(wallU * 9.5 + sin(wallU * 2.7) * 2.1);
    float streakMask = smoothstep(0.55, 0.96, streakWave) * smoothstep(0.55, 2.15, wallV);
    // Gentle lower-wall scuffing near dado/chair-rail & baseboard (y < 1.15 m)
    float scuffNoise = 0.5 + 0.5 * sin(wallU * 23.0 + wallV * 14.0) * cos(wallU * 7.5 - wallV * 19.0);
    float lowerScuff = (1.0 - smoothstep(0.15, 1.15, wallV)) * smoothstep(0.55, 0.92, scuffNoise);
    // Crisp light-chipped paint/plaster rim around existing exposed under-plaster patches
    float peelEdge = exp(-pow((wTone - 0.50) / 0.10, 2.0)) * (1.0 - smoothstep(0.6, 0.9, abs(wNormal.y)));
    float peelShadow = exp(-pow((wTone - 0.62) / 0.09, 2.0)) * (1.0 - smoothstep(0.6, 0.9, abs(wNormal.y)));
    diffuseColor.rgb *= patina * (1.0 - 0.045 * streakMask - 0.055 * lowerScuff - 0.08 * peelShadow);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.14 + vec3(0.018, 0.016, 0.012), peelEdge * 0.42);
  }
#include <roughnessmap_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "world.room.walls.baked.v2";
  return material;
};

/**
 * Wooden floorboard planks running along z beside the left wall (V3/V2):
 * warm worn dark-oak varnish, uneven plank widths with dark recessed longitudinal grooves,
 * staggered cross-board end-joints, per-plank tonal variation, lengthwise wood grain,
 * and subtle worn-varnish sheen strictly scaled by lampLevel (zero at ?lamp=0).
 */
export const floorMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("floor", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Deepen overly-pale default floor to match V3 ref's warm worn dark floorboards without brightening the room.
  material.color.set("#846246");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#583e2a");
  (u.wRough.value as THREE.Vector2).set(0.38, 0.64);
  (u.wStain.value as THREE.Vector4).y = 0.10;
  (u.wDetail.value as THREE.Vector4).z = 0.24;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `  float floorGrooveMask = 0.0;
  float floorVarnishMask = 0.0;
  {
    // Planks run along z (parallel to left wall in V3), ~0.145 m nominal width with slight organic warp
    float plankPitch = 0.145;
    float warpedX = wRoom.x + 0.008 * sin(floor(wRoom.x / plankPitch) * 12.9898);
    float plankIdx = floor(warpedX / plankPitch);
    float plankU = fract(warpedX / plankPitch);
    // Deterministic per-plank hashes
    float h1 = fract(sin(plankIdx * 127.1 + 31.7) * 43758.5453);
    float h2 = fract(sin(plankIdx * 269.5 + 183.3) * 43758.5453);
    // Dark recessed longitudinal plank grooves along x edges
    float edgeX = min(plankU, 1.0 - plankU);
    float grooveX = 1.0 - smoothstep(0.014, 0.044, edgeX);
    // Staggered cross-board end-joints along z (every ~1.35 m, offset per plank)
    float jointPitch = 1.35;
    float zShift = wRoom.z + h1 * jointPitch;
    float boardSeg = floor(zShift / jointPitch);
    float jointU = fract(zShift / jointPitch);
    float edgeZ = min(jointU, 1.0 - jointU);
    float grooveZ = 1.0 - smoothstep(0.003, 0.011, edgeZ);
    floorGrooveMask = clamp(max(grooveX, grooveZ), 0.0, 1.0);
    // Per-board warm/dark wood tone variation
    float segHash = fract(sin((plankIdx * 19.3 + boardSeg * 73.1) * 12.9898) * 43758.5453);
    float plankTone = mix(0.82, 1.12, segHash);
    vec3 warmShift = mix(vec3(0.95, 0.90, 0.84), vec3(1.06, 0.98, 0.88), h2);
    // Lengthwise oak/pine grain along z + subtle plank-edge bevel wear
    float grainWave = sin((plankU * 26.0 + h1 * 11.0) + sin(wRoom.z * 3.4 + h2 * 6.28) * 1.6);
    float fineGrain = sin(plankU * 92.0 + wRoom.z * 6.5 + h2 * 15.0);
    float grain = 0.90 + 0.075 * grainWave + 0.035 * fineGrain;
    float edgeWear = smoothstep(0.12, 0.035, edgeX) * (1.0 - grooveX);
    // Worn varnish scuff variation (smoother where boots polish the center of boards)
    float scuff = 0.5 + 0.5 * sin(wRoom.x * 5.2 + wRoom.z * 4.1) * cos(wRoom.z * 7.8 - wRoom.x * 3.3);
    floorVarnishMask = (1.0 - floorGrooveMask) * mix(0.35, 0.95, scuff);
    vec3 woodCol = diffuseColor.rgb * plankTone * warmShift * grain;
    woodCol = mix(woodCol, woodCol * 1.12 + vec3(0.014, 0.009, 0.004), edgeWear * 0.28);
    // Deepen recessed plank seams
    diffuseColor.rgb = mix(woodCol, woodCol * 0.24, floorGrooveMask * 0.88);
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(clamp(roughnessFactor - 0.10 * floorVarnishMask, 0.30, 0.72), 0.92, floorGrooveMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle warm worn-varnish floor sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && floorVarnishMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float varnishSpec = pow(ndh, 18.0) * 0.09 + pow(ndh, 5.0) * 0.035;
    float fresnel = pow(1.0 - ndv, 3.0) * 0.03;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.76, 0.54, 0.34) * floorVarnishMask * (varnishSpec + fresnel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.floor.baked.v1";
  return material;
};

/**
 * Rustic weathered wooden crates (back-left stack behind radio/kegs in V1/V3 and right-wall stacks in V2):
 * dark aged timber with horizontal infill plank seams, vertical corner framing slats/battens,
 * top/bottom frame rails, directional wood grain, weathered edge scuffs, and dark recessed gaps.
 */
export const cratesMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("wood", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Rich weathered dark walnut/oak crate timber (matches V1/V3 crates without brightening the room).
  material.color.set("#725036");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#48301e");
  (u.wRough.value as THREE.Vector2).set(0.58, 0.82);
  (u.wStain.value as THREE.Vector4).y = 0.12;
  (u.wDetail.value as THREE.Vector4).z = 0.26;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `  float crateSeamMask = 0.0;
  {
    bool isTopFace = abs(wNormal.y) > 0.55;
    if (isTopFace) {
      // Crate lid: parallel boards running along x with dark plank seams & wood grain
      float lidPitch = 0.112;
      float lidIdx = floor(wRoom.z / lidPitch);
      float lidU = fract(wRoom.z / lidPitch);
      float edge = min(lidU, 1.0 - lidU);
      crateSeamMask = 1.0 - smoothstep(0.018, 0.055, edge);
      float h = fract(sin(lidIdx * 91.7 + 17.3) * 43758.5453);
      float grain = 0.88 + 0.12 * sin(lidU * 38.0 + sin(wRoom.x * 5.5 + h * 6.28) * 1.7);
      float plankTone = mix(0.84, 1.10, h);
      diffuseColor.rgb = mix(diffuseColor.rgb * plankTone * grain, diffuseColor.rgb * 0.22, crateSeamMask * 0.88);
    } else {
      // Side face of stacked crates: outer corner framing slats + horizontal infill planks
      float along = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
      float crateW = 0.455;
      // Front-left column crates are 0.37 m tall; rear/right columns are ~0.56 m tall
      float crateH = (wRoom.x < -0.75 && wRoom.z > -1.35) ? 0.37 : 0.56;
      float uCrate = fract((along + 2.0) / crateW);
      float vCrate = fract(max(wRoom.y, 0.0) / crateH);
      float cRow = floor(max(wRoom.y, 0.0) / crateH);
      float cCol = floor((along + 2.0) / crateW);

      // Vertical corner framing battens & top/bottom horizontal rails (0.11 of crate width/height)
      float edgeU = min(uCrate, 1.0 - uCrate);
      float edgeV = min(vCrate, 1.0 - vCrate);
      bool isVertSlat = edgeU < 0.12;
      bool isHorizRail = !isVertSlat && edgeV < 0.12;
      // Dark shadow groove where the recessed infill planks meet the outer framing battens
      float innerFrameGroove =
        (exp(-pow((edgeU - 0.12) / 0.016, 2.0)) * step(0.11, edgeV)) +
        (exp(-pow((edgeV - 0.12) / 0.016, 2.0)) * step(0.11, edgeU));
      // Dark seam between stacked crates
      float stackSeam = 1.0 - smoothstep(0.008, 0.026, edgeV);

      if (isVertSlat) {
        // Vertical corner batten with lengthwise vertical wood grain & worn outer edge
        float h = fract(sin((cCol * 37.1 + cRow * 11.7) * 12.9898) * 43758.5453);
        float vGrain = 0.88 + 0.12 * sin(uCrate * 165.0 + sin(wRoom.y * 6.0 + h * 6.28) * 1.4);
        float outerWear = smoothstep(0.045, 0.006, edgeU);
        // Subtle nail heads near top & bottom of corner slat
        float nailDist = min(
          length(vec2(edgeU - 0.06, vCrate - 0.06)),
          length(vec2(edgeU - 0.06, (1.0 - vCrate) - 0.06))
        );
        float nail = 1.0 - smoothstep(0.012, 0.022, nailDist);
        vec3 slatCol = diffuseColor.rgb * mix(0.92, 1.08, h) * vGrain;
        slatCol = mix(slatCol, slatCol * 1.18 + vec3(0.016, 0.010, 0.005), outerWear * 0.35);
        slatCol = mix(slatCol, vec3(0.06, 0.05, 0.045), nail * 0.72);
        diffuseColor.rgb = mix(slatCol, slatCol * 0.24, stackSeam * 0.85);
        crateSeamMask = stackSeam;
      } else if (isHorizRail) {
        // Horizontal top/bottom crate frame rail
        float h = fract(sin((cCol * 53.3 + cRow * 29.1) * 12.9898) * 43758.5453);
        float hGrain = 0.88 + 0.12 * sin(vCrate * 165.0 + sin(along * 6.5 + h * 6.28) * 1.5);
        vec3 railCol = diffuseColor.rgb * mix(0.90, 1.08, h) * hGrain;
        diffuseColor.rgb = mix(railCol, railCol * 0.22, stackSeam * 0.88);
        crateSeamMask = stackSeam;
      } else {
        // Recessed horizontal infill planks (3 planks inside the frame)
        float innerV = (vCrate - 0.12) / 0.76;
        float plankF = innerV * 3.0;
        float pIdx = floor(plankF);
        float pU = fract(plankF);
        float pEdge = min(pU, 1.0 - pU);
        float plankSeam = 1.0 - smoothstep(0.022, 0.072, pEdge);
        float h = fract(sin((pIdx * 41.7 + cRow * 17.3 + cCol * 67.9) * 12.9898) * 43758.5453);
        float pTone = mix(0.76, 1.02, h);
        float pGrain = 0.86 + 0.14 * sin(pU * 34.0 + sin(along * 7.2 + h * 6.28) * 1.8);
        // Subtle bevel shading: top edge of each horizontal plank catches light, bottom edge shadows
        float bevel = mix(0.90, 1.08, smoothstep(0.15, 0.85, pU));
        vec3 plankCol = diffuseColor.rgb * 0.88 * pTone * pGrain * bevel;
        crateSeamMask = clamp(max(plankSeam, innerFrameGroove), 0.0, 1.0);
        diffuseColor.rgb = mix(plankCol, plankCol * 0.20, crateSeamMask * 0.90);
      }
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.95, crateSeamMask);`,
      );
  };
  material.customProgramCacheKey = () => "world.room.crates.baked.v1";
  return material;
};

/**
 * room-007: Dark moulded wood doorway frame (vertical jambs + moulded head) replacing
 * the shared orange horizontal-plank crate wood.
 */
export const doorFrameMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Rich dark walnut-mahogany wood base (reads as V1's dark moulded timber frame without
  // the shared crate's orange horizontal planks or any lavender cast).
  material.color.set("#684840");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#48302a");
  (u.wRough.value as THREE.Vector2).set(0.62, 0.78);
  (u.wStain.value as THREE.Vector4).y = 0.10;

  const doorLeft = door.x - door.width / 2;
  const doorRight = door.x + door.width / 2;
  const extra = {
    uDoorFrame: { value: new THREE.Vector4(doorLeft, doorRight, door.height, door.frame) },
    uDoorHead: { value: new THREE.Vector2(door.headHigh, shell.zBack) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec4 uDoorFrame; // doorLeft, doorRight, doorHeight, frameWidth
uniform vec2 uDoorHead;  // headHigh, zBack`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    float dLeft = uDoorFrame.x;
    float dRight = uDoorFrame.y;
    float dH = uDoorFrame.z;
    float fW = uDoorFrame.w;
    float hH = uDoorHead.x;
    float zBack = uDoorHead.y;
    bool isHead = wRoom.y >= dH - 0.005;
    float u;
    float along;
    if (isHead) {
      u = clamp((wRoom.y - dH) / hH, 0.0, 1.0);
      along = wRoom.x;
    } else if (wRoom.x < 0.5 * (dLeft + dRight)) {
      u = clamp((dLeft - wRoom.x) / fW, 0.0, 1.0);
      along = wRoom.y;
    } else {
      u = clamp((wRoom.x - dRight) / fW, 0.0, 1.0);
      along = wRoom.y;
    }
    // Moulded trim channels (two crisp recessed grooves + central raised bead)
    float groove1 = exp(-pow((u - 0.24) / 0.06, 2.0));
    float groove2 = exp(-pow((u - 0.68) / 0.07, 2.0));
    float ridge = exp(-pow((u - 0.45) / 0.10, 2.0));
    float moulding = 1.0 - 0.28 * groove1 - 0.24 * groove2 + 0.14 * ridge;
    // Fine directional wood grain along jamb/head length
    float grain = 0.94 + 0.06 * sin(u * 62.0 + sin(along * 7.0) * 1.4);
    // Darken inner recessed door stop & sill
    float recess = wRoom.z < zBack + 0.005 ? 0.72 : 1.0;
    // Head casing sits slightly brighter under the lamp ceiling bounce as in V1
    float headTone = isHead ? 1.05 : 1.0;
    diffuseColor.rgb *= moulding * grain * recess * headTone;
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.door.baked";
  return material;
};

/**
 * room-009: Brushed stainless steel beer kegs with weathered aged ochre-yellow center band
 * (matching both the left keg stacks in V1/V3 and the right keg in V2).
 */
export const kegsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("steel", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Cooler, darker gunmetal-silver stainless steel base so under warm lamp + Join 37 G3 grade
  // the kegs read as darker brushed stainless steel rather than matte cream/off-white barrels.
  material.color.set("#5c6168");
  material.metalness = 0.74;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#3e4248");
  (u.wRough.value as THREE.Vector2).set(0.24, 0.38);
  // Tame noisy blotch stain while keeping subtle weathered brushed patina.
  (u.wStain.value as THREE.Vector4).y = 0.08;
  (u.wDetail.value as THREE.Vector4).z = 0.22;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `  float kegBandMask = 0.0;
  float kegRibCrevice = 0.0;
  float kegChime = 0.0;
  float kegBrush = 1.0;
  {
    // Left/back stacks use 0.45 m tall kegs; right keg uses 0.60 m.
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    // Horizontal brushed stainless micro-grain
    kegBrush = 0.90 + 0.10 * sin(h * 145.0 + wRoom.x * 11.0 + wRoom.z * 7.0);
    // Darker weathered rolling-rib crevices (ribs sit at h = 1/3 and 2/3) + chime rims
    kegRibCrevice = exp(-pow((h - 0.333) / 0.025, 2.0)) + exp(-pow((h - 0.667) / 0.025, 2.0));
    float ribRidge = exp(-pow((h - 0.305) / 0.016, 2.0)) + exp(-pow((h - 0.695) / 0.016, 2.0));
    kegChime = smoothstep(0.085, 0.0, h) + smoothstep(0.915, 1.0, h);
    float steelMod = kegBrush * (1.0 - 0.48 * kegRibCrevice - 0.34 * kegChime + 0.14 * ribRidge);
    // Painted aged ochre-yellow identification band between the two rolling ribs (h in 0.36..0.64)
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    kegBandMask = sideFace * smoothstep(0.35, 0.382, h) * (1.0 - smoothstep(0.618, 0.65, h));
    // Weathered scuff wear on the muted aged ochre-yellow paint (not neon orange-yellow)
    float wear = clamp(0.84 + 0.16 * sin(wRoom.x * 29.0 + wRoom.z * 23.0 + h * 46.0), 0.70, 1.0);
    float scratch = smoothstep(0.72, 0.95, sin(h * 190.0 + wRoom.x * 37.0) * sin(wRoom.z * 19.0 + h * 42.0));
    vec3 ochrePaint = vec3(0.268, 0.168, 0.030) * wear * (1.0 - 0.28 * kegRibCrevice);
    vec3 steelBase = diffuseColor.rgb * steelMod;
    diffuseColor.rgb = mix(steelBase, mix(ochrePaint, steelBase * 0.80, scratch * 0.30), kegBandMask * 0.92);
  }
#include <roughnessmap_fragment>
  // Steel is smooth-brushed (0.24..0.38); painted ochre band & weathered crevices are rougher.
  roughnessFactor = mix(clamp(roughnessFactor + 0.20 * kegRibCrevice + 0.14 * kegChime, 0.22, 0.68), 0.66, kegBandMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  // High metalness on brushed stainless steel; low metalness on painted ochre band and crevices.
  metalnessFactor = mix(0.78 * (1.0 - 0.38 * kegRibCrevice), 0.08, kegBandMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Anisotropic brushed stainless steel cylindrical vertical sheen & metallic roll-off under lamp.
  if (flagged < 0.5) {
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
      // Cylindrical roll-off: darken shadow flanks so the steel cylinder reads metallic, not flat.
      float flank = mix(0.58, 1.05, smoothstep(0.12, 0.86, ndh));
      reflectedLight.indirectDiffuse *= mix(flank, mix(0.76, 1.04, smoothstep(0.15, 0.85, ndh)), kegBandMask);
      // Anisotropic vertical specular stripe + broad brushed metallic sheen + grazing Fresnel.
      float anisoTight = pow(ndh, 20.0);
      float anisoBroad = pow(ndh, 4.2);
      float fresnel = pow(1.0 - ndv, 3.2);
      float steelFactor = (1.0 - kegBandMask) * (1.0 - 0.62 * kegRibCrevice) * (1.0 - 0.42 * kegChime);
      vec3 coolSteelTint = vec3(0.72, 0.70, 0.72) * kegBrush;
      vec3 lampTint = mix(coolSteelTint, uLampColour * coolSteelTint, 0.55);
      float envLit = max(lampLevel * 0.85 + 0.15, 0.12);
      vec3 anisoSpec = lampTint * envLit * steelFactor * (0.28 * anisoTight + 0.085 * anisoBroad + 0.055 * fresnel);
      // Subtle satin specular on the painted ochre band so it curves with the keg.
      vec3 bandSpec = vec3(0.28, 0.20, 0.09) * envLit * kegBandMask * (0.06 * pow(ndh, 8.0));
      reflectedLight.directSpecular += anisoSpec + bandSpec;
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.kegs.baked.v2";
  return material;
};

/**
 * room-008: Wall phone with dark weathered grey-taupe housing, black handset on the left,
 * dark coiled cord hanging below, and metallic keypad grid on the right.
 */
export const phoneMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#a49e98");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#86807a");
  (u.wRough.value as THREE.Vector2).set(0.48, 0.62);
  (u.wStain.value as THREE.Vector4).y = 0.08;

  const row = places.find((p) => p.id === "phone");
  const cx = row ? row.at[0] : 1.64;
  const cy = row ? row.at[1] : 1.53;
  const cz = row ? row.at[2] : -1.965;
  const w = row ? row.size[0] : 0.35;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;

  const extra = {
    uPhonePos: { value: new THREE.Vector3(cx, cy, cz) },
    uPhoneSize: { value: new THREE.Vector3(w, h, d) },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uPhonePos;
uniform vec3 uPhoneSize;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    vec3 lp = wRoom - uPhonePos;
    float hw = uPhoneSize.x * 0.5;
    float hh = uPhoneSize.y * 0.5;
    float hd = uPhoneSize.z * 0.5;
    // Coiled cord hangs below body (y < -hh)
    bool isCord = lp.y < -hh + 0.008;
    // Handset sits on left side (x around -0.27*w) and protrudes in front of body face (z > hd + 0.004)
    bool isHandset = !isCord && lp.x < -0.04 && (lp.z > hd + 0.004 || (lp.x < -0.065 && lp.z > hd - 0.006));
    // Keypad plate & keys on right side
    bool isKeys = !isCord && !isHandset && lp.x > 0.01 && lp.z > hd + 0.0055;
    bool isPlate = !isCord && !isHandset && lp.x > -0.01 && lp.z > hd + 0.001;
    if (isCord || isHandset) {
      diffuseColor.rgb = vec3(0.08, 0.075, 0.075);
    } else if (isKeys) {
      diffuseColor.rgb = vec3(0.36, 0.35, 0.33);
    } else if (isPlate) {
      diffuseColor.rgb = vec3(0.20, 0.19, 0.18);
    } else {
      // Subtle top/bottom bevel shading on phone housing
      float bevel = 0.92 + 0.08 * clamp(lp.y / hh, -1.0, 1.0);
      diffuseColor.rgb *= bevel;
    }
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.phone.baked";
  return material;
};

/**
 * room-005: Ceiling fan placement shift & dark wood blades / bronze hub materials.
 * Shifts the rendered fan to x ~ 886 px in V1 (matching V1's ~885 px vs built ~990 px)
 * while keeping blades clear of the left wall (xLeft = -1.3).
 */
export const FAN_RENDER_SHIFT: readonly [number, number, number] = [-0.08, -0.06, 0.14];
export const FAN_ROTOR_SCALE = 0.80;

/** Shifts the baked ceiling canopy & downrod horizontally and stretches the rod down to meet the shifted rotor hub. */
export const shiftFanRodGeometry = (src: THREE.BufferGeometry): THREE.BufferGeometry => {
  const g = src.clone();
  const pos = g.getAttribute("position");
  const [dx, dy, dz] = FAN_RENDER_SHIFT;
  const oldDrop = shell.ceiling - fan.hub[1];
  const newDrop = shell.ceiling - (fan.hub[1] + dy);
  const yScale = newDrop / oldDrop;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + dx;
    const y = shell.ceiling - (shell.ceiling - pos.getY(i)) * yScale;
    const z = pos.getZ(i) + dz;
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
};

export const fanRodMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Aged pewter-bronze downrod and canopy matching the hub's metallic warmth.
  material.color.set("#8b6c5a");
  material.metalness = 0.58;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#5c463a");
  (u.wRough.value as THREE.Vector2).set(0.28, 0.42);
  (u.wStain.value as THREE.Vector4).y = 0.06;
  return material;
};

export const fanRotorMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#7d5e4d");
  material.metalness = 0.35;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#523b2e");
  (u.wRough.value as THREE.Vector2).set(0.28, 0.48);
  (u.wStain.value as THREE.Vector4).y = 0.07;

  const extra = {
    uFanLampLevel: { value: 1.0 },
  };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uFanLampLevel;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float fanBladeMask = 0.0;
  {
    // Object-space radius from hub: motor housing & blade irons (r < 0.185) are aged bronze,
    // blades (r >= 0.185) are satin dark walnut wood with lengthwise grain.
    float r = length(wAt.xz);
    fanBladeMask = smoothstep(0.175, 0.195, r);
    float angle = atan(wAt.z, wAt.x);
    float grain = 0.88 + 0.12 * sin(angle * 48.0 + r * 28.0);
    vec3 bronze = vec3(0.28, 0.19, 0.15) * (0.90 + 0.10 * sin(wAt.y * 95.0));
    vec3 walnut = vec3(0.22, 0.135, 0.095) * grain;
    diffuseColor.rgb = mix(bronze, walnut, fanBladeMask);
  }
#include <roughnessmap_fragment>
  // Smooth aged-bronze hub (0.30) vs satin-varnished walnut blades (0.42).
  roughnessFactor = mix(0.30, 0.42, fanBladeMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = mix(0.58, 0.08, fanBladeMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle warm metallic bronze hub gleam & satin walnut blade sheen under Join 37 G3
  // (the fan sits above the lamp's downward spotlight cone, so it catches warm shade/table bounce).
  if (flagged < 0.5) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toBounceV = normalize((viewMatrix * vec4(0.05, 1.55, 0.05, 1.0)).xyz + vViewPosition);
    vec3 toUpperV = normalize((viewMatrix * vec4(0.15, 2.35, -0.45, 1.0)).xyz + vViewPosition);
    vec3 halfBounce = normalize(toBounceV + toEyeV);
    vec3 halfUpper = normalize(toUpperV + toEyeV);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float fresnel = pow(1.0 - ndv, 2.8);
    float hubSpec = pow(max(dot(nV, halfUpper), 0.0), 22.0) * 0.28 + pow(max(dot(nV, halfBounce), 0.0), 9.0) * 0.10;
    float bladeSpec = pow(max(dot(nV, halfBounce), 0.0), 11.0) * 0.11 + pow(max(dot(nV, halfUpper), 0.0), 7.0) * 0.055;
    float lvl = max(uFanLampLevel * 0.85 + 0.15, 0.12);
    vec3 bronzeTint = vec3(0.68, 0.47, 0.36);
    vec3 walnutTint = vec3(0.50, 0.33, 0.23);
    // Gentle warm ambient bounce lift so dark walnut & bronze keep readable form, not flat black.
    float wrap = 0.5 + 0.5 * dot(nV, toBounceV);
    reflectedLight.indirectDiffuse += mix(vec3(0.032, 0.021, 0.017), vec3(0.034, 0.021, 0.014), fanBladeMask) * wrap * lvl;
    reflectedLight.directSpecular += mix(bronzeTint * (hubSpec + 0.065 * fresnel), walnutTint * (bladeSpec + 0.045 * fresnel), fanBladeMask) * lvl;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.rotor.v2";
  return material;
};

/**
 * room-005: Short stationary pull-tassel hanging directly beneath the shifted ceiling fan hub
 * (matches V1's thin pull cord and tapered dark oxblood-bronze fob beneath the motor housing).
 */
export const buildFanTasselGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 8 : 14;
  // Small bronze switch finial collar at bottom of hub (y = 0..-0.014)
  const collar = new THREE.CylinderGeometry(0.011, 0.0075, 0.014, segs, 1, false);
  collar.translate(0, -0.007, 0);
  // Thin pull cord (y = -0.014..-0.098)
  const cordLen = 0.084;
  const cord = new THREE.CylinderGeometry(0.0019, 0.0019, cordLen, segs, 1, false);
  cord.translate(0, -0.014 - cordLen * 0.5, 0);
  // Short tapered teardrop/tassel fob at the bottom (y = -0.098..-0.140)
  const fobPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.140),
    new THREE.Vector2(0.0062, -0.137),
    new THREE.Vector2(0.0084, -0.127),
    new THREE.Vector2(0.0068, -0.113),
    new THREE.Vector2(0.0042, -0.102),
    new THREE.Vector2(0.0022, -0.098),
    new THREE.Vector2(0.0, -0.098),
  ];
  const fob = new THREE.LatheGeometry(fobPts, segs);
  const merged = mergeGeometries([collar, cord, fob], false);
  if (!merged) throw new Error("room: failed to merge fan tassel geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const fanTasselMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#5c3028");
  material.metalness = 0.18;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#3a1c17");
  (u.wRough.value as THREE.Vector2).set(0.42, 0.58);
  (u.wStain.value as THREE.Vector4).y = 0.04;
  return material;
};

/**
 * room-004: Twisted dark-red & cream lamp pull cord with a dark tapered cone handle,
 * keeping handle origin at (0, 0, 0) so lampPlaces().handle stays exact.
 */
export const buildPullCordGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 10 : 18;
  const hh = lamp.pull.handleHigh; // 0.06 m
  const cordTop = lamp.pull.below + 0.14; // rises into shade when pulled

  // Dark tapered cone handle centered at y = 0 (wider rounded base at bottom, narrow top collar).
  const conePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -hh * 0.5),
    new THREE.Vector2(0.0085, -hh * 0.5),
    new THREE.Vector2(0.0115, -hh * 0.42),
    new THREE.Vector2(0.0102, -hh * 0.18),
    new THREE.Vector2(0.0072, hh * 0.15),
    new THREE.Vector2(0.0046, hh * 0.42),
    new THREE.Vector2(0.0038, hh * 0.5),
    new THREE.Vector2(0.0, hh * 0.5),
  ];
  const cone = new THREE.LatheGeometry(conePts, segs);

  // Twisted cord rising straight from top of handle into the shade.
  const cordLen = cordTop - hh * 0.5;
  const cordSegsY = tier === "rough" ? 20 : 48;
  const cord = new THREE.CylinderGeometry(0.0031, 0.0031, cordLen, segs, cordSegsY, false);
  cord.translate(0, hh * 0.5 + cordLen * 0.5, 0);
  // Subtle helical ridge on the cord so the silhouette reads as twisted cord, not smooth wire or beads.
  const pos = cord.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 1e-5) {
      const ang = Math.atan2(z, x);
      const twist = 1.0 + 0.14 * Math.sin(ang * 2.0 + y * 240.0);
      pos.setX(i, x * twist);
      pos.setZ(i, z * twist);
    }
  }
  pos.needsUpdate = true;
  cord.computeVertexNormals();

  const merged = mergeGeometries([cone, cord], false);
  if (!merged) throw new Error("room: failed to merge pull cord geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const pullCordMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#442824");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wRough.value as THREE.Vector2).set(0.55, 0.78);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const halfHandle = lamp.pull.handleHigh * 0.5;
  const extra = { uHandleTop: { value: halfHandle } };
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uHandleTop;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    if (wAt.y <= uHandleTop + 0.002) {
      // Dark bronze/espresso cone handle
      diffuseColor.rgb = vec3(0.032, 0.022, 0.019);
    } else {
      // Twisted dark-red and warm-cream cord strands
      float ang = atan(wAt.z, wAt.x);
      float spiral = smoothstep(-0.25, 0.25, sin(ang * 2.0 + wAt.y * 240.0));
      vec3 darkRed = vec3(0.13, 0.022, 0.020);
      vec3 cream = vec3(0.54, 0.46, 0.30);
      diffuseColor.rgb = mix(darkRed, cream, spiral);
    }
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.pull.cord";
  return material;
};

// ---- Left-wall background props: bottle shelf, wall calendar, vintage radio ----

const propHash2 = (x: number, y: number): number => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

const mixRgb = (a: readonly [number, number, number], b: readonly [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// Distance from point (px, py) to line segment (ax, ay)-(bx, by).
const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 1e-8 ? clamp01(((px - ax) * dx + (py - ay) * dy) / lenSq) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
};

// 5x7 crisp bitmap glyphs for calendar header & day digits.
const CAL_GLYPHS: Record<string, readonly string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
};

const sampleGlyphText = (
  text: string,
  u: number,
  v: number,
  u0: number,
  v0: number,
  charW: number,
  charH: number,
  gap: number,
): boolean => {
  if (v < v0 || v >= v0 + charH) return false;
  const stride = charW + gap;
  const relU = u - u0;
  if (relU < 0) return false;
  const ci = Math.floor(relU / stride);
  if (ci < 0 || ci >= text.length) return false;
  const localU = relU - ci * stride;
  if (localU >= charW) return false;
  const glyph = CAL_GLYPHS[text[ci]];
  if (!glyph) return false;
  const gx = Math.min(4, Math.floor((localU / charW) * 5));
  const gy = Math.min(6, Math.floor(((v - v0) / charH) * 7));
  return glyph[gy]?.[gx] === "1";
};

// Signed-like emblem ink coverage (0..1) for each of the 6 V1/V3 bottle labels in normalized [0..1]x[0..1].
const bottleEmblemInk = (idx: number, u: number, v: number): number => {
  const x = u * 2 - 1; // -1..1 left to right
  const y = 1 - v * 2; // +1 top, -1 bottom
  if (idx === 0) {
    // Bottle 1 (short clear): vintage circular seal crest with flanking flourishes
    const r = Math.hypot(x * 1.15, y * 1.15);
    if (r < 0.34) return 1;
    if (Math.abs(r - 0.44) < 0.045) return 0.9;
    if (Math.abs(y) < 0.08 && Math.abs(x) < 0.68 && Math.abs(x) > 0.40) return 0.85;
    return 0;
  }
  if (idx === 1) {
    // Bottle 2 (tall clear): vintage crown / diamond emblem
    const r = Math.hypot(x * 1.1, (y - 0.05) * 1.1);
    const diamond = Math.abs(x) * 1.15 + Math.abs(y - 0.06) * 0.95;
    if (diamond < 0.24) return 1;
    if (Math.abs(r - 0.38) < 0.055 && y > -0.18) return 0.95;
    if (segDist(x, y, -0.62, -0.18, 0.62, -0.18) < 0.055) return 0.95;
    if (segDist(x, y, -0.45, -0.30, 0.45, -0.30) < 0.04) return 0.85;
    return 0;
  }
  if (idx === 2) {
    // Bottle 3 (round blue flask): rooster silhouette on circular medallion
    // Body ellipse + arched chest + head/comb + sweeping tail + legs
    const body = Math.hypot((x + 0.04) * 1.45, (y + 0.02) * 1.85) < 0.42;
    const neck = segDist(x, y, -0.16, 0.06, -0.22, 0.42) < 0.11;
    const head = Math.hypot((x + 0.23) * 1.6, (y - 0.44) * 1.6) < 0.16;
    const beak = segDist(x, y, -0.32, 0.44, -0.46, 0.40) < 0.045;
    const comb = Math.hypot((x + 0.20) * 1.8, (y - 0.56) * 2.2) < 0.12;
    const tail1 = segDist(x, y, 0.16, 0.08, 0.48, 0.34) < 0.095;
    const tail2 = segDist(x, y, 0.22, 0.02, 0.54, 0.18) < 0.085;
    const tail3 = segDist(x, y, 0.20, -0.04, 0.50, -0.02) < 0.07;
    const leg1 = segDist(x, y, -0.06, -0.20, -0.09, -0.52) < 0.04;
    const leg2 = segDist(x, y, 0.08, -0.20, 0.11, -0.52) < 0.04;
    const foot = segDist(x, y, -0.18, -0.52, 0.20, -0.52) < 0.035;
    return body || neck || head || beak || comb || tail1 || tail2 || tail3 || leg1 || leg2 || foot ? 1 : 0;
  }
  if (idx === 3) {
    // Bottle 4 (square green): crisp 5-pointed star
    const ang = Math.atan2(y, x);
    const r = Math.hypot(x, y);
    // Rotate so one point aims straight up (+y, ang = pi/2)
    const sector = (((ang - Math.PI / 2) % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
    const half = Math.PI / 5;
    const dAng = Math.abs(sector - half);
    const rOuter = 0.62;
    const rInner = 0.25;
    // Linear interpolation along the star edge from inner valley to outer tip
    const t = dAng / half; // 0 at valley, 1 at tip
    const edgeR = (rInner * rOuter * Math.sin(half)) / (rInner * Math.sin(half * t) + rOuter * Math.sin(half * (1 - t)) + 1e-6);
    return r <= edgeR ? 1 : 0;
  }
  if (idx === 4) {
    // Bottle 5 (squat amber): cowboy boot silhouette
    // Shaft rising up on the left, curved vamp/toe extending right, heel at bottom-left
    const shaft = x >= -0.40 && x <= 0.04 && y >= -0.34 && y <= 0.52 && y <= 0.52 - 0.08 * Math.cos(((x + 0.18) / 0.22) * Math.PI);
    const foot = x >= -0.40 && x <= 0.56 && y >= -0.52 && y <= -0.14 && (x <= 0.10 || y <= -0.14 - 0.58 * Math.pow((x - 0.10) / 0.46, 1.3));
    const toe = Math.hypot((x - 0.46) * 2.2, (y + 0.41) * 3.0) < 0.28;
    const heelCut = x > -0.16 && x < 0.02 && y < -0.44;
    return (shaft || foot || toe) && !heelCut ? 1 : 0;
  }
  // Bottle 6 (tall clear long-neck): nautical anchor
  const ring = Math.abs(Math.hypot(x, y - 0.56) - 0.11) < 0.045;
  const shaft = segDist(x, y, 0, 0.45, 0, -0.52) < 0.062;
  const crossbar = segDist(x, y, -0.30, 0.30, 0.30, 0.30) < 0.052;
  const flukeR = Math.hypot(x, y + 0.06);
  const flukes = Math.abs(flukeR - 0.48) < 0.065 && y < -0.12 && Math.abs(x) < 0.52;
  const tipL = segDist(x, y, -0.46, -0.16, -0.56, -0.04) < 0.055;
  const tipR = segDist(x, y, 0.46, -0.16, 0.56, -0.04) < 0.055;
  return ring || shaft || crossbar || flukes || tipL || tipR ? 1 : 0;
};

const bottleLabelTextures = new Map<number, THREE.DataTexture>();

const bottleLabelsTexture = (tier: Tier): THREE.DataTexture => {
  const cellW = tier === "rough" ? 64 : 128;
  const cellH = tier === "rough" ? 80 : 160;
  const cached = bottleLabelTextures.get(cellW);
  if (cached) return cached;

  const width = cellW * 6;
  const height = cellH;
  const data = new Uint8Array(width * height * 4);
  const paperBase: readonly [number, number, number] = [212, 190, 156];
  const paperEdge: readonly [number, number, number] = [174, 150, 118];
  const inkCol: readonly [number, number, number] = [36, 30, 26];

  for (let b = 0; b < 6; b++) {
    for (let py = 0; py < cellH; py++) {
      for (let px = 0; px < cellW; px++) {
        const u = (px + 0.5) / cellW;
        const v = (py + 0.5) / cellH;
        // Alpha mask for label shape: bottle 2 (blue flask) has a circular medallion,
        // bottle 4 (amber boot) has a gently arched top; others are rectangular parchment.
        let inside = true;
        let border = false;
        if (b === 2) {
          const r = Math.hypot((u - 0.5) * 2.0, (v - 0.5) * 2.0);
          inside = r <= 0.94;
          border = r >= 0.84 && r <= 0.89;
        } else if (b === 4) {
          const topY = 0.05 + 0.10 * Math.pow((u - 0.5) * 2.0, 2.0);
          inside = u >= 0.04 && u <= 0.96 && v >= topY && v <= 0.96;
          border = inside && (u < 0.085 || u > 0.915 || v < topY + 0.035 || v > 0.92);
        } else {
          inside = u >= 0.03 && u <= 0.97 && v >= 0.03 && v <= 0.97;
          border = inside && (u < 0.07 || u > 0.93 || v < 0.065 || v > 0.935);
        }

        const idx = (py * width + (b * cellW + px)) * 4;
        if (!inside) {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
          data[idx + 3] = 0;
          continue;
        }

        const edgeDist = Math.min(u, 1 - u, v, 1 - v);
        const ageVig = clamp01(1 - edgeDist * 3.5) * 0.45;
        const grain = 0.94 + 0.11 * propHash2(px + b * 197, py);
        let col = mixRgb(paperBase, paperEdge, ageVig);
        col = [col[0] * grain, col[1] * grain, col[2] * grain];
        if (border) col = mixRgb(col, inkCol, 0.48);

        // 2x2 supersampled emblem ink
        let ink = 0;
        for (const oy of [-0.25, 0.25]) {
          for (const ox of [-0.25, 0.25]) {
            ink += bottleEmblemInk(b, (px + 0.5 + ox) / cellW, (py + 0.5 + oy) / cellH);
          }
        }
        ink *= 0.25;
        if (ink > 0) col = mixRgb(col, inkCol, ink * 0.92);

        data[idx] = Math.max(0, Math.min(255, Math.round(col[0])));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(col[1])));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(col[2])));
        data[idx + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.name = `room.shelf.bottle-labels.${cellW}`;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  bottleLabelTextures.set(cellW, tex);
  return tex;
};

/**
 * Left-wall bottle shelf & 6 distinct liquor bottles (V1/V3):
 * dark walnut shelf board/brackets below y = 1.487; above, six distinct tinted glass bottles
 * (clear/whiskey, tall clear, cobalt-blue flask, emerald-green square, rich amber squat,
 * tall clear/amber long-neck) with corks/caps and crisp illustrated parchment labels.
 * All specular highlights scale strictly with lampLevel so ?lamp=0 stays completely dark.
 */
export const shelfMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("wood", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const labels = bottleLabelsTexture(tier);
  const extra = {
    uBottleLabels: { value: labels },
    uShelfTopY: { value: shelf.y + 0.017 }, // 1.487 m: board top is 1.485, bottles start at 1.490
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uBottleLabels;
uniform float uShelfTopY;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float bottleGlassMask = 0.0;
  float bottleLiquidMask = 0.0;
  float bottleClearGlass = 0.0;
  vec3 bottleGlassTint = vec3(1.0);
  {
    if (wRoom.y < uShelfTopY) {
      // Dark weathered walnut shelf board and brackets (V1/V3)
      float isBracket = smoothstep(uShelfTopY - 0.025, uShelfTopY - 0.04, wRoom.y);
      diffuseColor.rgb *= mix(vec3(0.66, 0.50, 0.38), vec3(0.46, 0.34, 0.26), isBracket);
    } else {
      // Six bottles ordered along z from back wall (-0.67) toward player (-0.18)
      float z = wRoom.z;
      int bi = 5;
      float midZ = -0.185;
      float botH = 0.252;
      float labelHalfW = 0.030;
      float labelY0 = 0.12;
      float labelY1 = 0.44;
      float capY0 = 0.92;
      // Clear glass upper body has translucent smoky-warm wall-tinted interior rather than opaque beige
      vec3 glassCol = vec3(0.22, 0.20, 0.17);
      vec3 liquidCol = vec3(0.54, 0.24, 0.032);
      vec3 meniscusCol = vec3(0.76, 0.46, 0.16);
      float liquidFill = 0.44;
      float isClear = 1.0;
      vec3 capCol = vec3(0.32, 0.19, 0.09);

      if (z < -0.618) {
        // Bottle 0: short clear glass bottle with warm amber whiskey fill (~38%) & brown cap
        bi = 0; midZ = -0.671; botH = 0.183; labelHalfW = 0.032; labelY0 = 0.10; labelY1 = 0.52; capY0 = 0.87;
        glassCol = vec3(0.23, 0.21, 0.18); liquidCol = vec3(0.52, 0.22, 0.028); meniscusCol = vec3(0.76, 0.44, 0.14);
        liquidFill = 0.38; isClear = 1.0; capCol = vec3(0.16, 0.08, 0.045);
      } else if (z < -0.5305) {
        // Bottle 1: tall clear glass bottle with pale golden-amber liquid fill (~36%) & dark cap
        bi = 1; midZ = -0.567; botH = 0.236; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.48; capY0 = 0.89;
        glassCol = vec3(0.25, 0.23, 0.20); liquidCol = vec3(0.42, 0.28, 0.10); meniscusCol = vec3(0.68, 0.52, 0.26);
        liquidFill = 0.36; isClear = 1.0; capCol = vec3(0.06, 0.055, 0.055);
      } else if (z < -0.428) {
        // Bottle 2: round cobalt-blue glass flask with tan cork, deeper liquid fill (~48%) & rooster medallion
        bi = 2; midZ = -0.482; botH = 0.191; labelHalfW = 0.034; labelY0 = 0.08; labelY1 = 0.48; capY0 = 0.90;
        glassCol = vec3(0.06, 0.21, 0.54); liquidCol = vec3(0.035, 0.12, 0.36); meniscusCol = vec3(0.24, 0.44, 0.78);
        liquidFill = 0.48; isClear = 0.0; capCol = vec3(0.52, 0.37, 0.22);
      } else if (z < -0.338) {
        // Bottle 3: square emerald-green bottle with cork, deep green liquid fill (~62%) & star label
        bi = 3; midZ = -0.385; botH = 0.211; labelHalfW = 0.036; labelY0 = 0.11; labelY1 = 0.54; capY0 = 0.90;
        glassCol = vec3(0.05, 0.30, 0.065); liquidCol = vec3(0.025, 0.18, 0.032); meniscusCol = vec3(0.18, 0.50, 0.16);
        liquidFill = 0.62; isClear = 0.0; capCol = vec3(0.52, 0.37, 0.22);
      } else if (z < -0.232) {
        // Bottle 4: squat rich-amber whiskey bottle with black cap, filled to shoulder (~74%) & boot label
        bi = 4; midZ = -0.288; botH = 0.194; labelHalfW = 0.034; labelY0 = 0.09; labelY1 = 0.50; capY0 = 0.85;
        glassCol = vec3(0.32, 0.16, 0.035); liquidCol = vec3(0.56, 0.22, 0.024); meniscusCol = vec3(0.82, 0.48, 0.12);
        liquidFill = 0.74; isClear = 0.35; capCol = vec3(0.05, 0.048, 0.048);
      }

      float yRel = clamp((wRoom.y - 1.490) / botH, 0.0, 1.0);
      if (yRel >= capY0) {
        diffuseColor.rgb = capCol;
      } else {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        float ndv = clamp(abs(dot(nW, toCamW)), 0.0, 1.0);
        float glassEdge = pow(1.0 - ndv, 2.0);

        // Liquid fill below liquidFill with crisp glowing-albedo meniscus rim & thick glass base punt
        float liqMask = 1.0 - smoothstep(liquidFill - 0.020, liquidFill + 0.018, yRel);
        float meniscus = exp(-pow((yRel - liquidFill) / 0.014, 2.0));
        float basePunt = smoothstep(0.085, 0.025, yRel) * (1.0 - smoothstep(0.022, 0.0, yRel));
        float baseShadow = smoothstep(0.032, 0.0, yRel);

        // Translucent glass optical read: center lets background/liquid glow through, flanks catch brighter glass rim
        vec3 emptyGlass = mix(glassCol * 0.78, glassCol * 1.55 + vec3(0.14, 0.13, 0.11) * isClear, glassEdge * 0.82);
        // Filled liquor glows warmest in the center (transmitted light) and deepens to dark amber at curved edges
        vec3 filledLiquid = liquidCol * mix(0.62, 1.24, ndv) * mix(0.82, 1.08, smoothstep(0.0, liquidFill, yRel));
        vec3 col = mix(emptyGlass, filledLiquid, liqMask * 0.94);
        // Crisp liquid surface meniscus line
        col = mix(col, meniscusCol, meniscus * 0.65);
        // Thick glass base refraction ring at foot of bottle
        col = mix(col, mix(glassCol, meniscusCol, 0.45) * 1.25, basePunt * 0.42);
        col *= (1.0 - 0.28 * baseShadow);

        bottleGlassMask = 1.0;
        bottleLiquidMask = liqMask;
        bottleClearGlass = isClear;
        bottleGlassTint = mix(vec3(1.0), mix(glassCol, liquidCol, liqMask) * 1.65 + vec3(0.22), 0.50);

        // Room-facing parchment label panel
        if (wNormal.x > 0.18 && yRel >= labelY0 && yRel <= labelY1) {
          float lu = 0.5 - (z - midZ) / (labelHalfW * 2.0);
          float lv = 1.0 - (yRel - labelY0) / (labelY1 - labelY0);
          if (lu >= 0.0 && lu <= 1.0 && lv >= 0.0 && lv <= 1.0) {
            float stripU = (float(bi) + clamp(lu, 0.01, 0.99)) / 6.0;
            vec4 lbl = texture2D(uBottleLabels, vec2(stripU, clamp(lv, 0.01, 0.99)));
            if (lbl.a > 0.5) {
              col = lbl.rgb;
              bottleGlassMask = 0.0;
              bottleLiquidMask = 0.0;
            }
          }
        }
        diffuseColor.rgb = col;
      }
    }
  }
#include <roughnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    roughnessFactor = mix(0.78, 0.09, bottleGlassMask);
  }`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    metalnessFactor = mix(0.0, 0.10, bottleGlassMask);
  }`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Crisp glass bottle specular & cylindrical Fresnel rim under lamp (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && bottleGlassMask > 0.5 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float specTight = pow(ndh, 64.0);
    float specBroad = pow(ndh, 14.0);
    float fresnel = pow(1.0 - ndv, 2.6);
    float clearBoost = mix(1.0, 1.38, bottleClearGlass);
    reflectedLight.directSpecular += lampLevel * uLampColour * bottleGlassTint * clearBoost * (0.48 * specTight + 0.10 * specBroad + 0.13 * fresnel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.shelf.bottles.v2";
  return material;
};

const calendarTextures = new Map<number, THREE.DataTexture>();

const calendarTexture = (tier: Tier): THREE.DataTexture => {
  const width = tier === "rough" ? 128 : 256;
  const height = tier === "rough" ? 208 : 416;
  const cached = calendarTextures.get(width);
  if (cached) return cached;

  const data = new Uint8Array(width * height * 4);
  const paperCol: readonly [number, number, number] = [234, 226, 212];
  const inkDark: readonly [number, number, number] = [44, 38, 34];
  const inkRed: readonly [number, number, number] = [168, 52, 42];
  const gridLine: readonly [number, number, number] = [118, 108, 96];

  // October 31-day layout starting on Wednesday (col 3) for authentic 5-row vintage calendar
  const startCol = 3;
  const weekLetters = ["S", "M", "T", "W", "T", "F", "S"];

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const u = (px + 0.5) / width;
      const v = (py + 0.5) / height;
      const grain = 0.95 + 0.09 * propHash2(px, py);
      let col: [number, number, number];

      if (v < 0.474) {
        // ---- Top half: vintage painted rainbow trout over river stones & mossy water ----
        const tv = v / 0.474; // 0..1 inside top picture
        // River backdrop: mossy olive-green upper left bank, misty warm slate water, pale river stones at foot
        const bank = clamp01(1.0 - (u * 1.15 + tv * 0.72));
        const waterBase = mixRgb([152, 150, 138], [104, 108, 96], tv * 0.55);
        col = mixRgb(waterBase, [96, 108, 76], bank * 0.80);
        // Pale river pebbles along bottom of illustration
        if (tv > 0.64) {
          const r1 = Math.hypot((u - 0.50) * 2.4, (tv - 0.80) * 4.8);
          const r2 = Math.hypot((u - 0.65) * 2.9, (tv - 0.88) * 5.8);
          const r3 = Math.hypot((u - 0.32) * 3.0, (tv - 0.89) * 5.2);
          const rock = Math.max(clamp01(1 - r1), clamp01(1 - r2) * 0.90, clamp01(1 - r3) * 0.85);
          col = mixRgb(col, [206, 196, 180], rock * 0.85);
        }
        // Soft foliage vignette at very top corners
        const topVig = clamp01((0.14 - tv) * 4.0) * 0.32;
        col = mixRgb(col, [58, 64, 50], topVig);

        // Rainbow trout facing right: u in [0.10..0.88], tv in [0.22..0.70]
        const fx = (u - 0.51) / 0.36; // -1..1 along trout body (head at +1, tail at -1)
        const fy = (tv - 0.48) / 0.165; // -1..1 vertically (-1 top back, +1 bottom belly)
        // Tapered fusiform trout silhouette
        const bodyHalfH = fx > -0.68 && fx < 1.0 ? Math.sqrt(Math.max(0, 1 - Math.pow((fx - 0.08) / 0.92, 2))) * (fx < -0.35 ? 0.55 + 0.45 * ((fx + 0.68) / 0.33) : 1.0) : 0;
        const inBody = bodyHalfH > 0.02 && Math.abs(fy) < bodyHalfH;
        // Forked tail fin on left (fx in [-1.14..-0.62])
        const tailSpan = fx >= -1.14 && fx <= -0.62 ? 0.30 + 0.72 * ((-0.62 - fx) / 0.52) : 0;
        const tailFork = fx < -0.96 ? 0.42 * ((-0.96 - fx) / 0.18) : 0;
        const inTail = tailSpan > 0 && Math.abs(fy) < tailSpan && Math.abs(fy) >= tailFork;
        // Dorsal fin on top back
        const inDorsal = fx > -0.22 && fx < 0.18 && fy < -bodyHalfH + 0.08 && fy > -1.52 + 1.15 * Math.abs(fx + 0.04);
        // Reddish-orange pelvic & anal fins on lower belly
        const inFin1 = Math.hypot((fx + 0.38) * 3.8, (fy - 0.96) * 2.6) < 0.52;
        const inFin2 = Math.hypot((fx - 0.02) * 4.4, (fy - 1.02) * 2.5) < 0.46;

        if (inTail || inDorsal) {
          col = mixRgb([146, 102, 72], [98, 74, 54], clamp01((Math.abs(fy) + 0.2) * 0.7));
        } else if (inFin1 || inFin2) {
          col = [196, 86, 56];
        }
        if (inBody) {
          const vPos = fy / (bodyHalfH + 1e-4); // -1 back, 0 mid-flank, +1 belly
          const backCol: readonly [number, number, number] = [88, 92, 66];
          const midCol: readonly [number, number, number] = [192, 176, 148];
          const bellyCol: readonly [number, number, number] = [226, 216, 196];
          col = vPos < 0 ? mixRgb(midCol, backCol, clamp01(-vPos * 1.15)) : mixRgb(midCol, bellyCol, clamp01(vPos * 1.15));
          // Characteristic coral-pink rainbow lateral stripe
          const stripe = Math.exp(-Math.pow((vPos - 0.02) / 0.30, 2));
          col = mixRgb(col, [208, 122, 100], stripe * 0.65);
          // Fine dark trout speckles along upper back
          if (vPos < 0.05 && propHash2(Math.floor(px / 2), Math.floor(py / 2)) > 0.86) {
            col = mixRgb(col, [42, 40, 34], 0.55);
          }
          // Gill plate & eye near right snout
          const gill = Math.abs(Math.hypot((fx - 0.56) * 2.4, (fy - 0.04) * 1.4) - 0.42) < 0.055 && fx < 0.58;
          if (gill) col = mixRgb(col, [84, 62, 48], 0.65);
          const eyeD = Math.hypot((fx - 0.78) * 3.8, (fy + 0.14) * 3.8);
          if (eyeD < 0.22) col = eyeD < 0.11 ? [28, 24, 22] : [214, 196, 158];
        }
        // Subtle dark border around top print
        if (u < 0.02 || u > 0.98 || tv < 0.02) col = mixRgb(col, [44, 40, 34], 0.48);
      } else if (v < 0.488) {
        // ---- Fold crease shadow between picture card and calendar sheet ----
        col = [96, 88, 78];
      } else {
        // ---- Bottom half: crisp cream/white calendar sheet with month title & 7x5 grid ----
        col = [paperCol[0], paperCol[1], paperCol[2]];
        // Subtle fold shadow just below crease
        if (v < 0.505) col = mixRgb(col, [152, 142, 128], (0.505 - v) / 0.017 * 0.45);

        // Bold month title "OCTOBER" centered in v in [0.512..0.550]
        const title = "OCTOBER";
        const tCharW = 0.052;
        const tGap = 0.014;
        const tW = title.length * tCharW + (title.length - 1) * tGap;
        if (sampleGlyphText(title, u, v, 0.5 - tW * 0.5, 0.512, tCharW, 0.038, tGap)) {
          col = [inkDark[0], inkDark[1], inkDark[2]];
        }

        // Calendar grid box: u in [0.065..0.935], v in [0.602..0.942]
        const gx0 = 0.065;
        const gx1 = 0.935;
        const gy0 = 0.602;
        const gy1 = 0.942;
        const cw = (gx1 - gx0) / 7;
        const ch = (gy1 - gy0) / 5;

        // Weekday letters above each column (clear breathing room above grid line)
        if (v >= 0.564 && v <= 0.588 && u >= gx0 && u <= gx1) {
          const cIdx = Math.min(6, Math.floor((u - gx0) / cw));
          const cMid = gx0 + (cIdx + 0.5) * cw;
          if (sampleGlyphText(weekLetters[cIdx], u, v, cMid - 0.013, 0.566, 0.026, 0.019, 0.004)) {
            col = cIdx === 0 ? [inkRed[0], inkRed[1], inkRed[2]] : [inkDark[0], inkDark[1], inkDark[2]];
          }
        }

        // Grid lines & day numbers 1..31
        if (u >= gx0 - 0.004 && u <= gx1 + 0.004 && v >= gy0 - 0.004 && v <= gy1 + 0.004) {
          const fu = (u - gx0) / cw;
          const fv = (v - gy0) / ch;
          const nearVLine = Math.abs(fu - Math.round(fu)) < 0.045;
          const nearHLine = Math.abs(fv - Math.round(fv)) < 0.055;
          if (nearVLine || nearHLine) {
            col = mixRgb(col, gridLine, 0.78);
          } else if (fu >= 0 && fu < 7 && fv >= 0 && fv < 5) {
            const cIdx = Math.floor(fu);
            const rIdx = Math.floor(fv);
            const day = rIdx * 7 + cIdx - startCol + 1;
            if (day >= 1 && day <= 31) {
              const s = String(day);
              const dW = 0.025;
              const dH = 0.026;
              const dGap = 0.005;
              const totalW = s.length * dW + (s.length - 1) * dGap;
              const cellRight = gx0 + (cIdx + 1) * cw - 0.014;
              const cellTop = gy0 + rIdx * ch + 0.011;
              if (sampleGlyphText(s, u, v, cellRight - totalW, cellTop, dW, dH, dGap)) {
                col = cIdx === 0 ? [inkRed[0], inkRed[1], inkRed[2]] : [inkDark[0], inkDark[1], inkDark[2]];
              }
            }
          }
        }

        // Subtle multi-page stack edge along bottom and left borders (V1 ref)
        if (u < 0.022) {
          const stackLine = Math.sin(u * 420.0) > 0.2 ? 0.82 : 0.94;
          col = [col[0] * stackLine, col[1] * stackLine, col[2] * stackLine];
        }
        if (v > 0.976) {
          const stackLine = Math.sin(v * 520.0) > 0.2 ? 0.80 : 0.92;
          col = [col[0] * stackLine, col[1] * stackLine, col[2] * stackLine];
        }

        // Subtle curled bottom-right page corner matching V1 ref (pure matte paper albedo, zero emissive)
        if (u > 0.74 && v > 0.79) {
          // Gently curved diagonal fold line across bottom-right corner
          const foldLine = 1.725 - 0.035 * Math.pow((u - 0.88) / 0.14, 2);
          const diag = u + v * 0.84;
          // Lifted flap boundary curves slightly inward toward the corner tip
          const flapEdge = 1.635 + 0.028 * Math.pow((u - 0.86) / 0.15, 2);
          if (diag > foldLine) {
            // Exposed shadowed underlying calendar page behind the lifted corner
            const depth = clamp01((diag - foldLine) / 0.12);
            const underShadow = mixRgb([122, 110, 94], [166, 152, 134], depth * 0.72);
            col = underShadow;
          } else if (diag > flapEdge) {
            // Curled-back paper underside with rounded highlight ridge & soft shadow near inner edge
            const t = clamp01((diag - flapEdge) / (foldLine - flapEdge)); // 0 at flap tip, 1 at fold crease
            const ridge = Math.sin(t * Math.PI);
            const flapBase: readonly [number, number, number] = [208, 196, 176];
            const flapPeak: readonly [number, number, number] = [244, 236, 222];
            col = mixRgb(flapBase, flapPeak, ridge * 0.85);
            // Crisp hairline crease along the outer edge of the curled flap
            if (t < 0.12) col = mixRgb(col, [118, 106, 92], (0.12 - t) / 0.12 * 0.65);
          } else if (diag > flapEdge - 0.045) {
            // Soft cast shadow on the flat page just above/left of the curled flap
            const sh = clamp01(1 - (flapEdge - diag) / 0.045);
            col = mixRgb(col, [126, 114, 98], sh * sh * 0.42);
          }
        }
      }

      const idx = (py * width + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(col[0] * grain)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(col[1] * grain)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(col[2] * grain)));
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.name = `room.calendar.sheet.${width}x${height}`;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  calendarTextures.set(width, tex);
  return tex;
};

/**
 * Left-wall hanging calendar (V1/V3): crisp off-white paper month sheet with bold header,
 * 7x5 grid lines and day numerals below, and a vintage rainbow trout river illustration above.
 * Pure matte paper albedo driven strictly by baked lighting (zero emissive at ?lamp=0).
 */
export const calendarMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const tex = calendarTexture(tier);
  const row = places.find((p) => p.id === "calendar");
  const cy = row ? row.at[1] : 1.15;
  const cz = row ? row.at[2] : -0.33;
  const ch = row ? row.size[1] : 0.42;
  const cw = row ? row.size[2] : 0.26;
  const extra = {
    uCalMap: { value: tex },
    uCalBounds: { value: new THREE.Vector4(cz - cw * 0.5, cz + cw * 0.5, cy - ch * 0.5, cy + ch * 0.5) },
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform sampler2D uCalMap;
uniform vec4 uCalBounds; // zMin, zMax, yMin, yMax`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    if (wNormal.x > 0.2) {
      // Viewing left wall from inside room (+x -> -x): +z is left, -z is right; +y is top.
      float cu = clamp((uCalBounds.y - wRoom.z) / (uCalBounds.y - uCalBounds.x), 0.002, 0.998);
      float cv = clamp((uCalBounds.w - wRoom.y) / (uCalBounds.w - uCalBounds.z), 0.002, 0.998);
      // Small metallic nail/tack at top center
      float nailD = length(vec2(cu - 0.5, (cv - 0.03) * 1.6));
      if (nailD < 0.032) {
        diffuseColor.rgb = vec3(0.28, 0.26, 0.24);
      } else {
        diffuseColor.rgb = texture2D(uCalMap, vec2(cu, cv)).rgb;
      }
    } else {
      diffuseColor.rgb = vec3(0.66, 0.62, 0.56);
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = 0.82;`,
      );
  };
  material.customProgramCacheKey = () => "world.room.calendar.baked.v1";
  return material;
};

/**
 * Vintage tabletop radio on the left keg/crate stack (V1):
 * brushed silver/chrome slatted speaker grille over dark acoustic cloth, crisp dark tuning
 * dial band with fine scale markings and tuner needle, dark charcoal knobs with chrome rings,
 * warm brushed silver-taupe front faceplate, warm walnut-grey cabinet sides, dark leather
 * carrying handle, and brushed chrome telescoping aerial.
 * Specular highlight scales strictly with lampLevel (zero emissive at ?lamp=0).
 */
export const radioMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const row = places.find((p) => p.id === "radio");
  const cx = row ? row.at[0] : -0.95;
  const cy = row ? row.at[1] : 0.98;
  const cz = row ? row.at[2] : -0.9;
  const rw = row ? row.size[0] : 0.26;
  const rh = row ? row.size[1] : 0.16;
  const rd = row ? row.size[2] : 0.08;
  // Measured front normal yaw in room.film.glb is +10.55 deg around Y.
  const yawRad = (10.55 * Math.PI) / 180;
  const extra = {
    uRadioPos: { value: new THREE.Vector3(cx, cy, cz) },
    uRadioSize: { value: new THREE.Vector3(rw, rh, rd) },
    uRadioRot: { value: new THREE.Vector2(Math.cos(yawRad), Math.sin(yawRad)) },
  };
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  Object.assign(u, extra);

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    Object.assign(shader.uniforms, extra);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uRadioPos;
uniform vec3 uRadioSize;
uniform vec2 uRadioRot; // cos(yaw), sin(yaw)`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float radioMetalMask = 0.0;
  float radioRough = 0.45;
  {
    vec3 dp = wRoom - uRadioPos;
    // Rotate into radio-local frame (-yaw around Y)
    float lx = dp.x * uRadioRot.x - dp.z * uRadioRot.y;
    float lz = dp.x * uRadioRot.y + dp.z * uRadioRot.x;
    float ly = dp.y;
    float hw = uRadioSize.x * 0.5;
    float hh = uRadioSize.y * 0.5;
    float hd = uRadioSize.z * 0.5;

    bool isAerial = ly > hh + 0.034 || (ly > hh + 0.002 && lx < -hw * 0.72);
    bool isHandle = !isAerial && ly > hh + 0.002;
    bool isFront = !isAerial && !isHandle && lz > hd - 0.005;

    if (isAerial) {
      // Brushed chrome telescoping aerial
      diffuseColor.rgb = vec3(0.68, 0.67, 0.65);
      radioMetalMask = 0.85;
      radioRough = 0.22;
    } else if (isHandle) {
      // Dark warm charcoal-walnut carrying handle
      diffuseColor.rgb = vec3(0.14, 0.11, 0.095);
      radioMetalMask = 0.12;
      radioRough = 0.52;
    } else if (isFront) {
      // Subtle horizontal brushed silver-champagne front faceplate (V1 ref layout)
      float brush = 0.93 + 0.07 * sin(ly * 360.0 + lx * 24.0);
      // 1. Wide horizontal dark tuning dial band across the upper face
      bool inDialBox = lx >= -0.114 && lx <= 0.114 && ly >= 0.022 && ly <= 0.064;
      // 2. Horizontal brushed chrome grille slats on the lower-left
      bool inGrilleBox = lx >= -0.114 && lx <= 0.018 && ly >= -0.062 && ly <= 0.008;
      // 3. Prominent round speaker / tuning dial ring on the lower-right
      vec2 ringOffset = vec2(lx - 0.072, ly + 0.027);
      float ringR = length(ringOffset);

      if (inDialBox) {
        float du = (lx + 0.114) / 0.228;
        float dv = (ly - 0.022) / 0.042;
        bool bezel = du < 0.028 || du > 0.972 || dv < 0.11 || dv > 0.89;
        if (bezel) {
          diffuseColor.rgb = vec3(0.60, 0.58, 0.54) * brush;
          radioMetalMask = 0.76;
          radioRough = 0.24;
        } else {
          // Deep charcoal dial glass with fine pale-silver frequency ticks & warm red tuner needle
          vec3 dialCol = vec3(0.026, 0.025, 0.027);
          float majorTicks = smoothstep(0.76, 0.95, sin(du * 85.0)) * smoothstep(0.24, 0.34, dv) * (1.0 - smoothstep(0.68, 0.78, dv));
          float minorTicks = smoothstep(0.72, 0.92, sin(du * 170.0)) * smoothstep(0.36, 0.44, dv) * (1.0 - smoothstep(0.58, 0.66, dv));
          dialCol = mix(dialCol, vec3(0.48, 0.44, 0.36), clamp(majorTicks * 0.78 + minorTicks * 0.42, 0.0, 1.0));
          // Horizontal tuning hairline band
          float bandLine = exp(-pow((dv - 0.50) / 0.045, 2.0));
          dialCol = mix(dialCol, vec3(0.38, 0.35, 0.30), bandLine * 0.48);
          // Warm-red vertical tuner indicator needle (pure albedo, zero emissive glow)
          float needle = exp(-pow((du - 0.62) / 0.011, 2.0)) * smoothstep(0.14, 0.22, dv) * (1.0 - smoothstep(0.80, 0.88, dv));
          dialCol = mix(dialCol, vec3(0.62, 0.14, 0.08), needle * 0.92);
          diffuseColor.rgb = dialCol;
          radioMetalMask = 0.08;
          radioRough = 0.18;
        }
      } else if (inGrilleBox) {
        // Horizontal brushed chrome grille slats (11 crisp horizontal bars over dark acoustic slots)
        float gv = (ly + 0.062) / 0.070;
        float slatPhase = fract(gv * 11.0);
        float slatBar = smoothstep(0.18, 0.30, slatPhase) * (1.0 - smoothstep(0.74, 0.86, slatPhase));
        // Subtle bevel shading across each chrome slat + shadowed left/right recessed margin
        float gu = (lx + 0.114) / 0.132;
        float marginShadow = smoothstep(0.0, 0.04, gu) * smoothstep(1.0, 0.96, gu);
        vec3 slotCol = vec3(0.046, 0.042, 0.039);
        vec3 chromeSlat = vec3(0.58, 0.55, 0.51) * brush * mix(0.84, 1.08, slatPhase);
        diffuseColor.rgb = mix(slotCol, chromeSlat * mix(0.75, 1.0, marginShadow), slatBar);
        radioMetalMask = mix(0.05, 0.74, slatBar);
        radioRough = mix(0.88, 0.26, slatBar);
      } else if (ringR < 0.0375) {
        // Prominent lower-right round speaker / knob ring (brushed chrome bezel + deep dark concave center)
        if (ringR > 0.0315) {
          // Outer brushed metallic chrome ring with subtle top-lit bevel
          float bevel = 0.86 + 0.18 * (ringOffset.y / (ringR + 1e-4));
          diffuseColor.rgb = vec3(0.60, 0.58, 0.54) * bevel;
          radioMetalMask = 0.78;
          radioRough = 0.22;
        } else if (ringR > 0.0260) {
          // Dark recessed shadow groove inside the chrome bezel
          diffuseColor.rgb = vec3(0.038, 0.035, 0.034);
          radioMetalMask = 0.10;
          radioRough = 0.78;
        } else {
          // Dark brushed gunmetal/bronze concave inner speaker/dial disc with subtle concentric rings
          float radial = ringR / 0.0260;
          float dish = 0.80 + 0.24 * (1.0 - radial) - 0.14 * (ringOffset.y / 0.0260);
          float microRings = 0.94 + 0.06 * sin(radial * 42.0);
          diffuseColor.rgb = vec3(0.14, 0.125, 0.115) * dish * microRings;
          radioMetalMask = 0.42;
          radioRough = 0.34;
        }
      } else {
        // Warm brushed silver-champagne faceplate with subtle dark recessed perimeter trim
        float edgeTrim = smoothstep(0.006, 0.0, min(hw - abs(lx), hh - abs(ly)));
        vec3 faceCol = vec3(0.46, 0.42, 0.38) * brush;
        diffuseColor.rgb = mix(faceCol, vec3(0.18, 0.15, 0.13), edgeTrim * 0.65);
        radioMetalMask = 0.36;
        radioRough = 0.35;
      }
    } else {
      // Warm wooden/grey vintage cabinet sides, top & back
      float woodGrain = 0.91 + 0.09 * sin(lz * 180.0 + ly * 45.0);
      diffuseColor.rgb = vec3(0.24, 0.19, 0.15) * woodGrain;
      radioMetalMask = 0.08;
      radioRough = 0.58;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = radioRough;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = radioMetalMask;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle brushed-chrome metallic sheen under lamp (strictly multiplied by lampLevel: zero at ?lamp=0).
  if (flagged < 0.5 && radioMetalMask > 0.25 && lampLevel > 0.001) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float spec = pow(ndh, 24.0) * 0.24 + pow(ndh, 6.0) * 0.065;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.76, 0.74, 0.72) * radioMetalMask * spec;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.radio.baked.v2";
  return material;
};
