// Last pass on the two finished, hand-fitted Vince bodies. From the repository root:
//   node pipeline/blender/vince/variants.mjs --write
//   npx tsx src/scenes/men/clipsteps.tool.ts
//   npx tsx src/scenes/men/tableguard.tool.ts --write
//   npm run men:holds
// With no argument check the shipped pair. No re-export of a skin. A new take
// shares its base's untouched channels and has its own keyed turns
// on the named bones. The table, the glass and the hands still meet on the same steps.
import { readFileSync, writeFileSync } from "node:fs";
import { Euler, Quaternion } from "three";
import assert from "node:assert/strict";

const hz = JSON.parse(readFileSync("config/showcase.json", "utf8")).clock.puppetStepHz;
const prefix = "vince.action.";
// Each beat is [puppet step, local x, y, z in degrees]. The ends are always the old
// entrance and exit. Unspecified steps between beats are eased once, here, not on draw.
const takes = {
  // One deliberate rake through the fan, right wrist following the far card.
  "look-at-his-cards.2": {
    forearm_L: [[5, 1, -5, 2], [12, 1, 6, -2]],
    hand_L: [[5, 0, -7, 1], [12, 2, 6, 1]],
    hand_R: [[6, -4, 4, -3], [13, 5, -5, 4]],
  },
  // A double check of the corner card, peering round his knuckle on the second beat.
  "look-at-his-cards.3": {
    chest: [[5, 0, 1, 0], [8, -1, 0, 0], [12, 1, -2.5, -1]],
    forearm_R: [[5, 2, -4, -1], [8, 0, 0, 0], [12, 4, -4, -3]],
    hand_L: [[5, 6, 3, 0], [8, 0, 0, 0], [12, 7, 5, -2]],
  },
  // A dismissive empty-hand flick across the release. The fan flattens before
  // the push comes to rest and the left hand lets it go on step 9 as in fold.1.
  "fold.3": {
    hand_L: [[3, -3, 7, 0], [6, 0, 0, 0], [10, 0, 0, 0], [13, 4, -5, 1]],
    forearm_R: [[4, 1, 3, 1], [9, -4, -11, 1], [12, -2, -6, 0]],
    hand_R: [[4, -2, 2, 0], [8, 9, -9, 7], [12, 0, 0, -4]],
  },
  // The two fingers tip out towards the dealer, then the wrist folds back in.
  "ask-for-cards.3": {
    forearm_R: [[5, 3, 6, -2], [9, -3, -4, 2], [13, 0, 0, 0]],
    hand_R: [[4, -8, 5, 2], [8, 9, -9, 7], [13, 0, 0, 0]],
    hand_L: [[6, 0, -6, 3], [12, 0, 0, 0]],
  },
  // Either fence the pile with the free hand, or draw that elbow in, then
  // count the stacks with a little double turn. Keep the working wrist exact.
  "pull-in-the-pot.2": {
    upper_arm_L: [[7, 2, 3, 1], [14, 3, 4, 2], [18, 2, 2, 1]],
    forearm_L: [[7, 2, 6, -3], [15, 3, 9, -4], [19, 1, 5, -2]],
    hand_L: [[9, -3, 6, 3], [17, -6, 11, 4]],
  },
  "pull-in-the-pot.3": {
    upper_arm_L: [[7, -2, -3, -1], [12, -2, -4, -1], [19, 0, 0, 0]],
    forearm_L: [[8, -3, -5, 3], [15, 0, 5, 0], [18, -2, -2, 1], [21, 1, 4, 0]],
    hand_L: [[9, 3, -6, 0], [15, 6, 8, 3], [18, -3, 1, 1], [21, 4, 5, 1]],
  },
  // Keep the cards close to his shirt while drinking, lower them as the glass
  // goes down. Only the left arm changes: the fitted rim path is untouched.
  "sip.3": {
    upper_arm_L: [[9, -1, -1, 0], [19, -3, -6, 2], [29, -3, -6, 2], [41, 0, 0, 0]],
    forearm_L: [[11, 1, 2, 0], [20, 6, 10, -4], [29, 6, 10, -4], [40, 0, 0, 0]],
    hand_L: [[12, 0, 0, 0], [21, 4, 9, -3], [30, 4, 9, -3], [40, 0, 0, 0]],
  },
  // Two quite different body accents: tip into one shoulder and catch breath,
  // or shake twice, then carry the last laugh back through the other shoulder.
  "laugh.2": {
    spine_2: [[6, -2, 2, -2.5], [12, 0, 1, -1], [18, -1, -1, 0]],
    chest: [[5, -2, 2, -2], [10, 1, 0, -1], [16, 1, -1, 0]],
    forearm_R: [[6, 2, 10, -3], [12, 0, 0, 0], [17, -1, 4, 1]],
  },
  "laugh.3": {
    spine_2: [[4, 1, -1, 1], [8, -1, 1, 0], [12, 0, -1, 1], [18, -2, -2, 2.5], [22, 0, -2, 1]],
    shoulder_L: [[4, 1, -1, 1], [8, -1, 1, -1], [12, 1, -1, 1], [18, 3, -2, 2]],
    hand_L: [[5, 4, 7, 1], [10, 0, 0, 0], [19, -3, -8, -1]],
  },
  // Rest on the left elbow, or sit square and glance past the other shoulder.
  "lean-back.2": {
    spine_2: [[6, 0, 2, -2], [13, -1, 3, -3], [17, 0, 2, -2]],
    forearm_L: [[6, 2, 5, 2], [14, 3, 8, 3], [18, 1, 4, 1]],
    hand_R: [[7, 4, 10, 1], [15, 2, 7, 0]],
  },
  "lean-back.3": {
    chest: [[6, -1, -1, 1], [10, -1, -5, 2], [15, 0, -3, 1]],
    shoulder_R: [[6, -2, -2, 1], [12, -3, -4, 2], [17, -1, -2, 1]],
    hand_L: [[7, -3, -7, 4], [14, 2, -5, 1]],
  },
};
const names = Object.keys(takes).map((suffix) => prefix + suffix);
const turn = (keys, step) => {
  const i = keys.findIndex(([t]) => t >= step);
  if (!i) return keys[0].slice(1);
  const a = keys[i - 1], b = keys[i];
  const u = (step - a[0]) / (b[0] - a[0]);
  const w = u * u * (3 - 2 * u);
  return a.slice(1).map((v, j) => (v + w * (b[j + 1] - v)) * Math.PI / 180);
};

