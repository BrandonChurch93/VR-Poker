// THE BUILT SAL, JOINED, BY NUMBERS (src/scenes/sal/built/man.ts). Node, three.js, no drawing, as
// tests/faces.body.sal.test.ts does: his body's file and his head's file as their builders make them
// (out/work/sal/ and out/work/look/ict_facekit/; FACES_BODY_DIR and FACES_HEAD_DIR name other folders),
// joined as the game joins them and played from world.men.Sal of a real night of the men.
// The files are not in the repo. With none on this machine every test but the first is SKIPPED and the
// first says so by name. A skip is not a pass: build them first (src/scenes/sal/built/HANDOVER.md).
import { createHash } from "node:crypto";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { BODY_PARTS, moveOwnThing } from "../src/faces/body";
import { faceAt } from "../src/faces/face";
import { curveAt } from "../src/faces/performance";
import type { Face } from "../src/faces/types";
import { BREATH_M, LOOK_STILL, lookWeight, seatSal, type BuiltSal, type Shown } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { boneNumbers, builtOnDisk, builtPaths, joinFromDisk, lineOnDisk } from "../src/scenes/sal/built/testing";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const there = builtOnDisk("film");
const built = it.skipIf(!there);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const FACE_K = config.clock.tickHz / config.faces.stepHz;
const TICKS = 60 * 240;
const ORDER = ["action", "faceAt", "applyFace", "applyBody", "shoulders", "breath", "beat"];
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => `${(m * 1000).toFixed(2)} mm`;

interface Night {
  man: BuiltSal;
  /** sha256 of every bone's numbers, one for each tick drawn. */
  frames: string[];
  ticks: number[];
  /** sha256 over all of them. */
  sha: string;
  shown: Pick<Shown, "now" | "cigar" | "order">[];
  tips: [number, number, number][];
  /** A sibling of his in the scene, and the world's own words, before and after: nothing of theirs may change. */
  othersBefore: string;
  othersAfter: string;
  worldFaults: string[];
}
const othersOf = (scene: THREE.Scene, man: BuiltSal): string => {
  const out: string[] = [];
  scene.traverse((o) => {
    let p: THREE.Object3D | null = o;
    while (p && p !== man.root) p = p.parent;
    if (p === man.root && o !== man.root) return;
    // his root is placed by seatSal and by nobody after
    out.push(`${o.name}|${o.position.toArray().join(",")}|${o.quaternion.toArray().join(",")}|${o.scale.toArray().join(",")}|${o.children.length}|${o.visible}`);
  });
  return out.join("\n");
};
const playNight = async (seed: number): Promise<Night> => {
  const man = await joinFromDisk("film");
  seatSal(man, config);
  const scene = new THREE.Scene();
  const other = new THREE.Group();
  other.name = "another man";
  const bone = new THREE.Bone();
  bone.name = "head"; // the same name as a bone of his: it is not his
  bone.position.set(1, 2, 3);
  other.add(bone, new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()));
  scene.add(other, man.root);
  const tip = cigarTipOf(man.head)!;
  const night: Night = { man, frames: [], ticks: [], sha: "", shown: [], tips: [], othersBefore: othersOf(scene, man), othersAfter: "", worldFaults: [] };
  const all = createHash("sha256");
  playMenNight({
    seed,
    maxTicks: TICKS,
    each: (world) => {
      const sample = world.tick % 997 === 0;
      const before = sample ? JSON.stringify(world) : "";
      const shown = man.drawAt(world, world.tick);
      if (sample && JSON.stringify(world) !== before) night.worldFaults.push(`tick ${world.tick}: the world was written while he was drawn`);
      const numbers = Float64Array.from(boneNumbers(man));
      const bytes = new Uint8Array(numbers.buffer);
      night.frames.push(createHash("sha256").update(bytes).digest("hex"));
      all.update(bytes);
      night.ticks.push(world.tick);
      night.shown.push({ now: shown.now, cigar: shown.cigar, order: shown.order });
      night.tips.push(cigarTipNow(man.head, tip));
    },
  });
  night.sha = all.digest("hex");
  night.othersAfter = othersOf(scene, man);
  return night;
};

