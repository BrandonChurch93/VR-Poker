// The room's shapes: the blockout of Phase 2. Every shape here is a stand-in and flags itself as one
// (src/core/CONTRACT.md, F): plain boxes and cylinders, unlit, in a flat colour near the picture's.
// The look (walls, light, smoke, grade) is src/world's, in Phase 3; nothing here is a look.
// three.js is loaded only through this file (index.ts imports it inside build()).
//
// draw() places everything from the world alone: the same world and frame info give the same picture
// whatever was drawn before (a take is drawn one frame alone, in any order).
import * as THREE from "three";
import { STAND_IN_COLOUR, standIn } from "../../core/parts";
import { valueAt } from "../../core/random";
import type { Ctx, FrameInfo, Stage, Vec3, World } from "../../core/world";
import { beads, door, fan, lamp, neon, places, shell, smoke, type Place, type RoomPart } from "./layout";
import { lampPlaces } from "./room";

/**
 * The plain stand-in light (part room.light-bake): no lights at all, only each shape's flat colour made
 * brighter or darker by how near it is to the lamp and to the neon and by how bright each is now.
 * It is here so that the lamp going out and the neon's stutter can be seen in the blockout, over the same
 * ticks the real light groups will change over. Starting numbers of the room builder; not a look.
 */
const LIGHT = {
  /** What is left with the lamp and the neon both dark. */
  fill: 0.2,
  /** The lamp's share right at the bulb, and how fast it falls off with distance (per square metre). */
  lamp: 0.85,
  lampFall: 0.22,
  /** The neon's share at the tube, its falloff, and the colour it adds. */
  neon: 0.5,
  neonFall: 1.4,
} as const;

interface Lit {
  material: THREE.MeshBasicMaterial;
  base: THREE.Color;
  lampShare: number;
  neonShare: number;
  /** A shape that glows by itself (the bulb, the tube) is not lit by the stand-in light. */
  own?: (lampLevel: number, neonLevel: number) => number;
}

export interface RoomDrawing {
  draw(world: Readonly<World>, frame: FrameInfo): void;
  /** Releases every Three.js geometry, material, texture, and scene node owned by this drawing. */
  dispose(): void;
  /** The groups, by part id, for a test or a harness to look at. */
  parts: Record<string, THREE.Object3D>;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);
const clamp = (v: number, lo: number, hi: number, fallback = lo): number => (Number.isNaN(v) ? fallback : Math.min(hi, Math.max(lo, v)));
const safeTickOf = (tick: number): number => (Number.isFinite(tick) ? clamp(tick, -1e12, 1e12, 0) : 0);

