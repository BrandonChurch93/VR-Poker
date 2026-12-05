// Physical 1980s brushed-steel & aged-brass wristwatch on the back of the left wrist
// (table.words.watch; kit/02-SUBJECT.md, kit/04-LOOK.md).
// Round-cushion brushed-steel case with four sculpted strap lugs, stepped bezel rim,
// right-side winding crown with guards, worn matte brown leather strap, and a recessed
// warm-aged analog dial driven deterministically from the game clock.
import * as THREE from "three";
import { valueAt } from "../core/random";
import type { Ctx, FrameInfo, Stage, World } from "../core/world";
import { watchFaceCard } from "./cards";
import { helpOnWrist } from "./help";

/** Left-wrist local placement seated directly on the wrist cuff edge beneath the folded help card's paper crease. */
export const WATCH_LOCAL_POS = new THREE.Vector3(-0.002, 0.025, -0.008);

/** Raw RGBA pixels (top row first) for the stitched leather strap, shared by film and rough-tier atlas. */
export const makeStitchedLeatherPixels = (): { width: number; height: number; data: Uint8ClampedArray } => {
  const w = 128;
  const h = 128;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      // Curved edge bevel shading (darker toward the left/right edges of the strap)
      const edgeDist = Math.min(u, 1 - u);
      const bevel = 0.52 + 0.48 * Math.min(1, edgeDist / 0.16);
      const grain = 0.88 + 0.24 * valueAt(211, Math.floor(x / 3), Math.floor(y / 3));
      const fine = 0.94 + 0.12 * valueAt(307, x, y);
      let r = 98 * bevel * grain * fine;
      let g = 62 * bevel * grain * fine;
      let b = 38 * bevel * grain * fine;

      // Saddle-stitch tracks along u = 0.14 and u = 0.86
      const dStitch = Math.min(Math.abs(u - 0.14), Math.abs(u - 0.86));
      const dashPhase = y % 14;
      if (dStitch < 0.024 && dashPhase >= 2 && dashPhase <= 10) {
        // Warm waxed-linen thread stitch with dark needle-hole ends
        const hole = dashPhase === 2 || dashPhase === 10;
        if (hole) {
          r *= 0.4;
          g *= 0.4;
          b *= 0.4;
        } else {
          r = 216;
          g = 194;
          b = 152;
        }
      } else if (dStitch < 0.036) {
        // Subtle recessed stitch groove
        r *= 0.78;
        g *= 0.78;
        b *= 0.78;
      }

      const i = (y * w + x) * 4;
      data[i] = Math.max(0, Math.min(255, Math.round(r)));
      data[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
      data[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
      data[i + 3] = 255;
    }
  }
  return { width: w, height: h, data };
};

/** Procedural shaded pebble-leather texture with cream saddle stitching along both edges (deterministic, no DOM). */
const makeStitchedLeatherTexture = (): THREE.DataTexture => {
  const { width: w, height: h, data } = makeStitchedLeatherPixels();
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
};

export interface Watch3D {
  group: THREE.Group;
  draw(world: Readonly<World>, frame: FrameInfo): void;
}

