// Physical 1980s brushed-steel & aged-brass wristwatch case, dial, hands and crown
// on the back of the left wrist (table.words.watch; B569 / B594: one watch, one strap).
// The hands' file owns the strap and the named seat (WATCH_SEAT, watchSeat in src/hands/watch-seat.ts);
// this module draws NO strap and seats the case back flush at watchSeat(world.hands.left.wrist).
import * as THREE from "three";
import type { Ctx, FrameInfo, Stage, World } from "../core/world";
import { WATCH_SEAT, watchSeat } from "../hands/watch-seat";
import { watchFaceCard, watchFaceLume } from "./cards";
import { helpOnWrist } from "./help";

/** Exact watch geometry in watch-local metres derived from WATCH_SEAT (shared by film and rough tiers). */
export const WATCH_GEOM = {
  caseRadiusM: WATCH_SEAT.caseDiameterMm / 2000,
  dialRadiusM: WATCH_SEAT.dialDiameterMm / 2000,
  dialZM: WATCH_SEAT.dialAboveSeatMm / 1000,
  topZM: WATCH_SEAT.topAboveSeatMm / 1000,
  strapWidthM: WATCH_SEAT.strapWidthMm / 1000,
  acrossLugsM: WATCH_SEAT.acrossLugsMm / 1000,
} as const;

export interface Watch3D {
  group: THREE.Group;
  draw(world: Readonly<World>, frame: FrameInfo): void;
}

