// THE STAND-IN SHAPES of a man: plain shapes in the world's materials (kit/REQUESTS.md, row 5) that say what they are (hips, chest, head, two arms
// with hands, eyes as a direction, a mouth that opens, lids that blink). Loaded only in a browser
// (system.ts imports it inside build). The shapes are posed from the world alone: pose.ts gives the
// pose of the world's tick, which changes only on a puppet step, so the men do not blur.
import * as THREE from "three";
import type { Ctx, FrameInfo, Stage, World } from "../../../core/world";
import type { Character } from "./character";
import { worldMaterial, type MaterialName } from "../../../world";
import { poseOf } from "./pose";
import type { V3 } from "./vec";

const UP = new THREE.Vector3(0, 1, 0);

export const buildMan = (ch: Character, stage: Stage, ctx: Ctx): { draw(world: Readonly<World>, frame: FrameInfo): void; dispose(): void } => {
  // What a shape wears (kit/REQUESTS.md, row 5): one of the world's materials, lit by the room's lights and
  // throwing its shadow. The stand-in's old flat colour picks the nearest of them: skin is the clay, a man's
  // trunk and arms are his cloth, Sal's cigar is the wood, what else he holds is the plain one. Which cloth is whose is a stand-in choice
  // of this file (nearest in colour to the flat one), not the kit's word. The small dark marks of the face
  // (eyes, mouth, brows) stay flat and unlit and throw no shadow: they say where he looks, nothing more.
  const cloth: Record<string, { trunk: MaterialName; arms: MaterialName }> = {
    Sal: { trunk: "wool", arms: "wool" },
    Vince: { trunk: "leather", arms: "leather" },
    Donnie: { trunk: "leather", arms: "satin" },
  };
  const kindOf = (colour: number): MaterialName | null =>
    colour === ch.colours.head ? "clay" : colour === ch.colours.trunk ? cloth[ch.name].trunk : colour === ch.colours.arms ? cloth[ch.name].arms : colour === ch.colours.mark ? null : "plain";
  const worn = new Map<string, THREE.Material>();
  const wear = (colour: number, as?: MaterialName): { material: THREE.Material; lit: boolean } => {
    const kind = as ?? kindOf(colour);
    const key = kind ?? `flat.${colour}`;
    let material = worn.get(key);
    if (!material) {
      material = kind ? worldMaterial(kind, stage.tier, { name: `${ch.unit}.${kind}` }) : new THREE.MeshBasicMaterial({ color: colour });
      worn.set(key, material);
    }
    return { material, lit: kind !== null };
  };
  const dressed = (geometry: THREE.BufferGeometry, colour: number, as?: MaterialName): THREE.Mesh => {
    const { material, lit } = wear(colour, as);
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = lit;
    m.receiveShadow = lit;
    return m;
  };
  const group = new THREE.Group();
  group.name = `${ch.unit}.body`;
  const rod = (colour: number, radius: number): THREE.Mesh => {
    const m = dressed(new THREE.CylinderGeometry(radius, radius, 1, 8), colour);
    group.add(m);
    return m;
  };
  const ball = (colour: number, radius: number): THREE.Mesh => {
    const m = dressed(new THREE.SphereGeometry(radius, 12, 8), colour);
    group.add(m);
    return m;
  };
  const block = (colour: number, x: number, y: number, z: number, parent: THREE.Object3D = group, as?: MaterialName): THREE.Mesh => {
    const m = dressed(new THREE.BoxGeometry(x, y, z), colour, as);
    parent.add(m);
    return m;
  };
  const b = ch.build;
  const h = ctx.config.seat.heightsRelativeToVince[ch.name];
  const limb = 0.05 * h;
  const col = ch.colours;

  const hips = block(col.arms, b.shoulderHalf * 3.4 * h, 0.16 * h, b.chestDepth * 4 * h);
  const chest = block(col.trunk, 1, 1, 1);
  const neck = rod(col.head, limb * 0.8);
  const head = new THREE.Group();
  group.add(head);
  const skull = dressed(new THREE.SphereGeometry(1, 14, 10), col.head);
  head.add(skull);
  // The face, in the head's own space: it looks down its own -z... set below by lookAt, which points +z at the target.
  const eyeL = block(col.mark, 0.2, 0.2, 0.06, head);
  const eyeR = block(col.mark, 0.2, 0.2, 0.06, head);
  const lidL = block(col.head, 0.26, 0.26, 0.08, head);
  const lidR = block(col.head, 0.26, 0.26, 0.08, head);
  const nose = block(col.head, 0.16, 0.2, 0.3, head);
  nose.position.set(0, -0.05, 1.0);
  const mouth = block(col.mark, 0.5, 0.06, 0.06, head);
  mouth.position.set(0, -0.45, 0.88);
  const browL = block(col.mark, 0.3, 0.05, 0.05, head);
  const browR = block(col.mark, 0.3, 0.05, 0.05, head);
  const thing = block(ch.name === "Sal" ? 0x5a3a22 : 0xd8c9a0, ch.name === "Sal" ? 0.14 : 0.03, ch.name === "Sal" ? 0.14 : 0.03, ch.name === "Sal" ? 0.7 : 0.5, head, ch.name === "Sal" ? "wood" : "plain");
  thing.visible = ch.name !== "Donnie";

  const upperL = rod(col.arms, limb);
  const upperR = rod(col.arms, limb);
  const foreL = rod(col.arms, limb * 0.85);
  const foreR = rod(col.arms, limb * 0.85);
  const handL = ball(col.head, limb * 1.2);
  const handR = ball(col.head, limb * 1.2);
  const heldL = block(0xe9e2cf, 0.09, 0.012, 0.064);
  const heldR = block(0xe9e2cf, 0.064, 0.03, 0.064);
  // A thing a cut took out of a hand, on its way to its own place (pose.ts, `carried`): at most one for each hand.
  const carriedMarks = [block(0xe9e2cf, 0.064, 0.03, 0.064), block(0xe9e2cf, 0.064, 0.03, 0.064)];

  stage.root.add(group);
  ch.flags.shapes(stage, { body: group, head, own: thing.visible ? thing : null });

  const v = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
  const between = (m: THREE.Mesh, a: V3, c: V3): void => {
    const from = v(a);
    const to = v(c);
    const way = to.clone().sub(from);
    const length = Math.max(1e-4, way.length());
    m.position.copy(from).addScaledVector(way, 0.5);
    m.quaternion.setFromUnitVectors(UP, way.divideScalar(length));
    m.scale.set(1, length, 1);
  };

  let disposed = false;
  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    if (disposed) return;
    const p = poseOf(world.men[ch.name], frame.tick, frame.seed, ch, ctx.config);
    const up = v(p.trunkUp);
    const across = v(p.across);
    const fwd = new THREE.Vector3().crossVectors(up, across).normalize();
    const basis = new THREE.Matrix4().makeBasis(across, up, fwd.clone().negate());
    hips.position.copy(v(p.hips));
    hips.quaternion.setFromRotationMatrix(basis);
    const trunk = v(p.neck).sub(v(p.hips));
    chest.position.copy(v(p.hips)).addScaledVector(trunk, 0.55);
    chest.quaternion.setFromRotationMatrix(basis);
    chest.scale.set(b.shoulderHalf * 2.3 * h * 1.8, trunk.length() * 0.95, b.chestDepth * 2 * h * 1.8);
    between(neck, p.neck, p.head);
    head.position.copy(v(p.head));
    head.scale.setScalar(p.headRadius);
    head.lookAt(v(p.head).add(v(p.facing)));
    // The eyes as a direction: two marks that slide over the face the way he looks.
    const local = head.worldToLocal(v(p.head).add(v(p.eyes).multiplyScalar(p.headRadius))).normalize();
    for (const [eye, lid, brow, side] of [
      [eyeL, lidL, browL, -1],
      [eyeR, lidR, browR, 1],
    ] as const) {
      eye.position.set(side * 0.36 + local.x * 0.25, 0.15 + local.y * 0.25, 0.9);
      lid.position.set(side * 0.36, 0.15, 0.93);
      lid.visible = p.blink > 0;
      brow.position.set(side * 0.36, 0.38 + 0.12 * p.brow, 0.9);
    }
    mouth.scale.set(1 + 0.35 * p.smile, 1 + 5 * p.mouthOpen, 1);
    thing.visible = p.mouthThing !== null;
    if (p.mouthThing !== null) {
      thing.position.set(0.25 + 0.1 * Math.sin(p.mouthThing), -0.45, 1.15);
      thing.rotation.set(0, p.mouthThing, 0);
    }
    between(upperL, p.shoulderL, p.elbowL);
    between(foreL, p.elbowL, p.handL);
    between(upperR, p.shoulderR, p.elbowR);
    between(foreR, p.elbowR, p.handR);
    handL.position.copy(v(p.handL));
    handR.position.copy(v(p.handR));
    heldL.visible = p.holdsL !== null;
    heldR.visible = p.holdsR !== null;
    heldL.position.copy(v(p.handL)).add(new THREE.Vector3(0, 0.03, 0));
    heldR.position.copy(v(p.handR)).add(new THREE.Vector3(0, 0.03, 0));
    carriedMarks.forEach((mark, i) => {
      const c = p.carried[i];
      mark.visible = c !== undefined;
      if (c) mark.position.copy(v(c.at)).add(new THREE.Vector3(0, 0.03, 0));
    });
  };
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    group.traverse((o) => {
      const geom = (o as { geometry?: unknown }).geometry;
      if (geom instanceof THREE.BufferGeometry) geometries.add(geom);
      const rawMat = (o as { material?: unknown }).material;
      if (!rawMat) return;
      const mats = Array.isArray(rawMat) ? rawMat : [rawMat];
      for (const m of mats) {
        if (!(m instanceof THREE.Material)) continue;
        materials.add(m);
        for (const value of Object.values(m as unknown as Record<string, unknown>)) {
          if (value instanceof THREE.Texture && !value.name.startsWith("world.layer.")) textures.add(value);
        }
      }
    });
    for (const g of geometries) g.dispose();
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
    worn.clear();
    group.parent?.remove(group);
  };
  return { draw, dispose };
};
