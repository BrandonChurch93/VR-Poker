// THE BENCH PAGE OF THE BUILT SAL (bench.html). The joined man alone, seated where the game seats him,
// drawn by this page's own renderer under the world's own live lights (src/world, buildLights) with the
// lamp at rest. The files' own materials are drawn as the files give them: they name none of the world's.
// No table, no room, no other man. Everything shown is a function of what the tool asks: a line and its
// frame, or a performance and its step; nothing runs on a clock.
import * as THREE from "three";
import { config, type Tier } from "../../../core/config";
import { Sampler } from "../../../core/sampler";
import { emptyWorld, type FrameInfo, type World } from "../../../core/world";
import type { Performances } from "../../../faces/store";
import { faceAt } from "../../../faces/face";
import type { Face } from "../../../faces/types";
import { buildLights, gradeNumbers } from "../../../world";
import { lampPlaces, neonAt } from "../../room/room";
import { VIEW_FROM_SEAT } from "../../table/layout";
import { SAL } from "../character";
import { ACTIONS } from "../puppet/actions";
import { shippedFiles } from "./index";
import { loadBuiltSal } from "./load";
import { seatSal, type BuiltSal, type Shown } from "./man";
import { cigarTipNow, cigarTipOf } from "./measure";

const ask = new URLSearchParams(location.search);
const container = document.getElementById("bench")!;
const tier = (["film", "preview", "rough"].includes(ask.get("tier") ?? "") ? ask.get("tier") : "film") as Tier;
// The one address word: where the built files are read from.
const from = ask.get("files");
const files = from ? { body: `/${from}/sal/sal-body`, head: `/${from}/look/ict_facekit/sal-head` } : shippedFiles(import.meta.env.BASE_URL);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// THE GRADE (address word `grade`). Left out or `page`: the picture is made as the page makes it, by the page's
// own sampler (src/core/sampler.ts) with the tier's samples and the look's own grade (gradeNumbers: exposure, the
// tone curve, gain, lift, saturation); a pinhole, no shutter blur. `none`: this renderer alone, no tone curve at
// all (linear light, clipped; what this bench drew until Dec 2, 2026, 12:50 PM MT). `aces`: three.js's own ACES
// curve at the look's exposure, without the page's gain, lift and saturation.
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

interface BenchNumbers {
  performance: string;
  step: number;
  as: string;
  cigar: string;
  /** The cigar's tip in the room, metres, and on the picture, pixels from the top left. */
  cigarTipM: [number, number, number] | null;
  cigarTipPx: [number, number] | null;
  /** The point between his eyes on the picture, pixels. */
  eyesPx: [number, number];
  line: { id: string | null; frame: number; state: string; closed: boolean };
  jawOpen: number;
  head: Face["head"];
  look: number;
  eyeLeft: { yaw: number; pitch: number };
  shoulders: number;
  breath: number;
  /** face.breath.beat of the frame drawn last: 0 to 1, a pulse of a laugh now. */
  beat: number;
  /** The beat as it was laid on his shoulders at that draw (man.ts, Shown.beat): 0 with `beat=off`. */
  beatLaid: number;
  stepped: boolean;
  size: [number, number];
}

let man: BuiltSal | null = null;
let tip: THREE.Vector3 | null = null;
let world: World = emptyWorld(config, config.seed);
let play: { name: string; step: number } | undefined;
let faceGiven: Face | undefined;
let shown: Shown | null = null;
let aim: "head" | "body" = "head";
let free: { from: [number, number, number]; at: [number, number, number] } | null = null;
let fov = 9;
const brightKept: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
const heightLines: THREE.Line[] = [];

