// The scene of the game's presets: one empty scene, into which every system of src/core/systems.ts
// builds its own shapes once (build), and which every system sets from the world for each drawn
// sample (draw). The engine owns the scene, the camera, the renderer and the grade; the folders own
// what is in it. Every shape is a flagged stand-in in Phase 2. The Phase 0 test scene is not used here.
import * as THREE from "three";
import { INSTANCES_ROW, forInstances, normalRows } from "../core/instances";
import { buildSystems, drawSystems } from "../core/engine";
import { STAND_IN_COLOUR, STAND_IN_MARK, markStandIn, standInsSeen } from "../core/parts";
import { HAND_SIDES, type Ctx, type FrameInfo, type Stage, type System, type World } from "../core/world";
import { useFilesTimer } from "../scenes/sal/puppet/limit";
import { eyesFovDegrees, gameViews, type ViewNumbers } from "./views";

export interface GameScene {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly views: Readonly<Record<string, ViewNumbers>>;
  /** Every part flagged as a stand-in since the page loaded. */
  standIns(): string[];
  /** Sets every system's shapes from a world, for one drawn sample. */
  draw(world: Readonly<World>, frame: FrameInfo): void;
  /** Points the camera: a named view, a free camera, or (null) the player's head of that world. */
  aim(view: ViewNumbers | null, world: Readonly<World>, aspect: number): void;
  /** Paints for a diagnostic view; returns what puts the scene back as it was. */
  paint(diagnostic: string): () => void;
  /** What each part of the scene costs to draw as it stands now (see DrawsRow). For `npm run draws`. */
  draws(renderer: THREE.WebGLRenderer): DrawsRow[];
}

/**
 * One row of the count of draws by part. A part is a group right under the game's root (a system's own
 * group) and, inside it, the stand-in mark of the shape (the part of parts/PARTS.json it stands in for).
 * `shapes` are the shapes that may be drawn now (seen, and every group above them seen), `materials` the
 * different materials they wear, `draws` and `triangles` what the renderer itself counts when it draws the
 * scene once with only this row's shapes in it: the lamp's shadow pass is in the count, and a shape outside
 * the camera's view is not.
 */
export interface DrawsRow {
  part: string;
  mark: string;
  shapes: number;
  materials: number;
  draws: number;
  triangles: number;
}

/** The camera's own near and far planes, metres: nearer than a hand held to the face, farther than the room. A view may name its own near. */
const NEAR = 0.05;
const FAR = 60;

