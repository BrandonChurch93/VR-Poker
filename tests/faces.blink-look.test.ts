// UNDER A BLINK THE LIDS LET GO OF THE LOOK (lead's ruling B1583 (2), (3)).
// The page keeps a look's four shapes (eyeLookUp, Down, In, Out of each eye) on the skin while a blink passes. On the
// three men's heads those shapes carry the lids after the eyeball, and a lid that has gone up with the eye is not met
// by the other at eyeBlink 1: MEASURED from the seat at frame 0 of hand.before-draw (eyeLookUp 0.4666 and eyeLookIn /
// eyeLookOut 0.9 on Vince, the head pitched 14.96 degrees down), Vince's eyes stood 103 and 162 px open on rough and
// 134 and 149 on film at a full blink.
// The rule, one for the three men, where the look's weights are laid on a head (applyFace, src/faces/head.ts): on the
// skin a look's shape weighs (1 minus that eye's blink), the blink counted as a share of the weight at which the
// head's lids meet (extras.blinkShutAt, 1 where the file names none). So at a full blink the lids stand where eyeBlink
// alone puts them, for any look, and with no blink every weight is as the face gives it. An eyeball that is a piece
// of its own (its own node and mesh) keeps its look whole: its turn is not a shape and is not touched.
// Asked here on the six head files as they stand in public/assets/men, loaded with three's own loader (the pictures
// left out: none can be read without a page, and none is asked about). No picture is drawn: what a blink then looks
// like from the seat is not said by this file.
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { applyFace, headOf } from "../src/faces/head";
import type { Head } from "../src/faces/head";
import type { Face } from "../src/faces/types";
import type { ManName } from "../src/game/events";

const RAD = Math.PI / 180;
const LOOK_NAMES = ["eyeLookUp", "eyeLookDown", "eyeLookIn", "eyeLookOut"].flatMap((n) => [`${n}Left`, `${n}Right`]);
/** A look: the shapes on the skin and the turn of each eyeball that goes with them (radians; pitch down and yaw to his left are positive). */
interface Look {
  shapes: Record<string, number>;
  eyes: { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } };
}
const both = (yaw: number, pitch: number): Look["eyes"] => ({ left: { yaw, pitch }, right: { yaw, pitch } });
const LOOKS: Record<string, Look> = {
  "up 1": { shapes: { eyeLookUpLeft: 1, eyeLookUpRight: 1 }, eyes: both(0, -22 * RAD) },
  "down 1": { shapes: { eyeLookDownLeft: 1, eyeLookDownRight: 1 }, eyes: both(0, 26 * RAD) },
  "in 1": { shapes: { eyeLookInLeft: 1, eyeLookInRight: 1 }, eyes: { left: { yaw: -30 * RAD, pitch: 0 }, right: { yaw: 30 * RAD, pitch: 0 } } },
  "out 1": { shapes: { eyeLookOutLeft: 1, eyeLookOutRight: 1 }, eyes: { left: { yaw: 32 * RAD, pitch: 0 }, right: { yaw: -32 * RAD, pitch: 0 } } },
  // what the page laid on Vince's skin at frame 0 of hand.before-draw (read off the page's own meshes)
  "frame 0 of hand.before-draw": { shapes: { eyeLookInLeft: 0.9, eyeLookOutRight: 0.9, eyeLookUpLeft: 0.4666, eyeLookUpRight: 0.4666 }, eyes: both(-27 * RAD, -10.27 * RAD) },
};
/** Shapes that are not a look and not a blink, so "every weight as today" asks more than the eyes. */
const OTHER: Record<string, number> = { jawOpen: 0.3, eyeSquintLeft: 0.5, eyeSquintRight: 0.25, mouthSmileLeft: 1, browDownRight: 0.4 };

const loaded = async (file: string): Promise<THREE.Object3D> => {
  const bytes = readFileSync(file);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  delete json.images;
  delete json.textures;
  delete json.samplers;
  for (const m of json.materials ?? []) {
    delete m.normalTexture;
    delete m.occlusionTexture;
    delete m.emissiveTexture;
    delete m.pbrMetallicRoughness?.baseColorTexture;
    delete m.pbrMetallicRoughness?.metallicRoughnessTexture;
  }
  let text = JSON.stringify(json);
  while (text.length % 4) text += " ";
  const head = new TextEncoder().encode(text);
  const rest = bytes.subarray(20 + jsonLength);
  const out = new Uint8Array(20 + head.length + rest.length);
  const o = new DataView(out.buffer);
  o.setUint32(0, 0x46546c67, true);
  o.setUint32(4, 2, true);
  o.setUint32(8, out.length, true);
  o.setUint32(12, head.length, true);
  o.setUint32(16, 0x4e4f534a, true);
  out.set(head, 20);
  out.set(rest, 20 + head.length);
  return (await new GLTFLoader().parseAsync(out.buffer, "")).scene;
};

const faceOf = (look: Look, blinkLeft: number, blinkRight: number): Face =>
  ({ shapes: { ...OTHER, ...look.shapes, eyeBlinkLeft: blinkLeft, eyeBlinkRight: blinkRight }, eyes: look.eyes }) as unknown as Face;

