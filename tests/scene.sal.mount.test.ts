// THE HEAD'S MOUNT AND ITS SCALE (the lead, B258 and B262: the whole head larger by one number, and that number
// lives in the BODY's file, as the scale of the node `sal_head_mount`; this folder adds no number).
// Held here, where the built files are on this machine:
//   1. the drawn head's size in the room is the mount node's own scale as the body's FILE holds it (read here
//      from the file's bytes, not from three.js), and the cigar's with it, in his mouth and in his hand;
//   2. `sal:places` puts the eyes and the mouth where they are drawn, to 1 mm: with the file's scale (against
//      places.json) and with a trial scale laid on the node in memory, where every point of the head must stand
//      at mount + scale x (its place at the file's scale - mount).
// The trial scale below is a number of this test alone: it is laid on a man in memory and written nowhere.
// With no built files the tests are SKIPPED and say so. A skip is not a pass.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { placesOf, type Places } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, builtPaths, joinFromDisk } from "../src/scenes/sal/built/testing";

const there = builtOnDisk("film");
const built = it.skipIf(!there);
const MM = 0.001;
/** A trial of the test's own, laid on the node in memory: the ruled 1.18 and one more, so no one number is built in. */
const TRIALS = [1.18, 0.9];
const held = JSON.parse(readFileSync("src/scenes/sal/built/places.json", "utf8")) as Places;

