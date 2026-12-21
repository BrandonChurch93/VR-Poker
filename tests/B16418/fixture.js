import { Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { headOf } from "../../src/faces/head";
import { Game } from "../../src/game/game";
import { gameNumbers } from "../../src/game/numbers";
import { joinDonnie, seatDonnie, reachDonnie } from "../../src/scenes/donnie/built/man";
import { createSound, placeOf } from "../../src/sound/index";

const id="money.jacket", seed=16418, debit=58, seat="seat:Donnie";
function check(ok,why) { if (!ok) throw Error(why); }
const dist=(a,b)=>1000*new Vector3(...a).distanceTo(new Vector3(...b));
const hex=buf=>Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,"0")).join("");
const digest=async bytes=>hex(await crypto.subtle.digest("SHA-256",bytes));
const log=x=>console.log("proof: "+JSON.stringify(x));
const frame={frame:-1,seed,shutter:0,next:null,tier:"rough",diagnostic:"none",captions:true};
const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));

// B16408's controlled starting funds, one real advance at the debit.
// No event, mark, payment, clip, audio row or action is constructed here.
function joint(system) {
  const events=[];
  const game=new Game({seed,numbers:{...gameNumbers(),menStartStacks:0},onEvent:e=>events.push(e)});
  game.startNight();
  game.advance();
  check(game.pending()?.actor==="Donnie" && game.pending()?.what==="ante","not his ante");
  events.length=0;
  const {systems}=makeSystems({config,playerByHands:false});
  let mark;
  const watched={...system,step(w,inputs,t,ctx){
    const first=w.sound.events.length;
    system.step(w,inputs,t,ctx);
    if(w.sound.events.slice(first).some(r=>r.id===id)) mark=JSON.parse(JSON.stringify(w));
  }};
  const engine=createEngine({seed,mode:"live",config,systems:systems.map(s=>{
    if(s.name==="sound") return watched;
    if(s.name!=="game") return s;
    return {...s,step(w,_,t){
      if(t===debit){game.tick=t;game.advance();}
      w.game.happenings=t===debit?events.slice():[];
    }};
  })});
  const w=engine.world;
  w.things.list=w.things.list.filter(t=>t.owner!=="Donnie" || !["stack","roll"].includes(t.kind));
  w.men.Donnie.nextBusinessAt=1000;
  while(w.tick<88) engine.step();
  const rows=w.sound.events.filter(e=>e.id===id), row=rows[0];
  log({events,rows,atDraw:w.tick});
  check(events.length===2 && events[0].kind==="man_tops_up" && events[0].man==="Donnie" &&
    events[0].dollars===200 && events[1].kind==="ante_paid" && events[1].seat==="Donnie" &&
    events[1].stacks===1 && events.every(e=>e.tick===debit),"wrong co-debit");
  check(game.view().seats.Donnie.stacks===19 && game.view().potStacks===1,"accounting");
  check(rows.length===1 && row.action==="play" && row.source===seat && mark?.tick===row.tick &&
    dist(row.at,placeOf(seat,mark,config))===0,"not one recorded seat mark");
  const top=mark.things.list.filter(t=>t.data.mvKind==="top_up" && t.data.mvSeat==="Donnie");
  const reserved=top.filter(t=>t.data.potWait!==undefined), r=reserved[0];
  check(top.length===20 && new Set(top.map(t=>t.id)).size===20 && reserved.length===1 &&
    r.owner===null && r.data.potWait==="ante" && r.data.potSeat==="Donnie" && r.data.spot==="pot" &&
    r.data.potOf===1 && r.data.potNth===0 && r.data.mvNth===19,"reservation");
  const s=mark.men.Donnie;
  check(!s.cut && s.action==="top up" && mark.tick===s.actionSince+20 && s.actionUntil===s.actionSince+84,"dirty action");
  return {mark,row,w,joint:{events,remaining:19,pot:1,ids:top.map(t=>t.id),reserved:r.id,
    reservedData:r.data,actionSince:s.actionSince,actionUntil:s.actionUntil,grab:mark.tick,draw:w.tick}};
}

