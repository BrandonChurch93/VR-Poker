// `npm run sal:headsteps` (npx tsx src/scenes/sal/built/headsteps.tool.ts): where the bones that carry Sal's
// head stand on every step of every performance of his body's file, for code that must know where his head
// is DRAWN on a machine that does not hold the files (his own system: world.men.Sal.headDrawn, the lead's
// B2923 (3); src/scenes/sal/built/headdrawn.ts reads it).
//
// Read on the built man joined from the film files (public/assets/men, or FACES_BODY_DIR / FACES_HEAD_DIR),
// each step drawn by `drawAt` with `play` and the still face of sal:places (no turn of the head or the
// shoulders, no breath): the pose as the action alone leaves it, the head's fit and the guards on it.
// Everything is in the man's own axes (those of his root: he looks down +z, +y is up, +x is his left; metres),
// so the seat of the config is laid on by the reader.
//
// Written to src/scenes/sal/built/headsteps.json; tests/scene.sal.headsteps.test.ts holds the file equal to
// this tool on both tiers.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { config } from "../../../core/config";
import { emptyWorld } from "../../../core/world";
import { faceAt } from "../../../faces/face";
import { readPerformance } from "../../../faces/performance";
import type { HeadNumbers } from "../../../faces/types";
import type { BuiltSal } from "./man";
import { cigarRootOf, cigarTipNow } from "./measure";
import type { Now } from "./played";
import { headSkirtBelowY, placesOf } from "./places.tool";
import { makeServeRig } from "./serve";
import { builtPaths, joinFromDisk, repoPath, type FileSet } from "./testing";

