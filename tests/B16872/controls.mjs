import assert from "node:assert/strict";
import { voicedAttack } from "../../pipeline/sound/lib/voiced-attack.mjs";
import { encodeCurve, decodeCurve } from "../../pipeline/faces/lib/format.mjs";

const hz = 60, frames = 45, rate = 48000, hop = rate / hz;
const face = {id:"F1.07", man:"Sal", kind:"sound", silent:false, words:[], hz, frames,
  made:{route:"pulses"}, timing:{from:"pulses"}, marks:[], curves:{jawOpen:0, mouthClose:4, mouthShrugLower:153}};
const silent = () => new Float32Array(frames * hop);
const tone = (gain, freq = 180) => silent().map((_, i) => gain * Math.sin(2 * Math.PI * freq * i / rate));
let seed = 113;
const noise = silent().map(() => {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  return .5 * (seed / 2**32 - .5);
});
const run = (samples, extra = {}) => {
  const input = {...face, ...extra};
  const original = structuredClone(input), copy = samples.slice();
  const result = voicedAttack(input, {samples,rate});
  assert.deepEqual(input, original);
  assert.deepEqual(samples, copy);
  assert.deepEqual({...result, curves:{...result.curves, jawOpen:input.curves.jawOpen}}, original);
  return decodeCurve(result.curves.jawOpen, frames);
};
const zero = x => x === 0, open = x => x > 0;
const click = silent();
click[5*hop] = 1;
const shortTone = silent();
shortTone.set(tone(.8).subarray(0,hop),5*hop);
for (const input of [silent(),click,shortTone,noise,tone(.008)]) assert.ok(run(input).every(zero));
console.log("PASS silence, single impulse, short periodic transient, unvoiced noise, subfloor tone");
for (const [gain,freq] of [[.027,150],[.06,210],[.25,180],[.8,270]]) {
  const curve = run(tone(gain,freq));
  assert.ok(curve.slice(0,3).every(zero));
  assert.ok(curve.slice(4,-1).every(open));
  assert.ok(curve.at(-1) === 0 && Math.max(...curve) <= .04);
  if (gain === .027) assert.equal(curve[3],0);
  console.log(JSON.stringify({gain, freq, first:curve.findIndex(open), peak:Math.max(...curve)}));
}
const voice = tone(.2);
const spaced = voice.slice();
spaced.set(noise.subarray(8*hop,10*hop),8*hop);
spaced.fill(0,16*hop,21*hop);
spaced.set(noise.subarray(30*hop),30*hop);
const v = run(spaced);
assert.ok(v.slice(4,17).every(open));
assert.ok(v.slice(17,23).every(zero));
assert.ok(v.slice(24,31).every(open));
assert.ok(v.slice(37).every(zero));
console.log("PASS noisy peak gap, stop, restart and bounded dropout", JSON.stringify([...v].map(x=>Math.round(x*255))));
const quietTail = voice.slice();
quietTail.set(tone(.018).subarray(10*hop),10*hop);
const held = run(quietTail);
assert.ok(held[13] > 0 && held[18] === 0);
const altered = voice.slice();
altered.set(noise.subarray(12*hop),12*hop);
assert.deepEqual(run(altered).slice(0,13), run(voice).slice(0,13));
assert.deepEqual(run(voice.slice(0,12*hop)).slice(0,13), run(voice).slice(0,13));
console.log("PASS gain hysteresis and prefix causality");
for (const kind of ["teeth","closed","rest"]) {
  const c = run(voice,{marks:[[kind,8,12,10]]});
  assert.ok(c[7] > 0 && c.slice(8,15).every(zero) && c[15] > 0);
}
const authored = new Float64Array(frames);
authored.set([.04,.1,.15,.1,.05],14);
authored.set([.06,.08,.06],29);
const curves = {...face.curves, jawOpen:encodeCurve(authored)};
const active = run(voice,{curves});
assert.ok(active[10] > 0);
assert.deepEqual(active.slice(14),decodeCurve(curves.jawOpen, frames).slice(14));
for (const extra of [{id:"F1.09"},{man:"Donnie"},{silent:true},{kind:"line"},{words:[[0,8,"word"]]},
  {made:{route:"letters"}},{timing:{from:"letters"}}]) {
  const other = {...face,...extra};
  assert.equal(voicedAttack(other,{samples:voice,rate}),other);
}
console.log("PASS closure and re-arm, teeth, rest, authored motion, silent acts, regular faces and other aliases");