function finish(raw) {
  assert.equal(raw.readUInt32LE(0), 0x46546c67);
  assert.equal(raw.readUInt32LE(4), 2);
  assert.equal(raw.readUInt32LE(8), raw.length);
  const n = raw.readUInt32LE(12);
  const doc = JSON.parse(raw.subarray(20, 20 + n));
  assert.equal(doc.buffers.length, 1);
  let bin = raw.subarray(28 + n);
  const wristOf = (name) => {
    const clip = doc.animations.find((a) => a.name === name);
    const wrist = clip.channels.find((c) => c.target.path === "rotation" && doc.nodes[c.target.node].name === "hand_R");
    assert(wrist);
    return clip.samplers[wrist.sampler];
  };
  // Strip only our own contiguous tail on a rerun. Never truncate another change.
  const start = doc.animations.findIndex((a) => names.includes(a.name));
  if (start !== -1) {
    const old = doc.animations.splice(start);
    assert.deepEqual(old.map((a) => a.name), names);
    const first = old[0].extras.vinceVariants;
    for (const a of old) assert.deepEqual(a.extras.vinceVariants, first);
    assert.equal(doc.accessors.length, first.accessors + first.added);
    assert.equal(doc.bufferViews.length, first.views + first.added);
    // The two original, sparse right wrist tracks are still in the input.
    // Restore their references before stripping our fitted channels.
    for (const [name, oldOutput] of Object.entries(first.wrists ?? {})) {
      const wrist = wristOf(name);
      assert(wrist.output >= first.accessors && oldOutput < first.accessors);
      wrist.output = oldOutput;
    }
    const last = doc.bufferViews.at(-1);
    assert.equal(last.byteOffset + last.byteLength, bin.length);
    bin = bin.subarray(0, first.bytes);
    doc.bufferViews.length = first.views;
    doc.accessors.length = first.accessors;
  }
  const base = { bytes: bin.length, views: doc.bufferViews.length, accessors: doc.accessors.length, added: 0, wrists: {} };
  const data = [bin];
  let bytes = bin.length;
  const append = (values, type) => {
    const chunk = Buffer.alloc(values.length * 4);
    values.forEach((v, i) => { assert(Number.isFinite(v)); chunk.writeFloatLE(v, i * 4); });
    const bufferView = doc.bufferViews.push({ buffer: 0, byteOffset: bytes, byteLength: chunk.length }) - 1;
    bytes += chunk.length;
    data.push(chunk);
    const count = type === "SCALAR" ? values.length : values.length / 4;
    const limits = type === "SCALAR" ? { min: [0], max: [Math.fround(values.at(-1))] } : {};
    base.added++;
    return doc.accessors.push({ bufferView, componentType: 5126, count, type, ...limits }) - 1;
  };
  const numbers = (index, type) => {
    const a = doc.accessors[index], view = doc.bufferViews[a.bufferView];
    assert.equal(a.type, type);
    assert.equal(a.componentType, 5126);
    assert(!view.byteStride && !a.sparse);
    const offset = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return Array.from({ length: a.count * (type === "SCALAR" ? 1 : 4) }, (_, i) => bin.readFloatLE(offset + 4 * i));
  };
  // Clear the outer band of money with the fingertips, not a translation of
  // the arm. Both sips pass the band on the same four keys in either direction.
  // The longer second take has extra keys *after* 50. Preserve all other values,
  // including every step from arrival at the glass through its return.
  for (const name of [prefix + "sip.1", prefix + "sip.2"]) {
    const wrist = wristOf(name);
    assert.equal(wrist.interpolation, "STEP");
    base.wrists[name] = wrist.output;
    const q = numbers(wrist.output, "VEC4");
    const times = numbers(wrist.input, "SCALAR").map((time) => Math.round(time * hz));
    assert.equal(q.length, 4 * times.length);
    for (const [step, degrees] of [[1, 2], [2, 5], [3, 7], [4, 3]]) {
      const delta = new Quaternion().setFromEuler(new Euler(degrees * Math.PI / 180, 0, 0));
      for (const key of [step, 50 - step]) {
        const at = times.indexOf(key) * 4;
        assert(at >= 0, name + ": missing wrist key " + key);
        new Quaternion().fromArray(q, at).multiply(delta).normalize().toArray(q, at);
      }
    }
    wrist.output = append(q, "VEC4");
  }
  for (const [suffix, layer] of Object.entries(takes)) {
    const source = doc.animations.find((a) => a.name === prefix + suffix.replace(/\.\d+$/, ".1"));
    assert(source && source.samplers.every((s) => s.interpolation === "STEP" && s.input === source.samplers[0].input));
    const target = structuredClone(source);
    target.name = prefix + suffix;
    target.extras = { ...source.extras, vinceVariants: base };
    const times = numbers(source.samplers[0].input, "SCALAR").map((time) => {
      assert(Math.abs(time * hz - Math.round(time * hz)) < 0.001);
      return Math.round(time * hz);
    });
    const end = times.at(-1);
    const grid = Array.from({ length: end + 1 }, (_, i) => i);
    const input = append(grid.map((i) => i / hz), "SCALAR");
    for (const [bone, beats] of Object.entries(layer)) {
      const track = target.channels.find((c) => doc.nodes[c.target.node].name === bone);
      assert(track && track.target.path === "rotation" && !["neck", "head"].includes(bone));
      const sampler = target.samplers[track.sampler];
      const keys = [[0, 0, 0, 0], ...beats, [end, 0, 0, 0]];
      assert(keys.every(([t], i) => i === 0 || t > keys[i - 1][0]));
      const q = numbers(sampler.output, "VEC4");
      assert.equal(q.length, 4 * times.length);
      const values = grid.flatMap((i) => {
        const k = times.findLastIndex((s) => s <= i);
        const sourceQ = q.slice(4 * k, 4 * k + 4);
        const angles = turn(keys, i);
        if (angles.every((a) => a === 0)) return sourceQ;
        const delta = new Quaternion().setFromEuler(new Euler(...angles));
        return new Quaternion(...sourceQ).multiply(delta).normalize().toArray();
      });
      sampler.input = input;
      sampler.output = append(values, "VEC4");
    }
    doc.animations.push(target);
  }
  doc.buffers[0].byteLength = bytes;
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]);
  const header = Buffer.from(raw.subarray(0, 20));
  header.writeUInt32LE(28 + padded.length + bytes, 8);
  header.writeUInt32LE(padded.length, 12);
  const binaryHeader = Buffer.from(raw.subarray(20 + n, 28 + n));
  binaryHeader.writeUInt32LE(bytes, 0);
  return Buffer.concat([header, padded, binaryHeader, ...data]);
}

const pair = ["rough", "film"].map((tier) => {
  const file = "public/assets/men/vince-body." + tier + ".glb";
  const before = readFileSync(file), after = finish(before);
  assert(finish(after).equals(after), "second pass differs: " + file);
  if (!process.argv.includes("--write")) assert(before.equals(after), "run with --write: " + file);
  return { file, after };
});
for (const { file, after } of pair) {
  if (process.argv.includes("--write")) writeFileSync(file, after);
  console.log(file, names.length, "additional stepped performances,", after.length, "bytes");
}
