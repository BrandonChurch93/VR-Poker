// The room's shapes as made by pipeline/blender/room/build_room.py (public/models/room/room.<set>.glb), drawn in the
// one plain stand-in material. Every part here is still a stand-in and flags itself as one (src/core/CONTRACT.md, F):
// the shapes are the unit's first real shapes, but no part is built until its own checks of kit/03-METHOD.md pass,
// and the clay, the light and the smoke are the Look lock's (Phase 3). Nothing here is a look.
//
// The file holds no material and no place of its own: the shapes sit in room space (layout.ts wrote the places the
// script read), and what moves was made about the point it turns on. draw() places everything from the world alone.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { config, look } from "../../core/config";
import { STAND_IN_COLOUR, standIn } from "../../core/parts";
import { valueAt } from "../../core/random";
import type { Ctx, FrameInfo, Stage, World } from "../../core/world";
import type { RoomDrawing } from "./build";
import { beads, door, fan, lamp, neon, places, smoke, timing, type Place, type RoomPart } from "./layout";
import { dartboardMaterial } from "./dartboard";
import {
  buildFanRodGeometry,
  buildFanRotorGeometry,
  buildFanTasselGeometry,
  fanRodMaterial,
  fanRotorMaterial,
  fanTasselMaterial,
} from "./fan";
import { BULB_HDR_GAIN, buildLampGeometries, lampDomeInsideY, lampInsideMaterial, lampShadeMaterial } from "./lamp";
import {
  MERGED_BAKED_PROP_NAMES,
  ROOM_MERGE_DEFAULT,
  mergeBakedPropsGeometry,
  mergeFanRailGeometry,
  mergeLampGlowGeometry,
  mergedBakedPropsMaterial,
  mergedFanRailMaterial,
  mergedLampGlowMaterial,
  type MergedBakedPropName,
} from "./merge";
import { lampPlaces } from "./room";
import {
  beadsRailMaterial,
  beadsStrandMaterial,
  buildBeadStrandGeometry,
  buildBeadsRailGeometry,
  buildNeonTubeGeometry,
  buildPhoneCradleGeometry,
  buildPhoneGeometry,
  buildPullCordGeometry,
  calendarMaterial,
  cratesMaterial,
  disposeRoomSurfaceTextures,
  doorFrameMaterial,
  extractPhoneFrontUv,
  floorMaterial,
  kegsMaterial,
  neonBackingMaterial,
  neonTubeMaterial,
  phoneCradleMaterial,
  phoneMaterial,
  pullCordMaterial,
  radioMaterial,
  reshapeCratesGeometry,
  reshapeShelfGeometry,
  shelfMaterial,
  wallsMaterial,
} from "./surfaces";
import { addGroups, bakedLight, benchAsk, buildBench, buildLights, buildSmoke, showBench, showLights, groupGains, flagMaterial, worldMaterial, type MaterialName } from "../../world";
import { builtCigarTip } from "../sal/built";

export type ShapeSet = "rough" | "film";
/** The smaller set runs live and in tests; preview and film draw the film set (config.tiers). */
export const shapeSetOf = (tier: Stage["tier"]): ShapeSet => (tier === "rough" ? "rough" : "film");
/** Under the page's base and under public/. */
export const shapeFile = (set: ShapeSet): string => `models/room/room.${set}.glb`;

/** Which part of parts/PARTS.json each object of the file stands in for. */
export const SHAPE_PARTS: Record<string, RoomPart> = {
  "room.walls": "room.walls",
  "room.floor": "room.floor",
  "room.door": "room.door",
  "room.kegs": "room.kegs",
  "room.crates": "room.crates",
  "room.shelf": "room.shelf",
  "room.lamp": "room.lamp",
  "room.lamp.bulb": "room.lamp",
  "room.lamp-chain": "room.lamp-chain",
  "room.fan": "room.fan",
  "room.fan.rotor": "room.fan",
  "room.beads.strand": "room.beads",
  "room.neon-sign": "room.neon-sign",
  "room.neon-sign.tube": "room.neon-sign",
  "room.dartboard": "room.dartboard",
  "room.radio": "room.radio",
  "room.phone": "room.phone",
  "room.calendar": "room.calendar",
};
export const SHAPE_NAMES: readonly string[] = Object.keys(SHAPE_PARTS);

/** The room's light map beside a set's shapes (pipeline/blender/room/bake_light.py): one picture, three groups. */
export const lightFile = (set: ShapeSet): string => `models/room/room.${set}.light.png`;
export const lightRecordFile = (set: ShapeSet): string => `models/room/room.${set}.light.json`;
/** The objects that stand still and carry the map; what moves keeps the plain stand-in rule. */
export const LIGHT_MAPPED: readonly string[] = ["room.walls", "room.floor", "room.door", "room.kegs", "room.crates", "room.shelf", "room.neon-sign", "room.dartboard", "room.radio", "room.phone", "room.calendar"];
/** The record bake_light.py writes beside the picture. */
export interface LightRecord {
  set: string;
  size: number;
  samples: number;
  bytes: number;
  objects: string[];
  groups: Record<"lamp" | "neon" | "fill", { top: number; mean: number; seconds: number }>;
}
export interface RoomLight {
  record: LightRecord;
  map: THREE.Texture;
}
/** Reads the light map in a page. Null (with a warning) if it is not there: the plain stand-in light is drawn then. */
export const loadLight = async (base: string, set: ShapeSet): Promise<RoomLight | null> => {
  try {
    const answer = await fetch(`${base}${lightRecordFile(set)}`);
    if (!answer.ok) throw new Error(`${lightRecordFile(set)}: ${answer.status}`);
    const record = (await answer.json()) as LightRecord;
    const map = await new THREE.TextureLoader().loadAsync(`${base}${lightFile(set)}`);
    // Numbers, not a picture: no colour space; the file's UVs are glTF's (v down); no smaller copies, so that a
    // piece's edge never takes its neighbour's light from a far copy.
    map.colorSpace = THREE.NoColorSpace;
    map.flipY = false;
    map.generateMipmaps = false;
    map.minFilter = THREE.LinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    return { record, map };
  } catch (problem) {
    console.warn("room: the light map could not be read; the plain stand-in light is drawn instead.", problem);
    return null;
  }
};

