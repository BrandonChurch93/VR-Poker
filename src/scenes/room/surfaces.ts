// Room surface & prop materials and geometry refinements for room-004 through room-009.
// Every material wraps worldMaterial() so it inherits the shared baked light map (or live lights),
// ACES tone mapping, and the `standins` diagnostic flag without modifying config/look.json or src/world/.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { lampDomeInsideY } from "./lamp";
import { beads, door, fan, lamp, neon, places, shelf, shell, wallRelief } from "./layout";

/**
 * room-006: Olive-ochre plaster walls (warm ochre near the lamp, grey-olive away from it),
 * cool grey-olive lower dado band, and soft warm-ochre-taupe peeled plaster patches without
 * peach bias or harsh dark gray blotches under Join 37's G3 working grade.
 * Pass 6 softens peel-patch contrast with warmer ochre-taupe exposed plaster, feathered edges,
 * and gentle multi-scale vertical age/damp streaking at neutral mean luminance (within +/- 1 L* of Pass 4/5).
 * Pass 7 adds gentle architectural corner AO along vertical wall-to-wall intersections
 * (xLeft/xRight meeting zBack/zOutside) and soft lower-wall scuff/age patina above the baseboard,
 * strictly modulated with surface albedo (zero self-emission under ?lamp=0).
 * Pass 8 adds subtle, purely albedo-modulated contact AO behind the wall-mounted bottle shelf,
 * wall calendar, and wall phone (+ coiled cord) so each prop sits grounded on the plaster walls.
 */