// Separate geometry reference. No import of the jacket helper or its constants,
// no synthetic removal of potWait, and no WebGL renderer or scene draw.
async function reference(mark) {
  const loader=new GLTFLoader();
  const read=part=>loader.loadAsync("/assets/men/donnie-"+part+".rough.glb");
  const [b,h]=await Promise.all([read("body"),read("head")]);
  const man=joinDonnie({config,body:b.scene,animations:b.animations,head:headOf("Donnie","rough",h.scene)});
  seatDonnie(man,config);
  check(reachDonnie(man,config),"no reach");
  const pose=man.drawAt(mark,mark.tick);
  man.root.updateMatrixWorld(true);
  const pos=name=>man.root.getObjectByName(name).getWorldPosition(new Vector3());
  const wrist=pos("hand_R"), middle=pos("middle_1_R");
  check(pose.now.name==="donnie.action.top-up-his-money.1" && pose.now.step===5,"wrong GLB step");
  return {clip:pose.now.name,step:pose.now.step,wrist:wrist.toArray(),middle:middle.toArray(),
    palm:wrist.clone().lerp(middle,.5).toArray()};
}

// Observe the actual context, connections and successful native calls. No audio
// method is replaced by a simulated result. Keep the actual decoder's buffer.
function monitor(input) {
  const edges=new Map(), writes=new WeakMap(), decoded=new WeakMap(), starts=[];
  const sizes=new Set(Object.entries(input).filter(([p])=>p.includes(id)).map(([,v])=>v.bytes));
  const nativeDecode=BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...args) {
    const hash=sizes.has(bytes.byteLength)?digest(bytes.slice(0)):null;
    const promise=nativeDecode.call(this,bytes,...args);
    if(hash) promise.then(b=>decoded.set(b,hash),()=>{});
    return promise;
  };
  const set=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(value,when){
    const r=set.call(this,value,when);writes.set(this,{value,when});return r;
  };
  const connect=AudioNode.prototype.connect,disconnect=AudioNode.prototype.disconnect;
  AudioNode.prototype.connect=function(other,...args){
    const r=connect.call(this,other,...args);
    if(!edges.has(this)) edges.set(this,new Set());
    edges.get(this).add(other);
    return r;
  };
  AudioNode.prototype.disconnect=function(...args){
    const r=disconnect.apply(this,args);
    if(!args.length) edges.delete(this);
    else if(args[0] instanceof AudioNode) edges.get(this)?.delete(args[0]);
    else throw Error("untracked disconnect form");
    return r;
  };
  function route(node,test,seen=new Set()){
    if(test(node)) return [node];
    if(seen.has(node)) return null;
    seen.add(node);
    for(const out of edges.get(node)??[]) {
      const path=route(out,test,seen);
      if(path) return [node,...path];
    }
    return null;
  }
  function tap(node,when) {
    const ctx=node.context, from=Math.round(when*ctx.sampleRate),until=from+Math.round(2.5*ctx.sampleRate);
    const sink=new AudioWorkletNode(ctx,"jacket-meter",{numberOfInputs:1,numberOfOutputs:0,
      processorOptions:{from,until}});
    const done=new Promise((resolve,reject)=>{
      sink.onprocessorerror=()=>reject(Error("meter failure"));
      sink.port.onmessage=({data})=>{
        for(const c of data.channels){
          c.onsetMs=c.firstAbove===null?null:1000*(c.firstAbove/ctx.sampleRate-when);
          c.rms=Math.sqrt(c.sumSquares/data.frames);
        }
        resolve(data);
      };
    });
    node.connect(sink);
    return done;
  }
  const original=AudioBufferSourceNode.prototype.start;
  let calls=0, targets=[],sourceMeter,pannerMeter,panner;
  const startedHashes=[];
  AudioBufferSourceNode.prototype.start=function(...args){
    const i=targets.indexOf(this.buffer);
    if(i===-1) {
      const r=original.apply(this,args);
      calls++;
      startedHashes.push(decoded.get(this.buffer));
      return r;
    }
    const ctx=this.context, head=route(this,x=>x instanceof PannerNode);
    check(head,"no reachable panner");
    panner=head.at(-1);
    const tail=route(panner,x=>x===ctx.destination);
    check(tail,"panner not connected to destination");
    const path=[...head,...tail.slice(1)].map(x=>x.constructor.name);
    const params=[panner.positionX,panner.positionY,panner.positionZ].map(p=>writes.get(p));
    check(params.every(Boolean),"unobserved panner parameters");
    sourceMeter=tap(this,args[0]);
    pannerMeter=tap(panner,args[0]);
    const start={i,path,params,panning:panner.panningModel,scheduled:args[0],offset:args[1],
      rate:this.playbackRate.value,duration:this.buffer.duration,length:this.buffer.length,
      channels:this.buffer.numberOfChannels,sampleRate:this.buffer.sampleRate,ended:false,
      running:ctx.state==="running",before:ctx.currentTime};
    this.addEventListener("ended",()=>{start.ended=true;start.endObserved=ctx.currentTime;},{once:true});
    const ret=original.apply(this,args);
    startedHashes.push(decoded.get(this.buffer));
    start.after=ctx.currentTime;
    starts.push(start);
    calls++;
    return ret;
  };
  return {
    async arm(loader){
      targets=[0,1].map(i=>loader.buffer(id,i));
      for(const [i,b] of targets.entries()){
        check(b instanceof AudioBuffer,"not native");
        const hash=await decoded.get(b);
        check(hash && hash===input["audio/opus/sfx/money.jacket."+(i+1)+".ogg"].sha256,"wrong decoder bytes");
      }
    },
    async read(){
      check(starts.length===1,"native jacket starts "+starts.length);
      const [source,pan]=await Promise.all([sourceMeter,pannerMeter]);
      for(const s of starts) s.sha256=await decoded.get(targets[s.i]);
      const hashes=await Promise.all(targets.map(t=>decoded.get(t)));
      const hashMatchedStarts=(await Promise.all(startedHashes)).filter(h=>hashes.includes(h)).length;
      return {starts,allSourceStarts:calls,hashMatchedStarts,source,panner:pan,xyz:[panner.positionX.value,panner.positionY.value,panner.positionZ.value]};
    }
  };
}

