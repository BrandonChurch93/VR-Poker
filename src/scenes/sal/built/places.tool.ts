// `npm run sal:places` (npx tsx src/scenes/sal/built/places.tool.ts): measures on the built Sal, read from the
// files under out/work/ (or FACES_BODY_DIR, FACES_HEAD_DIR).
//   1. THE PINNED POINTS (the lead, B205): where his eye point, his mouth, his head's middle and its radius,
//      the grip point of each hand, the cigar's tip and the head's mount are in the room at rest. Written to
//      src/scenes/sal/built/places.json, a committed file the engine reads on a machine with no built file;
//      tests/scene.sal.places.test.ts holds the file equal to this tool to 1 mm where the files are.
//   2. With the word --hands, printed and not written: which performances have a hand low over the table:
//      a step where the hold point of a hand (sal_hold_L, sal_hold_R) is less than NEAR_M above the felt and
//      inside the table's rim on the plan. A measure of height, not a reading of what the hand does. The
//      shoulders' turn (face.shoulders.yaw) is laid on the chest on top of every performance, so on these
//      steps a turn moves the hand off its place.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { config } from "../../../core/config";
import { emptyWorld } from "../../../core/world";
import { faceAt } from "../../../faces/face";
import { boundsOf, type Bounds } from "./bounds";
import { SAL } from "../character";
import { standingM } from "../puppet/picture";
import { trunkAtRest } from "../puppet/pose";
import { seatSal, type BuiltSal } from "./man";
import { cigarTipNow, cigarTipOf } from "./measure";
import { builtOnDisk, builtPaths, joinFromDisk } from "./testing";

type P3 = [number, number, number];
export interface Places {
  about: string;
  pose: string;
  /** The sha256 of the two film files the numbers were read from. */
  from: { body: string; head: string };
  /** Metres, the room's own axes (x, y up, z). */
  eyes: P3;
  mouth: P3;
  /** centre and radiusM: the ball round the head's skin. top: the skin's highest point. */
  head: { centre: P3; radiusM: number; top: P3 };
  /**
   * WHAT `headTop` OF HIS CHARACTER MUST BE TO FOLLOW THE MOUNTED HEAD (src/scenes/sal/character.ts, `build.headTop`:
   * a share of his standing height, the radius of the stand-in's head ball): the height of `head.top` above the
   * stand-in's head point at rest (src/scenes/sal/puppet/pose.ts, trunkAtRest), over his standing height
   * (picture.ts, standingM). With it the stand-in's ball tops out where the mounted head does.
   */
  headTop: number;
  grip: { L: P3; R: P3 };
  cigarTip: P3 | null;
  mount: P3;
  forward: P3;
}
const round = (n: number): number => Math.round(n * 1e4) / 1e4;
const p3 = (v: THREE.Vector3): P3 => [round(v.x), round(v.y), round(v.z)];
const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());

/** The still face of the measures: the face player's own at tick 0 of an empty table, with no turn of the head or the shoulders and no breath. */
const stillFace = (world: ReturnType<typeof emptyWorld>) => {
  const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
  still.head = { yaw: 0, pitch: 0, roll: 0 };
  still.shoulders = { yaw: 0 };
  still.breath = { ...still.breath, chest: 0 };
  return still;
};

