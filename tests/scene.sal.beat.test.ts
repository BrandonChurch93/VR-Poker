// THE SHOULDER BEAT OF A LAUGH ON THE BUILT SAL (src/scenes/sal/built/man.ts, step 5; the lead, Dec 2, 2026,
// 3:04 PM MT; kit/14-FACES.md line 64: "Each pulse is a small jaw, cheek and shoulder beat."). Node, three.js, no drawing.
// The number is the body's (its key `laughBeat`), read by its name into beat.json by `npm run sal:played`; the
// scene adds none. With no beat the bones are the row's to the digit; in a laugh each bone named turns about its
// own X axis by face.breath.beat x the body's degrees x the bone's share and no other bone is touched.
// The built files are not in the repo: with none on this machine the tests are SKIPPED, and a skip is not a pass.
// Nothing here says how a laugh looks.
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { BEAT, seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { beatText } from "../src/scenes/sal/built/played.tool";
import { beatOnDisk, boneNumbers, builtOnDisk, joinFromDisk, lineOnDisk, repoPath } from "../src/scenes/sal/built/testing";

const there = builtOnDisk("film");
const built = it.skipIf(!there);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const DEG = 180 / Math.PI;
const HOME = "sal.action.idle-at-the-table.1";
/**
 * THE FIVE LAUGHING ROWS of the body's file (the rows whose fixed shoulder pulses the body's builder took out), each
 * with the row of the script it is played under HERE. The two acts are played under their own lines. The three
 * laughs have no line of their own: they are played here under F1.01, Sal's "a short laugh through the nose".
 */
const ROWS: readonly { row: string; line: string }[] = [
  { row: "sal.action.laugh.1", line: "F1.01" },
  { row: "sal.action.laugh.2", line: "F1.01" },
  { row: "sal.action.laugh.3", line: "F1.01" },
  { row: "sal.act.D2.10.1", line: "D2.10" },
  { row: "sal.act.D2.38.1", line: "D2.38" },
];
const T0 = 6000;
/** A world in which he says this row of the script from tick T0. */
const saying = (id: string): World => {
  const p = lineOnDisk(id)!;
  const world = emptyWorld(config, config.seed);
  const s = world.men.Sal;
  s.lineId = id;
  s.lastLineId = id;
  s.lineSince = T0;
  s.lineUntil = T0 + Math.ceil(((p.frames - 1) * config.clock.tickHz) / p.hz) + 1;
  world.talk.speaking = [{ lineId: id, speaker: "Sal", what: "line", startTick: T0, endTick: s.lineUntil, cutTick: null, momentId: null }];
  return world;
};
/** A face that moves nothing, with this beat. */
const faceWith = (beat: number): Face => {
  const face = structuredClone(faceAt({ man: "Sal", world: emptyWorld(config, 1), tick: 0, config }));
  face.head = { yaw: 0, pitch: 0, roll: 0 };
  face.shoulders = { yaw: 0 };
  face.breath = { chest: 0, depth: 1, beat };
  return face;
};
const placeOf = (man: BuiltSal, name: string): THREE.Vector3 => man.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());
/** The turn that takes a bone of man `b` to the same bone of man `a`, in the bone's own axes: [x, y, z, w]. */
const between = (a: BuiltSal, b: BuiltSal, name: string): THREE.Quaternion => b.root.getObjectByName(name)!.quaternion.clone().normalize().invert().multiply(a.root.getObjectByName(name)!.quaternion.clone().normalize());
/** Its angle, degrees (signed about the bone's own X). */
const turnBetween = (a: BuiltSal, b: BuiltSal, name: string): number => {
  const q = between(a, b, name);
  return 2 * Math.atan2(Math.hypot(q.x, q.y, q.z) * Math.sign(q.x || 1), q.w) * DEG;
};
const mm = (m: number): string => `${(m * 1000).toFixed(2)} mm`;

