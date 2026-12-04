// THE TABLE DRAWN AS STAND-INS (Phase 2: a blockout). Plain unlit shapes, each flagged as the stand-in of
// its part, so the `standins` view paints it and the parts check finds it. Three.js is imported here and
// nowhere else in this folder: the state and its rules load in a test with no browser.
//
// Everything is set from the world alone on each draw: nothing of the state lives here.
import * as THREE from "three";
import type { Ctx, FrameInfo, Pose, Stage, Thing, Vec3, World } from "../../core/world";
import { CRATE, LINE, REACH_LINE, ROOM, SEATS, SEAT_HEIGHT_M, SEAT_NAMES, SIDE_TABLE, TABLE, VIEW_FROM_ABOVE, VIEW_FROM_SEAT } from "./layout";
import { KINDS, kindOf, qTurn } from "./kinds";
import { fanCardPose, rowCardPose, salFanHoldAt, salLaysCardsDown, spotOf } from "./cards";
import { holdsLiquid, liquidOf, salHoldsGlassAt, salSipGlassPose, salSipGlassRow, tiltOf } from "./glass";
import { setDrawer } from "./index";
import { builtState } from "../sal/built";
import { rankingCardTexture } from "../../ui/words3d";
import { forInstances, instancesOf, type Instances } from "../../core/instances";

/** The two named views of the table, as numbers. The scene that owns the views registers them (see applyView). */
export const VIEWS = { [VIEW_FROM_ABOVE.name]: VIEW_FROM_ABOVE, [VIEW_FROM_SEAT.name]: VIEW_FROM_SEAT } as const;
export type TableView = typeof VIEW_FROM_ABOVE | typeof VIEW_FROM_SEAT;

/** Points a camera by one of the table's views. `origin` is where room space (the floor under the table's centre) lies in the scene. */
export const applyView = (camera: THREE.PerspectiveCamera, view: TableView, origin: readonly [number, number, number] = [0, 0, 0]): void => {
  camera.position.set(view.from[0] + origin[0], view.from[1] + origin[1], view.from[2] + origin[2]);
  camera.up.set(view.up[0], view.up[1], view.up[2]);
  camera.lookAt(view.aim[0] + origin[0], view.aim[1] + origin[1], view.aim[2] + origin[2]);
  camera.fov = view.fieldOfViewDegrees;
  camera.near = view.near;
  camera.updateProjectionMatrix();
};

const COLOUR = {
  wood: 0x4a2f1c, felt: 0x1f5a3a, rail: 0x2a1a12, line: 0xf4e7b0, potDisc: 0x2a6b47, reach: 0xe23b2e,
  box: 0x6b5236, chair: 0x3a2a20, cardFace: 0xf3ead8, cardBack: 0x7a1f1f, cardEdge: 0xd8d2c4, liquid: 0xc8842a,
} as const;
/**
 * A plain unlit material of one colour. One material serves every shape that asks for the same colour and
 * the same sides: the chairs, the two boxes, the card's four edges (the lead's ruling B109: one material
 * where several are the same).
 */
const plains = new Map<string, THREE.MeshBasicMaterial>();
/**
 * Per-BuiltSal cache of `holds.L` pose at each sip clip's grab step. Keyed weakly by the `builtSal` object
 * instance: when a scene is torn down and built again, the old `builtSal` becomes unreachable and GC frees
 * its entry automatically.
 */
const grabHoldCache = new WeakMap<object, Map<string, Pose>>();
const plain = (color: number, more: { side?: THREE.Side } = {}): THREE.MeshBasicMaterial => {
  const key = `${color}/${more.side ?? THREE.FrontSide}`;
  let m = plains.get(key);
  if (!m) plains.set(key, (m = new THREE.MeshBasicMaterial({ color, ...more })));
  return m;
};

/**
 * A card's box with three runs of triangles in place of six: its four edges (one material) in one run,
 * then its face (+y, cards.ts, faceOf), then its back. The same points and the same triangles as the box
 * three.js makes; only their order in the list and the runs change, so a card is 3 draws and not 6.
 * `CARD_MATERIALS` names the run each material of a card's list is for.
 */
