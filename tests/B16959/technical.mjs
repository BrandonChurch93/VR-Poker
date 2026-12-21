// Exact three receipts only. Never produces approval, review pins or playback state.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash,randomUUID} from "node:crypto";
import {readFileSync,writeFileSync,mkdirSync,realpathSync} from "node:fs";
import {join,resolve} from "node:path";
import {PART_ROWS,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {sha,decode,loudness} from "../../pipeline/sound/lib/files.mjs";
import {setsOf} from "../../pipeline/sound/lib/ship.mjs";
import {checkReadBack,db,peak,soundingParts} from "../../tools/lib/audiochecks.mjs";
import {farFromOthers} from "../../pipeline/sound/lib/pieces.mjs";
import {audit} from "../B16917/stage.mjs";
import {source,assemble,stereoWav,inspect,checkMapping} from "../B16917/dsp.mjs";
import {timing} from "../B16917/cue.mjs";
import {solve,regions} from "../B16951/solve.mjs";
import {levels} from "../B16937/master.mjs";

const commit="a7d1d49db915ff38c9d053d0f90ff39a5f96fa8a";
const supplement="23b952f879a9ccd169fb1210838e245cfa0cd090";
const ledger="7874af3c477b28700b0bcd231bd84796afa88d2283f0607101d8d6cf9def1998";
const pins=["f8e79215df89f807abae4cad83bcde01d6555184c502ec45d495b5c99306b249",
  "1eccc3980b0a3702a467ff6e1dbf9c715d6f6fc760eee087df2cc0a2d7143b35",
  "ed60b829f4065fb5b519151af035c234b1e909e0e7cf022b23ee43ef4109a622"];
const git=(...args)=>execFileSync("git",args,{env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
const blob=(id,path)=>git("cat-file","blob",id+":"+path);
const hash=b=>createHash("sha256").update(b).digest("hex");
const json=path=>JSON.parse(readFileSync(path));
const cfg=json("config/showcase.json"),checks=cfg.elevenlabs.checks;
assert(!partsMayBuy().ok);
assert.equal(git("diff","--name-only",commit,supplement).toString().trim(),"audio/records/tape.load.T3.md");
assert.equal(hash(blob(supplement,"audio/records/tape.load.T3.md")),"4b79c776faf018d242e5835f7b7928ce5289c80216112fea7d20cacd9d1ba1b5");
const state=audit(blob(commit,"audio/LEDGER.csv"),ledger),seen=new Set();
assert(state.remaining===0&&state.rows===859&&state.total===25526);
const parts=PART_ROWS["tape.load"].parts.map((p,i)=>{
  const custody=readFileSync("out/work/B16917/evidence/"+p.key+".custody.json");
  assert.equal(hash(custody),pins[i]);
  const e=JSON.parse(custody),r=state.parts[i];
  assert(e.key===p.key&&e.call===r.call&&e.when===r.when&&e.charged===r.charged&&e.measured==="pass");
  assert.equal(hash(blob(commit,"audio/records/tape.load."+p.key+".md")),e.receiptSha256);
  const b=blob(commit,"audio/sfx/source/"+r.file);
  assert.equal(hash(b),e.sha256);
  return source(p,b,r.call,seen);
});
const calibration=solve(parts);
assert(calibration.feasible);
const final=process.argv[2]==="final";
if(final){
  // One bounded correction from the measured worst lower (MP3 L) and upper
  // (PCM fold) T1 margins. No channel-specific gains or encoder changes.
  const first="out/work/B16959/technical.json";
  assert.equal(sha(first),"f36f22cddde08e8b013984088079f3ea473aa21745cc76e9935022661c9df845");
  const p=json(first);
  const deltas=[p.pcm,...p.results].flatMap(r=>r.tracks.map(t=>t.segments[2].peakDb-t.segments[0].peakDb));
  const correction=(3-Math.max(...deltas)-Math.min(...deltas))/2;
  const bounds=calibration.intervals[0];
  calibration.under.T1+=correction;
  assert(calibration.under.T1>bounds.lo && calibration.under.T1<=bounds.hi);
  calibration.correction={first:sha(first),deltas,correction,part:"T1"};
}
const dir=resolve(final?"out/work/B16959-final":"out/work/B16959");
assert.equal(realpathSync("out/work"),resolve("out/work"));
mkdirSync(dir,{mode:0o700}); // single run only
const save=(name,b)=>writeFileSync(join(dir,name),b,{mode:0o600,flag:"wx"});
const {chans,places,ceiling}=assemble(parts,dir,calibration);
const fold=chans[0].map((v,i)=>(v+chans[1][i])/2);
const wav=join(dir,"master.wav");
save("master.wav",stereoWav(chans,false));
const proof={commit,supplement,ledger,pins,authorized:false,blind:"separate; NOT assessed",
  parts:parts.map(p=>p.evidence),calibration,places,ceiling,regions:regions(places),timing:timing(places)};
proof.far=farFromOthers(proof.parts);
function score(file,codec){
  const d=decode(file),errors=[];
  const test=(name,f)=>{try{return f()}catch(e){errors.push(name+": "+e.message);return null}};
  assert(d.rate===48000&&d.channels===2&&d.codec===codec&&d.mono.length===places[2].end);
  const lv=test("level",()=>levels(d.chans)),ffmpeg=loudness(file);
  if(!Number.isFinite(ffmpeg.lufs)||!(ffmpeg.truePeak<=cfg.mix.truePeakMaxDb))errors.push("FFmpeg ceiling/level");
  const mapping=test("mapping",()=>checkMapping(chans,d.chans,places));
  const tracks=[...d.chans,d.mono].map((s,c)=>{
    const view=["L","R","fold"][c];
    const wanted=[...chans,fold][c];
    const readback=checkReadBack(wanted,48000,s,48000,checks);
    for(const line of readback)if(!line.pass)errors.push(view+": "+line.detail);
    const strict=test(view,()=>inspect(s,places,calibration.gap));
    const segments=places.map(({key,start,end})=>{
      const a=s.subarray(start,end),runs=soundingParts(a,48000,checks);
      const from=start+Math.round(runs[0].start*48000),to=start+Math.round(runs.at(-1).end*48000);
      // Local lag of the strongest normalized inner product, in source frames.
      let best=-Infinity,lag=null;
      for(let k=-32;k<=32;k++){
        let xy=0,xx=0,yy=0;
        for(let j=start;j<end;j++){
          const x=wanted[j],y=s[j+k]??0;
          xy+=x*y;xx+=x*x;yy+=y*y;
        }
        const r=xy/Math.sqrt(xx*yy);
        if(r>best){best=r;lag=k}
      }
      if(lag!==0)errors.push(view+" "+key+" lag "+lag);
      return {key,peakDb:db(peak(a)),from,to,lag,correlation:best};
    });
    const gaps=segments.slice(1).map((x,i)=>x.from-segments[i].to);
    return {view,readback,strict,segments,gaps};
  });
  return {codec,sha256:sha(file),frames:d.mono.length,lv,ffmpeg,mapping,tracks,errors};
}
proof.pcm=score(wav,"pcm_s16le");
console.log("PCM",proof.pcm.errors);
if(!proof.pcm.errors.length){
  const opaque=randomUUID()+".wav";
  save(opaque,readFileSync(wav));
  assert.equal(sha(join(dir,opaque)),proof.pcm.sha256);
  proof.opaque=opaque;
  console.log(opaque,proof.pcm.sha256);
}
proof.results=[];
for(const set of setsOf(json("audio/FORMAT.json"))){
  const file=join(dir,"proof."+set.ext);
  assert(set.rate===48000&&set.sfx.channels===2);
  execFileSync("ffmpeg",["-v","error","-nostdin","-i",wav,"-map","0:a:0",
    "-af","pan=stereo|c0=c0|c1=c1",...set.codec,"-b:a",set.sfx.kbps+"k",
    "-ar","48000","-map_metadata","-1","-fflags","+bitexact","-flags:a","+bitexact",file]);
  const result=score(file,set.name);
  proof.results.push(result);
  console.log(set.name,result.errors);
}
assert.deepEqual(proof.results.map(r=>r.codec),["opus","mp3"]);
save("technical.json",JSON.stringify(proof,null,2));
console.log("record",sha(join(dir,"technical.json")));
process.exitCode=[proof.pcm,...proof.results].some(r=>r.errors.length)?1:2;
