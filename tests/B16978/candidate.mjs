// TEST ONLY. Inject zero-copy regions at the FakeAudio boundary. No DOM, real
// context, manifest write, new player path, timer, resampling or file output.
import assert from "node:assert/strict";
import {config} from "../../src/core/config.ts";
import {createSound} from "../../src/sound/index.ts";
import {FakeAudio,fakeFile,settle} from "../../src/sound/testing/fake-audio.ts";
import {madeUpSite,SET_FILES} from "../../src/sound/testing/night.ts";
import {deckWindows} from "../../src/shop/deck-cues.ts";
import {tapeWindow,tapeVoices} from "../../src/sound/tape-window.ts";

const hz=config.clock.tickHz, rate=48000, song=config.music.tape.id;
const prefix="B16978.measure.";
export async function harness(engine,asset=null){
  assert.equal(hz,60);
  const audio=new FakeAudio();
  const site=madeUpSite({sounds:["tape.buttons","tape.hiss"],music:[song],lines:[]});
  const music=site.manifest.items[song].pieces[0];
  music.seconds=8;
  for(const s of Object.values(SET_FILES))
    site.files["audio/"+s.dir+"/"+music.file+"."+s.ext]=fakeFile(s.format,music.seconds,2);
  site.files["audio/manifest.json"]=JSON.stringify(site.manifest);
  const sound=createSound({makeAudio:()=>audio,fetchBytes:site.fetchBytes,log:()=>{}},{shipped:true});
  await sound.prepare();
  const {player,loader}=sound.parts();
  assert(player && loader);
  loader.want([song]);sound.sitDown();await settle(500);
  assert.deepEqual(loader.pieces("tape.load"),[]);
  assert(loader.buffer(song) && loader.buffer("tape.hiss"));
  const views=new Map(), attacks=[], active=new Map();
  if(asset){
    for(const r of asset.regions){
      const data=asset.channels.map(c=>c.subarray(r.offsetFrames,r.offsetFrames+r.frames));
      assert(data.length===2 && data.every(c=>c.length===r.frames));
      views.set(prefix+r.key,{numberOfChannels:2,sampleRate:rate,length:r.frames,
        duration:r.frames/rate,getChannelData:i=>data[i]});
    }
    const pieces=loader.pieces,buffer=loader.buffer;
    loader.pieces=id=>views.has(id)?[{file:id,seconds:views.get(id).duration,loop:null}]:pieces(id);
    loader.buffer=(id,i)=>views.get(id)??buffer(id,i);
    engine.recordDeckCues();
  }
  let log,events=[],cursor=0,carry=[],voices=[],last=-1;
  function reset(){
    engine.disposeDeckCues();
    if(asset)engine.recordDeckCues();
    carry=[];voices=[];active.clear();events=[];cursor=0;last=-1;
  }
  function draw(world,ready=true){
    const tick=world.tick-1, frame=tick*800;
    if(!asset){player.sync(world);return;}
    if(log && (log!==world.sound.events || cursor>log.length || tick<last))reset();
    log=world.sound.events;
    // Keep stock order/ids, including the unresolved stock load. Only the
    // player's private projection sees measurement rows; reject collisions.
    for(;cursor<log.length;cursor++){
      assert(!log[cursor].id.startsWith(prefix));
      events.push(log[cursor]);
    }
    const edges=engine.drainDeckCues();
    const windows=deckWindows(edges,carry);
    carry=windows.filter(w=>w.endTick===null);
    const batch=windows.map(w=>tapeWindow(w,asset.regions,81600)).filter(Boolean);
    const next=tapeVoices(voices,batch,frame);
    const pending=[];
    for(const [token,a] of active){
      const v=next.find(n=>n.token===token);
      if(!v || v.release!==null){
        active.delete(token);
        // A skipped draw may deliver a cancellation past its entire release.
        // Never let a residual tail run to the end of its buffer in that case.
        const closed=batch.find(b=>b.token===token && b.release!==null);
        if(!closed || audio.currentTime>=a.source.started.when+a.source.buffer.duration)continue;
        const now=audio.currentTime, seconds=closed.rampFrames/rate;
        const param=a.source.outputs[0].gain;
        param.cancelScheduledValues(now);
        param.setValueAtTime(param.value,now);
        param.linearRampToValueAtTime(0,now+seconds);
        a.source.stop(Math.min(a.source.started.when+a.source.buffer.duration,now+seconds));
      }
    }
    for(const v of next){
      if(v.start!==frame || tick===last || !ready || audio.state!=="running")continue;
      const w=windows.find(w=>w.token===v.token);
      const row=log[w.rowIndex];
      assert(row && row.source===w.source && row.action==="play" &&
        row.id===(v.part==="T1"?"tape.buttons":"tape.load"));
      assert.equal(row.rate,1);
      assert(Number.isFinite(row.gain) && row.gain>0 && row.gain<=1);
      const id=prefix+v.part;
      events.push({...row,id,at:[...w.at],tick,key:null,take:0});
      pending.push({v,gain:row.gain});
    }
    const count=audio.starts.length;
    player.sync({...world,sound:{...world.sound,events}});
    const starts=audio.starts.slice(count).filter(s=>[...views.values()].includes(s.buffer));
    assert.equal(starts.length,pending.length,"no replay or missing marker");
    pending.forEach(({v,gain},i)=>{
      const source=starts[i];
      assert.equal(source.buffer,views.get(prefix+v.part));
      assert.equal(source.playbackRate.value,1);
      assert.equal(source.outputs[0].gain.value,gain);
      assert.equal(source.started.offset,0);
      assert.equal(source.started.when,audio.currentTime);
      assert(source.reaches(audio.destination));
      const a={window:v,source,tick,gain:source.outputs[0].gain};
      attacks.push(a);active.set(v.token,a);
    });
    last=tick;voices=next.filter(v=>active.has(v.token)||v.release!==null);
  }
  return {audio,player,site,loader,draw,attacks,
    async leave(){sound.standUp();reset();sound.sitDown();await settle(500);},
    close(){sound.standUp();engine.disposeDeckCues();}};
}