export const wallsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plaster", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Compensate for Join 37 G3 grade [1.13, 0.93, 0.93] + warm lamp #ffe6c2 so upper wall
  // lands on V1's warm olive-ochre (Lab ~ 56.5, 8.5, 23.6) rather than peach (a ~ 18).
  material.color.set("#c8c0b5");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  // Soft warm ochre-taupe exposed plaster under peel (closer to wall luma, avoids dark gray blotches).
  (u.wColourB.value as THREE.Color).set("#b8ac9a");
  // Grey-olive lower dado coat (replaces mauve-pink #938182).
  (u.wBand.value as THREE.Color).set("#7a8272");
  // Reduce blotchy low-frequency stain (0.25 -> 0.11) while keeping band height/softness.
  const stain = u.wStain.value as THREE.Vector4;
  stain.y = 0.11;
  // Gentler cavity darkening so recessed peel patches read soft & weathered rather than dark gray.
  const detail = u.wDetail.value as THREE.Vector4;
  detail.z = 0.11;

  const calRow = places.find((p) => p.id === "calendar");
  const phoneRow = places.find((p) => p.id === "phone");
  const cordRow = places.find((p) => p.id === "phone.cord");
  const brk1Row = places.find((p) => p.id === "shelf.bracket.1");
  const brk2Row = places.find((p) => p.id === "shelf.bracket.2");

  const extra = {
    uWallGeom: { value: new THREE.Vector4(wallRelief.baseboardHigh, shell.ceiling, shell.zBack, 0) },
    uWallBounds: { value: new THREE.Vector4(shell.xLeft, shell.xRight, shell.zBack, shell.zOutside) },
    // Wall-mounted prop contact AO footprints (layout.ts room-space coordinates):
    uShelfContact: { value: new THREE.Vector4(shelf.z, shelf.y, shelf.length * 0.5, 0.015) },
    uShelfBrackets: {
      value: new THREE.Vector4(
        brk1Row ? brk1Row.at[2] : shelf.z - 0.25,
        brk2Row ? brk2Row.at[2] : shelf.z + 0.25,
        brk1Row ? brk1Row.at[1] : shelf.y - 0.08,
        brk1Row ? brk1Row.size[1] * 0.5 : 0.07,
      ),
    },
    uCalContact: {
      value: new THREE.Vector4(
        calRow ? calRow.at[2] : -0.33,
        calRow ? calRow.at[1] : 1.15,
        calRow ? calRow.size[2] * 0.5 : 0.13,
        calRow ? calRow.size[1] * 0.5 : 0.21,
      ),
    },
    uPhoneContact: {
      value: new THREE.Vector4(
        phoneRow ? phoneRow.at[0] : 1.64,
        phoneRow ? phoneRow.at[1] : 1.53,
        phoneRow ? phoneRow.size[0] * 0.5 : 0.175,
        phoneRow ? phoneRow.size[1] * 0.5 : 0.185,
      ),
    },
    uPhoneCordContact: {
      value: new THREE.Vector4(
        cordRow ? cordRow.at[0] : 1.6,
        cordRow ? cordRow.at[1] : 1.11,
        cordRow ? cordRow.size[0] * 0.5 : 0.015,
        cordRow ? cordRow.size[1] * 0.5 : 0.24,
      ),
    },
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
uniform vec4 uWallGeom; // baseboardHigh, ceilingY, zBack, unused
uniform vec4 uWallBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uShelfContact; // zCenter, yCenter, halfLenZ, halfThickY
uniform vec4 uShelfBrackets; // brk1Z, brk2Z, brkY, brkHalfH
uniform vec4 uCalContact; // zCenter, yCenter, halfW_Z, halfH_Y
uniform vec4 uPhoneContact; // xCenter, yCenter, halfW_X, halfH_Y
uniform vec4 uPhoneCordContact; // xCenter, yCenter, halfW_X, halfH_Y`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float wallBaseboardMask = 0.0;
  float wallBaseboardCap = 0.0;
  float wallCeilBeamMask = 0.0;
  {
    float bbH = uWallGeom.x;
    float ceilY = uWallGeom.y;
    float zBack = uWallGeom.z;
    // Wall-plane coordinates for organic plaster trowel patina & subtle vertical aging
    float wallU = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
    float wallV = wRoom.y;
    // Zero-mean multi-scale plaster micro-mottling (keeps average room luminance unchanged)
    float mottle1 = sin(wallU * 4.7 + sin(wallV * 3.1) * 1.4) * cos(wallV * 5.3 - wallU * 2.2);
    float mottle2 = sin(wallU * 17.3 - wallV * 13.7) * cos(wallV * 19.1 + wallU * 11.3);
    float patina = 1.0 + 0.036 * mottle1 + 0.020 * mottle2;
    float isVertWall = 1.0 - smoothstep(0.6, 0.9, abs(wNormal.y));
    float inMainRoom = step(zBack - 0.03, wRoom.z);
    // Architectural corner AO along vertical wall-to-wall intersections (xLeft/xRight meeting zBack/zOutside)
    float distZ = min(abs(wRoom.z - uWallBounds.z), abs(wRoom.z - uWallBounds.w));
    float distX = min(abs(wRoom.x - uWallBounds.x), abs(wRoom.x - uWallBounds.y));
    float isSideWall = smoothstep(0.35, 0.65, abs(wNormal.x));
    float cornerDist = mix(distX, distZ, isSideWall);
    float cornerMask = isVertWall * inMainRoom;
    float cornerTight = pow(1.0 - smoothstep(0.0, 0.22, cornerDist), 1.6);
    float cornerBroadSide = pow(1.0 - smoothstep(0.0, 1.45, cornerDist), 1.35);
    float cornerBroadBack = pow(1.0 - smoothstep(0.0, 0.85, cornerDist), 1.6);
    float cornerAO = cornerMask * (0.19 * cornerTight + mix(0.045 * cornerBroadBack, 0.26 * cornerBroadSide, isSideWall));
    // Gentle mid-wall tonal lift away from corners to preserve broad corner-to-center falloff & mean luminance
    float centerLift = cornerMask * smoothstep(0.35, 1.45, cornerDist) * 0.042;
    // Gentle multi-scale vertical age/damp/smoke streaking descending on upper/mid walls (matches V2 ref)
    float streakBroad = 0.5 + 0.5 * sin(wallU * 3.1 + sin(wallU * 1.3) * 1.4 + wallV * 0.45);
    float streakMed = sin(wallU * 8.4 + sin(wallU * 2.5) * 1.8 + wallV * 0.30);
    float streakFine = sin(wallU * 16.5 - sin(wallU * 4.1) * 1.3 + wallV * 0.55);
    float vertTaper = smoothstep(0.32, 1.85, wallV) * (1.0 - 0.25 * smoothstep(ceilY - 0.16, ceilY, wallV));
    float streakMask = isVertWall * vertTaper * (
      0.42 * smoothstep(0.38, 0.92, streakBroad)
      + 0.38 * smoothstep(0.35, 0.95, streakMed)
      + 0.20 * smoothstep(0.45, 0.96, streakFine)
    );
    // Soft lower-wall scuffing & warm age patina rising gently above baseboard molding (bbH..0.95 m)
    float lowerZone = cornerMask * smoothstep(bbH - 0.005, bbH + 0.018, wallV) * (1.0 - smoothstep(bbH + 0.06, 0.95, wallV));
    float scuffBroad = 0.5 + 0.5 * sin(wallU * 5.2 + sin(wallV * 6.5) * 1.1) * cos(wallU * 2.9 - wallV * 4.2);
    float scuffFine = 0.5 + 0.5 * sin(wallU * 23.0 + wallV * 14.0) * cos(wallU * 7.5 - wallV * 19.0);
    float lowerScuff = lowerZone * (0.48 * smoothstep(0.32, 0.88, scuffBroad) + 0.52 * smoothstep(0.50, 0.92, scuffFine));
    float lowerPatinaGrad = cornerMask * smoothstep(bbH - 0.005, bbH + 0.015, wallV) * pow(1.0 - smoothstep(bbH, 0.72, wallV), 1.5);
    // Softly feathered plaster peel rim & subtle recessed edge (no harsh dark gray cutout)
    float peelEdge = exp(-pow((wTone - 0.48) / 0.17, 2.0)) * isVertWall;
    float peelShadow = exp(-pow((wTone - 0.64) / 0.17, 2.0)) * isVertWall;
    float peelCore = smoothstep(0.22, 0.88, wTone) * isVertWall;
    // Subtle contact shadow immediately above baseboard & crown shadow at ceiling junction (y > ceilY - 0.075)
    float aboveBbShadow = smoothstep(bbH - 0.002, bbH + 0.008, wallV) * (1.0 - smoothstep(bbH + 0.008, bbH + 0.042, wallV)) * step(zBack - 0.015, wRoom.z);
    float crownShadow = smoothstep(ceilY - 0.075, ceilY - 0.004, wallV) * (1.0 - smoothstep(0.50, 0.80, abs(wNormal.y)));
    diffuseColor.rgb *= patina * (1.0 + centerLift - 0.085 * lowerScuff - 0.032 * peelShadow - 0.14 * aboveBbShadow - 0.16 * crownShadow);
    // Architectural corner AO & soft lower-wall age patina (warm umber-ochre shadow undertone, pure albedo modulation)
    diffuseColor.rgb *= vec3(1.0 - cornerAO * 0.95, 1.0 - cornerAO * 1.00, 1.0 - cornerAO * 1.06);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.89, 0.86, 0.81), lowerPatinaGrad);
    // Pass 8: Soft, purely albedo-modulated contact AO behind wall-mounted shelf, calendar, and wall phone (+ cord)
    float propAO = 0.0;
    float isLeftWall = smoothstep(0.55, 0.85, wNormal.x) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.x - uWallBounds.x)));
    if (isLeftWall > 0.001) {
      vec2 dBoard = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - uShelfContact.y)) - uShelfContact.zw, 0.0);
      float boardTight = exp(-pow(length(dBoard) / 0.038, 1.5)) * 0.24;
      float underZ = 1.0 - smoothstep(uShelfContact.z - 0.02, uShelfContact.z + 0.06, abs(wRoom.z - uShelfContact.x));
      float belowBoard = uShelfContact.y - uShelfContact.w - wRoom.y;
      float boardUnder = underZ * smoothstep(-0.015, 0.012, belowBoard) * exp(-pow(max(belowBoard, 0.0) / 0.115, 1.45)) * 0.22;
      vec2 dB1 = max(abs(vec2(wRoom.z - uShelfBrackets.x, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      vec2 dB2 = max(abs(vec2(wRoom.z - uShelfBrackets.y, wRoom.y - uShelfBrackets.z)) - vec2(0.018, uShelfBrackets.w), 0.0);
      float brkAO = (exp(-pow(length(dB1) / 0.042, 1.5)) + exp(-pow(length(dB2) / 0.042, 1.5))) * 0.18;
      vec2 dBot = max(abs(vec2(wRoom.z - uShelfContact.x, wRoom.y - (uShelfContact.y + 0.135))) - vec2(uShelfContact.z - 0.04, 0.11), 0.0);
      float bottlesAO = exp(-pow(length(dBot) / 0.075, 1.6)) * 0.085;
      vec2 dCal = max(abs(vec2(wRoom.z - uCalContact.x, wRoom.y - uCalContact.y)) - uCalContact.zw, 0.0);
      float calTight = exp(-pow(length(dCal) / 0.026, 1.6)) * 0.19;
      vec2 dCalDrop = max(abs(vec2(wRoom.z - (uCalContact.x - 0.008), wRoom.y - (uCalContact.y - 0.016))) - uCalContact.zw, 0.0);
      float calDrop = exp(-pow(length(dCalDrop) / 0.048, 1.5)) * 0.12;
      propAO = max(propAO, isLeftWall * clamp(boardTight + boardUnder + brkAO + bottlesAO + calTight + calDrop, 0.0, 0.40));
    }
    float isBackWall = smoothstep(0.55, 0.85, wNormal.z) * (1.0 - smoothstep(0.03, 0.12, abs(wRoom.z - uWallBounds.z)));
    if (isBackWall > 0.001) {
      vec2 dPhone = max(abs(vec2(wRoom.x - uPhoneContact.x, wRoom.y - uPhoneContact.y)) - uPhoneContact.zw, 0.0);
      float phoneTight = exp(-pow(length(dPhone) / 0.040, 1.5)) * 0.23;
      vec2 dPhoneDrop = max(abs(vec2(wRoom.x - (uPhoneContact.x + 0.020), wRoom.y - (uPhoneContact.y - 0.022))) - uPhoneContact.zw, 0.0);
      float phoneDrop = exp(-pow(length(dPhoneDrop) / 0.068, 1.5)) * 0.17;
      vec2 dCord = max(abs(vec2(wRoom.x - (uPhoneCordContact.x + 0.010), wRoom.y - uPhoneCordContact.y)) - uPhoneCordContact.zw, 0.0);
      float cordAO = exp(-pow(length(dCord) / 0.032, 1.5)) * 0.12;
      propAO = max(propAO, isBackWall * clamp(phoneTight + phoneDrop + cordAO, 0.0, 0.40));
    }
    diffuseColor.rgb *= vec3(1.0 - propAO * 0.94, 1.0 - propAO * 1.00, 1.0 - propAO * 1.08);
    // Warm umber-ochre vertical age/damp streaking (neutral-centered around Pass 4/5 upper-wall mean luminance)
    diffuseColor.rgb *= mix(vec3(1.042, 1.038, 1.032), vec3(0.945, 0.925, 0.885), streakMask * 0.82);
    // Softly feather peel rim & warm the exposed under-plaster slightly toward ochre-taupe
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 1.03, 0.97) + vec3(0.006, 0.005, 0.003), peelCore * 0.30);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.07 + vec3(0.011, 0.009, 0.006), peelEdge * 0.18);

    // Baseboard molding along back & side walls (weathered dark walnut trim with ogee cap & shoe molding)
    wallBaseboardMask = (1.0 - smoothstep(bbH - 0.002, bbH + 0.007, wallV)) * step(zBack - 0.015, wRoom.z);
    if (wallBaseboardMask > 0.001) {
      float bbV = clamp(wallV / max(bbH, 0.05), 0.0, 1.0);
      float segIdx = floor((wallU + 4.0) / 1.18);
      float segHash = fract(sin(segIdx * 73.1 + 19.7) * 43758.5453);
      float grain = 0.88 + 0.12 * sin(bbV * 58.0 + sin(wallU * 3.8 + segHash * 6.28) * 1.5);
      float fineGrain = 0.95 + 0.05 * sin(bbV * 145.0 + wallU * 7.0);
      // Moulded baseboard profile: upper ogee cap lip (0.86..0.97), shadow cove (0.76..0.85), shoe molding (0.04..0.18)
      float topCrevice = smoothstep(0.94, 1.0, bbV);
      float capLip = exp(-pow((bbV - 0.90) / 0.055, 2.0));
      float capCove = exp(-pow((bbV - 0.79) / 0.042, 2.0));
      float shoeRidge = exp(-pow((bbV - 0.13) / 0.048, 2.0));
      float floorAO = 1.0 - smoothstep(0.0, 0.075, bbV);
      // Subtle vertical miter/butt joint seam between baseboard lengths
      float jointU = fract((wallU + 4.0) / 1.18);
      float jointEdge = min(jointU, 1.0 - jointU);
      float jointSeam = 1.0 - smoothstep(0.003, 0.011, jointEdge);
      float profile = 1.0 + 0.22 * capLip + 0.12 * shoeRidge - 0.34 * capCove - 0.30 * topCrevice - 0.32 * floorAO - 0.26 * jointSeam;
      float scuff = smoothstep(0.55, 0.95, sin(wallU * 19.0 + bbV * 11.0) * cos(wallU * 6.5 - bbV * 14.0)) * (1.0 - smoothstep(0.18, 0.55, bbV));
      vec3 bbWood = vec3(0.145, 0.092, 0.060) * mix(0.88, 1.10, segHash) * grain * fineGrain * profile;
      bbWood = mix(bbWood, bbWood * 1.18 + vec3(0.012, 0.008, 0.004), scuff * 0.28);
      diffuseColor.rgb = mix(diffuseColor.rgb, bbWood, wallBaseboardMask);
      wallBaseboardCap = wallBaseboardMask * clamp(capLip + 0.7 * shoeRidge, 0.0, 1.0);
    }

    // Ceiling plaster patina & weathered timber cross-beams (ceiling faces down: wNormal.y < -0.55)
    float ceilMask = smoothstep(-0.55, -0.82, wNormal.y) * smoothstep(ceilY - 0.18, ceilY - 0.05, wallV) * step(zBack - 0.05, wRoom.z);
    if (ceilMask > 0.001) {
      float cMottle1 = sin(wRoom.x * 3.9 + sin(wRoom.z * 3.3) * 1.5) * cos(wRoom.z * 4.5 - wRoom.x * 2.1);
      float cMottle2 = sin(wRoom.x * 15.7 - wRoom.z * 12.3) * cos(wRoom.z * 17.1 + wRoom.x * 9.7);
      float cPatina = 1.0 + 0.045 * cMottle1 + 0.025 * cMottle2;
      // Subtle hairline ceiling plaster crack & water-ring stain
      float ringD = length(wRoom.xz - vec2(0.55, -1.05));
      float waterRing = exp(-pow((ringD - 0.42) / 0.045, 2.0)) * 0.08;
      vec3 ceilPlaster = diffuseColor.rgb * cPatina * (1.0 - waterRing);
      // Weathered dark-timber cross-beams spanning x at z = -1.65, -0.55, 0.55, 1.65 (pitch 1.10 m)
      float beamDist = abs(fract((wRoom.z + 2.20) / 1.10) - 0.5) * 1.10;
      float beamMask = 1.0 - smoothstep(0.058, 0.072, beamDist);
      float beamEdgeGroove = exp(-pow((beamDist - 0.068) / 0.010, 2.0));
      float beamAO = smoothstep(0.068, 0.095, beamDist) * (1.0 - smoothstep(0.095, 0.19, beamDist));
      float bGrain = 0.88 + 0.12 * sin(beamDist * 190.0 + sin(wRoom.x * 4.2) * 1.6);
      vec3 beamWood = vec3(0.15, 0.10, 0.068) * bGrain * (1.0 - 0.25 * beamEdgeGroove);
      vec3 ceilCol = mix(ceilPlaster * (1.0 - 0.18 * beamAO), beamWood, beamMask);
      diffuseColor.rgb = mix(diffuseColor.rgb, ceilCol, ceilMask);
      wallCeilBeamMask = ceilMask * beamMask;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.44, wallBaseboardMask);
  roughnessFactor = mix(roughnessFactor, 0.62, wallCeilBeamMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle satin wood sheen on baseboard cap/shoe molding strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && wallBaseboardMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float bbSpec = (pow(ndh, 20.0) * 0.085 + pow(ndh, 6.0) * 0.03) * (0.35 + 0.65 * wallBaseboardCap);
    float fresnel = pow(1.0 - ndv, 3.0) * 0.025 * wallBaseboardCap;
    reflectedLight.directSpecular += lampLevel * uLampColour * vec3(0.66, 0.45, 0.28) * wallBaseboardMask * (bbSpec + fresnel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.walls.baked.v6";
  return material;
};

/**
 * Wooden floorboard planks running along z beside the left wall (V3/V2):
 * warm worn dark-oak varnish, uneven plank widths with dark recessed longitudinal grooves,
 * staggered cross-board end-joints, per-plank tonal variation, lengthwise wood grain,
 * and subtle worn-varnish sheen strictly scaled by lampLevel (zero at ?lamp=0).
 * Pass 9 folds soft, strictly albedo-modulated floor contact AO along the room wall/baseboard
 * perimeter and under the standing back-left/back-right crates and beer kegs (zero extra draw calls,
 * zero self-emission at ?lamp=0).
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

  // M163 8(c): layout.ts is the sole source of truth for floor footprints; fail loudly if an id is missing.
  const crateFootprint = (id: string) => {
    const row = places.find((p) => p.id === id);
    if (!row) throw new Error(`room: missing layout place "${id}" for floor crate footprint`);
    return new THREE.Vector4(row.at[0], row.at[2], row.size[0] * 0.5, row.size[2] * 0.5);
  };
  const kegFootprint = (id: string) => {
    const row = places.find((p) => p.id === id);
    if (!row) throw new Error(`room: missing layout place "${id}" for floor keg footprint`);
    return new THREE.Vector4(row.at[0], row.at[2], row.size[0] * 0.5, 0);
  };

  const extra = {
    // Room shell XZ inner bounds & doorway opening (layout.ts room-space coordinates):
    uFloorBounds: { value: new THREE.Vector4(shell.xLeft, shell.xRight, shell.zBack, shell.zOutside) },
    uFloorDoor: { value: new THREE.Vector4(door.x, door.width * 0.5, shell.zBack, 0) },
    // Standing floor-crate XZ footprints: (centerX, centerZ, halfW_X, halfD_Z)
    uCrateBack1: { value: crateFootprint("crates.back.1.1") },
    uCrateBack2: { value: crateFootprint("crates.back.2.1") },
    uCrateBack3: { value: crateFootprint("crates.back.3.1") },
    uCrateRight1: { value: crateFootprint("crates.right.1.1") },
    uCrateRight2: { value: crateFootprint("crates.right.2.1") },
    // Standing floor-keg XZ footprints: (centerX, centerZ, radius, unused)
    uKegBackLeft: { value: kegFootprint("kegs.back.left.1") },
    uKegBackRight: { value: kegFootprint("kegs.back.right.1") },
    uKegRight: { value: kegFootprint("kegs.right.1") },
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
uniform vec4 uFloorBounds; // xLeft, xRight, zBack, zOutside
uniform vec4 uFloorDoor; // doorX, doorHalfW, zBack, unused
uniform vec4 uCrateBack1; // cx, cz, hx, hz
uniform vec4 uCrateBack2;
uniform vec4 uCrateBack3;
uniform vec4 uCrateRight1;
uniform vec4 uCrateRight2;
uniform vec4 uKegBackLeft; // cx, cz, radius, unused
uniform vec4 uKegBackRight;
uniform vec4 uKegRight;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float floorGrooveMask = 0.0;
  float floorVarnishMask = 0.0;
  float floorContactAO = 0.0;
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
    // Pass 9: Soft, strictly albedo-modulated floor contact AO along wall/baseboard perimeter & under standing crates/kegs
    float isFloorTop = smoothstep(0.5, 0.85, wNormal.y);
    if (isFloorTop > 0.001) {
      float inRoomZ = smoothstep(uFloorBounds.z - 0.04, uFloorBounds.z + 0.04, wRoom.z);
      float dLeft = max(wRoom.x - uFloorBounds.x, 0.0);
      float dRight = max(uFloorBounds.y - wRoom.x, 0.0);
      float dBack = max(wRoom.z - uFloorBounds.z, 0.0);
      float dOutside = max(uFloorBounds.w - wRoom.z, 0.0);
      float notDoorway = smoothstep(uFloorDoor.y - 0.03, uFloorDoor.y + 0.05, abs(wRoom.x - uFloorDoor.x));
      float aoLeft = inRoomZ * (exp(-pow(dLeft / 0.062, 1.45)) * 0.25 + exp(-pow(dLeft / 0.175, 1.5)) * 0.10);
      float aoRight = inRoomZ * (exp(-pow(dRight / 0.062, 1.45)) * 0.25 + exp(-pow(dRight / 0.175, 1.5)) * 0.10);
      float aoBack = inRoomZ * notDoorway * (exp(-pow(dBack / 0.062, 1.45)) * 0.24 + exp(-pow(dBack / 0.175, 1.5)) * 0.09);
      float aoOutside = inRoomZ * (exp(-pow(dOutside / 0.062, 1.45)) * 0.22 + exp(-pow(dOutside / 0.175, 1.5)) * 0.08);
      float perimAO = clamp(1.0 - (1.0 - aoLeft) * (1.0 - aoRight) * (1.0 - aoBack) * (1.0 - aoOutside), 0.0, 0.42);

      float crateAO = 0.0;
      vec2 dC;
      float distC;
      dC = max(abs(wRoom.xz - uCrateBack1.xy) - uCrateBack1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack2.xy) - uCrateBack2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateBack3.xy) - uCrateBack3.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);
      dC = max(abs(wRoom.xz - uCrateRight1.xy) - uCrateRight1.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.058, 1.45)) * 0.36 + exp(-pow(distC / 0.175, 1.5)) * 0.15);
      dC = max(abs(wRoom.xz - uCrateRight2.xy) - uCrateRight2.zw, 0.0);
      distC = length(dC);
      crateAO = max(crateAO, exp(-pow(distC / 0.055, 1.45)) * 0.34 + exp(-pow(distC / 0.165, 1.5)) * 0.14);

      float kegAO = 0.0;
      float distK;
      distK = max(length(wRoom.xz - uKegBackLeft.xy) - uKegBackLeft.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegBackRight.xy) - uKegBackRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.052, 1.45)) * 0.32 + exp(-pow(distK / 0.155, 1.5)) * 0.13);
      distK = max(length(wRoom.xz - uKegRight.xy) - uKegRight.z, 0.0);
      kegAO = max(kegAO, exp(-pow(distK / 0.055, 1.45)) * 0.34 + exp(-pow(distK / 0.165, 1.5)) * 0.14);

      float propFloorAO = clamp(1.0 - (1.0 - clamp(crateAO, 0.0, 0.48)) * (1.0 - clamp(kegAO, 0.0, 0.45)), 0.0, 0.50);
      floorContactAO = isFloorTop * clamp(1.0 - (1.0 - perimAO) * (1.0 - propFloorAO), 0.0, 0.58);
    }
    diffuseColor.rgb *= vec3(1.0 - floorContactAO * 0.94, 1.0 - floorContactAO * 1.00, 1.0 - floorContactAO * 1.08);
    floorVarnishMask *= (1.0 - floorContactAO * 0.85);
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(clamp(roughnessFactor - 0.10 * floorVarnishMask + 0.12 * floorContactAO, 0.30, 0.82), 0.92, floorGrooveMask);`,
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
  material.customProgramCacheKey = () => "world.room.floor.baked.v2";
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
  // M165 Point 6 + M163 1(c): weathered warm-brown timber desaturated toward V1 chroma (~25-28 vs prior 34-44)
  // while keeping B1/B2/B3 median L* comfortably inside M163 1(c)'s two-sided gate.
  material.color.set("#cca690");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#a3826e");
  (u.wRough.value as THREE.Vector2).set(0.60, 0.84);
  (u.wStain.value as THREE.Vector4).y = 0.06;
  (u.wDetail.value as THREE.Vector4).z = 0.20;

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
      // Crate lid: parallel boards running along x with soft recessed plank shadows & wood grain
      float lidPitch = 0.112;
      float lidIdx = floor(wRoom.z / lidPitch);
      float lidU = fract(wRoom.z / lidPitch);
      float edge = min(lidU, 1.0 - lidU);
      crateSeamMask = 1.0 - smoothstep(0.012, 0.085, edge);
      float h = fract(sin(lidIdx * 91.7 + 17.3) * 43758.5453);
      float grain = 0.90 + 0.10 * sin(lidU * 38.0 + sin(wRoom.x * 5.5 + h * 6.28) * 1.7);
      float plankTone = mix(0.88, 1.08, h);
      diffuseColor.rgb = mix(diffuseColor.rgb * plankTone * grain, diffuseColor.rgb * 0.56, crateSeamMask * 0.62);
    } else {
      // Side face of stacked crates: outer corner framing slats + horizontal infill planks
      float along = abs(wNormal.x) > 0.5 ? wRoom.z : wRoom.x;
      float crateW = 0.445;
      // Front-left column crates are 0.37 m tall; rear/right columns are ~0.56 m tall
      float crateH = (wRoom.x < -0.75 && wRoom.z > -1.35) ? 0.37 : 0.56;
      float uCrate = fract((along + 2.0) / crateW);
      float vCrate = fract(max(wRoom.y, 0.0) / crateH);
      float cRow = floor(max(wRoom.y, 0.0) / crateH);
      float cCol = floor((along + 2.0) / crateW);

      // Vertical corner framing battens & top/bottom horizontal rails (0.12 of crate width/height)
      float edgeU = min(uCrate, 1.0 - uCrate);
      float edgeV = min(vCrate, 1.0 - vCrate);
      bool isVertSlat = edgeU < 0.12;
      bool isHorizRail = !isVertSlat && edgeV < 0.12;
      // Soft shadow groove where the recessed infill planks meet the outer framing battens (M165 Point 6)
      float innerFrameGroove =
        (exp(-pow((edgeU - 0.12) / 0.026, 2.0)) * step(0.11, edgeV) * 0.72) +
        (exp(-pow((edgeV - 0.12) / 0.026, 2.0)) * step(0.11, edgeU) * 0.72);
      // Soft shadow seam between stacked crates
      float stackSeam = 1.0 - smoothstep(0.006, 0.038, edgeV);

      if (isVertSlat) {
        // Vertical corner batten with lengthwise vertical wood grain & worn outer edge
        float h = fract(sin((cCol * 37.1 + cRow * 11.7) * 12.9898) * 43758.5453);
        float vGrain = 0.90 + 0.10 * sin(uCrate * 165.0 + sin(wRoom.y * 6.0 + h * 6.28) * 1.4);
        float outerWear = smoothstep(0.045, 0.006, edgeU);
        float nailDist = min(
          length(vec2(edgeU - 0.06, vCrate - 0.06)),
          length(vec2(edgeU - 0.06, (1.0 - vCrate) - 0.06))
        );
        float nail = 1.0 - smoothstep(0.010, 0.020, nailDist);
        vec3 slatCol = diffuseColor.rgb * mix(0.93, 1.07, h) * vGrain;
        slatCol = mix(slatCol, slatCol * 1.12 + vec3(0.010, 0.008, 0.006), outerWear * 0.28);
        slatCol = mix(slatCol, slatCol * 0.42, nail * 0.55);
        diffuseColor.rgb = mix(slatCol, slatCol * 0.54, stackSeam * 0.65);
        crateSeamMask = stackSeam;
      } else if (isHorizRail) {
        // Horizontal top/bottom crate frame rail
        float h = fract(sin((cCol * 53.3 + cRow * 29.1) * 12.9898) * 43758.5453);
        float hGrain = 0.90 + 0.10 * sin(vCrate * 165.0 + sin(along * 6.5 + h * 6.28) * 1.5);
        vec3 railCol = diffuseColor.rgb * mix(0.92, 1.06, h) * hGrain;
        diffuseColor.rgb = mix(railCol, railCol * 0.54, stackSeam * 0.65);
        crateSeamMask = stackSeam;
      } else {
        // Recessed horizontal infill planks (3 planks inside the frame) with soft shadow gaps (not black slits)
        float innerV = (vCrate - 0.12) / 0.76;
        float plankF = innerV * 3.0;
        float pIdx = floor(plankF);
        float pU = fract(plankF);
        float pEdge = min(pU, 1.0 - pU);
        float plankSeam = 1.0 - smoothstep(0.020, 0.125, pEdge);
        float h = fract(sin((pIdx * 41.7 + cRow * 17.3 + cCol * 67.9) * 12.9898) * 43758.5453);
        float pTone = mix(0.91, 1.07, h);
        float pGrain = 0.91 + 0.09 * sin(pU * 34.0 + sin(along * 7.2 + h * 6.28) * 1.8);
        float bevel = mix(0.94, 1.06, smoothstep(0.15, 0.85, pU));
        vec3 plankCol = diffuseColor.rgb * pTone * pGrain * bevel;
        crateSeamMask = clamp(max(plankSeam * 0.72, innerFrameGroove * 0.85), 0.0, 1.0);
        diffuseColor.rgb = mix(plankCol, plankCol * 0.68, crateSeamMask * 0.56);
      }
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.90, crateSeamMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // M165 Point 6: soft warm-wood bounce floor inside deeply recessed plank gaps so they read as soft shadows
  // like V1 rather than black slits (strictly scaled by lampLevel, zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001) {
    vec3 softGapFloor = diffuseColor.rgb * vec3(0.068, 0.044, 0.030) * lampLevel;
    reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, softGapFloor);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.crates.baked.v3";
  return material;
};

/**
 * M163 Point 7: Shift and slightly narrow the rear tall crate column (crates.back.2) to match layout.ts
 * so ~45-58 px of bare wall separates its upper-right corner from the dartboard's lower-left edge as in V1,
 * while preserving baked lightmap UVs.
 */
export const reshapeCratesGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const oldHalfW = 0.235;
  const newHalfW = 0.21;
  const newCx = -1.03;
  const scaleX = newHalfW / oldHalfW;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Isolate crates.back.2 (rear tall column against zBack = -2.0, x in [-1.19, -0.68], z < -1.522)
    // without touching crates.back.1 (z > -1.525) or crates.back.3 (x >= -0.67, y <= 1.20).
    const isBack2 = z < -1.522 && ((y > 1.11 && x < -0.66) || x < -0.675);
    if (isBack2) {
      const oldCx = y > 1.11 ? -0.915 : -0.935;
      const nx = newCx + (x - oldCx) * scaleX;
      pos.setX(i, nx);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * M163 Point 2: Drawn door head height (~65 px in V1 instead of ~90 px) and flush outer edges
 * (zero overhang over left/right jambs, flush Z depth with jambs) while preserving baked lightmap UVs.
 */
export const DOOR_HEAD_DRAWN_HIGH = 0.112;

export const reshapeDoorGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const oldHalfW = door.width * 0.5 + door.frame + 0.02;
  const flushHalfW = door.width * 0.5 + door.frame;
  const xScale = flushHalfW / oldHalfW;
  const headBaseY = door.height - 0.002;
  const zFrontScale = 0.06 / 0.065;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    if (y > headBaseY) {
      const t = Math.max(0, Math.min(1, (y - door.height) / door.headHigh));
      y = door.height + t * DOOR_HEAD_DRAWN_HIGH;
      x = door.x + (x - door.x) * xScale;
      if (z > shell.zBack) {
        z = shell.zBack + (z - shell.zBack) * zFrontScale;
      }
      pos.setXYZ(i, x, y, z);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * M163 Point 2: Plain, flat dusty mauve-brown doorway casing (flush head, flat un-fluted jambs)
 * matching V1's dusty mauve-brown tone (L ~34.7, 31.7, 39.2) instead of dark fluted walnut.
 */
export const doorFrameMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Dusty mauve-brown albedo calibrated under warm lamp + Join 37 G3 grade to hit V1's mauve-brown Lab.
  material.color.set("#95818f");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#7b6976");
  (u.wRough.value as THREE.Vector2).set(0.68, 0.86);
  (u.wStain.value as THREE.Vector4).y = 0.06;

  const doorLeft = door.x - door.width / 2;
  const doorRight = door.x + door.width / 2;
  const extra = {
    uDoorFrame: { value: new THREE.Vector4(doorLeft, doorRight, door.height, door.frame) },
    uDoorHead: { value: new THREE.Vector3(DOOR_HEAD_DRAWN_HIGH, shell.zBack, door.x) },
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
uniform vec3 uDoorHead;  // headHigh, zBack, doorX`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  float doorRidgeMask = 0.0;
  float doorBrassMask = 0.0;
  {
    float dLeft = uDoorFrame.x;
    float dRight = uDoorFrame.y;
    float dH = uDoorFrame.z;
    float fW = uDoorFrame.w;
    float hH = uDoorHead.x;
    float zBack = uDoorHead.y;
    float dX = uDoorHead.z;
    bool isThreshold = wRoom.y < 0.04;
    if (isThreshold) {
      // Worn doorway threshold under the beaded curtain with center foot-traffic wear & brass scuff lip
      float centerWear = exp(-pow((wRoom.x - dX) / 0.28, 2.0));
      float tGrain = 0.88 + 0.12 * sin(wRoom.z * 95.0 + sin(wRoom.x * 5.0) * 1.4);
      vec3 oakBase = diffuseColor.rgb * 0.55 * mix(0.76, 1.08, centerWear) * tGrain;
      doorBrassMask = smoothstep(zBack - 0.025, zBack - 0.008, wRoom.z) * (1.0 - smoothstep(zBack + 0.018, zBack + 0.032, wRoom.z)) * smoothstep(0.45, 0.85, wNormal.y);
      float brassScuff = 0.86 + 0.14 * sin(wRoom.x * 38.0 + wRoom.z * 55.0);
      vec3 brassCol = vec3(0.42, 0.30, 0.14) * brassScuff;
      diffuseColor.rgb = mix(oakBase, brassCol, doorBrassMask * 0.90);
      doorRidgeMask = centerWear * 0.4;
    } else {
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
      // Plain, flat casing boards (M163 Point 2): subtle inner opening shade & faint miter join, no flutes/grooves.
      float innerShade = 1.0 - 0.08 * smoothstep(0.08, 0.0, u);
      float outerShade = 1.0 - 0.06 * smoothstep(0.92, 1.0, u);
      float miterLine = 0.0;
      if (wRoom.y >= dH - 0.012 && wRoom.y <= dH + hH + 0.012) {
        float dy = wRoom.y - dH;
        float dxL = dLeft - wRoom.x;
        float dxR = wRoom.x - dRight;
        if (dxL > -0.005 && dxL < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxL * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
        if (dxR > -0.005 && dxR < fW + 0.005) {
          miterLine = max(miterLine, exp(-pow((dy - dxR * (hH / max(fW, 0.02))) / 0.0035, 2.0)));
        }
      }
      // Fine subtle wood grain along board length (flat matte finish)
      float grain1 = sin(u * 42.0 + sin(along * 5.0) * 1.2);
      float grain2 = sin(u * 105.0 + along * 8.0);
      float grain = 0.96 + 0.028 * grain1 + 0.012 * grain2;
      // Gentle recess darkening on the inner door stop behind the jamb plane
      float recess = wRoom.z < zBack + 0.005 ? 0.78 : 1.0;
      diffuseColor.rgb = diffuseColor.rgb * innerShade * outerShade * grain * recess * (1.0 - 0.16 * miterLine);
      doorRidgeMask = 0.0;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(0.80, 0.30, doorBrassMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.78, doorBrassMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Subtle brass threshold glint strictly scaled by lampLevel (zero at ?lamp=0); casing stays matte flat.
  if (flagged < 0.5 && lampLevel > 0.001 && doorBrassMask > 0.05) {
    vec3 nW = normalize(wNormal);
    vec3 toCamW = normalize(cameraPosition - wRoom);
    vec3 toLampW = normalize(uBulb - wRoom);
    vec3 halfW = normalize(toLampW + toCamW);
    float ndh = max(dot(nW, halfW), 0.0);
    float ndv = max(dot(nW, toCamW), 0.0);
    float brassSpec = (pow(ndh, 28.0) * 0.24 + pow(1.0 - ndv, 3.0) * 0.06) * doorBrassMask;
    reflectedLight.directSpecular += lampLevel * uLampColour * (vec3(0.85, 0.66, 0.34) * brassSpec);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.door.baked.v3";
  return material;
};

/**
 * M163 Point 7: Narrow back-left/back-right keg stacks to V1 width (~182 px top keg vs prior ~229 px)
 * and sculpt raised rolling ribs and stepped chimes radially on all kegs while preserving baked lightmap UVs.
 */
export const reshapeKegsGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const oldTallX = -0.67;
  const oldTallZ = -1.0;
  const oldLeftX = -1.04;
  const oldLeftZ = -0.89;
  const newTallX = -0.695;
  const newLeftX = -0.985;
  const rScale = 0.286 / 0.36;
  const smooth = (e0: number, e1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    let cx: number;
    let cz: number;
    let kegH: number;
    if (x > 0) {
      cx = 1.79;
      cz = -0.34;
      kegH = 0.6;
    } else {
      const dLeft = Math.hypot(x - oldLeftX, z - oldLeftZ);
      const dTall = Math.hypot(x - oldTallX, z - oldTallZ);
      kegH = 0.45;
      if (dLeft < dTall) {
        x = newLeftX + (x - oldLeftX) * rScale;
        z = oldLeftZ + (z - oldLeftZ) * rScale;
        cx = newLeftX;
        cz = oldLeftZ;
      } else {
        x = newTallX + (x - oldTallX) * rScale;
        z = oldTallZ + (z - oldTallZ) * rScale;
        cx = newTallX;
        cz = oldTallZ;
      }
    }
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 0.04) {
      const h = ((y % kegH) + kegH) % kegH / kegH;
      const rib1 = Math.exp(-Math.pow((h - 0.333) / 0.028, 2));
      const rib2 = Math.exp(-Math.pow((h - 0.667) / 0.028, 2));
      const chimeTop = smooth(0.89, 0.96, h);
      const chimeBot = smooth(0.11, 0.04, h);
      const waist = Math.exp(-Math.pow((h - 0.12) / 0.026, 2)) + Math.exp(-Math.pow((h - 0.88) / 0.026, 2));
      const dr = 0.0085 * (rib1 + rib2) + 0.006 * (chimeTop + chimeBot) - 0.003 * waist;
      const mul = (r + dr) / r;
      x = cx + dx * mul;
      z = cz + dz * mul;
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * room-009: Warm dark brushed steel beer kegs with weathered aged ochre-yellow center band,
 * sculpted rolling ribs, chime collar, and camera-facing upper-chime hand slot (M163 Point 7).
 * Pass 10 sheen gating (lampLevel > 0.001) kept strictly intact.
 */
export const kegsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("steel", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // M163 Point 7: warmer, darker pewter-bronze steel matching V1 (L 31-38, a* 16-17 vs prior L 46-49, a* 5.4-6.2).
  material.color.set("#826764");
  material.metalness = 0.48;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#624b48");
  (u.wRough.value as THREE.Vector2).set(0.24, 0.38);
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
  float kegSlotCutout = 0.0;
  float kegSlotRim = 0.0;
  float kegBrush = 1.0;
  {
    // Left/back stacks use 0.45 m tall kegs; right keg uses 0.60 m.
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    // Horizontal brushed stainless micro-grain
    kegBrush = 0.90 + 0.10 * sin(h * 145.0 + wRoom.x * 11.0 + wRoom.z * 7.0);
    // Pronounced rolling-rib troughs & specular crests (ribs at h = 1/3 and 2/3) + stepped chimes
    float ribShadow = exp(-pow((h - 0.308) / 0.018, 2.0)) + exp(-pow((h - 0.642) / 0.018, 2.0));
    float ribCrest = exp(-pow((h - 0.340) / 0.018, 2.0)) + exp(-pow((h - 0.674) / 0.018, 2.0));
    kegRibCrevice = clamp(ribShadow, 0.0, 1.0);
    float chimeStep = exp(-pow((h - 0.105) / 0.016, 2.0)) + exp(-pow((h - 0.895) / 0.016, 2.0));
    float chimeLip = smoothstep(0.065, 0.0, h) + smoothstep(0.935, 1.0, h);
    kegChime = clamp(chimeStep * 0.85 + chimeLip * 0.70, 0.0, 1.0);

    // Camera-facing upper-chime stadium hand slot (V1 detail, h around 0.922)
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    vec2 nHoriz = normalize(vec2(wNormal.x, wNormal.z) + vec2(1e-5));
    vec2 slotFace = normalize(vec2(0.24, 0.97));
    float azSin = nHoriz.x * slotFace.y - nHoriz.y * slotFace.x;
    float azCos = dot(nHoriz, slotFace);
    if (sideFace > 0.35 && azCos > 0.65 && h > 0.82 && h < 0.985) {
      // Stadium SDF in (angular offset, vertical h offset)
      vec2 sp = vec2(azSin, (h - 0.918) * 3.8);
      vec2 q = abs(sp) - vec2(0.18, 0.045);
      float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
      kegSlotCutout = 1.0 - smoothstep(-0.012, 0.012, sd);
      kegSlotRim = smoothstep(-0.010, 0.014, sd) * (1.0 - smoothstep(0.014, 0.058, sd));
    }

    float steelMod = kegBrush * (1.0 - 0.36 * kegRibCrevice - 0.18 * kegChime + 0.24 * ribCrest + 0.32 * kegSlotRim);
    // Balance vertical lamp-cone falloff across stacked kegs so lower kegs stay as dark as V1 (L 31-38 across stack)
    // while upper kegs retain V1's brushed pewter highlight.
    float stackShade = mix(0.28, 1.24, smoothstep(0.68, 1.22, wRoom.y));
    // Painted aged ochre-yellow identification band between the two rolling ribs (narrower like V1: h in 0.40..0.58)
    kegBandMask = sideFace * smoothstep(0.39, 0.415, h) * (1.0 - smoothstep(0.565, 0.59, h));
    // Weathered scuff wear on the muted aged ochre-yellow paint (not neon orange-yellow)
    float wear = clamp(0.84 + 0.16 * sin(wRoom.x * 29.0 + wRoom.z * 23.0 + h * 46.0), 0.70, 1.0);
    float scratch = smoothstep(0.72, 0.95, sin(h * 190.0 + wRoom.x * 37.0) * sin(wRoom.z * 19.0 + h * 42.0));
    vec3 ochrePaint = vec3(0.215, 0.145, 0.036) * wear * stackShade * (1.0 - 0.22 * kegRibCrevice);
    vec3 steelBase = diffuseColor.rgb * steelMod * stackShade;
    steelBase = mix(steelBase, steelBase * 0.42, kegSlotCutout * 0.88);
    diffuseColor.rgb = mix(steelBase, mix(ochrePaint, steelBase * 0.85, scratch * 0.32), kegBandMask * 0.78);
  }
#include <roughnessmap_fragment>
  // Steel is smooth-brushed (0.24..0.38); painted ochre band, recessed slot & crevices are rougher.
  roughnessFactor = mix(clamp(roughnessFactor + 0.18 * kegRibCrevice + 0.10 * kegChime - 0.08 * kegSlotRim, 0.20, 0.68), 0.62, kegBandMask);
  roughnessFactor = mix(roughnessFactor, 0.82, kegSlotCutout);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  // Brushed warm pewter steel; low metalness on painted ochre band, slot recess, and crevices.
  metalnessFactor = mix(0.50 * (1.0 - 0.35 * kegRibCrevice), 0.08, max(kegBandMask, kegSlotCutout));`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Anisotropic brushed warm steel cylindrical vertical sheen & metallic roll-off under lamp.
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
      float flank = mix(0.60, 1.04, smoothstep(0.12, 0.86, ndh));
      reflectedLight.indirectDiffuse *= mix(flank, mix(0.76, 1.02, smoothstep(0.15, 0.85, ndh)), kegBandMask);
      // Anisotropic vertical specular stripe + broad brushed metallic sheen + grazing Fresnel (Pass 10: zero at ?lamp=0).
      if (lampLevel > 0.001) {
        float stackSpec = mix(0.45, 1.0, smoothstep(0.32, 1.28, wRoom.y));
        float anisoTight = pow(ndh, 20.0);
        float anisoBroad = pow(ndh, 4.2);
        float fresnel = pow(1.0 - ndv, 3.0);
        float steelFactor = (1.0 - kegBandMask) * (1.0 - 0.55 * kegSlotCutout) * (1.0 - 0.50 * kegRibCrevice) * (1.0 - 0.22 * kegChime) * stackSpec;
        vec3 warmSteelTint = vec3(0.88, 0.66, 0.63) * kegBrush;
        vec3 lampTint = mix(warmSteelTint, uLampColour * warmSteelTint, 0.36);
        vec3 anisoSpec = lampTint * lampLevel * steelFactor * (0.18 * anisoTight + 0.058 * anisoBroad + 0.042 * fresnel + 0.14 * kegSlotRim * anisoBroad);
        // Subtle satin specular on the painted ochre band so it curves with the keg.
        vec3 bandSpec = vec3(0.24, 0.17, 0.07) * lampLevel * kegBandMask * stackSpec * (0.045 * pow(ndh, 8.0));
        reflectedLight.directSpecular += anisoSpec + bandSpec;
      }
    }
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.kegs.baked.v6";
  return material;
};

/**
 * room-008: Wall phone with dark weathered grey-taupe housing, black handset on the left,
 * dark coiled cord hanging below, and metallic keypad grid on the right.
 */
export const phoneMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#8e877e");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#6e6860");
  (u.wRough.value as THREE.Vector2).set(0.42, 0.58);
  (u.wStain.value as THREE.Vector4).y = 0.07;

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
        `  float phoneSpecMask = 0.0;
  float phoneMetalMask = 0.0;
  float phoneCordMask = 0.0;
  {
    vec3 lp = wRoom - uPhonePos;
    float hw = uPhoneSize.x * 0.5;
    float hh = uPhoneSize.y * 0.5;
    float hd = uPhoneSize.z * 0.5;
    // Coiled cord hangs below body (y < -hh + 0.006)
    bool isCord = lp.y < -hh + 0.006;
    // Handset & ear/mouthpiece cups protrude strictly in front of body face (z > hd + 0.003) on left side
    bool isHandset = !isCord && lp.x < -0.042 && lp.z > hd + 0.003;
    // Push-button keys protrude from keypad plate (z > hd + 0.0052) on right side
    bool isKeys = !isCord && !isHandset && lp.x > 0.005 && lp.z > hd + 0.0052;
    // Recessed metallic keypad bezel plate on right side (z > hd + 0.001)
    bool isPlate = !isCord && !isHandset && !isKeys && lp.x > -0.015 && lp.z > hd + 0.001;

    if (isCord) {
      // Matte dark rubber coiled cord with 3D helical crest/trough shading
      float coilFacing = clamp(0.40 + 0.60 * wNormal.z, 0.14, 1.0);
      float coilTop = clamp(0.62 + 0.38 * wNormal.y, 0.32, 1.0);
      diffuseColor.rgb = vec3(0.082, 0.078, 0.078) * coilFacing * coilTop;
      phoneCordMask = 1.0;
      phoneSpecMask = 0.78;
    } else if (isHandset) {
      // Matte dark charcoal/bakelite handset with sculpted ear & mouthpiece cup rim/grille detail
      vec3 bakelite = vec3(0.068, 0.065, 0.068);
      float cupDist = min(
        length(vec2(lp.x + uPhoneSize.x * 0.27, lp.y - uPhoneSize.y * 0.36)),
        length(vec2(lp.x + uPhoneSize.x * 0.27, lp.y + uPhoneSize.y * 0.36))
      );
      float cupRim = exp(-pow((cupDist - 0.020) / 0.0035, 2.0));
      float grilleRings = smoothstep(0.017, 0.013, cupDist) * (0.5 + 0.5 * sin(cupDist * 620.0));
      float handleSheen = 0.85 + 0.15 * clamp(wNormal.z, 0.0, 1.0);
      diffuseColor.rgb = bakelite * handleSheen * (1.0 + 0.35 * cupRim - 0.30 * grilleRings);
      phoneSpecMask = 0.85;
    } else if (isKeys) {
      // Vintage warm-ivory beveled push-buttons with dark key-side recess & tiny digit center mark
      bool isKeyFace = wNormal.z > 0.65;
      if (isKeyFace) {
        // Subtle per-key bevel + center tactile/digit contrast
        float kx = fract((lp.x - (uPhoneSize.x * 0.2 - uPhoneSize.x * 0.21)) / (uPhoneSize.x * 0.14));
        float ky = fract((lp.y - (-uPhoneSize.y * 0.08 - uPhoneSize.y * 0.22)) / (uPhoneSize.y * 0.11));
        float kd = length(vec2(kx - 0.5, ky - 0.5));
        float digitDot = 1.0 - smoothstep(0.06, 0.14, kd);
        float keyBevel = 0.86 + 0.14 * smoothstep(0.45, 0.18, kd);
        diffuseColor.rgb = vec3(0.56, 0.53, 0.47) * keyBevel * (1.0 - 0.36 * digitDot);
        phoneSpecMask = 0.65;
      } else {
        diffuseColor.rgb = vec3(0.16, 0.15, 0.14);
        phoneSpecMask = 0.20;
      }
    } else if (isPlate) {
      // Recessed dark-pewter brushed metallic keypad bezel plate with crisp outer rim highlight
      float px = abs(lp.x - uPhoneSize.x * 0.2) / (uPhoneSize.x * 0.23);
      float py = abs(lp.y + uPhoneSize.y * 0.08) / (uPhoneSize.y * 0.25);
      float pEdge = max(px, py);
      float rimBevel = smoothstep(0.84, 0.96, pEdge);
      float brush = 0.92 + 0.08 * sin(lp.y * 280.0 + lp.x * 40.0);
      diffuseColor.rgb = mix(vec3(0.15, 0.145, 0.14), vec3(0.32, 0.31, 0.30), rimBevel * 0.72) * brush;
      phoneMetalMask = 0.68;
      phoneSpecMask = 0.75;
    } else {
      // Weathered dark-taupe matte vintage housing body
      float edgeX = abs(lp.x) / max(hw, 0.01);
      float edgeY = abs(lp.y) / max(hh, 0.01);
      float chamfer = smoothstep(0.82, 0.98, max(edgeX, edgeY));
      float topGrad = 0.90 + 0.10 * clamp(lp.y / max(hh, 0.01), -1.0, 1.0);
      vec3 bodyCol = diffuseColor.rgb * topGrad * (1.0 - 0.24 * chamfer);
      // Recessed vertical handset cradle bay + cast shadow on left side of front face
      if (lp.z > hd - 0.008 && lp.x < -0.025) {
        float bayMask = smoothstep(-0.025, -0.048, lp.x) * (1.0 - smoothstep(0.88, 0.96, edgeY));
        float bayGroove = exp(-pow((lp.x + 0.036) / 0.007, 2.0));
        bodyCol *= mix(1.0, 0.56, bayMask) * (1.0 - 0.28 * bayGroove);
      }
      // Upper vintage number-card / label plate above the keypad on the right upper face (matches V1 ref)
      if (lp.z > hd - 0.008 && lp.x > -0.002 && lp.x < hw - 0.022 && lp.y > 0.082 && lp.y < 0.132) {
        float lx = (lp.x - (-0.002)) / max((hw - 0.022) - (-0.002), 0.01);
        float ly = (lp.y - 0.082) / (0.132 - 0.082);
        float lEdge = max(abs(lx - 0.5) * 2.0, abs(ly - 0.5) * 2.0);
        if (lEdge > 0.80) {
          // Brushed metallic label bezel frame
          bodyCol = vec3(0.30, 0.29, 0.27);
          phoneMetalMask = 0.75;
        } else {
          // Aged off-white paper number card with faint printed text lines
          float textLine = smoothstep(0.25, 0.75, sin(ly * 26.0)) * smoothstep(0.12, 0.24, lx) * (1.0 - smoothstep(0.76, 0.88, lx));
          bodyCol = mix(vec3(0.58, 0.54, 0.46), vec3(0.24, 0.22, 0.20), textLine * 0.48);
        }
      }
      // Subtle molded housing seam & corner mounting screw recesses
      float wallShadow = smoothstep(0.0, -hd, lp.z);
      diffuseColor.rgb = bodyCol * (1.0 - 0.25 * wallShadow);
      phoneSpecMask = 0.38;
    }
  }
#include <roughnessmap_fragment>
  roughnessFactor = mix(mix(0.52, 0.34, phoneSpecMask), 0.28, phoneMetalMask);
  roughnessFactor = mix(roughnessFactor, 0.44, phoneCordMask);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.80, phoneMetalMask);`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Matte dark housing, bakelite handset, metallic bezel & coiled cord specular strictly scaled by lampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && lampLevel > 0.001 && phoneSpecMask > 0.05) {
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
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.phone.baked.v2";
  return material;
};

/**
 * Pass 5: Procedural brushed-chrome wall-phone cradle brackets, twin switchhook prongs,
 * and bottom cord grommet collar (positioned at phone center in shapes.ts).
 */
export const buildPhoneCradleGeometry = (tier: Tier): THREE.BufferGeometry => {
  const row = places.find((p) => p.id === "phone");
  const w = row ? row.size[0] : 0.35;
  const h = row ? row.size[1] : 0.37;
  const d = row ? row.size[2] : 0.07;
  const hx = -w * 0.27;
  const zFace = d * 0.5;
  const segs = tier === "rough" ? 6 : 10;
  const geos: THREE.BufferGeometry[] = [];

  for (const sy of [1, -1]) {
    const cy = sy * h * 0.22;
    // Escutcheon backplate mounted flush to the phone cradle bay
    const plate = new THREE.BoxGeometry(0.052, 0.026, 0.006);
    plate.translate(hx, cy, zFace + 0.002);
    geos.push(plate);
    // Twin brushed-chrome cradle fork prongs hugging the handset shaft
    for (const sx of [-1, 1]) {
      const arm = new THREE.BoxGeometry(0.0065, 0.011, 0.032);
      arm.translate(hx + sx * 0.0185, cy, zFace + 0.018);
      geos.push(arm);
      // Upward-hooked chrome tip at the front of each prong
      const tip = new THREE.BoxGeometry(0.0065, 0.014, 0.006);
      tip.translate(hx + sx * 0.0185, cy + sy * 0.005, zFace + 0.033);
      geos.push(tip);
    }
  }
  // Small metallic cord grommet collar at bottom of phone housing
  const grommet = new THREE.CylinderGeometry(0.008, 0.0065, 0.010, segs);
  grommet.translate(w * 0.1, -h * 0.5 - 0.003, d * 0.32);
  geos.push(grommet);

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge phone cradle geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const phoneCradleMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("steel", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#94969a");
  material.metalness = 0.60;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#64686e");
  (u.wRough.value as THREE.Vector2).set(0.32, 0.44);
  (u.wStain.value as THREE.Vector4).y = 0.05;

  const extra = {
    uCradleLampLevel: { value: 1.0 },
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
uniform float uCradleLampLevel;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Brushed-chrome specular glint strictly scaled by uCradleLampLevel (zero at ?lamp=0).
  if (flagged < 0.5 && uCradleLampLevel > 0.001) {
    vec3 nV = normalize(normal);
    if (!gl_FrontFacing) nV = -nV;
    vec3 toEyeV = normalize(vViewPosition);
    vec3 toLampV = normalize((viewMatrix * vec4(0.0, 1.56, 0.0, 1.0)).xyz + vViewPosition);
    vec3 halfV = normalize(toLampV + toEyeV);
    float ndh = max(dot(nV, halfV), 0.0);
    float ndv = max(dot(nV, toEyeV), 0.0);
    float chromeSpec = pow(ndh, 32.0) * 0.42 + pow(ndh, 8.0) * 0.10 + pow(1.0 - ndv, 3.0) * 0.08;
    reflectedLight.directSpecular += uCradleLampLevel * vec3(0.88, 0.84, 0.78) * chromeSpec;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.phone.cradle.v1";
  return material;
};

/**
 * M163 Point 2: Slim matte wooden beaded-curtain top header rail tucked flush under door.height.
 * Removes the Pass 5 glossy metallic brass brackets/screws/lip that caught a blinding white
 * specular wedge (x 820..876, y 151..168) from the live world.light.neon PointLight at ?lamp=0.
 */
export const buildBeadsRailGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 5 : 8;
  const rw = door.width;
  const geos: THREE.BufferGeometry[] = [];

  // Slim matte wooden header bar flush under door.height (local max.y = 0, straddling zBack)
  const bar = new THREE.BoxGeometry(rw, 0.018, 0.028);
  bar.translate(0, -0.009, 0.008);
  geos.push(bar);

  // Slim matte dark hanger rod under the header bar
  const rod = new THREE.CylinderGeometry(0.0024, 0.0024, rw - 0.012, segs);
  rod.rotateZ(Math.PI / 2);
  rod.translate(0, -0.020, 0.0);
  geos.push(rod);

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge beads rail geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const beadsRailMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#36252a");
  material.metalness = 0.0;
  material.roughness = 0.95;
  material.envMapIntensity = 0.0;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#24181c");
  (u.wRough.value as THREE.Vector2).set(0.92, 0.98);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const extra = {
    uRailHalfW: { value: door.width * 0.5 },
    uRailLampLevel: { value: 1.0 },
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
uniform float uRailHalfW;
uniform float uRailLampLevel;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
  roughnessFactor = 0.96;`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  metalnessFactor = 0.0;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  // Keep underside of header rail dark matte (no neon specular blowout even at ?lamp=0).
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.directDiffuse *= mix(0.22, 1.0, uRailLampLevel);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.beads.rail.v2";
  return material;
};

/**
 * M163 Point 2: Close, tightly-packed dark bead strands matching V1's vertical beaded curtain
 * instead of sparse round grey beads set far apart.
 */
export const buildBeadStrandGeometry = (tier: Tier): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 4 : 6;
  const long = door.height * 0.99;
  const geos: THREE.BufferGeometry[] = [];

  // Continuous central cord
  const cord = new THREE.CylinderGeometry(0.0018, 0.0018, long, segs, 1, true);
  cord.translate(0, -long * 0.5, 0);
  geos.push(cord);

  // Closely-packed elongated dark tubular beads along the entire strand
  const count = tier === "rough" ? 48 : 68;
  const pitch = (long - 0.01) / count;
  const beadH = pitch * 0.88;
  const beadR = 0.0056;
  for (let i = 0; i < count; i++) {
    const y = -0.008 - (i + 0.5) * pitch;
    const r = beadR * (0.94 + 0.12 * ((i * 7) % 3) * 0.5);
    const bead = new THREE.CylinderGeometry(r * 0.82, r * 0.82, beadH, segs, 1, true);
    bead.translate(0, y, 0);
    geos.push(bead);
  }

  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (!merged) throw new Error("room: failed to merge bead strand geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const beadsStrandMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  // Dark dusty mauve-brown strands matching V1 (close dark strands without pitch-black silhouette).
  material.color.set("#4e303c");
  material.metalness = 0.0;
  material.roughness = 0.88;
  material.envMapIntensity = 0.06;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#38202a");
  (u.wRough.value as THREE.Vector2).set(0.88, 0.96);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const extra = {
    lampLevel: { value: 1.0 },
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
uniform float lampLevel;`,
      )
      .replace(
        "#include <lights_fragment_end>\n#endif",
        `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.05 * lampLevel;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.beads.strand.v1";
  return material;
};

/**
 * M163 Point 2: Thick rounded-rectangle neon tube matching V1's thick blazing white-pink bar
 * instead of a thin pink line.
 */
export const buildNeonTubeGeometry = (tier: Tier): THREE.BufferGeometry => {
  const [cx, cy, cz] = neon.at;
  const w = neon.size[0];
  const h = neon.size[1];
  const rad = 0.022;
  const corner = h * 0.36;
  const perCorner = tier === "rough" ? 4 : 8;
  const radialSegs = tier === "rough" ? 8 : 14;

  const pts: THREE.Vector3[] = [];
  const corners: Array<[number, number, number]> = [
    [w * 0.5 - corner, -h * 0.5 + corner, -90],
    [w * 0.5 - corner, h * 0.5 - corner, 0],
    [-w * 0.5 + corner, h * 0.5 - corner, 90],
    [-w * 0.5 + corner, -h * 0.5 + corner, 180],
  ];
  for (const [ccx, ccy, a0] of corners) {
    for (let k = 0; k <= perCorner; k++) {
      const a = THREE.MathUtils.degToRad(a0 + (90 * k) / perCorner);
      pts.push(new THREE.Vector3(cx + ccx + corner * Math.cos(a), cy + ccy + corner * Math.sin(a), cz + 0.012));
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.25);
  const tubularSegs = tier === "rough" ? 44 : 88;
  const geom = new THREE.TubeGeometry(curve, tubularSegs, rad, radialSegs, true);
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

export interface NeonTubeMat {
  material: THREE.MeshBasicMaterial;
  base: THREE.Color;
  uniforms: {
    uNeonLevel: { value: number };
    uFlagged: { value: number };
  };
}

export const neonTubeMaterial = (colour: number): NeonTubeMat => {
  const base = new THREE.Color(colour);
  const material = new THREE.MeshBasicMaterial({ color: base.clone(), name: "room.stand-in.glow" });
  const uniforms = {
    uNeonLevel: { value: 1.0 },
    uFlagged: { value: 0.0 },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
  vNeonNormal = normalize(normalMatrix * normal);
  vNeonViewDir = normalize(-mvPosition.xyz);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uNeonLevel;
uniform float uFlagged;
varying vec3 vNeonNormal;
varying vec3 vNeonViewDir;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `  if (uFlagged < 0.5 && uNeonLevel > 0.001) {
    float facing = abs(dot(normalize(vNeonNormal), normalize(vNeonViewDir)));
    float core = smoothstep(0.16, 0.58, facing);
    vec3 edgePink = vec3(2.10, 0.28, 0.95);
    vec3 coreWhitePink = vec3(3.85, 3.20, 3.55);
    vec3 litTube = mix(edgePink, coreWhitePink, core);
    outgoingLight = mix(outgoingLight, litTube, uNeonLevel);
  }
#include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.neon.tube.v2";
  return { material, base, uniforms };
};

/**
 * M163 Point 2: Dark matte backing behind the doorway neon tube so the nearby neon PointLight
 * renders the interior of the rectangle as rich magenta-pink rather than blowing it out to white,
 * letting the thick white-pink neon bar read crisply through the bead curtain as in V1.
 */
export const neonBackingMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  material.color.set("#2c1824");
  material.metalness = 0.0;
  material.roughness = 0.96;
  material.envMapIntensity = 0.0;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#20101a");
  (u.wRough.value as THREE.Vector2).set(0.94, 0.99);
  (u.wStain.value as THREE.Vector4).y = 0.02;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>\n#endif",
      `#include <lights_fragment_end>
#endif
  if (flagged < 0.5) {
    reflectedLight.directSpecular *= 0.0;
    reflectedLight.indirectSpecular *= 0.0;
  }`,
    );
  };
  material.customProgramCacheKey = () => "world.room.neon.backing.v1";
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
  // (strictly scaled by uFanLampLevel so ?lamp=0 stays completely dark).
  if (flagged < 0.5 && uFanLampLevel > 0.001) {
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
    vec3 bronzeTint = vec3(0.68, 0.47, 0.36);
    vec3 walnutTint = vec3(0.50, 0.33, 0.23);
    // Gentle warm ambient bounce lift when lamp is lit so dark walnut & bronze keep readable form.
    float wrap = 0.5 + 0.5 * dot(nV, toBounceV);
    reflectedLight.indirectDiffuse += mix(vec3(0.032, 0.021, 0.017), vec3(0.034, 0.021, 0.014), fanBladeMask) * wrap * uFanLampLevel;
    reflectedLight.directSpecular += mix(bronzeTint * (hubSpec + 0.065 * fresnel), walnutTint * (bladeSpec + 0.045 * fresnel), fanBladeMask) * uFanLampLevel;
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.fan.rotor.v3";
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
  collar.dispose();
  cord.dispose();
  fob.dispose();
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
 * room-004: Twisted dark-red & cream lamp pull cord with a dark tapered cone handle and tan cone ferrule,
 * keeping handle origin at (0, 0, 0) so lampPlaces().handle stays exact and anchoring the cord's upper end
 * strictly at the dome's inside wall (M163 1b).
 */
export const pullCordRestAnchorOffset = (rimYOverride?: number): number => {
  const pullR = Math.hypot(lamp.pull.x, lamp.pull.z);
  const anchorRestY = lampDomeInsideY(pullR + 0.005, rimYOverride);
  const handleRestY = lamp.rimY - lamp.pull.below;
  return Math.max(lamp.pull.handleHigh * 0.5 + 0.05, anchorRestY - handleRestY);
};

export const buildPullCordGeometry = (tier: Tier, rimYOverride?: number): THREE.BufferGeometry => {
  const segs = tier === "rough" ? 10 : 18;
  const hh = lamp.pull.handleHigh; // 0.06 m
  const cordTop = pullCordRestAnchorOffset(rimYOverride);

  const tagPart = (g: THREE.BufferGeometry, partId: number): THREE.BufferGeometry => {
    const flat = g.index ? g.toNonIndexed() : g.clone();
    if (!flat.getAttribute("normal")) flat.computeVertexNormals();
    const count = flat.getAttribute("position").count;
    if (!flat.getAttribute("uv")) flat.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    const arr = new Float32Array(count);
    arr.fill(partId);
    flat.setAttribute("aPullPart", new THREE.Float32BufferAttribute(arr, 1));
    return flat;
  };

  // 0: Dark tapered cone handle centered at y = 0 (wider rounded base at bottom, narrow top collar).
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
  const coneRaw = new THREE.LatheGeometry(conePts, segs);
  const cone = tagPart(coneRaw, 0);
  coneRaw.dispose();

  // 1: Twisted cord rising straight from top of handle to the dome's inside wall (stretched dynamically in shader).
  const cordLen = cordTop - hh * 0.5;
  const cordSegsY = tier === "rough" ? 20 : 48;
  const cordRaw = new THREE.CylinderGeometry(0.0031, 0.0031, cordLen, segs, cordSegsY, false);
  cordRaw.translate(0, hh * 0.5 + cordLen * 0.5, 0);
  // Subtle helical ridge on the cord so the silhouette reads as twisted cord, not smooth wire or beads.
  const pos = cordRaw.getAttribute("position");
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
  cordRaw.computeVertexNormals();
  const cord = tagPart(cordRaw, 1);
  cordRaw.dispose();

  // 2: Small tan cone ferrule seated at the dome's inside wall where the cord enters (V1: x 1157..1170, y 105..125).
  const ferruleH = 0.022;
  const ferrulePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, cordTop - ferruleH),
    new THREE.Vector2(0.0035, cordTop - ferruleH),
    new THREE.Vector2(0.0044, cordTop - ferruleH * 0.65),
    new THREE.Vector2(0.0068, cordTop - ferruleH * 0.12),
    new THREE.Vector2(0.0070, cordTop),
    new THREE.Vector2(0.0, cordTop),
  ];
  const ferruleRaw = new THREE.LatheGeometry(ferrulePts, segs);
  const ferrule = tagPart(ferruleRaw, 2);
  ferruleRaw.dispose();

  const merged = mergeGeometries([cone, cord, ferrule], false);
  cone.dispose();
  cord.dispose();
  ferrule.dispose();
  if (!merged) throw new Error("room: failed to merge pull cord geometry");
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
};

export const pullCordMaterial = (tier: Tier, rimYOverride?: number): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#442824");
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wRough.value as THREE.Vector2).set(0.55, 0.78);
  (u.wStain.value as THREE.Vector4).y = 0.04;

  const halfHandle = lamp.pull.handleHigh * 0.5;
  const restCordTop = pullCordRestAnchorOffset(rimYOverride);
  const baseCordLen = Math.max(0.05, restCordTop - halfHandle);
  const extra = {
    uHandleTop: { value: halfHandle },
    uBaseCordLen: { value: baseCordLen },
    uCordTarget: { value: new THREE.Vector3(0, restCordTop, 0) },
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
attribute float aPullPart;
varying float vPullPart;
uniform float uHandleTop;
uniform float uBaseCordLen;
uniform vec3 uCordTarget;`,
      )
      .replace(
        "  wAt = transformed;",
        `  vPullPart = aPullPart;
  if (aPullPart > 0.5 && aPullPart < 1.5) {
    float t = clamp((transformed.y - uHandleTop) / max(uBaseCordLen, 0.001), 0.0, 1.0);
    vec3 startPos = vec3(0.0, uHandleTop, 0.0);
    vec3 span = uCordTarget - startPos;
    transformed = startPos + span * t + vec3(transformed.x, 0.0, transformed.z);
  } else if (aPullPart >= 1.5) {
    float dy = transformed.y - (uHandleTop + uBaseCordLen);
    transformed = uCordTarget + vec3(transformed.x, dy, transformed.z);
  }
  wAt = transformed;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying float vPullPart;
uniform float uHandleTop;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `  {
    if (vPullPart < 0.5) {
      // Dark bronze/espresso cone handle
      diffuseColor.rgb = vec3(0.032, 0.022, 0.019);
    } else if (vPullPart < 1.5) {
      // Twisted dark-red and warm-cream cord strands
      float ang = atan(wAt.z, wAt.x);
      float spiral = smoothstep(-0.25, 0.25, sin(ang * 2.0 + wAt.y * 240.0));
      vec3 darkRed = vec3(0.13, 0.022, 0.020);
      vec3 cream = vec3(0.54, 0.46, 0.30);
      diffuseColor.rgb = mix(darkRed, cream, spiral);
    } else {
      // Tan cone ferrule at the dome's inside wall (V1)
      diffuseColor.rgb = vec3(0.46, 0.36, 0.22);
    }
  }
#include <roughnessmap_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "world.room.pull.cord.v2";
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
/**
 * M163 Point 7 (B25): V1 six-bottle emblems indexed along z from back wall (-z, right in V1)
 * toward player (+z, left in V1):
 *   0: cobalt-blue glass   -> cowboy boot
 *   1: golden-amber glass  -> 5-pointed star
 *   2: amber-brown glass   -> vintage shield / seal crest
 *   3: emerald-green glass -> nautical anchor
 *   4: tall clear glass    -> crown / crest emblem
 *   5: tall clear glass    -> rooster silhouette
 */
const bottleEmblemInk = (idx: number, u: number, v: number): number => {
  const x = u * 2 - 1; // -1..1 left to right
  const y = 1 - v * 2; // +1 top, -1 bottom
  if (idx === 0) {
    // Bottle 0 (rightmost in V1, cobalt-blue): fine cowboy boot silhouette
    const shaft = x >= -0.34 && x <= 0.02 && y >= -0.30 && y <= 0.46 && y <= 0.46 - 0.06 * Math.cos(((x + 0.16) / 0.18) * Math.PI);
    const foot = x >= -0.34 && x <= 0.48 && y >= -0.46 && y <= -0.14 && (x <= 0.08 || y <= -0.14 - 0.54 * Math.pow((x - 0.08) / 0.40, 1.3));
    const toe = Math.hypot((x - 0.40) * 2.3, (y + 0.37) * 3.1) < 0.24;
    const heelCut = x > -0.14 && x < 0.01 && y < -0.39;
    return (shaft || foot || toe) && !heelCut ? 1 : 0;
  }
  if (idx === 1) {
    // Bottle 1 (golden-yellow / honey amber): crisp 5-pointed star
    const ang = Math.atan2(y, x);
    const r = Math.hypot(x, y);
    const sector = (((ang - Math.PI / 2) % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
    const half = Math.PI / 5;
    const dAng = Math.abs(sector - half);
    const rOuter = 0.54;
    const rInner = 0.22;
    const t = dAng / half;
    const edgeR = (rInner * rOuter * Math.sin(half)) / (rInner * Math.sin(half * t) + rOuter * Math.sin(half * (1 - t)) + 1e-6);
    return r <= edgeR ? 1 : 0;
  }
  if (idx === 2) {
    // Bottle 2 (amber-brown whiskey): fine vintage shield / seal crest with flourishes
    const r = Math.hypot(x * 1.2, y * 1.2);
    if (r < 0.28) return 0.95;
    if (Math.abs(r - 0.38) < 0.035) return 0.85;
    if (Math.abs(y) < 0.055 && Math.abs(x) < 0.58 && Math.abs(x) > 0.36) return 0.8;
    if (segDist(x, y, -0.42, -0.46, 0.42, -0.46) < 0.03) return 0.75;
    return 0;
  }
  if (idx === 3) {
    // Bottle 3 (emerald-green): fine nautical anchor
    const ring = Math.abs(Math.hypot(x, y - 0.48) - 0.09) < 0.034;
    const shaft = segDist(x, y, 0, 0.39, 0, -0.46) < 0.044;
    const crossbar = segDist(x, y, -0.26, 0.25, 0.26, 0.25) < 0.038;
    const flukeR = Math.hypot(x, y + 0.06);
    const flukes = Math.abs(flukeR - 0.42) < 0.048 && y < -0.10 && Math.abs(x) < 0.46;
    const tipL = segDist(x, y, -0.40, -0.14, -0.48, -0.04) < 0.04;
    const tipR = segDist(x, y, 0.40, -0.14, 0.48, -0.04) < 0.04;
    return ring || shaft || crossbar || flukes || tipL || tipR ? 1 : 0;
  }
  if (idx === 4) {
    // Bottle 4 (tall slim clear glass): fine vintage crown / diamond crest
    const r = Math.hypot(x * 1.15, (y - 0.05) * 1.15);
    const diamond = Math.abs(x) * 1.25 + Math.abs(y - 0.06) * 1.05;
    if (diamond < 0.20) return 0.95;
    if (Math.abs(r - 0.34) < 0.038 && y > -0.16) return 0.9;
    if (segDist(x, y, -0.52, -0.18, 0.52, -0.18) < 0.038) return 0.9;
    if (segDist(x, y, -0.38, -0.30, 0.38, -0.30) < 0.03) return 0.8;
    return 0;
  }
  // Bottle 5 (leftmost in V1, tall clear glass): fine rooster silhouette
  const body = Math.hypot((x + 0.04) * 1.6, (y + 0.02) * 2.0) < 0.38;
  const neck = segDist(x, y, -0.14, 0.05, -0.20, 0.36) < 0.085;
  const head = Math.hypot((x + 0.21) * 1.8, (y - 0.38) * 1.8) < 0.13;
  const beak = segDist(x, y, -0.28, 0.38, -0.40, 0.35) < 0.034;
  const comb = Math.hypot((x + 0.18) * 2.0, (y - 0.48) * 2.4) < 0.10;
  const tail1 = segDist(x, y, 0.14, 0.06, 0.42, 0.28) < 0.072;
  const tail2 = segDist(x, y, 0.18, 0.01, 0.46, 0.14) < 0.062;
  const tail3 = segDist(x, y, 0.16, -0.04, 0.42, -0.02) < 0.052;
  const leg1 = segDist(x, y, -0.05, -0.18, -0.08, -0.44) < 0.03;
  const leg2 = segDist(x, y, 0.07, -0.18, 0.09, -0.44) < 0.03;
  const foot = segDist(x, y, -0.15, -0.44, 0.17, -0.44) < 0.026;
  return body || neck || head || beak || comb || tail1 || tail2 || tail3 || leg1 || leg2 || foot ? 1 : 0;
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
  const paperBase: readonly [number, number, number] = [218, 198, 166];
  const paperEdge: readonly [number, number, number] = [184, 160, 128];
  const inkCol: readonly [number, number, number] = [44, 36, 30];

  for (let b = 0; b < 6; b++) {
    for (let py = 0; py < cellH; py++) {
      for (let px = 0; px < cellW; px++) {
        const u = (px + 0.5) / cellW;
        const v = (py + 0.5) / cellH;
        // Fine parchment label silhouettes with delicate inner hairline border (no thick black frame).
        let inside = true;
        let hairline = false;
        if (b === 0) {
          // Cobalt-blue boot bottle: gently arched parchment label
          const topY = 0.05 + 0.08 * Math.pow((u - 0.5) * 2.0, 2.0);
          inside = u >= 0.05 && u <= 0.95 && v >= topY && v <= 0.95;
          hairline =
            inside &&
            ((u >= 0.08 && u <= 0.10) ||
              (u >= 0.90 && u <= 0.92) ||
              (v >= topY + 0.025 && v <= topY + 0.045) ||
              (v >= 0.905 && v <= 0.925));
        } else if (b === 2) {
          // Amber crest bottle: subtle oval-arched medallion label
          const r = Math.hypot((u - 0.5) * 2.05, (v - 0.5) * 2.0);
          inside = r <= 0.92;
          hairline = r >= 0.84 && r <= 0.875;
        } else {
          inside = u >= 0.05 && u <= 0.95 && v >= 0.05 && v <= 0.95;
          hairline =
            inside &&
            ((u >= 0.08 && u <= 0.10) ||
              (u >= 0.90 && u <= 0.92) ||
              (v >= 0.075 && v <= 0.095) ||
              (v >= 0.905 && v <= 0.925));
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
        const ageVig = clamp01(1 - edgeDist * 4.0) * 0.38;
        const grain = 0.95 + 0.09 * propHash2(px + b * 197, py);
        let col = mixRgb(paperBase, paperEdge, ageVig);
        col = [col[0] * grain, col[1] * grain, col[2] * grain];
        if (hairline) col = mixRgb(col, inkCol, 0.34);

        // 2x2 supersampled fine emblem ink
        let ink = 0;
        for (const oy of [-0.25, 0.25]) {
          for (const ox of [-0.25, 0.25]) {
            ink += bottleEmblemInk(b, (px + 0.5 + ox) / cellW, (py + 0.5 + oy) / cellH);
          }
        }
        ink *= 0.25;
        if (ink > 0) col = mixRgb(col, inkCol, ink * 0.86);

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
 * M163 Point 7 (B25): Adjust the six shelf bottle heights along z to match V1's descending
 * silhouette from left (+z: tall clear, tall clear) to right (-z: green, amber, gold, blue),
 * while preserving baked lightmap UVs.
 */
export const reshapeShelfGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const geom = source.clone();
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const baseY = 1.49;
  const glbH = [0.183, 0.236, 0.191, 0.211, 0.194, 0.252];
  const v1H = [0.192, 0.198, 0.208, 0.222, 0.244, 0.252];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y <= baseY + 0.001) continue;
    const z = pos.getZ(i);
    const bi = z < -0.618 ? 0 : z < -0.5305 ? 1 : z < -0.428 ? 2 : z < -0.338 ? 3 : z < -0.232 ? 4 : 5;
    const scaleY = v1H[bi] / glbH[bi];
    pos.setY(i, baseY + (y - baseY) * scaleY);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
};

/**
 * Left-wall bottle shelf & 6 distinct liquor bottles in V1's order (B25, M163 Point 7):
 * dark walnut shelf board/brackets below y = 1.487; above, six tinted glass bottles
 * reading left-to-right in V1 (+z to -z): tall clear/rooster, tall clear/crown,
 * emerald-green/anchor, amber-brown/crest, golden-amber/star, cobalt-blue/boot.
 * Clear bottles read as translucent glass with crisp specular streaks and finer labels.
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
      // Six bottles ordered along z from back wall (-0.67, right in V1) toward player (-0.18, left in V1)
      float z = wRoom.z;
      int bi = 5;
      float midZ = -0.185;
      float botH = 0.252;
      float labelHalfW = 0.028;
      float labelY0 = 0.14;
      float labelY1 = 0.44;
      float capY0 = 0.91;
      // Default bi=5 (leftmost in V1): tall clear glass bottle with rooster label & tan cork/cap
      vec3 glassCol = vec3(0.38, 0.35, 0.28);
      vec3 liquidCol = vec3(0.44, 0.38, 0.28);
      vec3 meniscusCol = vec3(0.76, 0.72, 0.62);
      float liquidFill = 0.26;
      float isClear = 1.0;
      vec3 capCol = vec3(0.46, 0.31, 0.16);

      if (z < -0.618) {
        // Bottle 0 (rightmost in V1): cobalt-blue glass bottle with tan cap & cowboy boot label
        bi = 0; midZ = -0.671; botH = 0.192; labelHalfW = 0.030; labelY0 = 0.11; labelY1 = 0.49; capY0 = 0.88;
        glassCol = vec3(0.06, 0.21, 0.56); liquidCol = vec3(0.035, 0.12, 0.38); meniscusCol = vec3(0.24, 0.44, 0.80);
        liquidFill = 0.52; isClear = 0.0; capCol = vec3(0.50, 0.34, 0.18);
      } else if (z < -0.5305) {
        // Bottle 1: golden-yellow / honey amber bottle with dark cap & 5-pointed star label
        bi = 1; midZ = -0.567; botH = 0.198; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.49; capY0 = 0.89;
        glassCol = vec3(0.48, 0.32, 0.055); liquidCol = vec3(0.62, 0.38, 0.045); meniscusCol = vec3(0.86, 0.66, 0.22);
        liquidFill = 0.66; isClear = 0.20; capCol = vec3(0.07, 0.06, 0.055);
      } else if (z < -0.428) {
        // Bottle 2: amber-brown whiskey bottle with dark cap & shield/crest medallion label
        bi = 2; midZ = -0.482; botH = 0.208; labelHalfW = 0.030; labelY0 = 0.12; labelY1 = 0.48; capY0 = 0.89;
        glassCol = vec3(0.32, 0.15, 0.032); liquidCol = vec3(0.54, 0.21, 0.024); meniscusCol = vec3(0.80, 0.46, 0.12);
        liquidFill = 0.70; isClear = 0.25; capCol = vec3(0.06, 0.05, 0.048);
      } else if (z < -0.338) {
        // Bottle 3: emerald-green glass bottle with dark cap & nautical anchor label
        bi = 3; midZ = -0.385; botH = 0.222; labelHalfW = 0.032; labelY0 = 0.12; labelY1 = 0.50; capY0 = 0.90;
        glassCol = vec3(0.05, 0.30, 0.068); liquidCol = vec3(0.025, 0.18, 0.034); meniscusCol = vec3(0.18, 0.50, 0.16);
        liquidFill = 0.62; isClear = 0.0; capCol = vec3(0.07, 0.08, 0.06);
      } else if (z < -0.232) {
        // Bottle 4: tall slim clear glass bottle with tan cap & crown/crest label
        bi = 4; midZ = -0.288; botH = 0.244; labelHalfW = 0.028; labelY0 = 0.14; labelY1 = 0.45; capY0 = 0.91;
        glassCol = vec3(0.40, 0.37, 0.30); liquidCol = vec3(0.46, 0.40, 0.30); meniscusCol = vec3(0.78, 0.74, 0.64);
        liquidFill = 0.28; isClear = 1.0; capCol = vec3(0.48, 0.32, 0.17);
      }

      float yRel = clamp((wRoom.y - 1.490) / botH, 0.0, 1.0);
      if (yRel >= capY0) {
        diffuseColor.rgb = capCol;
      } else {
        vec3 nW = normalize(wNormal);
        vec3 toCamW = normalize(cameraPosition - wRoom);
        float ndv = clamp(abs(dot(nW, toCamW)), 0.0, 1.0);
        float glassEdge = pow(1.0 - ndv, 2.1);

        // Liquid fill below liquidFill with crisp glowing-albedo meniscus rim & thick glass base punt
        float liqMask = 1.0 - smoothstep(liquidFill - 0.020, liquidFill + 0.018, yRel);
        float meniscus = exp(-pow((yRel - liquidFill) / 0.014, 2.0));
        float basePunt = smoothstep(0.095, 0.026, yRel) * (1.0 - smoothstep(0.022, 0.0, yRel));
        float baseShadow = smoothstep(0.032, 0.0, yRel);

        // Translucent clear glass optical read: warm wall-toned transparent center, dark refractive inner wall band,
        // and bright cool-tinted Fresnel rim (so clear bottles read unmistakably as clear glass, not opaque beige).
        float refractBand = exp(-pow((ndv - 0.34) / 0.14, 2.0));
        vec3 clearCenter = glassCol * mix(1.05, 0.62, refractBand);
        vec3 clearRim = glassCol * 1.45 + vec3(0.26, 0.27, 0.24);
        vec3 clearBody = mix(clearCenter, clearRim, glassEdge * 0.88);
        vec3 tintedEmpty = mix(glassCol * 0.78, glassCol * 1.55, glassEdge * 0.82);
        vec3 emptyGlass = mix(tintedEmpty, clearBody, isClear);
        // Filled liquor glows warmest in the center (transmitted light) and deepens at curved edges
        vec3 filledLiquid = liquidCol * mix(0.62, 1.24, ndv) * mix(0.82, 1.08, smoothstep(0.0, liquidFill, yRel));
        vec3 col = mix(emptyGlass, filledLiquid, liqMask * mix(0.94, 0.52, isClear));
        // Crisp liquid surface meniscus line
        col = mix(col, meniscusCol, meniscus * 0.68);
        // Thick glass base refraction ring at foot of bottle
        col = mix(col, mix(glassCol, meniscusCol, 0.55) * 1.32, basePunt * mix(0.42, 0.62, isClear));
        col *= (1.0 - 0.28 * baseShadow);

        bottleGlassMask = 1.0;
        bottleLiquidMask = liqMask;
        bottleClearGlass = isClear;
        bottleGlassTint = mix(mix(vec3(1.0), mix(glassCol, liquidCol, liqMask) * 1.65 + vec3(0.22), 0.50), vec3(0.96, 0.98, 0.95), isClear * 0.75);

        // Room-facing fine parchment label panel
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
    roughnessFactor = mix(0.78, mix(0.09, 0.05, bottleClearGlass), bottleGlassMask);
  }`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
  if (wRoom.y >= uShelfTopY) {
    metalnessFactor = mix(0.0, mix(0.10, 0.16, bottleClearGlass), bottleGlassMask);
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
    float specTight = pow(ndh, 72.0);
    float specBroad = pow(ndh, 16.0);
    float fresnel = pow(1.0 - ndv, 2.3);
    // Secondary vertical specular streak on opposite glass flank for crisp clear-glass read
    vec3 sideLight = normalize(vec3(0.45, 0.35, -0.82));
    float specSide = pow(max(dot(nW, normalize(sideLight + toCamW)), 0.0), 48.0) * bottleClearGlass;
    float clearBoost = mix(1.0, 1.55, bottleClearGlass);
    reflectedLight.directSpecular += lampLevel * uLampColour * bottleGlassTint * clearBoost * (0.52 * specTight + 0.11 * specBroad + 0.16 * fresnel + 0.36 * specSide);
  }`,
      );
  };
  material.customProgramCacheKey = () => "world.room.shelf.bottles.v3";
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
/**
 * M163 Point 7: Resize and reposition the radio to match V1 (~144 px across vs prior 185 px,
 * centered on V1), drop the top handle arc triangles, and move the telescoping aerial from
 * top-left to top-right leaning up-left across the radio as in V1, preserving baked lightmap UVs.
 */
export const reshapeRadioGeometry = (source: THREE.BufferGeometry): THREE.BufferGeometry => {
  const flat = source.index ? source.toNonIndexed() : source.clone();
  const pos = flat.getAttribute("position") as THREE.BufferAttribute;
  const uv = flat.getAttribute("uv") as THREE.BufferAttribute | undefined;

  const row = places.find((p) => p.id === "radio");
  const newCx = row ? row.at[0] : -0.902;
  const newCy = row ? row.at[1] : 0.958;
  const newCz = row ? row.at[2] : -0.89;
  const newW = row ? row.size[0] : 0.202;
  const newH = row ? row.size[1] : 0.144;
  const newD = row ? row.size[2] : 0.068;

  // Original GLB radio center & size (prior to M163 Point 7)
  const oldCx = -0.99;
  const oldCy = 0.98;
  const oldCz = -0.89;
  const oldW = 0.26;
  const oldH = 0.16;
  const oldD = 0.08;
  const sx = newW / oldW;
  const sy = newH / oldH;
  const sz = newD / oldD;

  const yawRad = (10.55 * Math.PI) / 180;
  const cY = Math.cos(yawRad);
  const sY = Math.sin(yawRad);

  // Additional counter-clockwise tilt in radio-local XY so the top-right aerial leans up-left like V1
  const tiltRad = (24 * Math.PI) / 180;
  const cT = Math.cos(tiltRad);
  const sT = Math.sin(tiltRad);

  const keptPos: number[] = [];
  const keptUv: number[] = [];

  for (let i = 0; i < pos.count; i += 3) {
    // Transform triangle vertices into old radio-local frame
    const lxs: [number, number, number] = [0, 0, 0];
    const lys: [number, number, number] = [0, 0, 0];
    const lzs: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const dx = pos.getX(i + k) - oldCx;
      const dy = pos.getY(i + k) - oldCy;
      const dz = pos.getZ(i + k) - oldCz;
      lxs[k] = dx * cY - dz * sY;
      lys[k] = dy;
      lzs[k] = dx * sY + dz * cY;
    }
    const clx = (lxs[0] + lxs[1] + lxs[2]) / 3;
    const cly = (lys[0] + lys[1] + lys[2]) / 3;
    const isAerial = cly > oldH * 0.5 + 0.034 || (cly > oldH * 0.5 + 0.002 && clx < -oldW * 0.5 * 0.72);
    const isHandle = !isAerial && cly > oldH * 0.5 + 0.002;
    if (isHandle) continue;

    for (let k = 0; k < 3; k++) {
      let nlx: number;
      let nly: number;
      let nlz: number;
      if (isAerial) {
        // Re-anchor aerial base from old top-left (-0.112, +0.08, 0) to new top-right (+newW*0.5 - 0.016, +newH*0.5, -0.012)
        const ax = lxs[k] - -0.112;
        const ay = lys[k] - oldH * 0.5;
        const az = lzs[k];
        const rx = ax * cT - ay * sT;
        const ry = ax * sT + ay * cT;
        nlx = newW * 0.5 - 0.016 + rx * 0.94;
        nly = newH * 0.5 + ry * 0.94;
        nlz = -0.012 + az;
      } else {
        nlx = lxs[k] * sx;
        nly = lys[k] * sy;
        nlz = lzs[k] * sz;
      }
      // Rotate back by +yaw around Y and place at new radio center
      const wx = newCx + nlx * cY + nlz * sY;
      const wy = newCy + nly;
      const wz = newCz - nlx * sY + nlz * cY;
      keptPos.push(wx, wy, wz);
      if (uv) keptUv.push(uv.getX(i + k), uv.getY(i + k));
    }
  }

  flat.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(keptPos, 3));
  if (uv && keptUv.length === (keptPos.length / 3) * 2) {
    out.setAttribute("uv", new THREE.Float32BufferAttribute(keptUv, 2));
  }
  if (source.index) {
    const vCount = keptPos.length / 3;
    const indices = vCount > 65535 ? new Uint32Array(vCount) : new Uint16Array(vCount);
    for (let j = 0; j < vCount; j++) indices[j] = j;
    out.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  out.computeVertexNormals();
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
};

export const radioMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  const row = places.find((p) => p.id === "radio");
  const cx = row ? row.at[0] : -0.902;
  const cy = row ? row.at[1] : 0.958;
  const cz = row ? row.at[2] : -0.89;
  const rw = row ? row.size[0] : 0.202;
  const rh = row ? row.size[1] : 0.144;
  const rd = row ? row.size[2] : 0.068;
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

    bool isAerial = ly > hh + 0.002;
    bool isFront = !isAerial && lz > hd - 0.005;

    if (isAerial) {
      // Brushed chrome telescoping aerial (from top-right, leaning up-left, V1)
      diffuseColor.rgb = vec3(0.68, 0.67, 0.65);
      radioMetalMask = 0.85;
      radioRough = 0.22;
    } else if (isFront) {
      // Normalized faceplate coordinates (-1..1 across front face) so proportions stay crisp at V1 size
      float nx = lx / hw;
      float ny = ly / hh;
      float brush = 0.93 + 0.07 * sin(ly * 360.0 + lx * 24.0);
      // 1. Wide horizontal dark tuning dial band across the upper face
      bool inDialBox = nx >= -0.88 && nx <= 0.88 && ny >= 0.28 && ny <= 0.80;
      // 2. Horizontal brushed chrome grille slats on the lower-left
      bool inGrilleBox = nx >= -0.88 && nx <= 0.14 && ny >= -0.78 && ny <= 0.10;
      // 3. Prominent round speaker / tuning dial ring on the lower-right
      vec2 ringOffset = vec2(lx - hw * 0.55, ly + hh * 0.34);
      float ringR = length(ringOffset);
      float ringOuter = min(hw, hh) * 0.46;

      if (inDialBox) {
        float du = (nx + 0.88) / 1.76;
        float dv = (ny - 0.28) / 0.52;
        bool bezel = du < 0.028 || du > 0.972 || dv < 0.11 || dv > 0.89;
        if (bezel) {
          diffuseColor.rgb = vec3(0.60, 0.58, 0.54) * brush;
          radioMetalMask = 0.76;
          radioRough = 0.24;
        } else {
          vec3 dialCol = vec3(0.026, 0.025, 0.027);
          float majorTicks = smoothstep(0.76, 0.95, sin(du * 85.0)) * smoothstep(0.24, 0.34, dv) * (1.0 - smoothstep(0.68, 0.78, dv));
          float minorTicks = smoothstep(0.72, 0.92, sin(du * 170.0)) * smoothstep(0.36, 0.44, dv) * (1.0 - smoothstep(0.58, 0.66, dv));
          dialCol = mix(dialCol, vec3(0.48, 0.44, 0.36), clamp(majorTicks * 0.78 + minorTicks * 0.42, 0.0, 1.0));
          float bandLine = exp(-pow((dv - 0.50) / 0.045, 2.0));
          dialCol = mix(dialCol, vec3(0.38, 0.35, 0.30), bandLine * 0.48);
          float needle = exp(-pow((du - 0.62) / 0.011, 2.0)) * smoothstep(0.14, 0.22, dv) * (1.0 - smoothstep(0.80, 0.88, dv));
          dialCol = mix(dialCol, vec3(0.62, 0.14, 0.08), needle * 0.92);
          diffuseColor.rgb = dialCol;
          radioMetalMask = 0.08;
          radioRough = 0.18;
        }
      } else if (inGrilleBox) {
        float gv = (ny + 0.78) / 0.88;
        float slatPhase = fract(gv * 11.0);
        float slatBar = smoothstep(0.18, 0.30, slatPhase) * (1.0 - smoothstep(0.74, 0.86, slatPhase));
        float gu = (nx + 0.88) / 1.02;
        float marginShadow = smoothstep(0.0, 0.04, gu) * smoothstep(1.0, 0.96, gu);
        vec3 slotCol = vec3(0.046, 0.042, 0.039);
        vec3 chromeSlat = vec3(0.58, 0.55, 0.51) * brush * mix(0.84, 1.08, slatPhase);
        diffuseColor.rgb = mix(slotCol, chromeSlat * mix(0.75, 1.0, marginShadow), slatBar);
        radioMetalMask = mix(0.05, 0.74, slatBar);
        radioRough = mix(0.88, 0.26, slatBar);
      } else if (ringR < ringOuter) {
        if (ringR > ringOuter * 0.84) {
          float bevel = 0.86 + 0.18 * (ringOffset.y / (ringR + 1e-4));
          diffuseColor.rgb = vec3(0.60, 0.58, 0.54) * bevel;
          radioMetalMask = 0.78;
          radioRough = 0.22;
        } else if (ringR > ringOuter * 0.69) {
          diffuseColor.rgb = vec3(0.038, 0.035, 0.034);
          radioMetalMask = 0.10;
          radioRough = 0.78;
        } else {
          float radial = ringR / (ringOuter * 0.69);
          float dish = 0.80 + 0.24 * (1.0 - radial) - 0.14 * (ringOffset.y / (ringOuter * 0.69));
          float microRings = 0.94 + 0.06 * sin(radial * 42.0);
          diffuseColor.rgb = vec3(0.14, 0.125, 0.115) * dish * microRings;
          radioMetalMask = 0.42;
          radioRough = 0.34;
        }
      } else {
        float edgeTrim = smoothstep(0.006, 0.0, min(hw - abs(lx), hh - abs(ly)));
        vec3 faceCol = vec3(0.46, 0.42, 0.38) * brush;
        diffuseColor.rgb = mix(faceCol, vec3(0.18, 0.15, 0.13), edgeTrim * 0.65);
        radioMetalMask = 0.36;
        radioRough = 0.35;
      }
    } else {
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
  material.customProgramCacheKey = () => "world.room.radio.baked.v3";
  return material;
};

/** Disposes and clears all procedural textures owned by room surface materials. */
export const disposeRoomSurfaceTextures = (): void => {
  for (const tex of bottleLabelTextures.values()) tex.dispose();
  bottleLabelTextures.clear();
  for (const tex of calendarTextures.values()) tex.dispose();
  calendarTextures.clear();
};
