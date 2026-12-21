// Graph and schedule only. No public manifest, sound file, audio render or provider.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SoundEvent, World } from "../../src/core/world";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { BOOM_DOOR, doorShareOf } from "../../src/shop/boomdoor";
import { deliveredDeck } from "../../src/shop/decks";
import { createSound } from "../../src/sound/index";
import { bandOf, busOf } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakeFilter, FakeGain, FakePanner, fakeFile, settle } from "../../src/sound/testing/fake-audio";
import { silentLengths } from "../../src/sound/testing/listread";
import { madeUpSite, SET_FILES } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";
// @ts-expect-error project offline mixer is JavaScript
import { voicesOf } from "../../tools/lib/mixer.mjs";

const hz=config.clock.tickHz, music=config.music.tape.id;
const ids=["tape.buttons","tape.load","tape.hiss",music];
const duration=1.2; // B16888 fixture length, not an asserted property of a future asset
type End="stop"|"eject"|"leave"|"finish";
console.log(silentLengths().said);
const night=startNight({seed:877,preset:"night.later",mode:"live",byHands:true,autoplay:false});
const w=night.engine.world;
// Use the B16883 delivery and grip choreography, not a scripted shop.use.
const {aim,from}=gameViews["room.v1"],aspect=16/9;
const mouse=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
let calls=0,x=-.9,y=.95,pinch=0;
night.setSource({name:mouse.name,at(t,world){
  const i=mouse.at(t,world);pinch=i.hands.right.pinch;
  if(calls++===30)i.presses.push("shop.buy:boombox");
  return i;
}});
const send=(e:MouseEvent)=>mouse.push(w.tick,e);
const key=(code:string,down:boolean,shift=false)=>send({type:"key",code,down,shift});
const quick=(shift=false)=>{key("KeyT",true,shift);key("KeyT",false,shift);};
function step(n=1){
  const at=w.sound.events.length;
  while(n-->0)night.engine.step(1);
  return w.sound.events.slice(at).filter(r=>ids.includes(r.id));
}
function move(a:number,b:number,n:number){
  for(;n>0;n--){x+=(a-x)/n;y+=(b-y)/n;send({type:"move",x,y});step();}
}
const tap=(code:string,rest:number)=>{key(code,true);step(2);key(code,false);step(rest);};
const deck=()=>w.things.list.find(t=>deliveredDeck(w,t));
for(let i=0;i<3600 && !deck()?.asleep;i++)step();
assert(deck()?.asleep,"boombox was not delivered");
const point=(n:number,p=deck()!.p,dy=.149)=>{
  const s=mouse.screenOf([p[0],p[1]+dy,p[2]]);assert(s);move(s[0],s[1],n);
};
move(-.9,.95,5);send({type:"down"});step(2);move(.9,-.95,20);send({type:"up"});step(5);
point(20);step(10);key("KeyE",true);step(60);point(6);step(20);
send({type:"down"});step(120);assert.equal(w.hands.right.holds,deck()!.id);
tap("Tab",8);send({type:"up"});step(5);key("KeyE",false);step(105);
move(.91,-.9,5);send({type:"down"});step(2);move(.02,-.10,24);send({type:"up"});step(35);
tap("Tab",8);point(15,[.066,.741,.35],0);send({type:"down"});step(80);tap("KeyF",100);
assert.equal(w.hands.right.holds,deck()!.id);
const source="thing:"+deck()!.id;
function capture(end:End){
  if(!w.shop.tapeDoorOpen){
    quick(true);
    assert.deepEqual(step(180).map(r=>r.id),["tape.buttons"]);
  }else step(120);
  assert.equal(doorShareOf(w),1);
  const tick=w.tick;
  quick();
  const rows=step();
  console.log("Play",end,rows.map(r=>[r.tick,r.id,r.source,r.key]));
  assert.deepEqual(rows.map(r=>r.id),ids);
  assert(pinch>0);
  assert(rows.every(r=>r.tick===tick && r.source===source && r.action==="play"));
  const load=rows[1];
  assert(load.key===null && load.take===0 && load.offsetTicks===0 && !load.loop && load.rate===1);
  assert.deepEqual(load.at,rows[0].at);
  assert(w.shop.boomboxPlaying && doorShareOf(w)>0);
  const frames:World[]=[];
  const save=()=>frames.push({...w,sound:{...w.sound,events:[]},things:structuredClone(w.things),
    hands:structuredClone(w.hands),shop:structuredClone(w.shop)} as World);
  save();
  let shut=-1,interrupt=6;
  for(let i=1;i<=80;i++){
    if(i===6 && end==="stop")quick();
    if(i===2 && end==="eject")quick(true);
    const next=step();
    if(i===1)assert.equal(pinch,0,"released on next sample");
    rows.push(...next);
    if(shut<0 && doorShareOf(w)===0)shut=w.tick-tick;
    if(next.some(r=>r.action==="stop"))interrupt=i;
    if((i===interrupt && end!=="eject") || (end==="eject" && next.some(r=>r.action==="stop")) || i===70 || i===76)save();
  }
  assert.equal(shut,BOOM_DOOR.shutTicks);
  if(end==="finish" || end==="leave"){quick();step(20);}
  assert(!w.shop.boomboxPlaying);
  if(end==="eject")assert(w.shop.tapeDoorOpen && interrupt<70);
  assert.equal(rows.filter(r=>r.id==="tape.load").length,1);
  const offline=voicesOf(rows.map(r=>({...r,tick:r.tick-tick})),81);
  assert.deepEqual(offline.notes,[]);
  assert.deepEqual(offline.voices.slice(0,4).map((v:{startTick:number})=>v.startTick),[0,0,0,0]);
  const interrupted=end==="stop"||end==="eject";
  assert.deepEqual(offline.voices.map((v:{endTick:number|null})=>v.endTick),
    interrupted?[null,null,interrupt,interrupt,null]:[null,null,null,null]);
  console.log("schedule",JSON.stringify({end,tick,interrupt,shut,source,rows:rows.length,offlineVoices:offline.voices.length}));
  return {end,rows,frames,tick,interrupt};
}
const scenarios=(["finish","stop","eject","leave"] as const).map(capture);

