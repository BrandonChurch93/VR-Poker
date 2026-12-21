// Offline only. One independently pinned capture, not a shipping command.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,realpathSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {audit,run} from "../B16917/stage.mjs";
import {PART_ROWS,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {decode,loudness,sha} from "../../pipeline/sound/lib/files.mjs";
import {db,peak} from "../../tools/lib/audiochecks.mjs";
import {levelLufs,truePeakDb} from "../../tools/lib/mixer.mjs";
import {bedIdsFrom,classOf,gainDbOf,trimDbOf} from "../../src/sound/levels.ts";

const root=fileURLToPath(new URL("../../",import.meta.url));
const work=join(root,"out/work/B16917");
const json=name=>JSON.parse(readFileSync(join(root,name)));
const rows=json("sound/sounds.json").sounds;
const row=rows.find(r=>r.id==="tape.load"),mix=json("config/showcase.json").mix;
const first="972dea7b5b09b22cc258c7ea5838497421865f52";
const firstHash="698b9206544d8ff70f8a7312830999a2f5edb450a582e168bc4e48685ad3bf19";
const hash=b=>createHash("sha256").update(b).digest("hex");
const git=(...args)=>execFileSync("git",args,{cwd:root,env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
const finite=n=>{assert(Number.isFinite(n),"missing level");return n};
const rate=48000;

export function preflight(commit,ledger,pins){
  assert(!partsMayBuy().ok && !row.loop && row.kind==="one" && row.keep===1 && row.takes===1);
  assert(/^[a-f0-9]{40}$/.test(commit),"immutable SHA required");
  git("merge-base","--is-ancestor",first,commit);
  const csv=git("cat-file","blob",commit+":audio/LEDGER.csv");
  const state=audit(csv,ledger);
  const keys=PART_ROWS[row.id].parts.map(p=>p.key);
  assert.equal(state.remaining,0,"missing parts: "+keys.slice(state.parts.length).join(", "));
  assert.deepEqual(state.parts.map(x=>x.p.key),keys);
  for(const part of state.parts){
    const path="audio/sfx/source/"+part.file;
    const wav=git("cat-file","blob",commit+":"+path);
    if(part.p.key==="T1"){
      assert.equal(hash(wav),firstHash,"different T1");
      assert.deepEqual(git("cat-file","blob",commit+":audio/records/tape.load.T1.md"),
        git("cat-file","blob",first+":audio/records/tape.load.T1.md"),"changed first receipt");
    }
  }
  assert(pins.length===6 && new Set(pins).size===6 && pins.every(p=>/^[0-9a-f]{64}$/.test(p)),
    "six distinct custody/blind pins required");
  assert.equal(realpathSync(work),work);
  assert(!existsSync(join(work,"evidence/composition.json")),"do not reassemble");
}

// One native stereo file, one arithmetic mono playback view. No downmix is substituted
// for a master. Calculate both levels from actual decoded channels, never metadata.
export function levels(chans){
  assert(chans.length===2 && chans[0].length===chans[1].length && chans[0].length>0);
  const folded=chans[0].map((v,i)=>(v+chans[1][i])/2);
  const view=channels=>{
    const {lufs,measure}=levelLufs(channels,rate);
    const peakDb=finite(db(Math.max(...channels.map(s=>peak(s)))));
    const tp=finite(truePeakDb(channels));
    assert(tp<=mix.truePeakMaxDb,"true peak exceeded");
    return {lufs:finite(lufs),measure,peakDb,tp};
  };
  const stereo=view(chans),mono=view([folded]);
  const cls=classOf(row,bedIdsFrom(rows));
  const answer=gainDbOf(cls,stereo,mix);
  assert(cls==="sound" && answer.gainDb===0 && answer.targetLufs===null,"unexpected normalization");
  return {stereo,mono,baseGainDb:answer.gainDb,trimDb:trimDbOf(row.id,mix)};
}

function report(dir,filename,proof,frames){
  const file=join(dir,filename);
  assert.equal(realpathSync(file),file);
  assert.equal(sha(file),proof.sha256);
  const d=decode(file),ffmpeg=loudness(file);
  assert.equal(d.rate,rate); assert.equal(d.channels,2);
  assert.equal(d.codec,proof.codec); assert.equal(d.mono.length,frames);
  assert(finite(ffmpeg.truePeak)<=mix.truePeakMaxDb);
  finite(ffmpeg.lufs);
  const tags=JSON.parse(execFileSync("ffprobe",["-v","error","-show_entries",
    "stream=codec_type:stream_tags:format_tags","-of","json",file]));
  assert.deepEqual(tags.streams.map(s=>s.codec_type),["audio"]);
  assert(!/loop/i.test(JSON.stringify(tags)),"loop tags");
  return {sha256:proof.sha256,codec:d.codec,frames,ffmpeg,...levels(d.chans)};
}

export function draft(commit,ledger,pins){
  preflight(commit,ledger,pins);
  // B16917 authenticates all packets and calls joinParts exactly once. Its PCM
  // is the sole encoder input, both reads and all channel checks must pass.
  const r=run(commit,ledger,pins);
  assert(r.mix && r.blind.length===3 && r.blind.every(b=>!b.review||b.measurementOnly),"review HOLD");
  const {privateDir:dir,master,results,places,ceiling}=r.mix;
  assert.equal(realpathSync(dir),dir);
  assert.deepEqual([master,...results].map(p=>p.codec),["pcm_s16le","opus","mp3"]);
  assert.equal(master.frames,places[2].end);
  const [pcm,opus,mp3]=["stereo.wav","proof.ogg","proof.mp3"].map((f,i)=>
    report(dir,f,[master,...results][i],master.frames));
  for(const proof of [opus,mp3]){
    proof.deltaLufs=Object.fromEntries(["stereo","mono"].map(view=>
      [view,finite(proof[view].lufs-pcm[view].lufs)]));
  }
  const record={status:"HOLD: private measurements, no joined review",commit,ledger,pins,blind:r.blind,
    compositionSha256:r.compositionSha256,id:row.id,loop:false,rate,places,ceiling,pcm,opus,mp3};
  const bytes=JSON.stringify(record,null,2);
  writeFileSync(join(dir,"levels.json"),bytes,{flag:"wx",mode:0o600});
  return {...record,levelsSha256:hash(bytes),privateDir:dir,pending:r.pending};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [commit,ledger,...pins]=process.argv.slice(2);
    console.log(JSON.stringify(draft(commit,ledger,pins),null,2));process.exitCode=2;
  }catch(e){console.error("BLOCKED:",e.message);process.exitCode=1}
}
