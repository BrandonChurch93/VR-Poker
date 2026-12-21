// Full live world. Scripted purchases and movement adapted from shop.tonic-recut.test.ts.
import { startNight } from "../../src/capture/worldtake";
import { wordTimesList } from "../../src/capture/wordtimes";
import { config } from "../../src/core/config";
import { gameNumbers } from "../../src/game/numbers";
import { rot } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { LINE } from "../../src/talk/data";
import { useWordTimes } from "../../src/talk/captions";
import { useWordlessStarts } from "../../src/faces/laugh-sound";
import { deferFaces,loadFaceIndex,beginDeferredFaces,facesButtonReady } from "../../src/faces/store";
import { sound } from "../../src/sound/index";
import { TUNING } from "../../src/sound/tuning";

const sink = `class CopyLR extends AudioWorkletProcessor {
  process(inputs){
    const x=inputs[0];
    if(x.length===2){
      const n=x[0].length, data=new Float32Array(n*2);
      for(let i=0;i<n;i++){data[i*2]=x[0][i];data[i*2+1]=x[1][i]}
      this.port.postMessage({at:currentFrame,data},[data.buffer]);
    }
    return true;
  }
}
registerProcessor("copy-lr",CopyLR);`;
const fail=e=>{window.problem=String(e.stack||e); console.error(e)};
async function prepare(){
  let final;
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(...args){
    if(this instanceof WaveShaperNode && args[0]===this.context.destination) final=this;
    return Reflect.apply(connect,this,args);
  };
  const began=await sound.prepare({deferLoad:true});
  AudioNode.prototype.connect=connect;
  if(began.state!=="ready"||!final) throw Error("no live guarded output: "+began.state);
  const {audio,player,loader}=sound.parts();
  const rate=audio.sampleRate;
  const times=wordTimesList(LINE.keys(),id=>sound.lineTiming(id));
  useWordTimes(times);useWordlessStarts(times);
  deferFaces(true); await loadFaceIndex("/faces");
  sound.beginLoading();void beginDeferredFaces();
  await Promise.all([facesButtonReady(),sound.buttonReady(),player.limiterReady]);
  await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([sink],{type:"text/javascript"})));
  const copy=new AudioWorkletNode(audio,"copy-lr",{numberOfInputs:1,numberOfOutputs:0,channelCount:2,channelCountMode:"explicit"});
  const chunks=[];
  let firstFrame=-1,end=0,gaps=0;
  copy.port.onmessage=({data:{at,data}})=>{
    if(firstFrame<0) firstFrame=at;
    else if(at!==end) gaps++;
    chunks.push(data);end=at+data.length/2;
  };
  final.connect(copy);
  const labels=new WeakMap(),starts=[],rows=[],markers=[],speech=[];
  const lookup=loader.buffer;
  loader.buffer=function(...args){
    const b=Reflect.apply(lookup,this,args);
    if(b) labels.set(b,{id:args[0],piece:args[1]??0});
    return b;
  };
  let w;
  const focus=/^(shop\.(under|slide)|tonic\.|clip\.|G5\.)/;
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    const label=labels.get(this.buffer),now=audio.currentTime;
    const r=Reflect.apply(start,this,args);
    if(label&&focus.test(label.id)) starts.push({...label,worldTick:w?.tick,frame:Math.round(Math.max(args[0]||0,now)*rate),offset:args[1]||0,seconds:this.buffer.duration});
    return r;
  };
  async function nightRun(){
    if(!sound.sitDown()) throw Error("seat");
    await audio.resume();
    const night=startNight({preset:"night.later",mode:"live",seed:1987,autoplay:false});
    const {engine}=night;w=engine.world;
    const hands=scriptedHands(config,tablePort,engine.ctx.random,[]);
    const presses=[],path=[];
    night.setSource({name:"scripted",at(t,world){
      const input=hands.at(t,world);input.presses.push(...presses.splice(0));
      const p=path.shift();
      if(p){
        const hand=input.hands[p.side];
        hand.wrist={p:p.p,q:hand.wrist.q}; if(p.pinch) hand.pinch=1;
      }
      return input;
    }});
    let cursor=0,phase="",maxLate=0;
    const begin=audio.currentTime, hz=engine.ctx.clock.tickHz;
    const mark=(what,extra={})=>{
      markers.push({what,tick:w.tick,frame:Math.round(audio.currentTime*rate),...extra});
      console.log("B15919",w.tick,what);
    };
    async function step(n=1){
      for(let i=0;i<n;i++){
        if(w.tick>=7200||w.game.over) throw Error("night bound");
        const due=begin+(w.tick+1)/hz;
        while(due>audio.currentTime) await new Promise(r=>setTimeout(r,Math.max(1,(due-audio.currentTime)*1000-2)));
        maxLate=Math.max(maxLate,audio.currentTime-due);
        engine.step(1);
        sound.system.draw(w,{frame:-1,tick:w.tick,seed:1987,next:null,shutter:0,tier:"rough",diagnostic:"none",captions:false});
        const current=w.shop.serve;
        const next=current?current.uid+":"+current.phase:"";
        if(next!==phase){phase=next;mark(phase||"service ended",{service:current?{...current}:null})}
        if(w.shop.spends.length) mark("spent",{spends:structuredClone(w.shop.spends)});
        for(const l of w.talk.started) speech.push({id:l.lineId,tick:l.startTick,end:l.endTick});
        for(;cursor<w.sound.events.length;cursor++){
          const e=w.sound.events[cursor];
          if(focus.test(e.id)){
            rows.push({event:structuredClone(e),head:[...w.hands.head.p],sal:w.men.Sal.headDrawn?.p.slice(),frame:Math.round(audio.currentTime*rate)});
            console.log("B15919",e.tick,e.id,e.take,e.gain);
          }
        }
      }
    }
    async function take(item,side){
      const before=new Set(w.things.list.map(t=>t.id));await step(30);
      presses.push("shop.buy:"+item);
      for(let i=0;i<2400;i++){
        await step();
        const served=w.things.list.find(t=>!before.has(t.id)&&t.kind===item&&t.asleep);
        if(!served)continue;
        mark("settled "+served.id);await step(120);
        hands.add([{do:"take",hand:side,thing:served.id}]);await step(150);
        if(w.hands[side].holds!==served.id) throw Error(item+" grip");
        mark("held "+served.id);return served.id;
      }
      throw Error(item+" undelivered");
    }
    async function lead(side,id,legs,close=false){
      let a=w.hands[side].wrist.p;
      for(const [b,n] of legs){
        for(let k=1;k<=n;k++)path.push({side,p:a.map((x,j)=>x+(b[j]-x)*k/n),pinch:close&&path.length>=35&&path.length<45});
        a=b;
      }
      const count=path.length;
      for(let j=0;j<count;j++){await step();if(w.hands[side].holds!==id) throw Error("lost "+id)}
    }
    const lap=dx=>w.hands.head.p.map((v,j)=>v+[dx,-.3,-.3][j]);
    const crown=(over=0)=>{
      const head=w.men.Sal.headDrawn;
      return rot(head.q,[0,head.halfM[1]+over,0]).map((x,j)=>head.p[j]+x);
    };
    let status="complete";
    try {
      const tonic=await take("tonic","right"),home=[...w.hands.right.wrist.p];
      async function shake(){
        const top=crown();
        await lead("right",tonic,[[top,40],[top,60],[home,40]]);
        await step(30);mark("after application",{hair:structuredClone(w.shop.hair)});
      }
      await lead("right",tonic,[[lap(.15),30],[lap(.15),30]],true);
      await step(10);await shake();
      let sent=-1,ended=false;
      for(;;){
        const {pending,stepNumber}=w.game;
        if(pending?.actor==="You"&&sent!==stepNumber){
          sent=stepNumber;
          const move=pending.what==="ante"?{do:"push_stacks",stacks:gameNumbers().anteStacks}
            :pending.what==="turn"?{do:"cards_past_line",cards:[0,1,2,3,4]}
            :pending.what==="show"?{do:"show"}:{do:"knock"};
          presses.push("move:"+JSON.stringify(move));
        }
        await step();
        if(w.game.happenings.some(e=>e.kind==="hand_ended"))ended=true;
        if(ended&&w.game.happenings.some(e=>e.kind==="shuffle_started")) break;
      }
      const clips=await take("clippers","left"),rest=[...w.hands.left.wrist.p];
      await lead("left",clips,[[lap(-.15),30],[lap(-.15),30],[rest,30]],true);await step(10);
      const {thing,real}=w.hands.more.left;
      const aim=p=>p.map((x,j)=>x-(thing.p[j]-real.p[j]));
      const above=aim(crown(.3));
      await lead("left",clips,[[above,60],[aim(crown()),60],[above,60],[rest,60],[rest,30]]);
      mark("after clipping",{hair:structuredClone(w.shop.hair)});
      await shake();await step(300);
      for(const id of ["shop.under","tonic.splash","tonic.grow"])
        if(new Set(starts.filter(x=>x.id===id).map(x=>x.piece)).size!==2) status="partial: "+id;
    }catch(e){status=String(e);console.log("B15919",status)}
    const stats=player.stats();
    final.disconnect(copy);
    await new Promise(r=>setTimeout(r,150));
    const samples=new Float32Array(chunks.reduce((n,c)=>n+c.length,0));
    let off=0;for(const c of chunks){samples.set(c,off);off+=c.length}
    window.read=i=>{
      const bytes=new Uint8Array(samples.buffer,i*8,Math.min(131072*8,samples.byteLength-i*8));
      let s="";for(let j=0;j<bytes.length;j+=16384)s+=String.fromCharCode(...bytes.subarray(j,j+16384));
      return btoa(s);
    };
    const replies=night.set.shop.dispatchedEvents().filter(e=>/^use\.(tonic|clippers)\./.test(e.event)).map(({event,raisedTick,moment})=>({event,raisedTick,moment}));
    window.done={status,rate,hz,seed:1987,set:began.set,frames:samples.length/2,firstFrame,end,gaps,
      begin,maxLate,ticks:w.tick,lookSeconds:TUNING.limiterLookSeconds,starts,rows,markers,speech,replies,stats};
    sound.standUp();
  }
  const b=document.querySelector("button");b.onclick=()=>nightRun().catch(fail);b.disabled=false;window.ready=true;
}
prepare().catch(fail);