async function run(test:ReturnType<typeof capture>,codec:"opus"|"mp3",absent=false){
  const {end,rows,frames,tick,interrupt}=test;
  const site=madeUpSite({sounds:ids.slice(0,3).filter(id=>!absent||id!=="tape.load"),lines:[],music:[music]});
  if(!absent){
    const p=site.manifest.items["tape.load"].pieces[0];
    p.seconds=duration;
    for(const s of Object.values(SET_FILES))site.files["audio/"+s.dir+"/"+p.file+"."+s.ext]=fakeFile(s.format,duration,2);
    site.files["audio/manifest.json"]=JSON.stringify(site.manifest);
  }
  const audio=new FakeAudio();
  if(codec==="mp3")audio.decodes.delete("opus");
  const sound=createSound({makeAudio:()=>audio,fetchBytes:site.fetchBytes,log:()=>{}},{shipped:true});
  await sound.prepare();
  const {loader,player}=sound.parts();
  assert(loader && player);
  loader.want([music]);await loader.idle();
  sound.sitDown();await settle();
  const events:SoundEvent[]=[];
  function draw(i:number){
    const frame=frames[i];
    frame.sound.events=events;
    while(events.length<rows.length && rows[events.length].tick<frame.tick)events.push(rows[events.length]);
    player!.sync(frame);player!.sync(frame); // drawing twice must not trigger twice
  }
  const buffers=rows.slice(0,4).map(r=>loader.buffer(r.id,r.take));
  assert(buffers[0] && buffers[2] && buffers[3],"button, hiss and tape must be resident");
  const count=player.stats().unknown;
  draw(0);
  const matching=(i:number)=>audio.starts.filter(s=>s.buffer===buffers[i]);
  assert.deepEqual(buffers.map((_,i)=>matching(i).length),[1,absent?0:1,1,1]);
  const song=matching(3)[0],hiss=matching(2)[0];
  assert.equal(song.buffer!.duration,config.music.tape.seconds);
  assert.equal(song.started?.offset,0);
  assert(hiss.loop && !song.loop);
  for(const s of [song,hiss]){
    const filters=audio.made.filter((node):node is FakeFilter=>node instanceof FakeFilter && s.reaches(node));
    assert.deepEqual(filters.slice(0,2).map(f=>f.frequency.value),TUNING.tapeBandHz);
  }
  if(absent){
    assert.equal(player.stats().unknown-count,1);
    assert.equal(loader.fileState("tape.load"),"absent");
    assert(!site.asked.some(s=>s.includes("tape.load")));
    sound.standUp();return;
  }
  const load=matching(1)[0],buffer=load.buffer as FakeBuffer;
  assert.equal(buffer.format,codec);
  assert.equal(buffer.numberOfChannels,2);assert.equal(buffer.sampleRate,48000);
  assert.equal(buffer.length,57600);
  assert.deepEqual(load.started,{when:0,offset:0});
  assert.equal(load.loop,false);assert.equal(load.playbackRate.value,1);
  assert.equal(bandOf(rows[1]),null);assert.equal(busOf(rows[1]),"effects");
  assert(load.reaches(audio.destination));
  const first=load.outputs[0] as FakeGain;
  assert.equal(first.channelCount,2);assert.equal(first.channelCountMode,"max");
  const spatial=audio.made.filter(n=>n instanceof FakePanner && load.reaches(n));
  assert.equal(spatial.length,1);
  const position=(spatial[0] as FakePanner).at;
  assert.deepEqual(position,frames[0].things.list.find(t=>"thing:"+t.id===source)!.p);
  assert.deepEqual(site.asked.filter(p=>p.includes("tape.load")),
    ["audio/"+codec+"/sfx/tape.load.1."+(codec==="opus"?"ogg":"mp3")]);
  audio.advance(interrupt/hz);draw(1);
  if(end==="leave")sound.standUp();
  const stopAt=interrupt/hz+TUNING.stopFadeSeconds;
  const checkStop=(s:typeof song)=>assert(s.stopped!==null && Math.abs(s.stopped-stopAt)<1e-6);
  if(end!=="finish"){checkStop(song);checkStop(hiss);}
  if(end==="leave")checkStop(load);
  else{
    assert.equal(load.stopped,null);
    audio.advance((70-interrupt)/hz);draw(2);
    assert(load.connected && load.stopped===null,"load must still be connected at 70/60 s");
    audio.advance(6/hz);draw(3);
    assert(!load.connected,"natural expiry");
    sound.standUp();
  }
  assert.equal(matching(1).length,1);
  console.log("graph",JSON.stringify({codec,end,tick,position,frames:buffer.length,
    loadStop:load.stopped,songStop:song.stopped,hissStop:hiss.stopped}));
}
const failures:string[]=[];
for(const test of scenarios){
  for(const codec of ["opus","mp3"] as const){
    try{await run(test,codec);}catch(e){failures.push(codec+" "+test.end+" "+(e as Error).stack);}
  }
}
await run(scenarios[0],"opus",true);
assert.deepEqual(failures,[]);
console.log("PASS: eight resident graph paths plus absent control; synthetic metadata only.");
