import {test,expect} from "vitest";
import {config,clockNumbers} from "../src/core/config";
import type {SoundEvent,World} from "../src/core/world";
import {createLoader} from "../src/sound/loader";
import {createPlayer} from "../src/sound/player";
import {FakeAudio,settle} from "../src/sound/testing/fake-audio";
import {madeUpSite} from "../src/sound/testing/night";

async function rig(rate=1,offsetTicks=0){
 const site=madeUpSite({sounds:["bed.room_tone"],lines:["A1.01"],music:[],lineSeconds:2.89});
 const audio=new FakeAudio();
 const loader=createLoader({fetchBytes:site.fetchBytes,decode:(b)=>audio.decodeAudioData(b),log:()=>{},now:()=>0},{decodedLineBytesPerSecond:audio.sampleRate*4});
 loader.begin();await loader.idle();await settle();
 const p=createPlayer({audio,loader,config,clock:clockNumbers(config),guard:false});
 await p.resume();
 const row={kind:"line",id:"A1.01",tick:360,action:"play",take:0,key:"line:Sal",source:"Sal.mouth",rate,loop:false,offsetTicks,gain:1,fadeTicks:0} as SoundEvent;
 const events=[row];
 const draw=(tick:number)=>p.sync({tick,sound:{events},hands:{head:{p:[0,1.15,0.6],q:[0,0,0,1]}},things:[]} as unknown as World);
 draw(361);await settle();draw(361);
 expect(audio.starts).toHaveLength(1);
 const back=async(elapsed:number,tick=369)=>{
   audio.advance(elapsed);p.standUp();audio.advance(7);await p.resume();draw(tick);await settle();draw(tick);
 };
 return {audio,p,row,events,draw,back,offset:()=>audio.starts.at(-1)?.started?.offset};
}
test("B13104 audio ran ahead of eight world ticks; no first-word repeat or time away",async()=>{
 const h=await rig();await h.back(1.72);expect(h.offset()).toBeCloseTo(1.72,8);
 await h.back(.4);expect(h.offset()).toBeCloseTo(2.12,8);expect(h.audio.starts).toHaveLength(3);
});
test("B13104 consume source seconds at playback rate and retain original trim",async()=>{
 const h=await rig(1.25,12);await h.back(.66);expect(h.offset()).toBeCloseTo((.2+.66)*1.25,8);
});
test("B13104 world ahead inside grace",async()=>{
 const h=await rig();await h.back(.01);expect(h.offset()).toBeCloseTo(8/60,8);
});
test("B13104 audio expired despite slow world",async()=>{
 const h=await rig();await h.back(3.2);expect(h.audio.starts).toHaveLength(1);
});
test("B13104 released audio is not resurrected by a frozen log",async()=>{
 const h=await rig();h.audio.advance(3.2);h.draw(367);await h.back(.05);expect(h.audio.starts).toHaveLength(1);
});
test("B13104 world expired despite slow audio",async()=>{
 const h=await rig();await h.back(.1,536);expect(h.audio.starts).toHaveLength(1);
});
test("B13104 cut line stays closed",async()=>{
 const h=await rig();h.events.push({...h.row,action:"stop",tick:364});h.draw(365);await h.back(.15);expect(h.audio.starts).toHaveLength(1);
});
test("B13104 fresh row, same id and seed, plays from zero",async()=>{
 const h=await rig();h.audio.advance(.4);h.p.standUp();h.events[0]={...h.row};await h.p.resume();h.draw(361);
 expect(h.audio.starts).toHaveLength(2);expect(h.offset()).toBe(0);
});