type P3 = [number, number, number];
type Q4 = [number, number, number, number];
export interface HeadSteps {
  about: string;
  /** The sha256 of the film body's file the steps were read from. */
  from: { body: string };
  /** The bone `head` at the file's rest, in the man's own axes (x, y, z, w). */
  headRest: Q4;
  /**
   * In the axes of the bone `head` (he looks down +z, +y is up, +x is his left at the file's rest): the middle and
   * the three half sizes of the box of the head file's skin, the neck's skirt left out, made from the FILM head
   * (the rough head's box is its own; the row says how far it stands off; the half size in z is the skull's, see
   * HeadBox.halfM); and the point between his eyes.
   */
  middleOwn: P3;
  halfM: P3;
  eyesOwn: P3;
  eyeHalfM: number;
  /**
   * In the same axes: the near end of his cigar (the end in his mouth; ./measure.ts `cigarRootOf`), with the
   * cigar in his mouth at the pose and the face places.json is read at. The lips' ride moves it from there as
   * his face moves (the head file's `rideM`); this is its place with that face alone (B3051).
   */
  cigarRootOwn: P3;
  /** The head file's numbers the face player reads. */
  numbers: HeadNumbers;
  /**
   * What the shop's serve leans him about and by (./serve.ts; the lead's B3096): the place of the bone `spine_1`
   * in the man's own axes (the same on every step of every performance: the tool stops if it is not), and the
   * reach of his palm from his shoulder that the serve's plan reads (`ServeRig.palmReachM`).
   */
  spine1Own: P3;
  palmReachM: number;
  /** How far the head's middle, laid from the bone `head`, stood from the middle carried by the mount, at the most over every step (metres). */
  mountRidesHeadM: number;
  /**
   * Which steps are the same pose as the first step of some performance (man.ts `posesMatch`, every bone): `first`
   * is the kind of each performance's first step, `same` the steps after the first that are of a kind, as
   * [step, kind] pairs. Two steps of one kind are one pose; a step named in neither is like no first step.
   */
  poses: {
    kinds: number;
    first: Record<string, number>;
    same: Record<string, [number, number][]>;
  };
  /** For each performance, 13 numbers a step: the chest's place, the neck's, the head's (3 each) and the head's turn (x, y, z, w). */
  clips: Record<string, number[]>;
  /**
   * For each performance, 6 numbers a step: where his two upper arms' bones start (left, then right; the man's own
   * axes, to the millimetre) with his collar bones at their rest, as the serve's plan measures his shoulders
   * before it leans him (`ServeRig.measureRestShoulders`).
   */
  shoulders: Record<string, number[]>;
  /**
   * Where the near end of his cigar is drawn while it is in his hand (the lead's B3208 (2)): for each performance
   * of ./cigar.json, 3 numbers a step from its step `out` up to the step before its `back` (the man's own axes,
   * to the millimetre), drawn with the pose of that step alone and a face that moves nothing.
   */
  cigarHeld: Record<string, number[]>;
  /**
   * What the face player reads of the file of a line Sal says for his head's turn and his breath (the lead's
   * B3208 (2): a line's nod pitches his head, its beats deepen his breath), from public/faces: for each line
   * whose file says the man is Sal, its frames, then 5 numbers an accent of a kind in LINE_ACCENT_KINDS (the
   * kind's place in that list, the frame, the amount, the rise, the fall). `linesHz`: the frames a second of
   * every one of them (the tool stops if two differ).
   */
  linesHz: number;
  lines: Record<string, number[]>;
}
/** The kinds of a line's accents the head's turn and the breath read (src/faces/face.ts, live.ts `breathAt`). */
export const LINE_ACCENT_KINDS = ["nod", "lift", "beat"] as const;
/** The lines Sal says, as HeadSteps.lines holds them, read from public/faces on this machine. */
export const linesOnDisk = (): {
  hz: number;
  lines: Record<string, number[]>;
} => {
  const dir = repoPath("public", "faces");
  const lines: Record<string, number[]> = {};
  let hz = 0;
  for (const file of readdirSync(dir)
    .filter((n) => n.endsWith(".json"))
    .sort()) {
    const raw = JSON.parse(readFileSync(join(dir, file), "utf8")) as {
      man?: unknown;
      accents?: unknown;
    };
    if (raw.man !== "Sal" || !Array.isArray(raw.accents)) continue;
    const p = readPerformance(raw, (words) => {
      throw new Error(`sal:headsteps: ${words}`);
    });
    if (!p || `${p.id}.json` !== file)
      throw new Error(
        `sal:headsteps: public/faces/${file} is not the file of the line it is named for`,
      );
    if (hz && p.hz !== hz)
      throw new Error(
        `sal:headsteps: public/faces/${file} has ${p.hz} frames a second, the lines before it ${hz}`,
      );
    hz = p.hz;
    const row: number[] = [p.frames];
    for (const a of p.accents) {
      const kind = (LINE_ACCENT_KINDS as readonly string[]).indexOf(a.kind);
      if (kind >= 0) row.push(kind, a.frame, a.amount, a.rise, a.fall);
    }
    lines[p.id] = row;
  }
  return { hz, lines };
};
export const HEAD_STEPS_FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  "headsteps.json",
);
const r3 = (n: number): number => Math.round(n * 1e3) / 1e3;
const r4 = (n: number): number => Math.round(n * 1e4) / 1e4;
const r6 = (n: number): number => Math.round(n * 1e6) / 1e6;

/** The head's skin's box, in the axes of the bone `head`: its middle and its three half sizes. */
export interface HeadBox {
  middleOwn: P3;
  /**
   * Across and up: the box's half sizes. Deep (z): half the depth of the skin at and above the eyes' height, the
   * skull's, and not the whole box's, which the nose's tip makes. The lead's B2948 holds the slice's ellipsoid
   * within 20 mm of the drawn skin at the brow: with the whole box's depth (199.5 mm) it stood 23.5 to 26.3 mm
   * before the brow (MEASURED Dec 7, 2026, tests/scene.sal.head-slice.test.ts, both tiers, seeds 2, 1987, 3).
   * The middle stays the whole box's, so the nose's tip stands outside the ellipsoid.
   */
  halfM: P3;
}
/**
 * The box of the head file's skin (the mesh that carries the shapes; the neck's skirt left out, as places.json
 * leaves it out) in the axes of the bone `head`, at the home pose with the still face: read once, not each tick.
 */
