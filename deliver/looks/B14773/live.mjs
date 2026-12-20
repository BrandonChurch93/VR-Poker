// Observe the page's own draw, with the same FakeAudio and instant successful
// fetches as tests/talk.pagewire.test.ts (tests 1 and 2). No device or network.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
const imp = p => import(pathToFileURL(resolve(p)).href);
(await imp("node_modules/tsx/dist/esm/api/index.mjs")).register();
const {FakeAudio,settle} = await imp("src/sound/testing/fake-audio.ts");
const {config,clockNumbers} = await imp("src/core/config.ts");
const hz = clockNumbers(config).tickHz;
const bytes = readFileSync("public/audio/manifest.json");
const sizes = new Map();
for(const item of Object.values(JSON.parse(bytes).items))
  for(const piece of item.pieces??[]) sizes.set(piece.file,piece.seconds);
const files = new WeakMap(), decoded = new Map();
let clockTick=0, audio;
globalThis.AudioContext = class extends FakeAudio {
  constructor(){super();audio=this}
  async decodeAudioData(data){
    const file = new TextDecoder().decode(data).split(" ")[4];
    const buf = await super.decodeAudioData(data);
    files.set(buf,file);
    decoded.set(file,clockTick);
    return buf;
  }
};
globalThis.fetch = async url => {
  const key = /audio\/(?:opus|mp3)\/(.*)\.(?:ogg|mp3)$/.exec(String(url))?.[1];
  const data = String(url).endsWith("audio/manifest.json") ? bytes :
    key ? Buffer.from("FAKE opus "+(sizes.get(key)??0.1)+" 1 "+key) : null;
  return {ok:!!data,status:data?200:404,headers:{get:()=>"application/octet-stream"},
    arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)};
};
const {sound,system} = await imp("src/sound/index.ts");
const {startNight} = await imp("src/capture/worldtake.ts");
const {linesSetOff} = await imp("src/talk/system.ts");
const {wordTimesList} = await imp("src/capture/wordtimes.ts");
const {useWordTimes} = await imp("src/talk/captions.ts");
const {useWordlessStarts} = await imp("src/faces/laugh-sound.ts");
const {LINE} = await imp("src/talk/data.ts");
if((await sound.prepare()).state!=="ready") throw Error("not ready");
const words=wordTimesList(LINE.keys(),id=>sound.lineTiming(id));
useWordTimes(words); useWordlessStarts(words);
for(let i=0,last=-1;i<400;i++){
  await settle(20);
  const size=sound.stats().loader?.decodedLineMegabytes??0;
  if(size===last && i>5) break;
  last=size;
}
if(!sound.sitDown()) throw Error("sit down failed");
const seed=Number(process.argv[2]??2);
const {engine} = startNight({preset:"night.first",mode:"live",seed,autoplay:true});
const rows=[],stops=[],pending=new Map(),starts=[],sirens=[];
let nr=0, ns=0;
while(clockTick<324000){
  engine.step(1);
  const w=engine.world;
  clockTick=w.tick;
  if(w.game.over) break;
  for(const id of linesSetOff(w)){
    const prev=pending.get(id);
    pending.set(id,{first:prev?.last===w.tick-1?prev.first:w.tick,last:w.tick});
  }
  for(;nr<w.sound.events.length;nr++){
    const e=w.sound.events[nr];
    if(e.id==="street.siren_pass" && e.action==="play") sirens.push(e.tick);
    if(e.kind!=="line") continue;
    if(e.action==="stop") stops.push({id:e.id,t:e.tick,read:w.tick,atWord:e.atWord});
    if(e.action!=="play") continue;
    const l=w.talk.started?.find(x=>x.lineId===e.id);
    const prior=pending.get(e.id);
    rows.push({id:e.id,t:e.tick,read:w.tick,m:l?.momentId,end:l?.endTick,
      pending:prior?.last===w.tick-1?prior.first:null,loaded:sound.isLineLoaded(e.id),
      offsetTicks:e.offsetTicks});
  }
  audio.currentTime=w.tick/hz;
  system.draw(w,{tick:w.tick,shutter:0,next:null,frame:-1});
  await settle();
  for(;ns<audio.starts.length;ns++){
    const s=audio.starts[ns],file=files.get(s.buffer);
    if(!file?.startsWith("voice/")) continue;
    const id=file.slice(6);
    const x=rows.find(x=>x.id===id && x.draw===undefined);
    if(!x) throw Error("unmatched "+id);
    Object.assign(x,{draw:w.tick,decode:decoded.get(file),whenTick:s.started.when*hz,
      extraOffset:s.started.offset-x.offsetTicks/hz});
    starts.push([x,s]);
  }
}
const digest = x=>createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0,16);
for(const [x,s] of starts) x.stopTick=s.stopped===null?null:s.stopped*hz;
console.log(JSON.stringify({sha:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),seed,hz,
  clockTick,sirens,stops,plays:rows.length,starts:starts.length,
  digest:digest(starts.map(([x,s])=>[x.id,x.draw,s.started.offset])),
  lag:rows.filter(x=>x.whenTick-x.read>1e-6).map(x=>[x.id,x.t,x.whenTick-x.read]),
  missing:rows.filter(x=>x.draw===undefined),stats:sound.stats().player,rows}));
