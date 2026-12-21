import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { beforeAll, expect, it } from "vitest";
import { makeWorldTake, worldAt, TAKE_SLICES, type WorldTake } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SoundEvent, Vec3 } from "../../src/core/world";
import { headDrawnAt as Sal } from "../../src/scenes/sal/built/headdrawn";
import { headDrawnAt as Vince } from "../../src/scenes/vince/built/headdrawn";
import { headDrawnAt as Donnie } from "../../src/scenes/donnie/built/headdrawn";
import { readTheList } from "../../src/sound/testing/listread";
// @ts-expect-error JavaScript command
import { mixTake, listenerOf, sourceTrackOf, soundLogOf, referenceDistanceM } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { voicesOf, placeOf } from "../../tools/lib/mixer.mjs";

const hash = (b:Buffer) => createHash("sha256").update(b).digest("hex");
const pcm = (m:{left:Float32Array,right:Float32Array}) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const heads = {Vince, Donnie, Sal};
const mouth = (t:WorldTake, i:number, who:keyof typeof heads = "Sal") => {
  const w = worldAt(t,i+1);
  return heads[who](w,w.tick,config).mouth;
};
const gap = (a:Vec3,b:number[]) => Math.hypot(...a.map((x,i)=>x-b[i]));
const make = (t:WorldTake) => sourceTrackOf(t,config);
let take:WorldTake, play:SoundEvent;
beforeAll(async()=>{
  await readTheList();
  take = makeWorldTake({preset:"hand.deal",seed:11,line:"E2.02",ticks:48});
  play = take.sound.find(r=>r.id==="E2.02" && r.action==="play" && r.tick===take.startTick)!;
  expect(play).toMatchObject({key:"line:Sal",source:"Sal.mouth",loop:false});
  expect(play.silent).not.toBe(true);
},30000);

// Keep the real changed-only slices. Isolate the line for ear measurements and
// exercise stock scheduling on copies of its log, not on a modified engine.
function excerpt(start:number, rows:SoundEvent[]=[play]):WorldTake {
  const at = worldAt(take,start), startTick = take.startTick + start;
  const slices = {...take.slices};
  for (const s of TAKE_SLICES) slices[s] = [[0,at[s]],...take.slices[s].filter(([k])=>k>start)
    .map(([k,v]):[number,unknown]=>[k-start,v])];
  const soundCount:[number,number][] = [[0,0]];
  rows.forEach((r,i)=>{
    const k = Math.max(0,r.tick-startTick+1);
    if (k===soundCount.at(-1)![0]) soundCount.at(-1)![1]=i+1;
    else soundCount.push([k,i+1]);
  });
  return {...take,startTick,ticks:take.ticks-start,sound:rows,soundCount,slices};
}
it("reads the actual hand.deal E2.02 world on the post-step edge, including reverse seeks",()=>{
  const row = {...play,tick:0}, track=make(take)(row);
  const states = [0,1,9,44,47,16,3,47,48];
  const errors = states.map(i=>gap(track?.at(i,null)??row.at!,mouth(take,i)));
  console.info(JSON.stringify({real:row.id,states,errors}));
  expect(Math.max(...errors)).toBe(0);
});

it("keeps old placement on malformed or incomplete takes and nonmatching or inaudible rows",()=>{
  const t = excerpt(0), [r] = soundLogOf(t);
  for (const bad of [{key:null},{source:"Vince.mouth"},{loop:true},{silent:true},{action:"set"},{kind:"sound"},
    {id:"different"},{tick:1},{at:null},{at:[NaN,0,1]},{at:[0,1,2]},{at:Array(3)}])
    expect(make(t)({...r,...bad})).toBeNull();
  for (const patch of [{version:2},{mode:"live"},{seed:NaN},{startTick:0.5},{sound:[]},{soundCount:[]},
    {soundCount:[[0,0]]},{soundCount:[[0,0],[2,1]]},{soundCount:[[0,0],[1,2]]},
    {slices:{...t.slices,men:[]}},{slices:{...t.slices,shop:[[1,{}]]}},{slices:{...t.slices,talk:[[0,{}],[0,{}]]}},
    {sound:[{...play,loop:undefined}]},{clock:{tickHz:30}}])
    expect(sourceTrackOf({...t,...patch},config)?.(r)??null).toBeNull();
  expect(sourceTrackOf({format:"vr-poker-take",events:[r]},config)).toBeNull();
  const broken = {...t,slices:{...t.slices,men:[[0,{}]]}};
  expect(sourceTrackOf(broken,config)?.(r)?.at(9,null)??r.at).toEqual(r.at);
});

