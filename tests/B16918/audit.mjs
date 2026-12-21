// Independent delivery and envelope checks on the corrected capsule.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { resolve, sep } from "node:path";
import { readFileSync, realpathSync } from "node:fs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { gesturePlan, publicSound } from "../../tools/lib/gesture-plan.mjs";
import { RATE, truePeakDb } from "../../tools/lib/mixer.mjs";
import { measureEnvelope } from "./envelope.mjs";
import { faceFields } from "../../pipeline/sound/lib/noword.mjs";
import { readWav } from "../../pipeline/faces/lib/wav.mjs";

const {readManifest}=await fromSrc("sound","manifest.ts");
const {gainDbOf}=await fromSrc("sound","levels.ts");
const {allowedGestures,gestureAliases}=await fromSrc("sound","gesture-approval.ts");
const {liveGestures}=await fromSrc("sound","wordless.ts");
const {gestureOwners}=await fromSrc("faces","gesture-cue.ts");
const {readPerformance}=await fromSrc("faces","performance.ts");
const {shownFrame}=await fromSrc("faces","step.ts");
const read=f=>{assert.equal(realpathSync(f),resolve(f));return readFileSync(f);};
const json=f=>JSON.parse(read(f));
const hash=f=>createHash("sha256").update(read(f)).digest("hex");
const stage=resolve("out/work/B16918-stage");
const base="tests/B16918/", selected=json(base+"selection.json");
const capsule=json(stage+"/capsule.json");
assert.equal(hash(stage+"/capsule.json"),"9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83");
assert.deepEqual(capsule.inputs.selected,selected);
for(const [path,sha] of Object.entries(capsule.output)) {
  const file=resolve(stage,path);
  assert.ok(file.startsWith(stage+sep));
  assert.equal(hash(file),sha);
}
const cfg=json("config/showcase.json"), mix=cfg.mix;
const script=json("script/lines.json");
const raw=json(stage+"/public/audio/manifest.json"), old=json("public/audio/manifest.json");
const index=json(stage+"/public/faces/index.json").rows;
const {manifest,problems}=readManifest(raw);
assert.deepEqual(problems,[]);
assert.deepEqual(allowedGestures(manifest),[]);
assert.equal(gestureAliases().size,0);
assert.equal(liveGestures(manifest,cfg,()=>true),undefined);
assert.deepEqual(gesturePlan({take:{format:"vr-poker-world-take"},list:manifest,
  history:()=>{throw Error("empty registry reached history");}}),[]);
const ids=selected.map(x=>x.id);
assert.deepEqual(ids,["07","09","10","11","12","14","36","37","38","41","42","43","46"].map(n=>"F1."+n));
assert.deepEqual(Object.keys(raw.items).filter(id=>!old.items[id]).sort(),ids);
for (const [key,value] of Object.entries(old.items)) assert.deepEqual(raw.items[key],value);
assert.ok(raw.items["F1.41"] && index["F1.41"].silent && Object.keys(index).filter(id=>id.startsWith("F1.41.")).length===1);
const priorFile=resolve("out/work/B16905-stage/capsule.json");
assert.equal(hash(priorFile),"9f5d71d8b552a36b952f5a8f9587f86337039250c22dac49c2b2750f6a581f81");
const prior=json(priorFile);
assert.deepEqual(selected.filter(r=>r.id!=="F1.41"),prior.inputs.selected);
assert.deepEqual(capsule.proposals.filter(r=>r.id!=="F1.41"),prior.proposals);
assert.deepEqual(Object.keys(prior.output).filter(k=>capsule.output[k]!==prior.output[k]).sort(),
  ["public/audio/manifest.json","public/faces/index.json"]);
