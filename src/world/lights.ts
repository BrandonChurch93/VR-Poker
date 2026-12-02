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

export const buildLights = (parent: THREE.Object3D, neonAt: readonly [number, number, number]): WorldLights => {
  const g = look.lightGroups;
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
