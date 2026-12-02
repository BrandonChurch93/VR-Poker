// The shared materials (kit/03-METHOD.md, The clay and the cloth): the clay, the eye, the room's plaster, wood, steel
// and floor, and the cloths. One program for all of them: three.js's own lit material with one patch that adds the
// surface detail (src/world/textures.ts) at its size in metres, and, on what stands still in the room, the three
// baked light groups in place of the live lights' matte light. Every number is config/look.json's (materials, bake).
import * as THREE from "three";
import { look } from "../core/config";
import { STAND_IN_COLOUR } from "../core/parts";
import { groupGains, layerPixels, materialNumbers, type MaterialName, type MaterialNumbers } from "./look";
import { makeLayer, type Layer } from "./textures";

export type Tier = "rough" | "preview" | "film";
/** Where a surface's detail is laid: on the thing itself (it moves with it), in the room (walls, floor), or by the shape's own UVs. */
export type Space = "object" | "room" | "uv";

const layers = new Map<string, { layer: Layer; texture: THREE.DataTexture }>();
/** The surface picture of a material at a tier's size, made once and kept. */
export const layerOf = (name: MaterialName, tier: Tier): { layer: Layer; texture: THREE.DataTexture } => {
  const px = layerPixels(tier);
  const key = `${name}.${px}`;
  let kept = layers.get(key);
  if (!kept) {
    const layer = makeLayer(materialNumbers(name).layer, px);
    const texture = new THREE.DataTexture(layer.data, px, px, THREE.RGBAFormat, THREE.UnsignedByteType);
    texture.name = `world.layer.${key}`;
    texture.colorSpace = THREE.NoColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = look.materials.anisotropy;
    texture.needsUpdate = true;
    kept = { layer, texture };
    layers.set(key, kept);
  }
  return kept;
};
/** What the layers made so far weigh on the card: bytes with their smaller copies. */
export const layerBytes = (): { names: string[]; bytes: number } => {
  let bytes = 0;
  for (const { layer } of layers.values()) bytes += Math.round((layer.px * layer.px * 4 * 4) / 3);
  return { names: [...layers.keys()], bytes };
};

/** The room's baked light, shared by every material that stands still in it. The room sets the levels and the bulb each frame. */
export interface BakedLight {
  uBake: { value: THREE.Texture | null };
  uTops: { value: THREE.Vector3 };
  uGain: { value: THREE.Vector3 };
  uLampColour: { value: THREE.Color };
  uNeonColour: { value: THREE.Color };
  uFillColour: { value: THREE.Color };
  lampLevel: { value: number };
  neonLevel: { value: number };
  /** The bulb and the neon's tube in room space. */
  uBulb: { value: THREE.Vector3 };
  uTube: { value: THREE.Vector3 };
  uRelight: { value: THREE.Vector3 };
  flagged: { value: number };
  uFlagColour: { value: THREE.Color };
}
export const bakedLight = (map: THREE.Texture | null, tops: readonly [number, number, number]): BakedLight => {
  const gains = groupGains();
  return {
    uBake: { value: map },
    uTops: { value: new THREE.Vector3(tops[0], tops[1], tops[2]) },
    uGain: { value: new THREE.Vector3(gains.lamp, gains.neon, gains.fill) },
    uLampColour: { value: new THREE.Color(look.lightGroups.lamp.colour) },
    uNeonColour: { value: new THREE.Color(look.lightGroups.neon.colour) },
    uFillColour: { value: new THREE.Color(look.lightGroups.fill.sky) },
    lampLevel: { value: 1 },
    neonLevel: { value: 1 },
    uBulb: { value: new THREE.Vector3() },
    uTube: { value: new THREE.Vector3() },
    uRelight: { value: new THREE.Vector3(look.bake.relight, look.bake.relightSoft, look.bake.shine) },
    flagged: { value: 0 },
    uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) },
  };
};

