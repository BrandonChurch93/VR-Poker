import { readFileSync } from "node:fs";
import { clockNumbers, config } from "../../src/core/config";
import type { SoundEvent, World } from "../../src/core/world";
import { TAKE_SLICES } from "../../src/capture/worldtake";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { expect } from "vitest";
// @ts-expect-error JavaScript mix command
import { listenerOf, mixTake, referenceDistanceM, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript mix command
import { placeOf } from "../../tools/lib/mixer.mjs";

const manifest:Manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const clock=clockNumbers();

/** One event only; no service, recording, playback hardware or repeated pose sampling. */
export async function verifyStereo(key:string,f:World,row:SoundEvent){
  const audio=new FakeAudio();
  const player=createPlayer({clock,config,audio,loader:{
    want(){},release(){},fileState:()=>"loaded",pieces:id=>manifest.items[id]?.pieces??[],
    buffer(id,i=0){return new FakeBuffer(1,Math.round(manifest.items[id].pieces[i].seconds*48000),48000,"opus");},
  }});
  await player.resume();
  const live:World={...f,tick:f.tick+1,mode:"live",sound:{events:[row]}};
  player.sync(live);
  const pan=audio.made.find((a):a is FakePanner=>a instanceof FakePanner && audio.starts[0]?.reaches(a));
  expect.soft(pan?.at,key).toEqual(row.at);
  audio.currentTime=.15;
  player.sync({...live,tick:live.tick+9});
  expect.soft(pan?.at,key).toEqual(row.at);
  const take={format:"vr-poker-world-take",version:1,mode:"capture",preset:"night.first",clock,seed:f.seed,
    startTick:f.tick,ticks:36,slices:Object.fromEntries(TAKE_SLICES.map(s=>[s,[[0,f[s]]]])),
    autoplay:true,cards:null,line:null,captions:true,script:[],sound:[row],soundCount:[[0,0],[1,1]],
    disturbances:[],standIns:[]};
  const [heard]=soundLogOf(take);
  expect.soft(heard,key).toEqual({...row,tick:0});
  expect.soft(sourceTrackOf(take,config)(heard),key).toBeNull();
  const {left,right,used,played}=mixTake(take,config,{shipped:true,reverb:false});
  expect.soft(played,key).toHaveLength(1);
  const h=listenerOf(take,config,true)(0);
  const split=placeOf(row.at,h.p,referenceDistanceM,"page",h.q);
  let samples=0,worst=0;
  for(let i=0;i<left.length;i++){
    const power=Math.hypot(left[i],right[i]);
    if(power<=1e-6) continue;
    samples++;
    worst=Math.max(worst,Math.abs(left[i]*split.right-right[i]*split.left)/power);
  }
  console.info("HISTORY",JSON.stringify({key,samples,worst,live:pan?.at,offline:heard.at,used}));
  expect.soft(samples,key).toBeGreaterThan(500);
  expect.soft(worst,key).toBeLessThan(3e-7);
}