/** A face that moves nothing: the player's own at rest, with the look, the breath and the shapes at 0. */
const stillFace = (): Face => {
  const face = structuredClone(faceAt({ man: "Sal", world: emptyWorld(config, 1), tick: 0, config }));
  face.head = { yaw: 0, pitch: 0, roll: 0 };
  face.shoulders = { yaw: 0 };
  face.breath = { ...face.breath, chest: 0 };
  return face;
};
const worldPlace = (o: THREE.Object3D): [number, number, number] => {
  const v = o.getWorldPosition(new THREE.Vector3());
  return [v.x, v.y, v.z];
};
const forwardOf = (o: THREE.Object3D): THREE.Vector3 => new THREE.Vector3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));

describe("the built Sal, joined: his body's file, his head's file and the face player", () => {
  let a: Night;
  let b: Night;
  beforeAll(async () => {
    if (!there) return;
    a = await playNight(config.seed);
    b = await playNight(config.seed);
  }, 240_000);

  it(there ? "the built files are on this machine: every test below runs on them" : `NO BUILT FILE of Sal at ${builtPaths("film").body} and ${builtPaths("film").head}: every test below is SKIPPED, and a skip is not a pass`, () => {
    console.log(there ? `MEASURED on ${builtPaths("film").body} and ${builtPaths("film").head}` : "SKIPPED: no built file of Sal on this machine");
    expect(true).toBe(true);
  });

  built("the five names of the contract are found on the joined man, in the film files and in the rough ones, and his head hangs on the mount", async () => {
    for (const set of ["film", "rough"] as const) {
      if (!builtOnDisk(set)) throw new Error(`the ${set} files are not on this machine`);
      const man = set === "film" ? a.man : await joinFromDisk(set);
      const names = [BODY_PARTS.neck, BODY_PARTS.head, `sal${BODY_PARTS.mount}`, `sal${BODY_PARTS.holdLeft}`, `sal${BODY_PARTS.holdRight}`];
      for (const name of names) {
        let found = 0;
        man.root.traverse((o) => void (o.name === name && !(o as THREE.Mesh).isMesh && (found += 1)));
        expect(found, `${set}: ${name}`).toBe(1);
      }
      expect(man.body.neck.name).toBe("neck");
      expect(man.body.head.name).toBe("head");
      expect(man.body.mount.name).toBe("sal_head_mount");
      expect(man.body.holds.L.name).toBe("sal_hold_L");
      expect(man.body.holds.R.name).toBe("sal_hold_R");
      expect(man.head.root.parent).toBe(man.body.mount);
      expect(man.names.size).toBeGreaterThan(0);
      console.log(`MEASURED ${set}: the five names found once each; ${man.names.size} performances; ${man.bones.length} bones; ${man.head.names.length} face shapes`);
    }
  });

  built("the pose is the same, number for number, on every tick between two puppet steps, through a night of the men", () => {
    const faults: string[] = [];
    let changes = 0;
    for (let i = 1; i < a.frames.length; i++) {
      if (a.frames[i] === a.frames[i - 1]) continue;
      changes += 1;
      if (a.ticks[i]! % K !== 0 && faults.length < 5) faults.push(`tick ${a.ticks[i]}: the pose changed between two puppet steps (${a.shown[i]!.now.name} step ${a.shown[i]!.now.step})`);
    }
    console.log(`MEASURED ${a.frames.length} ticks drawn, ${changes} changes of pose, every one on a tick that ${K} divides (puppet step ${config.clock.puppetStepHz} a second, face step ${config.faces.stepHz} a second = ${FACE_K} ticks)`);
    expect(faults).toEqual([]);
    expect(changes).toBeGreaterThan(1000);
    // and he does act: more than the home pose is shown
    expect(new Set(a.shown.filter((s) => s.now.as === "PLAYS").map((s) => s.now.name)).size).toBeGreaterThan(10);
  });

  built("the same seed and the same ticks give the same bone numbers: one sha256 over every bone of every tick, twice", () => {
    console.log(`MEASURED sha256 over ${a.man.bones.length} bones x 7 numbers x ${a.frames.length} ticks, seed ${config.seed}: ${a.sha} and ${b.sha}`);
    expect(a.frames.length).toBe(TICKS);
    expect(b.sha).toBe(a.sha);
  });

  built("on every frame the action writes first, then faceAt, applyFace, applyBody, the shoulders and the breath; the cigar moves only before the action", () => {
    const faults: string[] = [];
    let moves = 0;
    for (let i = 0; i < a.shown.length; i++) {
      const order = a.shown[i]!.order;
      const rest = order[0]!.startsWith("cigar to ") ? order.slice(1) : order;
      if (rest.length !== order.length) moves += 1;
      if (rest.join() !== ORDER.join() && faults.length < 5) faults.push(`tick ${a.ticks[i]}: ${order.join(", ")}`);
    }
    console.log(`MEASURED ${a.shown.length} frames in the order ${ORDER.join(", ")}; the cigar changed place ${moves} times`);
    expect(faults).toEqual([]);
  });

  built("applyBody's turn of the head lies on top of the action's pose: it is not written over, and the action's own pose of every other bone is not changed by it", () => {
    const man = a.man;
    const world = emptyWorld(config, 1);
    const still = stillFace();
    const name = "sal.action.shuffle.1";
    man.drawAt(world, 0, { play: { name, step: 7 }, face: still });
    const before = boneNumbers(man);
    const was = forwardOf(man.body.head);
    const turned = structuredClone(still);
    turned.head.yaw = 0.3;
    man.drawAt(world, 0, { play: { name, step: 7 }, face: turned });
    const after = boneNumbers(man);
    const now = forwardOf(man.body.head);
    // the head is turned about his own up by 0.3: seen from above, the forward's heading moves by 0.3
    const heading = (v: THREE.Vector3): number => Math.atan2(v.x, v.z);
    const gone = Math.abs(heading(now) - heading(was));
    const moved = man.bones.filter((_, i) => after.slice(i * 7, i * 7 + 7).some((n, j) => Math.abs(n - before[i * 7 + j]!) > 1e-12)).map((o) => o.name);
    console.log(`MEASURED a head turn of 0.3 rad asked: the bone head's heading moved ${gone.toFixed(4)} rad; bones whose numbers changed: ${moved.join(", ")}`);
    expect(moved.sort()).toEqual(["head", "neck"]);
    expect(gone).toBeGreaterThan(0.25);
    expect(gone).toBeLessThan(0.35);
  });

  built("no build-up: five frames of one tick give the same numbers, and so does the tick drawn after other ticks and after another night's frame", () => {
    const man = a.man;
    let kept: World | null = null;
    let checked = 0;
    const faults: string[] = [];
    playMenNight({
      seed: config.seed,
      maxTicks: 4400,
      each: (world) => {
        // a tick with the cigar in his hand (idle 2 runs from 4284), one with a line of his, one at rest
        if (world.tick === 900) kept = structuredClone(world) as World;
        const said = world.men.Sal.lineId !== null && world.tick % 211 === 0;
        if (world.tick !== 4300 && world.tick !== 1500 && !said) return;
        const five: string[] = [];
        for (let i = 0; i < 5; i++) {
          const shown = man.drawAt(world, world.tick);
          five.push(JSON.stringify(boneNumbers(man)) + JSON.stringify(cigarTipNow(man.head, cigarTipOf(man.head)!)) + JSON.stringify(shown.face.shapes));
          // between two of them: another tick of this night, then an old world
          if (i === 1) man.drawAt(world, world.tick - 37);
          if (i === 2 && kept) man.drawAt(kept, kept.tick);
          if (i === 3) man.drawAt(world, world.tick + 400);
        }
        checked += 1;
        if (new Set(five).size !== 1) faults.push(`tick ${world.tick}: the five frames differ`);
      },
    });
    console.log(`MEASURED ${checked} ticks drawn five times each, with other ticks drawn in between: ${faults.length} differ`);
    expect(checked).toBeGreaterThan(3);
    expect(faults).toEqual([]);
  });

  built("the breath and the shoulders lie on top with no build-up: the chest rises by face.breath and turns by face.shoulders.yaw, the same on the fifth frame as on the first", () => {
    const man = a.man;
    const world = emptyWorld(config, 1);
    const still = stillFace();
    const play = { name: "sal.action.idle-at-the-table.1", step: 0 };
    man.drawAt(world, 0, { play, face: still });
    const chest = man.root.getObjectByName("chest")!;
    const chest0 = worldPlace(chest);
    const hand0 = worldPlace(man.body.holds.R);
    const head0 = forwardOf(man.body.head);
    const breath = structuredClone(still);
    breath.breath = { ...breath.breath, chest: 1, depth: 1 };
    const rises: number[] = [];
    for (let i = 0; i < 5; i++) {
      man.drawAt(world, 0, { play, face: breath });
      rises.push(worldPlace(chest)[1] - chest0[1]);
    }
    const turn = structuredClone(still);
    turn.shoulders.yaw = (20 * Math.PI) / 180;
    const hands: number[] = [];
    const heads: number[] = [];
    for (let i = 0; i < 5; i++) {
      man.drawAt(world, 0, { play, face: turn });
      hands.push(dist(worldPlace(man.body.holds.R), hand0));
      heads.push((forwardOf(man.body.head).angleTo(head0) * 180) / Math.PI);
    }
    console.log(`MEASURED a full breath in (chest 1, depth 1) lifts the chest ${mm(rises[0]!)} (BREATH_M ${BREATH_M}); a shoulder turn of 20 degrees moves the right hand's hold ${mm(hands[0]!)} and turns the head ${heads[0]!.toFixed(2)} degrees; the five frames: ${new Set(rises).size} and ${new Set(hands).size} different numbers`);
    expect(new Set(rises).size).toBe(1);
    expect(new Set(hands).size).toBe(1);
    expect(new Set(heads).size).toBe(1);
    expect(rises[0]!).toBeCloseTo(BREATH_M, 9);
    expect(heads[0]!).toBeGreaterThan(19);
    expect(heads[0]!).toBeLessThan(21);
  });

  built("a line that is cut leaves the face at rest within one step: the row's own last frame is on the head's skin at the next step, at every start", () => {
    const man = a.man;
    const p = lineOnDisk("D1.79")!;
    expect(p, "public/faces/D1.79.json").not.toBeNull();
    const at = (name: string, frame: number): number => curveAt(p, name, frame) ?? 0;
    let widest = 0;
    for (let f = 1; f < p.frames; f++) if (at("jawOpen", f) > at("jawOpen", widest)) widest = f;
    const last = p.frames - 1;
    const skinOf = (name: string): number => Math.max(...man.head.skins.filter((s) => s.at[name] !== undefined).map((s) => s.mesh.morphTargetInfluences![s.at[name]!]!));
    const faults: string[] = [];
    let open = 0;
    for (let start = 40; start < 40 + FACE_K; start++) {
      const world = emptyWorld(config, 3);
      const s = world.men.Sal;
      s.lookPoint = [0, 1.2, 2];
      s.lookFromPoint = [0, 1.2, 2];
      s.lineId = p.id;
      s.lastLineId = p.id;
      s.lineSince = start;
      s.lineUntil = start + Math.ceil(((p.frames - 1) * config.clock.tickHz) / p.hz) + 1;
      const cutTick = start + Math.round((widest * config.clock.tickHz) / p.hz);
      man.drawAt(world, cutTick);
      open = skinOf("jawOpen");
      // the scene clears the line; the face must be at rest on the first face step at or after that
      s.lineId = null;
      const next = Math.ceil(cutTick / FACE_K) * FACE_K;
      for (let tick = next; tick < next + FACE_K; tick++) {
        const shown = man.drawAt(world, tick);
        if (shown.face.line.frame !== last) faults.push(`start ${start}, tick ${tick}: frame ${shown.face.line.frame} (${shown.face.line.state}), not the last frame ${last}`);
        else if (Math.abs(skinOf("jawOpen") - at("jawOpen", last)) > 1e-6) faults.push(`start ${start}, tick ${tick}: the skin's jawOpen is ${skinOf("jawOpen")}, the last frame's is ${at("jawOpen", last)}`);
      }
    }
    console.log(`MEASURED D1.79 cut at its widest jaw (frame ${widest} of ${p.frames}, jawOpen ${at("jawOpen", widest).toFixed(3)}; on the skin ${open.toFixed(3)}) at ${FACE_K} starts: at the next face step the skin's jawOpen is the last frame's ${at("jawOpen", last).toFixed(3)}; ${faults.length} faults`);
    expect(faults).toEqual([]);
    expect(open).toBeGreaterThan(at("jawOpen", last) + 0.05);
    expect(at("jawOpen", last)).toBeLessThanOrEqual(at("jawOpen", 0) + 1 / 255);
  });

  built("nothing but his own nodes is touched: another group in the scene (with a bone of the same name) and the world are as they were after the night", () => {
    expect(a.othersAfter).toBe(a.othersBefore);
    expect(a.othersBefore).toContain("another man");
    expect(a.worldFaults).toEqual([]);
    // every bone he writes, his head and his cigar hang under his own root
    const under = (o: THREE.Object3D): boolean => {
      let p: THREE.Object3D | null = o;
      while (p && p !== a.man.root) p = p.parent;
      return p === a.man.root;
    };
    expect(a.man.bones.every(under)).toBe(true);
    expect(under(a.man.head.root)).toBe(true);
    expect(under(a.man.head.own!.node)).toBe(true);
  });

  built("MEASURED (UNKNOWN in src/faces/HANDOVER.md, section 7): after mountHead on the joined man the head file's +z is the man's forward", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    man.pose("", 0); // the body file's rest pose: no performance
    man.root.updateMatrixWorld(true);
    const forward = forwardOf(man.root);
    const degrees = (forwardOf(man.head.root).angleTo(forward) * 180) / Math.PI;
    const skin = man.head.skins[0]!.mesh;
    skin.geometry.computeBoundingBox();
    const middle = skin.localToWorld(skin.geometry.boundingBox!.getCenter(new THREE.Vector3()));
    const eyes = man.head.eyes.left!.getWorldPosition(new THREE.Vector3()).add(man.head.eyes.right!.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
    const ahead = eyes.sub(middle).dot(forward);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(man.head.root.getWorldQuaternion(new THREE.Quaternion())).y;
    man.pose("sal.action.idle-at-the-table.1", 0);
    man.root.updateMatrixWorld(true);
    const home = (forwardOf(man.head.root).angleTo(forward) * 180) / Math.PI;
    console.log(`MEASURED at the body's rest pose, seated in the room: the head file's +z is ${degrees.toFixed(6)} degrees off the man's forward; its +y is ${up.toFixed(6)} of the room's up; the point between his eyes is ${mm(ahead)} ahead of the middle of the head's skin, along his forward. At the home pose (idle 1, step 0) the head file's +z is ${home.toFixed(2)} degrees off his forward (the pose's own lean).`);
    expect(degrees).toBeLessThan(0.01);
    expect(up).toBeGreaterThan(0.9999);
    expect(ahead).toBeGreaterThan(0.02);
  });

  built("MEASURED (UNKNOWN in src/faces/HANDOVER.md, section 7): the cigar does not jump at moveOwnThing, into the hand; what it moves from frame to frame at the two changes is stated", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const tip = cigarTipOf(man.head)!;
    // the steps come from the record beside the body file on this machine, not from a number kept here
    expect(Object.keys(man.cigar).length, "performances whose record names the steps the cigar leaves and comes back").toBeGreaterThan(0);
    const [name, steps] = Object.entries(man.cigar)[0]!;
    // 1. moveOwnThing itself, in one pose: the tip before and after the call
    man.pose(name, steps.out);
    man.root.updateMatrixWorld(true);
    const before = cigarTipNow(man.head, tip);
    moveOwnThing(man.body, man.head, steps.hand);
    man.root.updateMatrixWorld(true);
    const inHand = dist(cigarTipNow(man.head, tip), before);
    // and back: from the hand at the step it goes back, to the mouth
    man.pose(name, steps.back);
    man.root.updateMatrixWorld(true);
    const held = cigarTipNow(man.head, tip);
    moveOwnThing(man.body, man.head, "head");
    man.root.updateMatrixWorld(true);
    const backJump = dist(cigarTipNow(man.head, tip), held);
    // 2. from frame to frame, with a face that moves nothing: the step before and the step of each change
    const world = emptyWorld(config, 1);
    const still = stillFace();
    const tipAt = (step: number): [number, number, number] => (man.drawAt(world, 0, { play: { name, step }, face: still }), cigarTipNow(man.head, tip));
    const out = dist(tipAt(steps.out - 1), tipAt(steps.out));
    const back = dist(tipAt(steps.back - 1), tipAt(steps.back));
    let most = 0;
    let mostAt = 0;
    for (let step = 1; step < steps.steps; step++) {
      if (step === steps.out || step === steps.back) continue;
      const d = dist(tipAt(step - 1), tipAt(step));
      if (d > most) [most, mostAt] = [d, step];
    }
    // 3. in the night, with the live face: the frame before and the frame of each change
    const live: string[] = [];
    for (let i = 1; i < a.shown.length; i++) if (a.shown[i]!.cigar !== a.shown[i - 1]!.cigar) live.push(`tick ${a.ticks[i]} to ${a.shown[i]!.cigar}: ${mm(dist(a.tips[i]!, a.tips[i - 1]!))}`);
    console.log(
      `MEASURED ${name} (${steps.hand} hand, out at step ${steps.out}, back at step ${steps.back}): the cigar's tip moves ${mm(inHand)} at moveOwnThing into the hand, in one pose; ${mm(backJump)} at moveOwnThing back to the mouth, in the pose of step ${steps.back}. ` +
        `From frame to frame with a still face: ${mm(out)} from step ${steps.out - 1} to ${steps.out}, ${mm(back)} from step ${steps.back - 1} to ${steps.back}; the most between two other steps is ${mm(most)} (into step ${mostAt}). In the night, with the live face: ${live.join("; ")}`,
    );
    expect(inHand).toBeLessThan(1e-6);
    expect(live.length).toBeGreaterThan(0);
    // 4. EVERY ROW of the record that moves the cigar (the key `cigar`): the same numbers, a worse one first.
    // "the take adds" and "the return adds" are moveOwnThing's own jump in one pose. "the head's own travel" is
    // what the tip moves between the two steps with the cigar left in his mouth: the performance's move, not a jump.
    const all: string[] = [];
    for (const [rowName, row] of Object.entries(man.cigar)) {
      const mouthTip = (step: number): [number, number, number] => {
        moveOwnThing(man.body, man.head, "head");
        man.pose(rowName, step);
        man.root.updateMatrixWorld(true);
        return cigarTipNow(man.head, tip);
      };
      const travelOut = dist(mouthTip(row.out - 1), mouthTip(row.out));
      const travelBack = dist(mouthTip(row.back - 1), mouthTip(row.back));
      man.pose(rowName, row.out);
      man.root.updateMatrixWorld(true);
      const t0 = cigarTipNow(man.head, tip);
      moveOwnThing(man.body, man.head, row.hand);
      man.root.updateMatrixWorld(true);
      const takeAdds = dist(cigarTipNow(man.head, tip), t0);
      man.pose(rowName, row.back);
      man.root.updateMatrixWorld(true);
      const t1 = cigarTipNow(man.head, tip);
      moveOwnThing(man.body, man.head, "head");
      man.root.updateMatrixWorld(true);
      const returnAdds = dist(cigarTipNow(man.head, tip), t1);
      const at = (step: number): [number, number, number] => (man.drawAt(world, 0, { play: { name: rowName, step }, face: still }), cigarTipNow(man.head, tip));
      const frameOut = dist(at(row.out - 1), at(row.out));
      const frameBack = dist(at(row.back - 1), at(row.back));
      all.push({ worst: Math.max(returnAdds, frameBack, frameOut), text: `${rowName} (hand ${row.hand}, out ${row.out}, back ${row.back}): the return adds ${mm(returnAdds)}; frame ${row.back - 1} to ${row.back} ${mm(frameBack)} (the head's own travel there ${mm(travelBack)}); the take adds ${mm(takeAdds)}; frame ${row.out - 1} to ${row.out} ${mm(frameOut)} (the head's own travel there ${mm(travelOut)})` } as never);
      expect(takeAdds, `${rowName}: moveOwnThing into the hand, in one pose`).toBeLessThan(1e-6);
    }
    const sorted = (all as unknown as { worst: number; text: string }[]).sort((x, y) => y.worst - x.worst);
    console.log(`MEASURED the cigar at each take and return, ${sorted.length} rows, a worse one first: ${sorted.map((r) => r.text).join(" | ")}`);
  });

  built("the look is held still while his hand is at his mouth: with the head turned its widest the cigar's tip moves no more at the take and at the return than it does with a still face, and at the take under 2 mm", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const tip = cigarTipOf(man.head)!;
    expect(Object.keys(man.cigar).length).toBeGreaterThan(0);
    const world = emptyWorld(config, 1);
    const wide = stillFace();
    // the widest turn the look can ask of the head: the config's own number, to his left and down
    const max = config.faces.live.headMaxDegrees;
    wide.head = { yaw: (max.yaw * Math.PI) / 180, pitch: (max.down * Math.PI) / 180, roll: 0 };
    const still = stillFace();
    const said: string[] = [];
    for (const [name, steps] of Object.entries(man.cigar)) {
      const at = (face: Face, step: number): { tip: [number, number, number]; look: number; heading: number; eye: number } => {
        const shown = man.drawAt(world, 0, { play: { name, step }, face });
        const f = forwardOf(man.body.head);
        return { tip: cigarTipNow(man.head, tip), look: shown.look, heading: Math.atan2(f.x, f.z), eye: shown.face.eyes.left.yaw };
      };
      // the weight is the step's alone: 0 at the take and the return and one step each side, 1 far from both, never outside 0 to 1
      for (const step of [steps.out - LOOK_STILL.stillSteps, steps.out, steps.out + LOOK_STILL.stillSteps, steps.back - LOOK_STILL.stillSteps, steps.back, steps.back + LOOK_STILL.stillSteps]) expect(lookWeight(step, steps), `step ${step}`).toBe(0);
      for (let step = 0; step < steps.steps; step++) {
        const w = lookWeight(step, steps);
        expect(w).toBeGreaterThanOrEqual(0);
        expect(w).toBeLessThanOrEqual(1);
        // no jump of the weight between two steps: at most one ease step's share
        expect(Math.abs(w - lookWeight(step + 1, steps))).toBeLessThan(1.6 / LOOK_STILL.easeSteps);
        expect(at(wide, step).look).toBe(w);
      }
      const far = steps.out + LOOK_STILL.stillSteps + LOOK_STILL.easeSteps;
      if (far < steps.back - LOOK_STILL.stillSteps - LOOK_STILL.easeSteps) expect(lookWeight(far, steps)).toBe(1);
      // the same step drawn after other steps: the same numbers (no history)
      const once = at(wide, steps.out);
      at(wide, 0);
      at(wide, steps.steps - 1);
      expect(at(wide, steps.out)).toEqual(once);
      // the take and the return, the frame before and the frame of it
      const wideOut = dist(at(wide, steps.out - 1).tip, at(wide, steps.out).tip);
      const stillOut = dist(at(still, steps.out - 1).tip, at(still, steps.out).tip);
      const wideBack = dist(at(wide, steps.back - 1).tip, at(wide, steps.back).tip);
      const stillBack = dist(at(still, steps.back - 1).tip, at(still, steps.back).tip);
      expect(wideOut, "the tip's move from the frame before the take to the frame of the take, the look at its widest").toBeLessThan(0.002);
      expect(Math.abs(wideOut - stillOut), "what the look adds at the take").toBeLessThan(1e-6);
      expect(Math.abs(wideBack - stillBack), "what the look adds at the return").toBeLessThan(1e-6);
      // the head is as the performance leaves it at the take, and the eyes have taken the turn up to their limit
      const taken = at(wide, steps.out);
      const plain = at(still, steps.out);
      expect(Math.abs(taken.heading - plain.heading)).toBeLessThan(1e-9);
      expect(taken.eye).toBeGreaterThan(plain.eye);
      // far from both, the whole turn is on the head
      const farStep = Math.round((steps.out + steps.back) / 2);
      const turned = at(wide, farStep);
      const unturned = at(still, farStep);
      said.push(
        `${name} (out at step ${steps.out}, back at step ${steps.back}), a head turn of ${max.yaw} degrees to the side and ${max.down} down asked: the tip moves ${mm(wideOut)} from step ${steps.out - 1} to ${steps.out} (a still face: ${mm(stillOut)}) and ${mm(wideBack)} from step ${steps.back - 1} to ${steps.back} (a still face: ${mm(stillBack)}, the hand's own travel in the file); at step ${farStep} the weight is ${turned.look.toFixed(3)} and the head's heading is ${(((turned.heading - unturned.heading) * 180) / Math.PI).toFixed(2)} degrees off the still one; at the take the left eye's yaw is ${((taken.eye * 180) / Math.PI).toFixed(2)} degrees (a still face: ${((plain.eye * 180) / Math.PI).toFixed(2)})`,
      );
    }
    console.log(`MEASURED the look held still (stillSteps ${LOOK_STILL.stillSteps}, easeSteps ${LOOK_STILL.easeSteps}): ${said.join("; ")}`);
  });

  built("MEASURED: where the built man's head and mouth are against the places the puppet writes into world.men.Sal", () => {
    const man = a.man;
    let got: string | null = null;
    playMenNight({
      seed: config.seed,
      maxTicks: 620,
      each: (world) => {
        if (world.tick !== 600) return;
        man.drawAt(world, world.tick);
        const s = world.men.Sal;
        const eyes = man.head.eyes.left!.getWorldPosition(new THREE.Vector3()).add(man.head.eyes.right!.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
        const fix = (v: readonly number[]) => v.map((n) => n.toFixed(3)).join(", ");
        got = `tick 600 (${s.action}): the point between the built eyes is at ${fix(eyes.toArray())}; the mount at ${fix(worldPlace(man.body.mount))}; the puppet's head ${s.head ? fix(s.head) : "none"}, its mouth ${s.mouth ? fix(s.mouth) : "none"}; from the puppet's head to the built eyes ${s.head ? mm(dist(eyes.toArray(), s.head)) : "?"}`;
      },
    });
    console.log(`MEASURED ${got}`);
    expect(got).not.toBeNull();
  });
});
