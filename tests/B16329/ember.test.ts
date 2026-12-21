import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Group, Scene, PerspectiveCamera } from "three";
import { beforeAll, expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import type { SoundEvent, Vec3, World } from "../../src/core/world";
import { startNight, TAKE_SLICES, worldAt, type WorldTake } from "../../src/capture/worldtake";
import { SAL } from "../../src/scenes/sal/character";
import { builtCigarTip, builtSal, builtState } from "../../src/scenes/sal/built";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { cigarRootOf, cigarTipNow, cigarTipOf } from "../../src/scenes/sal/built/measure";
import { readTheList } from "../../src/sound/testing/listread";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
// @ts-expect-error JavaScript command
import { listenerOf, mixTake, referenceDistanceM, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { placeOf } from "../../tools/lib/mixer.mjs";

const clock = clockNumbers(), ticks = 54, seed = 2;
const list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const gap = (p:Vec3,q:Vec3) => Math.hypot(...p.map((v,i)=>v-q[i]));
const hash = (v:unknown) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
let take:WorldTake, play:SoundEvent;
const tips:Vec3[] = [];
let baselinePCM:string|undefined;
const pcm=(v:{left:Float32Array;right:Float32Array})=>createHash("sha256").update(v.left).update(v.right).digest("hex");

// B9146's list-read seed 2 tell starts at 10496, second draw at +32.
// Retain only that draw and a short window of real step states. Do not
// force a mark, pose or selection. As in B16313, isolate this file for ears.
beforeAll(async()=>{
  await readTheList();
  const preset = "night.first";
  const {engine} = startNight({preset,seed,mode:"capture",autoplay:true});
  const w = engine.world;
  let prior:World|undefined;
  engine.step(10496+32);
  while (w.tick < 11000) {
    if (w.men.Sal.action === "puff his cigar") prior = JSON.parse(JSON.stringify(w));
    const n = w.sound.events.length;
    engine.step(1);
    const row = w.sound.events.slice(n).find(r=>r.id==="cigar.draw");
    if (row) { play = row; break; }
  }
  expect(play).toMatchObject({source:"seat:Sal",key:null,loop:false,action:"play",kind:"sound",tick:w.tick-1});
  expect(prior?.tick).toBe(play.tick);
  console.info("B16329 tell",JSON.stringify({since:prior!.men.Sal.actionSince,variant:prior!.men.Sal.variant,
    actual:play.tick,draws:w.sound.events.filter(r=>r.id==="cigar.draw" && r.tick>=10496)}));
  expect(play.at![1]).toBe(config.seat.tableHeightM);
  const slices = {} as WorldTake["slices"];
  for (const s of TAKE_SLICES) slices[s] = [[0,prior![s]]];
  for(let i=1;i<=ticks;i++) {
    if(i>1) engine.step(1);
    for (const s of TAKE_SLICES) {
      const v=JSON.stringify(w[s]);
      if(v!==JSON.stringify(slices[s].at(-1)![1])) slices[s].push([i,JSON.parse(v)]);
    }
  }
  take = {format:"vr-poker-world-take",version:1,preset,seed,mode:"capture",startTick:play.tick,ticks,
    clock,autoplay:true,cards:null,line:null,captions:true,script:[],slices,sound:[play],
    soundCount:[[0,0],[1,1]],disturbances:[],standIns:[]};
  const man=await joinFromDisk("film",{stepped:false});
  const {seatSal}=await import("../../src/scenes/sal/built/man");
  seatSal(man,config);
  const tip=cigarTipOf(man.head)!, root=cigarRootOf(man.head)!;
  for(let i=1;i<=ticks;i++){
    const state=worldAt(take,i);
    man.drawAt(state,state.tick);
    tips.push(cigarTipNow(man.head,tip));
    if(i===1) console.info("B16329 stock",JSON.stringify({play,action:state.men.Sal.action,
      root:cigarTipNow(man.head,root),tip:tips[0],feltGap:gap(play.at!,tips[0])}));
  }
  man.dispose();
  expect(gap(tips[0],play.at!)).toBeGreaterThan(0.2);
  expect(Math.max(...tips.map(p=>gap(p,tips[0])))).toBeGreaterThan(0.001);
},150000);

class Ear extends FakeAudio {
  first?:Vec3;
  override createBufferSource(){
    const s=super.createBufferSource(), start=s.start.bind(s);
    s.start=(when=0,offset=0)=>{
      this.first=this.made.find((n):n is FakePanner=>n instanceof FakePanner && s.reaches(n))?.at;
      start(when,offset);
    };
    return s;
  }
  pan(){return this.made.find((n):n is FakePanner=>n instanceof FakePanner && this.starts[0].reaches(n))!.at;}
}
async function ear(makePlayer:typeof createPlayer=createPlayer){
  const audio=new Ear();
  const player=makePlayer({audio,clock,config,loader:{
    want(){},release(){},pieces:id=>list.items[id]?.pieces??[],fileState:()=>"loaded",
    buffer(id,i=0){
      const bytes=readFileSync("public/audio/opus/"+list.items[id].pieces[i].file+".ogg");
      const n=Number(bytes.readBigUInt64LE(bytes.lastIndexOf("OggS")+6))-bytes.readUInt16LE(bytes.indexOf("OpusHead")+10);
      return new FakeBuffer(1,n,48000,"opus");
    },
  }});
  await player.resume();
  return {audio,player};
}

// Optional one-shot differential, in addition to the always-run independent
// geometry and stereo checks. Extract only these two git objects under out/work;
// relative dependencies are links to their unchanged source directories.
if(process.env.B16329_COMPARE==="1") it("base 0cec9b9: prove the logged felt gap on the unmodified player and mixer first",async()=>{
  const before=hash(take);
  const stock=async(file:string,expected:string)=>{
    const path=resolve("out/work/B16329-stock",file);
    const sha=createHash("sha256").update(readFileSync(path)).digest("hex");
    expect(sha).toBe(expected);
    console.info("B16329 baseline",file,sha);
    return import(/* @vite-ignore */ path);
  };
  const oldPlayer=await stock("src/sound/player.ts","9843d68a66a814031d5f3d23d361b114f9cdebf82db302c1979ca2cfc98910ca");
  const oldMix=await stock("tools/mix.mjs","67fa314bc507dc5910dc67c29e0b88343fba744c565f43ae57afbc65d2132913");
  const {audio,player}=await ear(oldPlayer.createPlayer);
  const w:World={...worldAt(take,1),mode:"live"};
  const drawer=await builtSal({site:"/",shipped:true,stepped:false,load:()=>joinFromDisk("film",{stepped:false})})(
    SAL,{root:new Group(),scene:new Scene(),camera:new PerspectiveCamera(),tier:"film",standIn(){}},
    {clock,config,random:createRandom(seed)});
  try {
    drawer.draw(w,{tick:w.tick,tier:"film",shutter:0,next:null,frame:-1,seed,diagnostic:"none",captions:true});
    player.sync(w);
    expect(audio.first).toEqual(play.at);
    expect(audio.pan()).toEqual(play.at);
    expect(gap(audio.pan(),builtCigarTip()!)).toBeGreaterThan(0.2);
    const [r]=oldMix.soundLogOf(take);
    expect(oldMix.sourceTrackOf(take,config)(r)).toBeNull();
    const m=oldMix.mixTake(take,config,{shipped:true,reverb:false});
    expect(m.played).toHaveLength(1);
    baselinePCM=pcm(m);
    console.info("B16329 base RED",JSON.stringify({panner:audio.first,tip:builtCigarTip(),
      gap:gap(audio.pan(),builtCigarTip()!),track:null,pcm:baselinePCM,used:m.used,immutable:before===hash(take)}));
    expect(hash(take)).toBe(before);
  } finally { drawer.dispose?.(); }
},30000);

for (const tier of ["rough","film"] as const) it(tier+": panner follows the same drawn tip as smoke from start; no stale poses",async()=>{
  const before=hash(take), {audio,player}=await ear();
  const drawer=await builtSal({site:"/",shipped:true,stepped:false,load:()=>joinFromDisk(tier,{stepped:false})})(
    SAL,{root:new Group(),scene:new Scene(),camera:new PerspectiveCamera(),tier,standIn(){}},
    {clock,config,random:createRandom(seed)});
  const events=[play], positions:Vec3[]=[], errors:number[]=[];
  try {
    for(let i=0;i<ticks;i++){
      const w:World={...worldAt(take,i+1),mode:"live",sound:{events}};
      drawer.draw(w,{tick:w.tick,tier,shutter:0,next:null,frame:-1,seed,diagnostic:"none",captions:true});
      const tip=builtCigarTip()!;
      positions.push(tip);
      audio.currentTime=i/clock.tickHz;
      player.sync(w);
      errors.push(gap(audio.pan(),tip));
      if(tier==="film") expect(gap(tip,tips[i])).toBeLessThan(1e-7);
      if(i===0) {
        for(const row of [play,{...play,source:"thing:bought.1"}]){
          const other=await ear();
          other.player.sync({...w,sound:{events:[row]}});
          expect(other.audio.first).toEqual(row.at);
        }
        const ash=await ear();
        const control={...play,id:"cigar.ash"};
        const otherWorld={...w,sound:{events:[control]}};
        drawer.draw(otherWorld,{tick:w.tick,tier,shutter:0,next:null,frame:-1,seed,diagnostic:"none",captions:true});
        ash.player.sync(otherWorld);
        expect(ash.audio.first).toEqual(control.at);
      }
    }
    const max=Math.max(...errors), first=gap(audio.first!,positions[0]);
    console.info("B16329 live",JSON.stringify({tier,first,max,starts:audio.starts.length,
      motion:Math.max(...positions.map(p=>gap(p,positions[0]))),frames:errors.length,
      filmDrift:Math.max(...positions.map((p,i)=>gap(p,tips[i])))}));
    expect(audio.starts).toHaveLength(1);
    expect(hash(take)).toBe(before);
    expect.soft(first).toBeLessThan(1e-7);
    expect.soft(max).toBeLessThan(1e-7);
  } finally {drawer.dispose?.();}
},30000);

it("offline seeks match the far end, not the root or seat; incomplete and foreign evidence stays fixed",()=>{
  const before=hash(take), [row]=soundLogOf(take), make=sourceTrackOf(take,config);
  const track=make(row);
  const order=[0,1,8,17,39,53,5,33,0];
  const errors=order.map(i=>gap(track?.at(i,null)??row.at,tips[i]));
  console.info("B16329 track",JSON.stringify({order,errors}));
  for(const patch of [{source:"thing:bought.1"},{source:"seat:You"},{id:"cigar.ash"},{action:"stop"},
    {key:"cigar.draw"},{loop:true},{silent:true},{kind:"line"},{tick:1},{at:null},{at:[1,2,NaN]},{take:99}])
    expect(make({...row,...patch})).toBeNull();
  for(const patch of [{soundCount:[]},{slices:{...take.slices,men:[]}},{sound:[]},{version:2},
    {slices:{...take.slices,men:[[0,{}]]}},{sound:[{...play,source:"seat:You"}]}])
    expect(sourceTrackOf({...take,...patch},config)?.(row)?.at(0,null)??row.at).toEqual(row.at);
  expect(hash(take)).toBe(before);
  expect(Math.max(...errors)).toBeLessThan(1e-7);
},90000);

it("pose-only tail control: the sip hand carries the existing cigar away from the mouth",async()=>{
  // Not a claim that a sip emits a draw. Start in a tail five ticks
  // after the isolated play and supply the stock sip's hand pose.
  const t=structuredClone(take);
  t.startTick+=5;
  t.soundCount=[[0,1]];
  t.ticks=3;
  for(const s of TAKE_SLICES) t.slices[s]=[[0,t.slices[s][0][1]]];
  const w=worldAt(t,1);
  Object.assign(w.men.Sal,{action:"sip",variant:0,actionSince:w.tick-24*4,
    actionUntil:w.tick+120,before:null,befores:[],beforesLong:[],lineId:null,lastLineId:null});
  const before=hash(t);
  const drawer=await builtSal({site:"/",shipped:true,stepped:false,load:()=>joinFromDisk("film",{stepped:false})})(
    SAL,{root:new Group(),scene:new Scene(),camera:new PerspectiveCamera(),tier:"film",standIn(){}},
    {clock,config,random:createRandom(seed)});
  try {
    const live:World={...w,mode:"live"};
    drawer.draw(live,{tick:w.tick,tier:"film",shutter:0,next:null,frame:-1,seed,diagnostic:"none",captions:true});
    const tip=builtCigarTip()!, man=builtState().man!;
    const shown=man.drawAt(w,w.tick);
    expect(shown.cigar).toBe("R");
    const {player,audio}=await ear();
    player.sync(live);
    const [r]=soundLogOf(t);
    expect(r.tick).toBe(-5);
    const offline=sourceTrackOf(t,config)(r)?.at(0,null)??r.at;
    console.info("B16329 hand",JSON.stringify({holder:shown.cigar,tip,offline,live:audio.first}));
    expect(gap(offline,tip)).toBeLessThan(1e-7);
    expect(gap(audio.first!,tip)).toBeLessThan(1e-7);
    expect(hash(t)).toBe(before);
  } finally {drawer.dispose?.();}
},90000);

it("shipped dry stereo follows the measured pose, preserving piece and level; no added tracks",()=>{
  const before=hash(take);
  const mix=(t:object)=>mixTake(t,config,{shipped:true,reverb:false});
  const m=mix(take), still=mix({...take,slices:{...take.slices,men:[]}});
  const listener=listenerOf(take,config,true);
  let error=0,samples=0;
  for(let i=0;i<ticks-1;i++){
    const split=(k:number)=>{const h=listener(k);return placeOf(tips[k],h.p,referenceDistanceM,"page",h.q);};
    const a=split(i),b=split(i+1);
    for(let j=0;j<800;j++){
      const n=i*800+j,l=m.left[n],r=m.right[n],power=Math.hypot(l,r);
      if(power<1e-6) continue;
      const x=a.left+(b.left-a.left)*j/800,y=a.right+(b.right-a.right)*j/800;
      error=Math.max(error,Math.abs(l*y-r*x)/power/Math.hypot(x,y));
      samples++;
    }
  }
  console.info("B16329 mix",JSON.stringify({samples,error,moving:pcm(m),still:pcm(still),used:m.used,before,after:hash(take)}));
  if(baselinePCM) expect(pcm(still)).toBe(baselinePCM);
  expect(m.played).toHaveLength(1);
  expect(m.played).toEqual(still.played);
  expect(m.used).toEqual(still.used);
  expect(hash(take)).toBe(before);
  expect(samples).toBeGreaterThan(500);
  expect.soft(error).toBeLessThan(3e-7);
  expect.soft(pcm(m)).not.toBe(pcm(still));
},90000);