export const CARD_MATERIALS = ["edge", "face", "back"] as const;
const cardBox = (wide: number, tall: number, deep: number): THREE.BufferGeometry => {
  const g = new THREE.BoxGeometry(wide, tall, deep);
  const index = g.getIndex()!;
  // The box's six sides, six numbers each, in three.js's order: +x, -x, +y, -y, +z, -z.
  const side = (i: number): number[] => Array.from({ length: 6 }, (_, k) => index.getX(i * 6 + k));
  g.setIndex([...side(0), ...side(1), ...side(4), ...side(5), ...side(2), ...side(3)]);
  g.clearGroups();
  g.addGroup(0, 24, 0);
  g.addGroup(24, 6, 1);
  g.addGroup(30, 6, 2);
  return g;
};

/** Several shapes that never move apart, as one: their points and triangles one after another, unchanged. Each must have only points and an index, and stand where the group stands. */
const joined = (parts: readonly THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const points: number[] = [];
  const index: number[] = [];
  for (const part of parts) {
    const at = part.getAttribute("position");
    const first = points.length / 3;
    for (let i = 0; i < at.count; i++) points.push(at.getX(i), at.getY(i), at.getZ(i));
    const list = part.getIndex()!;
    for (let i = 0; i < list.count; i++) index.push(first + list.getX(i));
    part.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  return g;
};

/**
 * Flags a loose thing's shape by the part it stands in for. Each id is written out in its own call:
 * the parts check reads the source for them.
 */
const FLAG: Record<string, (stage: Stage, o: THREE.Object3D) => void> = {
  "table.thing.cards": (s, o) => s.standIn("table.thing.cards", o),
  "table.thing.banded-stack": (s, o) => s.standIn("table.thing.banded-stack", o),
  "table.thing.roll": (s, o) => s.standIn("table.thing.roll", o),
  "table.thing.whiskey-glass": (s, o) => s.standIn("table.thing.whiskey-glass", o),
  "table.thing.whiskey-bottle": (s, o) => s.standIn("table.thing.whiskey-bottle", o),
  "table.thing.beer-bottle": (s, o) => s.standIn("table.thing.beer-bottle", o),
  "table.thing.ashtray": (s, o) => s.standIn("table.thing.ashtray", o),
  "table.thing.lighter": (s, o) => s.standIn("table.thing.lighter", o),
  "table.thing.dice": (s, o) => s.standIn("table.thing.dice", o),
  "table.thing.car-keys": (s, o) => s.standIn("table.thing.car-keys", o),
  "table.thing.peanut-bowl": (s, o) => s.standIn("table.thing.peanut-bowl", o),
  "table.thing.peanut": (s, o) => s.standIn("table.thing.peanut", o),
  "table.thing.cigars": (s, o) => s.standIn("table.thing.cigars", o),
  "table.thing.cigar-cutter": (s, o) => s.standIn("table.thing.cigar-cutter", o),
  "table.thing.matchbook": (s, o) => s.standIn("table.thing.matchbook", o),
  "table.thing.bottle-opener": (s, o) => s.standIn("table.thing.bottle-opener", o),
  "table.thing.bottle-caps": (s, o) => s.standIn("table.thing.bottle-caps", o),
  "table.words.ranking-card": (s, o) => s.standIn("table.words.ranking-card", o),
  "shop.house-card": (s, o) => s.standIn("shop.house-card", o),
  "shop.item.darts": (s, o) => s.standIn("shop.item.darts", o),
};
/** Every kind's part has a flag above: a kind added without one fails here, in the browser's first build, and in tests/table.layout.test.ts. */
export const FLAGGED_PARTS: readonly string[] = Object.keys(FLAG);

/** A thin flat piece of a ring lying on the felt, between two room angles (0 is toward the player, +z; turning toward +x). */
const arc = (radius: number, width: number, from: number, to: number, y: number): THREE.BufferGeometry => {
  const steps = 6;
  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    for (const r of [radius - width / 2, radius + width / 2]) points.push(Math.sin(a) * r, y, Math.cos(a) * r);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  return g;
};

export const buildTable = (stage: Stage, ctx: Ctx): void => {
  const root = new THREE.Group();
  root.name = "table (stand-ins)";
  stage.root.add(root);

  // ---- what does not move ----
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(TABLE.radius, TABLE.radius, TABLE.feltY, 48), plain(COLOUR.wood));
  drum.position.y = TABLE.feltY / 2;
  root.add(drum);
  stage.standIn("table.table", drum);

  const felt = new THREE.Group();
  const feltTop = new THREE.Mesh(new THREE.CircleGeometry(TABLE.feltRadius, 64), plain(COLOUR.felt));
  feltTop.rotation.x = -Math.PI / 2;
  feltTop.position.y = TABLE.feltY + 0.0005;
  const potDisc = new THREE.Mesh(new THREE.CircleGeometry(LINE.potDiscRadius, 48), plain(COLOUR.potDisc));
  potDisc.rotation.x = -Math.PI / 2;
  potDisc.position.y = TABLE.feltY + 0.0008;
  felt.add(feltTop, potDisc);
  root.add(felt);
  stage.standIn("table.felt", felt);

  const rail = new THREE.Mesh(new THREE.CylinderGeometry(TABLE.radius, TABLE.radius, TABLE.railRise, 64, 1, true), plain(COLOUR.rail, { side: THREE.DoubleSide }));
  rail.position.y = TABLE.feltY + TABLE.railRise / 2;
  const railTop = new THREE.Mesh(new THREE.RingGeometry(TABLE.feltRadius, TABLE.radius, 64), plain(COLOUR.rail));
  railTop.rotation.x = -Math.PI / 2;
  railTop.position.y = TABLE.feltY + TABLE.railRise;
  const railGroup = new THREE.Group();
  railGroup.add(rail, railTop);
  root.add(railGroup);
  stage.standIn("table.rail", railGroup);

  // The line stitched on the felt: one arc for each seat, by the one rule (the ring of LINE.radius), drawn as
  // stitches. A seat's stitches never move apart, so they are one shape: 4 draws for the line, not 36.
  const line = new THREE.Group();
  const lineMaterial = plain(COLOUR.line, { side: THREE.DoubleSide });
  const STITCHES = 9;
  for (const name of SEAT_NAMES) {
    const f = SEATS[name].facing;
    const middle = Math.atan2(-f[0], -f[1]); // the room angle of the seat, from +z toward +x
    const span = (LINE.halfAngle * 2) / STITCHES;
    const stitches: THREE.BufferGeometry[] = [];
    for (let i = 0; i < STITCHES; i++) {
      const from = middle - LINE.halfAngle + span * (i + 0.12);
      stitches.push(arc(LINE.radius, 0.008, from, from + span * 0.76, TABLE.feltY + 0.0012));
    }
    const arcOfSeat = new THREE.Mesh(joined(stitches), lineMaterial);
    arcOfSeat.name = `the line before ${name}`;
    line.add(arcOfSeat);
  }
  root.add(line);
  stage.standIn("table.the-line", line);

  const boxOf = (b: { x0: number; x1: number; z0: number; z1: number; top: number }, color: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.top, b.z1 - b.z0), plain(color));
    mesh.position.set((b.x0 + b.x1) / 2, b.top / 2, (b.z0 + b.z1) / 2);
    root.add(mesh);
    return mesh;
  };
  stage.standIn("table.side-table", boxOf(SIDE_TABLE, COLOUR.box));
  stage.standIn("table.side-crate", boxOf(CRATE, COLOUR.box));

  const chairs = new THREE.Group();
  for (const name of SEAT_NAMES) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), plain(COLOUR.chair));
    seat.position.set(SEATS[name].at[0], SEAT_HEIGHT_M - 0.02, SEATS[name].at[1]);
    chairs.add(seat);
  }
  root.add(chairs);
  stage.standIn("table.chairs", chairs);

  // The dashed line of the seated reach is T's own drawing, not a thing in the room: shown only in a diagnostic view.
  const guides = new THREE.Group();
  guides.name = "reach line of picture T (a guide, not a part)";
  const dash = new THREE.CircleGeometry(0.012, 8);
  const reachMaterial = plain(COLOUR.reach);
  for (const at of REACH_LINE) {
    const m = new THREE.Mesh(dash, reachMaterial);
    m.rotation.x = -Math.PI / 2;
    m.position.set(at[0], TABLE.feltY + TABLE.railRise + 0.002, at[1]);
    guides.add(m);
  }
  guides.visible = false;
  root.add(guides);

  // ---- the loose things: one shape for each, made when first seen, set from the world on each draw ----
  const geometries = new Map<string, THREE.BufferGeometry>();
  const materials = new Map<string, THREE.Material | THREE.Material[]>();
  const geometryOf = (kindName: string): THREE.BufferGeometry => {
    let g = geometries.get(kindName);
    if (!g) {
      const kind = kindOf(kindName);
      // A sheet thinner than a millimetre is drawn a millimetre thick, so it does not flicker against the felt.
      const tall = Math.max(kind.size[1], 0.001);
      g = kind.shape === "disc" ? new THREE.CylinderGeometry(kind.size[0] / 2, kind.size[0] / 2, tall, 20) : kindName === "card" ? cardBox(kind.size[0], tall, kind.size[2]) : new THREE.BoxGeometry(kind.size[0], tall, kind.size[2]);
      geometries.set(kindName, g);
    }
    return g;
  };
  const materialOf = (kindName: string): THREE.Material | THREE.Material[] => {
    let m = materials.get(kindName);
    if (!m) {
      // A card's face is its own +y side (cards.ts, faceOf). The list is in the order of CARD_MATERIALS: the edges, the face, the back.
      m = kindName === "card" ? [plain(COLOUR.cardEdge), plain(COLOUR.cardFace), plain(COLOUR.cardBack)] : plain(KINDS[kindName].colour);
      materials.set(kindName, m);
    }
    return m;
  };
  const shapes = new Map<string, THREE.Mesh>();
  const liquidGeometry = new THREE.CylinderGeometry(1, 1, 1, 20);
  const liquidMaterial = plain(COLOUR.liquid);
  /**
   * The things of one kind share a shape and never differ but in where they are: they are drawn together,
   * one draw for a kind (three for the cards), each at its own place (src/core/instances.ts). A kind is
   * made at its first thing, with room for as many as the world holds of it.
   */
  const many = new Map<string, Instances>();
  const manyOf = (name: string, room: () => number, geometry: () => THREE.BufferGeometry, material: () => THREE.Material | THREE.Material[], part: string): Instances => {
    let m = many.get(name);
    if (!m) {
      const given = material();
      m = instancesOf({ name, geometry: geometry(), material: Array.isArray(given) ? given.map((m) => forInstances(m)) : forInstances(given), room: room(), scene: stage.scene });
      // Which thing each row is, this frame: the picture's own record of what it drew where.
      m.mesh.userData.rows = [] as string[];
      m.mesh.userData.place = m.place;
      root.add(m.mesh);
      const flag = part === "table.thing.liquid" ? (s: Stage, o: THREE.Object3D) => s.standIn("table.thing.liquid", o) : FLAG[part];
      if (!flag) throw new Error(`The shape ${name} has no stand-in flag for its part ${part}.`);
      flag(stage, m.mesh);
      many.set(name, m);
    }
    return m;
  };
  /** The name of the one shape that draws every thing of a kind. */
  const kindShape = (kindName: string): string => `every ${kindName}`;
  /** A kind with something of its own hung on it is drawn one by one. */
  const ALONE: readonly string[] = ["ranking_card"];
  const shapeOf = (t: Thing): THREE.Mesh => {
    let mesh = shapes.get(t.id);
    if (!mesh) {
      mesh = new THREE.Mesh(geometryOf(t.kind), materialOf(t.kind));
      mesh.name = t.id;
      root.add(mesh);
      const flag = FLAG[kindOf(t.kind).part];
      if (!flag) throw new Error(`The kind ${t.kind} has no stand-in flag for its part ${kindOf(t.kind).part}.`);
      flag(stage, mesh);
      shapes.set(t.id, mesh);
      if (t.kind === "ranking_card") mesh.add(rankingFace());
    }
    return mesh;
  };
  /**
   * The ranking card's face (the page's own picture, src/ui/words3d.ts) on the card's upper side: the whole
   * picture, unstretched, as large as the card's box lets it be, its top away from whoever it lies before.
   * The box is the size of a card that fits the spot on the felt (layout.ts), which is smaller than the
   * size the picture is read at (`widthM` by `heightM`): `RANKING_FACE.readAt` says how much smaller.
   */
  const rankingFace = (): THREE.Mesh => {
    const { texture, widthM, heightM } = rankingCardTexture(stage.tier, ctx.config);
    const box = kindOf("ranking_card").size;
    const shrink = Math.min(box[0] / widthM, box[2] / heightM);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(widthM * shrink, heightM * shrink), new THREE.MeshBasicMaterial({ map: texture }));
    face.name = "ranking_card face";
    face.rotation.x = -Math.PI / 2;
    face.position.y = Math.max(box[1], 0.001) / 2 + 0.0004;
    face.userData.readAt = { widthM, heightM, shrink };
    stage.standIn("table.words.ranking-card", face);
    return face;
  };
  const _holdL = new THREE.Vector3();
  const _holdLQ = new THREE.Quaternion();
  const _rootQ = new THREE.Quaternion();
  const readHoldLPose = (holdNode: THREE.Object3D): Pose => {
    root.updateMatrixWorld(true);
    holdNode.getWorldPosition(_holdL);
    root.worldToLocal(_holdL);
    holdNode.getWorldQuaternion(_holdLQ);
    root.getWorldQuaternion(_rootQ).invert();
    _holdLQ.premultiply(_rootQ);
    return { p: [_holdL.x, _holdL.y, _holdL.z], q: [_holdLQ.x, _holdLQ.y, _holdLQ.z, _holdLQ.w] };
  };
  setDrawer((world: Readonly<World>, frame: FrameInfo) => {
    guides.visible = frame.diagnostic !== "none";
    for (const mesh of shapes.values()) mesh.visible = false;
    for (const m of many.values()) {
      m.clear();
      (m.mesh.userData.rows as string[]).length = 0;
    }
    const list = world.things.list;
    const salPropPoses = new Map<string, Pose>();
    const builtSal = builtState().man;
    if (builtSal) {
      const salFan = list
        .filter((t) => t.kind === "card" && t.data.seat === "Sal" && spotOf(t) === "fan")
        .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
      const salGlass = list.find((t) => t.id === "glass.Sal");
      const salLaysDown = salLaysCardsDown(world.men.Sal, frame.tick);
      const wantGlassSip =
        salGlass !== undefined &&
        salGlass.where === "table" &&
        salGlass.data.on === "felt" &&
        tiltOf(salGlass) < 0.25 &&
        world.men.Sal?.action === "sip";
      const wantFanHold = salFan.length > 0 && !salLaysDown;
      if (salFan.length > 0 && salLaysDown) {
        salFan.forEach((t) => salPropPoses.set(t.id, rowCardPose("Sal", Number(t.data.slot), false)));
      }
      if (wantFanHold || wantGlassSip) {
        const shown = builtSal.drawAt(world, frame.tick);
        const holdLNow = readHoldLPose(builtSal.body.holds.L);
        if (wantFanHold) {
          const hold = salFanHoldAt(holdLNow.p);
          salFan.forEach((t, i) => salPropPoses.set(t.id, fanCardPose(hold, i, salFan.length)));
        }
        if (wantGlassSip && salGlass) {
          const clipSteps = builtSal.clips.get(shown.now.name)?.steps;
          const sipRow = salSipGlassRow(shown.now, clipSteps);
          if (sipRow && salHoldsGlassAt(shown.now, clipSteps)) {
            let byClip = grabHoldCache.get(builtSal);
            if (!byClip) grabHoldCache.set(builtSal, (byClip = new Map()));
            let holdLAtGrab = byClip.get(shown.now.name);
            if (!holdLAtGrab) {
              builtSal.pose(shown.now.name, sipRow.grab);
              builtSal.root.updateMatrixWorld(true);
              holdLAtGrab = readHoldLPose(builtSal.body.holds.L);
              byClip.set(shown.now.name, holdLAtGrab);
              // Restore Sal's bones to the current frame's pose.
              builtSal.drawAt(world, frame.tick);
            }
            salPropPoses.set(salGlass.id, salSipGlassPose(holdLNow, holdLAtGrab, { p: salGlass.p, q: salGlass.q }, TABLE.feltY));
          }
        }
      }
    }
    const roomFor = (kindName: string) => () => list.reduce((n, t) => n + (t.kind === kindName ? 1 : 0), 0);
    for (const t of list) {
      if (t.where === "away") continue;
      const override = salPropPoses.get(t.id);
      const p = override ? override.p : t.p;
      const q = override ? override.q : t.q;
      if (ALONE.includes(t.kind)) {
        const mesh = shapeOf(t);
        mesh.visible = true;
        mesh.position.set(p[0], p[1], p[2]);
        mesh.quaternion.set(q[0], q[1], q[2], q[3]);
      } else {
        // A geometry of its own for the kind's one shape: the rows are written into it.
        const m = manyOf(kindShape(t.kind), roomFor(t.kind), () => geometryOf(t.kind), () => materialOf(t.kind), kindOf(t.kind).part);
        (m.mesh.userData.rows as string[])[m.put(p, q)] = t.id;
      }
      if (!holdsLiquid(t)) continue;
      // Level and tilt only: a level-topped column from the glass's lowest point up to the liquid's top, as wide as the glass leaves it.
      const liquid = override ? liquidOf({ ...t, p, q }) : liquidOf(t);
      if (liquid.fill <= 0) continue;
      const kind = kindOf(t.kind);
      const m = manyOf("every liquid", () => list.reduce((n, x) => n + (holdsLiquid(x) ? 1 : 0), 0), () => liquidGeometry, () => liquidMaterial, "table.thing.liquid");
      if (override) {
        // Keep the liquid column aligned inside Sal's tilted sipping glass so it never pokes through the glass wall.
        const tall = Math.max(0.001, kind.size[1] * liquid.fill);
        const axis = qTurn(q, [0, 1, 0]);
        const shift = (tall - kind.size[1]) / 2;
        (m.mesh.userData.rows as string[])[m.put([p[0] + axis[0] * shift, p[1] + axis[1] * shift, p[2] + axis[2] * shift], q, [kind.size[0] * 0.42, tall, kind.size[0] * 0.42])] = `${t.id} liquid`;
      } else {
        const lean = Math.cos(liquid.tilt);
        const bottomY = p[1] - (kind.size[1] / 2) * Math.abs(lean) - (kind.size[0] / 2) * Math.sin(liquid.tilt);
        const tall = Math.max(0.001, liquid.topY - bottomY);
        (m.mesh.userData.rows as string[])[m.put([p[0], bottomY + tall / 2, p[2]], UPRIGHT, [kind.size[0] * 0.42, tall, kind.size[0] * 0.42])] = `${t.id} liquid`;
      }
    }
  });
};

const UPRIGHT: readonly number[] = [0, 0, 0, 1];

/** The walls this folder steps against, for a scene that wants to show them in a diagnostic view. */
export const ROOM_OF_THE_SOLVER = ROOM;
