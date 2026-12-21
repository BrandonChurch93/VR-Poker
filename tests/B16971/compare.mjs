// Dry arithmetic on existing arrays. Never starts a player or emits sound.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {sha,decode} from "../../pipeline/sound/lib/files.mjs";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {config} from "../../src/core/config.ts";
import {TUNING} from "../../src/sound/tuning.ts";
import {deckWindows} from "../../src/shop/deck-cues.ts";
import {tapeWindow,tapeGain,TAPE_RELEASE_FRAMES} from "../../src/sound/tape-window.ts";

const dir=process.argv[2]??"out/work/B16959-final";
const file=join(dir,"technical.json");
assert.equal(sha(file),"e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191");
const {regions,pcm,results}=JSON.parse(readFileSync(file,"utf8"));
const options=[0,1,2,3,5,10,20,50];
assert.equal(TUNING.stopFadeSeconds*1000,options.at(-1));
const files=["master.wav","proof.ogg","proof.mp3"].map((f,i)=>{
  const path=join(dir,f);
  assert.equal(sha(path),[pcm,...results][i].sha256);
  const d=decode(path);
  assert(d.channels===2&&d.rate===48000&&d.mono.length===81600);
  return {codec:d.codec,views:[...d.chans,d.mono]};
});
const natural=Math.max(...files.flatMap(f=>f.views.flatMap(s=>regions.flatMap(r=>
  [Math.abs(s[r.offsetFrames]),Math.abs(s[r.offsetFrames+r.frames-1])]))));
const trial=[];
function add(name,rows){
  let index=0,last;
  const edges=rows.map(([tick,kind])=>{
    if(kind==="reseat")last=index;
    const rowIndex=kind==="settled"?last:index++;
    return {tick,kind,rowIndex,at:[0,1,.8],source:"thing:A",share:kind==="reseat"?1:0};
  });
  trial.push({name,windows:deckWindows(edges)});
}
for(let i=1;i<=25;i++)add("play"+i,[[0,"release"],[i,"reseat"],[i+15,"settled"]]);
for(const k of ["stop","release"])for(let i=1;i<=35;i++){
  const pair=[[0,"reseat"]];
  if(i>15)pair.push([15,"settled"]);
  pair.push([i,k]);
  if(k==="release")pair.push([i,"retire"]);
  add(k+i,pair);
}
add("rapid",Array.from({length:64},(_,i)=>[i,i%2?"reseat":"release"]));
add("rapidAfterShut",[[0,"reseat"],[15,"settled"],[16,"release"],[16,"retire"],
  [17,"reseat"],[18,"release"],[19,"reseat"],[34,"settled"],[35,"stop"]]);
add("stale",[[0,"release"],[1,"reseat"],[2,"release"],[2,"retire"],[2,"reseat"],[17,"settled"]]);

function evaluate(ms){
  const ramp=ms*48;
  let worst=0,maxVoices=0,maxTP=-Infinity,maxArrival=0,maxEnd=0;
  const scores=[];
  const sequences=trial.map(t=>({...t,windows:t.windows.map(w=>tapeWindow(w,regions,81600,ramp))}));
  for(const {codec,views} of files){
    let added=0,highest=-Infinity,at="",tail=0;
    for(const {name,windows} of sequences){
      for(const w of windows){
        assert(w.end<=w.naturalEnd&&tapeGain(w,w.start)===1&&tapeGain(w,w.end)===0);
        if(w.release!==null)tail=Math.max(tail,w.end-w.release);
      }
      // Restrict arithmetic to the release spans with a 32-frame true peak guard.
      // Merge overlapping spans to include rapid chains once, never duplicate a voice.
      const spans=[];
      for(const w of windows.filter(w=>w.release!==null).sort((a,b)=>a.release-b.release)){
        const a=w.release-32,b=w.release+Math.max(1,ramp)+32;
        if(!spans.length||a>spans.at(-1)[1])spans.push([a,b]);
        else spans.at(-1)[1]=Math.max(spans.at(-1)[1],b);
      }
      for(const [a,b] of spans){
        const sum=views.map(()=>new Float32Array(b-a));
        const steps=views.map(()=>new Float64Array(b-a));
        const count=new Uint16Array(b-a);
        const boundaries=new Set();
        for(const w of windows){
          if(w.release!==null)boundaries.add(w.release);
          for(let n=Math.max(a,w.start);n<Math.min(b,w.end+1);n++){
            const j=n-a,g=tapeGain(w,n),k=w.offset+n-w.start;
            if(g>0)count[j]++;
            const delta=w.release!==null&&n>=w.release&&n<w.naturalEnd?tapeGain(w,n-1)-g:0;
            for(let c=0;c<3;c++){
              if(g>0)sum[c][j]+=views[c][k]*g;
              if(delta)steps[c][j]+=views[c][k-1]*delta;
            }
          }
        }
        for(const v of count)maxVoices=Math.max(maxVoices,v);
        for(let c=0;c<3;c++){
          for(const v of steps[c])added=Math.max(added,Math.abs(v));
          for(const n of boundaries)if(n>a&&n<b)
            maxArrival=Math.max(maxArrival,Math.abs(sum[c][n-a]-sum[c][n-a-1]));
          for(const w of windows)if(w.release!==null&&w.end>a&&w.end<b)
            maxEnd=Math.max(maxEnd,Math.abs(sum[c][w.end-a]-sum[c][w.end-a-1]));
        }
        const tp=truePeakDb(sum);
        if(tp>highest){highest=tp;at=name}
      }
    }
    scores.push({codec,added,highest,at,tail});
    maxTP=Math.max(maxTP,highest);worst=Math.max(worst,added);
  }
  return {ms,worst,maxTP,maxVoices,maxArrival,maxEnd,
    eligible:ms>0&&worst<=natural&&maxTP<=config.mix.truePeakMaxDb,scores};
}
const data=options.map(evaluate);
const chosen=data.find(x=>x.eligible);
assert(chosen);
assert.equal(chosen.ms*48,TAPE_RELEASE_FRAMES);
console.log(JSON.stringify({natural,sequences:trial.length,chosen:chosen.ms}));
for(const x of data)console.log(JSON.stringify({...x,scores:x===chosen||x.ms===50?x.scores:undefined}));
