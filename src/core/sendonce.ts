// B4797 (3), ONE TRIAL, not landed: each load is sent to the drawer once a frame.
//
// The film tier draws a frame in 16 samples and the scene is made ready before each. Where nothing moved
// between two samples the same rows and the same bones were marked for sending again each time: a seated
// film frame sent 641 calls for 41 loads, each load's 16 calls the same bytes (MEASURED Dec 9, 2026, 12:23 to
// 12:28 AM MT, software drawing, no graphics card; tests/page.b4797-uploads holds the row and its bar).
//
// Here a row or a set of bones is marked for sending only when its bytes are not the bytes the drawer was
// last sent. The copy they are held against is taken at the moment three.js sends (its own callback after a
// send), never at the moment of marking: what is compared is what the drawer has.
//
// What is not shown by this file: that a frame or a reload takes fewer seconds. Nothing here has run on a
// headset.
import * as THREE from "three";

const bytesOf = (view: ArrayBufferView): Uint8Array => new Uint8Array(view.buffer, view.byteOffset, view.byteLength);

/** Whether two runs of bytes are the same, four at a time where both allow it. */
const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.byteLength !== b.byteLength) return false;
  let i = 0;
  if (a.byteOffset % 4 === 0 && b.byteOffset % 4 === 0) {
    const words = a.byteLength >>> 2;
    const x = new Uint32Array(a.buffer, a.byteOffset, words);
    const y = new Uint32Array(b.buffer, b.byteOffset, words);
    for (let w = 0; w < words; w++) if (x[w] !== y[w]) return false;
    i = words * 4;
  }
  for (; i < a.byteLength; i++) if (a[i] !== b[i]) return false;
  return true;
};

/** The bytes as they were sent, kept in room of their own (the same room again while the length stays). */
const keep = <K extends object>(sent: WeakMap<K, Uint8Array>, of: K, now: Uint8Array): void => {
  const before = sent.get(of);
  if (before && before.byteLength === now.byteLength) before.set(now);
  else sent.set(of, now.slice());
};

const sentRows = new WeakMap<THREE.BufferAttribute, Uint8Array>();

/**
 * In place of `attribute.needsUpdate = true`, after the rows were written: the rows are marked for sending
 * only when they are not the bytes last sent. Rows never sent yet are always marked.
 */
export const sendIfChanged = (attribute: THREE.BufferAttribute): void => {
  const sent = sentRows.get(attribute);
  if (sent && sameBytes(sent, bytesOf(attribute.array as ArrayBufferView))) return;
  if (!sent) attribute.onUpload(() => keep(sentRows, attribute, bytesOf(attribute.array as ArrayBufferView)));
  attribute.needsUpdate = true;
};

const sentBones = new WeakMap<THREE.DataTexture, Uint8Array>();
const bonesKept = new WeakSet<THREE.DataTexture>();
let bonesAsked = false;

/**
 * Once, where the drawer is made: a skeleton's bones are marked for sending only when they are not the bytes
 * last sent. three.js marks them every time `update` runs; here `update` makes the same numbers the same way
 * and the mark is held back while the numbers are the ones the drawer has. A bone texture whose own callback
 * after a send belongs to someone else is left as three.js has it: marked every time.
 */
export const sendBonesIfChanged = (): void => {
  if (bonesAsked) return;
  bonesAsked = true;
  const update = THREE.Skeleton.prototype.update;
  THREE.Skeleton.prototype.update = function (this: THREE.Skeleton): void {
    const texture = this.boneTexture;
    if (!texture) {
      update.call(this);
      return;
    }
    this.boneTexture = null;
    try {
      update.call(this);
    } finally {
      this.boneTexture = texture;
    }
    const data = (texture.image as { data?: ArrayBufferView | null }).data;
    if (!data) {
      texture.needsUpdate = true;
      return;
    }
    if (!bonesKept.has(texture)) {
      if (texture.onUpdate) {
        texture.needsUpdate = true;
        return;
      }
      bonesKept.add(texture);
      texture.onUpdate = () => {
        const now = (texture.image as { data?: ArrayBufferView | null }).data;
        if (now) keep(sentBones, texture, bytesOf(now));
        else sentBones.delete(texture);
      };
    }
    const sent = sentBones.get(texture);
    if (sent && sameBytes(sent, bytesOf(data))) return;
    texture.needsUpdate = true;
  };
};
