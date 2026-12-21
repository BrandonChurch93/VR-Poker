// Real two-deck shop hooks; test-only metadata in memory. No network, files,
// synthesis, game asset registration, changes to the log or transport mocks.
import assert from "node:assert/strict";
import { config } from "../../src/core/config";
import { emptyWorld, type SoundEvent } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { BOOM_DOOR, doorShareOf } from "../../src/shop/boomdoor";
import { createSound } from "../../src/sound/index";
import { FakeAudio, type FakeSource, fakeFile, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite, SET_FILES } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";
// @ts-expect-error JavaScript offline mixer
import { voicesOf, renderMix } from "../../tools/lib/mixer.mjs";

const hz=config.clock.tickHz, song=config.music.tape.id, hiss="tape.hiss", load="tape.load";
const fade=TUNING.stopFadeSeconds;
const scenarios=["stop","eject","handoff","reload","same","idle","finish","absent","leave",
  "pending-stop","pending-eject","pending-handoff","pending-reload","pending-leave","pending-late","pending-head","batched"] as const;
type Scenario=typeof scenarios[number];

async function check(mode:Scenario){
  const pending=mode.startsWith("pending-"),absent=mode==="absent";
  const site=madeUpSite({sounds:["tape.buttons",hiss,...(absent?[]:[load])],music:[song],lines:[]});
  // The only bytes are descriptions understood by FakeAudio. Shorten the
  // dummy music buffer, not the shop's real tape clock, to bound test memory.
  for(const id of absent?[song]:[song,load]){
    const p=site.manifest.items[id].pieces[0];
    p.seconds=id===song?4:1.2;
    for(const s of Object.values(SET_FILES))site.files["audio/"+s.dir+"/"+p.file+"."+s.ext]=fakeFile(s.format,p.seconds,2);
  }
  site.files["audio/manifest.json"]=JSON.stringify(site.manifest);
  const audio=new FakeAudio(),format=mode==="eject"?"mp3":"opus";
  if(format==="mp3")audio.decodes.delete("opus");
  const release=pending?site.hold("audio/opus/sfx/tape.load.1.ogg"):()=>{};
  const sound=createSound({makeAudio:()=>audio,fetchBytes:site.fetchBytes,log:()=>{}},{shipped:true});
  await sound.prepare();
  const {loader,player}=sound.parts();
  assert(loader && player);
  loader.want([song]);sound.sitDown();await settle(500);
  assert(loader.buffer(song) && loader.buffer(hiss));

  // The same receipt/thing association as tests/tape-memory/decks.test.ts.
  const e=createShopEngine(),w=emptyWorld(config,1987,"live");
  for(let i=0;i<2;i++){e.buyDirect("boombox");e.advanceTicks(hz*10);}
  let cursor=e.syncWorld(w,e.sounds.length);
  const [a,b]=w.shop.bought.map(({uid},i)=>makeThing(w.things,"boombox",[i ? .4 : -.4,.149,.8],{id:uid,data:{bought:uid}}).id);
  assert(a && b && a!==b);
  e.readWorld(w);
  function press(id:string,kind:"play"|"stop"|"eject"){
    w.tick=e.tick;
    const at=w.sound.events.length;
    e.useItem({item:"boombox",kind},{kind:"boombox",uid:id});
    cursor=e.syncWorld(w,cursor);
    w.tick++;
    return w.sound.events.slice(at);
  }
  function draw(){
    const raw=JSON.stringify(w.sound.events);
    player!.sync(w);player!.sync(w);
    assert.equal(JSON.stringify(w.sound.events),raw);
  }
  function advance(n:number){e.advanceTicks(n);w.tick=e.tick+1;audio.advance(n/hz);}
  press(a,"eject");e.advanceTicks(30);
  const first=e.tick;
  const rows=press(a,"play");
  assert.deepEqual(rows.map(r=>r.id),["tape.buttons",load,hiss,song]);
  assert(rows.every(r=>r.tick===first && r.source==="thing:"+a));
  assert.equal(rows[1].key,null);
  assert.equal(e.recovery.room.tapeEndsAtTick,first+1+Math.round(config.music.tape.seconds*hz));
  const songBuffer=loader.buffer(song),hissBuffer=loader.buffer(hiss);
  const loads=()=>audio.starts.filter(s=>s.buffer?.length===57600);
  const starts=(buffer:unknown)=>audio.starts.filter(s=>s.buffer===buffer);
  const cut=(s:FakeSource,t:number)=>assert(s.stopped!==null && Math.abs(s.stopped-t-fade)<1e-7,mode+" stop "+s.stopped);
  if(mode!=="batched"){
    draw();
    assert.equal(loads().length,pending||absent?0:1);
    assert.equal(starts(songBuffer).length,1);assert.equal(starts(hissBuffer).length,1);
    assert.deepEqual(starts(songBuffer)[0].started,{when:0,offset:0});
    if(pending)assert.equal(player.stats().waitingForFile,1);
    if(absent)assert.equal(player.stats().unknown,1);
  }
  advance(6);
  const now=audio.currentTime;
  let stop=false;
  switch(mode){
    case "stop":case "pending-stop":case "batched":case "absent":
      press(a,"stop");stop=true;break;
    case "eject":case "pending-eject":case "reload":case "pending-reload":
      press(a,"eject");stop=true;break;
    case "handoff":case "pending-handoff":
      press(b,"play");stop=true;break;
    case "same":
      assert(!press(a,"play").some(r=>r.id===load));break;
    case "idle":
      assert.deepEqual(press(b,"eject").map(r=>r.id),["tape.buttons"]);break;
    case "leave":case "pending-leave":
      sound.standUp();sound.sitDown();await settle();break;
    case "pending-late":
      advance(10);break;
    case "finish":
      // Play has already stepped the world once before the first draw.
      advance(7);assert.equal(w.tick-first,14);assert(doorShareOf(w)>0);advance(1);
      assert.equal(w.tick-first,BOOM_DOOR.shutTicks);assert.equal(doorShareOf(w),0);break;
  }
  draw();
  if(stop){
    cut(starts(songBuffer)[0],now);cut(starts(hissBuffer)[0],now);
    if(!pending&&!absent&&mode!=="batched")cut(loads()[0],now);
    assert.equal(player.stats().waitingForFile,0);
  }
  if(mode==="reload" || mode==="pending-reload"){
    advance(3);press(a,"play");draw();
  }
  release();await settle(500);draw();
  const expected=absent || mode==="batched" || (pending && !["pending-head","pending-reload"].includes(mode))?0:mode==="reload"?2:1;
  assert.equal(loads().length,expected,mode+" attacks");
  for(const s of loads())assert.equal(s.started?.offset,0);
  if(mode==="leave")cut(loads()[0],now);
  if(mode==="idle" || mode==="same" || mode==="finish" || mode==="pending-head")assert.equal(loads()[0].stopped,null);
  if(mode.endsWith("reload"))assert(Math.abs(loads().at(-1)!.started!.when-9/hz)<1e-7);
  if(absent)assert(!site.asked.some(s=>s.includes(load)));
  if(mode==="finish"){
    advance(61);draw();assert(!loads()[0].connected);
    press(a,"stop");draw();assert.equal(loads()[0].stopped,null);
  }
  const events=w.sound.events.map(r=>({...r,tick:r.tick-first}));
  const offline=voicesOf(events,100);
  const doors=offline.voices.filter((v:{row:SoundEvent})=>v.row.id===load);
  assert.equal(doors[0].endTick,stop?6:mode==="finish"?75:null);
  if(mode.endsWith("reload"))assert.deepEqual(doors.map((v:{startTick:number})=>v.startTick),[0,9]);
  if(mode==="stop" || mode==="finish"){
    // A silent buffer tests only the scheduled extent, not listening or levels.
    const m=renderMix({events,ticks:90,tickHz:hz,mix:config.mix,reverb:false,leastFadeSeconds:fade,
      referenceDistanceM:TUNING.pannerRefDistanceM,
      load:(r:SoundEvent)=>r.id===load?new Float32Array(57600):null,listed:()=>({peakDb:-3})});
    assert.deepEqual(m.played.map((r:{seconds:number})=>r.seconds),[mode==="stop" ? .15 : 1.2]);
  }
  console.log(mode,format,"load starts",expected,"first cut",loads()[0]?.stopped??"-","offline stop",doors[0].endTick);
  sound.standUp();
}
const errors:string[]=[];
for(const mode of scenarios){
  try{await check(mode);}catch(error){errors.push(mode+": "+(error as Error).stack);}
}
assert.deepEqual(errors,[]);
console.log("PASS",scenarios.length,"two-deck checks; no real audio");
