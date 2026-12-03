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
import { BEAT, BEAT_ACROSS, BEAT_FALL_SECONDS, beatFall, beatLaid, CUT_EASE_SECONDS, seatSal, type BeatAcross, type BuiltSal } from "../src/scenes/sal/built/man";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { beatText } from "../src/scenes/sal/built/played.tool";
import { beatOnDisk, boneNumbers, builtOnDisk, joinFromDisk, lineOnDisk, repoPath } from "../src/scenes/sal/built/testing";

const there = builtOnDisk("film");
const built = it.skipIf(!there);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const DEG = 180 / Math.PI;
/** Ticks in one step of the face. */
const PER = config.clock.tickHz / config.faces.stepHz;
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
/**
 * The way "fall" with the fall at a laugh's end as long as the ease out of a cut (0.6 s, 9 steps) in place of the
 * config's `faces.live.lineEaseSeconds` (0.2 s, 3 steps): MEASURED here beside the others, never drawn.
 */
const FALL_CUT = "fall, over the cut's length";
type Way = BeatAcross | typeof FALL_CUT;
/** The ways to lay the beat across the face's step (man.ts, BEAT_ACROSS), the one drawn first. */
const WAYS: Way[] = [BEAT_ACROSS, ...(["none", "fall", "falls", "steps", "ticks"] as const).filter((w) => w !== BEAT_ACROSS), FALL_CUT];
const optionsOf = (way: Way): { beatAcross: BeatAcross; beatFallSeconds?: number } => (way === FALL_CUT ? { beatAcross: "fall", beatFallSeconds: CUT_EASE_SECONDS } : { beatAcross: way });
/** The most a shoulder may turn in one tick, degrees, by the way: the whole beat (a rise of "fall" is the face's own), a face step's share of it, half of it. */
const MOST_TURN = (across: Way, deg: number, per: number): number => (across === "ticks" ? deg / per : across === "steps" ? deg / 2 : deg);
/** The largest share of a beat that the curve of the eases (3u^2 - 2u^3) lets fall on one of `steps` steps. */
const MOST_FALL_SHARE = (steps: number): number => Math.max(...Array.from({ length: steps }, (_, j) => { const e = (u: number): number => u * u * (3 - 2 * u); return e((j + 1) / steps) - e(j / steps); }));
const mm = (m: number): string => `${(m * 1000).toFixed(2)} mm`;