export const buildWatch3D = (stage: Stage, ctx: Ctx): Watch3D => {
  const group = new THREE.Group();
  group.name = "ui.watch";
  group.visible = false;
  stage.root.add(group);

  // Align watch local space to the sleeve's seat frame:
  // +x = right (along forearm toward fingers, seat -z), +y = up (across wrist, seat -x), +z = out of arm (+y).
  const axes = helpOnWrist(ctx.config);
  const onWrist = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(
      new THREE.Vector3(...axes.right),
      new THREE.Vector3(...axes.up),
      new THREE.Vector3(...axes.facing),
    ),
  );

  // Room-lit brushed-steel and aged-brass materials (zero emissive: lit only by the room).
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xb6aea2,
    emissive: 0x000000,
    roughness: 0.46,
    metalness: 0.72,
    envMapIntensity: 0.24,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xd4b26a,
    emissive: 0x000000,
    roughness: 0.36,
    metalness: 0.38,
    envMapIntensity: 0.4,
  });
  const crystalRimMat = new THREE.MeshStandardMaterial({
    color: 0xd8d2c6,
    emissive: 0x000000,
    roughness: 0.36,
    metalness: 0.14,
    envMapIntensity: 0.16,
    transparent: true,
    opacity: 0.34,
  });

  const { caseRadiusM, dialRadiusM, dialZM, topZM, strapWidthM, acrossLugsM } = WATCH_GEOM;
  const bezelTubeM = 0.00075;
  const caseHeightM = Math.max(0.0018, dialZM - 0.0001);

  // 1. Four beveled brushed-metal strap lugs whose inner span meets WATCH_SEAT.strapWidthMm (17.5 mm).
  const lugHalfW = 0.0013;
  const lugBevel = 0.0002;
  const lugHalfL = 0.0031;
  const lugShape = new THREE.Shape();
  lugShape.moveTo(-lugHalfW, -lugHalfL);
  lugShape.lineTo(lugHalfW, -lugHalfL);
  lugShape.lineTo(lugHalfW * 0.85, lugHalfL);
  lugShape.lineTo(-lugHalfW * 0.85, lugHalfL);
  lugShape.closePath();
  const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
    depth: 0.0016,
    bevelEnabled: true,
    bevelThickness: lugBevel,
    bevelSize: lugBevel,
    bevelSegments: 2,
  });
  lugGeo.center();
  const lugCenterX = strapWidthM / 2 + lugHalfW + lugBevel;
  const lugCenterY = acrossLugsM / 2 - (lugHalfL + lugBevel);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = new THREE.Mesh(lugGeo, steelMat);
      lug.name = "ui.watch.lug";
      lug.position.set(sx * lugCenterX, sy * lugCenterY, 0.0011);
      if (sy < 0) lug.rotation.z = Math.PI;
      lug.castShadow = true;
      lug.receiveShadow = true;
      group.add(lug);
    }
  }

  // 2. Round brushed-steel watch case barrel seated flush at z = 0 (strap outer face).
  const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(caseRadiusM - 0.0004, caseRadiusM, caseHeightM, 36), steelMat);
  caseBody.name = "ui.watch.case";
  caseBody.rotation.x = Math.PI / 2;
  caseBody.position.set(0, 0, caseHeightM / 2);
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;
  group.add(caseBody);

  // 3. Stepped aged-brass bezel ring framing the dial, top flush with WATCH_SEAT.topAboveSeatMm (3.0 mm).
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(caseRadiusM - bezelTubeM, bezelTubeM, 12, 36), bezelMat);
  bezel.name = "ui.watch.bezel";
  bezel.position.set(0, 0, topZM - bezelTubeM);
  bezel.castShadow = true;
  bezel.receiveShadow = true;
  group.add(bezel);

  const crystalRim = new THREE.Mesh(new THREE.TorusGeometry(dialRadiusM + 0.0002, 0.00028, 8, 36), crystalRimMat);
  crystalRim.name = "ui.watch.crystal";
  crystalRim.position.set(0, 0, Math.min(topZM - 0.0003, dialZM + 0.0004));
  group.add(crystalRim);

  // 4. Right-side winding crown + crown guards (+x, toward fingertips).
  const guardGeo = new THREE.BoxGeometry(0.0024, 0.0022, 0.002);
  for (const sy of [-1, 1]) {
    const guard = new THREE.Mesh(guardGeo, steelMat);
    guard.name = "ui.watch.guard";
    guard.position.set(caseRadiusM + 0.0006, sy * 0.0032, 0.0011);
    guard.castShadow = true;
    group.add(guard);
  }
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.003, 16), bezelMat);
  crown.name = "ui.watch.crown";
  crown.rotation.z = Math.PI / 2;
  crown.position.set(caseRadiusM + 0.0019, 0, 0.0013);
  crown.castShadow = true;
  group.add(crown);

  // 5. Recessed warm-aged analog dial face at WATCH_SEAT.dialAboveSeatMm (2.1 mm), zero emissive, matte (B934 5: no sheen over dial).
  const dialSize = stage.tier === "film" ? 384 : 256;
  const dialMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0.0,
    specularIntensity: 0.0,
    transparent: true,
    alphaTest: 0.08,
  });
  const dialGeo = new THREE.CircleGeometry(dialRadiusM, 36);
  const dialUv = dialGeo.getAttribute("uv");
  for (let i = 0; i < dialUv.count; i++) dialUv.setY(i, 1 - dialUv.getY(i));
  dialUv.needsUpdate = true;
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.name = "ui.watch.dial";
  dialMesh.position.set(0, 0, dialZM);
  dialMesh.receiveShadow = true;
  group.add(dialMesh);

  let lastSec = -1;
  let dialTex: THREE.DataTexture | null = null;
  let lumeTex: THREE.DataTexture | null = null;
  const seatQ = new THREE.Quaternion();
  /** B912 (2): 1980s watch lume emissive intensity in dark room (0 when lamp is on; L 55-80 on numerals/hands). */
  const WATCH_LUME_FLOOR = 0.16;

  const updateDial = (tick: number) => {
    const sec = Math.floor(Math.max(0, tick) / Math.max(1, ctx.clock.tickHz));
    if (sec === lastSec && dialTex && lumeTex) return;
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

    const lumePixels = watchFaceLume(dialSize, sec * ctx.clock.tickHz, ctx.clock.tickHz);
    const nextLume = new THREE.DataTexture(lumePixels.data, lumePixels.width, lumePixels.height, THREE.RGBAFormat, THREE.UnsignedByteType);
    nextLume.colorSpace = THREE.SRGBColorSpace;
    nextLume.magFilter = THREE.LinearFilter;
    nextLume.minFilter = THREE.LinearMipmapLinearFilter;
    nextLume.generateMipmaps = true;
    nextLume.anisotropy = 4;
    nextLume.needsUpdate = true;
    if (lumeTex) lumeTex.dispose();
    lumeTex = nextLume;
    dialMat.emissiveMap = lumeTex;
    dialMat.needsUpdate = true;
  };

  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    // B690 (2)(a): One watch at every pose — always draw ui.watch on WATCH_SEAT so the wrist
    // never swaps between the GLB's blank watch and the 1980s wristwatch.
    group.visible = true;
    updateDial(frame.tick);
    const lamp = world.room?.lamp;
    const lampLevel = lamp ? (lamp.on ? Math.max(0, Math.min(1, lamp.level)) : 0) : 1;
    const darkShare = 1 - lampLevel;
    dialMat.emissive.setHex(darkShare > 0.001 ? 0xffffff : 0x000000);
    dialMat.emissiveIntensity = WATCH_LUME_FLOOR * darkShare;
    const seat = watchSeat(world.hands.left.wrist, ctx.config);
    seatQ.fromArray(seat.q);
    group.quaternion.copy(seatQ).multiply(onWrist);
    group.position.fromArray(seat.p);
  };

  return { group, draw };
};