export const buildWatch3D = (stage: Stage, ctx: Ctx): Watch3D => {
  const group = new THREE.Group();
  group.name = "ui.watch";
  group.visible = false;
  stage.root.add(group);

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

  // Room-lit brushed-steel, aged-brass, and stitched brown leather materials (zero emissive: lit only by the room).
  // Low envMapIntensity + brushed satin roughness prevent the pink neon bead curtain from reading as a 1 px red rim
  // or the most saturated patch on the case (B401 (5), Faults 23 & 24).
  const leatherTex = makeStitchedLeatherTexture();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xb6aea2,
    emissive: 0x000000,
    roughness: 0.46,
    metalness: 0.72,
    envMapIntensity: 0.24,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xc9af78,
    emissive: 0x000000,
    roughness: 0.42,
    metalness: 0.74,
    envMapIntensity: 0.26,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    map: leatherTex,
    color: 0xffffff,
    emissive: 0x000000,
    roughness: 0.82,
    metalness: 0.04,
    envMapIntensity: 0.3,
  });
  const keeperMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e27,
    emissive: 0x000000,
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.3,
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

  // 1. Curved stitched leather strap wrapping around the wrist (+y / -y), with leather keeper loop.
  const strapParts: THREE.Mesh[] = [];
  const strapTop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.0046), strapMat);
  strapTop.position.set(0, 0.026, -0.0046);
  strapTop.rotation.x = 0.42;
  strapTop.castShadow = true;
  strapTop.receiveShadow = true;
  group.add(strapTop);
  strapParts.push(strapTop);

  const strapBot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.0046), strapMat);
  strapBot.position.set(0, -0.026, -0.0046);
  strapBot.rotation.x = -0.42;
  strapBot.castShadow = true;
  strapBot.receiveShadow = true;
  group.add(strapBot);
  strapParts.push(strapBot);

  const keeper = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0055, 0.0062), keeperMat);
  keeper.position.set(0, -0.03, -0.0058);
  keeper.rotation.x = -0.42;
  keeper.castShadow = true;
  keeper.receiveShadow = true;
  group.add(keeper);
  strapParts.push(keeper);

  // 2. Four beveled, tapered brushed-metal strap lugs joining the round case to the strap (B401 (5), Fault 24).
  const lugShape = new THREE.Shape();
  lugShape.moveTo(-0.0021, -0.0048);
  lugShape.lineTo(0.0021, -0.0048);
  lugShape.lineTo(0.0015, 0.0048);
  lugShape.lineTo(-0.0015, 0.0048);
  lugShape.closePath();
  const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
    depth: 0.0046,
    bevelEnabled: true,
    bevelThickness: 0.0007,
    bevelSize: 0.0005,
    bevelSegments: 2,
  });
  lugGeo.center();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = new THREE.Mesh(lugGeo, steelMat);
      lug.position.set(sx * 0.0128, sy * 0.0192, -0.0014);
      lug.rotation.x = sy * 0.2;
      if (sy < 0) lug.rotation.z = Math.PI;
      lug.castShadow = true;
      lug.receiveShadow = true;
      group.add(lug);
    }
  }

  // 3. Round brushed-steel watch case barrel.
  const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0215, 0.0222, 0.0085, 36), steelMat);
  caseBody.rotation.x = Math.PI / 2;
  caseBody.position.set(0, 0, 0);
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;
  group.add(caseBody);

  // 4. Stepped aged-brass bezel ring framing the recessed dial + subtle crystal rim.
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0196, 0.0023, 12, 36), bezelMat);
  bezel.position.set(0, 0, 0.0048);
  bezel.castShadow = true;
  bezel.receiveShadow = true;
  group.add(bezel);

  const crystalRim = new THREE.Mesh(new THREE.TorusGeometry(0.0176, 0.0007, 8, 36), crystalRimMat);
  crystalRim.position.set(0, 0, 0.0064);
  group.add(crystalRim);

  // 5. Right-side knurled winding crown + subtle crown guards (+x, facing right fingertip).
  const guardGeo = new THREE.BoxGeometry(0.0042, 0.0032, 0.005);
  for (const sy of [-1, 1]) {
    const guard = new THREE.Mesh(guardGeo, steelMat);
    guard.position.set(0.0218, sy * 0.0046, 0.0005);
    guard.castShadow = true;
    group.add(guard);
  }
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0052, 16), bezelMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.0242, 0, 0.0008);
  crown.castShadow = true;
  group.add(crown);

  // 6. Recessed warm-aged analog dial face (100% lit by the room, zero emissive).
  const dialSize = stage.tier === "film" ? 256 : 192;
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.45,
    metalness: 0.04,
    envMapIntensity: 0.22,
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
  dialMesh.receiveShadow = true;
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
