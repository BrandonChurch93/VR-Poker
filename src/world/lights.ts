// The live lights that match the room's three baked groups, for everything that moves (the men, the hands, loose
// things): the lamp as a spot with a shadow, the neon as a point, the fill as a sky-and-ground light, and a stand-in
// for the lamp's bounce (kit/03-METHOD.md stores bounce per group; that bake is the pipeline's and is not made yet).
// The lamp has a second light at the same place, the wide one (the manager's word M46, the men's light): the lamp's
// own spot ends about where the men's foreheads sit, so a face got its light from below. The wide light reaches the
// faces from `upM` over the bulb (it moves with the bulb), dims and goes out with the lamp, and throws a shadow of its own from what stands at the heads' height only (lightGroups.lamp.wide.shadow).
// Every number is config/look.json's. Nothing random: where the bulb is drawn inside the shutter comes from the frame.
import * as THREE from "three";
import { look } from "../core/config";
import type { FrameInfo } from "../core/world";
import { liveStrengths, type GroupLevels } from "./look";

export interface LightsNow extends GroupLevels {
  /** The bulb and the point it hangs from, in room space, now. */
  bulb: readonly [number, number, number];
  pivot: readonly [number, number, number];
}
export interface WorldLights {
  group: THREE.Group;
  lamp: THREE.SpotLight;
  /** The lamp's wide light for faces: `lightGroups.lamp.wide.upM` over the lamp's place, a shadow cut to the heads' height, out when the lamp is out. */
  wide: THREE.SpotLight;
  neon: THREE.PointLight;
  set(now: LightsNow, frame: FrameInfo): void;
}

/**
 * WHAT TAKES THE WIDE LIGHT'S SHADE, AND WHERE AN EYE TAKES THE WIDE LIGHT FROM (the sixth builder, Dec 2 2026).
 *
 * THE STEP AT THE BAND'S FLOOR (found by the fifth builder). The wide light's shadow picture holds the heads' height
 * only (`nearM` to `farM`). three.js lets a point take shade from a picture only while the point itself is inside
 * the picture's box, so the shade stopped on one level line at the band's floor, on a trunk that crosses the floor.
 * What CASTS is still cut at the floor, as before. Two ways to end the line, each read from config/look.json
 * (`lightGroups.lamp.wide.shadow`), neither on unless its key says so:
 *  - `takeBelow`: a point under the floor still reads the picture, with its own depth held at the floor's. So it
 *    takes the shade of what stands in the band over it, and of nothing else.
 *  - `fadeM`: the shade fades to none over the last `fadeM` metres of the picture's depth above the floor.
 * RULED by the lead on the measures (Dec 2 2026): `takeBelow` is on. `fadeM` is off and stays a key for the record:
 * at 0.14 m two level edges of the floor's own stayed and shade was lost on up to 45,164 pixels of a film still.
 * `takeBelow` costs: a film still 12.50 s against 12.22 s (means, alone); every point under the floor reads the picture.
 *
 * THE POINT OF LIGHT IN AN EYE (the manager's word M51: whatever the wide light's height, no eye loses its point).
 * `lightGroups.lamp.wide.eyesFromBulb`: a material that says `W_EYE_FROM_BULB` (the world's eye, `eyeMaterial`)
 * takes the wide light from the bulb's place, `upM` under where the light stands, and takes no shade of the wide
 * light's picture: as the eye was lit with the wide light at the bulb. No light and no draw is added on any tier.
 * MEASURED on the close film stills of bench/men.mjs (Dec 2 2026): with the key every eye's count at 255, its spot and
 * its lightest pixel are the ones with the wide light at the bulb (Sal 4 and 4 pixels at 255, Vince's right 12, Donnie
 * 13 and 5; at 0.5 m without the key: 0 and 0, 5, 16 and 5). The eye's box is lighter than without the key by 7.6 to
 * 14.5 L*, since the eyeball takes none of the cut shadow's shade. Taking the place only and keeping the shade was
 * tried: Vince's right eye's spot stayed narrower than at the bulb (4 pixels against 5), so it is not what is built.
 *
 * All are changes to three.js's own lines for spot lights (the chunk `lights_fragment_begin`), so every material
 * that takes the lights takes them, whoever made the material. The wide light is the second spot, and the second
 * with a shadow: the lamp is added first and the wide light is lit and casts only while the lamp does (three.js
 * keeps the order of the scene among lights of one kind). `wideShadeLines` gives the changed chunk, or null when
 * no key asks.
 */
