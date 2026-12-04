// Physical 1980s brushed-steel & aged-brass wristwatch on the back of the left wrist
// (table.words.watch; kit/02-SUBJECT.md, kit/04-LOOK.md).
// Round-cushion brushed-steel case with four sculpted strap lugs, stepped bezel rim,
// right-side winding crown with guards, worn matte brown leather strap, and a recessed
// warm-aged analog dial driven deterministically from the game clock.
import * as THREE from "three";
import type { Ctx, FrameInfo, Stage, World } from "../core/world";
import { watchFaceCard } from "./cards";
import { helpOnWrist } from "./help";

/** Left-wrist local placement seated directly on the wrist cuff edge beneath the unfolded help card's brass hinge. */
const WATCH_LOCAL_POS = new THREE.Vector3(-0.002, 0.027, 0.006);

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

  // Warm 1980s brushed-steel, aged-brass, and worn brown leather materials (matte-leaning clay world).
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xa89f92,
    emissive: 0x3f3a34,
    roughness: 0.42,
    metalness: 0.48,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xc2a874,
    emissive: 0x453b27,
    roughness: 0.36,
    metalness: 0.52,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x664730,
    emissive: 0x261a11,
    roughness: 0.88,
    metalness: 0.04,
  });
  const keeperMat = new THREE.MeshStandardMaterial({
    color: 0x4e3522,
    emissive: 0x1d130b,
    roughness: 0.9,
    metalness: 0.04,
  });
  const crystalRimMat = new THREE.MeshStandardMaterial({
    color: 0xd8d2c6,
    emissive: 0x403d38,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.55,
  });

  // 1. Worn matte brown leather strap curving around the wrist (+y / -y), with leather keeper loops.
  const strapTop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.0048), strapMat);
  strapTop.position.set(0, 0.027, -0.0042);
  strapTop.rotation.x = 0.34;
  group.add(strapTop);

  const strapBot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.0048), strapMat);
  strapBot.position.set(0, -0.027, -0.0042);
  strapBot.rotation.x = -0.34;
  group.add(strapBot);

  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0055, 0.0062), keeperMat);
  keeper.position.set(0, -0.031, -0.0052);
  keeper.rotation.x = -0.34;
  group.add(keeper);

  // 2. Four sculpted brushed-steel strap lugs joining the round case to the strap.
  const lugGeo = new THREE.BoxGeometry(0.0048, 0.011, 0.0065);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = new THREE.Mesh(lugGeo, steelMat);
      lug.position.set(sx * 0.0128, sy * 0.0195, -0.0012);
      lug.rotation.x = sy * 0.16;
      group.add(lug);
    }
  }

  // 3. Round brushed-steel watch case barrel (replaces flat black square slab).
  const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0215, 0.0222, 0.0085, 36), steelMat);
  caseBody.rotation.x = Math.PI / 2;
  caseBody.position.set(0, 0, 0);
  group.add(caseBody);

  // 4. Stepped aged-brass bezel ring framing the recessed dial + subtle crystal rim.
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0196, 0.0023, 12, 36), bezelMat);
  bezel.position.set(0, 0, 0.0048);
  group.add(bezel);

  const crystalRim = new THREE.Mesh(new THREE.TorusGeometry(0.0176, 0.0007, 8, 36), crystalRimMat);
  crystalRim.position.set(0, 0, 0.0064);
  group.add(crystalRim);

  // 5. Right-side knurled winding crown + subtle crown guards (+x, facing right fingertip).
  const guardGeo = new THREE.BoxGeometry(0.0042, 0.0032, 0.005);
  for (const sy of [-1, 1]) {
    const guard = new THREE.Mesh(guardGeo, steelMat);
    guard.position.set(0.0218, sy * 0.0046, 0.0005);
    group.add(guard);
  }
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0052, 16), bezelMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.0242, 0, 0.0008);
  group.add(crown);

  // 6. Folding aged-brass clasp & hinge joining the watch's upper lugs to the lifted help card's bottom edge
  // (kit/02-SUBJECT.md:134: "A small card folds out from the watch").
  const hingeGroup = new THREE.Group();
  hingeGroup.name = "ui.watch.hinge";
  hingeGroup.visible = false;
  // Twin brass hinge arms rising cleanly from the upper lugs (y=0.020, z=0.004) to the card edge (y=0.044, z=0.014).
  const armGeo = new THREE.BoxGeometry(0.0036, 0.027, 0.0024);
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(armGeo, bezelMat);
    arm.position.set(sx * 0.0128, 0.032, 0.009);
    arm.rotation.x = -0.39;
    hingeGroup.add(arm);
  }
  // Horizontal brass hinge barrel pin seated right along the help card's lower edge (y=0.044, z=0.014).
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0021, 0.0021, 0.034, 16), bezelMat);
  pin.rotation.z = Math.PI / 2;
  pin.position.set(0, 0.044, 0.014);
  hingeGroup.add(pin);
  group.add(hingeGroup);

  // 7. Recessed warm-aged analog dial face (lit by the room's pendant lamp, circular alpha cutout with no square backing).
  const dialSize = stage.tier === "film" ? 256 : 192;
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.28,
    roughness: 0.48,
    metalness: 0.04,
    transparent: true,
    alphaTest: 0.08,
  });
  const dialGeo = new THREE.CircleGeometry(0.0184, 36);
  const dialUv = dialGeo.getAttribute("uv");
  for (let i = 0; i < dialUv.count; i++) dialUv.setY(i, 1 - dialUv.getY(i));
  dialUv.needsUpdate = true;
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.name = "ui.watch.dial";
  dialMesh.position.set(0, 0, 0.0056);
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
    dialMat.emissiveMap = dialTex;
    dialMat.needsUpdate = true;
  };

  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    const show = world.ui.watchUp || world.ui.helpOpen;
    group.visible = show;
    if (!show) return;
    hingeGroup.visible = world.ui.helpOpen;
    updateDial(frame.tick);
    const wrist = world.hands.left.wrist;
    wristQ.fromArray(wrist.q);
    group.quaternion.copy(wristQ).multiply(onWrist);
    offset.copy(WATCH_LOCAL_POS).applyQuaternion(wristQ);
    group.position.fromArray(wrist.p).add(offset);
  };

  return { group, draw };
};
