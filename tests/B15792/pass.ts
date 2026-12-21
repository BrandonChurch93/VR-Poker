// Real street schedule/writer and sound path. Fixture supplies a calm hand, not a played game.
// The decoder recognizes shipped byte strings but returns only modeled metadata, never PCM evidence.
import { createHash } from "node:crypto";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { initRoom, streetPath } from "../../src/scenes/room/room";
import { carTicks, sirenHands, stepStreet, streetDoor } from "../../src/scenes/room/street";
import { createSound } from "../../src/sound/index";
import { stepWatch } from "../../src/sound/watch";
import { FakeAudio, FakeBuffer, FakeGain, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf } from "../../src/sound/testing/night";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const siren="street.siren_pass", car="street.car_pass", watch="watch.button", bed="bed.room_tone";
const ids=[siren,car,watch,bed], seed=1987, hz=60;
const hash=(b:ArrayBuffer)=>createHash("sha256").update(new Uint8Array(b)).digest("hex");
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
type Piece={file:string;seconds:number;lufsChannels?:number};
type Manifest={items:Record<string,{pieces:Piece[]}>;sets:Record<string,{dir:string;ext:string;probe:string}>};

export async function run(m:Manifest,blob:(p:string)=>ArrayBuffer,free:()=>number,results:unknown[]){
  const items=Object.fromEntries(ids.map(id=>[id,m.items[id]!]));
  const files:Record<string,string|ArrayBuffer>={"audio/manifest.json":JSON.stringify({...m,items})};
  const meta=new Map<string,{codec:string;seconds:number;channels:number;file:string}>();
  for(const {dir,ext,probe} of Object.values(m.sets)){
    for(const p of [{file:probe,seconds:.1,lufsChannels:1},...ids.flatMap(id=>items[id]!.pieces)]){
      const path="audio/"+dir+"/"+p.file+"."+ext;
      const b=blob(path);
      files[path]=b;
      meta.set(hash(b),{codec:dir,seconds:p.seconds,channels:p.lufsChannels??1,file:p.file});
    }
  }
  for(const codec of ["opus","mp3"]) for(const age of [0,15,16,60,719,720,721,-1]){
    const faults:string[]=[];
    const check=(ok:boolean,why:string)=>{if(!ok) faults.push(why)};
    const capacity=free(), control=age===-1, late=control?60:age, id=control?car:siren;
    const site=fakeSite(files), audio=new FakeAudio();
    const page=Object.assign(new EventTarget(),{hidden:false}), input=new EventTarget();
    Object.assign(globalThis,{document:page,window:input});
    const sound=createSound({makeAudio:()=>audio,fetchBytes:site.fetchBytes,async decode(bytes){
      const p=meta.get(hash(bytes));
      if(!p || p.codec!==codec) throw Error("unsupported");
      return new FakeBuffer(p.channels,Math.round(48000*p.seconds),48000,p.codec);
    }});
    const route=await sound.prepare();
    check(route.set===(codec==="opus"?"first":"second"),"codec");
    const {loader,player}=sound.parts();
    if(!loader||!player) throw Error("no player");
    await loader.idle();
    loader.want(ids);
    await Promise.all(ids.flatMap(k=>items[k]!.pieces.map((_,i)=>loader.demand(k,i))));
    await loader.idle();
    check(ids.every(k=>items[k]!.pieces.every((_,i)=>!!loader.buffer(k,i))),"preload");
    let calls=0,release!:()=>void;
    const pending=new Promise<void>(r=>{release=r});
    const native=audio.resume.bind(audio);
    audio.resume=async()=>{
      calls++;
      if(calls===2) return pending;
      await native();
      if(calls===3) release();
    };
    check(sound.sitDown(),"sit");
    const stop=watchSeatVisibility(()=>true,sound.visibility);
    await settle();
    const ctx=ctxOf(seed), world=emptyWorld(config,seed,"live");
    initRoom(world,ctx);
    const hand=sirenHands(seed,config.game.phases)[0]!;
    const t=control?carTicks(seed,300*hz,hz)[0]!:1000;
    const records:{hand:number;startTick:number}[]=[];
    streetDoor({sirenDue:()=>{records.push({hand,startTick:world.tick});return true},sirensOf:()=>records});
    world.tick=t-2;
    addSound(world,{id:bed,key:bed,loop:true,source:"room"});
    world.tick++;
    const draw=()=>player.sync(world);
    draw();
    audio.advance(1);
    const sources=(k:string)=>audio.starts.filter(s=>items[k]!.pieces.some((_,i)=>loader.buffer(k,i)===s.buffer));
    const room=sources(bed)[0];
    if(late){
      for(const hidden of [true,false]){
        page.hidden=hidden;
        page.dispatchEvent(new Event("visibilitychange"));
        await settle();
      }
      check(calls===2 && audio.state==="suspended","pending");
    }
    const write=(n:number)=>{
      world.tick=t+n;
      world.game.happenings=!control && !n?[{kind:"hand_started",tick:t,hand,dealer:"player",blind:1} as never]:[];
      stepStreet(world,world.tick,ctx);
      if(control&&!n){
        world.hands.presses=["watch.help"];
        stepWatch(world,ctx);
        world.hands.presses=[];
      }
      world.tick++;
    };
    for(let i=0;i<=late;i++){write(i);if(late)draw()}
    const rows=()=>world.sound.events.filter(r=>r.id===id);
    const play=rows()[0]!;
    check(ctx.clock.tickHz===hz && records.length===Number(!control) && play?.tick===t && play.key===id &&
      play.kind==="sound" && !play.loop && play.gain===1 && play.rate===1 && (control||play.take===0) &&
      rows().filter(r=>r.action==="play").length===1,"writer");
    if(control) check(world.sound.events.some(r=>r.id===watch),"watch row");
    if(late){
      check(audio.currentTime===1 && !sources(id).length && !sources(watch).length,"frozen");
      input.dispatchEvent(Object.defineProperty(new Event("pointerdown"),"isTrusted",{value:true}));
      await settle();
    }
    check(audio.state==="running" && calls===(late?3:1),"resume");
    draw();draw();
    const source=sources(id)[0],gain=source?.outputs[0] as FakeGain|undefined;
    const pan=gain?.outputs.find(p=>p instanceof FakePanner) as FakePanner|undefined;
    const expectedStart=!control && late<720, target=late>15?late/hz:0;
    const expectedPan=rows().at(-1)?.at,at=pan?.at??null;
    const offset=source?.started?.offset??null,level=gain?.gain.value??null;
    const lateRows=player.stats().lateRows;
    check(sources(id).length===Number(expectedStart),"start count");
    if(expectedStart && source){
      check(offset===target && source.started?.when===1 && !source.loop && source.reaches(audio.destination),"seek/connection");
      check(source.buffer===loader.buffer(siren,0) && source.buffer?.duration===12 &&
        Math.abs((level??0)-10**((-43+14.9)/20))<1e-8,"take/gain");
      check(same(at,expectedPan) && same(play.at,streetPath.from),"initial pan");
    }
    if(control) check(!sources(watch).length && [car,watch].every(k=>lateRows.some(r=>r.id===k && r.why==="came too late")),"unrelated late");
    if(late>=720) check(lateRows.some(r=>r.id===siren && r.intoSeconds===late/hz),"end gate");
    for(let n=late+1;n<=late+6;n++){write(n);audio.advance(1/hz);draw()}
    draw();
    if(expectedStart && source && late+6<720) check(!same(at,pan?.at) && same(pan?.at,rows().at(-1)?.at),"movement");
    check(sources(id).length<=1 && rows().filter(r=>r.action==="play").length===1,"duplicate");
    check(!!room && room===sources(bed)[0] && sources(bed).length===1 && room.stopped===null &&
      room.reaches(audio.destination) && (player.master as FakeGain).gain.calls.filter(c=>c.kind==="ramp"&&c.value>0).length===1,"bed/master");
    results.push({codec,id,age:late,capacity,hand,t,route,asked:site.asked,play,calls,offset,level,at,expectedPan,
      next:pan?.at??null,expectedNext:rows().at(-1)?.at,sets:rows().length-1,starts:sources(id).length,lateRows,faults});
    // Additive checks after all original results. Copy the calls before any control input.
    if(expectedStart && source && gain && level!==null){
      const automation=gain.gain.calls.slice();
      Object.assign(results.at(-1)!,{automation});
      const ramp=automation.findIndex(c=>c.kind==="ramp");
      if(late>15){
        const first=automation[ramp], prior=automation[ramp-1];
        check(prior?.kind==="set" && prior.value===0 && prior.time===1 &&
          first?.value===level && first.time===1.05,"seek rise");
        check(ramp>=0 && !automation.slice(ramp+1).some(c=>c.time<1.05),"interrupted rise");
      } else check(ramp===-1 && automation.some(c=>c.kind==="set" && c.time===1 && c.value===level),"immediate gain");
      if(late===60){
        // Same key/position but a real level change, followed by a separate stop.
        const changeAt=audio.currentTime;
        addSound(world,{action:"set",id,key:id,at:pan?.at??null,gain:.5});
        world.tick++;draw();
        const changed=gain.gain.value;
        check(changed===level*.5 && gain.gain.calls.slice(automation.length).some(c=>
          c.kind==="set" && c.time===changeAt && c.value===changed),"changed gain");
        audio.advance(1/hz);
        const stopAt=audio.currentTime;
        addSound(world,{action:"stop",id,key:id});
        world.tick++;draw();
        const extra=gain.gain.calls.slice(automation.length);
        check(source.stopped===stopAt+.05 && extra.some(c=>c.kind==="ramp" && c.value===0 && c.time===stopAt+.05)
          && sources(id).length===1,"explicit stop");
        Object.assign(results.at(-1)!,{changeAt,changed,stopAt,stopped:source.stopped,extra});
      }
    }
    stop();sound.standUp();streetDoor(null);
    // After the last original case for this codec, exercise both paths into
    // begin with synthetic duration skew. No claim that either file has padding.
    if(control){
      const boundaries:unknown[]=[];
      Object.assign(results.at(-1)!,{boundaries});
      for(const skew of [1200,-1200]) for(const waited of [false,true]){
        const frames=576000+skew, cutoff=Math.ceil(Math.min(576000,frames)/800);
        for(const ticks of [cutoff-1,cutoff,cutoff+1]){
          const space=free(), clock=new FakeAudio(), server=fakeSite(files);
          const selected=m.sets[codec==="opus"?"first":"second"]!;
          const stem=items[siren]!.pieces[0]!.file;
          const deliver=waited?server.hold("audio/"+codec+"/"+stem+"."+selected.ext):null;
          const model=createSound({makeAudio:()=>clock,fetchBytes:server.fetchBytes,async decode(bytes){
            const p=meta.get(hash(bytes));
            if(!p || p.codec!==codec) throw Error("unsupported");
            return new FakeBuffer(p.channels,p.file===stem?frames:Math.round(48000*p.seconds),48000,p.codec);
          }});
          const answer=await model.prepare();
          const {loader:l,player:p}=model.parts();
          if(!l||!p||!model.sitDown()) throw Error("duration fixture");
          await settle();
          const w=emptyWorld(config,seed,"live");
          const c=ctxOf(seed);
          initRoom(w,c);
          streetDoor({sirenDue:()=>false,sirensOf:()=>[{hand,startTick:1000}]});
          w.tick=1000;
          stepStreet(w,w.tick,c);
          if(deliver){
            w.tick=1017;
            p.sync(w);
            check(!l.buffer(siren,0) && p.stats().waitingForFile===1,"file not held");
            deliver();
          }
          await l.idle();
          const b=l.buffer(siren,0);
          check(answer.set===route.set && b?.length===frames,"modeled duration");
          w.tick=1001+ticks;
          p.sync(w);p.sync(w);
          const starts=clock.starts.filter(s=>s.buffer===b).map(s=>s.started?.offset);
          const rejected=p.stats().lateRows;
          const inFile=ticks<cutoff;
          check(same(starts,inFile?[ticks/60]:[]) && (inFile || rejected.some(r=>
            r.id===siren && r.why==="past the file's end" && r.intoSeconds===ticks/60)),
            "duration boundary "+[frames,waited,ticks].join("/"));
          boundaries.push({codec,space,frames,waited,ticks,cutoff,starts,rejected});
          streetDoor(null);model.standUp();
        }
      }
    }
  }
}
