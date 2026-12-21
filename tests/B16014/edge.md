# B16014 | Song into static, P

At tick 45,500 the Apéro Hour fade and static rise start at 758.350 s. The 50 ms stop extends past the modeled natural end of 758.387 s, so the source envelopes can overlap for 37 ms. The direct decode measured 283.03675 s and both channels of its last 37 ms peak at the smallest positive float32 magnitude, effectively silence. This does not demonstrate music audible under static. No change recommended for this boundary. No claim about other decoders, listener experience or delayed clocks.

For the first three songs, stop is null because the source already expired; compare natural and noiseStart.when directly rather than treating a null scheduled stop as a timestamp. Natural ends precede static by 25, 31 and 49 ms respectively.

Base b77881f3bf6f14286ebb38533b6c5f55719c441f. Single isolated scheduling observation, not a playback or listening test. Stock room, sound and player; no game or preset. The fixture clock and decoder use the project fake context and the shipped manifest durations, rounded to milliseconds. Only starts and boundaries are stepped; the intervening time advances directly on both clocks. A gain overlap is not evidence of audible recorded content. See tail.md for the independent direct Opus read.

```sh
test $(df -B1 --output=avail .|tail -1) -ge 5368709120 && time timeout -s KILL 40 node --import tsx --input-type=module -e '
import {readFileSync} from "node:fs";
import {config} from "./src/core/config.ts";
import {emptyWorld,stillInputs} from "./src/core/world.ts";
import {initRoom,stepRoom} from "./src/scenes/room/room.ts";
import {createSound,STATIC_KEY} from "./src/sound/index.ts";
import {ctxOf,madeUpSite} from "./src/sound/testing/night.ts";
import {FakeAudio,settle,fakeFile} from "./src/sound/testing/fake-audio.ts";
const seed=16014,hz=config.clock.tickHz,goal="radio.apero_hour";
const ctx=ctxOf(seed), w=emptyWorld(config,seed,"live"), audio=new FakeAudio();
const manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const listed=Object.fromEntries(config.music.radio.map(({id})=>[id,manifest.items[id].pieces]));
const site=madeUpSite({listed});
const sound=createSound({makeAudio:()=>audio,now:()=>audio.currentTime,log:()=>{},
 fetchBytes:async url=>{
   const bytes=await site.fetchBytes(url);
   const id=Object.keys(listed).find(k=>url.includes("/music/"+k+"."));
   return bytes&&id?fakeFile(new TextDecoder().decode(bytes).split(" ")[1],listed[id][0].seconds,2):bytes;
 },decode:b=>audio.decodeAudioData(b)},{shipped:true});
await sound.prepare({deferLoad:true});
initRoom(w,ctx);sound.system.init(w,ctx);sound.beginLoading();await sound.buttonReady();sound.sitDown();await settle();
const loader=sound.parts().loader;
console.log({seed,hz,order:w.room.radioQueue.order});
let tick=0,found=false;
const sources=new Map();
for(let pass=0;pass<4 && !found;pass++){
 const step=async t=>{
  tick=t;w.tick=t;
  const inputs=stillInputs(t,config),before=audio.starts.length;
  stepRoom(w,inputs,t,ctx);sound.system.step(w,inputs,t,ctx);w.tick++;
  audio.advance(w.tick/hz-audio.currentTime);
  sound.system.draw?.(w,{tick:t,frame:-1,shutter:0,next:null,seed,tier:"rough",diagnostic:"none",captions:true});
  await settle(200);
  for(const s of audio.starts.slice(before))for(const id of [...Object.keys(listed),STATIC_KEY])
    if(s.buffer===loader.buffer(id,0))sources.set(id,s);
 };
 const start=tick;
 for(let i=0;i<6;i++)await step(start+i);
 const id=w.room.radio.pieceId, edge=w.room.radioQueue.endsAt;
 for(let t=edge-2;t<=edge;t++)await step(t);
 const song=sources.get(id),noise=sources.get(STATIC_KEY);
 const natural=song&&song.started.when+song.buffer.duration-song.started.offset;
 console.log(JSON.stringify({id,edge,rows:w.sound.events.filter(r=>r.tick===edge&&(r.id===id||r.id===STATIC_KEY)),
   songStart:song?.started,duration:song?.buffer.duration,natural,stop:song?.stopped,
   fall:song?.outputs[0]?.gain?.calls.slice(-2),noiseStart:noise?.started,
   rise:noise?.outputs[0]?.gain?.calls.slice(-2),
   envelopeOverlapMs:song&&noise&&Math.max(0,Math.min(natural,song.stopped)-noise.started.when)*1000}));
 if(id===goal){found=!!song&&!!noise;break}
 const next=w.room.radioQueue.nextAt;
 await step(next-Math.round(config.mix.radioStaticFadeSeconds*hz));
 tick=next;
}
if(!found)process.exitCode=1;'
```