/** What stands on the head's skin after a face is laid: every shape name with its weight, and it must be the same on every mesh that carries the name. */
const laid = (head: Head): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const { mesh, at } of head.skins) {
    for (const name in at) {
      const v = mesh.morphTargetInfluences![at[name]!]!;
      if (name in out) expect(v, `${name} on ${mesh.name}`).toBe(out[name]);
      out[name] = v;
    }
  }
  return out;
};
const turnsOf = (head: Head): number[] => [...(head.eyes.left?.quaternion.toArray() ?? []), ...(head.eyes.right?.quaternion.toArray() ?? [])];

for (const man of ["Sal", "Vince", "Donnie"] as ManName[]) {
  for (const tier of ["film", "rough"] as const) {
    const file = `public/assets/men/${man.toLowerCase()}-head.${tier}.glb`;
    const there = existsSync(file);
    describe(`${man}'s ${tier} head (${file}): under a blink the lids let go of the look`, () => {
      if (!there) console.log(`faces: ${file} is not there; the blink's rule was not asked of ${man}'s ${tier} head`);

      it.skipIf(!there)("its eyeballs are a piece of their own: each its own node with its own mesh and no shape, and the eight look shapes stand on the skin", async () => {
        const head = headOf(man, tier, await loaded(file));
        const skins = new Set(head.skins.map((s) => s.mesh as THREE.Object3D));
        for (const side of ["left", "right"] as const) {
          const ball = head.eyes[side];
          expect(ball, `${side} eyeball`).not.toBeNull();
          let meshes = 0;
          let withShapes = 0;
          ball!.traverse((o) => {
            if (!(o as THREE.Mesh).isMesh) return;
            meshes += 1;
            if (skins.has(o)) withShapes += 1;
          });
          expect(meshes, `${side} eyeball's meshes`).toBeGreaterThan(0);
          expect(withShapes, `${side} eyeball's meshes that carry shapes`).toBe(0);
        }
        const onSkin = LOOK_NAMES.filter((n) => head.names.includes(n));
        console.log(`faces: ${man}'s ${tier} head: the eyeballs are a piece of their own (own node, own mesh, no shape); ${onSkin.length} of the 8 look shapes on ${head.skins.length} mesh(es) with shapes; blinkShutAt ${JSON.stringify(head.numbers.blinkShutAt)} from the ${head.numbersFrom}`);
        expect(onSkin).toEqual(LOOK_NAMES);
      });

      it.skipIf(!there)("at eyeBlink 1 the skin's look weights read 0 and the blink 1 at every look, and the eyeballs' turn is whole", async () => {
        const head = headOf(man, tier, await loaded(file));
        for (const [name, look] of Object.entries(LOOKS)) {
          applyFace(head, faceOf(look, 0, 0));
          const open = turnsOf(head);
          applyFace(head, faceOf(look, 1, 1));
          const on = laid(head);
          for (const n of LOOK_NAMES) expect(on[n], `${name}: ${n}`).toBe(0);
          expect([on.eyeBlinkLeft, on.eyeBlinkRight], name).toEqual([1, 1]);
          for (const [n, v] of Object.entries(OTHER)) if (n in on) expect(on[n], `${name}: ${n}`).toBe(v);
          expect(turnsOf(head), `${name}: the eyeballs' turn`).toEqual(open);
          expect(open.length).toBe(8);
        }
      });

      it.skipIf(!there)("at eyeBlink 0 every weight is as the face gives it", async () => {
        const head = headOf(man, tier, await loaded(file));
        for (const [name, look] of Object.entries(LOOKS)) {
          const face = faceOf(look, 0, 0);
          applyFace(head, face);
          const on = laid(head);
          for (const n of Object.keys(on)) expect(on[n], `${name}: ${n}`).toBe(face.shapes[n] ?? 0);
        }
      });

      it.skipIf(!there)("between, a look weighs (1 minus the blink); each eye by its own blink; and by the share of the weight at which the head's lids meet", async () => {
        const head = headOf(man, tier, await loaded(file));
        const look = LOOKS["frame 0 of hand.before-draw"]!;
        applyFace(head, faceOf(look, 0.5, 0.5));
        let on = laid(head);
        for (const n of LOOK_NAMES) expect(on[n], n).toBeCloseTo((look.shapes[n] ?? 0) * 0.5, 12);
        expect([on.eyeBlinkLeft, on.eyeBlinkRight]).toEqual([0.5, 0.5]);
        // his left eye shut, his right open
        applyFace(head, faceOf(look, 1, 0));
        on = laid(head);
        for (const n of LOOK_NAMES) expect(on[n], n).toBe(n.endsWith("Left") ? 0 : (look.shapes[n] ?? 0));
        // a head whose lids meet at 0.8: at 0.8 the look has let go, at 0.4 by half
        const shutEarly: Head = { ...head, numbers: { ...head.numbers, blinkShutAt: { left: 0.8, right: 0.8 } } };
        applyFace(shutEarly, faceOf(look, 0.8, 0.8));
        on = laid(head);
        for (const n of LOOK_NAMES) expect(on[n], n).toBe(0);
        applyFace(shutEarly, faceOf(look, 0.4, 0.4));
        on = laid(head);
        for (const n of LOOK_NAMES) expect(on[n], n).toBeCloseTo((look.shapes[n] ?? 0) * 0.5, 12);
      });
    });
  }
}
