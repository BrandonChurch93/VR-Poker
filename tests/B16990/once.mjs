// ALREADY SPENT. Provenance of the one authorized batch only. No retries.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {dir,inputs,json,digest,masterHash,receiptHash} from "./input.mjs";
assert.equal(process.argv[2],"B16990-private-initial-batch");
const parts=inputs(),g=json("audio/FORMAT.json").game;
const a=g.effectsAndLoops,b=g.secondChoice;
assert.deepEqual([a.encoder,a.channels,a.sampleRate,a.bitrateKbps,b.encoder,b.effectsAndLoopsKbps],
  ["libopus",2,48000,128,"libmp3lame",192]);
const records=[];
process.umask(0o077);
mkdirSync(dir,{mode:0o700}); // exclusive before any encode, including a partial failure
for(const {raw,...region} of parts){
  for(const [codec,ext,encoder,kbps] of [["opus","ogg",a.encoder,a.bitrateKbps],
    ["mp3","mp3",b.encoder,b.effectsAndLoopsKbps]]){
    const name=region.key+"."+ext;
    const args=["-v","error","-nostdin","-n","-f","s16le","-ar","48000","-ac","2",
      "-i","pipe:0","-map","0:a:0","-af","pan=stereo|c0=c0|c1=c1","-c:a",encoder,
      "-b:a",kbps+"k","-ar","48000","-map_metadata","-1","-fflags","+bitexact","-flags:a","+bitexact",dir+"/"+name];
    execFileSync("ffmpeg",args,{input:raw});
    const bytes=readFileSync(dir+"/"+name);
    records.push({...region,codec,name,kbps,bytes:bytes.length,sha256:digest(bytes)});
  }
}
const evidence={masterHash,receiptHash,records,ffmpeg:execFileSync("ffmpeg",["-version"],{encoding:"utf8"}).split("\n")[0]};
const body=JSON.stringify(evidence,null,2)+"\n";
writeFileSync(dir+"/encoded.json",body,{flag:"wx"});
console.log("one batch",records.length,"receipt",digest(body));