describe("the built Sal: the shoulder beat of a laugh", () => {
  /** The same man twice: with the beat as the files on disk give it, and with none. */
  let on: BuiltSal;
  let off: BuiltSal;
  /** The same man with the beat laid each of the three ways (man.ts, BEAT_ACROSS). */
  const ways = new Map<Way, BuiltSal>();
  beforeAll(async () => {
    if (!there) return;
    on = await joinFromDisk("film");
    off = await joinFromDisk("film", { beat: null });
    seatSal(on, config);
    seatSal(off, config);
    for (const across of WAYS) {
      const man = across === BEAT_ACROSS ? on : await joinFromDisk("film", optionsOf(across));
      seatSal(man, config);
      ways.set(across, man);
    }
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

  built("in a laugh (D2.10 under act D2.10): at every tick each shoulder bone is turned by the beat laid on x the body's degrees, no other bone differs, and the beat laid on is the face's own on the last tick of each face step", () => {
    const world = saying("D2.10");
    const row = "sal.act.D2.10.1";
    const steps = on.clips.get(row)!.steps;
    const names = on.bones.map((b) => b.name);
    let most = 0;
    let last = 0;
    let jump = 0;
    let at = -1;
    let ticks = 0;
    let facesLast = 0;
    let facesJump = 0;
    const faults: string[] = [];
    for (let t = T0; t < T0 + steps * K; t++) {
      world.tick = t;
      const play = { name: row, step: Math.floor((t - T0) / K) };
      const shown = on.drawAt(world, t, { play });
      off.drawAt(world, t, { play });
      const beat = shown.beat;
      const faces = shown.face.breath.beat;
      // the face is on its steps: its beat holds for the step, and the shoulders stand at it on the step's last tick
      if (BEAT_ACROSS !== "steps" && (t + 1) % PER === 0 && beat !== faces && faults.length < 5) faults.push(`tick ${t - T0}: on the last tick of a face step the beat laid on is ${beat}, the face's is ${faces}`);
      if (Math.abs(faces - facesLast) > facesJump) facesJump = Math.abs(faces - facesLast);
      facesLast = faces;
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
    expect(jump * BEAT.shoulderTurnDegAtBeat1, `the largest turn in one tick, the beat laid "${BEAT_ACROSS}"`).toBeLessThanOrEqual(MOST_TURN(BEAT_ACROSS, BEAT.shoulderTurnDegAtBeat1, PER) + 1e-9);
    console.log(`MEASURED act D2.10 under its own line D2.10, ${steps * K} ticks, the beat laid "${BEAT_ACROSS}", the face on its steps (its beat changes by at most ${facesJump.toFixed(4)} from one step to the next, ${(facesJump * BEAT.shoulderTurnDegAtBeat1).toFixed(3)} degrees if laid on in one tick): the beat laid on is above 0 on ${ticks} ticks, largest ${most.toFixed(4)}; THE LARGEST TURN OF A SHOULDER BONE IN ONE TICK ${(jump * BEAT.shoulderTurnDegAtBeat1).toFixed(3)} degrees (beat changed by ${jump.toFixed(4)} at tick ${at} of the line)`);
  });

  built("the five laughing rows: the largest move of a shoulder's joint and of a wrist in one tick, with no beat and with it laid each of the three ways (stated), and the beat turns a shoulder no further in a tick than its way allows", () => {
    for (const across of WAYS) for (const { row, line } of ROWS) {
      const on = ways.get(across)!;
      const world = saying(line);
      const steps = on.clips.get(row)!.steps;
      const most = { off: 0, offAt: "", on: 0, onAt: "", beat: 0, added: 0, addedAt: "", turn: 0, wrist: 0, wristAt: "", fall: 0, fallAt: "", up: 0 };
      let before: { on: THREE.Vector3[]; off: THREE.Vector3[]; beat: number; wOn: THREE.Vector3[]; wOff: THREE.Vector3[] } | null = null;
      for (let t = T0; t < T0 + steps * K; t++) {
        world.tick = t;
        const play = { name: row, step: Math.floor((t - T0) / K) };
        const shown = on.drawAt(world, t, { play });
        off.drawAt(world, t, { play });
        const now = { on: [placeOf(on, "upper_arm_L"), placeOf(on, "upper_arm_R")], off: [placeOf(off, "upper_arm_L"), placeOf(off, "upper_arm_R")], beat: shown.beat, wOn: [placeOf(on, "hand_L"), placeOf(on, "hand_R")], wOff: [placeOf(off, "hand_L"), placeOf(off, "hand_R")] };
        most.beat = Math.max(most.beat, now.beat);
        if (before) {
          most.turn = Math.max(most.turn, Math.abs(now.beat - before.beat) * BEAT.shoulderTurnDegAtBeat1);
          // THE FALL WITH THE MOUTH'S BEAT GONE: the shoulders come down on a tick where the face's beat is 0
          if (shown.face.breath.beat === 0 && before.beat - now.beat > most.fall) [most.fall, most.fallAt] = [before.beat - now.beat, `tick ${t - T0}, laid on ${before.beat.toFixed(4)} to ${now.beat.toFixed(4)}`];
          // how long the shoulders stay up with the face's beat at 0: ticks with the beat laid on above 0 there
          if (shown.face.breath.beat === 0 && now.beat > 0) most.up += 1;
          for (let i = 0; i < 2; i++) {
            const where = `tick ${t - T0} (step ${play.step}), his ${i === 0 ? "left" : "right"}`;
            const a = now.on[i]!.distanceTo(before.on[i]!);
            const b = now.off[i]!.distanceTo(before.off[i]!);
            if (a > most.on) [most.on, most.onAt] = [a, where];
            if (b > most.off) [most.off, most.offAt] = [b, where];
            // what the beat alone moved the joint by in this tick: the change of (with - without)
            const d = now.on[i]!.clone().sub(now.off[i]!).sub(before.on[i]!.clone().sub(before.off[i]!)).length();
            if (d > most.added) [most.added, most.addedAt] = [d, where];
            const w = now.wOn[i]!.clone().sub(now.wOff[i]!).sub(before.wOn[i]!.clone().sub(before.wOff[i]!)).length();
            if (w > most.wrist) [most.wrist, most.wristAt] = [w, where];
          }
        }
        before = now;
      }
      expect(most.on).toBeGreaterThanOrEqual(0);
      expect(most.turn, `${row}, the beat laid "${across}": the largest turn of a shoulder bone in one tick`).toBeLessThanOrEqual(MOST_TURN(across, BEAT.shoulderTurnDegAtBeat1, PER) + 1e-9);
      console.log(`MEASURED the beat laid "${across}"${across === BEAT_ACROSS ? " (AS DRAWN)" : ""}, ${row} under ${line}, ${steps} steps: a shoulder's joint moves at most ${mm(most.off)} in one tick with no beat (${most.offAt}) and ${mm(most.on)} with the beat (${most.onAt}); the beat alone moves it at most ${mm(most.added)} in one tick${most.addedAt ? ` (${most.addedAt})` : ""} and a wrist at most ${mm(most.wrist)}${most.wristAt ? ` (${most.wristAt})` : ""}; largest beat ${most.beat.toFixed(4)}, largest turn in one tick ${most.turn.toFixed(3)} degrees; THE LARGEST FALL IN ONE TICK WITH THE FACE'S BEAT AT 0: ${(most.fall * BEAT.shoulderTurnDegAtBeat1).toFixed(3)} degrees${most.fallAt ? ` (${most.fallAt})` : ""}; the beat is laid on above 0 on ${most.up} ticks where the face's beat is 0`);
    }
  });

  // THE STRIP'S TWO LARGE STEPS (the lead, Dec 2, 2026, 6:27 PM MT: "say what they are"). The strip shows act D2.10
  // under D2.10 at ticks 8 to 60. The bench plays the row straight, step floor(tick / 4), with no ease and no cut.
  // So a move between two ticks of the strip that no beat makes is the row's own move from one step to the next.
  built("MEASURED act D2.10 with no beat, the strip's ticks 8 to 60: what the row itself moves from each puppet step to the next (stated), and nothing moves between two ticks of one step", () => {
    const world = saying("D2.10");
    const row = "sal.act.D2.10.1";
    const NAMES = ["chest", "upper_arm_L", "upper_arm_R", "hand_L", "hand_R"] as const;
    const at = (t: number): THREE.Vector3[] => {
      world.tick = T0 + t;
      off.drawAt(world, T0 + t, { play: { name: row, step: Math.floor(t / K) } });
      return NAMES.map((n) => placeOf(off, n));
    };
    const rows: { tick: number; text: string; chest: number }[] = [];
    let inside = 0;
    let before = at(8);
    for (let t = 9; t <= 60; t++) {
      const now = at(t);
      const moved = now.map((p, i) => p.distanceTo(before[i]!));
      if (t % K === 0) rows.push({ tick: t, chest: moved[0]!, text: `strip ${t - 8} to ${t - 7} (tick ${t - 1} to ${t}, step ${t / K - 1} to ${t / K}): chest ${mm(moved[0]!)} (${mm(now[0]!.y - before[0]!.y)} up), joints ${mm(moved[1]!)} and ${mm(moved[2]!)}, wrists ${mm(moved[3]!)} (${mm(now[3]!.y - before[3]!.y)} up) and ${mm(moved[4]!)} (${mm(now[4]!.y - before[4]!.y)} up)` });
      else inside = Math.max(inside, ...moved);
      before = now;
    }
    expect(inside, "a bone's place moved between two ticks of one puppet step, with no beat").toBe(0);
    expect(rows.length).toBe(13);
    console.log(`MEASURED act D2.10 with no beat, the row's own move at each of the 13 step changes of the strip (left, right; a larger chest move first):\n  ${[...rows].sort((a, b) => b.chest - a.chest).map((r) => r.text).join("\n  ")}`);
  });
});

describe("the beat across a face step (no file read)", () => {
  it("beatLaid goes from the step before's beat to this step's in equal parts, one a tick, stands at this step's on the step's last tick, and never leaves the two", () => {
    expect([0, 1, 2, 3].map((t) => beatLaid(0, 1, 400 + t, 4))).toEqual([0.25, 0.5, 0.75, 1]);
    // the two other ways: the face's own, and the mean of the two steps, the same on every tick of the step
    expect([0, 1, 2, 3].map((t) => beatLaid(0.2, 1, 400 + t, 4, "none"))).toEqual([1, 1, 1, 1]);
    expect([0, 1, 2, 3].map((t) => beatLaid(0.2, 1, 400 + t, 4, "steps"))).toEqual([0.6, 0.6, 0.6, 0.6]);
    [0.65, 0.5, 0.35, 0.2].forEach((want, t) => expect(beatLaid(0.8, 0.2, 400 + t, 4)).toBeCloseTo(want, 12));
    expect(beatLaid(0.8, 0.2, 403, 4), "the step's last tick: this step's beat to the digit").toBe(0.2);
    for (let t = 0; t < 8; t++) expect(beatLaid(0.3, 0.3, t, 4)).toBe(0.3);
    expect(beatLaid(0, 1, 7, 1), "a face step of one tick: the face's own").toBe(1);
  });
});

describe("the fall at a laugh's end (no file read)", () => {
  /** The face's beat by face step, 0 outside the list; `at(n)` as man.ts hands it to beatFall, seen from step `i`. */
  const from = (beats: readonly number[], i: number) => (n: number): number => beats[i + n] ?? 0;
  const laid = (beats: readonly number[], steps: number, upTo = beats.length + steps): number[] => Array.from({ length: upTo }, (_, i) => beatFall(from(beats, i), steps));
  it("the length is the config's faces.live.lineEaseSeconds, a whole number of face steps above 1", () => {
    const steps = BEAT_FALL_SECONDS(config) * config.faces.stepHz;
    expect(BEAT_FALL_SECONDS(config)).toBe(config.faces.live.lineEaseSeconds);
    expect(Number.isInteger(Math.round(steps * 1e9) / 1e9) && steps > 1, `${steps} face steps`).toBe(true);
  });
  it("wherever the face's beat is above 0 the beat laid on is the face's own: the rise and the up-and-down are those of \"none\"", () => {
    const beats = [0, 0.2593, 0.772, 0, 0, 0, 0, 0, 0, 0, 0.5431, 0.153, 0.4555, 0.9, 0.1];
    for (const steps of [3, 9]) laid(beats, steps).forEach((b, i) => (beats[i] ?? 0) > 0 && expect(b, `step ${i}, ${steps} steps`).toBe(beats[i]));
  });
  it("a laugh's end (no pulse for the whole length): the last beat falls by the eases' curve over the length, never in one step, and is 0 from the length on", () => {
    const e = (u: number): number => u * u * (3 - 2 * u);
    const out = laid([0.772], 3);
    expect(out[0]).toBe(0.772);
    expect(out[1]).toBeCloseTo(0.772 * (1 - e(1 / 3)), 12);
    expect(out[2]).toBeCloseTo(0.772 * (1 - e(2 / 3)), 12);
    expect(out.slice(3)).toEqual([0]);
    for (const steps of [3, 9]) {
      const down = laid([1], steps);
      const falls = down.slice(1).map((b, i) => down[i]! - b);
      expect(Math.min(...falls), `${steps} steps: it only falls`).toBeGreaterThanOrEqual(0);
      expect(Math.max(...falls), `${steps} steps: the largest fall on one step`).toBeCloseTo(MOST_FALL_SHARE(steps), 12);
    }
    expect(MOST_FALL_SHARE(3)).toBeCloseTo(13 / 27, 12);
  });
  it("a 0 between two pulses of one laugh (a pulse inside the length) is laid on as 0, as \"none\": the up-and-down is kept", () => {
    expect(laid([0.8, 0, 0.6], 3).slice(0, 3)).toEqual([0.8, 0, 0.6]);
    expect(laid([0.8, 0, 0, 0.6], 3).slice(0, 4)).toEqual([0.8, 0, 0, 0.6]);
    // the pulse comes on the first step after the length: the fall before it is a laugh's end, and is eased
    const out = laid([0.8, 0, 0, 0, 0.6], 3);
    expect(out[1]).toBeGreaterThan(0);
    expect(out[2]).toBeGreaterThan(0);
    expect(out[3]).toBe(0);
    expect(out[4]).toBe(0.6);
  });
  it("with between = true (the way \"falls\"): a fall to 0 between two pulses is also eased over the same length, and the rise is untouched", () => {
    const e = (u: number): number => u * u * (3 - 2 * u);
    const laidAll = (beats: readonly number[], steps: number, upTo = beats.length + steps): number[] => Array.from({ length: upTo }, (_, i) => beatFall(from(beats, i), steps, true));
    const one = laidAll([0.8, 0, 0.6], 3);
    expect(one[0]).toBe(0.8);
    expect(one[1]).toBeCloseTo(0.8 * (1 - e(1 / 3)), 12);
    expect(one[2]).toBe(0.6);
    const two = laidAll([0.8, 0, 0, 0.6], 3);
    expect(two[0]).toBe(0.8);
    expect(two[1]).toBeCloseTo(0.8 * (1 - e(1 / 3)), 12);
    expect(two[2]).toBeCloseTo(0.8 * (1 - e(2 / 3)), 12);
    expect(two[3]).toBe(0.6);
    // at a laugh's end it matches "fall" to the digit
    expect(laidAll([0.772], 3)).toEqual(laid([0.772], 3));
  });
  it("a length of one step or none eases nothing", () => {
    expect(laid([0.5], 1)).toEqual([0.5, 0]);
    expect(laid([0.5], 0)).toEqual([0.5]);
  });
});

/** What is asked of things in his hands (the lead, Dec 2, 2026, 4:16 PM MT): at a take and at a let-go the beat may not move a wrist 2 mm. */
const HELD_M = 0.002;
/**
 * A take or a let-go, by the mark's own word (src/scenes/sal/puppet/api.ts, ActionMark): a thing goes into his
 * hand or out of it, or moves with it. "knock" (a hand on the felt) and "riffle" (a sound of the deck he already
 * holds) take nothing and let nothing go: they are counted and printed, and not held.
 */
const HELD = (mark: string): boolean => mark === "grab" || mark === "release" || mark === "show" || mark.startsWith("card:") || mark.startsWith("pot:");
describe("the built Sal: the shoulder beat in three nights", () => {
  const SEEDS = [config.seed, 2, 3];
  const TICKS = 60 * 240;
  interface Tick {
    seed: number;
    tick: number;
    beat: number;
    row: string;
    line: string | null;
    /** Each wrist and each shoulder joint, with the beat less without it. */
    wrist: number[];
    joint: number[];
    off: THREE.Vector3[];
    marks: string[];
    /** The face's own beat at this tick, and the share of it his action's marks let through (man.ts, beatAtMarks). */
    face: number;
    weight: number;
    /** Puppet steps from this tick's step to the nearest take or let-go of his action; null with none. */
    near: number | null;
    action: string;
    variant: number;
  }
  /** Whether any bone of the man with the beat changed on a tick that is not a puppet step. */
  const between = new Map<Way, number>();
  /** The same count for the man with no beat, in the same nights: what the beat adds is the difference. */
  let betweenOff = 0;
  const nights = new Map<Way, Tick[][]>();
  beforeAll(async () => {
    if (!there) return;
    for (const across of WAYS) for (const seed of SEEDS) {
      const on = await joinFromDisk("film", optionsOf(across));
      const off = await joinFromDisk("film", { beat: null });
      seatSal(on, config);
      seatSal(off, config);
      const out: Tick[] = [];
      let was: number[] | null = null;
      let wasOff: number[] | null = null;
      playMenNight({
        seed,
        maxTicks: TICKS,
        each: (world) => {
          const shown = on.drawAt(world, world.tick);
          off.drawAt(world, world.tick);
          const s = world.men.Sal;
          const numbers = [...boneNumbers(on)];
          if (was && world.tick % K !== 0 && numbers.some((n, i) => n !== was![i])) between.set(across, (between.get(across) ?? 0) + 1);
          was = numbers;
          const numbersOff = [...boneNumbers(off)];
          if (across === WAYS[0] && wasOff && world.tick % K !== 0 && numbersOff.some((n, i) => n !== wasOff![i])) betweenOff++;
          wasOff = numbersOff;
          const d = (name: string): THREE.Vector3 => placeOf(on, name).sub(placeOf(off, name));
          out.push({ seed, tick: world.tick, beat: shown.beat, row: `${shown.now.name} step ${shown.now.step}`, line: s.lineId ?? s.lastLineId ?? null, wrist: [d("hand_L").length(), d("hand_R").length()], joint: [d("upper_arm_L").length(), d("upper_arm_R").length()], off: [d("hand_L"), d("hand_R"), d("upper_arm_L"), d("upper_arm_R")], marks: marksOf(s, "Sal").filter((m) => m.tick === world.tick).map((m) => m.mark), face: shown.face.breath.beat, weight: shown.beatAtMarks, near: marksOf(s, "Sal").filter((m) => HELD(m.mark)).reduce<number | null>((a, m) => { const d = Math.abs(Math.floor(world.tick / K) - Math.floor(m.tick / K)); return a === null || d < a ? d : a; }, null), action: s.action, variant: s.variant });
        },
      });
      nights.set(across, [...(nights.get(across) ?? []), out]);
    }
  }, 900_000);

  built("where the beat fell, the beat laid each of the three ways: no tick turns a shoulder further than its way allows; MEASURED the largest turn and the largest move of a joint and of a wrist by the beat in one tick, and the ticks between two puppet steps on which a bone changed", () => {
   for (const across of WAYS) {
    const all = nights.get(across)!;
    const most = { turn: 0, turnAt: "", joint: 0, jointAt: "", wrist: 0, wristAt: "", ticks: 0, away: 0, fall: 0, fallAt: "", up: 0 };
    const under = new Map<string, number>();
    for (const night of all)
      for (let i = 1; i < night.length; i++) {
        const [a, b] = [night[i - 1]!, night[i]!];
        if (a.beat === 0 && b.beat === 0) continue;
        most.ticks++;
        const key = `seed ${b.seed}: ${b.line}, action "${b.action}" #${b.variant}`;
        under.set(key, (under.get(key) ?? 0) + 1);
        const at = `seed ${b.seed} tick ${b.tick}, ${b.row}, line ${b.line}, beat ${a.beat.toFixed(4)} to ${b.beat.toFixed(4)}`;
        const turn = Math.abs(b.beat - a.beat) * BEAT.shoulderTurnDegAtBeat1;
        if (turn > most.turn) [most.turn, most.turnAt] = [turn, at];
        if (b.face === 0 && a.beat - b.beat > most.fall) [most.fall, most.fallAt] = [a.beat - b.beat, at];
        if (b.face === 0 && b.beat > 0) most.up += 1;
        // the way's own most is held where no mark has a share in it (the marks' share is the next test's)
        if (a.weight === 1 && b.weight === 1 && turn > most.away) most.away = turn;
        for (let n = 0; n < 2; n++) {
          const w = b.off[n]!.distanceTo(a.off[n]!);
          const j = b.off[n + 2]!.distanceTo(a.off[n + 2]!);
          if (w > most.wrist) [most.wrist, most.wristAt] = [w, `${at}, his ${n === 0 ? "left" : "right"}`];
          if (j > most.joint) [most.joint, most.jointAt] = [j, `${at}, his ${n === 0 ? "left" : "right"}`];
        }
      }
    console.log(`MEASURED the beat laid "${across}"${across === BEAT_ACROSS ? " (AS DRAWN)" : ""}: a bone changed on ${between.get(across) ?? 0} ticks between two puppet steps (${betweenOff} with no beat at all). Over ${SEEDS.length} nights of ${TICKS} ticks, the ${most.ticks} ticks where the beat laid on is above 0 or has just fallen to 0 (${[...under].map(([k, n]) => `${k}: ${n} ticks`).join("; ")}): the largest turn of a shoulder bone in one tick ${most.turn.toFixed(3)} degrees (${most.turnAt}); the beat alone moves a shoulder's joint at most ${mm(most.joint)} in one tick (${most.jointAt}) and a wrist at most ${mm(most.wrist)} (${most.wristAt}); THE LARGEST FALL IN ONE TICK WITH THE FACE'S BEAT AT 0: ${(most.fall * BEAT.shoulderTurnDegAtBeat1).toFixed(3)} degrees (${most.fallAt || "none"}); the beat is laid on above 0 on ${most.up} ticks where the face's beat is 0`);
    expect(most.ticks, "ticks with the beat in these nights").toBeGreaterThan(0);
    expect(most.away, `the beat laid "${across}", away from every take and let-go`).toBeLessThanOrEqual(MOST_TURN(across, BEAT.shoulderTurnDegAtBeat1, PER) + 1e-9);
    if (across !== "ticks") expect(between.get(across) ?? 0, `the beat laid "${across}": the beat changes no bone on a tick between two puppet steps`).toBe(betweenOff);
   }
  });

  // MENDED Dec 2, 2026 (the lead's yes, 4:38 PM MT): man.ts, beatAtMarks. Before the mend (tip c92e151a, the beat
  // laid "none") 3 marks fell under the beat and all 3 missed: 28.86 mm (seed 2 tick 9482, deal 3, a take),
  // 27.30 mm (seed 3 tick 6397, fold 1, a let-go), 22.84 mm (seed 1987 tick 13834, deal 2, a take).
  // The measure is the built man's wrist with the beat against the same wrist without it. The things themselves
  // are drawn by the table at the puppet's hand points (src/scenes/sal/puppet/api.ts, handPoints), not at his bones.
  built("THINGS IN HIS HANDS: at every take and every let-go of an action of his (the tick the table moves a thing), whichever way the beat is laid, the beat moves neither wrist 2 mm", () => {
    for (const across of WAYS) {
      const rows: { d: number; text: string }[] = [];
      const others: { d: number; text: string }[] = [];
      let marks = 0;
      let held = 0;
      for (const night of nights.get(across)!)
        for (const t of night) {
          if (t.marks.length === 0) continue;
          marks++;
          const isHeld = t.marks.some(HELD);
          if (isHeld) held++;
          if (t.face === 0) continue;
          (isHeld ? rows : others).push({ d: Math.max(...t.wrist), text: `seed ${t.seed} tick ${t.tick}, action "${t.action}" #${t.variant}, mark ${t.marks.join(" and ")}, line ${t.line}, the face's beat ${t.face.toFixed(4)}, laid on ${t.beat.toFixed(4)}: the beat moves his left wrist ${mm(t.wrist[0]!)} and his right ${mm(t.wrist[1]!)}` });
        }
      rows.sort((a, b) => b.d - a.d);
      others.sort((a, b) => b.d - a.d);
      console.log(`MEASURED over ${SEEDS.length} nights, the beat laid "${across}"${across === BEAT_ACROSS ? " (AS DRAWN)" : ""}, the mend at the marks on: ${marks} mark ticks of his actions, ${held} of them a take or a let-go; ${rows.length} takes and let-goes fall on a tick with the face's beat above 0${rows.length ? `, a worse one first: ${rows.map((r) => r.text).join(" | ")}` : ""}. Marks that take nothing and let nothing go (not held) under the face's beat: ${others.length}${others.length ? `: ${others.map((r) => r.text).join(" | ")}` : ""}`);
      const misses = rows.filter((r) => r.d >= HELD_M);
      expect(misses.map((r) => r.text), `the beat laid "${across}": takes and let-goes where the beat moves a wrist 2 mm or more`).toEqual([]);
    }
  });

  built("MEASURED what the shoulders do in the steps beside a take or a let-go: the largest turn of a shoulder bone in one tick there, with the face's own change on that tick (stated; held only to the beat's whole turn)", () => {
    for (const across of WAYS) {
      let most = { turn: 0, at: "" };
      let drop = { turn: 0, at: "" };
      let ticks = 0;
      let dead = 0;
      for (const night of nights.get(across)!)
        for (let i = 1; i < night.length; i++) {
          const [a, b] = [night[i - 1]!, night[i]!];
          if (b.near === null && a.near === null) continue;
          if (a.face === 0 && b.face === 0) continue;
          ticks++;
          if (b.face > 0 && b.beat === 0) dead++;
          const turn = Math.abs(b.beat - a.beat) * BEAT.shoulderTurnDegAtBeat1;
          const at = `seed ${b.seed} tick ${b.tick}, ${b.row}, action "${b.action}" #${b.variant}, line ${b.line}, ${b.near ?? "no"} steps from a take or let-go: the face's beat ${a.face.toFixed(4)} to ${b.face.toFixed(4)}, the marks' share ${a.weight.toFixed(4)} to ${b.weight.toFixed(4)}, laid on ${a.beat.toFixed(4)} to ${b.beat.toFixed(4)}`;
          if (turn > most.turn) most = { turn, at };
          // the marks' share alone: what the turn would not have been had the share stood still
          const alone = Math.abs(b.weight - a.weight) * Math.max(a.face, b.face) * BEAT.shoulderTurnDegAtBeat1;
          if (alone > drop.turn) drop = { turn: alone, at };
        }
      console.log(`MEASURED the beat laid "${across}"${across === BEAT_ACROSS ? " (AS DRAWN)" : ""}, the ${ticks} ticks of the three nights in an action of his that has a take or a let-go, with the face's beat above 0 or just fallen to 0: the largest turn of a shoulder bone in one tick ${most.turn.toFixed(3)} degrees (${most.at || "none"}); the share of the takes and let-goes, changing alone under the larger beat of the two ticks, would turn it at most ${drop.turn.toFixed(3)} degrees (${drop.at || "none"}); on ${dead} of those ticks the face's beat is above 0 and none is laid on (the step of a mark)`);
      expect(most.turn).toBeLessThanOrEqual(BEAT.shoulderTurnDegAtBeat1 + 1e-9);
    }
  });
});
