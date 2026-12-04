// Physical 1980s wristwatch on the back of the left wrist (table.words.watch; kit/02-SUBJECT.md).
// Brushed aged-brass & gunmetal cushion case, dark stitched leather strap lugs, side crown button,
// and an aged-ivory analog dial driven deterministically from the game clock.
import * as THREE from "three";
import type { Ctx, FrameInfo, Stage, World } from "../core/world";
import { watchFaceCard } from "./cards";
import { helpOnWrist } from "./help";

/** Left-wrist local placement right beneath the unfolded help card's bottom hinge (tuning.watch.cardOffsetM). */
const WATCH_LOCAL_POS = new THREE.Vector3(0.025, 0.022, -0.02);

export interface Watch3D {
  group: THREE.Group;
  draw(world: Readonly<World>, frame: FrameInfo): void;
}

export const buildWatch3D = (stage: Stage, ctx: Ctx): Watch3D => {
  const group = new THREE.Group();
  group.name = "ui.watch";
  group.visible = false;
  stage.root.add(group);
  stage.standIn("table.words.watch", group);

  // Align watch local space to the reading orientation on the left wrist:
  // +x = right (along forearm toward fingers, wrist -z), +y = up (across wrist, wrist -x), +z = out of wrist (+y).
  const axes = helpOnWrist(ctx.config);
  const onWrist = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(
      new THREE.Vector3(...axes.right),
      new THREE.Vector3(...axes.up),
      new THREE.Vector3(...axes.facing),
    ),
  );

  // Warm clay-world materials (subtle warm emissive fill ensures readability even in unlit test benches,
  // while MeshStandardMaterial responds naturally to the room's green lamp & pink neon in the real scene).
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0x5c5044,
    emissive: 0x26201a,
    roughness: 0.48,
    metalness: 0.42,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xb69458,
    emissive: 0x3b2f1b,
    roughness: 0.36,
    metalness: 0.55,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x35251a,
    emissive: 0x160f0a,
    roughness: 0.88,
    metalness: 0.04,
  });
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xc8a462,
    emissive: 0x42351e,
    roughness: 0.32,
    metalness: 0.6,
  });

  // 1. Matte dark leather strap lugs curving slightly around the left wrist (along watch +y / -y).
  const strapTop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.005), strapMat);
  strapTop.position.set(0, 0.024, -0.004);
  strapTop.rotation.x = 0.38;
  group.add(strapTop);

  const strapBot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.005), strapMat);
  strapBot.position.set(0, -0.024, -0.004);
  strapBot.rotation.x = -0.38;
  group.add(strapBot);

  // 2. 1980s gunmetal cushion case body.
  const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.0085), caseMat);
  caseBody.position.set(0, 0, 0);
  group.add(caseBody);

  // 3. Raised circular antique-brass bezel ring around the dial.
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.0172, 0.0182, 0.0032, 28), bezelMat);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.set(0, 0, 0.0048);
  group.add(bezel);

  // 4. Tactile brass crown / help push-button on the right edge (+x, facing the right fingertip).
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0048, 16), crownMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.02, 0, 0.0012);
  group.add(crown);

  // 5. Procedural aged-ivory analog dial face (top row at +y).
  const dialSize = stage.tier === "film" ? 256 : 192;
  const dialMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const dialGeo = new THREE.CircleGeometry(0.0158, 32);
  const dialUv = dialGeo.getAttribute("uv");
  for (let i = 0; i < dialUv.count; i++) dialUv.setY(i, 1 - dialUv.getY(i));
  dialUv.needsUpdate = true;
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.name = "ui.watch.dial";
  dialMesh.position.set(0, 0, 0.0066);
  group.add(dialMesh);

  let lastSec = -1;
  let dialTex: THREE.DataTexture | null = null;
  const wristQ = new THREE.Quaternion();
  const offset = new THREE.Vector3();

  const updateDial = (tick: number) => {
    const sec = Math.floor(Math.max(0, tick) / Math.max(1, ctx.clock.tickHz));
    if (sec === lastSec && dialTex) return;
    lastSec = sec;
    const pixels = watchFaceCard(dialSize, sec * ctx.clock.tickHz, ctx.clock.tickHz);
    const next = new THREE.DataTexture(pixels.data, pixels.width, pixels.height, THREE.RGBAFormat, THREE.UnsignedByteType);
    next.colorSpace = THREE.SRGBColorSpace;
    next.magFilter = THREE.LinearFilter;
    next.minFilter = THREE.LinearMipmapLinearFilter;
    next.generateMipmaps = true;
    next.anisotropy = 4;
    next.needsUpdate = true;
    if (dialTex) dialTex.dispose();
    dialTex = next;
    dialMat.map = dialTex;
    dialMat.needsUpdate = true;
  };

  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    const show = world.ui.watchUp || world.ui.helpOpen;
    group.visible = show;
    if (!show) return;
    updateDial(frame.tick);
    const wrist = world.hands.left.wrist;
    wristQ.fromArray(wrist.q);
    group.quaternion.copy(wristQ).multiply(onWrist);
    offset.copy(WATCH_LOCAL_POS).applyQuaternion(wristQ);
    group.position.fromArray(wrist.p).add(offset);
  };

  return { group, draw };
};
