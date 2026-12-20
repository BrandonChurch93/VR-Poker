import * as T from "three";
import sal from "../../../../pipeline/blender/sal/body.json";
import vince from "../../../../pipeline/blender/vince/body.json";
import donnie from "../../../../pipeline/blender/donnie/body.json";
import salFace from "../../../../pipeline/blender/sal/sal.json";
import vinceFace from "../../../../pipeline/heads/vince/presets.json";
import type { ShowcaseConfig } from "../../../core/config";
import { emptyWorld } from "../../../core/world";
import { applyFace, type Head } from "../../../faces/head";
import { addsAt, eyeShapes, LAUGH_MIX_BY_MAN } from "../../../faces/live";
import { betweenLinesRestOf, restOf } from "../../../faces/rest";
import type { ManName } from "../../../game/events";

const position = (node: T.Object3D) => node.getWorldPosition(new T.Vector3());
const rotation = (node: T.Object3D) => node.getWorldQuaternion(new T.Quaternion());
function orient(node: T.Object3D, goal: T.Quaternion) {
  node.quaternion.copy(rotation(node.parent!).invert().multiply(goal));
  node.updateMatrixWorld(true);
}
function aim(node: T.Object3D, end: T.Object3D, direction: T.Vector3) {
  const axis = position(end).sub(position(node)).normalize();
  const delta = new T.Quaternion().setFromUnitVectors(axis, direction.normalize());
  orient(node, delta.multiply(rotation(node)));
}

// The GLBs bind seated. Follow build_body.py --pose=standing in each builder:
// Blender (x,y,z) -> Three (x,z,-y). Directions only; no bone lengths,
// scales, vertex buffers or camera magnifications are fitted to a target height.
export function stand(root: T.Object3D, man: ManName) {
  const legs = { Sal: sal, Vince: vince, Donnie: donnie }[man].legs;
  root.updateMatrixWorld(true);
  for (const side of ["L", "R"]) {
    const sign = side === "L" ? 1 : -1;
    function joint(name: string) {
      const node = root.getObjectByName(name + "_" + side);
      if (!(node instanceof T.Bone)) throw new Error(man + ": missing joint " + name + "_" + side);
      return node;
    }
    const thigh = joint("thigh"), shin = joint("shin"), foot = joint("foot");
    const footBind = rotation(foot);
    const forward = { Sal: 0, Vince: 0.01, Donnie: 0.015 }[man];
    aim(thigh, shin, new T.Vector3(sign * (legs.standingKneeX - legs.hipHalfM), legs.kneeZ - legs.hipZ, forward));
    aim(shin, foot, new T.Vector3(sign * (legs.standingAnkleX - legs.standingKneeX), legs.ankleZ - legs.kneeZ, -forward));
    // Vince and Donnie already have the toe-out in their seated shoes.
    if (man === "Sal") footBind.premultiply(new T.Quaternion().setFromAxisAngle(
      new T.Vector3(0, 1, 0), sign * T.MathUtils.degToRad(legs.toeOutDeg)));
    orient(foot, footBind);
    // Sal and Vince bind with their arms already hanging. Donnie rests
    // his forearms on the table and needs the builder's standing targets.
    if (man === "Donnie") {
      const fromBuilder = ([x,y,z]: number[]) => new T.Vector3(sign * x, z, -y);
      const { shoulder, standingElbow, standingWrist, upperM } = donnie.arm;
      const upper = fromBuilder(standingElbow).sub(fromBuilder(shoulder)).setLength(upperM);
      const lower = fromBuilder(standingWrist).sub(fromBuilder(shoulder)).sub(upper);
      aim(joint("upper_arm"), joint("forearm"), upper);
      aim(joint("forearm"), joint("hand"), lower);
    }
  }
}

export const panels = ["neutral", "open laugh", "scowl", "sceptical side-eye"] as const;
export function expression(head: Head, panel: typeof panels[number], config: ShowcaseConfig) {
  const man = head.man;
  const shapes: Record<string, number> = {};
  const laugh = panel === "open laugh";
  const side = panel === "sceptical side-eye";
  if (laugh) {
    const { hold, pulse } = LAUGH_MIX_BY_MAN[man];
    Object.assign(shapes, hold);
    for (const [key, weight] of Object.entries(pulse)) shapes[key] = (shapes[key] ?? 0) + weight;
  } else if (panel === "scowl") {
    // Use the live temper mix, including its man-specific lid and mouth values.
    const world = emptyWorld(config, 1, "face");
    world.men[man].temper = config.shop.tempers.steps;
    Object.assign(shapes, addsAt(world, man, 0, config, undefined).adds);
  } else if (side) {
    Object.assign(shapes, man === "Sal" ? salFace.presets[panel] : man === "Vince" ? vinceFace.faces.sideEye :
      { browDownRight: 0.9, browOuterUpLeft: 0.95, eyeSquintRight: 0.35, mouthPressRight: 0.55, mouthFrownLeft: 0.35 });
  } else {
    Object.assign(shapes, restOf(man, config), betweenLinesRestOf(man, config));
  }
  const yaw = side ? T.MathUtils.degToRad(Math.min(head.numbers.eyeTurnDegrees.in, head.numbers.eyeTurnDegrees.out) * 0.9) : 0;
  const eyes = { left: { yaw, pitch: 0 }, right: { yaw, pitch: 0 } };
  eyeShapes(eyes, head.numbers, shapes);
  for (const key in shapes) shapes[key] = T.MathUtils.clamp(shapes[key], 0, config.faces.checks.maxShapeValue);
  applyFace(head, {
    man, tick: 0, step: 0, shapes, eyes, laughWeight: Number(laugh),
    head: { yaw: 0, pitch: 0, roll: 0 }, shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 1, beat: 0 }, blink: 0,
    gaze: { point: [Math.sin(yaw), 0, Math.cos(yaw)], held: true, away: side },
    line: { id: null, state: "none", frame: -1, closed: false, silent: true, mood: null },
    layers: { mouth: "live", lids: "live", ease: 1 },
  });
}
