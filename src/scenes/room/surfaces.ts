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
 * room-009: Brushed stainless steel beer kegs with weathered yellow center band
 * (matching both the left keg stacks in V1/V3 and the right keg in V2).
 */
export const kegsMaterial = (tier: Tier, baked: BakedLight): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("steel", tier, { space: "room", baked, name: "room.stand-in.baked" });
  material.side = THREE.DoubleSide;
  // Neutral brushed stainless steel base (replaces dark muddy #636160).
  material.color.set("#cac7c0");
  material.metalness = 0.36;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#9e9b95");
  (u.wRough.value as THREE.Vector2).set(0.26, 0.42);
  // Tame noisy blotch stain that caused dark drum + bright streak artifacts.
  (u.wStain.value as THREE.Vector4).y = 0.07;
  (u.wDetail.value as THREE.Vector4).z = 0.16;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `  {
    // Left/back stacks use 0.45 m tall kegs; right keg uses 0.60 m.
    float kegH = wRoom.x < 0.0 ? 0.45 : 0.60;
    float h = fract(max(wRoom.y, 0.0) / kegH);
    // Horizontal brushed stainless micro-bands
    float brush = 0.95 + 0.05 * sin(h * 110.0 + wRoom.x * 8.0);
    // Slightly darker top/bottom chimes and rolling-rib crevices (ribs sit at h = 1/3 and 2/3)
    float ribCrevice = exp(-pow((h - 0.333) / 0.022, 2.0)) + exp(-pow((h - 0.667) / 0.022, 2.0));
    float chime = smoothstep(0.06, 0.0, h) + smoothstep(0.94, 1.0, h);
    float steelMod = brush * (1.0 - 0.22 * ribCrevice - 0.18 * chime);
    // Painted yellow identification band between the two rolling ribs (h in 0.36..0.64)
    float sideFace = 1.0 - smoothstep(0.45, 0.85, abs(wNormal.y));
    float bandMask = sideFace * smoothstep(0.35, 0.385, h) * (1.0 - smoothstep(0.615, 0.65, h));
    // Subtle scuff wear on the ochre-yellow paint
    float wear = clamp(0.86 + 0.14 * sin(wRoom.x * 29.0 + wRoom.z * 23.0 + h * 40.0), 0.74, 1.0);
    vec3 yellowPaint = vec3(0.33, 0.172, 0.018) * wear;
    diffuseColor.rgb = mix(diffuseColor.rgb * steelMod, yellowPaint * (1.0 - 0.12 * ribCrevice), bandMask * 0.90);
  }
#include <roughnessmap_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "world.room.kegs.baked";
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
  material.color.set("#6b5244");
  material.metalness = 0.25;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#4a382e");
  (u.wRough.value as THREE.Vector2).set(0.48, 0.62);
  (u.wStain.value as THREE.Vector4).y = 0.06;
  return material;
};

export const fanRotorMaterial = (tier: Tier): THREE.MeshPhysicalMaterial => {
  const material = worldMaterial("plain", tier, { space: "object", name: "room.stand-in.plain" });
  material.side = THREE.DoubleSide;
  material.color.set("#664c3e");
  material.metalness = 0.10;
  const u = (material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  (u.wColourB.value as THREE.Color).set("#443026");
  (u.wRough.value as THREE.Vector2).set(0.58, 0.76);
  (u.wStain.value as THREE.Vector4).y = 0.08;

  const baseCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    baseCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `  {
    // Object-space radius from hub: motor housing & blade irons (r < 0.185) are aged bronze,
    // blades (r >= 0.185) are dark walnut wood with subtle lengthwise grain.
    float r = length(wAt.xz);
    float bladeMask = smoothstep(0.175, 0.195, r);
    float angle = atan(wAt.z, wAt.x);
    float grain = 0.90 + 0.10 * sin(angle * 48.0 + r * 28.0);
    vec3 bronze = vec3(0.28, 0.20, 0.16) * (0.92 + 0.08 * sin(wAt.y * 90.0));
    vec3 walnut = vec3(0.18, 0.12, 0.09) * grain;
    diffuseColor.rgb = mix(bronze, walnut, bladeMask);
  }
#include <roughnessmap_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "world.room.fan.rotor";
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