it("honours cuts, key replacement, silent plays, gain changes and explicit position handoff",()=>{
  const row=(i:number,patch:Partial<SoundEvent>):SoundEvent=>({...play,tick:play.tick+i,...patch});
  const schedule=(...rows:SoundEvent[])=>{
    const t = excerpt(0,[play,...rows]);
    return voicesOf(soundLogOf(t),t.ticks,make(t));
  };
  const stop=row(17,{action:"stop",gain:0,fadeTicks:6,source:null,at:null,atWord:true});
  const cut=schedule(stop).voices[0];
  expect(cut.endTick).toBe(17);
  expect(cut.fadeOutTicks).toBe(6);
  expect(cut.track?.at(23,cut.endTick)).toEqual(mouth(take,16));
  const [old,next]=schedule(row(17,{})).voices;
  expect(old.endTick).toBe(17);
  expect(old.track.at(30,old.endTick)).toEqual(mouth(take,16));
  expect(next.track.at(17,next.endTick)).toEqual(mouth(take,17));
  const v=schedule(row(3,{silent:true}),row(6,{action:"set",at:null,gain:0.3}),
    row(13,{action:"set",at:[0.1,1,0.2]}));
  expect(v.silent).toHaveLength(1);
  expect(v.voices).toHaveLength(1);
  const voice=v.voices[0];
  expect(voice.endTick).toBeNull();
  voice.track.set(voice.changes[1].set);
  expect(voice.track.at(9,null)).toEqual(mouth(take,9));
  voice.track.set(voice.changes[2].set);
  expect(voice.track.at(30,null)).toEqual([0.1,1,0.2]);
});

it("never borrows a future state for an old fade or starts a missing voice",()=>{
  const stopped=excerpt(11,[play,{...play,action:"stop",tick:play.tick+10,source:null,at:null,gain:0,fadeTicks:6}]);
  const v=voicesOf(soundLogOf(stopped),stopped.ticks,make(stopped)).voices[0];
  expect(v.endTick).toBe(-1);
  expect(v.track.at(0,v.endTick)).toEqual(play.at);
  const missing=excerpt(0,[{...play,id:"missing.B16313"}]);
  const m=mixTake(missing,config,{shipped:true,reverb:false});
  expect(m.played).toHaveLength(0);
  expect(m.skipped).toHaveLength(1);
  expect(m.skipped[0].id).toBe("missing.B16313");
});

