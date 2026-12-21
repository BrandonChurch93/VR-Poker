// Read-only evidence. No switch, paid code path, recording, or success exit for an order.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,lstatSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {checkLedger,parseCsv,measuredPrice} from "../../pipeline/sound/lib/ledger.mjs";
import {partsPlan,partsMayBuy,PART_ROWS,partPrompt} from "../../pipeline/sound/lib/parts.mjs";
import {checkBasics,checkOne} from "../../tools/lib/audiochecks.mjs";
import {REST9} from "../../pipeline/sound/lib/rest.mjs";
import {EMPTY_ASKS_MORE,isNoDescription,takeVerdict} from "../../pipeline/sound/lib/described.mjs";
import {wavHeader} from "../../pipeline/sound/lib/files.mjs";

const row="tape.load",keys=["T1","T2","T3","joined"];
const held=["1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb",
  "b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981"];
const read=p=>readFileSync(new URL("../../"+p,import.meta.url));
const hash=x=>createHash("sha256").update(x).digest("hex");
const digest=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const word=x=>typeof x==="string"&&x.trim()===x&&x.length>0;
const exact=(o,k)=>assert.deepEqual(Object.keys(o).sort(),k.split(" ").sort(),"unexpected fields: "+k);
export function snapshot(){
  const csv=read("audio/LEDGER.csv"),cfg=JSON.parse(read("config/showcase.json")).elevenlabs;
  const rows=parseCsv(csv.toString()),{faults,total}=checkLedger(rows,cfg.cap);
  assert(!faults.length&&rows.length===855&&total===25486,"require reconciled 855 snapshot");
  assert.equal(hash(csv),"9f946edaf4783d25847e5252d536a02dcac9f687eda7214cb7cc34a4afb59b35","stale or changed ledger");
  assert(cfg.cap===26400&&cfg.authorizedCredits===26400&&cfg.paidCallsOpen===false&&!partsMayBuy().ok,"stop: scope or switch changed");
  const {sounds}=JSON.parse(read("sound/sounds.json"));
  const units=partsPlan({sounds,price:measuredPrice(rows,"sound"),model:cfg.soundModel}).units.filter(u=>u.id===row);
  assert.deepEqual(units.map(u=>u.key),["T1","T2","T3"]);
  assert(units.every(u=>u.seconds===1&&u.cost===12&&u.wholeCost===34&&u.prompt_influence===.6&&u.model==="eleven_text_to_sound_v3"));
  const history=rows.filter(r=>r.row_id===row);
  assert(history.length===2&&history.every(r=>r.credits_charged==="33"&&r.note.includes("check not passed")));
  const guard=REST9.b4173.budget,reservedF141=7,first=units.reduce((n,u)=>n+u.cost,0);
  assert(guard===25999&&total+reservedF141+2*first<=guard,"reserve");
  const old=historyPCM();
  return {status:"BLOCKED",snapshot:rows.length,total,cap:cfg.cap,guard,reservedF141,first,
    rejectedWholeBytes:old.map(b=>b.length+44),
    afterFirst:total+reservedF141+first,afterOneRemakeEach:total+reservedF141+2*first,
    reasons:["No recorded cassette-specific M50 opening","No component buyer","Snapshot is not a live call clearance"]};
}

// c is the independent reviewer's classification of a verbatim tool reply, not inferred by NLP.
export function describe(key,asks,seen=new Set()){
  assert(["T1","T2","T3","joined"].includes(key)&&Array.isArray(asks)&&asks.length,"missing blind record");
  let empty=0,last=-Infinity;
  const real=[];
  for(const a of asks){
    exact(a,"ask when heard c");
    assert(word(a.ask)&&!seen.has(a.ask),"duplicate or empty ask");seen.add(a.ask);
    assert(word(a.when)&&Number.isFinite(Date.parse(a.when))&&new Date(a.when).toISOString()===a.when&&Date.parse(a.when)>=last,"time");
    last=Date.parse(a.when);
    assert(typeof a.heard==="string"&&["a","b","p","n"].includes(a.c),"classification");
    assert(!real.length||(real[0].fails&&real.length<3),"excess asks");
    assert(empty<=EMPTY_ASKS_MORE,"empty retry exhausted");
    assert.equal(a.c==="n",isNoDescription(a.heard),"no description mislabelled");
    if(a.c==="n"){empty++;continue}
    empty=0;
    if(/\bv[\s.-]*h[\s.-]*s\b/i.test(a.heard))assert.equal(a.c,"a","explicit VHS needs review");
    real.push({heard:a.heard,fails:a.c!=="p",half:a.c});
  }
  const exhausted=empty===1+EMPTY_ASKS_MORE;
  assert(exhausted||real.length===3||(real.length===1&&!real[0].fails),"incomplete blind sequence");
  const v=takeVerdict(real),vhs=real.filter(a=>a.half==="a").length;
  return {key,real:real.length,emptyReplies:asks.length-real.length,verdict:exhausted?"not run / incomplete":v.verdict,
    mustNot:vhs,miss:real.filter(a=>a.half==="b").length,listenFirst:true,
    review:exhausted||v.failed,partExceptionForReview:!exhausted&&key!=="joined"&&vhs>=2,
    automaticRemake:false};
}