describe("the built Sal: the shoulder beat of a laugh", () => {
  /** The same man twice: with the beat as the files on disk give it, and with none. */
  let on: BuiltSal;
  let off: BuiltSal;
  beforeAll(async () => {
    if (!there) return;
    on = await joinFromDisk("film");
    off = await joinFromDisk("film", { beat: null });
    seatSal(on, config);
    seatSal(off, config);
  }, 120_000);

  it("beat.json holds the body's two bones and a turn above 0, and is what the body's files on this machine give where they hold `laughBeat`", () => {
    expect(BEAT.shoulderTurnDegAtBeat1, "the turn at beat 1, degrees").toBeGreaterThan(0);
    expect(Object.keys(BEAT.bones).sort(), "the bones that take the beat").toEqual(["shoulder_L", "shoulder_R"]);
    const disk = there ? beatOnDisk("film") : null;
    const file = repoPath("src", "scenes", "sal", "built", "beat.json");
    expect(existsSync(file), "beat.json is in the folder").toBe(true);
    if (disk) expect(readFileSync(file, "utf8"), "beat.json against the files on disk; run npm run sal:played").toBe(beatText(disk));
    console.log(disk ? `MEASURED beat.json is what the files on disk give: ${disk.beat.shoulderTurnDegAtBeat1} degrees at beat 1, bones ${JSON.stringify(disk.beat.bones)}, read from ${disk.from}` : "NOT CHECKED against the body's files: no laughBeat on this machine (not in the record, no body.json beside the body's file)");
  });

  built("with no laugh every bone is the row's to the digit: every performance at every step, face.breath.beat 0", () => {
    const still = faceWith(0);
    const world = emptyWorld(config, 1);
    let steps = 0;
    const faults: string[] = [];
    for (const [name, clip] of on.clips) {
      for (let step = 0; step < clip.steps; step++) {
        on.drawAt(world, 0, { play: { name, step }, face: still });
        off.drawAt(world, 0, { play: { name, step }, face: still });
        const a = boneNumbers(on);
        const b = boneNumbers(off);
        steps += 1;
        if (a.some((x, i) => x !== b[i]) && faults.length < 5) faults.push(`${name} step ${step}`);
      }
    }
    expect(faults, "steps where a bone is not the row's own").toEqual([]);
    console.log(`MEASURED ${on.clips.size} performances, ${steps} steps, beat 0: every number of every bone equal to the man with no beat laid on`);
  });

  built("a line with no beat in it (D2.38 under act D2.38): every bone the row's to the digit at every tick", () => {
    const world = saying("D2.38");
    const steps = on.clips.get("sal.act.D2.38.1")!.steps;
    let most = 0;
    let differ = 0;
    for (let t = T0; t < T0 + steps * K; t++) {
      world.tick = t;
      const play = { name: "sal.act.D2.38.1", step: Math.floor((t - T0) / K) };
      const shown = on.drawAt(world, t, { play });
      off.drawAt(world, t, { play });
      most = Math.max(most, shown.face.breath.beat);
      const b = boneNumbers(off);
      if (boneNumbers(on).some((x, i) => x !== b[i])) differ += 1;
    }
    expect(most, "the largest face.breath.beat under D2.38").toBe(0);
    expect(differ, "ticks where a bone differs").toBe(0);
    console.log(`MEASURED act D2.38 under its own line D2.38, ${steps * K} ticks: face.breath.beat is 0 at every tick (the row's face file holds no accent of the kind beat), so no bone differs`);
  });

  built("at beat 1 each shoulder bone is turned by the body's degrees about its own X axis; the joint at its far end goes up by the chord of that turn", () => {
    const world = emptyWorld(config, 1);
    on.drawAt(world, 0, { play: { name: HOME, step: 0 }, face: faceWith(1) });
    off.drawAt(world, 0, { play: { name: HOME, step: 0 }, face: faceWith(1) });
    for (const side of ["L", "R"]) {
      const share = BEAT.bones[`shoulder_${side}`]!;
      const turn = turnBetween(on, off, `shoulder_${side}`);
      expect(turn, `shoulder_${side}: the turn, degrees`).toBeCloseTo(BEAT.shoulderTurnDegAtBeat1 * share, 6);
      // about its own X: the turn has no part about the bone's own Y or Z
      const q = between(on, off, `shoulder_${side}`);
      expect(Math.hypot(q.y, q.z), `shoulder_${side}: the turn's part about its own Y and Z`).toBeLessThan(1e-9);
      const bone = placeOf(off, `shoulder_${side}`).distanceTo(placeOf(off, `upper_arm_${side}`));
      const joint = placeOf(on, `upper_arm_${side}`);
      const before = placeOf(off, `upper_arm_${side}`);
      const moved = joint.distanceTo(before);
      expect(moved, `upper_arm_${side}: how far the joint moved`).toBeCloseTo(2 * bone * Math.sin((BEAT.shoulderTurnDegAtBeat1 * share) / DEG / 2), 6);
      expect(joint.y - before.y, `upper_arm_${side}: the joint goes up`).toBeGreaterThan(0);
      console.log(`MEASURED shoulder_${side} at beat 1 in the home pose: turned ${turn.toFixed(4)} degrees; the bone is ${bone.toFixed(4)} m; its far end (upper_arm_${side}) moved ${mm(moved)}, of it ${mm(joint.y - before.y)} up; the wrist hand_${side} moved ${mm(placeOf(on, `hand_${side}`).distanceTo(placeOf(off, `hand_${side}`)))}. STATED by the body (beat.json, shoulderRiseAtBeat1M): the joint rises 27.1 mm at beat 1`);
    }
  });

  built("in a laugh (D2.10 under act D2.10): at every tick each shoulder bone is turned by face.breath.beat x the body's degrees, and no other bone differs", () => {
    const world = saying("D2.10");
    const row = "sal.act.D2.10.1";
    const steps = on.clips.get(row)!.steps;
    const names = on.bones.map((b) => b.name);
    let most = 0;
    let last = 0;
    let jump = 0;
    let at = -1;
    let ticks = 0;
    const faults: string[] = [];
    for (let t = T0; t < T0 + steps * K; t++) {
      world.tick = t;
      const play = { name: row, step: Math.floor((t - T0) / K) };
      const shown = on.drawAt(world, t, { play });
      off.drawAt(world, t, { play });
      const beat = shown.face.breath.beat;
      if (beat > 0) ticks += 1;
      most = Math.max(most, beat);
      if (Math.abs(beat - last) > jump) [jump, at] = [Math.abs(beat - last), t - T0];
      last = beat;
      for (const side of ["L", "R"]) {
        const want = beat * BEAT.shoulderTurnDegAtBeat1 * BEAT.bones[`shoulder_${side}`]!;
        if (Math.abs(turnBetween(on, off, `shoulder_${side}`) - want) > 1e-6 && faults.length < 5) faults.push(`tick ${t - T0}: shoulder_${side} is turned ${turnBetween(on, off, `shoulder_${side}`)} degrees, the beat asks ${want}`);
      }
      const a = boneNumbers(on);
      const b = boneNumbers(off);
      for (let i = 0; i < names.length; i++) {
        if (names[i] === "shoulder_L" || names[i] === "shoulder_R") continue;
        for (let n = 0; n < 7; n++) if (a[i * 7 + n] !== b[i * 7 + n] && faults.length < 5) faults.push(`tick ${t - T0}: bone ${names[i]} differs`);
      }
    }
    expect(faults).toEqual([]);
    expect(most, "the largest face.breath.beat under D2.10").toBeGreaterThan(0);
    expect(jump * BEAT.shoulderTurnDegAtBeat1, "the largest turn in one tick is no more than the whole beat").toBeLessThanOrEqual(BEAT.shoulderTurnDegAtBeat1);
    console.log(`MEASURED act D2.10 under its own line D2.10, ${steps * K} ticks, the face on its steps: face.breath.beat above 0 on ${ticks} ticks, largest ${most.toFixed(4)}; THE LARGEST TURN OF A SHOULDER BONE IN ONE TICK ${(jump * BEAT.shoulderTurnDegAtBeat1).toFixed(3)} degrees (beat changed by ${jump.toFixed(4)} at tick ${at} of the line)`);
  });

  built("the five laughing rows: the largest move of a shoulder's joint in one tick, with no beat and with it (stated, not held)", () => {
    for (const { row, line } of ROWS) {
      const world = saying(line);
      const steps = on.clips.get(row)!.steps;
      const most = { off: 0, offAt: "", on: 0, onAt: "", beat: 0, added: 0, addedAt: "", turn: 0 };
      let before: { on: THREE.Vector3[]; off: THREE.Vector3[]; beat: number } | null = null;
      for (let t = T0; t < T0 + steps * K; t++) {
        world.tick = t;
        const play = { name: row, step: Math.floor((t - T0) / K) };
        const shown = on.drawAt(world, t, { play });
        off.drawAt(world, t, { play });
        const now = { on: [placeOf(on, "upper_arm_L"), placeOf(on, "upper_arm_R")], off: [placeOf(off, "upper_arm_L"), placeOf(off, "upper_arm_R")], beat: shown.face.breath.beat };
        most.beat = Math.max(most.beat, now.beat);
        if (before) {
          most.turn = Math.max(most.turn, Math.abs(now.beat - before.beat) * BEAT.shoulderTurnDegAtBeat1);
          for (let i = 0; i < 2; i++) {
            const where = `tick ${t - T0} (step ${play.step}), his ${i === 0 ? "left" : "right"}`;
            const a = now.on[i]!.distanceTo(before.on[i]!);
            const b = now.off[i]!.distanceTo(before.off[i]!);
            if (a > most.on) [most.on, most.onAt] = [a, where];
            if (b > most.off) [most.off, most.offAt] = [b, where];
            // what the beat alone moved the joint by in this tick: the change of (with - without)
            const d = now.on[i]!.clone().sub(now.off[i]!).sub(before.on[i]!.clone().sub(before.off[i]!)).length();
            if (d > most.added) [most.added, most.addedAt] = [d, where];
          }
        }
        before = now;
      }
      expect(most.on).toBeGreaterThanOrEqual(0);
      console.log(`MEASURED ${row} under ${line}, ${steps} steps: a shoulder's joint moves at most ${mm(most.off)} in one tick with no beat (${most.offAt}) and ${mm(most.on)} with the beat (${most.onAt}); the beat alone moves it at most ${mm(most.added)} in one tick${most.addedAt ? ` (${most.addedAt})` : ""}; largest beat ${most.beat.toFixed(4)}, largest turn in one tick ${most.turn.toFixed(3)} degrees`);
    }
  });
});