/** The scale of a named node as a glb file holds it (the file's own JSON chunk); [1, 1, 1] when it writes none. */
const nodeScaleInFile = (file: string, name: string): number[] => {
  const b = readFileSync(file);
  const length = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + length).toString("utf8")) as { nodes: { name?: string; scale?: number[] }[] };
  const node = json.nodes.find((n) => n.name === name);
  if (!node) throw new Error(`${file} holds no node ${name}`);
  return node.scale ?? [1, 1, 1];
};
const stillFace = (): Face => {
  const face = structuredClone(faceAt({ man: "Sal", world: emptyWorld(config, 1), tick: 0, config }));
  face.head = { yaw: 0, pitch: 0, roll: 0 };
  face.shoulders = { yaw: 0 };
  face.breath = { ...face.breath, chest: 0 };
  return face;
};
const sizeOf = (o: THREE.Object3D): number[] => {
  o.updateWorldMatrix(true, false);
  const s = o.getWorldScale(new THREE.Vector3());
  return [s.x, s.y, s.z];
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("the built Sal: the head's mount and its scale", () => {
  let man: BuiltSal;
  let inFile: number[] = [1, 1, 1];
  let atFile: Places;
  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("film");
    seatSal(man, config);
    inFile = nodeScaleInFile(builtPaths("film").body, "sal_head_mount");
    atFile = placesOf(man, { body: "", head: "" });
  }, 120_000);

  built("SKIPPED with no built files of Sal on this machine. With them: the drawn head's size in the room is the scale of `sal_head_mount` as the body's file holds it, the seat and the join add none, and the cigar has the same size in his mouth and in his hand", () => {
    const still = stillFace();
    const world = emptyWorld(config, 1);
    man.drawAt(world, 0, { face: still });
    const mount = sizeOf(man.body.mount);
    const head = sizeOf(man.head.root);
    const skin = sizeOf(man.head.skins[0]!.mesh);
    const own = man.head.own!;
    const cigarAtRest = sizeOf(own.node);
    console.log(`MEASURED the scale of sal_head_mount in the body's file: ${inFile.join(", ")}. Drawn at the home pose: the mount ${mount.map((n) => n.toFixed(4)).join(", ")}; the head's root ${head.map((n) => n.toFixed(4)).join(", ")}; the cigar in his mouth ${cigarAtRest.map((n) => n.toFixed(4)).join(", ")}`);
    for (let i = 0; i < 3; i++) {
      expect(mount[i]!, "the mount as drawn against the file's node").toBeCloseTo(inFile[i]!, 6);
      expect(head[i]!, "the head's root against the mount").toBeCloseTo(mount[i]!, 6);
    }
    // the skin and the cigar keep the size they have under the head: their own scale in the head's file, times the mount's
    const skinOwn = skin.map((n, i) => n / head[i]!);
    const cigarOwn = cigarAtRest.map((n, i) => n / head[i]!);
    // in his hand: a performance that holds the cigar, at a step after the take
    const row = Object.entries(man.cigar).find(([name, r]) => man.clips.has(name) && r.hand !== undefined && r.out !== undefined);
    expect(row, "a performance that takes the cigar into a hand").toBeDefined();
    const [name, steps] = row!;
    const shown = man.drawAt(world, 0, { play: { name, step: steps.out! + 2 }, face: still });
    expect(shown.cigar).not.toBe("head");
    const inHand = sizeOf(own.node);
    for (let i = 0; i < 3; i++) expect(inHand[i]!, `the cigar in his hand (${name})`).toBeCloseTo(cigarAtRest[i]!, 5);
    for (const trial of TRIALS) {
      man.body.mount.scale.setScalar(trial);
      man.drawAt(world, 0, { face: still });
      const h = sizeOf(man.head.root);
      const s = sizeOf(man.head.skins[0]!.mesh);
      const c = sizeOf(own.node);
      const taken = man.drawAt(world, 0, { play: { name, step: steps.out! + 2 }, face: still });
      expect(taken.cigar).not.toBe("head");
      const ch = sizeOf(own.node);
      for (let i = 0; i < 3; i++) {
        expect(h[i]!, `the head's root with ${trial} on the node`).toBeCloseTo(trial, 6);
        expect(s[i]!, `the head's skin with ${trial} on the node`).toBeCloseTo(skinOwn[i]! * trial, 5);
        expect(c[i]!, `the cigar in his mouth with ${trial} on the node`).toBeCloseTo(cigarOwn[i]! * trial, 5);
        expect(ch[i]!, `the cigar in his hand with ${trial} on the node`).toBeCloseTo(cigarOwn[i]! * trial, 5);
      }
      man.body.mount.scale.set(inFile[0]!, inFile[1]!, inFile[2]!);
    }
    man.drawAt(world, 0, { face: still });
  });

  built("SKIPPED with no built files of Sal on this machine. With them: `sal:places` puts the eyes and the mouth where they are drawn, to 1 mm: places.json against the man at the file's scale, and with a trial scale on the node every point of the head at mount + scale x (its place - mount)", () => {
    // 1. places.json against the drawn man, at the file's scale
    const lines: string[] = [];
    for (const name of ["eyes", "mouth"] as const) {
      const d = far(held[name], atFile[name]);
      lines.push(`${name} ${(d * 1000).toFixed(3)} mm`);
      expect(d, `${name} of places.json against the drawn man: run npm run sal:places`).toBeLessThanOrEqual(MM);
    }
    // 2. the mouth is on the drawn lips: no further from the skin's nearest point than 1 mm past the lips' own gap
    const still = stillFace();
    const world = emptyWorld(config, 1);
    for (const trial of TRIALS) {
      man.body.mount.scale.setScalar(trial);
      const now = placesOf(man, { body: "", head: "" });
      const k = trial / inFile[0]!;
      const want = (p: readonly number[]): number[] => p.map((n, i) => atFile.mount[i]! + k * (n - atFile.mount[i]!));
      for (const name of ["eyes", "mouth"] as const) {
        const d = far(now[name], want(atFile[name]));
        lines.push(`${name} with ${trial} on the node ${(d * 1000).toFixed(3)} mm from mount + scale x (place - mount); it moved ${(far(now[name], atFile[name]) * 1000).toFixed(1)} mm`);
        // places.json rounds to a tenth of a millimetre, and the scale multiplies that rounding
        expect(d, `${name} with ${trial} on the node`).toBeLessThanOrEqual(MM);
      }
      expect(far(now.mount, atFile.mount), "the mount does not move with its own scale").toBeLessThanOrEqual(1e-6);
      expect(now.head.radiusM).toBeCloseTo(atFile.head.radiusM * k, 3);
      man.body.mount.scale.set(inFile[0]!, inFile[1]!, inFile[2]!);
    }
    man.drawAt(world, 0, { face: still });
    console.log(`MEASURED the places of the drawn head: ${lines.join("; ")}`);
  });
});
