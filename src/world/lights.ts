// The live lights that match the room's three baked groups, for everything that moves (the men, the hands, loose
// things): the lamp as a spot with a shadow, the men's light rig (two non-shadow spots per seat anchored at rest
// geometry with swing-modulated intensity, Call 242 / M151), the neon as a point, the fill as a sky-and-ground light,
// and a stand-in for the lamp's bounce (kit/03-METHOD.md stores bounce per group).
// Every number is config/look.json's. Nothing random: where the bulb is drawn inside the shutter comes from the frame.
import * as THREE from "three";
import { look } from "../core/config";
import type { FrameInfo } from "../core/world";
import {
  liveLampCone,
  liveStrengths,
  menRigConfig,
  menSwingGain,
  SEAT_DIRECTIONS,
  SEAT_NAMES,
  type GroupLevels,
  type MenSpotSpec,
  type SeatName,
} from "./look";

export interface LightsNow extends GroupLevels {
  /** The bulb and the point it hangs from, in room space, now. */
  bulb: readonly [number, number, number];
  pivot: readonly [number, number, number];
}
export interface SeatLights {
  top: THREE.SpotLight;
  fill: THREE.SpotLight;
}
export interface WorldLights {
  group: THREE.Group;
  lamp: THREE.SpotLight;
  /** Legacy wide spot (strength 0 and omitted from `group` now that `men` replaces it). */
  wide: THREE.SpotLight;
  /** Per-seat non-shadow men's light rig (steep overhead crown `top` + back-set chest/chin `fill`). */
  men: Record<SeatName, SeatLights>;
  neon: THREE.PointLight;
  set(now: LightsNow, frame: FrameInfo): void;
}

export const buildLights = (parent: THREE.Object3D, neonAt: readonly [number, number, number]): WorldLights => {
  const g = look.lightGroups;
  const group = new THREE.Group();
  group.name = "world.lights";
  const cone = liveLampCone(g.lamp);
  const lamp = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, g.lamp.reachM, THREE.MathUtils.degToRad(cone.angleDegrees), cone.softness, 2);
  lamp.name = "world.light.lamp";
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(g.lamp.shadowMapPx, g.lamp.shadowMapPx);
  lamp.shadow.bias = g.lamp.shadowBias;
  lamp.shadow.normalBias = g.lamp.shadowNormalBias;
  lamp.shadow.focus = cone.shadowFocus;
  lamp.shadow.radius = g.lamp.shadowRadius;
  lamp.shadow.camera.near = 0.05;
  lamp.shadow.camera.far = g.lamp.reachM;
  const wide = new THREE.SpotLight(new THREE.Color(g.lamp.colour), 0, 0, THREE.MathUtils.degToRad(g.lamp.wide.angleDegrees), g.lamp.wide.softness, g.lamp.wide.decay);
  wide.name = "world.light.lamp-wide";
  wide.castShadow = false;
  const makeMenSpot = (name: string, spec: MenSpotSpec): THREE.SpotLight => {
    const s = new THREE.SpotLight(
      new THREE.Color(g.lamp.colour),
      0,
      0,
      THREE.MathUtils.degToRad(spec.angleDegrees),
      spec.softness,
      spec.decay,
    );
    s.name = name;
    s.castShadow = false;
    group.add(s, s.target);
    return s;
  };
  const initMen = menRigConfig();
  const men = {
    sal: {
      top: makeMenSpot("world.light.man-top-sal", initMen.top),
      fill: makeMenSpot("world.light.man-fill-sal", initMen.fill),
    },
    vince: {
      top: makeMenSpot("world.light.man-top-vince", initMen.top),
      fill: makeMenSpot("world.light.man-fill-vince", initMen.fill),
    },
    donnie: {
      top: makeMenSpot("world.light.man-top-donnie", initMen.top),
      fill: makeMenSpot("world.light.man-fill-donnie", initMen.fill),
    },
  } satisfies Record<SeatName, SeatLights>;
  const neon = new THREE.PointLight(new THREE.Color(g.neon.colour), 0, g.neon.reachM, 2);
  neon.name = "world.light.neon";
  neon.position.set(neonAt[0], neonAt[1], neonAt[2]);
  const fill = new THREE.HemisphereLight(new THREE.Color(g.fill.sky), new THREE.Color(g.fill.ground), 0);
  fill.name = "world.light.fill";
  const bounce = new THREE.HemisphereLight(new THREE.Color(g.lamp.bounce.sky), new THREE.Color(g.lamp.bounce.ground), 0);
  bounce.name = "world.light.lamp-bounce";
  group.add(lamp, lamp.target, neon, fill, bounce);
  if (g.lamp.wide.strength > 0) group.add(wide, wide.target);
  parent.add(group);
  const down = new THREE.Vector3();
  const side = new THREE.Vector3();
  const other = new THREE.Vector3();
  const placeMenSpot = (
    spot: THREE.SpotLight,
    spec: MenSpotSpec,
    restX: number,
    restY: number,
    restZ: number,
    ux: number,
    uz: number,
    scale: number,
  ): void => {
    spot.position.set(restX + ux * spec.dr, restY + spec.dy, restZ + uz * spec.dr);
    spot.target.position.set(restX + ux * spec.tr, spec.ty, restZ + uz * spec.tr);
    spot.angle = THREE.MathUtils.degToRad(spec.angleDegrees);
    spot.penumbra = spec.softness;
    spot.decay = spec.decay;
    spot.distance = 0;
    spot.intensity = spec.strength * scale;
  };
  const set = (now: LightsNow, frame: FrameInfo): void => {
    const live = liveStrengths(now);
    const dx = now.bulb[0] - now.pivot[0];
    const dy = now.bulb[1] - now.pivot[1];
    const dz = now.bulb[2] - now.pivot[2];
    const pendulumLen = Math.hypot(dx, dy, dz);
    down.set(dx, dy, dz).normalize();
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
    wide.target.position.copy(lamp.target.position);
    wide.intensity = live.wide;
    const restX = now.pivot[0];
    const restY = now.pivot[1] - pendulumLen;
    const restZ = now.pivot[2];
    const menCfg = menRigConfig();
    for (const seat of SEAT_NAMES) {
      const [ux, uz] = SEAT_DIRECTIONS[seat];
      const swingGain = menSwingGain(now.bulb, now.pivot, seat, menCfg.swing);
      const seatScale = now.lamp * menCfg.seats[seat] * swingGain;
      placeMenSpot(men[seat].top, menCfg.top, restX, restY, restZ, ux, uz, seatScale);
      placeMenSpot(men[seat].fill, menCfg.fill, restX, restY, restZ, ux, uz, seatScale);
    }
    neon.intensity = live.neon;
    fill.intensity = live.fill;
    bounce.intensity = live.bounce;
  };
  return { group, lamp, wide, men, neon, set };
};