const PARS_VERTEX = /* glsl */ `
varying vec3 wAt;
varying vec3 wNormal;
varying vec2 wUv;
varying vec3 wRoom;
`;
// Where a pattern is cut from. It is put right after three.js's begin_vertex, where \`transformed\` is still the
// point as the file has it: before morphtarget_vertex and skinning_vertex move it. The normal that picks which of
// the three faces a point reads is the file's too (\`normal\`), not \`objectNormal\`: three.js has turned that one by
// the morphs and the bones already (morphnormal_vertex, skinnormal_vertex stand before begin_vertex). So on a
// mesh that bones or morphs move, a pattern stays on the cloth: the same point reads the same value at every pose.
// On a still mesh \`objectNormal\` is \`normal\`, and nothing changes.
export const AT_VERTEX = /* glsl */ `
#ifdef W_ROOM
  wAt = (modelMatrix * vec4(transformed, 1.0)).xyz;
  wNormal = normalize(mat3(modelMatrix) * vec3(normal));
#else
  wAt = transformed;
  wNormal = vec3(normal);
#endif
  wUv = uv;
  wRoom = (modelMatrix * vec4(transformed, 1.0)).xyz;
`;
const PARS_FRAGMENT = /* glsl */ `
uniform sampler2D wLayer;
uniform vec4 wDetail; // repeats a metre, slope to metres a metre, cavity, repeats across the UVs
uniform vec3 wColourB;
uniform vec2 wRough;
uniform vec4 wStain; // repeats a metre, amount, band height, band softness
uniform vec3 wBand;
uniform vec3 wBandOff; // no band where the room's x is past this, and the room's z past this; how soft that end is, in metres
uniform vec3 wBandOffLeft; // the same for the left wall: no band where the room's x is under this, and the room's z past this; how soft
varying vec3 wAt;
varying vec3 wNormal;
varying vec2 wUv;
varying vec3 wRoom;
#ifdef W_BAKED
uniform sampler2D uBake;
uniform vec3 uTops;
uniform vec3 uGain;
uniform vec3 uLampColour;
uniform vec3 uNeonColour;
uniform vec3 uFillColour;
uniform float lampLevel;
uniform float neonLevel;
uniform vec3 uBulb;
uniform vec3 uTube;
uniform vec3 uRelight;
#endif
// The stand-in flag: in the \`standins\` view a flagged material is the one stand-in colour, baked or not.
uniform float flagged;
uniform vec3 uFlagColour;
// Mikkelsen's surface gradient: turns the normal by a height's change across the screen, in metres.
vec3 wTurned(vec3 at, vec3 n, vec2 dH, float face) {
  vec3 sx = dFdx(at);
  vec3 sy = dFdy(at);
  vec3 r1 = cross(sy, n);
  vec3 r2 = cross(n, sx);
  float det = dot(sx, r1) * face;
  vec3 grad = sign(det) * (dH.x * r1 + dH.y * r2);
  return normalize(abs(det) * n - grad);
}
`;
// After the colour is set: read the layer once (three faces blended by the normal, or the UVs), keep what the later steps need.
const AT_COLOUR = /* glsl */ `
  float wHeight;
  float wTone;
  vec2 wDH;
  {
#ifdef W_UV
    vec2 p = wUv * wDetail.w;
    vec4 s = texture2D(wLayer, p);
    vec2 g = (s.rg - 0.5) * wDetail.y / wDetail.x;
    wDH = vec2(dot(g, dFdx(p)), dot(g, dFdy(p)));
    wHeight = s.b;
    wTone = s.a;
#else
    vec3 w = pow(abs(normalize(wNormal)), vec3(6.0));
    w /= (w.x + w.y + w.z);
    vec3 p = wAt * wDetail.x;
    // Only the faces that count are read: on a flat wall that is one of the three.
    vec4 sx = vec4(0.5, 0.5, 0.0, 0.0);
    vec4 sy = sx;
    vec4 sz = sx;
    if (w.x > 0.004) sx = texture2D(wLayer, p.zy);
    if (w.y > 0.004) sy = texture2D(wLayer, p.xz);
    if (w.z > 0.004) sz = texture2D(wLayer, p.xy);
    vec3 g = w.x * vec3(0.0, sx.g - 0.5, sx.r - 0.5) + w.y * vec3(sy.r - 0.5, 0.0, sy.g - 0.5) + w.z * vec3(sz.r - 0.5, sz.g - 0.5, 0.0);
    g *= wDetail.y;
    wDH = vec2(dot(g, dFdx(wAt)), dot(g, dFdy(wAt)));
    wHeight = dot(w, vec3(sx.b, sy.b, sz.b));
    wTone = dot(w, vec3(sx.a, sy.a, sz.a));
#endif
    vec3 q = wAt * wStain.x;
    float slow = 2.0 * texture2D(wLayer, vec2(q.x + q.z * 0.61, q.y + q.z * 0.37 + q.x * 0.23)).b - 1.0;
    diffuseColor.rgb = mix(diffuseColor.rgb, wColourB, clamp(wTone, 0.0, 1.0));
#ifdef W_BAND
    // The painted band: the wall's second coat below a line, where the top coat is not gone.
    float below = 1.0 - smoothstep(wStain.z - wStain.w, wStain.z + wStain.w, wRoom.y + (slow) * wStain.w * 2.0);
    // Where the band ends: each wall follows the approved picture that shows it (the right wall is V2's: no band).
    below *= 1.0 - step(wBandOff.x, wRoom.x) * smoothstep(wBandOff.y - wBandOff.z, wBandOff.y + wBandOff.z, wRoom.z);
    below *= 1.0 - step(wRoom.x, wBandOffLeft.x) * smoothstep(wBandOffLeft.y - wBandOffLeft.z, wBandOffLeft.y + wBandOffLeft.z, wRoom.z);
    diffuseColor.rgb = mix(diffuseColor.rgb, wBand, below * (1.0 - clamp(wTone, 0.0, 1.0)));
#endif
    diffuseColor.rgb *= (1.0 + wStain.y * slow) * (1.0 - wDetail.z * (1.0 - wHeight));
  }
`;
const AT_ROUGH = /* glsl */ `
  roughnessFactor = mix(wRough.x, wRough.y, clamp(wTone, 0.0, 1.0));
`;
const AT_NORMAL = /* glsl */ `
  vec3 wFlat = normal;
  normal = wTurned(-vViewPosition, normal, wDH, faceDirection);
`;
// What stands still takes its matte light from the bake: the three groups added, each with its colour and level.
// It does not run the live lights at all (that is the cost of a lit material, for nothing it shows): it reads the
// bake, the shadow of what moves, and a simple shine from the bulb and the tube, which the bake lets through.
const BAKED_LIGHTS = /* glsl */ `
  {
    vec3 kept = texture2D(uBake, wUv).rgb;
    vec3 value = kept * kept * uTops;
    vec3 toEye = normalize(vViewPosition);
    vec3 toBulb = normalize((viewMatrix * vec4(uBulb, 1.0)).xyz + vViewPosition);
    vec3 toTube = normalize((viewMatrix * vec4(uTube, 1.0)).xyz + vViewPosition);
    float turn = mix(1.0, (max(dot(normal, toBulb), 0.0) + uRelight.y) / (max(dot(wFlat, toBulb), 0.0) + uRelight.y), uRelight.x);
    float shade = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
    shade = getShadow(spotShadowMap[0], spotLightShadows[0].shadowMapSize, spotLightShadows[0].shadowIntensity, spotLightShadows[0].shadowBias, spotLightShadows[0].shadowRadius, vSpotLightCoord[0]);
#endif
    vec3 fromLamp = uLampColour * (lampLevel * uGain.x * value.r * shade);
    vec3 fromNeon = uNeonColour * (neonLevel * uGain.y * value.g);
    vec3 sum = fromLamp * turn + fromNeon + uFillColour * (uGain.z * value.b);
    reflectedLight.indirectDiffuse = sum * material.diffuseColor;
    // The shine: tighter and stronger the smoother the surface.
    float tight = 2.0 / max(material.roughness * material.roughness * material.roughness * material.roughness, 0.002);
    float shineLamp = pow(max(dot(normal, normalize(toBulb + toEye)), 0.0), tight);
    float shineNeon = pow(max(dot(normal, normalize(toTube + toEye)), 0.0), tight);
    reflectedLight.directSpecular = material.specularColor * uRelight.z * (tight * 0.04) * (fromLamp * shineLamp + fromNeon * shineNeon);
    if (flagged > 0.5) {
      reflectedLight.directSpecular = vec3(0.0);
      reflectedLight.indirectDiffuse = uFlagColour;
    }
  }
`;