const SPOT_SHADE = "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;";
const SPOT_INFO = "getSpotLightInfo( spotLight, geometryPosition, directLight );";
/** The index of the wide light among the spots, and among the spots with a shadow. */
export const WIDE_SHADOW_INDEX = 1;
/** What a material says to take the wide light from the bulb's place (`material.defines`). */
export const EYE_FROM_BULB = "W_EYE_FROM_BULB";
export interface WideShade {
  takeBelow: boolean;
  /** The picture's depth (0 at `nearM`, 1 at `farM`) from which the shade fades; 1 or more: no fade. */
  fadeFromDepth: number;
  /** How far under the wide light the bulb is, for a material that says `W_EYE_FROM_BULB`; 0: the eyes are lit as everything is. */
  eyesFromBulbM: number;
}
export const wideShade = (wide: { upM: number; eyesFromBulb?: boolean; shadow: { nearM: number; farM: number; takeBelow?: boolean; fadeM?: number } } = look.lightGroups.lamp.wide): WideShade => {
  const shadow = wide.shadow;
  const fadeM = shadow.fadeM ?? 0;
  const z = shadow.farM - fadeM;
  return {
    takeBelow: shadow.takeBelow === true,
    fadeFromDepth: fadeM > 0 ? (shadow.farM * (z - shadow.nearM)) / (z * (shadow.farM - shadow.nearM)) : 1,
    eyesFromBulbM: wide.eyesFromBulb === true ? wide.upM : 0,
  };
};
export const wideShadeLines = (chunk: string, how: WideShade = wideShade()): string | null => {
  if (!how.takeBelow && how.fadeFromDepth >= 1 && how.eyesFromBulbM <= 0) return null;
  if (!chunk.includes(SPOT_SHADE) || !chunk.includes(SPOT_INFO)) throw new Error("three.js's lines for a spot light are not the ones src/world/lights.ts changes");
  const shade = [
    "{",
    "\tvec4 wCoord = vSpotLightCoord[ i ];",
    "\tfloat wFade = 0.0;",
    `\tif ( UNROLLED_LOOP_INDEX == ${WIDE_SHADOW_INDEX} ) {`,
    ...(how.fadeFromDepth < 1 ? [`\t\twFade = smoothstep( ${how.fadeFromDepth.toFixed(6)}, 1.0, wCoord.z / wCoord.w );`] : []),
    ...(how.takeBelow ? ["\t\twCoord.z = min( wCoord.z, wCoord.w );"] : []),
    ...(how.eyesFromBulbM > 0 ? [`#ifdef ${EYE_FROM_BULB}`, "\t\twFade = 1.0;", "#endif"] : []),
    "\t}",
    "\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? mix( getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, wCoord ), 1.0, wFade ) : 1.0;",
    "}",
  ];
  const from = [
    SPOT_INFO,
    `#ifdef ${EYE_FROM_BULB}`,
    `\tif ( UNROLLED_LOOP_INDEX == ${WIDE_SHADOW_INDEX} ) directLight.direction = normalize( spotLight.position - ( viewMatrix * vec4( 0.0, ${how.eyesFromBulbM.toFixed(6)}, 0.0, 0.0 ) ).xyz - geometryPosition );`,
    "#endif",
  ];
  const lined = (lines: string[]): string => lines.map((l, i) => (i === 0 || l.startsWith("#") ? l : `\t\t${l}`)).join("\n");
  const out = chunk.replace(SPOT_SHADE, lined(shade));
  return how.eyesFromBulbM > 0 ? out.replace(SPOT_INFO, lined(from)) : out;
};
const STOCK_SPOT_LINES = THREE.ShaderChunk.lights_fragment_begin;

