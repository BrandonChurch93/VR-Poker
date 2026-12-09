#!/usr/bin/env node
// `node tools/sal_fold1_one_track.mjs [--check]`: sal.action.fold.1, ONE TRACK for the left arm on both tiers
// (the lead's ruling B4569 (3)).
//
// Why. c77db17fd (tools/sal_mend_fold_glass.mjs) steered the fold's left arm away from the standing glass on
// each tier by that tier's OWN skinned left-hand points (film 956 points, rough 368), so the two body files
// came to differ in two channels of the clip, upper_arm_L and forearm_L rotation, at keys 3 to 9 of 11, and
// the left hold stood up to 9.98 mm apart between the tiers (22 of 33 steps). The film's arm holds both
// tiers' glass bar, so one track is kept: the film's.
//
// What it does. It reads public/assets/men/sal-body.film.glb and public/assets/men/sal-body.rough.glb, finds
// in each the clip sal.action.fold.1 and its rotation channels of upper_arm_L and forearm_L, and writes the
// film file's keys 3 to 9 of those two channels over the rough file's, number for number, IN PLACE in the
// rough file's bytes: no accessor, no view, no length and no other byte moves. The film file is only read.
//
// It stops, writing nothing, with a plain line when the two files do not stand as the print found them:
// another count of keys, key times that differ, keys outside 3 to 9 that differ, a hand_L rotation that
// differs, a key store that is not plain float quaternions, or a key store another sampler or accessor
// also reads (a write there would move another clip).
//
// A second run finds the keys the same and writes nothing. `--check` never writes; it ends with exit code 1
// when a write is due.
//
// After a write the rough body's records are made again by the repo's own command: `npm run sal:cap`
// (rough.cap.json holds the sha256 of the rough body with the cap where it stood; rough.cloth.json holds the
// file's sha256).
//
// Only the tree's file is written. A body under out/work/sal, if a machine has one, is not touched; a body
// built again by `npm run sal:body` needs tools/sal_mend_fold_glass.mjs and then this tool again.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILM = resolve(root, "public/assets/men/sal-body.film.glb");
const ROUGH = resolve(root, "public/assets/men/sal-body.rough.glb");
const CLIP = "sal.action.fold.1";
const BONES = ["upper_arm_L", "forearm_L"];
const SAME_BONE = "hand_L";
const KEYS = 11;
const FIRST = 3;
const LAST = 9;
const check = process.argv.includes("--check");

const stop = (line) => {
  console.error(`sal_fold1_one_track STOPPED, nothing written: ${line}`);
  process.exit(2);
};
const sha = (b) => createHash("sha256").update(b).digest("hex");

const open = (file) => {
  const buf = Buffer.from(readFileSync(file));
  if (buf.readUInt32LE(0) !== 0x46546c67) stop(`${file} is not a .glb file`);
  const jsonLen = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a) stop(`${file}: the first chunk is not JSON`);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binHead = 20 + jsonLen;
  if (buf.readUInt32LE(binHead + 4) !== 0x004e4942) stop(`${file}: the second chunk is not BIN`);
  return { file, buf, json, bin: binHead + 8 };
};

const SIZE = { SCALAR: 1, VEC4: 4 };
/** Where an accessor's plain floats lie in the file: [first byte, count of floats]. */
const span = (g, i, type) => {
  const acc = g.json.accessors[i];
  const bv = g.json.bufferViews[acc.bufferView];
  if (acc.componentType !== 5126 || acc.type !== type) stop(`${g.file}: accessor ${i} is ${acc.type}/${acc.componentType}, not float ${type}`);
  if (acc.sparse) stop(`${g.file}: accessor ${i} is sparse`);
  if (bv.byteStride && bv.byteStride !== SIZE[type] * 4) stop(`${g.file}: accessor ${i} lies in a view with a stride`);
  if ((bv.buffer ?? 0) !== 0) stop(`${g.file}: accessor ${i} is not in the file's own buffer`);
  return [g.bin + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0), acc.count * SIZE[type]];
};
const floats = (g, [at, n]) => Float32Array.from({ length: n }, (_, k) => g.buf.readFloatLE(at + k * 4));
const bytes = (g, [at, n]) => g.buf.subarray(at, at + n * 4);

const channel = (g, bone) => {
  const clips = g.json.animations.filter((a) => a.name === CLIP);
  if (clips.length !== 1) stop(`${g.file}: ${clips.length} clips named ${CLIP}`);
  const clip = clips[0];
  const found = clip.channels.filter((c) => c.target.path === "rotation" && g.json.nodes[c.target.node]?.name === bone);
  if (found.length !== 1) stop(`${g.file}: ${found.length} rotation channels of ${bone} in ${CLIP}`);
  const s = clip.samplers[found[0].sampler];
  const times = span(g, s.input, "SCALAR");
  const keys = span(g, s.output, "VEC4");
  if (times[1] !== KEYS || keys[1] !== KEYS * 4) stop(`${g.file}: ${bone} has ${times[1]} key times and ${keys[1] / 4} keys, not ${KEYS}`);
  return { bone, output: s.output, times, keys, how: s.interpolation ?? "LINEAR" };
};