/** The last word before the pixel is written: a flagged material is the stand-in colour and nothing else. */
export const AT_FLAG = /* glsl */ `if (flagged > 0.5) outgoingLight = uFlagColour;`;

/** Flags one of the shared materials (or takes the flag off): the \`standins\` view of a thing that wears it. */
export const flagMaterial = (material: THREE.Material, on: boolean): void => {
  const uniforms = (material as unknown as { uniforms?: { flagged?: { value: number } } }).uniforms;
  if (uniforms?.flagged) uniforms.flagged.value = on ? 1 : 0;
};

export interface WorldMaterialOptions {
  space?: Space;
  /** The room's baked light: the material then takes its matte light from the bake. */
  baked?: BakedLight | null;
  /** How many metres the UVs' 0 to 1 covers (space "uv"). */
  uvMetres?: number;
  name?: string;
}

/** One of the shared materials, by name, at a tier. */
export const worldMaterial = (name: MaterialName, tier: Tier, options: WorldMaterialOptions = {}): THREE.MeshPhysicalMaterial => {
  const n: MaterialNumbers = materialNumbers(name);
  const { layer, texture } = layerOf(name, tier);
  const space = options.space ?? "object";
  const material = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(n.colourA), roughness: n.roughness[0], metalness: n.metalness });
  material.name = options.name ?? `world.${name}`;
  if (n.sheen) {
    material.sheen = n.sheen;
    material.sheenColor = new THREE.Color(n.sheenColour ?? "#ffffff");
    material.sheenRoughness = 0.5;
  }
  const defines: Record<string, string> = {};
  if (space === "room") defines.W_ROOM = "";
  if (space === "uv") defines.W_UV = "";
  if (options.baked) defines.W_BAKED = "";
  if (n.bandColour !== undefined) defines.W_BAND = "";
  material.defines = { ...material.defines, ...defines };
  const uniforms: Record<string, { value: unknown }> = {
    wLayer: { value: texture },
    // The picture's slope byte is worth layer.slope of the whole height for one side; the height is depthM deep and one side is tileM long.
    wDetail: { value: new THREE.Vector4(1 / n.tileM, (2 * layer.slope * n.depthM) / n.tileM, n.cavity, (options.uvMetres ?? 1) / n.tileM) },
    wColourB: { value: new THREE.Color(n.colourB) },
    wRough: { value: new THREE.Vector2(n.roughness[0], n.roughness[1]) },
    wStain: { value: new THREE.Vector4(1 / n.stainTileM, n.stain, n.bandY ?? 0, n.bandSoft ?? 1) },
    wBand: { value: new THREE.Color(n.bandColour ?? "#000000") },
    wBandOff: { value: new THREE.Vector3(n.bandOff?.xFrom ?? 1e6, n.bandOff?.zFrom ?? 1e6, n.bandOff?.softM ?? 1) },
    wBandOffLeft: { value: new THREE.Vector3(n.bandOffLeft?.xTo ?? -1e6, n.bandOffLeft?.zFrom ?? 1e6, n.bandOffLeft?.softM ?? 1) },
    flagged: { value: 0 },
    uFlagColour: { value: new THREE.Color(STAND_IN_COLOUR) },
    ...(options.baked ?? {}),
  };
  // The uniforms are kept on the material, so whoever holds it can read the levels the room hands on.
  (material as unknown as { uniforms: typeof uniforms }).uniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${PARS_VERTEX}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${AT_VERTEX}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${PARS_FRAGMENT}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${AT_COLOUR}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${AT_ROUGH}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${AT_NORMAL}`)
      .replace("#include <lights_fragment_begin>", `#ifdef W_BAKED\n${BAKED_LIGHTS}\n#else\n#include <lights_fragment_begin>`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#endif")
      .replace("#include <opaque_fragment>", `${AT_FLAG}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `world.${Object.keys(defines).sort().join(".")}`;
  return material;
};

/** The eye: glossy white, a painted iris and pupil about the eye's own forward axis (+z of the eyeball), a clear coat for the lamp's highlight. */
export const eyeMaterial = (): THREE.MeshPhysicalMaterial => {
  const e = look.materials.eye;
  const material = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(e.white), roughness: e.roughness, metalness: 0, clearcoat: e.clearcoat, clearcoatRoughness: e.roughness });
  material.name = "world.eye";
  const uniforms = {
    wIris: { value: new THREE.Color(e.iris) },
    wIrisEdge: { value: new THREE.Color(e.irisEdge) },
    wPupil: { value: new THREE.Color(e.pupil) },
    wEye: { value: new THREE.Vector4(Math.cos(e.irisRadians), Math.cos(e.pupilRadians), 0, 0) },
    wForward: { value: new THREE.Vector3(0, 0, 1) },
    wMiddle: { value: new THREE.Vector3(0, 0, 0) },
  };
  (material as unknown as { uniforms: typeof uniforms }).uniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\n  wAt = transformed;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 wAt;\nuniform vec3 wIris;\nuniform vec3 wIrisEdge;\nuniform vec3 wPupil;\nuniform vec4 wEye;\nuniform vec3 wForward;\nuniform vec3 wMiddle;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
  {
    float c = dot(normalize(wAt - wMiddle), wForward);
    float iris = smoothstep(wEye.x - 0.012, wEye.x + 0.004, c);
    float edge = 1.0 - smoothstep(wEye.x, mix(wEye.x, wEye.y, 0.35), c);
    float pupil = smoothstep(wEye.y - 0.006, wEye.y + 0.004, c);
    // The iris is painted with fine lines out from the pupil.
    vec3 r = wAt - wMiddle - wForward * dot(wAt - wMiddle, wForward);
    float lines = 0.85 + 0.15 * sin(atan(r.y, r.x) * 46.0);
    vec3 painted = mix(wIris * lines, wIrisEdge, edge);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(painted, wPupil, pupil), iris);
  }`,
      );
  };
  // The point of light in the eye stays the bulb's while the wide light stands over it (M51; src/world/lights.ts).
  // The world's own eye keeps its point on its own ball (W_EYE_OWN_POINT): `eyesPoint` is for a built eye under a lid.
  if ((look.lightGroups.lamp.wide as { eyesFromBulb?: boolean }).eyesFromBulb === true) material.defines = { ...material.defines, W_EYE_FROM_BULB: "", W_EYE_OWN_POINT: "" };
  material.customProgramCacheKey = () => (material.defines?.W_EYE_FROM_BULB === undefined ? "world.eye" : "world.eye.from-bulb");
  return material;
};