/** The pinned points of a joined man, seated, at the home pose with a still face. */
export const placesOf = (man: BuiltSal, from: { body: string; head: string }): Places => {
  seatSal(man, config);
  const world = emptyWorld(config, 1);
  man.drawAt(world, 0, { face: stillFace(world) });
  man.root.updateWorldMatrix(true, true);
  const eyes = at(man.head.eyes.left!).add(at(man.head.eyes.right!)).multiplyScalar(0.5);
  const forward = new THREE.Vector3(0, 0, 1).transformDirection(man.head.root.matrixWorld);
  // The head's skin as it is drawn now (its shapes laid on), in the room.
  const skin = man.head.skins[0]!.mesh;
  const count = skin.geometry.attributes.position!.count;
  const room: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) room.push(skin.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.matrixWorld));
  const box = new THREE.Box3().setFromPoints(room);
  const centre = box.getCenter(new THREE.Vector3());
  const radius = Math.max(...room.map((v) => v.distanceTo(centre)));
  const top = room.reduce((a, v) => (v.y > a.y ? v : a));
  const headTop = (top.y - trunkAtRest(SAL, config).head[1]) / standingM("Sal", config);
  // A lip: the skin's points that the shape moves more than half as far as the point it moves the most.
  const lip = (shape: string): THREE.Vector3[] => {
    const k = man.head.skins[0]!.at[shape];
    const moves = k === undefined ? undefined : skin.geometry.morphAttributes.position?.[k];
    if (!moves) throw new Error(`sal:places: the head's skin carries no shape ${shape}`);
    const far: number[] = [];
    const d = new THREE.Vector3();
    for (let i = 0; i < count; i++) far.push(d.fromBufferAttribute(moves, i).length());
    const most = Math.max(...far);
    return room.filter((_v, i) => far[i]! > most / 2);
  };
  const upper = lip("mouthRollUpper");
  const lower = lip("mouthRollLower");
  const mean = (vs: THREE.Vector3[]): THREE.Vector3 => vs.reduce((sum, v) => sum.add(v), new THREE.Vector3()).multiplyScalar(1 / vs.length);
  // Between the lips: midway from the upper lip's middle to the lower's. At the front: moved along his forward to the lips' foremost point.
  const mouth = mean(upper).add(mean(lower)).multiplyScalar(0.5);
  const front = Math.max(...[...upper, ...lower].map((v) => v.dot(forward)));
  mouth.addScaledVector(forward, front - mouth.dot(forward));
  const tip = cigarTipOf(man.head);
  return {
    about:
      "Made by `npm run sal:places` from the built files. Do not edit by hand. Where the built Sal's points are in the room at rest, for code that must know them on a machine that does not hold the files (the engine; the lead, B205). eyes: midway between the two eyeballs' own points. head.top: the highest point of the head's skin. headTop: what build.headTop of his character (src/scenes/sal/character.ts) must be for the stand-in's head ball to top out there: the height of head.top above the stand-in's head point at rest, over his standing height. mouth: midway between the middle of the upper lip and of the lower (a lip: the skin's points that mouthRollUpper or mouthRollLower moves more than half its greatest move), moved along his forward to the lips' foremost point; it is measured with the cigar in his mouth and with the head 10 degrees below level (forward), as the home pose holds it. head: the middle of the box round the head file's skin (the mesh that carries the shapes) and the distance from it to the skin's farthest point, so the ball holds the whole skin mesh, with a share of neck that is UNKNOWN (not read). grip: the body file's hold points sal_hold_L and sal_hold_R. cigarTip: the cigar's far end, in his mouth. mount: where the head hangs on the body. tests/scene.sal.places.test.ts holds this file equal to the tool to 1 mm where the files are.",
    pose: "step 0 of sal.action.idle-at-the-table.1 (the home pose), seated by config seat, the face player's face at tick 0 of an empty table with no turn of the head or the shoulders and no breath",
    from,
    eyes: p3(eyes),
    mouth: p3(mouth),
    head: { centre: p3(centre), radiusM: round(radius), top: p3(top) },
    headTop: round(headTop),
    grip: { L: p3(at(man.body.holds.L)), R: p3(at(man.body.holds.R)) },
    cigarTip: tip ? (cigarTipNow(man.head, tip).map(round) as P3) : null,
    mount: p3(at(man.body.mount)),
    forward: p3(forward),
  };
};
const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");
/** The pinned points of the film files on this machine. */
export const placesOnDisk = async (): Promise<Places> => {
  const paths = builtPaths("film");
  return placesOf(await joinFromDisk("film"), { body: sha256(paths.body), head: sha256(paths.head) });
};
export const PLACES_FILE = join(dirname(fileURLToPath(import.meta.url)), "places.json");
export const BOUNDS_FILE = join(dirname(fileURLToPath(import.meta.url)), "bounds.json");
/** Each mesh's bounds over all the performances of the film files on this machine (bounds.ts). */
export const boundsOnDisk = async (): Promise<Bounds> => {
  const film = boundsOf(await joinFromDisk("film"), config, sha256(builtPaths("film").body));
  if (!builtOnDisk("rough")) return film;
  const rough = boundsOf(await joinFromDisk("rough"), config, sha256(builtPaths("rough").body));
  if (rough.performances !== film.performances || rough.steps !== film.steps) throw new Error("sal:places: the rough body's file has other performances or steps than the film's");
  return { ...film, rough: rough.meshes };
};

const NEAR_M = 0.06;

const main = async (): Promise<void> => {
  const places = await placesOnDisk();
  writeFileSync(PLACES_FILE, `${JSON.stringify(places, null, 1)}\n`);
  const { about: _about, ...numbers } = places;
  console.log(`sal:places: wrote ${PLACES_FILE}`);
  console.log(JSON.stringify(numbers));
  // No clock is read in this folder (tests/men.test.ts holds it for every .ts file of the men): time this tool
  // from outside, `time npm run sal:places`.
  const bounds = await boundsOnDisk();
  writeFileSync(BOUNDS_FILE, `${JSON.stringify(bounds, null, 1)}\n`);
  console.log(`sal:places: wrote ${BOUNDS_FILE} (${bounds.performances} performances, ${bounds.steps} steps). A higher mesh first:`);
  for (const [name, b] of Object.entries(bounds.meshes).sort((x, y) => y[1].yMaxM - x[1].yMaxM))
    console.log(`   ${name}: ${b.yMinM} to ${b.yMaxM} m (highest in ${b.highestAt}); ${b.points} points; ${b.ball ? `ball of ${b.ball.radiusM} m, culling on` : b.skinned ? "under the chest: never culled" : "not skinned: three.js's own ball"}`);
  if (!process.argv.includes("--hands")) return;
  const man = await joinFromDisk("film");
  seatSal(man, config);
  const world = emptyWorld(config, 1);
  const still = stillFace(world);
  const felt = config.seat.tableHeightM;
  const rim = config.seat.tableDiameterM / 2;
  console.log(`2. A HAND LOW OVER THE TABLE: a hold point less than ${NEAR_M} m above the felt (y ${felt}) and within ${rim} m of the table's middle on the plan.`);
  let some = 0;
  const names = [...man.names];
  for (const name of names) {
    const steps = man.clips.get(name)!.steps;
    const low = { L: 0, R: 0 };
    for (let step = 0; step < steps; step++) {
      man.drawAt(world, 0, { play: { name, step }, face: still });
      for (const side of ["L", "R"] as const) {
        const p = at(man.body.holds[side]);
        if (p.y < felt + NEAR_M && Math.hypot(p.x, p.z) < rim) low[side] += 1;
      }
    }
    if (low.L + low.R === 0) continue;
    some += 1;
    console.log(`   ${name}: left ${low.L} of ${steps} steps, right ${low.R} of ${steps}`);
  }
  console.log(`   ${some} of ${names.length} performances have such a step; ${names.length - some} have none.`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) void main();
