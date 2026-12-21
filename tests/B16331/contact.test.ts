// B16331: the real sleeve reader writes every play. No edited sound rows.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Ctx, type HandSide, type InputSource, type SoundEvent, type Vec3, type World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { stepBrush } from "../../src/sound/brush";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
// @ts-expect-error JS command
import { soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";

const id = "felt.brush", y = config.seat.tableHeightM, clock = clockNumbers(), hz = clock.tickHz;
const pieces = (JSON.parse(readFileSync("public/audio/manifest.json","utf8")) as Manifest).items[id].pieces;
const onFelt = (p:Vec3):Vec3 => [p[0], y, p[2]];

// Real player, instrumented graph. Include the first placement before source.start.
async function ear() {
  const audio = new FakeAudio(), first: (Vec3 | undefined)[] = [];
  const create = audio.createBufferSource.bind(audio);
  audio.createBufferSource = () => {
    const src = create(), start = src.start.bind(src);
    src.start = (when=0, offset=0) => {
      first.push(audio.made.find((p):p is FakePanner => p instanceof FakePanner && src.reaches(p))?.at);
      start(when,offset);
    };
    return src;
  };
  let ready = true;
  const player = createPlayer({audio,config,clock,loader:{
    want(){}, release(){}, async demand(){},
    fileState: name => name === id ? ready ? "loaded" : "waiting" : "absent",
    pieces: name => name === id ? pieces : [],
    buffer: (name,n=0) => name === id && ready ? new FakeBuffer(1,Math.round(pieces[n].seconds*48000),48000,"opus") : undefined,
  }});
  await player.resume();
  return {first, audio, sync(w:World, loaded=true) {
    ready=loaded;
    player.sync(w);
  }, at(i=0) {
    return audio.made.find((p):p is FakePanner => p instanceof FakePanner && audio.starts[i].reaches(p) && p.reaches(audio.destination))?.at;
  }};
}

function recording(w:World) {
  const startTick = w.tick, hands:[number,World["hands"]][] = [];
  let last = "";
  const sample = () => {
    const text = JSON.stringify(w.hands);
    if (text !== last) hands.push([w.tick-startTick,JSON.parse(text)]);
    last=text;
  };
  sample();
  return {sample, take:()=>({format:"vr-poker-world-take",version:1,mode:"capture",startTick,
    ticks:w.tick-startTick,clock,slices:{hands,things:[[0,{list:[]}]]},sound:structuredClone(w.sound.events)})};
}

it("tracks the pressed scripted wrist in night.later, not the wrist lifted before the next draw",async()=>{
  const night=startNight({preset:"night.later",mode:"live",byHands:true,autoplay:false,seed:1987});
  const {engine}=night, w=engine.world, hands=scriptedHands(config,tablePort,engine.ctx.random,[]);
  const live=await ear();
  let step=0;
  const source: InputSource & {gripBlend:number} = {name:"scripted",gripBlend:1,at(t,world){
    const input=hands.at(t,world);
    input.hands.left.wrist.p=[-0.25+step*0.008, y+(step>=27 && step<34 ? 0.20 : 0.03),0.3];
    return input;
  }};
  night.setSource(source);
  const rec=recording(w), expected=new Map<number,Vec3>();
  let lifted=false, last:Vec3|undefined;
  for (;step<44;step++) {
    engine.step(1);
    rec.sample();
    live.audio.advance(1/hz);
    const row=w.sound.events.find(r=>r.id===id);
    if (!row) continue;
    if (w.hands.more.left.heightBefore>0.005) lifted=true;
    if (!lifted) last=onFelt(w.hands.left.wrist.p);
    expected.set(step,last!);
    if (step<27 || step>=39) {
      live.sync(w);
      expect.soft(live.at()).toEqual(last);
    }
  }
  expect(lifted).toBe(true);
  expect(w.hands.more.left.heightBefore).toBeLessThanOrEqual(0.005);
  const take=rec.take(), rows=soundLogOf(take).filter((r:SoundEvent)=>r.id===id);
  expect(rows).toHaveLength(1);
  const track=sourceTrackOf(take,config)(rows[0]);
  expect(track).toBeTruthy();
  expect(live.first[0]).toEqual(rows[0].at);
  expect(Math.abs(rows[0].at[0]-last![0])).toBeGreaterThan(0.05);
  for (const [t,p] of [...expected].reverse()) expect(track.at(t,null)).toEqual(p);
  console.info({start:rows[0].tick, at:rows[0].at, frozen:last, after:onFelt(w.hands.left.wrist.p), checked:expected.size});
},60000);

// Controlled discontinuities between draws. Use the real stepBrush and its untouched event stream.
async function drag(side:HandSide) {
  const w=emptyWorld(config,1987,"live"), ctx:Ctx={config,clock,random:createRandom(1987)};
  w.tick=300;
  const live=await ear(), h=w.hands[side], more=w.hands.more[side];
  const rec=recording(w);
  const step=(x:number,change?:()=>void)=>{
    h.tracked=true; h.holds=null; h.wrist.p=[x,y+0.035,0.2]; more.heightBefore=-0.002;
    delete more.recoveryStep;
    change?.();
    stepBrush(w,ctx);
    w.tick++; rec.sample(); live.audio.advance(1/hz);
  };
  for(let i=0;i<=6;i++) step(i/100);
  const play=w.sound.events[0];
  expect(play).toMatchObject({id,tick:306,source:"hand:"+side,at:[0.06,y,0.2],loop:false,key:null});
  return {w,live,h,more,rec,step,play};
}

for(const gap of ["lift","lost","rest","recovery","jump","owner","edge"]){
  it("seals a right-hand brush across "+gap+" even during decode and a skipped draw",async()=>{
    const {w,live,h,more,rec,step,play}=await drag("right");
    const original=structuredClone(play);
    live.sync(w,false);
    step(0.07);
    step(0.08,()=>{
      if(gap==="lift") more.heightBefore=0.006;
      if(gap==="lost") h.tracked=false;
      if(gap==="rest") h.wrist.p[0]=0.07;
      if(gap==="recovery") more.recoveryStep=true;
      if(gap==="jump") h.wrist.p[0]=0.22;
      if(gap==="owner") h.holds="another";
      if(gap==="edge") h.wrist.p[2]=0.8;
    });
    step(0.09); step(0.10);
    live.sync(w);
    const frozen=[0.07,y,0.2];
    expect.soft(live.first[0]).toEqual(frozen);
    expect.soft(live.at()).toEqual(frozen);
    expect(play).toEqual(original);
    const take=rec.take(), row=soundLogOf(take)[0], track=sourceTrackOf(take,config)(row);
    expect(track?.at(10,null)).toEqual(frozen);
    expect(track.at(6,null)).toEqual(original.at);
    expect(track.at(7,null)).toEqual(frozen);
    expect(track.at(9,null)).toEqual(frozen);
  });
}

it("a new stroke cannot carry its predecessor; missing history never guesses",async()=>{
  const {w,live,h,rec,step}=await drag("left");
  live.sync(w);
  step(0.07); step(0.08,()=>{h.tracked=false;});
  for(let i=9;i<=16;i++) step(i/100);
  live.sync(w);
  expect(w.sound.events).toHaveLength(2);
  expect.soft(live.at(0)).toEqual([0.07,y,0.2]);
  expect.soft(live.at(1)).toEqual([0.16,y,0.2]);
  const take=rec.take(), [a,b]=soundLogOf(take), track=sourceTrackOf(take,config);
  expect(track(a)?.at(16,null)).toEqual([0.07,y,0.2]);
  expect(track(b)?.at(16,null)).toEqual([0.16,y,0.2]);
  for(const bad of [{source:"hand:other"},{loop:true},{key:id},{kind:"line"},{action:"set"},{tick:-1},{at:null}])
    expect(track({...a,...bad})).toBeNull();
  expect(sourceTrackOf({...take,slices:{...take.slices,hands:[]}},config)(a)).toBeNull();
  const lost=structuredClone(take);
  lost.slices.hands.find(([k])=>k===8)![1].more.left.heightBefore=NaN;
  expect(sourceTrackOf(lost,config)(a).at(16,null)).toEqual(a.at);
});
