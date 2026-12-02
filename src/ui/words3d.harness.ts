// A test bench for the words drawn in the room, used by tests/ui.words3d.test.ts and by nothing in the
// game: a bare three.js scene seen from the seat, the real ui system stepped by tick number, and
// plain boxes where the three faces and the player's cards are, so a picture can be checked.
// It reads no clock: a test says which tick to step to.
import * as THREE from "three";
import { clockNumbers, config } from "../core/config";
import { STAND_IN_MARK, markStandIn, standInsSeen } from "../core/parts";
import { createRandom } from "../core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Inputs, type Quat, type SpokenLine, type Stage, type Thing, type World } from "../core/world";
import { seatView } from "./placer";
import { faceBox, playerCardsBox, system } from "./system";
import { buildWords } from "./words3d";

export interface BenchSpec {
  /** The turn of the player's head. */
  headQ?: Quat;
  /** Lines being said, as the talk system would list them. */
  speaking?: Pick<SpokenLine, "lineId" | "speaker" | "startTick" | "endTick">[];
  /** Presses by tick number. */
  presses?: Record<number, string[]>;
  /** True to give the player five cards in his left hand. */
  cards?: boolean;
  /** Where the middle card of his fan is; in his left hand over the felt when not given. */
  cardsAt?: [number, number, number];
  handName?: string | null;
  /** The left wrist, when the test wants it somewhere. */
  wrist?: { p: [number, number, number]; q: Quat };
  /** Step from tick 0 up to and including this tick, then draw. */
  toTick: number;
  /** The capture switch. */
  captions?: boolean;
  /** Hide the words, to see what is behind them. */
  hideWords?: boolean;
}

const FACE = 0x2060ff;
const CARDS = 0xff7020;
const WALL = 0x4a3a2c;

export const makeBench = (canvas: HTMLCanvasElement) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.setClearColor(WALL, 1);
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const view0 = seatView([0, 0, 0], [0, 0, 0, 1]);
  const camera = new THREE.PerspectiveCamera(view0.fovYDegrees, canvas.width / canvas.height, 0.05, 50);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const stage: Stage = { root, scene, camera, tier: "rough", standIn: (id, object) => markStandIn(id, object) };
  const words = buildWords(stage, ctx);

  // Plain boxes for what a caption must stay clear of.
  const props = new THREE.Group();
  scene.add(props);
  const boxMesh = (colour: number) => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: colour, toneMapped: false }));
  const faceMeshes = (["Sal", "Vince", "Donnie"] as const).map(() => boxMesh(FACE));
  const cardsMesh = boxMesh(CARDS);
  props.add(...faceMeshes, cardsMesh);
  const fit = (mesh: THREE.Mesh, box: { min: number[]; max: number[] } | null) => {
    mesh.visible = box !== null;
    if (!box) return;
    mesh.position.set((box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2);
    mesh.scale.set(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]);
  };

  const read = document.createElement("canvas");
  read.width = canvas.width;
  read.height = canvas.height;
  const pen = read.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  const count = (colour: number): number => {
    pen.drawImage(canvas, 0, 0);
    const { data } = pen.getImageData(0, 0, read.width, read.height);
    const [r, g, b] = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255];
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (Math.abs(data[i] - r) < 3 && Math.abs(data[i + 1] - g) < 3 && Math.abs(data[i + 2] - b) < 3) n++;
    return n;
  };

  const show = (spec: BenchSpec) => {
    const world: World = emptyWorld(config, config.seed);
    system.init(world, ctx);
    world.game.started = true;
    if (spec.captions === false) world.ui.captionsOn = false;
    world.talk.speaking = (spec.speaking ?? []).map((s) => ({ ...s, what: "line", cutTick: null, momentId: null }));
    const cards = spec.cards ? [0, 1, 2, 3, 4] : [];
    const at = spec.cardsAt ?? [-0.06, config.seat.tableHeightM + 0.16, 0.5];
    world.things.list = cards.map(
      (n): Thing => ({ id: `card.${n}`, kind: "card", p: [at[0] + (n - 2) * 0.03, at[1], at[2]], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: "left", where: "hand" as Thing["where"], owner: "You", data: {} }),
    );
    world.game.view = { nightOver: false, seats: { You: { cards: [], handName: spec.handName ?? null } } } as unknown as World["game"]["view"];
    if (spec.wrist) world.hands.left.wrist = spec.wrist;
    let inputs: Inputs = stillInputs(0, config);
    for (let tick = 0; tick <= spec.toTick; tick++) {
      inputs = stillInputs(tick, config);
      if (spec.headQ) inputs.head.q = spec.headQ;
      world.tick = tick;
      world.hands.head = inputs.head;
      world.hands.presses = spec.presses?.[tick] ?? [];
      system.step(world, inputs, tick, ctx);
    }
    const frame: FrameInfo = { tick: spec.toTick, shutter: 0, next: null, frame: -1, seed: config.seed, tier: "rough", diagnostic: "none", captions: spec.captions !== false };
    camera.position.fromArray(inputs.head.p);
    camera.quaternion.fromArray(inputs.head.q);
    camera.updateMatrixWorld(true);
    (["Sal", "Vince", "Donnie"] as const).forEach((man, i) => fit(faceMeshes[i], faceBox(world, man, config)));
    fit(cardsMesh, playerCardsBox(world));
    words.draw(world, frame);
    words.group.visible = !spec.hideWords;
    renderer.render(scene, camera);

    const focalPx = canvas.height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const sheets = words.group.children.map((object) => {
      const mesh = object as THREE.Mesh;
      mesh.updateMatrixWorld(true);
      const xs: number[] = [];
      const ys: number[] = [];
      let ahead = true;
      for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
        const p = new THREE.Vector3(x, y, 0).applyMatrix4(mesh.matrixWorld);
        if (p.clone().applyMatrix4(camera.matrixWorldInverse).z >= 0) ahead = false;
        p.project(camera);
        xs.push(((p.x + 1) / 2) * canvas.width);
        ys.push(((1 - p.y) / 2) * canvas.height);
      }
      // How tall the sheet stands to the eye, in degrees: from the middle of its lower edge to the middle of its upper edge.
      const eyeAt = camera.position;
      const low = new THREE.Vector3(0, -0.5, 0).applyMatrix4(mesh.matrixWorld).sub(eyeAt);
      const high = new THREE.Vector3(0, 0.5, 0).applyMatrix4(mesh.matrixWorld).sub(eyeAt);
      const degreesTall = (low.angleTo(high) * 180) / Math.PI;
      const map = (mesh.material as THREE.MeshBasicMaterial).map as THREE.DataTexture | null;
      return {
        name: mesh.name,
        visible: mesh.visible,
        standIn: (mesh.userData[STAND_IN_MARK] as string | undefined) ?? null,
        ahead,
        degreesTall,
        rect: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) },
        texture: map ? { width: map.image.width, height: map.image.height } : null,
      };
    });
    return {
      size: { width: canvas.width, height: canvas.height },
      /** Pixels a degree at the middle of the picture. */
      pixelsPerDegree: (focalPx * Math.PI) / 180,
      ui: JSON.parse(JSON.stringify(world.ui)) as World["ui"],
      sheets,
      facePixels: count(FACE),
      cardsPixels: count(CARDS),
      wallPixels: count(WALL),
      standIns: standInsSeen(),
      png: canvas.toDataURL("image/png"),
    };
  };
  return { show };
};
