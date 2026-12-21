// Read-only inputs. Private seven-cue subset, never a shipping or review decision.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, statfsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseCsv } from "../../pipeline/sound/lib/ledger.mjs";
import { faceFields } from "../../pipeline/sound/lib/noword.mjs";
import { readWav } from "../../pipeline/faces/lib/wav.mjs";
import { makeRow, loadAll } from "../../pipeline/faces/faces.mjs";
import { fileText } from "../../pipeline/faces/lib/format.mjs";
import { voicedAttack } from "../../pipeline/sound/lib/voiced-attack.mjs";
import { truePeakDb } from "../../tools/lib/mixer.mjs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { prepareReferences } from "../../tools/lib/reference-setup.mjs";

const base="fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3";
const proof="8527da032ad912b87b9dccc2558c32fa98f994ec";
const queue="45aeafdd33112fb2f8f367eb368f12c2535537df";
const git=(...args)=>execFileSync("git",["--no-lazy-fetch",...args],{maxBuffer:16<<20});
const blob=(path,rev=base)=>git("show",rev+":"+path);
const hash=b=>createHash("sha256").update(b).digest("hex");
const read=p=>{assert.equal(realpathSync(p),resolve(p));return readFileSync(p);};
const json=p=>JSON.parse(read(p));
const encode=x=>Buffer.from(JSON.stringify(x,null,2)+"\n");
const check=(bytes,pin)=>{assert.equal(hash(bytes),pin);return bytes;};
const reserve=()=>{
  const s=statfsSync("out/work");
  assert.ok(s.bavail*s.bsize>5*2**30+256*2**20,"space reserve");
};
assert.ok(process.env.VRPOKER_REFERENCE_COPY);
prepareReferences();
reserve();
const ids=["07","09","36","37","38","41","46"].map(n=>"F1."+n);
const capsule=JSON.parse(check(blob("tests/B16918/capsule-receipt.json",proof),
  "9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83"));
const plan=JSON.parse(check(blob("tests/B16965/closure.json",queue),
  "f7dee0365f0e3c5886869ea9ac889bc62ad3cab4ad87957307c56ad0b662e690"));
const index=check(blob("audio/records/B16967.csv"),
  "9994eaf75461c033b6ffe588f89d0cf94c491bb5bbe8c8c8d94d839f78aa7c02").toString().split("\n");
const ledger=parseCsv(check(blob("audio/LEDGER.csv"),
  "7874af3c477b28700b0bcd231bd84796afa88d2283f0607101d8d6cf9def1998").toString());
const selection=capsule.inputs.selected.filter(s=>ids.includes(s.id));
assert.deepEqual(selection.map(s=>s.id),ids);
const all=loadAll({needDict:false});
const {gestureOwners}=await fromSrc("faces","gesture-cue.ts");
const {allowedGestures,gestureAliases}=await fromSrc("sound","gesture-approval.ts");
const {readManifest}=await fromSrc("sound","manifest.ts");
const {readPerformance}=await fromSrc("faces","performance.ts");
const {shownFrame}=await fromSrc("faces","step.ts");
const {gainDbOf}=await fromSrc("sound","levels.ts");
const audio="public/audio/manifest.json", faces="public/faces/index.json";
check(read(audio),capsule.inputs.manifest);check(read(faces),capsule.inputs.index);
const provenance=[];
for(const {id,wav,json:meta} of selection){
  const r=plan.rows.find(v=>v.id===id), rec=plan.recordings.find(v=>v.id===id);
  const script=all.rows.find(v=>v.id===id), owner=gestureOwners.get(id);
  assert.equal(script.kind,"sound");
  assert.ok(!script.spoken&&!script.sound_id&&script.text===r.text&&script.speaker===owner);
  assert.ok(r.owner===owner&&r.state==="private-only"&&r.hearing==="unknown"&&r.decision===null);
  assert.ok(r.ticket.role==="wordless"&&r.ticket.action==="inspect-local-only"&&r.ticket.credits===0);
  assert.equal(r.ticket.alias,id+"."+wav);
  assert.deepEqual(capsule.proposals.find(a=>a.id===id),{id,man:owner,cut:wav,role:"wordless"});
  assert.ok(!all.manifest.items[id]&&json(faces).rows[id].silent);
  const stem="audio/voice/cuts/"+id;
  check(read(stem+".wav"),wav);
  const cut=JSON.parse(check(read(stem+".json"),meta));
  assert.equal(cut.take,r.ticket.take);
  assert.equal(cut.id,id);assert.equal(cut.speaker,owner);
  assert.equal(cut.model,"eleven_v4");
  assert.equal(cut.noWord.bursts.count,1);
  assert.equal(cut.noWord.bursts.stopStart.named,false);
  assert.equal(rec.sources.length,id==="F1.41"?2:1);
  assert.equal(ledger.filter(v=>v.row_id===id).length,rec.sources.length);
  for(const s of rec.sources){
    const paid=ledger[s.row-1], file="audio/voice/source/"+s.take;
    assert.equal(git("rev-parse",base+":"+file+".json").toString().trim(),s.receiptBlob);
    const receipt=JSON.parse(blob(file+".json"));
    assert.deepEqual([paid.row_id,paid.model,+paid.credits_charged,+paid.planned_credits],
      [id,"eleven_v4",s.charged,s.planned]);
    assert.equal(receipt.piece,id);assert.equal(receipt.take,s.take);
    assert.equal(receipt.model_sent,"eleven_v4");assert.equal(receipt.history.model_id,"eleven_v4");
    assert.equal(+receipt.headers["character-cost"],s.charged);
    assert.equal(receipt.inputs.length,1);
    assert.equal(receipt.inputs[0].voice_id,all.config.elevenlabs.voices[owner].id);
    assert.equal(receipt.inputs[0].text,s.sent);
    check(blob(file+".wav"),s.raw.sha256);
    if(s.take!==cut.take){
      assert.equal(s.take,"F1.41.take1");assert.equal(s.row,847);
      assert.ok(!r.conditions.eligibleOriginal&&!r.conditions.thirdAllowed);
      continue;
    }
    assert.equal(cut.voice_id,receipt.inputs[0].voice_id);
    assert.equal(cut.scene.file,file+".wav");assert.equal(cut.text_sent,s.sent);
    assert.deepEqual([cut.scene.start,cut.scene.end],[rec.cut.from,rec.cut.to]);
    const line=index.find(x=>x.startsWith('"'+id+'",'));
    assert.ok(line.includes(s.raw.sha256)&&line.includes(wav)&&line.includes('"UNKNOWN","UNAPPROVED"'));
    provenance.push({id,owner,role:r.ticket.role,script:r.text,event:r.event,requirement:r.proof,
      take:s.take,ledgerRow:s.row,charged:s.charged,receipt:s.receiptBlob,source:s.raw.sha256,
      cut:wav,metadata:meta,range:[cut.scene.start,cut.scene.end],hearing:r.hearing,approved:false});
  }
}
assert.deepEqual(provenance.map(v=>v.id),ids);
const work=resolve("out/work");
const stage=join(work,"B16986-input"),dir=join(work,"B16986-review");
const local=JSON.parse(check(read(join(stage,"capsule.json")),
  "9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83"));