/**
 * How the three groups of the light map are added (kit/03-METHOD.md: the app adds the groups, so the lamp can dim and
 * go out). The sum and each group's strength are the shared look's now (src/world, config/look.json: lightGroups.<group>.baked);
 * this name stays for whoever read it here.
 */
export const LIGHT_MAP: { readonly lamp: number; readonly neon: number; readonly fill: number } = groupGains();
export { addGroups };

/** Which shared material each still object of the room wears (src/world, config/look.json: materials). `plain` has no material of its own yet. */
export const ROOM_MATERIALS: Record<string, MaterialName> = {
  "room.walls": "plaster",
  "room.floor": "floor",
  "room.door": "wood",
  "room.kegs": "steel",
  "room.crates": "wood",
  "room.shelf": "wood",
};

/**
 * What the room may weigh in the rough set, of budgets.rough (200,000 triangles, 100 draw calls for the whole game).
 * PROPOSED by the room builder to the lead (plan of 1:38 AM MT, Dec 2, 2026); not yet a number of config/showcase.json.
 * When the lead writes it there, this constant goes and the config's is read.
 */
export const PROPOSED_SHARE = { triangles: 40000, drawCalls: 20 } as const;

export interface RoomShapes {
  set: ShapeSet;
  /** The file's objects by name, each a mesh with its place. */
  meshes: Map<string, THREE.Mesh>;
  triangles: Record<string, number>;
  total: number;
}

/** Reads a room file: its bytes (a test, with no page) or its address (a page). Throws if an object is missing. */
export const loadShapes = async (source: ArrayBuffer | string, set: ShapeSet): Promise<RoomShapes> => {
  const loader = new GLTFLoader();
  const gltf = typeof source === "string" ? await loader.loadAsync(source) : await loader.parseAsync(source, "");
  const meshes = new Map<string, THREE.Mesh>();
  const triangles: Record<string, number> = {};
  let total = 0;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // The exporter may write a dot of a name another way; the name the script gave is kept in the node's extras.
    const name = (mesh.userData.name as string | undefined) ?? mesh.name;
    meshes.set(name, mesh);
    const g = mesh.geometry;
    const n = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
    triangles[name] = n;
    total += n;
  });
  for (const name of SHAPE_NAMES) if (!meshes.has(name)) throw new Error(`room: ${shapeFile(set)} holds no object named ${name}`);
  return { set, meshes, triangles, total };
};

/**
 * The plain stand-in light (part room.light-bake) and the one plain stand-in material, together: no scene lights
 * (so nobody else's material is touched), one flat colour for every part, made brighter or darker by where the bulb
 * hangs now and how bright it is, by what the lit table throws back up, by the neon, and by a little fill. Nothing is
 * shadowed; the bulb only lights what the shade's rim lets it see. It is here so that a shape can be read as a shape
 * and the lamp going out can be seen. Starting numbers of the room builder; not a look, and not the clay.
 */
const LIGHT = {
  colour: 0x9a968c,
  fill: 0.2,
  /** How much more of the fill falls on what faces up than on what faces down. */
  fillFromAbove: 0.35,
  lamp: 2.6,
  lampFall: 1.0,
  /** What the lamp gives above the rim's line: the glow through and off the shade. */
  lampSpill: 0.05,
  /** What the lit table and floor throw back into the room, from the table's middle, wrapped round every shape. */
  bounce: 1.1,
  bounceFall: 0.35,
  neon: 0.5,
  neonFall: 1.4,
} as const;

const VERTEX = /* glsl */ `
varying vec3 vAt;
varying vec3 vNormal;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  vAt = mvPosition.xyz;
  vNormal = transformedNormal;
}`;
const FRAGMENT = /* glsl */ `
uniform vec3 colour;
uniform vec3 lampAt;
uniform vec3 lampDown;
uniform float lampCos;
uniform float lampLevel;
uniform vec3 neonAt;
uniform vec3 neonColour;
uniform float neonLevel;
uniform vec4 light; // fill, fill from above, lamp, lamp spill
uniform vec3 fall; // lamp, neon, bounce
uniform vec3 bounceAt;
uniform float bounce;
uniform float flagged;
varying vec3 vAt;
varying vec3 vNormal;
float lambert(vec3 n, vec3 to) { return max(dot(n, normalize(to)), 0.0); }
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  vec3 toLamp = (viewMatrix * vec4(lampAt, 1.0)).xyz - vAt;
  vec3 down = normalize((viewMatrix * vec4(lampDown, 0.0)).xyz);
  float inCone = smoothstep(lampCos - 0.12, lampCos + 0.06, dot(-normalize(toLamp), down));
  float fromLamp = lampLevel * light.z * mix(light.w, 1.0, inCone) * lambert(n, toLamp) / (1.0 + fall.x * dot(toLamp, toLamp));
  vec3 toNeon = (viewMatrix * vec4(neonAt, 1.0)).xyz - vAt;
  float fromNeon = neonLevel * lambert(n, toNeon) / (1.0 + fall.y * dot(toNeon, toNeon));
  vec3 toBounce = (viewMatrix * vec4(bounceAt, 1.0)).xyz - vAt;
  float wrapped = 0.5 + 0.5 * dot(n, normalize(toBounce));
  float fromBounce = lampLevel * bounce * wrapped * wrapped / (1.0 + fall.z * dot(toBounce, toBounce));
  float fill = light.x * (1.0 + light.y * dot(n, up));
  vec3 lit = colour * (fill + fromLamp + fromBounce) + colour * neonColour * fromNeon;
  gl_FragColor = vec4(mix(lit, colour, flagged), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const BAKED_VERTEX = /* glsl */ `