/** No other sampler and no other accessor may read the bytes that are written. */
const aloneInFile = (g, ch) => {
  let users = 0;
  for (const a of g.json.animations) for (const s of a.samplers) if (s.output === ch.output || s.input === ch.output) users++;
  if (users !== 1) stop(`${g.file}: the keys of ${ch.bone} (accessor ${ch.output}) are read by ${users} samplers`);
  const [at, n] = ch.keys;
  const end = at + n * 4;
  const CS = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
  const TN = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
  g.json.accessors.forEach((acc, i) => {
    if (i === ch.output || acc.bufferView === undefined) return;
    const bv = g.json.bufferViews[acc.bufferView];
    const el = CS[acc.componentType] * TN[acc.type];
    const a0 = g.bin + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const a1 = a0 + (acc.count - 1) * (bv.byteStride ?? el) + el;
    if (a0 < end && a1 > at) stop(`${g.file}: accessor ${i} reads bytes of the keys of ${ch.bone} (accessor ${ch.output})`);
  });
};

const film = open(FILM);
const rough = open(ROUGH);
const roughShaBefore = sha(rough.buf);
const roughSizeBefore = rough.buf.length;
const filmShaBefore = sha(film.buf);

// hand_L's rotation is the same in both files, number for number (the print's finding; the hold hangs on it).
{
  const f = channel(film, SAME_BONE);
  const r = channel(rough, SAME_BONE);
  if (!bytes(film, f.times).equals(bytes(rough, r.times)) || !bytes(film, f.keys).equals(bytes(rough, r.keys))) stop(`${SAME_BONE}'s rotation in ${CLIP} is not the same in the two files`);
}

let written = 0;
const lines = [];
for (const bone of BONES) {
  const f = channel(film, bone);
  const r = channel(rough, bone);
  if (f.how !== r.how) stop(`${bone}: the two files step between keys in two ways (${f.how}, ${r.how})`);
  if (!bytes(film, f.times).equals(bytes(rough, r.times))) stop(`${bone}: the key times differ between the two files`);
  aloneInFile(rough, r);
  const fq = floats(film, f.keys);
  const rq = floats(rough, r.keys);
  let most = 0;
  let mostAt = -1;
  const differ = [];
  for (let k = 0; k < KEYS; k++) {
    let same = true;
    let dot = 0;
    for (let c = 0; c < 4; c++) {
      if (film.buf.readUInt32LE(f.keys[0] + (k * 4 + c) * 4) !== rough.buf.readUInt32LE(r.keys[0] + (k * 4 + c) * 4)) same = false;
      dot += fq[k * 4 + c] * rq[k * 4 + c];
    }
    if (same) continue;
    if (k < FIRST || k > LAST) stop(`${bone}: key ${k} differs between the two files; only keys ${FIRST} to ${LAST} may`);
    differ.push(k);
    const deg = (2 * Math.acos(Math.min(1, Math.abs(dot))) * 180) / Math.PI;
    if (deg > most) {
      most = deg;
      mostAt = k;
    }
  }
  const times = Array.from(floats(film, f.times), (t) => Math.round(t * 15));
  lines.push(`${bone}: ${differ.length} of ${KEYS} keys differ${differ.length ? ` (keys ${differ.join(", ")}; steps ${differ.map((k) => times[k]).join(", ")}; most ${most.toFixed(3)} degrees at key ${mostAt})` : ""}`);
  if (differ.length === 0) continue;
  // the film's keys FIRST..LAST over the rough's, byte for byte
  const from = f.keys[0] + FIRST * 16;
  const to = r.keys[0] + FIRST * 16;
  film.buf.copy(rough.buf, to, from, from + (LAST - FIRST + 1) * 16);
  written += differ.length;
}

for (const l of lines) console.log(`sal_fold1_one_track: ${l}`);
if (sha(film.buf) !== filmShaBefore) stop("the film file's bytes moved in memory");
if (rough.buf.length !== roughSizeBefore) stop("the rough file's length moved");
const roughShaAfter = sha(rough.buf);
console.log(`sal_fold1_one_track: film ${film.buf.length} bytes sha256 ${filmShaBefore.slice(0, 12)} (read only)`);
if (written === 0) {
  console.log(`sal_fold1_one_track: rough ${roughSizeBefore} bytes sha256 ${roughShaBefore.slice(0, 12)}; the two channels are the film's already; nothing to write`);
  process.exit(0);
}
if (check) {
  console.log(`sal_fold1_one_track: --check: ${written} keys are due; rough ${roughSizeBefore} bytes sha256 ${roughShaBefore.slice(0, 12)} would become ${roughShaAfter.slice(0, 12)}; nothing written`);
  process.exit(1);
}
writeFileSync(ROUGH, rough.buf);
console.log(`sal_fold1_one_track: ${written} keys written; rough ${roughSizeBefore} bytes sha256 ${roughShaBefore.slice(0, 12)} -> ${rough.buf.length} bytes sha256 ${roughShaAfter.slice(0, 12)}`);
console.log("sal_fold1_one_track: now run `npm run sal:cap` (rough.cap.json and rough.cloth.json name the rough body)");