export const headBoxOf = (man: BuiltSal): HeadBox => {
  placesOf(man, { body: "", head: "" });
  man.root.updateMatrixWorld(true);
  const skin = man.head.skins[0]!.mesh;
  const skirtBelowY = headSkirtBelowY(skin);
  const back = man.body.head.matrixWorld.clone().invert();
  const points: THREE.Vector3[] = [];
  const all: THREE.Vector3[] = [];
  for (let i = 0; i < skin.geometry.attributes.position!.count; i++) {
    const local = skin.getVertexPosition(i, new THREE.Vector3());
    const own = local.clone().applyMatrix4(skin.matrixWorld).applyMatrix4(back);
    all.push(own);
    if (local.y >= skirtBelowY) points.push(own);
  }
  const box = new THREE.Box3().setFromPoints(points.length > 0 ? points : all);
  const middle = box.getCenter(new THREE.Vector3());
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  // The depth is the skull's: the skin at and above the eyes' height, the nose left out (see HeadBox.halfM).
  const eyesY = man.head.eyes
    .left!.getWorldPosition(new THREE.Vector3())
    .add(man.head.eyes.right!.getWorldPosition(new THREE.Vector3()))
    .multiplyScalar(0.5)
    .applyMatrix4(back).y;
  const skull = new THREE.Box3().setFromPoints(
    (points.length > 0 ? points : all).filter((p) => p.y >= eyesY),
  );
  if (!skull.isEmpty()) half.z = skull.getSize(new THREE.Vector3()).z * 0.5;
  return {
    middleOwn: [r4(middle.x), r4(middle.y), r4(middle.z)],
    halfM: [r4(half.x), r4(half.y), r4(half.z)],
  };
};