const frameInfo = (): FrameInfo => ({ tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier, diagnostic: "none", captions: false });
const pixel = (v: THREE.Vector3): [number, number] => {
  const size = renderer.getSize(new THREE.Vector2());
  const p = v.clone().project(camera);
  return [Math.round(((p.x + 1) / 2) * size.x * 10) / 10, Math.round(((1 - p.y) / 2) * size.y * 10) / 10];
};
const eyesNow = (): THREE.Vector3 => {
  const h = man!.head;
  return h.eyes.left && h.eyes.right ? h.eyes.left.getWorldPosition(new THREE.Vector3()).add(h.eyes.right.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5) : h.root.getWorldPosition(new THREE.Vector3());
};
const draw = (): void => {
  if (!man) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
  shown = man.drawAt(world, world.tick, { play, face: faceGiven });
  const places = lampPlaces();
  lights.set({ lamp: 1, neon: 1, bulb: places.bulb, pivot: places.pivot }, frameInfo());
  camera.fov = fov;
  camera.aspect = width / Math.max(1, height);
  if (free) {
    camera.position.set(free.from[0], free.from[1], free.from[2]);
    camera.lookAt(free.at[0], free.at[1], free.at[2]);
  } else {
    camera.position.set(EYE[0], EYE[1], EYE[2]);
    camera.lookAt(aim === "head" ? eyesNow() : man.root.getObjectByName("chest")!.getWorldPosition(new THREE.Vector3()));
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  paint();
};
/** The picture of what stands now: the page's own sampler and grade, or this renderer alone (see THE GRADE). */
const paint = (): void => {
  if (!sampler) {
    renderer.render(scene, camera);
    return;
  }
  const size = renderer.getSize(new THREE.Vector2());
  sampler.setSize(size.x, size.y);
  sampler.render({ scene, camera, samples: config.tiers[tier].samples, grade: gradeNumbers() });
};

const quiet = (): void => {
  world = emptyWorld(config, config.seed);
  world.tick = 6000;
  const s = world.men.Sal;
  // He looks at the player's eyes, and has for long: the live layer aims him and nothing is on its way.
  s.lookPoint = [EYE[0], EYE[1], EYE[2]];
  s.lookFromPoint = [EYE[0], EYE[1], EYE[2]];
  s.lookSince = 0;
  play = undefined;
  faceGiven = undefined;
};

const bench = {
  ready: null as Promise<string> | null,
  files,
  tier,
  eye: EYE,
  /** The camera: at the player's eye, aimed at the point between his eyes ("head") or at his chest ("body"), this many degrees high. */
  view(to: "head" | "body", degrees: number): void {
    aim = to;
    fov = degrees;
    free = null;
  },
  /** A camera that is NOT the player's eye: from this point of the room, aimed at that one, this many degrees high. */
  viewFrom(from: [number, number, number], at: [number, number, number], degrees: number): void {
    free = { from, at };
    fov = degrees;
  },
  /** After `picture`: how a bone is turned in the room now (a quaternion x, y, z, w) and where it is. */
  boneNow(name: string): { turn: number[]; at: number[] } | null {
    const bone = man?.root.getObjectByName(name);
    if (!bone) return null;
    bone.updateWorldMatrix(true, false);
    return { turn: bone.getWorldQuaternion(new THREE.Quaternion()).toArray(), at: bone.getWorldPosition(new THREE.Vector3()).toArray() };
  },
  /**
   * After `picture`: a point of one mesh's cloth, to find again at another step. A ray from the camera through the
   * point `share` of the way from one bone to another; the answer is the number of the mesh's own point nearest
   * to where the ray first meets that mesh, or null when it meets none.
   */
  clothMark(mesh: string, from: string, to: string, share: number): number | null {
    const m = man?.root.getObjectByName(mesh) as THREE.Mesh | undefined;
    const a = man?.root.getObjectByName(from)?.getWorldPosition(new THREE.Vector3());
    const b = man?.root.getObjectByName(to)?.getWorldPosition(new THREE.Vector3());
    if (!m?.isMesh || !a || !b) return null;
    const target = a.lerp(b, share);
    const ray = new THREE.Raycaster(camera.position.clone(), target.sub(camera.position).normalize());
    const hit = ray.intersectObject(m, false)[0];
    if (!hit?.face) return null;
    const v = new THREE.Vector3();
    let best = hit.face.a;
    let near = Infinity;
    for (const i of [hit.face.a, hit.face.b, hit.face.c]) {
      const d = m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).distanceTo(hit.point);
      if (d < near) [near, best] = [d, i];
    }
    return best;
  },
  /** After `picture`: where that point of the mesh is in the picture now, and whether the camera sees it (a ray to it meets nothing of the man first). */
  clothPx(mesh: string, index: number): { px: [number, number]; seen: boolean; at: number[] } | null {
    const m = man?.root.getObjectByName(mesh) as THREE.Mesh | undefined;
    if (!m?.isMesh) return null;
    const at = m.getVertexPosition(index, new THREE.Vector3()).applyMatrix4(m.matrixWorld);
    const far = at.distanceTo(camera.position);
    const ray = new THREE.Raycaster(camera.position.clone(), at.clone().sub(camera.position).normalize());
    const first = ray.intersectObject(man!.root, true)[0];
    return { px: pixel(at), seen: !first || first.distance > far - 0.004, at: at.toArray() };
  },
  /** After `picture`: the first mesh of the man a ray from the camera through this pixel meets: its name, its material's name and its file's material name. */
  whatAt(x: number, y: number): { mesh: string; material: string; far: number } | null {
    const size = renderer.getSize(new THREE.Vector2());
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / size.x) * 2 - 1, 1 - (y / size.y) * 2), camera);
    const hit = ray.intersectObject(man!.root, true)[0];
    if (!hit) return null;
    const m = (hit.object as THREE.Mesh).material;
    const one = Array.isArray(m) ? m[hit.face?.materialIndex ?? 0]! : m;
    return { mesh: hit.object.name, material: one.name, far: hit.distance };
  },
  /** After `picture`: where a point of the room is on the picture, pixels from the top left. */
  px(x: number, y: number, z: number): [number, number] {
    return pixel(new THREE.Vector3(x, y, z));
  },
  /** After `picture`: where a named node of the man (a bone, a mesh, the head's cigar) is in the room, or null. */
  nodeAt(name: string): number[] | null {
    const o = man?.root.getObjectByName(name);
    return o ? o.getWorldPosition(new THREE.Vector3()).toArray() : null;
  },
  /** The names of his eyeball materials that say the world's word for the bulb's point of light (wear.ts, eyesTakeBulb). */
  eyesMarked(): string[] {
    return (man?.root.userData.eyesFromBulb as string[] | undefined) ?? [];
  },
  /** After `picture`: where each eyeball is in the room, his left first. */
  eyesAt(): { left: number[]; right: number[] } | null {
    const h = man?.head;
    if (!h?.eyes.left || !h.eyes.right) return null;
    return { left: h.eyes.left.getWorldPosition(new THREE.Vector3()).toArray(), right: h.eyes.right.getWorldPosition(new THREE.Vector3()).toArray() };
  },
  /** The cigar: its node's name, the node it hangs under now, whether it and every node above it are set to be drawn, and its meshes' names. */
  cigarNode(): { name: string; under: string; drawn: boolean; meshes: string[] } | null {
    const own = man?.head.own;
    if (!own) return null;
    let drawn = true;
    for (let o: THREE.Object3D | null = own.node; o; o = o.parent) if (!o.visible) drawn = false;
    const meshes: string[] = [];
    own.node.traverse((o) => void ((o as THREE.Mesh).isMesh && meshes.push(o.name)));
    return { name: own.node.name, under: own.node.parent?.name ?? "", drawn, meshes };
  },
  /**
   * A READING PICTURE, not a look: the pose and camera of the last `picture`, every mesh of the man in one flat
   * unlit colour of its own on black. `legend` says which colour is which mesh and which material it wears.
   * A pixel of the picture that has a legend colour exactly is that mesh, seen first from the camera.
   */
  ids(): { picture: string; legend: { mesh: string; material: string; rgb: [number, number, number] }[] } {
    const legend: { mesh: string; material: string; rgb: [number, number, number] }[] = [];
    const kept: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    man!.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const i = legend.length;
      const rgb: [number, number, number] = [40 + ((i * 97) % 216), 40 + ((i * 151 + 60) % 216), 40 + ((i * 59 + 120) % 216)];
      const was = mesh.material;
      const flat = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
      flat.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      kept.push([mesh, was]);
      legend.push({ mesh: mesh.name, material: (Array.isArray(was) ? was : [was]).map((m) => m.name).join("+"), rgb });
      mesh.material = flat;
    });
    const back = scene.background;
    scene.background = new THREE.Color(0x000000);
    renderer.render(scene, camera);
    const picture = renderer.domElement.toDataURL("image/png");
    scene.background = back;
    for (const [mesh, was] of kept) {
      (mesh.material as THREE.Material).dispose();
      mesh.material = was;
    }
    paint();
    return { picture, legend };
  },
  /** A READING, not a look: these meshes wear one plain unlit colour in every picture from now on; an empty list gives every mesh its own material back. Gives how many meshes were found. */
  bright(names: string[], hex = 0xff00ff): number {
    for (const [mesh, was] of brightKept) mesh.material = was;
    brightKept.length = 0;
    let n = 0;
    man?.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !names.includes(mesh.name)) return;
      brightKept.push([mesh, mesh.material]);
      mesh.material = new THREE.MeshBasicMaterial({ color: hex, toneMapped: false, side: THREE.DoubleSide });
      n += 1;
    });
    return n;
  },
  /** A READING, not a look: thin level lines in the room, drawn over everything, each from x0 to x1 at one height and one z. An empty list takes them away. */
  heights(list: { y: number; z: number; x0: number; x1: number; hex: number }[]): void {
    for (const l of heightLines) scene.remove(l);
    heightLines.length = 0;
    for (const h of list) {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(h.x0, h.y, h.z), new THREE.Vector3(h.x1, h.y, h.z)]);
      const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: h.hex, depthTest: false, toneMapped: false }));
      line.renderOrder = 999;
      scene.add(line);
      heightLines.push(line);
    }
  },
  /** Every mesh of the man: its name, its material's name, its points, and the lowest and highest of them in the room now (metres), after the bones. */
  meshes(): { mesh: string; material: string; points: number; yMin: number; yMax: number; xMin: number; xMax: number }[] {
    const out: { mesh: string; material: string; points: number; yMin: number; yMax: number; xMin: number; xMax: number }[] = [];
    const v = new THREE.Vector3();
    man?.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const n = mesh.geometry.attributes.position!.count;
      let yMin = Infinity, yMax = -Infinity, xMin = Infinity, xMax = -Infinity;
      for (let i = 0; i < n; i++) {
        mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
        yMin = Math.min(yMin, v.y); yMax = Math.max(yMax, v.y); xMin = Math.min(xMin, v.x); xMax = Math.max(xMax, v.x);
      }
      const m = mesh.material;
      out.push({ mesh: mesh.name, material: (Array.isArray(m) ? m : [m]).map((x) => x.name).join("+"), points: n, yMin, yMax, xMin, xMax });
    });
    return out;
  },
  /** What he wears: null with the files' own materials, else which names were changed and which kept. */
  wear(): unknown {
    return man?.root.userData.wear ?? null;
  },
  /** At rest: no line, the puppet's idle (the home pose), looking at the player. */
  rest(): void {
    quiet();
  },
  /** At rest with a live-layer head turn (degrees: +yaw to his left, +pitch chin down), applied through applyBody (neckShare). */
  headTurn(yawDeg: number, pitchDeg: number): void {
    quiet();
    const base = structuredClone(faceAt({ man: "Sal", world, tick: world.tick, config, head: man!.head.numbers }));
    const rad = Math.PI / 180;
    base.head = { yaw: yawDeg * rad, pitch: pitchDeg * rad, roll: 0 };
    base.shoulders = { yaw: 0 };
    faceGiven = base;
  },
  /** At rest looking at the player, with exact blendshape weights (for four-faces / row-LP bench comparisons). */
  faceShapes(shapes: Record<string, number>): void {
    quiet();
    const base = structuredClone(faceAt({ man: "Sal", world, tick: world.tick, config, head: man!.head.numbers }));
    base.shapes = { ...shapes };
    faceGiven = base;
  },
  /** Frame `frame` of the baked face file of a line of his (the file's own frames, faces.bakeHz), smooth or stepped. */
  line(id: string, frame: number, stepped = false): boolean {
    quiet();
    const p = lines?.get(id) ?? null;
    if (!p) return false;
    const s = world.men.Sal;
    const start = 6000;
    s.lineId = id;
    s.lastLineId = id;
    s.lineSince = start;
    s.lineUntil = start + Math.ceil(((p.frames - 1) * config.clock.tickHz) / p.hz) + 1;
    world.talk.speaking = [{ lineId: id, speaker: "Sal", what: "line", startTick: start, endTick: s.lineUntil, cutTick: null, momentId: null }];
    world.tick = start + Math.round((frame * config.clock.tickHz) / p.hz);
    man!.stepped = stepped;
    return true;
  },
  /** One performance of the body's file at one of its steps, with a face that looks at the player. */
  performance(name: string, step: number): boolean {
    quiet();
    if (!man!.names.has(name)) return false;
    play = { name, step };
    return true;
  },
  /**
   * A line of his at its frame `frame` WHILE a performance of the body is at `step`: what is drawn when a line
   * starts in the middle of an action he picked himself and the action goes on (the lead's point 4, Dec 2, 2026).
   * Returns the line's frames, or 0 when the line or the performance is not there.
   */
  lineOver(name: string, step: number, id: string, frame: number, stepped = false): number {
    if (!bench.line(id, frame, stepped)) return 0;
    if (!man!.names.has(name)) return 0;
    play = { name, step };
    return lines!.get(id)!.frames;
  },
  /**
   * A line of his at its frame `frame` WHILE AN ACTION OF THE GAME RUNS, AS THE GAME DRAWS IT: the slice holds the
   * action (its variant, its arguments, the engine's own seconds for it, begun `since` ticks from the line's first
   * tick; below 0: before the line) and no row is named. So played.ts picks the row and its step, and man.ts
   * takes the laugh's beat away at the action's takes and let-goes (beatAtMarks), which `lineOver` does not.
   * `since` is brought to a puppet step. Returns the line's frames, or 0 when the line or the action is not there.
   */
  actionOver(action: string, variant: number, args: (string | number)[], since: number, id: string, frame: number, stepped = false): number {
    if (!bench.line(id, frame, stepped)) return 0;
    const def = ACTIONS[action];
    if (!def) return 0;
    const s = world.men.Sal;
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    s.action = action;
    s.variant = variant;
    s.args = args;
    s.actionSince = 6000 + Math.floor(since / k) * k;
    // as src/scenes/sal/puppet/system.ts ends an action: on a puppet step
    s.actionUntil = s.actionSince + Math.max(k, Math.floor(Math.max(1, Math.round(def.seconds(args, { unit: SAL.unit, variant }) * config.clock.tickHz)) / k) * k);
    return lines!.get(id)!.frames;
  },
  /** After `performance` or `rest`: he looks at this point of the room, and has for long (the live layer turns him). */
  lookAt(x: number, y: number, z: number): void {
    const s = world.men.Sal;
    s.lookPoint = [x, y, z];
    s.lookFromPoint = [x, y, z];
    s.lookSince = 0;
  },
  steps(name: string): number {
    return man?.clips.get(name)?.steps ?? 0;
  },
  names(): string[] {
    return man ? [...man.names] : [];
  },
  /** Draws and gives the picture as a PNG. */
  picture(): string {
    draw();
    return renderer.domElement.toDataURL("image/png");
  },
  /** What was drawn last, in numbers. */
  numbers(): BenchNumbers | null {
    if (!man || !shown) return null;
    const size = renderer.getSize(new THREE.Vector2());
    const tipM = tip ? cigarTipNow(man.head, tip) : null;
    return {
      performance: shown.now.name,
      step: shown.now.step,
      as: shown.now.as,
      cigar: shown.cigar,
      cigarTipM: tipM,
      cigarTipPx: tipM ? pixel(new THREE.Vector3(tipM[0], tipM[1], tipM[2])) : null,
      eyesPx: pixel(eyesNow()),
      line: { id: world.men.Sal.lineId, frame: shown.face.line.frame, state: shown.face.line.state, closed: shown.face.line.closed },
      jawOpen: shown.face.shapes.jawOpen ?? 0,
      head: shown.face.head,
      look: shown.look,
      eyeLeft: shown.face.eyes.left,
      shoulders: shown.face.shoulders.yaw,
      breath: shown.face.breath.chest * shown.face.breath.depth,
      beat: shown.face.breath.beat,
      beatLaid: shown.beat,
      stepped: man.stepped,
      size: [size.x, size.y],
    };
  },
};
let lines: Performances | null = null;