assert.deepEqual(local,capsule);
const raw=JSON.parse(check(read(join(stage,audio)),capsule.output[audio]));
const rows=JSON.parse(check(read(join(stage,faces)),capsule.output[faces])).rows;
const {manifest,problems}=readManifest(raw);
assert.deepEqual(problems,[]);assert.deepEqual(allowedGestures(manifest),[]);
assert.equal(gestureAliases().size,0);
const files=new Map(), add=[], results=[];
for(const provenanceRow of provenance){
  const {id,owner,cut}=provenanceRow, alias=id+"."+cut;
  const path=stage;
  const proposal=capsule.proposals.find(p=>p.id===id);
  assert.deepEqual(local.proposals.filter(p=>p.id===id),[proposal]);
  assert.deepEqual(allowedGestures(manifest,[proposal]),[proposal]);
  assert.deepEqual(allowedGestures(manifest,[proposal,proposal]),[]);
  assert.deepEqual(allowedGestures(manifest,[{...proposal,cut:"0".repeat(64)}]),[]);
  const get=p=>{
    assert.equal(local.output[p],capsule.output[p]);
    const data=check(read(join(path,p)),capsule.output[p]);
    files.set(p,data);return data;
  };
  const voice=raw.record.voice.filter(x=>x.id===id), item=raw.items[id];
  assert.equal(voice.length,1);
  const fact=voice[0], piece=item.pieces[0], source="audio/voice/cuts/"+id+".wav";
  assert.equal(fact.gainDb,0);assert.equal(fact.source,source);assert.equal(piece.source,source);
  assert.equal(piece.file,"voice/"+alias);assert.equal(fact.speaker,owner);
  const wave=readWav(source), fields=faceFields(wave.samples,48000);
  assert.equal(wave.rate,48000);assert.equal(wave.seconds,piece.seconds);
  const face="public/faces/"+alias+".json", binary=get(face), baked=JSON.parse(binary);
  const pulse=readPerformance(baked);
  assert.ok(pulse?.id===alias&&!pulse.silent&&pulse.man===owner&&!pulse.words.length);
  assert.ok(rows[id].silent&&!rows[alias].silent&&rows[alias].bytes===binary.length);
  assert.equal(baked.made.sound,cut.slice(0,16));
  const timingFile="public/audio/opus/voice/"+alias+".json";
  const timing=get(timingFile), side=JSON.parse(timing);
  assert.equal(side.timing.cut,cut.slice(0,16));assert.deepEqual(side.wordTimes,[]);
  assert.deepEqual(fields.bursts,side.bursts);assert.deepEqual(fields.level30,side.level30);
  assert.equal(side.bursts.length,1);assert.deepEqual(side.timing.sound,item.timing.sound);
  const made=makeRow(all,all.rows.find(r=>r.id===id),{voice:{...wave,wavFile:source,wavSeconds:wave.seconds,
    seconds:piece.seconds,characters:[],wordTimes:[],timing:manifest.items[id].timing,timingFile,
    timingSha:hash(timing).slice(0,16),soundSha:cut.slice(0,16)}});
  assert.equal(fileText({...voicedAttack(made.file,made.voice),id:alias}),binary.toString());
  const record=JSON.parse(get("review/"+id+".json"));
  assert.deepEqual(JSON.parse(JSON.stringify(made.record)),record);
  const channels=id==="F1.38"?["mouthPucker","mouthPressLeft","mouthPressRight"]:["jawOpen"];
  const tracks=channels.map(name=>{
    const curve=pulse.curves[name];
    assert.ok(curve instanceof Uint8Array&&curve.some(Boolean)&&!curve[0]&&!curve.at(-1));
    const smooth=curve.findIndex(Boolean);
    const stepped=Array.from({length:Math.ceil(piece.seconds*60)},(_,t)=>curve[shownFrame(pulse,0,Math.floor(t/4),15)]).findIndex(Boolean);
    assert.ok(smooth>0&&stepped>0);
    return {name,smooth,stepped,peak:curve.indexOf(Math.max(...curve))};
  });
  const gain=gainDbOf("voice",manifest.items[id].pieces[0],all.config.mix);
  assert.equal(gain.missing,null);
  const codecs=[];
  for(const codec of ["opus","mp3"]){
    const f=fact.files[codec], stem="public/audio/"+codec+"/voice/"+alias;
    assert.equal(f.file,stem+(codec==="opus"?".ogg":".mp3"));
    assert.equal(f.timing,stem+".json");assert.ok(timing.equals(get(f.timing)));
    const bytes=get(f.file);
    assert.ok(f.readBack.pass&&f.rate===48000&&f.channels===1&&hash(bytes).startsWith(f.sha256));
    const decoded=execFileSync("ffmpeg",["-v","error","-i",join(path,f.file),"-f","f32le","-"]);
    const samples=new Float32Array(decoded.buffer.slice(decoded.byteOffset,decoded.byteOffset+decoded.length));
    assert.equal(samples.length,wave.samples.length);assert.ok(samples.every(Number.isFinite));
    const level=10**(gain.gainDb/20), peakDb=truePeakDb([samples.map(x=>x*level)]);
    assert.ok(peakDb<=all.config.mix.truePeakMaxDb);
    const measured=faceFields(samples,48000);
    const x=fields.level30.map(a=>10**(a/20)), y=measured.level30.map(a=>10**(a/20));
    const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
    const envelope=dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y));
    const [from,to]=side.bursts[0];
    const overlap=measured.bursts.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,to)-Math.max(a,from)),0)/(to-from);
    const peakTick=tracks[0].peak;
    const active=measured.bursts.some(([a,b])=>a*60-1<=peakTick&&peakTick<=b*60+1);
    const concordant=envelope>=.98&&overlap>=.9&&active;
    codecs.push({codec,sha256:hash(bytes),samples:samples.length,peakDb,bursts:measured.bursts,envelope,overlap,active,concordant});
  }
  const result={...provenanceRow,alias,seconds:piece.seconds,frames:pulse.frames,face:hash(binary),
    timing:hash(timing),burst:side.bursts[0],tracks,codecs,privateOnly:codecs.every(c=>c.concordant)};
  console.log("ROW "+JSON.stringify(result));
  results.push(result);
  if(result.privateOnly)add.push({proposal,item,voice:fact,face:rows[alias],listen:raw.listenFirst.find(r=>r.row===id)});
}
assert.equal(files.size,42);
const allowed=new Set(add.map(a=>a.proposal.id));
const output={};
for(const [f,bytes] of files)if([...allowed].some(id=>f.includes("/"+id+".")))output[f]=hash(bytes);
const report={base,proof,queue,scope:"private inspection only",enabled:[],newSpend:0,
  excluded:{take:"F1.41.take1",row:847,reason:"stop-start; only .290 s clean vs .300 required; no third attempt"},
  results,output};
reserve();
mkdirSync(dir,{mode:0o700});
for(const f of Object.keys(output)){
  mkdirSync(dirname(join(dir,f)),{recursive:true});
  writeFileSync(join(dir,f),files.get(f),{flag:"wx"});
}
writeFileSync(join(dir,"delta.json"),encode({report,add}),{flag:"wx"});
writeFileSync(join(work,"B16986-report.json"),encode(report),{flag:"wx"});
console.log("PRIVATE",add.length,"files",Object.keys(output).length,"delta",hash(read(join(dir,"delta.json"))));
