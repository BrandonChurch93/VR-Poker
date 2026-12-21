// No order/approval path. Receipts are read from an independently named immutable buyer
// commit, never from a mutable worktree. Each run may advance only the reviewed prefix.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash,randomUUID} from "node:crypto";
import {existsSync,lstatSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {checkLedger,parseCsv} from "../../pipeline/sound/lib/ledger.mjs";
import {PART_ROWS,partPrompt,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {describe} from "../B16909/check.mjs";
import {source,compose} from "./dsp.mjs";
import {timing} from "./cue.mjs";

export const baseline="791a8667ad2ce305a578398fbc0aa484d3685e02";
export const ledgerPin="546caf6ff7a64ff25f58bdea74b1715cc533438fc15ec0ebcceb09d5060f3d26";
const root=realpathSync(fileURLToPath(new URL("../../",import.meta.url)));
const work=join(root,"out/work/B16917"),id="tape.load",spec=PART_ROWS[id].parts;
const hash=b=>createHash("sha256").update(b).digest("hex");
const pin=(b,h)=>assert(/^[a-f0-9]{64}$/.test(h)&&hash(b)===h,"independent SHA256 mismatch");
const git=(...args)=>execFileSync("git",args,{cwd:root,maxBuffer:2000000,env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
function blob(commit,path){
  assert(/^[0-9a-f]{40}$/.test(commit),"full buyer commit required");
  assert.equal(git("cat-file","-t",commit).toString().trim(),"commit");
  return git("cat-file","blob",commit+":"+path);
}
function folder(sub){
  const p=join(work,sub);
  mkdirSync(p,{recursive:true,mode:0o700});
  assert.equal(realpathSync(p),p,"private folder must not be redirected");
  return p;
}
export function audit(csv,sha){
  pin(csv,sha);pin(csv.subarray(0,344101),ledgerPin);
  const cfg=JSON.parse(readFileSync(join(root,"config/showcase.json"))).elevenlabs;
  assert(!partsMayBuy().ok&&cfg.paidCallsOpen===false&&cfg.cap===26400&&cfg.authorizedCredits===26400,"closed workspace required");
  const rows=parseCsv(csv.toString()),{total,faults}=checkLedger(rows,cfg.cap);
  assert.deepEqual(faults,[],"unreconciled ledger");
  assert(rows.length>=856&&rows[855].running_total==="25493"&&total<=25999,"baseline/guard");
  const parts=[];
  rows.slice(856).forEach((r,i)=>{
    const call=857+i;
    assert(/^[1-9]\d*$/.test(r.planned_credits)&&/^[1-9]\d*$/.test(r.credits_charged),"uncertain charge");
    if(r.kind==="voice"&&/^F1\.\d+$/.test(r.row_id)&&r.model==="eleven_v4")return;
    const p=spec[parts.length];
    assert(p&&r.row_id===id+"."+p.key&&r.kind==="sound"&&r.model===cfg.soundModel,"unexpected order/remake/whole");
    const file=r.row_id+".take1.wav";
    assert(Number(r.seconds_or_characters)===1&&r.planned_credits==="12"&&r.note.includes(file)&&
      /(?:^|;\s*)checks passed(?:[;.]|$)/i.test(r.note)&&!/not passed|failed call|cut off|remake|retry/i.test(r.note),"unsettled part");
    parts.push({call,p,file,charged:Number(r.credits_charged),when:r.time_mt});
  });
  const remaining=3-parts.length;
  return {rows:rows.length,total,capRoom:cfg.cap-total,guardRoom:25999-total,remaining,
    firstPlan:remaining*12,parts,authorized:false};
}
export function review(key,digest,raw,h,seen){
  pin(raw,h);
  const b=JSON.parse(raw);
  // B16923 lead disposition, kit/12 §6 + addenda 006/009. The service explicitly
  // could not access audio. Not an empty answer, a generic miss or a hearing pass.
  // This exact packet binds verbatim replies in request order (concurrent repeats),
  // completion times, source and ruling. No other packet can self-declare unavailable.
  // B16951: T2 has per-ask neutral wording and actual minute precision only.
  const unavailable={
    T1:"b30921a211a6d8802644392bc43050181f8746dcf767680fd752a1084d5529f9",
    T2:"69501d8a52d61dc64fd81e89cf5958d42340cfdad57fb10ead634c3a1357a2f9",
  };
  if(Object.values(unavailable).includes(h)){
    assert(unavailable[key]===h && b.key===key && b.sha256===digest,"wrong unavailability binding");
    for(const a of b.asks){
      assert(a.c==="unavailable"&&!seen.has(a.ask),"unavailable evidence reused");
      seen.add(a.ask);
    }
    return {key,pin:h,real:0,unavailable:b.asks.length,verdict:"NOT RUN",listenFirst:true,
      review:true,measurementOnly:true,mustNot:0,miss:0,automaticRemake:false};
  }
  assert.deepEqual(Object.keys(b).sort(),["asks","key","question","sha256"]);
  assert(b.key===key&&b.question==="What do you hear?"&&b.sha256===digest,"unbound blind record");
  return {...describe(key,b.asks,seen),pin:h};
}
function anonymize(bytes){
  const path=join(folder("blind"),randomUUID()+".wav");
  writeFileSync(path,bytes,{flag:"wx",mode:0o600});
  pin(readFileSync(path),hash(bytes));
  return path;
}
function regular(file,max){
  const stat=lstatSync(file);
  assert(stat.isFile()&&stat.size>0&&stat.size<=max,"private regular file required");
  return readFileSync(file);
}
export function run(commit,sha,pins=[]){
  const csv=blob(commit,"audio/LEDGER.csv");
  git("merge-base","--is-ancestor",baseline,commit);
  const {parts,...ledger}=audit(csv,sha);
  const result={...ledger,commit,ledgerSha256:sha,measured:[],blind:[],status:"HOLD"};
  const seen=new Set(),content=new Set(),ready=[];
  assert(pins.length<=2*parts.length+(parts.length===3?2:0),"excess review pins");
  assert(!pins.some(p=>!/^[a-f0-9]{64}$/.test(p)),"bad pin");
  const inspect=(key,bytes,index)=>{
    const h=pins[index*2+1];
    if(!h){
      assert.equal(index,parts.length-(key==="joined"?0:1),"missing review for earlier order");
      if(key==="joined")assert.equal(pins.length,6,"provide both joined pins");
      result.pending={key,sha256:hash(bytes),anonymous:anonymize(bytes)};
      return false;
    }
    const raw=regular(join(folder("evidence"),key+".blind.json"),65536);
    const d=review(key,hash(bytes),raw,h,seen);
    result.blind.push(d);
    if(d.review&&!d.measurementOnly){result.reason="independent review required, never auto-remake";return false}
    return true;
  };
  for(const [index,{call,p,file,charged,when}] of parts.entries()){
    const bytes=blob(commit,"audio/sfx/source/"+file);
    const receipt=blob(commit,"audio/records/"+id+"."+p.key+".md");
    const text=receipt.toString();
    for(const s of [hash(bytes),partPrompt(p),"eleven_text_to_sound_v3","pcm_48000","0.6"])
      assert(text.includes(s),"receipt missing exact "+p.key+" setting/digest");
    const measured=source(p,bytes,call,content);
    result.measured.push({...measured.evidence,charged,receiptSha256:hash(receipt)});
    const custody=pins[2*index];
    if(!custody){
      assert.equal(index,parts.length-1,"prior evidence required");
      result.reason="measured only; independent source/receipt review missing";
      return result;
    }
    const packet=regular(join(folder("evidence"),p.key+".custody.json"),65536);
    pin(packet,custody);
    const entry=JSON.parse(packet);
    assert(typeof entry.reviewer==="string"&&entry.reviewer.trim(),"independent reviewer");
    assert.deepEqual(entry,{reviewer:entry.reviewer,row:id,key:p.key,call,when,charged,planned:12,
      file,sha256:hash(bytes),receiptSha256:hash(receipt),measured:"pass",seconds:1,loop:false,
      format:"pcm_48000",model:"eleven_text_to_sound_v3",prompt:partPrompt(p),prompt_influence:.6},"source/receipt review");
    result.measured.at(-1).custody=custody;
    if(!inspect(p.key,bytes,index))return result;
    ready.push(measured);
  }
  if(ready.length===3){
    // A joined review never requires a second encode. Re-read the pinned private capture.
    if(pins.length>6){
      assert.equal(pins.length,8,"composition and joined review pins required");
      const raw=regular(join(folder("evidence"),"composition.json"),1048576);
      pin(raw,pins[6]);
      const saved=JSON.parse(raw);
      assert.equal(saved.commit,commit);
      assert.equal(saved.ledgerSha256,sha);
      assert.deepEqual(saved.measured,result.measured);
      assert.deepEqual(saved.blind,result.blind);
      assert.deepEqual(saved.timing,timing(saved.mix.places),"stock transport or placements changed");
      assert.deepEqual(saved.mix.parts.map(p=>p.digest),result.measured.map(p=>p.digest),"different source chain");
      const dir=saved.mix.privateDir;
      assert(realpathSync(dir)===dir&&dir.startsWith(work+"/private-")&&!dir.slice(work.length+1).includes("/"),"private mix only");
      for(const [n,h] of [["stereo.wav",saved.mix.master.sha256],["proof.ogg",saved.mix.results[0].sha256],["proof.mp3",saved.mix.results[1].sha256]])
        pin(regular(join(dir,n),600000),h);
      result.compositionSha256=hash(raw);
      result.timing=saved.timing;
      if(!inspect("joined",regular(join(dir,"stereo.wav"),576044),3))return result;
      result.status="EVIDENCE ONLY; NORMAL TRANSPORT UNTESTED";
    }else{
      const path=join(folder("evidence"),"composition.json");
      assert(!existsSync(path),"review the existing composition; do not render again");
      result.mix=compose(ready,folder(""));
      result.timing=timing(result.mix.places);
      const file=join(result.mix.privateDir,"stereo.wav");
      const wav=regular(file,576044);pin(wav,result.mix.master.sha256);
      inspect("joined",wav,3);
      writeFileSync(path,JSON.stringify(result),{flag:"wx",mode:0o600});
      result.compositionSha256=hash(readFileSync(path));
    }
  }
  return result;
}

// Only for an independently permitted, isolated normal-player test. No server, no game
// writes, no output until the joined review and all eight separate evidence pins agree.
export function transport(commit,sha,pins){
  assert(pins.length===8,"not a completed review");
  const result=run(commit,sha,pins);
  assert(result.blind.length===4&&!result.blind.some(d=>d.review)&&result.compositionSha256,"review held");
  git("merge-base","--is-ancestor","eeb14daf2d29e2a9a6bde77ae0c423382c692865","HEAD");
  const raw=regular(join(folder("evidence"),"composition.json"),1048576);
  pin(raw,result.compositionSha256);
  const {mix}=JSON.parse(raw);
  const files=new Map();
  for(const [i,fmt,ext] of [[0,"opus","ogg"],[1,"mp3","mp3"]]){
    const file=regular(join(mix.privateDir,"proof."+ext),600000);
    pin(file,mix.results[i].sha256);
    assert.equal(mix.results[i].codec,fmt);
    files.set("audio/"+fmt+"/sfx/tape.load.1."+ext,file);
  }
  const peakDb=Math.max(...mix.master.tracks.slice(0,2).flatMap(t=>t.ranges.map(r=>r.peakDb)));
  assert(Number.isFinite(peakDb));
  return {timing:result.timing,files,item:{kind:"sound",pieces:[{id:"tape.load.1",index:0,take:1,
    file:"sfx/tape.load.1",seconds:mix.master.frames/48000,loop:null,peakDb}]}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [commit,sha,...pins]=process.argv.slice(2);
    console.log(JSON.stringify(run(commit,sha,pins),null,2));process.exitCode=2;
  }catch(e){console.error("BLOCKED:",e.message);process.exitCode=1}
}
