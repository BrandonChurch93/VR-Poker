// Room surface & prop materials and geometry refinements for room-004 through room-009.
// Every material wraps worldMaterial() so it inherits the shared baked light map (or live lights),
// ACES tone mapping, and the `standins` diagnostic flag without modifying config/look.json or src/world/.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldMaterial, type BakedLight, type Tier } from "../../world";
import { door, fan, lamp, places, shell } from "./layout";

/**
 * room-006: Olive-ochre plaster walls (warm ochre near the lamp, grey-olive away from it),
 * cool grey-olive lower dado band, and muted grey-stone peeled plaster patches without
 * peach bias or heavy brown blotches under Join 37's G3 working grade.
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
