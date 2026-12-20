// Run from the candidate checkout with its manifest and Opus voices available.
// Read only. No altered inputs, models or acceptance criteria.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const imp = f=>import(pathToFileURL(resolve(f)).href);
(await imp("node_modules/tsx/dist/esm/api/index.mjs")).register();
const {TUNING}=await imp("src/sound/tuning.ts");
const get = f => JSON.parse(readFileSync(new URL(f+".json",import.meta.url)));
const live = get("live-2");
const list = JSON.parse(readFileSync("public/audio/manifest.json")).items;
const digest = f => createHash("sha256").update(live.rows.toSorted((a,b)=>a.draw-b.draw).map(f).join("\n")).digest("hex").slice(0,16);
const ids = a => a.map(x=>x.id+"@"+x.t);
const changed = (a,b) => a.rows.findIndex((x,i)=>x.id!==b.rows[i]?.id || x.t!==b.rows[i]?.t);
const names = ["ebc2b876c","ca5717a48","47273fc72","scratch"];
for(const key of names){
  const old=get(key+"-older"), page=get(key+"-page");
  const held=r=>new Set(ids(r.rows.filter(x=>x.start>x.t+1)));
  const a=held(old),b=held(page);
  console.log(key,JSON.stringify({end:old.ended,plays:old.plays,said:old.said,old:old.held,page:page.held,
    onlyOld:[...a].filter(k=>!b.has(k)).length,onlyPage:[...b].filter(k=>!a.has(k)).length,
    later:[old.later.length,page.later.length],never:[old.never,page.never],sameTimeline:old.timeline===page.timeline,
    sameIds:old.idSequence===page.idSequence,firstDifferenceFromIntroduction:changed(get("ebc2b876c-older"),old),
    sirens:old.sirens.filter(x=>x[0]==="play")}));
}
for(const kind of ["page","wired"]){
  const sim=get("scratch-"+kind);
  console.log(kind,"vs live: first ID/tick difference",changed(sim,live),"starts scheduled differently",
    ids(sim.rows.filter((x,i)=>Math.abs(x.whenTick-live.rows[i].whenTick)>1e-6)));
}
console.log("Live digests (talk.pagewire)",digest(x=>x.id+"@"+x.draw+"+"+(x.offsetTicks/live.hz+x.extraOffset)),
  digest(x=>x.id+"@"+x.draw+":"+(x.stopTick===null?"ran out":x.stopTick/live.hz)));
console.log("Live play/read anomalies",ids(live.rows.filter(x=>x.read!==x.t+1)),
  "never",live.missing,"extra offsets",ids(live.rows.filter(x=>x.extraOffset!==0)),
  "not yet decoded on read",ids(live.rows.filter(x=>!x.loaded)),
  "already loaded but delayed",ids(live.rows.filter(x=>x.loaded && x.whenTick>x.read+1e-6)));
// Compare stop calls to checked word intervals. No rendering or writing samples.
for(const x of live.rows.filter(x=>x.stopTick!==null)){
  const stop=live.stops.find(s=>s.id===x.id && s.read>=x.read && s.read<=x.stopTick);
  const fall=((stop?.read??x.stopTick-TUNING.stopFadeSeconds*live.hz)-x.whenTick)/live.hz;
  const end=(x.stopTick-x.whenTick)/live.hz;
  const timing=list[x.id].timing;
  if(!timing?.words?.length){ console.log("No word intervals",x.id);continue; }
  const affected=timing.words.filter(w=>w.end>fall && w.start<end);
  if(!affected.length) continue;
  const data=execFileSync("ffmpeg",["-v","error","-i","public/audio/opus/voice/"+x.id+".ogg","-f","f32le","-ac","1","-ar","48000","-"],{maxBuffer:1<<24});
  const samples=new Float32Array(data.buffer,data.byteOffset,data.length/4);
  for(const w of affected){
    let over=0,peak=0;
    for(let i=Math.round(48000*Math.max(w.start,fall));i<Math.round(48000*Math.min(w.end,end));i++){
      const a=Math.abs(samples[i])*(end-i/48000)/(end-fall);
      peak=Math.max(peak,a);
      if(a>10**(-45/20)) over++;
    }
    console.log("Word time inside linear release, dry relative to unity, not room output",x.id,w,{fall,end,over,peakDb:20*Math.log10(peak)});
  }
}
