// The scene of the game's presets: one empty scene, into which every system of src/core/systems.ts
// builds its own shapes once (build), and which every system sets from the world for each drawn
// sample (draw). The engine owns the scene, the camera, the renderer and the grade; the folders own
// what is in it. Every shape is a flagged stand-in in Phase 2. The Phase 0 test scene is not used here.
import * as THREE from "three";
import { buildSystems, drawSystems } from "../core/engine";
import { STAND_IN_COLOUR, STAND_IN_MARK, markStandIn, standInsSeen } from "../core/parts";
import { HAND_SIDES, type Ctx, type FrameInfo, type Stage, type System, type World } from "../core/world";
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
  const normals = new THREE.MeshNormalMaterial();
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
        scene.overrideMaterial = normals;
        return () => void (scene.overrideMaterial = null);
      }
      if (diagnostic !== "standins") return () => {};
      // Every flagged shape in the one colour of src/core/parts.ts; what is not flagged keeps its own.
      const was: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.material || o.userData[STAND_IN_MARK] === undefined) return;
        was.push([mesh, mesh.material]);
        mesh.material = flagged;
      });
      return () => {
        for (const [mesh, material] of was) mesh.material = material;
      };
    },
  };
};