export const headStepsOf = (
  man: BuiltSal,
  from: { body: string },
  box: HeadBox,
): HeadSteps => {
  const CHEST = "chest";
  const chest = man.body.root.getObjectByName(CHEST);
  if (!chest)
    throw new Error(`sal:headsteps: the body holds no bone named ${CHEST}`);
  const root = man.root;
  // The bone `head` at the file's rest: the man has not been posed yet.
  root.updateMatrixWorld(true);
  const rootQ = root.getWorldQuaternion(new THREE.Quaternion());
  const headRest = man.body.head
    .getWorldQuaternion(new THREE.Quaternion())
    .premultiply(rootQ.clone().invert());
  // The eyes, in the head bone's axes, at the pose places.json is read at (placesOf leaves him there), and the
  // skin's box's middle in the room at that pose.
  placesOf(man, { body: "", head: "" });
  root.updateMatrixWorld(true);
  const centre = new THREE.Vector3(
    box.middleOwn[0],
    box.middleOwn[1],
    box.middleOwn[2],
  )
    .applyQuaternion(man.body.head.getWorldQuaternion(new THREE.Quaternion()))
    .add(man.body.head.getWorldPosition(new THREE.Vector3()));
  const ownOfMount = man.body.mount.worldToLocal(centre.clone());
  const turnOf = (o: THREE.Object3D): THREE.Quaternion =>
    o.getWorldQuaternion(new THREE.Quaternion());
  const placeOf = (o: THREE.Object3D): THREE.Vector3 =>
    o.getWorldPosition(new THREE.Vector3());
  const inHead = (p: THREE.Vector3): THREE.Vector3 =>
    p
      .clone()
      .sub(placeOf(man.body.head))
      .applyQuaternion(turnOf(man.body.head).invert());
  const middleOwn = inHead(centre);
  const eL = placeOf(man.head.eyes.left!);
  const eR = placeOf(man.head.eyes.right!);
  const eyesOwn = inHead(eL.clone().add(eR).multiplyScalar(0.5));
  const cigarRoot = cigarRootOf(man.head);
  if (!cigarRoot)
    throw new Error("sal:headsteps: the head's file holds no cigar");
  const cigarRootOwn = inHead(
    new THREE.Vector3(...cigarTipNow(man.head, cigarRoot)),
  );
  const world = emptyWorld(config, 1);
  const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
  still.head = { yaw: 0, pitch: 0, roll: 0 };
  still.shoulders = { yaw: 0 };
  still.breath = { ...still.breath, chest: 0 };
  const clips: Record<string, number[]> = {};
  const shoulders: Record<string, number[]> = {};
  const cigarHeld: Record<string, number[]> = {};
  const said = linesOnDisk();
  // A serve's rig of its own, as the man's own is made (./man.ts): its measure of the shoulders and of the reach.
  const rig = makeServeRig(root, man.body);
  const spine1 = root.getObjectByName("spine_1");
  if (!spine1) throw new Error("sal:headsteps: the body holds no bone spine_1");
  let spine1Own: THREE.Vector3 | null = null;
  let rides = 0;
  const back = new THREE.Quaternion();
  for (const [name, clip] of man.clips) {
    const row: number[] = [];
    const arms: number[] = [];
    for (let step = 0; step < clip.steps; step++) {
      const shown = man.drawAt(world, 0, { play: { name, step }, face: still });
      root.updateMatrixWorld(true);
      // The cigar in his hand: its near end as this step's pose carries it.
      const cRow = man.cigar[name];
      if (
        cRow &&
        cRow.steps === clip.steps &&
        step >= cRow.out &&
        step < cRow.back
      ) {
        if (shown.cigar !== cRow.hand)
          throw new Error(
            `sal:headsteps: at ${name} step ${step} the drawer has the cigar at "${shown.cigar}", the record says his hand ${cRow.hand}`,
          );
        const p = root.worldToLocal(
          new THREE.Vector3(...cigarTipNow(man.head, cigarRoot)),
        );
        (cigarHeld[name] ??= []).push(r3(p.x), r3(p.y), r3(p.z));
      }
      back.copy(root.getWorldQuaternion(new THREE.Quaternion())).invert();
      for (const bone of [chest, man.body.neck, man.body.head]) {
        const p = root.worldToLocal(placeOf(bone));
        row.push(r4(p.x), r4(p.y), r4(p.z));
      }
      const q = turnOf(man.body.head).premultiply(back);
      if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      row.push(r6(q.x), r6(q.y), r6(q.z), r6(q.w));
      const laid = middleOwn
        .clone()
        .applyQuaternion(turnOf(man.body.head))
        .add(placeOf(man.body.head));
      rides = Math.max(
        rides,
        laid.distanceTo(
          ownOfMount.clone().applyMatrix4(man.body.mount.matrixWorld),
        ),
      );
      const s1 = root.worldToLocal(placeOf(spine1));
      if (!spine1Own) spine1Own = s1;
      else if (s1.distanceTo(spine1Own) > 0.0001)
        throw new Error(
          `sal:headsteps: spine_1 stands ${(s1.distanceTo(spine1Own) * 1000).toFixed(1)} mm from its place on the first step at ${name} step ${step}: the serve's lean needs its place a step`,
        );
      // Last in the step: the measure lays his collar bones at their rest.
      const sh = rig.measureRestShoulders();
      for (const side of ["L", "R"] as const) {
        const p = root.worldToLocal(new THREE.Vector3(...sh[side]));
        arms.push(r3(p.x), r3(p.y), r3(p.z));
      }
    }
    clips[name] = row;
    shoulders[name] = arms;
  }
  // The kinds of pose: the first steps sorted into kinds, then every later step asked against one of each kind.
  const kinds: Now[] = [];
  const first: Record<string, number> = {};
  const same: Record<string, [number, number][]> = {};
  const kindOf = (p: Now): number =>
    kinds.findIndex((k) => man.posesMatch(p, k));
  for (const name of man.clips.keys()) {
    const p: Now = { name, step: 0, as: "PLAYS" };
    let kind = kindOf(p);
    if (kind < 0) kind = kinds.push(p) - 1;
    first[name] = kind;
  }
  for (const [name, clip] of man.clips) {
    const row: [number, number][] = [];
    for (let step = 1; step < clip.steps; step++) {
      const kind = kindOf({ name, step, as: "PLAYS" });
      if (kind >= 0) row.push([step, kind]);
    }
    if (row.length > 0) same[name] = row;
  }
  return {
    about:
      "Made by `npm run sal:headsteps` from the film body's file. Do not edit by hand. Where the chest, the neck and the head's bone stand on every step of every performance (13 numbers a step, the man's own axes, metres), for code that must know where Sal's head is drawn on a machine that does not hold the files (src/scenes/sal/built/headdrawn.ts). tests/scene.sal.headsteps.test.ts holds it equal to the tool on both tiers.",
    from,
    headRest: [r6(headRest.x), r6(headRest.y), r6(headRest.z), r6(headRest.w)],
    middleOwn: box.middleOwn,
    halfM: box.halfM,
    eyesOwn: [r4(eyesOwn.x), r4(eyesOwn.y), r4(eyesOwn.z)],
    eyeHalfM: r4(eL.distanceTo(eR) / 2),
    cigarRootOwn: [r4(cigarRootOwn.x), r4(cigarRootOwn.y), r4(cigarRootOwn.z)],
    numbers: man.head.numbers,
    spine1Own: [r4(spine1Own!.x), r4(spine1Own!.y), r4(spine1Own!.z)],
    palmReachM: r4(rig.palmReachM),
    mountRidesHeadM: r4(rides),
    poses: { kinds: kinds.length, first, same },
    clips,
    shoulders,
    cigarHeld,
    linesHz: said.hz,
    lines: said.lines,
  };
};
const sha256 = (file: string): string =>
  createHash("sha256").update(readFileSync(file)).digest("hex");