it("moves the dry shipped ears without changing the row gain, file or timing; preserves negative pre-roll",()=>{
  for (const start of [0,11]) {
    const t=excerpt(start), [row]=soundLogOf(t);
    expect(row.tick).toBe(0-start);
    const mix=(x:object)=>mixTake(x,config,{shipped:true,reverb:false});
    const m=mix(t), still=mix({...t,slices:{...t.slices,men:[]}});
    expect(m.played).toHaveLength(1);
    expect(m.played).toEqual(still.played);
    expect(m.used["line|E2.02|"+play.take].road).toBe("shipped");
    expect(m.used).toEqual(still.used);
    const ear=listenerOf(t,config,true);
    let error=0, samples=0;
    // Check actual non-silent samples against both listener-oriented endpoints.
    for(let i=0;i<t.ticks;i++){
      const split=(k:number)=>{
        const h=ear(k);
        return placeOf(mouth(t,k),h.p,referenceDistanceM,"page",h.q);
      };
      const a=split(i), b=split(i+1);
      for(let j=0;j<800;j++){
        const n=i*800+j, l=m.left[n], r=m.right[n], power=Math.hypot(l,r);
        if(power<1e-6) continue;
        const x=a.left+(b.left-a.left)*j/800, y=a.right+(b.right-a.right)*j/800;
        error=Math.max(error,Math.abs(l*y-r*x)/power/Math.hypot(x,y));
        samples++;
      }
    }
    console.info(JSON.stringify({start,moving:pcm(m),still:pcm(still),samples,error,used:m.used}));
    expect(samples).toBeGreaterThan(500);
    expect.soft(error).toBeLessThan(3e-7);
    expect.soft(pcm(m)).not.toBe(pcm(still));
    expect(pcm(mix({...t,slices:{hands:t.slices.hands}}))).toBe(pcm(still));
    if(start===0){
      const cut=mixTake(t,config,{shipped:true,reverb:false,fromTick:11,ticks:26});
      for(const side of ["left","right"]) expect(cut[side].slice(800*5,800*21)).toEqual(m[side].slice(800*16,800*32));
    }
  }
},30000);

const fixture = "out/work/B16313.take.gz", oracle = "out/work/B16313.ticks.csv";
it.skipIf(!existsSync(fixture) && !existsSync(oracle))("compares the pinned B16025 take against 374 independent B16310 coordinates",()=>{
  const data=gunzipSync(readFileSync(fixture)), csv=readFileSync(oracle);
  expect(hash(data)).toBe("e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80");
  expect(hash(csv)).toBe("3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758");
  const t:WorldTake=JSON.parse(data.toString());
  const rows=soundLogOf(t) as SoundEvent[];
  const ticks=csv.toString().trim().split("\n").slice(1).map(s=>s.split(","));
  expect(ticks).toHaveLength(374);
  const cases=(["Vince","Donnie","Sal"] as const).map((who,j)=>{
    const id="E1."+(19+j), points=ticks.filter(p=>p[0]===id);
    const row=rows.find(r=>r.id===id && r.action==="play" && r.tick+t.startTick+1===Number(points[0][1]))!;
    expect(row.source).toBe(who+".mouth");
    return {who,row,points};
  });
  const start=performance.now(), cpu=process.cpuUsage(), tracker=make(t);
  const measured=cases.map(({row,points})=>{
    const tr=tracker(row);
    return points.map(p=>tr?.at(+p[1]-t.startTick-1,null)??row.at!);
  });
  const usage=process.cpuUsage(cpu);
  const ms=performance.now()-start;
  const results=cases.map(({who,row,points},j)=>{
    let max=0, fixed=0, strict=0, reversed=0;
    const tr=tracker(row);
    for(let i=points.length-1;i>=0;i--){
      const p=points[i], k=+p[1]-t.startTick-1, target=p.slice(9,12).map(Number);
      expect(k).toBe(row.tick+i);
      const actual=measured[j][i], exact=mouth(t,k,who);
      max=Math.max(max,gap(actual,target));
      strict=Math.max(strict,gap(actual,exact));
      reversed=Math.max(reversed,gap(tr?.at(k,null)??row.at!,exact));
      fixed=Math.max(fixed,gap(row.at!,target));
    }
    return {who,count:points.length,max,strict,reversed,fixed};
  });
  console.info(JSON.stringify({results,ms,cpuMicroseconds:usage}));
  expect(results.map(r=>r.count)).toEqual([113,138,123]);
  for(const r of results){
    expect.soft(r.max).toBeLessThan(1e-9);
    expect.soft(r.strict).toBe(0);
    expect.soft(r.reversed).toBe(0);
    expect(r.fixed).toBeGreaterThan(0.1);
  }
},45000);