varying vec2 vLight;
void main() {
  #include <begin_vertex>
  #include <project_vertex>
  vLight = uv;
}`;
const BAKED_FRAGMENT = /* glsl */ `
uniform sampler2D map;
uniform vec3 tops; // what a full channel is worth: lamp, neon, fill
uniform vec3 gain; // lamp, neon, fill
uniform vec3 colour;
uniform vec3 lampColour;
uniform vec3 neonColour;
uniform vec3 fillColour;
uniform float lampLevel;
uniform float neonLevel;
uniform float flagged;
varying vec2 vLight;
void main() {
  vec3 kept = texture2D(map, vLight).rgb;
  vec3 value = kept * kept * tops;
  vec3 light = lampColour * (lampLevel * gain.x * value.r) + neonColour * (neonLevel * gain.y * value.g) + fillColour * (gain.z * value.b);
  gl_FragColor = vec4(mix(colour * light, colour, flagged), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);
const clamp = (v: number, lo: number, hi: number, fallback = lo): number => (Number.isNaN(v) ? fallback : Math.min(hi, Math.max(lo, v)));
const safeTickOf = (tick: number): number => (Number.isFinite(tick) ? clamp(tick, -1e12, 1e12, 0) : 0);

export const buildRoomShapes = (
  stage: Stage,
  ctx: Ctx,
  shapes: RoomShapes,
  light: RoomLight | null = null,
  options?: { mergeDraws?: boolean },
): RoomDrawing => {
  const roomMergeSearch = typeof location !== "undefined" ? new URLSearchParams(location.search).get("roomMerge") : null;
  const mergeDraws =
    options?.mergeDraws ?? (roomMergeSearch === "1" ? true : roomMergeSearch === "0" ? false : ROOM_MERGE_DEFAULT);
  const hz = ctx.clock.tickHz;
  const plainColour = new THREE.Color(LIGHT.colour);
  const flagColour = new THREE.Color(STAND_IN_COLOUR);
  const uniforms = {
    colour: { value: plainColour.clone() },
    lampAt: { value: new THREE.Vector3() },
    lampDown: { value: new THREE.Vector3(0, -1, 0) },
    // The bulb sees out under the rim: the half angle from the bulb to the rim's edge.
    lampCos: { value: Math.cos(Math.atan2(lamp.shadeAcross / 2, lamp.bulbAboveRim)) },
    lampLevel: { value: 1 },
    neonAt: { value: new THREE.Vector3(neon.at[0], neon.at[1], neon.at[2]) },
    neonColour: { value: new THREE.Color(neon.colour) },
    neonLevel: { value: 1 },
    light: { value: new THREE.Vector4(LIGHT.fill, LIGHT.fillFromAbove, LIGHT.lamp, LIGHT.lampSpill) },
    fall: { value: new THREE.Vector3(LIGHT.lampFall, LIGHT.neonFall, LIGHT.bounceFall) },
    bounceAt: { value: new THREE.Vector3(lamp.pivot[0], config.seat.tableHeightM, lamp.pivot[2]) },
    bounce: { value: LIGHT.bounce },
    flagged: { value: 0 },
  };
  /** The one plain stand-in material: every shape of the room wears it. */
  const plain = new THREE.ShaderMaterial({ name: "room.stand-in.plain", uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide });
  /**
   * The light map's materials: the shared look's (src/world), each taking its matte light from the three groups added.
   * All keep the one name the stand-in rule knows them by: no part is built until its own checks pass.
   */
  const bakedUniforms = bakedLight(light?.map ?? null, light ? [light.record.groups.lamp.top, light.record.groups.neon.top, light.record.groups.fill.top] : [1, 1, 1]);
  const bakedOf = new Map<string, THREE.Material>();
  const bakedFor = (name: string): THREE.Material => {
    if (name === "room.dartboard") {
      let material = bakedOf.get("dartboard");
      if (!material) {
        material = dartboardMaterial(stage.tier, bakedUniforms);
        bakedOf.set("dartboard", material);
      }
      return material;
    }
    if (
      name === "room.walls" ||
      name === "room.floor" ||
      name === "room.crates" ||
      name === "room.door" ||
      name === "room.kegs" ||
      name === "room.phone" ||
      name === "room.shelf" ||
      name === "room.calendar" ||
      name === "room.neon-sign" ||
      name === "room.radio"
    ) {
      let material = bakedOf.get(name);
      if (!material) {
        material =
          name === "room.walls"
            ? wallsMaterial(stage.tier, bakedUniforms)
            : name === "room.floor"
              ? floorMaterial(stage.tier, bakedUniforms)
              : name === "room.crates"
                ? cratesMaterial(stage.tier, bakedUniforms)
                : name === "room.door"
                  ? doorFrameMaterial(stage.tier, bakedUniforms)
                  : name === "room.kegs"
                    ? kegsMaterial(stage.tier, bakedUniforms)
                    : name === "room.phone"
                      ? phoneMaterial(stage.tier, bakedUniforms)
                      : name === "room.shelf"
                        ? shelfMaterial(stage.tier, bakedUniforms)
                        : name === "room.calendar"
                          ? calendarMaterial(stage.tier, bakedUniforms)
                          : name === "room.neon-sign"
                            ? neonBackingMaterial(stage.tier, bakedUniforms)
                            : radioMaterial(stage.tier, bakedUniforms);
        bakedOf.set(name, material);
      }
      return material;
    }
    const wears = ROOM_MATERIALS[name] ?? "plain";
    let material = bakedOf.get(wears);
    if (!material) {
      material = worldMaterial(wears, stage.tier, { space: "room", baked: bakedUniforms, name: "room.stand-in.baked" });
      material.side = THREE.DoubleSide;
      bakedOf.set(wears, material);
    }
    return material;
  };
  bakedUniforms.uTube.value.set(neon.at[0], neon.at[1], neon.at[2]);
  const baked = light !== null;
  // The live lights that match the groups, for what moves and wears the shared materials.
  const lights = buildLights(stage.scene, [neon.at[0], neon.at[1], neon.at[2]]);
  showLights(lights);
  const ask = benchAsk();
  // The look's bench (test ball, cloths, a head): only when a still's address asks for it.
  const bench = ask.things.length > 0 ? buildBench(stage.root, stage.tier, ask.things) : null;
  if (bench) showBench(bench);
  /** What glows by itself is no material either: a flat colour made brighter or darker by its own level. */
  const glow = (colour: number) => ({ material: new THREE.MeshBasicMaterial({ color: colour }), base: new THREE.Color(colour) });
  // Bulb colour comes from config (look.lightGroups.lamp.bulb), driven >1.0 linear in draw() so ACES renders pure white.
  const bulbGlow = glow(new THREE.Color(look.lightGroups.lamp.bulb).getHex());
  const tubeGlow = neonTubeMaterial(new THREE.Color(look.lightGroups.neon.tube).getHex());

  const group = (name: string, parent: THREE.Object3D = stage.root): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    parent.add(g);
    return g;
  };
  const parts = {} as Record<RoomPart, THREE.Group>;
  for (const part of new Set<RoomPart>([...Object.values(SHAPE_PARTS), "room.smoke-in-the-room", "room.light-bake"])) parts[part] = group(part);

  /** A copy of one object of the file, where the file put it, in the plain material (or a glow). */
  const take = (name: string, material?: THREE.Material): THREE.Mesh => {
    const from = shapes.meshes.get(name) as THREE.Mesh;
    // What stands still wears the light map when there is one and the file gave the object the map's UVs.
    const mapped = baked && LIGHT_MAPPED.includes(name) && from.geometry.getAttribute("uv") !== undefined;
    const geom =
      name === "room.crates"
        ? reshapeCratesGeometry(from.geometry)
        : name === "room.shelf"
          ? reshapeShelfGeometry(from.geometry)
          : name === "room.phone"
            ? buildPhoneGeometry(stage.tier, from.geometry)
            : name === "room.neon-sign.tube"
              ? buildNeonTubeGeometry(stage.tier)
              : from.geometry;
    const mesh = new THREE.Mesh(geom, material ?? (mapped ? bakedFor(name) : plain));
    // What stands still takes the shadow of what moves; its own shadows are in the bake.
    mesh.receiveShadow = mapped;
    mesh.name = name;
    from.getWorldPosition(mesh.position);
    return mesh;
  };
  // What stands still and wears one material is drawn as one mesh: one draw for each recipe, not one for each object.
  // The file's still objects are all made in the room's own space (none is moved or turned), so their shapes are
  // joined as they are and not one point changes. The joined mesh hangs under the part of its first object and keeps
  // every object's name; an object that is alone in its material, or is not at the room's origin, stays as it was.
  const stillByMaterial = new Map<THREE.Material, THREE.Mesh[]>();
  const mergedPropSet = new Set<string>(mergeDraws && baked ? MERGED_BAKED_PROP_NAMES : []);
  const mergedPropEntries: { name: MergedBakedPropName; geometry: THREE.BufferGeometry; mesh: THREE.Mesh }[] = [];
  for (const name of ["room.walls", "room.floor", "room.door", "room.kegs", "room.crates", "room.shelf", "room.neon-sign", "room.dartboard", "room.radio", "room.phone", "room.calendar"]) {
    if (mergedPropSet.has(name)) {
      const from = shapes.meshes.get(name) as THREE.Mesh;
      const geom =
        name === "room.crates"
          ? reshapeCratesGeometry(from.geometry)
          : name === "room.phone"
            ? buildPhoneGeometry(stage.tier, from.geometry)
            : from.geometry;
      const tmp = new THREE.Mesh(geom, plain);
      from.getWorldPosition(tmp.position);
      if (tmp.position.lengthSq() === 0 && from.geometry.getAttribute("uv") !== undefined) {
        mergedPropEntries.push({ name: name as MergedBakedPropName, geometry: geom, mesh: tmp });
        continue;
      }
      if (geom !== from.geometry) geom.dispose();
    }
    const mesh = take(name);
    const list = stillByMaterial.get(mesh.material as THREE.Material) ?? [];
    list.push(mesh);
    stillByMaterial.set(mesh.material as THREE.Material, list);
  }
  if (mergedPropEntries.length > 0) {
    const mergedGeo = mergeBakedPropsGeometry(mergedPropEntries);
    for (const entry of mergedPropEntries) {
      if (entry.geometry !== shapes.meshes.get(entry.name)?.geometry) entry.geometry.dispose();
    }
    const mergedMat = mergedBakedPropsMaterial(stage.tier, bakedUniforms);
    bakedOf.set("mergedProps", mergedMat);
    const mergedMesh = new THREE.Mesh(mergedGeo, mergedMat);
    mergedMesh.receiveShadow = true;
    mergedMesh.name = mergedPropEntries.map((e) => e.name).join("+");
    parts[SHAPE_PARTS[mergedPropEntries[0].name]].add(mergedMesh);
  }
  for (const list of stillByMaterial.values()) {
    const joinable = list.length > 1 && list.every((m) => m.position.lengthSq() === 0 && m.receiveShadow === list[0].receiveShadow);
    const joinSources = joinable
      ? list.map((m) => {
          if (!m.geometry.getAttribute("aPhoneCradle")) return m.geometry;
          const stripped = m.geometry.clone();
          stripped.deleteAttribute("aPhoneCradle");
          return stripped;
        })
      : [];
    const joined = joinable ? mergeGeometries(joinSources, false) : null;
    for (let i = 0; i < joinSources.length; i++) {
      if (joinSources[i] !== list[i].geometry) joinSources[i].dispose();
    }
    if (!joined) {
      for (const mesh of list) parts[SHAPE_PARTS[mesh.name]].add(mesh);
      continue;
    }
    for (const m of list) {
      if (m.geometry !== shapes.meshes.get(m.name)?.geometry) m.geometry.dispose();
    }
    const mesh = new THREE.Mesh(joined, list[0].material);
    mesh.receiveShadow = list[0].receiveShadow;
    mesh.name = list.map((m) => m.name).join("+");
    parts[SHAPE_PARTS[list[0].name]].add(mesh);
  }
  parts["room.neon-sign"].add(take("room.neon-sign.tube", tubeGlow.material));

  // The ceiling fan (M167, room-005): procedural V1 rod+cup, rotor, and pull chain+tassel placed directly
  // at `fan.hub` (no FAN_RENDER_SHIFT / FAN_ROTOR_SCALE). All three are live-lit, drop `world.light.neon`,
  // and go strictly dark when the lamp is out.
  const beadsRow = places.find((p) => p.id === "beads") as Place;
  const fanRodGeo = buildFanRodGeometry(stage.tier);
  const beadsRailGeo = buildBeadsRailGeometry(stage.tier);
  const fanRodMat = mergeDraws ? null : fanRodMaterial(stage.tier);
  const fanRodUniforms = fanRodMat
    ? (fanRodMat as unknown as { uniforms: { uFanLampLevel: { value: number } } }).uniforms
    : null;
  const fanRod = fanRodMat ? new THREE.Mesh(fanRodGeo, fanRodMat) : null;
  if (fanRod) {
    fanRod.name = "room.fan";
    fanRod.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
    parts["room.fan"].add(fanRod);
  }
  const mergedFanRailMat = mergeDraws ? mergedFanRailMaterial(stage.tier) : null;
  const mergedFanRailUniforms = mergedFanRailMat
    ? (mergedFanRailMat as unknown as { uniforms: { uLampLevel: { value: number } } }).uniforms
    : null;
  let mergedFanRailMesh: THREE.Mesh | null = null;
  if (mergedFanRailMat) {
    const mergedGeo = mergeFanRailGeometry(
      fanRodGeo,
      fan.hub,
      beadsRailGeo,
      [door.x, door.height, beadsRow.at[2]],
    );
    fanRodGeo.dispose();
    beadsRailGeo.dispose();
    mergedFanRailMesh = new THREE.Mesh(mergedGeo, mergedFanRailMat);
    mergedFanRailMesh.name = "room.fan+room.beads.rail";
    parts["room.fan"].add(mergedFanRailMesh);
  }

  const fanRotorMat = fanRotorMaterial(stage.tier);
  const fanRotorUniforms = (fanRotorMat as unknown as { uniforms: { uFanLampLevel: { value: number }; uFanBlurArc: { value: number } } }).uniforms;
  const rotor = new THREE.Mesh(buildFanRotorGeometry(stage.tier), fanRotorMat);
  rotor.name = "room.fan.rotor";
  rotor.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
  parts["room.fan"].add(rotor);

  // On `rough`, pull chain + tassel are folded into `room.fan` (-1 draw, 0 visual loss); `film` keeps them separate.
  const fanTasselMat = stage.tier === "rough" ? null : fanTasselMaterial(stage.tier);
  const fanTasselUniforms = fanTasselMat
    ? (fanTasselMat as unknown as { uniforms: { uFanLampLevel: { value: number } } }).uniforms
    : null;
  const fanTassel = fanTasselMat ? new THREE.Mesh(buildFanTasselGeometry(stage.tier), fanTasselMat) : null;
  if (fanTassel) {
    fanTassel.name = "room.fan.tassel";
    fanTassel.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
    parts["room.fan"].add(fanTassel);
  }

  // Optional bench-only query parameters for proof stills (?fanAngle=<deg>, ?lampSwing=<rad>, ?lampSwingZ=<rad>); never used in play.
  const searchParams = typeof location !== "undefined" ? new URLSearchParams(location.search) : null;
  const fanAngleRaw = searchParams?.get("fanAngle");
  const fanAngleBenchDeg = fanAngleRaw != null && fanAngleRaw !== "" ? Number(fanAngleRaw) : NaN;
  const lampSwingRaw = searchParams?.get("lampSwing");
  const lampSwingZRaw = searchParams?.get("lampSwingZ");
  const lampSwingBench = lampSwingRaw != null && lampSwingRaw !== "" ? Number(lampSwingRaw) : NaN;
  const lampSwingZBench = lampSwingZRaw != null && lampSwingZRaw !== "" ? Number(lampSwingZRaw) : NaN;

  // The lamp: what swings was made about the pivot, hanging down; the pull chain about its handle's middle.
  const swinging = group("room.lamp.swinging", parts["room.lamp"]);
  swinging.position.set(lamp.pivot[0], lamp.pivot[1], lamp.pivot[2]);
  swinging.rotation.order = "XYZ";
  // Optional bench query parameter (?lampRimY=1.48) for height comparison sheets; never used in play.
  const lampRimYParam = typeof location !== "undefined" ? Number(new URLSearchParams(location.search).get("lampRimY")) : NaN;
  const lampRimY = Number.isFinite(lampRimYParam) && lampRimYParam >= 1.3 && lampRimYParam <= 1.7 ? lampRimYParam : lamp.drawn.rimY;
  // The shade: level rounded-bowl glossy enamel dome outside, HDR warm-lit reflector inside, smooth luminous bulb (room-001).
  const lampGeoms = buildLampGeometries(stage.tier, (shapes.meshes.get("room.lamp") as THREE.Mesh).geometry, lampRimY);
  const enamel = lampShadeMaterial(stage.tier, lampRimY);
  const enamelUniforms = (enamel as unknown as { uniforms: { uLampLevel: { value: number } } }).uniforms;
  const insideGlow = mergeDraws ? null : lampInsideMaterial(lampRimY);
  const mergedLampGlow = mergeDraws ? mergedLampGlowMaterial(lampRimY) : null;
  const outerShade = take("room.lamp", enamel);
  outerShade.geometry = lampGeoms.outer;
  outerShade.position.set(0, 0, 0);
  swinging.add(outerShade);
  let mergedLampGlowMesh: THREE.Mesh | null = null;
  if (mergedLampGlow) {
    mergedLampGlowMesh = new THREE.Mesh(mergeLampGlowGeometry(lampGeoms.inside, lampGeoms.bulb), mergedLampGlow.material);
    mergedLampGlowMesh.name = "room.lamp.inside+room.lamp.bulb";
    mergedLampGlowMesh.position.set(0, 0, 0);
    swinging.add(mergedLampGlowMesh);
  } else {
    const inside = take("room.lamp", insideGlow!.material);
    inside.name = "room.lamp.inside";
    inside.geometry = lampGeoms.inside;
    const bulbMesh = take("room.lamp.bulb", bulbGlow.material);
    bulbMesh.geometry = lampGeoms.bulb;
    for (const mesh of [inside, bulbMesh]) {
      mesh.position.set(0, 0, 0);
      swinging.add(mesh);
    }
  }
  const pullMat = pullCordMaterial(stage.tier, lampRimY);
  const pullUniforms = (pullMat as unknown as { uniforms: { uCordTarget: { value: THREE.Vector3 } } }).uniforms;
  const pullR = Math.hypot(lamp.pull.x, lamp.pull.z);
  const pullAnchorLocal = new THREE.Vector3(lamp.pull.x, lampDomeInsideY(pullR + 0.005, lampRimY) - lamp.pivot[1], lamp.pull.z);
  const pullAnchorWorld = new THREE.Vector3();
  const pull = take("room.lamp-chain", pullMat);
  pull.geometry = buildPullCordGeometry(stage.tier, lampRimY);
  parts["room.lamp-chain"].add(pull);

  // Pass 5 / M163 Point 5: Brushed-steel wall-phone cradle hooks & bottom cord grommet (baked lightmap UV blocks live neon at ?lamp=0).
  // On `rough`, the cradle is folded into `room.phone` (-1 draw, 0 visual loss); `film` keeps it separate.
  const phoneRow = places.find((p) => p.id === "phone");
  const phoneSource = (shapes.meshes.get("room.phone") as THREE.Mesh | undefined)?.geometry;
  const phoneFrontUv = phoneSource ? extractPhoneFrontUv(phoneSource) : ([0.5, 0.5] as [number, number]);
  const phoneCradleMat = stage.tier === "rough" ? null : phoneCradleMaterial(stage.tier, bakedUniforms);
  const phoneCradleUniforms = phoneCradleMat
    ? (phoneCradleMat as unknown as { uniforms: { uCradleLampLevel: { value: number } } }).uniforms
    : null;
  const phoneCradle = phoneCradleMat ? new THREE.Mesh(buildPhoneCradleGeometry(stage.tier, phoneFrontUv), phoneCradleMat) : null;
  if (phoneCradle) {
    phoneCradle.name = "room.phone.cradle";
    if (phoneRow) phoneCradle.position.set(phoneRow.at[0], phoneRow.at[1], phoneRow.at[2]);
    parts["room.phone"].add(phoneCradle);
  }

  // The beads: one close dark beaded strand, drawn beads.strands times, hung from the door's head (M163 Point 2).
  const beadsStrandGeo = buildBeadStrandGeometry(stage.tier);
  const beadsStrandMat = beadsStrandMaterial(stage.tier);
  const beadsStrandUniforms = (beadsStrandMat as unknown as { uniforms: { lampLevel: { value: number }; uNeonLevel: { value: number } } }).uniforms;
  const curtain = new THREE.InstancedMesh(beadsStrandGeo, beadsStrandMat, beads.strands);
  curtain.name = "room.beads.strands";
  curtain.frustumCulled = false;
  parts["room.beads"].add(curtain);
  // Pass 5: Dark-walnut beaded curtain top header rail & antique-brass mounting brackets/eyelets.
  const beadsRailMat = mergeDraws ? null : beadsRailMaterial(stage.tier);
  const beadsRailUniforms = beadsRailMat
    ? (beadsRailMat as unknown as { uniforms: { uRailLampLevel: { value: number } } }).uniforms
    : null;
  const beadsRail = beadsRailMat ? new THREE.Mesh(beadsRailGeo, beadsRailMat) : null;
  if (beadsRail) {
    beadsRail.name = "room.beads.rail";
    beadsRail.position.set(door.x, door.height, beadsRow.at[2]);
    parts["room.beads"].add(beadsRail);
  }
  // Not from the seed: the strands are the same strands every night. A fixed spread by the strand's number.
  const strands = Array.from({ length: beads.strands }, (_, i) => ({
    x: door.x - door.width / 2 + ((i + 0.5) / beads.strands) * door.width + (valueAt(0, 0x62656167, i) - 0.5) * 0.008,
    share: 0.7 + 0.6 * valueAt(0, 0x62656164, i),
    skew: (valueAt(0, 0x62656165, i) - 0.5) * 0.5,
    long: 0.95 + 0.05 * valueAt(0, 0x62656166, i),
    turn: valueAt(0, 0x62656168, i) * Math.PI * 2,
  }));
  const hung = new THREE.Object3D();
  hung.rotation.order = "XZY";

  // The smoke: the shared look's (src/world/smoke.ts), a function of the tick and the seed. Still flagged as a stand-in:
  // nothing disturbs it yet and it does not thicken over the night. Thread 0 starts at Sal's built cigar tip when built Sal is active.
  const roomSmoke = buildSmoke(parts["room.smoke-in-the-room"], stage.tier, [lamp.pivot[0], 0, lamp.pivot[2]], [neon.at[0], neon.at[1], neon.at[2]], builtCigarTip());

  // Every part is still a stand-in, and says so (the ids of parts/PARTS.json, written out).
  stage.standIn("room.walls", parts["room.walls"]);
  stage.standIn("room.floor", parts["room.floor"]);
  stage.standIn("room.door", parts["room.door"]);
  stage.standIn("room.beads", parts["room.beads"]);
  stage.standIn("room.neon-sign", parts["room.neon-sign"]);
  stage.standIn("room.fan", parts["room.fan"]);
  stage.standIn("room.lamp", parts["room.lamp"]);
  stage.standIn("room.lamp-chain", parts["room.lamp-chain"]);
  stage.standIn("room.shelf", parts["room.shelf"]);
  stage.standIn("room.crates", parts["room.crates"]);
  stage.standIn("room.kegs", parts["room.kegs"]);
  stage.standIn("room.radio", parts["room.radio"]);
  stage.standIn("room.phone", parts["room.phone"]);
  stage.standIn("room.calendar", parts["room.calendar"]);
  stage.standIn("room.dartboard", parts["room.dartboard"]);
  stage.standIn("room.smoke-in-the-room", parts["room.smoke-in-the-room"]);
  // The plain stand-in light is not a shape: it is the plain material's uniforms, set in draw() below.
  standIn("room.light-bake");

  // Ensure every room mesh geometry (including merged & procedural geometries) has precomputed finite bounds
  // for reliable 360-degree VR frustum culling.
  for (const partGroup of Object.values(parts)) {
    partGroup.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    });
  }

  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    const room = world.room;
    const next = frame.next?.room ?? null;
    const safeShutter = clamp(frame.shutter, 0, 1, 0);
    const safeTick = safeTickOf(frame.tick);
    const safeSeed = Number.isFinite(frame.seed) ? frame.seed : 0;
    const safeFrame: FrameInfo =
      safeShutter === frame.shutter && safeTick === frame.tick && safeSeed === frame.seed
        ? frame
        : { ...frame, shutter: safeShutter, tick: safeTick, seed: safeSeed };
    const s = next ? safeShutter : 0;
    const at = (now: number, then: number | undefined, fallback = 0) => {
      const a = finiteOr(now, fallback);
      if (then === undefined) return a;
      const b = finiteOr(then, a);
      return mix(a, b, s);
    };
    const atClamped = (now: number, then: number | undefined, lo: number, hi: number, fallback = lo) => {
      const a = clamp(now, lo, hi, fallback);
      if (then === undefined) return a;
      const b = clamp(then, lo, hi, a);
      return clamp(mix(a, b, s), lo, hi, fallback);
    };

    // The fan: its angle at the tick, and on by its own speed inside the shutter (the angle wraps, so it is not mixed).
    const fanAngle = finiteOr(room.fan.angle, 0);
    const fanSpeed = finiteOr(room.fan.speed, 0);
    rotor.rotation.y = Number.isFinite(fanAngleBenchDeg)
      ? THREE.MathUtils.degToRad(fanAngleBenchDeg)
      : fanAngle + (room.fan.on ? (fanSpeed * s) / hz : 0);
    // M171 pt 7: smooth angular edge feathering on film tier when spinning across a multi-sample shutter.
    fanRotorUniforms.uFanBlurArc.value =
      stage.tier === "film" && next !== null && room.fan.on && fanSpeed > 0 && !Number.isFinite(fanAngleBenchDeg)
        ? Math.min(0.25, fanSpeed / hz)
        : 0;

    // The lamp: the same turn lampPlaces() makes (about z by swing, then about x by -swingZ).
    let swing = Number.isFinite(lampSwingBench) ? lampSwingBench : at(room.lamp.swing, next?.lamp.swing, 0);
    let swingZ = Number.isFinite(lampSwingZBench) ? lampSwingZBench : at(room.lamp.swingZ, next?.lamp.swingZ, 0);
    if (Number.isFinite(lampSwingBench) || Number.isFinite(lampSwingZBench)) {
      const mag = Math.hypot(swing, swingZ);
      if (mag > timing.lamp.maxSwing) {
        swing = (swing / mag) * timing.lamp.maxSwing;
        swingZ = (swingZ / mag) * timing.lamp.maxSwing;
      }
    }
    const chainPull = at(room.lamp.chainPull, next?.lamp.chainPull, 0);
    swinging.rotation.set(-swingZ, 0, swing);
    swinging.updateMatrix();
    const lampNow = lampPlaces({ lamp: { ...room.lamp, swing, swingZ, chainPull } });
    pull.position.set(lampNow.handle[0], lampNow.handle[1], lampNow.handle[2]);
    pullAnchorWorld.copy(pullAnchorLocal).applyMatrix4(swinging.matrix);
    pullUniforms.uCordTarget.value.set(
      pullAnchorWorld.x - lampNow.handle[0],
      pullAnchorWorld.y - lampNow.handle[1],
      pullAnchorWorld.z - lampNow.handle[2],
    );

    // The beads.
    const sway = at(room.beads.swing, next?.beads.swing, 0);
    strands.forEach((one, i) => {
      hung.position.set(one.x, door.height, beadsRow.at[2]);
      hung.rotation.set(sway * one.share, one.turn, sway * one.skew);
      hung.scale.set(1, one.long, 1);
      hung.updateMatrix();
      curtain.setMatrixAt(i, hung.matrix);
    });
    curtain.instanceMatrix.needsUpdate = true;

    // A still of the bench shows the room and the bench alone: whatever else is on the stage is hidden for that still.
    // (Not when the still asked for heads at the men's places: then the stage stays as the game draws it.)
    if (bench?.alone) for (const child of stage.root.children) if (child !== bench.group && !(child.name in parts)) child.visible = false;
    if (bench?.alone) parts["room.smoke-in-the-room"].visible = false;

    // The plain stand-in light. The levels move over ticks in the state (never in one frame), and are mixed inside the shutter.
    // (A still of the bench may ask for a level in the address; play never does.)
    const lampLevel = ask.lamp != null ? clamp(ask.lamp, 0, 1, 0) : atClamped(room.lamp.level, next?.lamp.level, 0, 1, 0);
    const neonLevel = ask.neon != null ? clamp(ask.neon, 0, 1, 0) : atClamped(room.neon.level, next?.neon.level, 0, 1, 0);
    const flagged = safeFrame.diagnostic === "standins";
    uniforms.lampAt.value.set(lampNow.bulb[0], lampNow.bulb[1], lampNow.bulb[2]);
    uniforms.lampDown.value.set(lampNow.bulb[0] - lampNow.pivot[0], lampNow.bulb[1] - lampNow.pivot[1], lampNow.bulb[2] - lampNow.pivot[2]);
    if (uniforms.lampDown.value.lengthSq() > 0) uniforms.lampDown.value.normalize();
    else uniforms.lampDown.value.set(0, -1, 0);
    uniforms.lampLevel.value = lampLevel;
    uniforms.neonLevel.value = neonLevel;
    // Everything here is a stand-in: in the `standins` view it is all the stand-in colour, whoever paints first.
    uniforms.flagged.value = flagged ? 1 : 0;
    uniforms.colour.value.copy(flagged ? flagColour : plainColour);
    bakedUniforms.lampLevel.value = lampLevel;
    bakedUniforms.neonLevel.value = neonLevel;
    bakedUniforms.flagged.value = flagged ? 1 : 0;
    flagMaterial(enamel, flagged);
    if (fanRodMat) flagMaterial(fanRodMat, flagged);
    if (mergedFanRailMat) flagMaterial(mergedFanRailMat, flagged);
    flagMaterial(fanRotorMat, flagged);
    if (fanTasselMat) flagMaterial(fanTasselMat, flagged);
    flagMaterial(pullMat, flagged);
    if (phoneCradleMat) flagMaterial(phoneCradleMat, flagged);
    if (beadsRailMat) flagMaterial(beadsRailMat, flagged);
    flagMaterial(beadsStrandMat, flagged);
    enamelUniforms.uLampLevel.value = lampLevel;
    if (fanRodUniforms) fanRodUniforms.uFanLampLevel.value = lampLevel;
    if (mergedFanRailUniforms) mergedFanRailUniforms.uLampLevel.value = lampLevel;
    fanRotorUniforms.uFanLampLevel.value = lampLevel;
    if (fanTasselUniforms) fanTasselUniforms.uFanLampLevel.value = lampLevel;
    if (phoneCradleUniforms) phoneCradleUniforms.uCradleLampLevel.value = lampLevel;
    if (beadsRailUniforms) beadsRailUniforms.uRailLampLevel.value = lampLevel;
    beadsStrandUniforms.lampLevel.value = lampLevel;
    beadsStrandUniforms.uNeonLevel.value = neonLevel;
    bakedUniforms.uBulb.value.set(lampNow.bulb[0], lampNow.bulb[1], lampNow.bulb[2]);
    lights.set({ lamp: lampLevel, neon: neonLevel, bulb: lampNow.bulb, pivot: lampNow.pivot }, safeFrame);
    bulbGlow.material.color.copy(flagged ? flagColour : bulbGlow.base).multiplyScalar(flagged ? 1 : mix(look.lightGroups.lamp.bulbWhenOff, BULB_HDR_GAIN, lampLevel));
    if (insideGlow) {
      insideGlow.uniforms.uLampLevel.value = lampLevel;
      insideGlow.uniforms.flagged.value = flagged ? 1 : 0;
    }
    if (mergedLampGlow) {
      mergedLampGlow.uniforms.uLampLevel.value = lampLevel;
      mergedLampGlow.uniforms.flagged.value = flagged ? 1 : 0;
    }
    tubeGlow.material.color.copy(flagged ? flagColour : tubeGlow.base).multiplyScalar(flagged ? 1 : mix(look.lightGroups.neon.tubeWhenOff, 1, neonLevel));
    tubeGlow.uniforms.uNeonLevel.value = neonLevel;
    tubeGlow.uniforms.uFlagged.value = flagged ? 1 : 0;
    roomSmoke.set({ lamp: lampLevel, neon: neonLevel, bulb: lampNow.bulb, pivot: lampNow.pivot }, safeFrame, hz, builtCigarTip());
  };

  let disposed = false;
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    const geometries = new Set<THREE.BufferGeometry>([
      lampGeoms.outer,
      lampGeoms.inside,
      lampGeoms.bulb,
      ...(mergedLampGlowMesh ? [mergedLampGlowMesh.geometry] : []),
      ...(fanRod ? [fanRod.geometry] : []),
      ...(mergedFanRailMesh ? [mergedFanRailMesh.geometry] : []),
      rotor.geometry,
      ...(fanTassel ? [fanTassel.geometry] : []),
      pull.geometry,
      ...(phoneCradle ? [phoneCradle.geometry] : []),
      ...(beadsRail ? [beadsRail.geometry] : []),
      beadsStrandGeo,
    ]);
    const materials = new Set<THREE.Material>([
      plain,
      bulbGlow.material,
      tubeGlow.material,
      ...(fanRodMat ? [fanRodMat] : []),
      ...(mergedFanRailMat ? [mergedFanRailMat] : []),
      fanRotorMat,
      ...(fanTasselMat ? [fanTasselMat] : []),
      enamel,
      ...(insideGlow ? [insideGlow.material] : []),
      ...(mergedLampGlow ? [mergedLampGlow.material] : []),
      pullMat,
      ...(phoneCradleMat ? [phoneCradleMat] : []),
      ...(beadsRailMat ? [beadsRailMat] : []),
      beadsStrandMat,
      ...bakedOf.values(),
    ]);
    const collect = (root: THREE.Object3D): void => {
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
        }
      });
    };
    for (const g of Object.values(parts)) {
      collect(g);
      g.removeFromParent();
    }
    if (bench) {
      collect(bench.group);
      bench.group.removeFromParent();
    }
    for (const srcMesh of shapes.meshes.values()) {
      if (srcMesh.geometry) geometries.add(srcMesh.geometry);
      if (srcMesh.material) {
        for (const m of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) materials.add(m);
      }
    }
    curtain.dispose();
    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
    light?.map.dispose();
    disposeRoomSurfaceTextures();
    lights.group.traverse((obj) => {
      const l = obj as THREE.Light & { shadow?: { map?: { dispose(): void } | null } };
      if (l.isLight) {
        l.shadow?.map?.dispose();
        l.dispose();
      }
    });
    lights.wide.dispose();
    lights.group.removeFromParent();
  };

  return { draw, dispose, parts };
};