export const buildLights = (parent: THREE.Object3D, neonAt: readonly [number, number, number]): WorldLights => {
  const g = look.lightGroups;
  THREE.ShaderChunk.lights_fragment_begin = wideShadeLines(STOCK_SPOT_LINES) ?? STOCK_SPOT_LINES;
  const group = new THREE.Group();
  group.name = "world.lights";
  const lamp = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, g.lamp.reachM, THREE.MathUtils.degToRad(g.lamp.angleDegrees), g.lamp.softness, 2);
  lamp.name = "world.light.lamp";
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);
  lamp.shadow.bias = g.lamp.shadowBias;
  lamp.shadow.normalBias = g.lamp.shadowNormalBias;
  lamp.shadow.focus = g.lamp.shadowFocus;
  lamp.shadow.radius = g.lamp.shadowRadius;
  lamp.shadow.camera.near = 0.05;
  lamp.shadow.camera.far = g.lamp.reachM;
  const wide = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, 0, THREE.MathUtils.degToRad(g.lamp.wide.angleDegrees), g.lamp.wide.softness, g.lamp.wide.decay);
  wide.name = "world.light.lamp-wide";
  wide.castShadow = true;
  wide.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);
  wide.shadow.bias = g.lamp.wide.shadow.bias;
  wide.shadow.normalBias = g.lamp.wide.shadow.normalBias;
  wide.shadow.focus = g.lamp.wide.shadow.focus;
  wide.shadow.radius = g.lamp.shadowRadius;
  // The picture's box holds the heads' height only: what is under it or over it is not drawn into it.
  wide.shadow.camera.near = g.lamp.wide.shadow.nearM;
  wide.shadow.camera.far = g.lamp.wide.shadow.farM;
  // What is walked into that picture (the lead's ruling B223, Dec 2 2026). three.js draws a thing into a shadow's
  // picture when the BALL around it meets the picture's box, so a thing that only reaches near the box was drawn and
  // then clipped away whole (the stand-ins' lower arms: six draws for nothing). Here a thing is drawn only if its own
  // BOX meets the picture's box too: its geometry's box, at the place it is drawn at in this frame. No name and no
  // list is read. A mesh that bones move, and a mesh of many copies, keep three.js's answer: their geometry's box is
  // not where they are drawn. Only this light's picture is walked this way; the lamp's own is as three.js walks it.
  const picture = wide.shadow.getFrustum();
  const ball = picture.intersectsObject.bind(picture);
  const box = new THREE.Box3();
  picture.intersectsObject = (thing: THREE.Object3D): boolean => {
    if (!ball(thing)) return false;
    const mesh = thing as THREE.Mesh;
    if ((thing as THREE.SkinnedMesh).isSkinnedMesh || (thing as THREE.InstancedMesh).isInstancedMesh || !mesh.geometry) return true;
    if (mesh.geometry.boundingBox === null) mesh.geometry.computeBoundingBox();
    return picture.intersectsBox(box.copy(mesh.geometry.boundingBox as THREE.Box3).applyMatrix4(mesh.matrixWorld));
  };
  const neon = new THREE.PointLight(new THREE.Color(g.neon.colour), 0, g.neon.reachM, 2);
  neon.name = "world.light.neon";
  neon.position.set(neonAt[0], neonAt[1], neonAt[2]);
  const fill = new THREE.HemisphereLight(new THREE.Color(g.fill.sky), new THREE.Color(g.fill.ground), 0);
  fill.name = "world.light.fill";
  const bounce = new THREE.HemisphereLight(new THREE.Color(g.lamp.bounce.sky), new THREE.Color(g.lamp.bounce.ground), 0);
  bounce.name = "world.light.lamp-bounce";
  group.add(lamp, lamp.target, wide, wide.target, neon, fill, bounce);
  parent.add(group);
  const down = new THREE.Vector3();
  const side = new THREE.Vector3();
  const other = new THREE.Vector3();
  const set = (now: LightsNow, frame: FrameInfo): void => {
    const live = liveStrengths(now);
    down.set(now.bulb[0] - now.pivot[0], now.bulb[1] - now.pivot[1], now.bulb[2] - now.pivot[2]).normalize();
    // The bulb is a small ball, not a point: each sample of a frame lights from another spot of it, so the edge of
    // a shadow is soft once the samples are added. The spot is a function of where the sample sits in the shutter.
    const turn = frame.shutter * Math.PI * 2 * 5;
    const out = g.lamp.sourceRadiusM * Math.sqrt((frame.shutter * 7.31) % 1);
    side.set(1, 0, 0).addScaledVector(down, -down.x).normalize();
    other.crossVectors(down, side);
    lamp.position.set(now.bulb[0], now.bulb[1], now.bulb[2]).addScaledVector(side, Math.cos(turn) * out).addScaledVector(other, Math.sin(turn) * out);
    lamp.target.position.copy(lamp.position).add(down);
    lamp.intensity = live.lamp;
    lamp.castShadow = live.lamp > 0;
    wide.position.copy(lamp.position);
    wide.position.y += g.lamp.wide.upM;
    wide.target.position.copy(lamp.target.position);
    wide.intensity = live.wide;
    wide.castShadow = live.wide > 0;
    neon.intensity = live.neon;
    fill.intensity = live.fill;
    bounce.intensity = live.bounce;
  };
  return { group, lamp, wide, neon, set };
};
