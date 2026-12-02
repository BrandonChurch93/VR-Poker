// THE SEAT THE BUILT SAL GIVES THE FACE PLAYER (src/scenes/sal/built/man.ts, step 2; the lead, Dec 2, 2026, 3:25 PM
// MT): `seat.eyes` and `seat.eyeHalfM` are read from the mounted head's two eyeballs (the nodes `eyeball_L` and
// `eyeball_R`, at the scale of the body's node `sal_head_mount`), so the face player's own half of 0.04 m
// (src/faces/live.ts, `seat.eyeHalfM ?? 0.04`) is not used for him. Node, three.js, no drawing.
// The built files are not in the repo: with none on this machine the tests are SKIPPED, and a skip is not a pass.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import places from "../src/scenes/sal/built/places.json";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const there = builtOnDisk("film");
const built = it.skipIf(!there);
const K = config.clock.tickHz / config.clock.puppetStepHz;
const DEG = 180 / Math.PI;
const at = (man: BuiltSal, name: string): THREE.Vector3 => man.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());

describe("the built Sal: the seat's eyes are the mounted head's", () => {
  let man: BuiltSal;
  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("film");
    seatSal(man, config);
  }, 120_000);

  built("at every step of four rows `seat.eyes` is midway between `eyeball_L` and `eyeball_R` as the action left them, and `seat.eyeHalfM` is half the distance between them", () => {
    const world = emptyWorld(config, 1);
    let ticks = 0;
    const halves: number[] = [];
    for (const name of ["sal.action.idle-at-the-table.1", "sal.action.lean-back.1", "sal.action.sip.2", "sal.action.laugh.1"]) {
      const steps = man.clips.get(name)!.steps;
      for (let step = 0; step < steps; step++) {
        world.tick = step * K;
        // a face with no turn of the head: the eyeballs stand where the action alone left them, as at the seat's reading
        const still = structuredClone(faceAt({ man: "Sal", world, tick: world.tick, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0, beat: 0 };
        man.drawAt(world, world.tick, { play: { name, step }, face: still });
        const [l, r] = [at(man, "eyeball_L"), at(man, "eyeball_R")];
        const seat = man.drawAt(world, world.tick, { play: { name, step } }).seat!;
        expect(seat, `${name} step ${step}: a seat was given`).not.toBeNull();
        const mid = l.clone().add(r).multiplyScalar(0.5);
        expect(mid.distanceTo(new THREE.Vector3(...seat.eyes)), `${name} step ${step}: seat.eyes from the midpoint of the two eyeballs, to a thousandth of a millimetre`).toBeLessThan(1e-6);
        expect(Math.abs(seat.eyeHalfM! - l.distanceTo(r) / 2), `${name} step ${step}: seat.eyeHalfM`).toBeLessThan(1e-6);
        halves.push(seat.eyeHalfM!);
        ticks++;
      }
    }
    const [least, most] = [Math.min(...halves), Math.max(...halves)];
    const scale = man.body.mount.getWorldScale(new THREE.Vector3()).x;
    expect(most - least, "the half is the head's own: it does not change with the pose").toBeLessThan(1e-6);
    expect(Math.abs(most - 0.04), "it is not the face player's fallback of 0.04 m").toBeGreaterThan(1e-4);
    console.log(`MEASURED over ${ticks} steps of four rows: seat.eyeHalfM is ${(least * 1000).toFixed(2)} to ${(most * 1000).toFixed(2)} mm (the mount's scale is ${scale.toFixed(4)}: ${((most / scale) * 1000).toFixed(2)} mm at scale 1); the face player's fallback is 40.00 mm`);
  });

  built("in the home pose the seat's eyes are the pinned eyes of places.json, and MEASURED what the measured half changes: each eye's turn toward the player's eyes", () => {
    const world = emptyWorld(config, 1);
    const shown = man.drawAt(world, 0);
    const seat = shown.seat!;
    for (let i = 0; i < 3; i++) expect(Math.abs(seat.eyes[i]! - places.eyes[i]!), `seat.eyes[${i}] against places.json (made at the home pose, to a tenth of a millimetre)`).toBeLessThan(1e-4);
    // He looks at a point 0.6 m in front of his eyes: the toe-in the face player gives each eye, with the measured half and with the fallback.
    const s = world.men.Sal;
    const far = 0.6;
    const point: [number, number, number] = [seat.eyes[0] + seat.forward[0] * far, seat.eyes[1] + seat.forward[1] * far, seat.eyes[2] + seat.forward[2] * far];
    Object.assign(s, { lookPoint: point, lookFromPoint: point, lookFromEyes: point, lookFromShoulders: point, lookSince: 0, lookTarget: "a point", lookAway: false });
    const eyesAt = (half: number | undefined) => faceAt({ man: "Sal", world, tick: 600, config, seat: { ...seat, eyeHalfM: half }, head: man.head.numbers }).eyes;
    const [mine, fallback] = [eyesAt(seat.eyeHalfM), eyesAt(undefined)];
    const toe = (e: typeof mine): number => (e.right.yaw - e.left.yaw) * DEG;
    console.log(`MEASURED a look at a point ${far} m in front of his eyes, tick 600: the two eyes turn toward each other by ${toe(mine).toFixed(3)} degrees with the measured half (${(seat.eyeHalfM! * 1000).toFixed(2)} mm) and ${toe(fallback).toFixed(3)} degrees with the fallback of 40 mm; the difference is ${(toe(mine) - toe(fallback)).toFixed(3)} degrees`);
    expect(toe(mine), "a wider pair of eyes toes in more at the same point").toBeGreaterThanOrEqual(toe(fallback));
  });
});
