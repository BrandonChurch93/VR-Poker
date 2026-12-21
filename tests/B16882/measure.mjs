// Proposal only. No changes to the eligibility list, ledger or canonical cut/hearing stores.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { twoHalves, HALVES } from "../../pipeline/sound/halves.mjs";
import { pickOneSound, ONE_SOUND } from "../../pipeline/sound/onesound.mjs";
import { burstsOf, stopStartOf } from "../../pipeline/sound/lib/noword.mjs";
import { pulsesFields } from "../../pipeline/sound/lib/laugh.mjs";
import { sha, decode, loudness } from "../../pipeline/sound/lib/files.mjs";
import { clipRuns, db, peak } from "../../tools/lib/audiochecks.mjs";
import { hearFiles, hearCuts, MODELS, TOOL } from "../../pipeline/sound/hear.mjs";

const dir = fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, "");
const id = "F1.41", source = "audio/voice/source/F1.41.take1.wav";
const record = JSON.parse(readFileSync(source.replace(".wav", ".json")));
assert.equal(sha(source), "f37cb4d355ed87db58fdad38d6dbe5230dc247c5e5783ee1f2a71f0d29e45db4");
assert.equal(record.rest.passed, false);
assert.equal(ONE_SOUND.rows.includes(id), false);
const { mono, rate, channels, codec } = decode(source);
assert.deepEqual([rate, channels, codec], [48000, 1, "pcm_s16le"]);
const parts = twoHalves(Int16Array.from(mono, v => v * 32768), rate);
const gap = parts.silence.to - parts.silence.from;
assert(gap >= HALVES.minBetweenSeconds);
const sourceDb = db(peak(mono));
const edgeLimit = sourceDb - HALVES.silenceDbUnderPeak;
const edge = Math.round(rate * 0.020), fade = Math.round(rate * HALVES.fadeSeconds);
const edges = x => [db(peak(x.slice(0, edge))), db(peak(x.slice(-edge)))];
const describe = x => {
  const bursts = burstsOf(x, rate);
  return { peakDb: Math.round(10 * db(peak(x))) / 10, soundSeconds: bursts.lengths.reduce((a,b)=>a+b,0),
    stopStart: stopStartOf(bursts).named, bursts };
};
const choices = parts.stretches.map(({start,end}) => {
  const from = Math.round(start*rate), to = Math.round(end*rate);
  const raw = mono.slice(from,to);
  return {from,to,rawEdges:edges(raw),...describe(raw)};
});
const selected = pickOneSound(choices);
assert.equal(selected, 0);
const save = (name, obj) => writeFileSync(dir + "/" + name, JSON.stringify(obj, null, 2) + "\n");
const files = choices.map(({from,to,rawEdges},i) => {
  const name = i === selected ? id : "second";
  const file = dir + "/" + name + ".wav";
  const len = to-from;
  execFileSync("ffmpeg", ["-v","error","-y","-i",source,"-af",
    `atrim=start_sample=${from}:end_sample=${to},asetpts=PTS-STARTPTS,afade=t=in:ss=0:ns=${fade},afade=t=out:ss=${len-fade}:ns=${fade}`,
    "-c:a","pcm_s16le",file]);
  const audio = decode(file), x = audio.mono;
  assert.deepEqual([audio.rate,audio.channels,audio.codec,x.length],[rate,1,codec,len]);
  const unalteredInterior = x.subarray(fade,len-fade).every((v,k)=>v===mono[from+fade+k]);
  const stats = describe(x), cutEdges = edges(x);
  const fullScale = x.reduce((n,v)=>n+Number(Math.abs(v*32768)>=32767),0);
  const checks = { unalteredInterior, oneBurst: stats.bursts.count===1, duration:stats.soundSeconds>=ONE_SOUND.minSoundSeconds,
    quietRaw:Math.max(...rawEdges)<=edgeLimit, quietBothEnds:Math.max(...cutEdges)<=edgeLimit,
    noClipping:fullScale<3 && clipRuns(x,3)===0, notSilent:stats.peakDb>=-45, noStopStart:!stats.stopStart };
  assert(Object.values(checks).every(Boolean));
  if (i===selected) save(id+".json", {id, speaker:"Donnie", kind:"sound", piece:id, of:"rest9",
    made:"one line alone", take:record.take, model:record.model_sent, text_sent:record.inputs[0].text,
    scene:{file:source,start:from/rate,end:to/rate},seconds:len/rate, words:null,
    proposalOnly:true, listenFirst:true, ...pulsesFields(x,rate)});
  return {file:name+".wav",sha256:sha(file),from,to,seconds:len/rate,rawEdges,cutEdges,fullScale,
    ...loudness(file),...stats,checks};
});
assert.equal(pickOneSound(files),selected);
const proof = {proposalOnly:true, canonicalEligibility:false, source, sourceHash:sha(source), sourceDb, rate,
  samples:mono.length, runs:parts.runs, silence:parts.silence, gapSeconds:Number(gap.toFixed(3)),
  minimumGap:HALVES.minBetweenSeconds, minimumSound:ONE_SOUND.minSoundSeconds, edgeLimit, edge, fade, selected, files};
save("proof.json",proof);
if (process.argv.includes("--hear")) {
  assert.equal(process.env.HF_HUB_OFFLINE,"1");
  const data={heard:{},rows:{}};
  const file=dir+"/"+id+".wav";
  const readers=MODELS.map(m=>hearFiles([file],m,data).get(file));
  const verdict=hearCuts({cutsDir:dir,ids:[id],data,record:false}).rows.get(id);
  save("readers.json",{tool:TOOL,sha256:sha(file),readers,verdict});
  console.log(JSON.stringify({readers,verdict}));
  assert.equal(verdict.pass,true);
}
