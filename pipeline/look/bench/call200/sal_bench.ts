// Call 200 skin trial bench page: identical to src/scenes/sal/built/bench.page.ts on agent/scene-sal (cf9a052f)
// with grade=page (Sampler + gradeNumbers()) and faceShapes(), plus ?head=<basePath> override so main and S1
// heads render cleanly without touching src/ or config/look.json.
import * as THREE from "three";
import { config, type Tier } from "../../../../src/core/config";
import { Sampler } from "../../../../src/core/sampler";
import { emptyWorld, type FrameInfo, type World } from "../../../../src/core/world";
import { faceAt } from "../../../../src/faces/face";
import type { Face } from "../../../../src/faces/types";
import { buildLights, gradeNumbers } from "../../../../src/world";
import { lampPlaces, neonAt } from "../../../../src/scenes/room/room";
import { VIEW_FROM_SEAT } from "../../../../src/scenes/table/layout";
import { loadBuiltSal } from "../../../../src/scenes/sal/built/load";
import { seatSal, type BuiltSal } from "../../../../src/scenes/sal/built/man";

const ask = new URLSearchParams(location.search);
const container = document.getElementById("bench")!;
const tier = (["film", "preview", "rough"].includes(ask.get("tier") ?? "") ? ask.get("tier") : "film") as Tier;
const bodyPath = ask.get("body") ?? "/out/work/sal/sal-body";
const headPath = ask.get("head") ?? "/out/work/head_B/sal-head";
const files = { body: bodyPath, head: headPath };

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const gradeWord = ["page", "none", "aces"].includes(ask.get("grade") ?? "") ? ask.get("grade")! : "page";
const sampler = gradeWord === "page" ? new Sampler(renderer) : null;
if (gradeWord === "aces") {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = gradeNumbers().exposure;
}
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202326);
const lights = buildLights(scene, neonAt);
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
const EYE = VIEW_FROM_SEAT.from;

let man: BuiltSal | null = null;
let world: World = emptyWorld(config, config.seed);
let faceGiven: Face | undefined;
let fov = 11;

const frameInfo = (): FrameInfo => ({ tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier, diagnostic: "none", captions: false });
const eyesNow = (): THREE.Vector3 => {
  const h = man!.head;
  return h.eyes.left && h.eyes.right
    ? h.eyes.left.getWorldPosition(new THREE.Vector3()).add(h.eyes.right.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5)
    : h.root.getWorldPosition(new THREE.Vector3());
};

const paint = (): void => {
  if (!sampler) {
    renderer.render(scene, camera);
    return;
  }
  const size = renderer.getSize(new THREE.Vector2());
  sampler.setSize(size.x, size.y);
  sampler.render({ scene, camera, samples: config.tiers[tier].samples, grade: gradeNumbers() });
};

const draw = (): void => {
  if (!man) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
  man.drawAt(world, world.tick, { face: faceGiven });
  const places = lampPlaces();
  lights.set({ lamp: 1, neon: 1, bulb: places.bulb, pivot: places.pivot }, frameInfo());
  camera.fov = fov;
  camera.aspect = width / Math.max(1, height);
  camera.position.set(EYE[0], EYE[1], EYE[2]);
  camera.lookAt(eyesNow());
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  paint();
};

const quiet = (): void => {
  world = emptyWorld(config, config.seed);
  world.tick = 6000;
  const s = world.men.Sal;
  s.lookPoint = [EYE[0], EYE[1], EYE[2]];
  s.lookFromPoint = [EYE[0], EYE[1], EYE[2]];
  s.lookSince = 0;
  faceGiven = undefined;
};

const bench = {
  ready: null as Promise<string> | null,
  view(degrees: number): void {
    fov = degrees;
  },
  faceShapes(shapes: Record<string, number>): void {
    quiet();
    const base = structuredClone(faceAt({ man: "Sal", world, tick: world.tick, config, head: man!.head.numbers }));
    base.shapes = { ...shapes };
    faceGiven = base;
  },
  picture(): void {
    draw();
  },
};

bench.ready = (async () => {
  man = await loadBuiltSal({ files, tier, config, facesUrl: "/faces", stepped: false, fileMaterials: false });
  seatSal(man, config);
  scene.add(man.root);
  quiet();
  draw();
  return `body ${files.body}, head ${files.head}, tier ${tier}, grade ${gradeWord}`;
})();
(window as unknown as { bench: typeof bench }).bench = bench;