function historyPCM(){
  return ["take1","take1.remake"].map((tag,i)=>{
    const b=read("audio/sfx/source/tape.load."+tag+".wav");
    assert.equal(hash(b),held[i],"historical source");return b.subarray(44);
  });
}
// The reviewer pins the report bytes inside the packet, not just an unbound 'pass'.
export function bind(report,r,records){
  const p=PART_ROWS[row].parts.find(p=>p.key===r.key);
  const common="row key sha256 call measured";
  assert(keys.includes(r.key)&&report.row===row&&report.key===r.key&&digest(report.sha256)&&
    report.sha256===r.sha256&&report.call===r.call&&report.measured==="pass","unbound or failed measurement");
  if(p){
    exact(report,common+" model prompt prompt_influence seconds loop format");
    assert(word(r.call)&&report.model==="eleven_text_to_sound_v3"&&report.prompt===partPrompt(p)&&
      report.prompt_influence===.6&&report.seconds===1&&report.loop===false&&report.format==="pcm_48000","part settings");
  }else{
    exact(report,common+" parts");
    assert(r.call===null&&records.length===4&&records.slice(0,3).every((x,i)=>x.key===keys[i]&&digest(x.sha256)),"join order");
    assert.deepEqual(report.parts,records.slice(0,3).map(x=>x.sha256),"join source binding");
  }
}
function local(dir,name,max){
  const f=join(dir,name),s=lstatSync(f);
  assert(s.isFile()&&s.size>0&&s.size<=max,"regular file required");
  return readFileSync(f);
}
export function records(dir,pin){
  const bytes=local(dir,"blind.json",65536);
  assert(digest(pin)&&pin===hash(bytes),"independent blind packet pin");
  const data=JSON.parse(bytes);exact(data,"row reviewer question records");
  assert(data.row===row&&word(data.reviewer)&&data.question==="What do you hear?"&&Array.isArray(data.records));
  assert.deepEqual(data.records.map(r=>r.key),keys,"ordered parts and whole");
  const ids=new Set(),sources=new Set(),calls=new Set();
  const old=historyPCM(),checks=JSON.parse(read("config/showcase.json")).elevenlabs.checks;
  return data.records.map(r=>{
    exact(r,"key sha256 measuredReportSha256 call asks");
    const whole=r.key==="joined";
    const report=local(dir,r.key+".report",1048576);
    assert(digest(r.measuredReportSha256)&&hash(report)===r.measuredReportSha256,"measurement report");
    bind(JSON.parse(report),r,data.records);
    assert(whole?r.call===null:word(r.call)&&!calls.has(r.call),"call identity");calls.add(r.call);
    const wav=local(dir,r.key+".wav",576044),pcm=wav.subarray(44),channels=wav.readUInt16LE(22);
    assert([1,2].includes(channels)&&wav.subarray(0,44).equals(wavHeader(pcm.length,48000,channels)),"PCM16/48k");
    const frames=pcm.length/(2*channels);
    assert(Number.isInteger(frames)&&(whole?frames>0&&frames<=144000:frames>=43200&&frames<=52800),"M66 length");
    assert(digest(r.sha256)&&r.sha256===hash(wav)&&!sources.has(r.sha256)&&!old.some(b=>b.includes(pcm)),"duplicate, old or unbound source");
    sources.add(r.sha256);
    // M66 tests the joined length only against the maximum, not 3 s +/- 10%.
    for(let c=0;c<channels;c++){
      const s=Float32Array.from({length:frames},(_,i)=>pcm.readInt16LE(2*(channels*i+c))/32768);
      for(const m of [...checkBasics(s,48000,{seconds:whole?frames/48000:1},checks),...checkOne(s,48000,checks)])
        assert(m.pass,r.key+": "+m.detail);
    }
    return describe(r.key,r.asks,ids);
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const args=process.argv.slice(2);
  try{
    assert(args.length===0||args.length===2,"supply directory and independent pin together");
    console.log(JSON.stringify({...snapshot(),blind:args.length?records(...args):"no parts supplied"}));
    process.exitCode=2;
  }catch(e){console.error("BLOCKED:",e.message);process.exitCode=1}
}
