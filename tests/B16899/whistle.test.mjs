import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadAll, makeRow, ROOT } from "../../pipeline/faces/faces.mjs";
import { readWav } from "../../pipeline/faces/lib/wav.mjs";
import { checkGestureMotion } from "../../pipeline/sound/lib/gesture-motion.mjs";
import { soundOfSamples } from "../../pipeline/sound/lib/retime.mjs";

// No batch run, approvals, publication or fixture audio. Measure the kept cut
// and bake the script's actual curves in memory. No decoder timing guesses.
const id = "F1.38", source = "audio/voice/cuts/" + id + ".wav";
const rawPath = path.resolve(process.env.B16899_ROOT ?? ROOT, source);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const cut = sha(fs.readFileSync(rawPath)), meta = fs.readFileSync(rawPath.replace(/wav$/, "json"));
assert.equal(cut, "d1e589c1167d1797fe06aa78aab68f30e5740c092823a0bf1ee28bd449aaab33");
assert.equal(sha(meta), "21bd52a8fc4120f5de4abf2fb23ee428cba7fc2800902285a9b618a615daa0e0");
const proposal = { id, cut, man: "Donnie", role: "wordless" };
const pcm = readWav(rawPath), { from, to } = soundOfSamples(pcm.samples, pcm.rate);
const timing = { sound: { from, to }, words: [] };
const side = { ...JSON.parse(meta), timing: { ...timing, cut: cut.slice(0, 16) } };
const timingSha = sha(JSON.stringify(side)).slice(0, 16), alias = id + "." + cut;
const all = loadAll({ needDict: false }), row = all.rows.find(r => r.id === id);
const made = makeRow(all, row, { voice: {
  ...pcm, wavFile: source, wavSeconds: pcm.seconds, timing, timingSha, soundSha: cut.slice(0, 16),
  timingFile: "public/audio/opus/voice/" + alias + ".json", characters: [], wordTimes: [],
} });
const perf = { ...JSON.parse(made.text), id: alias };
const inputs = { rawPath, pcmPath: rawPath, source, side, timingSha,
  item: { pieces: [{ seconds: pcm.seconds }], timing }, record: JSON.parse(JSON.stringify(made.record)) };
const names = ["mouthPucker", "mouthPressLeft", "mouthPressRight"];
const change = (face, name, edit) => {
  const b = Buffer.from(face.curves[name], "base64");
  face.curves[name] = edit(b).toString("base64");
};
const shift = b => Buffer.concat([b.subarray(1), Buffer.alloc(1)]);
const reject = (label, mutate) => test(label, () => {
  const x = structuredClone({ proposal, perf, inputs });
  mutate(x);
  assert.throws(() => checkGestureMotion(x.proposal, x.perf, () => x.inputs), assert.AssertionError);
});

test("Donnie's actual F1.38 whistle, 61 frames with a pulse and two holds", () => {
  assert.equal(perf.frames, 61);
  assert.equal(perf.curves.jawOpen, undefined);
  assert.deepEqual(names.map(k => Math.max(...Buffer.from(perf.curves[k], "base64"))), [26, 22, 22]);
  assert.equal(perf.accents.find(a => a[0] === "beat")[1], 23);
  checkGestureMotion(proposal, perf, () => inputs);
});
for (const name of names) {
  reject(name + " missing", x => delete x.perf.curves[name]);
  reject(name + " flat", x => change(x.perf, name, b => b.fill(0)));
  reject(name + " constant", x => x.perf.curves[name] = 2);
  reject(name + " short", x => change(x.perf, name, b => b.subarray(1)));
  reject(name + " starts active", x => change(x.perf, name, b => b.fill(1, 0, 1)));
  reject(name + " ends active", x => change(x.perf, name, b => b.fill(1, b.length - 1)));
  reject(name + " one frame early", x => change(x.perf, name, shift));
}
reject("pucker and press swapped", ({ perf: { curves: c } }) =>
  [c.mouthPucker, c.mouthPressLeft] = [c.mouthPressLeft, c.mouthPucker]);
reject("all three curves shifted together", x => names.forEach(n => change(x.perf, n, shift)));
reject("extra jaw", x => x.perf.curves.jawOpen = x.perf.curves.mouthPucker);
reject("changed accent", x => x.perf.accents.find(a => a[0] === "beat")[1]++);
reject("changed step timing", x => x.perf.steps.picks[0] = x.perf.steps.picks[0].split("").reverse().join(""));
reject("wrong id", x => x.proposal.id = "F1.39");
reject("wrong role", x => x.proposal.role = "breath-only");
reject("wrong owner", x => x.proposal.man = "Sal");
reject("wrong sidecar", x => x.inputs.side.id = "F1.39");
reject("timing shifted", x => x.inputs.side.timing.sound.from += .01);
reject("wrong pulse record", x => x.inputs.record.id = "F1.39");
reject("wrong cut", x => { x.proposal.cut = "f".repeat(64); x.perf.id = id + "." + x.proposal.cut; });
reject("wrong face owner", x => x.perf.man = "Vince");
reject("different PCM hash", x => x.perf.made.sound = "0".repeat(16));
reject("silent", x => x.perf.silent = true);
reject("no pucker fallback for any other ID", x => {
  x.proposal.id = "F1.37";
  x.perf.id = "F1.37." + cut;
});