/** The head's steps of a tier's files on this machine; the skin's box is the film head's on either tier. */
export const headStepsOnDisk = async (
  set: FileSet = "film",
): Promise<HeadSteps> => {
  const film = await joinFromDisk("film");
  const box = headBoxOf(film);
  film.dispose();
  const man = await joinFromDisk(set);
  try {
    return headStepsOf(man, { body: sha256(builtPaths("film").body) }, box);
  } finally {
    man.dispose();
  }
};
/** The file's text: one performance a line. */
export const headStepsText = (h: HeadSteps): string => {
  const { clips, shoulders, cigarHeld, lines, ...rest } = h;
  const head = JSON.stringify(rest, null, 1).replace(/\n\}$/, "");
  const rows = Object.entries(clips).map(
    ([name, row]) => `  ${JSON.stringify(name)}: ${JSON.stringify(row)}`,
  );
  const arms = Object.entries(shoulders).map(
    ([name, row]) => `  ${JSON.stringify(name)}: ${JSON.stringify(row)}`,
  );
  const held = Object.entries(cigarHeld).map(
    ([name, row]) => `  ${JSON.stringify(name)}: ${JSON.stringify(row)}`,
  );
  const spoken = Object.entries(lines).map(
    ([name, row]) => `  ${JSON.stringify(name)}: ${JSON.stringify(row)}`,
  );
  return `${head},\n "clips": {\n${rows.join(",\n")}\n },\n "shoulders": {\n${arms.join(",\n")}\n },\n "cigarHeld": {\n${held.join(",\n")}\n },\n "lines": {\n${spoken.join(",\n")}\n }\n}\n`;
};

const main = async (): Promise<void> => {
  // The shipped files, as `npm run sal:cap` reads them.
  process.env.FACES_BODY_DIR = repoPath("public", "assets", "men");
  process.env.FACES_HEAD_DIR = repoPath("public", "assets", "men");
  const made = await headStepsOnDisk("film");
  const text = headStepsText(made);
  JSON.parse(text);
  writeFileSync(HEAD_STEPS_FILE, text);
  const steps = Object.values(made.clips).reduce(
    (n, row) => n + row.length / 13,
    0,
  );
  console.log(
    `sal:headsteps: wrote ${HEAD_STEPS_FILE}: ${Object.keys(made.clips).length} performances, ${steps} steps, ${text.length} bytes; the middle laid from the head's bone stands ${(made.mountRidesHeadM * 1000).toFixed(1)} mm at the most from the mount's`,
  );
};
if (process.argv[1] && process.argv[1].endsWith("headsteps.tool.ts"))
  await main();
