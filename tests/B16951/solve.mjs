// Measurement only. No generation, file IO, playback, resampling or channel editing.
import assert from "node:assert/strict";
import {PART_ROWS,PARTS_TOP_DB} from "../../pipeline/sound/lib/parts.mjs";
import {db,peak} from "../../tools/lib/audiochecks.mjs";

const {levels,join}=PART_ROWS["tape.load"];
const names=["max","L","R","fold"];
const rate=48000;

export function profile({chans:[l,r],evidence}){
  assert(l.length>0&&l.length===r.length&&l.length===evidence.to-evidence.from);
  const fold=l.map((x,i)=>(x+r[i])/2);
  const tracks=[l,r,fold].map(s=>db(peak(s)));
  const top=Math.max(tracks[0],tracks[1]);
  assert(tracks.every(Number.isFinite));
  const offsets=[0,...tracks.map(x=>x-top)];
  return {key:evidence.key,sha256:evidence.digest,frames:l.length,top,offsets,
    head:evidence.bounds.map(([a])=>a-evidence.from),
    tail:evidence.bounds.map(([,b])=>evidence.to-b)};
}

// Necessary even before T3: no two nonleading peaks can differ by 3 dB
// because each must be strictly under the same leading peak by at most 3.
export function pair(a,b){
  const shifts=a.offsets.map((x,i)=>b.offsets[i]-x);
  const lo=Math.max(...shifts.map(x=>-levels.under[a.key].maxDb-x));
  const hi=Math.min(...shifts.map(x=>levels.under[b.key].maxDb-x));
  return {views:names,shifts,lo,hi,feasible:hi>lo};
}

// For part i with attenuation u below the reference peak:
// 0 < peak3[c]-peaki[c] = u + offset3[c]-offseti[c] <= 3.
// Every admissible u lies in the intersection (lo,hi]. Midpoint maximizes
// worst margin, even in an empty intersection (research only, never rendered).
export function interval(a,closing){
  const bounds=names.map((view,i)=>{
    const lo=a.offsets[i]-closing.offsets[i];
    return {view,lo,hi:lo+levels.under[a.key].maxDb};
  });
  const lo=Math.max(...bounds.map(b=>b.lo)),hi=Math.min(...bounds.map(b=>b.hi));
  const under=(lo+hi)/2;
  return {key:a.key,bounds,lo,hi,under,marginDb:(hi-lo)/2,feasible:hi>lo,
    gainDb:PARTS_TOP_DB-under-a.top,deltas:bounds.map(b=>under-b.lo)};
}

export function solve(parts){
  assert.deepEqual(parts.map(p=>p.evidence.key),["T1","T2","T3"],"three authenticated parts required");
  const profiles=parts.map(profile);
  const [a,b,c]=profiles;
  const intervals=[interval(a,c),interval(b,c)];
  const extra=Math.max(...[a,b].flatMap((p,i)=>p.tail.map((t,j)=>t+profiles[i+1].head[j])));
  const minimum=Math.round(rate*join.minSeconds);
  const maximum=Math.min(Math.round(rate*join.maxSeconds)-extra,Math.floor((3*rate-a.frames-b.frames-c.frames)/2));
  const gap=Math.min(maximum,Math.round(rate*join.startSeconds));
  const feasible=intervals.every(x=>x.feasible)&&gap>=minimum;
  return {profiles,intervals,minimum,maximum,gap,feasible,
    under:feasible?Object.fromEntries(intervals.map(x=>[x.key,x.under])):null};
}

// No inferred trigger: private schedule indexed by B16926's actual transition.
export function regions(places){
  return places.map(({key,start,end},i)=>({
    key,on:["release","reseat","settled"][i],offsetFrames:start,frames:end-start,
    offsetSeconds:start/rate,seconds:(end-start)/rate,
  }));
}
