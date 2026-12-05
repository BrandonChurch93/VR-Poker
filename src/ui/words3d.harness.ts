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
import { ui } from "./tuning";
import { buildWords, rankingCardTexture } from "./words3d";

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
  /** What the hands say of the watch, as src/hands writes it: raised, and what a fingertip rests on from which tick. */
  watch?: { up: boolean; touching: string | null; touchingSince: number };
  /** Step from tick 0 up to and including this tick, then draw. */
  toTick: number;
  /** The capture switch. */
  captions?: boolean;
  /** True to hold the worn ranking card up to the eyes on a plain surface, as the table's scene will wear it. */
  ranking?: boolean;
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
  // Room-like lighting for lit MeshStandardMaterial meshes (watch and help card, B3).
  scene.add(new THREE.AmbientLight(0xfff1dc, 0.7));
  const key = new THREE.DirectionalLight(0xffe8c8, 1.4);
  key.position.set(0.3, 1.8, 0.9);
  scene.add(key);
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

  // The ranking card on an ordinary three.js surface, untouched: what src/scenes/table will do with it.
  const worn = rankingCardTexture("rough");
  const rankingMesh = new THREE.Mesh(new THREE.PlaneGeometry(worn.widthM, worn.heightM), new THREE.MeshBasicMaterial({ map: worn.texture, transparent: true, toneMapped: false }));
  rankingMesh.name = "bench.ranking";
  rankingMesh.visible = false;
  scene.add(rankingMesh);
  const BANDS = 48;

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
      if (spec.watch) world.hands.more.watch = spec.watch.touching !== null && tick < spec.watch.touchingSince ? { up: spec.watch.up, touching: null, touchingSince: 0, given: false } : { ...spec.watch, given: false };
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
    rankingMesh.visible = spec.ranking === true;
    if (rankingMesh.visible) {
      const capM = worn.heightM / worn.card.heightCaps;
      const distForFloor = (capM / (2 * Math.tan(((config.captions.textHeightDegrees * Math.PI) / 180) / 2))) * 0.88;
      const readDist = Math.min(ui.ranking.readingDistanceM, distForFloor);
      rankingMesh.position.set(0, 0, -readDist).applyMatrix4(camera.matrixWorld);
      rankingMesh.quaternion.copy(camera.quaternion);
    }
    renderer.render(scene, camera);

    // The ranking card as the frame shows it: how bright each band of it is, from its top down.
    let ranking: { corners: number[][]; degreesTall: number; bands: number[]; rect: { x0: number; y0: number; x1: number; y1: number } } | null = null;
    if (rankingMesh.visible) {
      rankingMesh.updateMatrixWorld(true);
      const corner = (x: number, y: number) => {
        const p = new THREE.Vector3((x * worn.widthM) / 2, (y * worn.heightM) / 2, 0).applyMatrix4(rankingMesh.matrixWorld).project(camera);
        return [((p.x + 1) / 2) * canvas.width, ((1 - p.y) / 2) * canvas.height];
      };
      const [x0, y0] = corner(-1, 1);
      const [x1, y1] = corner(1, -1);
      pen.drawImage(canvas, 0, 0);
      const bands: number[] = [];
      for (let b = 0; b < BANDS; b++) {
        const top = Math.round(y0 + ((y1 - y0) * b) / BANDS);
        const tall = Math.max(1, Math.round((y1 - y0) / BANDS));
        const { data } = pen.getImageData(Math.round(x0), top, Math.round(x1 - x0), tall);
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2];
        bands.push(sum / (data.length / 4) / 3);
      }
      const low = new THREE.Vector3(0, -worn.heightM / 2, 0).applyMatrix4(rankingMesh.matrixWorld).sub(camera.position);
      const high = new THREE.Vector3(0, worn.heightM / 2, 0).applyMatrix4(rankingMesh.matrixWorld).sub(camera.position);
      const from = (x: number, y: number) => new THREE.Vector3((x * worn.widthM) / 2, (y * worn.heightM) / 2, 0).applyMatrix4(rankingMesh.matrixWorld).sub(camera.position).toArray();
      ranking = { corners: [from(-1, -1), from(1, -1), from(-1, 1), from(1, 1)], degreesTall: (low.angleTo(high) * 180) / Math.PI, bands, rect: { x0, y0, x1, y1 } };
    }

    const focalPx = canvas.height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const sheets = words.group.children
      .filter((object) => !object.userData.roughBatch)
      .map((object) => {
        const mesh = object as THREE.Mesh;
        mesh.updateMatrixWorld(true);
        const xs: number[] = [];
        const ys: number[] = [];
        /** The four corners from the eyes, in metres: lower left, lower right, upper left, upper right. */
        const corners: number[][] = [];
        let ahead = true;
        for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
          const p = new THREE.Vector3(x, y, 0).applyMatrix4(mesh.matrixWorld);
          corners.push(p.clone().sub(camera.position).toArray());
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
        const map = ((mesh.material as THREE.MeshBasicMaterial | undefined)?.map ?? null) as THREE.DataTexture | null;
        const size = map ? { width: map.image.width, height: map.image.height } : ((mesh.userData.sheetSize as { width: number; height: number } | undefined) ?? null);
        return {
          name: mesh.name,
          visible: mesh.visible,
          standIn: (mesh.userData[STAND_IN_MARK] as string | undefined) ?? null,
          ahead,
          degreesTall,
          corners,
          rect: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) },
          texture: size,
        };
      });
    return {
      size: { width: canvas.width, height: canvas.height },
      /** Pixels a degree at the middle of the picture. */
      pixelsPerDegree: (focalPx * Math.PI) / 180,
      ui: JSON.parse(JSON.stringify(world.ui)) as World["ui"],
      sheets,
      ranking,
      facePixels: count(FACE),
      cardsPixels: count(CARDS),
      wallPixels: count(WALL),
      standIns: standInsSeen(),
      png: canvas.toDataURL("image/png"),
    };
  };
  return { show };
};