window.prepareFixture=async (input,meter)=>{
  const monitorAudio=monitor(input);
  const sound=createSound({fetchBytes:async url=>{
    const response=await fetch(url);
    check(response.ok,"asset "+url);
    return response.arrayBuffer();
  }});
  const setup=await sound.prepare({deferLoad:true});
  log(setup);
  const {audio,loader}=sound.parts();
  check(audio instanceof AudioContext && setup.state==="ready" && setup.set==="first","no native Opus");
  // AudioWorklet requests may bypass page routing. Keep the module entirely
  // local, like the product's limiter, rather than opening a server.
  const address=URL.createObjectURL(new Blob([meter],{type:"text/javascript"}));
  try { await audio.audioWorklet.addModule(address); }
  finally { URL.revokeObjectURL(address); }
  await Promise.all([loader.demand(id,0),loader.demand(id,1)]);
  await monitorAudio.arm(loader);
  sound.beginLoading();
  await loader.idle();
  log({ready:audio.state,rate:audio.sampleRate});
  const button=document.querySelector("button");
  button.onclick=event=>{
    window.measurement=(async()=>{
      check(event.isTrusted && sound.sitDown(),"untrusted or refused");
      while(audio.state!=="running") await raf();
      await raf();
      const {mark,row,w,joint:payment}=joint(sound.system);
      const held=JSON.stringify(w.sound.events);
      const draw=()=>sound.system.draw(w,{...frame,tick:w.tick});
      draw();
      const piece=((row.take%2)+2)%2;
      const file="audio/opus/"+loader.pieces(id)[piece].file+".ogg";
      await raf();
      draw(); // same cursor, must not duplicate the start
      const observed=await monitorAudio.read();
      log(observed);
      const s=observed.starts[0];
      check(s.i===piece && s.sha256===input[file].sha256,"take mismatch");
      const body=await reference(mark);
      const xyz=observed.xyz;
      const result={seed,setup,payment,row,body,file,...observed,
        errorMm:dist(xyz,body.palm),seatGapMm:dist(xyz,row.at),parameterErrorMm:dist(xyz,s.params.map(p=>p.value)),
        trusted:event.isTrusted,hidden:document.hidden,unchanged:held===JSON.stringify(w.sound.events)};
      sound.standUp();
      await audio.close();
      return result;
    })();
  };
  button.disabled=false;
};