Exit 0:

```text
{
  seed: 16014,
  hz: 60,
  order: [
    'radio.last_kiss_goodnight',
    'radio.niles_blues',
    'radio.in_your_arms',
    'radio.apero_hour'
  ]
}
{"id":"radio.last_kiss_goodnight","edge":8667,"rows":[{"tick":8667,"action":"stop","id":"radio.last_kiss_goodnight","kind":"music","at":null,"source":null,"gain":0,"take":0,"rate":1,"loop":false,"key":"radio","offsetTicks":0,"fadeTicks":3},{"tick":8667,"action":"play","id":"bed.radio_static","kind":"sound","at":[-0.902,0.958,-0.89],"source":"radio","gain":0.501187,"take":0,"rate":1,"loop":true,"key":"bed.radio_static","offsetTicks":0,"fadeTicks":18}],"songStart":{"when":0.03333333333333333,"offset":41.766666666666666},"duration":186.175,"natural":144.44166666666666,"stop":null,"noiseStart":{"when":144.46666666666667,"offset":1},"rise":[{"kind":"set","value":0,"time":144.46666666666667},{"kind":"ramp","value":0.031622761860799466,"time":144.76666666666668}],"envelopeOverlapMs":0}
{"id":"radio.niles_blues","edge":18065,"rows":[{"tick":18065,"action":"stop","id":"radio.niles_blues","kind":"music","at":null,"source":null,"gain":0,"take":0,"rate":1,"loop":false,"key":"radio","offsetTicks":0,"fadeTicks":3},{"tick":18065,"action":"play","id":"bed.radio_static","kind":"sound","at":[-0.902,0.958,-0.89],"source":"radio","gain":0.501187,"take":0,"rate":1,"loop":true,"key":"bed.radio_static","offsetTicks":0,"fadeTicks":18}],"songStart":{"when":147.6,"offset":0},"duration":153.469,"natural":301.06899999999996,"stop":null,"noiseStart":{"when":301.1,"offset":1},"rise":[{"kind":"set","value":0,"time":301.1},{"kind":"ramp","value":0.031622761860799466,"time":301.40000000000003}],"envelopeOverlapMs":0}
{"id":"radio.in_your_arms","edge":28368,"rows":[{"tick":28368,"action":"stop","id":"radio.in_your_arms","kind":"music","at":null,"source":null,"gain":0,"take":0,"rate":1,"loop":false,"key":"radio","offsetTicks":0,"fadeTicks":3},{"tick":28368,"action":"play","id":"bed.radio_static","kind":"sound","at":[-0.902,0.958,-0.89],"source":"radio","gain":0.501187,"take":0,"rate":1,"loop":true,"key":"bed.radio_static","offsetTicks":0,"fadeTicks":18}],"songStart":{"when":304.01666666666665,"offset":0},"duration":168.751,"natural":472.7676666666666,"stop":null,"noiseStart":{"when":472.81666666666666,"offset":1},"rise":[{"kind":"set","value":0,"time":472.81666666666666},{"kind":"ramp","value":0.031622761860799466,"time":473.1166666666667}],"envelopeOverlapMs":0}
{"id":"radio.apero_hour","edge":45500,"rows":[{"tick":45500,"action":"stop","id":"radio.apero_hour","kind":"music","at":null,"source":null,"gain":0,"take":0,"rate":1,"loop":false,"key":"radio","offsetTicks":0,"fadeTicks":3},{"tick":45500,"action":"play","id":"bed.radio_static","kind":"sound","at":[-0.902,0.958,-0.89],"source":"radio","gain":0.501187,"take":0,"rate":1,"loop":true,"key":"bed.radio_static","offsetTicks":0,"fadeTicks":18}],"songStart":{"when":475.35,"offset":0},"duration":283.037,"natural":758.387,"stop":758.4,"fall":[{"kind":"set","value":0.3384542718663092,"time":758.35},{"kind":"ramp","value":0,"time":758.4}],"noiseStart":{"when":758.35,"offset":1},"rise":[{"kind":"set","value":0,"time":758.35},{"kind":"ramp","value":0.031622761860799466,"time":758.65}],"envelopeOverlapMs":36.999999999920874}

real	0m1.431s
user	0m1.986s
sys	0m0.272s

```