bench.ready = (async () => {
  const { loadFaceIndex, loadPerformances } = await import("../../../faces/store");
  const index = await loadFaceIndex("/faces");
  const ids = index ? Object.keys(index.rows).filter((id) => index.rows[id]!.man === "Sal") : [];
  lines = await loadPerformances({ url: "/faces", ids });
  // Address words `beat=off` (no shoulder beat is laid on) and `across=none|ticks|steps|fall|falls` (how it is laid across the face's step; left out: as the game draws it).
  const across = ask.get("across");
  // Address word `cloth=file`, for a reading: the files' own materials. Left out: the look's, as the game draws him (wear.ts).
  man = await loadBuiltSal({ files, tier, config, facesUrl: "/faces", stepped: false, fileMaterials: ask.get("cloth") === "file", eyesFromBulb: ask.get("eyes") !== "file", noBeat: ask.get("beat") === "off", ...(across === "none" || across === "ticks" || across === "steps" || across === "fall" || across === "falls" ? { beatAcross: across } : {}) });
  seatSal(man, config);
  scene.add(man.root);
  tip = cigarTipOf(man.head);
  quiet();
  draw();
  return `body ${files.body}, head ${files.head}, tier ${tier}: ${man.names.size} performances, ${man.head.names.length} face shapes`;
})();
(window as unknown as { bench: typeof bench }).bench = bench;

// ?still=1: the page draws only when it is asked to.
if (ask.get("still") !== "1") {
  const loop = (): void => {
    draw();
    requestAnimationFrame(loop);
  };
  void bench.ready.then(loop);
}