const original=json("out/work/B16905-stage/public/audio/manifest.json");
assert.equal(hash("out/work/B16905-stage/public/audio/manifest.json"),prior.output["public/audio/manifest.json"]);
for(const {id} of prior.proposals) assert.deepEqual(raw.items[id],original.items[id]);
assert.equal(hash("out/work/B16918-input/F1.41.wav"),"6fb845fbb90b5514b9015db7360780641742ef8565f13763ac561dc93ab0f31c");
assert.equal(hash("out/work/B16918-input/F1.41.json"),"50802b16f6178b1e964df2634ded584a7ab2bb0ae375ff3443336d3509c0da7d");
assert.ok(!publicSound({id:"F1.41",kind:"line"},manifest));
const decode=(file,rate=RATE)=>{
  assert.equal(realpathSync(file),resolve(file));
  const b=execFileSync("ffmpeg",["-v","error","-i",file,"-map","0:a:0","-ac","1","-ar",String(rate),"-f","f32le","-"],
    {maxBuffer:16*1024*1024});
  const wave=Float32Array.from({length:b.length/4},(_,i)=>b.readFloatLE(i*4));
  assert.ok(wave.length && wave.every(Number.isFinite));
  return wave;
};
const db=a=>20*Math.log10(a.reduce((p,x)=>Math.max(p,Math.abs(x)),0));
const onset=samples=>{
  for(let i=0;i+480<=samples.length;i+=480) {
    let power=0;
    for(let j=i;j<i+480;j++) power+=samples[j]**2;
    if(10*Math.log10(power/480)>-45) return i/48;
  }
  return null;
};
const cache=new Map();
const faults=[];
const report=(id,problem)=>faults.push({id,problem});
for(const r of selected) {
  const {id}=r, dir=stage+"-"+id;
  try {
    const receipt=json(dir+"/receipt.json"), stem=id+"."+r.wav;
    const owner=gestureOwners.get(id), role=id==="F1.12"?"breath-only":"wordless";
    const fact=raw.record.voice.find(e=>e.id===id), piece=raw.items[id].pieces[0];
    const gain=gainDbOf("voice",piece,mix), level=10**(gain.gainDb/20);
    const line=script.find(l=>l.id===id), source="audio/voice/cuts/"+id+".wav";
    const meta=json("out/work/B16918-input/"+id+".json");
    const check=(condition,label)=>{if(!condition) report(id,label);};
    check(meta.id===id && meta.model==="eleven_v4" && meta.speaker===owner &&
      meta.voice_id===cfg.elevenlabs.voices[owner].id && line.speaker===owner &&
      line.kind==="sound" && !line.spoken && !line.sound_id && fact.speaker===owner,"identity");
    check(receipt.proposal.id===id && receipt.proposal.man===owner && receipt.proposal.role===role &&
      receipt.proposal.cut===r.wav && receipt.pulse===stem,"proposal");
    check(receipt.inputs.json===r.json && receipt.inputs.wav===r.wav && hash(dir+"/"+source)===r.wav &&
      hash("out/work/B16918-input/"+id+".json")===r.json,"provenance");
    for (const [file,digest] of Object.entries(receipt.output)) {
      const p=resolve(dir,file);
      assert.ok(p.startsWith(dir+sep));
      check(hash(p)===digest,"receipt "+file);
      if (file.startsWith("public/") && !["public/faces/index.json","public/audio/manifest.json"].includes(file))
        check(hash(stage+"/"+file)===digest,"union "+file);
    }
    check(!publicSound({id,kind:"line"},manifest) && !publicSound({id:stem,kind:"line"},manifest) &&
      !publicSound({id:"A6.54",kind:"line",key:"gesture:"+owner},manifest),"unsafe public routing");
    check(!gain.missing && receipt.level.after===gain.gainDb && piece.file==="voice/"+stem,"gain/stem");
    const mastered=id==="F1.42"?"audio/voice/cuts/levelled/F1.42.wav":source;
    const baked=id==="F1.42"?"8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a":r.wav;
    check(piece.source===mastered && fact.source===mastered && hash(dir+"/"+mastered)===baked &&
      (id!=="F1.42" || (fact.gainDb===-.4 && hash(stage+"/"+mastered)===baked)),"lossless path/PCM");
    assert.deepEqual(capsule.proposals.find(p=>p.id===id),receipt.proposal);
    const perfPath=stage+"/public/faces/"+stem+".json", rawPulse=json(perfPath);
    const pulse=readPerformance(rawPulse), act=readPerformance(json("public/faces/"+id+".json"));
    check(act?.id===id && act.silent && act.man===owner && index[id]?.silent &&
      index[stem]?.silent===false && index[stem].man===owner && index[stem].bytes===read(perfPath).length &&
      pulse?.man===owner && pulse.id===stem && !pulse.silent && pulse.kind==="sound" &&
      pulse.timing.from==="pulses" && pulse.seconds===piece.seconds && !pulse.words.length,"pair");
    check(rawPulse.made.sound===baked.slice(0,16),"pulse does not match playback PCM");
    const wave=readWav(dir+"/"+source), fields=faceFields(wave.samples,wave.rate);
    const side=json(stage+"/"+fact.files.opus.timing);
    check(side.timing.passed && side.timing.cut===r.wav.slice(0,16) && !side.wordTimes.length &&
      rawPulse.timing.file===fact.files.opus.timing && rawPulse.timing.sha===hash(stage+"/"+fact.files.opus.timing).slice(0,16) &&
      hash(stage+"/"+fact.files.opus.timing)===hash(stage+"/"+fact.files.mp3.timing) &&
      JSON.stringify(fields.level30)===JSON.stringify(side.level30) && JSON.stringify(fields.bursts)===JSON.stringify(side.bursts) &&
      JSON.stringify(side.timing.sound)===JSON.stringify(fact.timing.sound) && fact.timing.sound.to<=piece.seconds,"timing");
    if(id==="F1.41") assert.ok(meta.text_sent==="[defeated] Ugh." && piece.seconds===.93 && pulse.frames===57 && owner==="Donnie");
    const shape=id==="F1.38"?"mouthPucker":"jawOpen", curve=pulse.curves[shape];
    for(const name of id==="F1.38"?[shape,"mouthPressLeft","mouthPressRight"]:[shape]){
      const bytes=pulse.curves[name];
      check(bytes instanceof Uint8Array && bytes.length===pulse.frames && bytes.some(Boolean) &&
        !bytes[0] && !bytes.at(-1),name+" motion");
    }
    const first=curve?.findIndex(Boolean)??-1;
    const stepped=Array.from({length:Math.ceil(piece.seconds*60)},(_,i)=>curve?.[shownFrame(pulse,0,Math.floor(i/4),15)]??0).findIndex(Boolean);
    check(first>0 && stepped>0,"no dynamic opening");
    const windows=[{tick:3,window:3,reason:"B1.09"}]; // stress fixture only
    const row={id,owner,role,source:piece.source,seconds:piece.seconds,sound:side.timing.sound,shape,first,stepped,hz:pulse.hz,
      opening:Array.from(curve??[]).slice(0,16),pulseSound:rawPulse.made.sound,
      gain:gain.gainDb,receipt:hash(dir+"/receipt.json"),pulse:hash(perfPath),windows:windows.map(w=>[w.tick,w.window,w.reason]),codecs:[]};
    for(const codec of ["opus","mp3"]) {
      try {
        const f=fact.files[codec], ext=codec==="opus"?"ogg":"mp3";
        const file=stage+"/public/audio/"+codec+"/voice/"+stem+"."+ext;
        const pcm=decode(file), dense=decode(file,4*RATE);
        const sample=db(pcm)+gain.gainDb, upsample=db(dense)+gain.gainDb;
        const tp=truePeakDb([pcm.map(x=>x*level)]);
        const firstMs=onset(pcm.map(x=>x*level));
        check(pcm.length===Math.round(piece.seconds*RATE) && f.readBack.pass && f.rate===RATE && f.channels===1 &&
          Number.isFinite(f.lufs) && hash(file).startsWith(f.sha256) && firstMs!=null,codec+" decode");
        check(Math.max(sample,upsample,tp,sample-gain.gainDb)<=mix.truePeakMaxDb,codec+" ceiling");
        const readLine=key=>{
          const k=codec+":"+key;
          if(!cache.has(k)) cache.set(k,decode("public/audio/"+codec+"/"+old.items[key].pieces[0].file+"."+ext));
          return cache.get(k);
        };
        const result={codec,hash:hash(file),samples:pcm.length,firstMs,sample,upsample,tp,
          holds:windows.map(w=>({age:w.window,priorPeak:db(pcm.subarray(0,w.window*800))+gain.gainDb,
            voiced:firstMs!=null && firstMs<w.window*1000/60,opened:first>=0 && first*60<w.window*pulse.hz,
            stepped:stepped>=0 && stepped<w.window}))};
        row.codecs.push(result);
        const runs=measureEnvelope({id,man:owner,pcm,level,mix,pieces:manifest.items,gainDbOf,readLine,windows});
        const max=k=>Math.max(...runs.map(x=>x[k]));
        Object.assign(result,{runs:runs.length,error:max("error"),spill:max("spill"),early:max("early"),wet:max("wetAfter"),
          maxProgram:max("program"),speechTail:runs[1].tail,exitTail:runs[2].tail,faults:runs.filter(x=>!x.ok)});
        check(!result.faults.length && result.speechTail===240 && result.exitTail===0,codec+" envelope");
      } catch(e) { report(id,codec+": "+e.message); }
    }
    console.log(JSON.stringify(row));
  } catch(e) { report(id,e.message); }
}
console.log(JSON.stringify({faults}));
assert.deepEqual(faults,[]);