export const buildGameScene = async (systems: readonly System[], ctx: Ctx, tier: Stage["tier"]): Promise<GameScene> => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const root = new THREE.Group();
  root.name = "the game";
  scene.add(root);
  const camera = new THREE.PerspectiveCamera(eyesFovDegrees(ctx.config, 1), 1, NEAR, FAR);
  const stage: Stage = { root, scene, camera, tier, standIn: (partId, object) => markStandIn(partId, object) };
  // The page's own timer for the limit on the men's built files (B208, 3a): the men's code reads no wall clock itself.
  useFilesTimer((ms, fire) => void setTimeout(fire, ms));
  await buildSystems(systems, stage, ctx);

  // STAND-IN for the drawn hands of src/hands, until its system is in the list: a ball at each tracked wrist.
  const balls = HAND_SIDES.map((side) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd9a27e }));
    ball.name = `stand-in hand ${side}`;
    ball.visible = false;
    root.add(ball);
    stage.standIn("hands.scripted-hands", ball);
    return { side, ball };
  });
  const handsAreStandIns = !systems.some((s) => s.slot === "hands" && s.draw);

  const flagged = new THREE.MeshBasicMaterial({ color: STAND_IN_COLOUR });
  // The same colour for the shapes that draw many things at once (src/core/instances.ts): their places come by the row.
  const flaggedMany = forInstances(flagged);
  const normals = new THREE.MeshNormalMaterial();
  const normalsMany = forInstances(normals, true);
  normalsMany.allowOverride = false;
  const v1 = gameViews["room.v1"];

  return {
    scene,
    camera,
    views: gameViews,
    standIns: standInsSeen,
    draw(world, frame) {
      drawSystems(systems, world, frame);
      for (const { side, ball } of balls) {
        const hand = world.hands[side];
        ball.visible = handsAreStandIns && hand.tracked;
        if (ball.visible) ball.position.set(hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]);
      }
    },
    aim(view, world, aspect) {
      camera.aspect = aspect;
      if (view) {
        camera.fov = view.fovDegrees;
        camera.near = view.near ?? NEAR;
        camera.up.set(view.up[0], view.up[1], view.up[2]);
        camera.position.set(view.from[0], view.from[1], view.from[2]);
        camera.lookAt(view.aim[0], view.aim[1], view.aim[2]);
      } else {
        // The player's eyes: the head of the world at this tick. A head that is not turned (no headset, no
        // script) looks the way of room.v1, the view straight ahead from the seat.
        const head = world.hands.head;
        camera.fov = eyesFovDegrees(ctx.config, aspect);
        camera.near = NEAR;
        camera.up.set(0, 1, 0);
        camera.position.set(head.p[0], head.p[1], head.p[2]);
        const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
        if (turned) camera.quaternion.set(head.q[0], head.q[1], head.q[2], head.q[3]);
        else camera.lookAt(head.p[0] + v1.aim[0] - v1.from[0], head.p[1] + v1.aim[1] - v1.from[1], head.p[2] + v1.aim[2] - v1.from[2]);
      }
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    },
    paint(diagnostic) {
      if (diagnostic === "normals") {
        // One material over everything; a shape that draws many things at once takes the copy that reads
        // its rows (three.js lets a material say no to the one laid over it).
        const many: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
        scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.material || !mesh.geometry?.getAttribute(INSTANCES_ROW)) return;
          many.push([mesh, mesh.material]);
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(() => normalsMany) : normalsMany;
        });
        normalRows(true);
        scene.overrideMaterial = normals;
        return () => {
          scene.overrideMaterial = null;
          normalRows(false);
          for (const [mesh, material] of many) mesh.material = material;
        };
      }
      if (diagnostic !== "standins") return () => {};
      // Every flagged shape in the one colour of src/core/parts.ts; what is not flagged keeps its own.
      const was: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.material || o.userData[STAND_IN_MARK] === undefined) return;
        was.push([mesh, mesh.material]);
        mesh.material = mesh.geometry?.getAttribute(INSTANCES_ROW) ? flaggedMany : flagged;
      });
      return () => {
        for (const [mesh, material] of was) mesh.material = material;
      };
    },
    draws(renderer) {
      // Every shape the renderer could draw, with the part it belongs to. A shape is left out of a drawing
      // by its layer, not by hiding it: a hidden shape hides what hangs under it, a layer does not.
      interface Shape { object: THREE.Object3D; key: string; part: string; mark: string; mask: number; material: unknown }
      const shapes: Shape[] = [];
      const walk = (o: THREE.Object3D, part: string, seen: boolean) => {
        const here = seen && o.visible;
        const drawn = o as THREE.Mesh;
        if (here && (drawn.isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine || (o as THREE.Sprite).isSprite)) {
          const mark = typeof o.userData[STAND_IN_MARK] === "string" ? (o.userData[STAND_IN_MARK] as string) : "";
          shapes.push({ object: o, key: `${part}\n${mark}`, part, mark, mask: o.layers.mask, material: drawn.material });
        }
        for (const child of o.children) walk(child, part, here);
      };
      for (const top of scene.children) {
        if (top === root) for (const child of root.children) walk(child, child.name || "(no name)", root.visible);
        else walk(top, `outside the game's root: ${top.name || top.type}`, true);
      }
      const only = (key: string | null) => {
        for (const s of shapes) s.object.layers.mask = key === null || s.key === key ? s.mask : 0;
        const before = renderer.getRenderTarget();
        renderer.setRenderTarget(null);
        renderer.info.reset();
        renderer.render(scene, camera);
        renderer.setRenderTarget(before);
        return { draws: renderer.info.render.calls, triangles: renderer.info.render.triangles };
      };
      const rows = new Map<string, DrawsRow & { wears: Set<unknown> }>();
      for (const s of shapes) {
        let row = rows.get(s.key);
        if (!row) rows.set(s.key, (row = { part: s.part, mark: s.mark, shapes: 0, materials: 0, draws: 0, triangles: 0, wears: new Set() }));
        row.shapes++;
        for (const m of [s.material].flat()) row.wears.add(m);
      }
      const out: DrawsRow[] = [];
      for (const [key, row] of rows) {
        const cost = only(key);
        out.push({ part: row.part, mark: row.mark, shapes: row.shapes, materials: row.wears.size, draws: cost.draws, triangles: cost.triangles });
      }
      // The last row is the whole scene, drawn the same plain way: the rows above add up to it when no
      // shape's cost hangs on another's.
      const whole = only(null);
      const all = new Set<unknown>();
      for (const row of rows.values()) for (const m of row.wears) all.add(m);
      out.push({ part: "the whole scene", mark: "", shapes: shapes.length, materials: all.size, draws: whole.draws, triangles: whole.triangles });
      return out;
    },
  };
};
