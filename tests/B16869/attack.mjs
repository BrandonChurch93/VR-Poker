import assert from "node:assert/strict";
import { supportAttack } from "../../pipeline/sound/lib/gesture-attack.mjs";
import { decodeCurve, encodeCurve } from "../../pipeline/faces/lib/format.mjs";

const rate = 48000, hz = 60, frames = 36, step = rate / hz;
const zeros = () => new Float32Array(frames * step);
const vowel = (i, amplitude = .2) => amplitude * Math.sin(2 * Math.PI * 180 * i / rate);
const jaw = new Float64Array(frames);
jaw.set([.04,.10,.15,.1,.04], 26);
const face = { id: "F1.07", man: "Sal", kind: "sound", silent: false, words: [],
  made: {route: "pulses"}, hz, frames, marks: [["open",27,29,28]], curves: {jawOpen: encodeCurve(jaw)} };
const run = (samples, extra = {}) => decodeCurve(supportAttack({...face, ...extra}, {samples, rate}).curves.jawOpen, frames);
const same = decodeCurve(face.curves.jawOpen, frames);
assert.deepEqual(run(zeros()), same);
const noise = zeros();
let seed = 113;
for (let i = 2 * step; i < 7 * step; i++) {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  noise[i] = (seed / 2**32 - .5) * .6;
}
assert.deepEqual(run(noise), same);
const speech = noise.slice();
for (let i = 9 * step; i < 23 * step; i++) speech[i] = vowel(i);
const attack = run(speech);
assert.ok(attack.slice(0,10).every(x => x === 0));
assert.ok(attack[12] > 0 && attack[12] < same[28]);
assert.deepEqual(attack.slice(24), same.slice(24));
const altered = speech.slice();
altered.fill(.98, 14 * step);
assert.deepEqual(run(altered).slice(0,15), attack.slice(0,15));
const reference = zeros().map((_, i) => vowel(i));
const sustained = run(reference);
assert.equal(sustained[0], 0);
assert.ok(sustained[6] > 0);
assert.deepEqual(sustained.slice(26), same.slice(26));
for (const kind of ["closed", "teeth", "rest"]) {
  const closure = run(reference, {marks: [[kind,8,12,10], ...face.marks]});
  assert.ok(closure[7] > 0 && closure[14] > 0);
  assert.ok(closure.slice(8,13).every(x => x === 0));
}
for (const extra of [{silent:true},{kind:"line"},{man:"Donnie"},{id:"F1.09"},
  {words:[[0,4,"bah"]]},{made:{route:"letters"}}]) assert.deepEqual(run(reference, extra), same);
console.log("attack controls passed");