export const buildRoom = (stage: Stage, ctx: Ctx): RoomDrawing => {
  const hz = ctx.clock.tickHz;
  const lit: Lit[] = [];
  const bulbRest = lampPlaces().bulb;
  const neonColour = new THREE.Color(neon.colour);

  const shareAt = (at: Readonly<Vec3>) => {
    const dl = (at[0] - bulbRest[0]) ** 2 + (at[1] - bulbRest[1]) ** 2 + (at[2] - bulbRest[2]) ** 2;
    const dn = (at[0] - neon.at[0]) ** 2 + (at[1] - neon.at[1]) ** 2 + (at[2] - neon.at[2]) ** 2;
    return { lampShare: LIGHT.lamp / (1 + LIGHT.lampFall * dl), neonShare: LIGHT.neon / (1 + LIGHT.neonFall * dn) };
  };
  /** A flat, unlit shape. `lightAt` is the place its share of the stand-in light is taken at (its middle, in room space). */
  const shape = (geometry: THREE.BufferGeometry, colour: number, lightAt: Readonly<Vec3>, more: Partial<Pick<Lit, "own">> & { side?: THREE.Side; opacity?: number } = {}): THREE.Mesh => {
    const material = new THREE.MeshBasicMaterial({ color: colour, side: more.side ?? THREE.FrontSide });
    if (more.opacity !== undefined) {
      material.transparent = true;
      material.opacity = more.opacity;
      material.depthWrite = false;
    }
    lit.push({ material, base: new THREE.Color(colour), ...shareAt(lightAt), own: more.own });
    return new THREE.Mesh(geometry, material);
  };
  const group = (name: string, parent: THREE.Object3D = stage.root): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    parent.add(g);
    return g;
  };

  // ---- what stands still: one group for each part, a shape for each row of layout.ts ----
  const still: Record<RoomPart, THREE.Group> = {
    "room.walls": group("room.walls"),
    "room.floor": group("room.floor"),
    "room.door": group("room.door"),
    "room.beads": group("room.beads"),
    "room.neon-sign": group("room.neon-sign"),
    "room.fan": group("room.fan"),
    "room.lamp": group("room.lamp"),
    "room.lamp-chain": group("room.lamp-chain"),
    "room.shelf": group("room.shelf"),
    "room.crates": group("room.crates"),
    "room.kegs": group("room.kegs"),
    "room.radio": group("room.radio"),
    "room.phone": group("room.phone"),
    "room.calendar": group("room.calendar"),
    "room.dartboard": group("room.dartboard"),
    "room.smoke-in-the-room": group("room.smoke-in-the-room"),
    "room.light-bake": group("room.light-bake"),
  };
  const placeShape = (p: Place): THREE.Mesh => {
    let geometry: THREE.BufferGeometry;
    if (p.shape === "cylinder") {
      const axis = p.axis ?? "y";
      const along = axis === "x" ? p.size[0] : axis === "y" ? p.size[1] : p.size[2];
      const across = axis === "y" ? p.size[0] : p.size[1];
      geometry = new THREE.CylinderGeometry(across / 2, across / 2, along, 20);
      if (axis === "x") geometry.rotateZ(Math.PI / 2);
      if (axis === "z") geometry.rotateX(Math.PI / 2);
    } else geometry = new THREE.BoxGeometry(p.size[0], p.size[1], p.size[2]);
    // One share of the light for the whole shape, taken at its middle: a wall is one flat colour. Not a look.
    const mesh = shape(geometry, p.colour, p.at);
    mesh.name = p.id;
    mesh.position.set(p.at[0], p.at[1], p.at[2]);
    return mesh;
  };
  for (const p of places) {
    if (p.id === "beads") continue; // the curtain is drawn strand by strand, below
    still[p.part].add(placeShape(p));
  }

  // ---- the fan: a rod from the ceiling, a hub, and blades that turn; one blade dips, and ticks as it comes round ----
  const rod = shape(new THREE.CylinderGeometry(0.015, 0.015, shell.ceiling - fan.hub[1], 8), 0x2a2622, fan.hub);
  rod.position.set(fan.hub[0], (shell.ceiling + fan.hub[1]) / 2, fan.hub[2]);
  still["room.fan"].add(rod);
  const rotor = group("room.fan.rotor", still["room.fan"]);
  rotor.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
  rotor.add(shape(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16), 0x3a342c, fan.hub));
  const bladeLong = fan.across / 2 - 0.08;
  for (let i = 0; i < fan.blades; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i / fan.blades) * Math.PI * 2;
    const blade = shape(new THREE.BoxGeometry(bladeLong, 0.012, 0.15), i === 0 ? 0x6a5a44 : 0x5a4a38, fan.hub);
    blade.position.set(0.08 + bladeLong / 2, 0, 0);
    if (i === 0) arm.rotation.z = -fan.wobble; // the blade that wobbles hangs a little low
    arm.add(blade);
    rotor.add(arm);
  }

  // ---- the lamp: what swings hangs in one group at the pivot; the pull chain hangs straight down from under the shade ----
  const swinging = group("room.lamp.swinging", still["room.lamp"]);
  swinging.position.set(lamp.pivot[0], lamp.pivot[1], lamp.pivot[2]);
  swinging.rotation.order = "XYZ";
  const shadeTop = lamp.rimY + lamp.shadeHigh - lamp.pivot[1];
  const hangChain = shape(new THREE.CylinderGeometry(0.008, 0.008, -shadeTop, 6), 0x2a2622, bulbRest);
  hangChain.position.y = shadeTop / 2;
  const shade = shape(new THREE.CylinderGeometry(0.07, lamp.shadeAcross / 2, lamp.shadeHigh, 24, 1, true), 0x2f6b4a, [bulbRest[0], bulbRest[1] + 0.5, bulbRest[2]], { side: THREE.DoubleSide });
  shade.position.y = lamp.rimY + lamp.shadeHigh / 2 - lamp.pivot[1];
  const cap = shape(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 16), 0x2f6b4a, [bulbRest[0], bulbRest[1] + 0.5, bulbRest[2]]);
  cap.position.y = shadeTop;
  const bulb = shape(new THREE.SphereGeometry(0.035, 12, 8), 0xffe9b0, bulbRest, { own: (lampLevel) => 0.12 + 0.88 * lampLevel });
  bulb.position.y = lamp.rimY + lamp.bulbAboveRim - lamp.pivot[1];
  swinging.add(hangChain, shade, cap, bulb);

  const pull = group("room.lamp-chain.pull", still["room.lamp-chain"]);
  // A unit-high chain with its top at the group's origin, stretched to the length the state gives.
  const pullGeometry = new THREE.CylinderGeometry(0.004, 0.004, 1, 6);
  pullGeometry.translate(0, -0.5, 0);
  const pullChain = shape(pullGeometry, 0xb9a36a, bulbRest);
  const handle = shape(new THREE.CylinderGeometry(0.012, 0.016, lamp.pull.handleHigh, 10), 0xd8c48a, bulbRest);
  pull.add(pullChain, handle);

  // ---- the beads: strands hanging from the door's head, swaying together, each a little differently ----
  const strands: { pivot: THREE.Group; share: number; skew: number }[] = [];
  const beadsRow = places.find((p) => p.id === "beads") as Place;
  for (let i = 0; i < beads.strands; i++) {
    const pivot = new THREE.Group();
    const x = door.x - door.width / 2 + ((i + 0.5) / beads.strands) * door.width;
    pivot.position.set(x, door.height, beadsRow.at[2]);
    // Not from the seed: the strands are the same strands every night. A fixed spread by the strand's number.
    const share = 0.7 + 0.6 * valueAt(0, 0x62656164, i);
    const skew = (valueAt(0, 0x62656165, i) - 0.5) * 0.5;
    const long = door.height * (0.94 + 0.05 * valueAt(0, 0x62656166, i));
    const geometry = new THREE.BoxGeometry(0.014, long, 0.014);
    geometry.translate(0, -long / 2, 0);
    pivot.add(shape(geometry, i % 2 ? 0x8a3f5c : 0x6f2f4a, [x, door.height / 2, beadsRow.at[2]]));
    still["room.beads"].add(pivot);
    strands.push({ pivot, share, skew });
  }

  // ---- the neon: a tube bent to a rounded box, on the alcove's back wall ----
  const tube = 0.022;
  const own = { own: (_lamp: number, neonLevel: number) => 0.1 + 0.9 * neonLevel };
  const [nw, nh] = [neon.size[0], neon.size[1]];
  for (const [x, y, w, h] of [
    [0, nh / 2, nw, tube],
    [0, -nh / 2, nw, tube],
    [-nw / 2, 0, tube, nh],
    [nw / 2, 0, tube, nh],
  ] as const) {
    const bar = shape(new THREE.BoxGeometry(w, h, tube), neon.colour, neon.at, own);
    bar.position.set(neon.at[0] + x, neon.at[1] + y, neon.at[2]);
    still["room.neon-sign"].add(bar);
  }

  // ---- the smoke's stand-in: flat sheets under the lamp that drift; they only mark where the smoke is ----
  const sheets: { mesh: THREE.Mesh; y: number; i: number }[] = [];
  for (let i = 0; i < smoke.sheets; i++) {
    const y = mix(smoke.fromY, smoke.toY, smoke.sheets > 1 ? i / (smoke.sheets - 1) : 0.5);
    const across = smoke.across * (0.7 + 0.3 * (i / Math.max(1, smoke.sheets - 1)));
    const geometry = new THREE.CircleGeometry(across / 2, 28);
    geometry.rotateX(-Math.PI / 2);
    const mesh = shape(geometry, 0xcfc8b8, [0, y, 0], { side: THREE.DoubleSide, opacity: 0.07 });
    mesh.renderOrder = 5;
    still["room.smoke-in-the-room"].add(mesh);
    sheets.push({ mesh, y, i });
  }

  // ---- every shape here is a stand-in, and says so, part by part (the ids of parts/PARTS.json, written out) ----
  stage.standIn("room.walls", still["room.walls"]);
  stage.standIn("room.floor", still["room.floor"]);
  stage.standIn("room.door", still["room.door"]);
  stage.standIn("room.beads", still["room.beads"]);
  stage.standIn("room.neon-sign", still["room.neon-sign"]);
  stage.standIn("room.fan", still["room.fan"]);
  stage.standIn("room.lamp", still["room.lamp"]);
  stage.standIn("room.lamp-chain", still["room.lamp-chain"]);
  stage.standIn("room.shelf", still["room.shelf"]);
  stage.standIn("room.crates", still["room.crates"]);
  stage.standIn("room.kegs", still["room.kegs"]);
  stage.standIn("room.radio", still["room.radio"]);
  stage.standIn("room.phone", still["room.phone"]);
  stage.standIn("room.calendar", still["room.calendar"]);
  stage.standIn("room.dartboard", still["room.dartboard"]);
  stage.standIn("room.smoke-in-the-room", still["room.smoke-in-the-room"]);
  // The plain stand-in light is not a shape: it is the tint in draw() below.
  standIn("room.light-bake");

  // Ensure every blockout mesh geometry has precomputed finite bounds for reliable 360-degree VR frustum culling.
  for (const partGroup of Object.values(still)) {
    partGroup.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    });
  }

  const tint = new THREE.Color();
  const draw = (world: Readonly<World>, frame: FrameInfo): void => {
    const room = world.room;
    const next = frame.next?.room ?? null;
    const safeShutter = clamp(frame.shutter, 0, 1, 0);
    const safeTick = safeTickOf(frame.tick);
    const safeSeed = Number.isFinite(frame.seed) ? frame.seed : 0;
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
    rotor.rotation.y = fanAngle + (room.fan.on ? (fanSpeed * s) / hz : 0);

    // The lamp: the same turn lampPlaces() makes (about z by swing, then about x by -swingZ).
    const swing = at(room.lamp.swing, next?.lamp.swing, 0);
    const swingZ = at(room.lamp.swingZ, next?.lamp.swingZ, 0);
    const chainPull = at(room.lamp.chainPull, next?.lamp.chainPull, 0);
    swinging.rotation.set(-swingZ, 0, swing);
    const lampNow = lampPlaces({ lamp: { ...room.lamp, swing, swingZ, chainPull } });
    pull.position.set(lampNow.pullTop[0], lampNow.pullTop[1], lampNow.pullTop[2]);
    const long = lampNow.pullTop[1] - lampNow.handle[1];
    pullChain.scale.y = long;
    handle.position.y = -long;

    // The beads.
    const sway = at(room.beads.swing, next?.beads.swing, 0);
    for (const strand of strands) strand.pivot.rotation.set(sway * strand.share, 0, sway * strand.skew);

    // The smoke's sheets drift in slow rings: a function of the tick and the seed, no state.
    const seconds = (safeTick + s) / hz;
    for (const sheet of sheets) {
      const phase = valueAt(safeSeed, 0x736d6f6b, sheet.i) * Math.PI * 2;
      const turn = phase + seconds * (0.05 + 0.03 * sheet.i);
      sheet.mesh.position.set(Math.cos(turn) * 0.12, sheet.y + Math.sin(turn * 0.7) * 0.02, Math.sin(turn) * 0.1);
      sheet.mesh.rotation.y = turn * 0.5;
    }

    // The plain stand-in light. The levels move over ticks in the state (never in one frame), and are mixed inside the shutter.
    const lampLevel = atClamped(room.lamp.level, next?.lamp.level, 0, 1, 0);
    const neonLevel = atClamped(room.neon.level, next?.neon.level, 0, 1, 0);
    const flagged = frame.diagnostic === "standins";
    for (const l of lit) {
      if (flagged) {
        // Everything here is a stand-in: in the `standins` view it is all the stand-in colour, whoever paints first.
        l.material.color.setHex(STAND_IN_COLOUR);
        continue;
      }
      if (l.own) {
        l.material.color.copy(l.base).multiplyScalar(l.own(lampLevel, neonLevel));
        continue;
      }
      const white = LIGHT.fill + l.lampShare * lampLevel;
      const pink = l.neonShare * neonLevel;
      tint.copy(l.base).multiplyScalar(white);
      l.material.color.setRGB(tint.r + l.base.r * neonColour.r * pink, tint.g + l.base.g * neonColour.g * pink, tint.b + l.base.b * neonColour.b * pink);
    }
    for (const sheet of sheets) (sheet.mesh.material as THREE.MeshBasicMaterial).opacity = flagged ? 0.6 : 0.07;
  };

  let disposed = false;
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    for (const g of Object.values(still)) {
      g.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
        }
      });
      g.removeFromParent();
    }
    for (const l of lit) materials.add(l.material);
    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
  };

  return { draw, dispose, parts: still };
};
