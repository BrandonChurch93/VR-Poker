import {config} from "../../src/core/config";
import {emptyWorld} from "../../src/core/world";
import {makeThing} from "../../src/scenes/table/things";
import {createShopEngine} from "../../src/shop/engine";
import {createSound} from "../../src/sound/index";
const report=s=>document.querySelector("pre").textContent+=s+"\n";
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,msg){
  const end=performance.now()+9000;
  while(!f()){check(performance.now()<end,msg);await wait(10)}
}
const song=config.music.tape.id,hiss="tape.hiss",load="tape.load",hz=config.clock.tickHz;
async function run(fmt,op){
  const ctx=new AudioContext({sampleRate:48000});
  const mute=ctx.createGain();mute.gain.value=0;mute.connect(ctx.destination);
  // Keep the native graph running, with only its physical output muted.
  const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
  const first=new WeakMap(),voices=[];
  let loader;
  AudioNode.prototype.connect=function(dest,...rest){
    if(this instanceof AudioBufferSourceNode && dest instanceof GainNode)first.set(this,dest);
    return connect.call(this,dest===ctx.destination?mute:dest,...rest);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const id=[load,song,hiss].find(k=>this.buffer && this.buffer===loader?.buffer(k));
    if(id){
      const tap=ctx.createAnalyser();tap.fftSize=4096;
      const data=new Float32Array(tap.fftSize);
      first.get(this).connect(tap);
      const v={id,at:ctx.currentTime,offset:args[1]??0,end:null,peak:()=>{
        tap.getFloatTimeDomainData(data);let p=0;
        for(const x of data)p=Math.max(p,Math.abs(x));
        return p;
      }};
      this.addEventListener("ended",()=>v.end=ctx.currentTime);
      voices.push(v);
    }
    return start.apply(this,args);
  };
  try{
    const pending=op.startsWith("pending");
    let release,held=false;
    const gate=new Promise(r=>release=r);
    const sound=createSound({makeAudio:()=>ctx,fetchBytes:async url=>{
      if(!url.endsWith("manifest.json")&&!url.includes("/"+fmt+"/"))return null;
      if(pending && url.includes("money.rake")){held=true;await gate}
      const res=await fetch(url);return res.ok?res.arrayBuffer():null;
    },log:()=>{}},{shipped:true});
    await sound.prepare();
    loader=sound.parts().loader;
    const player=sound.parts().player;
    check(loader&&player,"prepare");
    loader.want([song]);sound.sitDown();
    await until(()=>ctx.state==="running"&&loader.buffer(song)&&loader.buffer(hiss)&&
      (pending?held:loader.buffer(load)),"buffer "+ctx.state+" "+JSON.stringify(loader.stats?.()));
    const e=createShopEngine(),w=emptyWorld(config,1987,"live");
    for(let i=0;i<2;i++){e.buyDirect("boombox");e.advanceTicks(hz*10)}
    let cur=e.syncWorld(w,e.sounds.length);
    const [a,b]=w.shop.bought.map(({uid},i)=>makeThing(w.things,"boombox",[i?.4:-.4,.149,.8],{id:uid,data:{bought:uid}}).id);
    e.readWorld(w);
    const draw=()=>{player.sync(w);player.sync(w)};
    function press(uid,kind,n){
      e.advanceTicks(n);w.tick=e.tick;
      e.useItem({item:"boombox",kind},{kind:"boombox",uid});
      cur=e.syncWorld(w,cur);w.tick++;draw();
    }
    const of=id=>voices.filter(v=>v.id===id);
    press(a,"eject",0);press(a,"play",30);
    const cutAfter=ctx.currentTime+.12;
    await until(()=>ctx.currentTime>=cutAfter,"clock");
    const old=voices.slice();
    check(of(load).length===(pending?0:1)&&of(song).length===1&&of(hiss).length===1,"first "+voices.map(v=>v.id));
    if(pending)check(player.stats().waitingForFile===1,"waiting");
    const before=old.map(v=>v.peak());
    const t=ctx.currentTime;
    const handoff=op.includes("switch"),reload=op.includes("reload");
    press(handoff?b:a,handoff?"play":op.includes("stop")?"stop":"eject",7);
    if(reload){
      await until(()=>ctx.currentTime>=t+.055,"replay");
      press(a,"play",3);
    }
    release();
    await until(()=>loader.buffer(load),"release");
    check(loader.buffer(load).numberOfChannels===2&&ctx.sampleRate===48000,"stereo 48k");
    draw();
    await until(()=>ctx.currentTime>=t+.215,"after");
    draw();
    const after=old.map(v=>v.peak());
    const fresh=voices.slice(old.length);
    const later=fresh.map(v=>v.peak());
    const ms=old.map(v=>v.end===null?null:Math.round((v.end-t)*1000));
    const peaks=xs=>xs.map(x=>Number(x.toPrecision(3))).join(",");
    report(fmt+" "+op+" "+old.map(v=>v.id.split(".")[1])+" before "+peaks(before)+" endMs "+ms+" post "+peaks(after)+" new "+fresh.map(v=>v.id.split(".")[1])+" "+peaks(later));
    check(old.every(v=>v.end!==null)&&after.every(x=>x===0),"old voice tail");
    check(before.every(x=>x>0)&&later.every(x=>x>0),"silent source");
    check(of(load).length===(pending?0:1)+Number(reload)&&of(load).every(v=>v.offset===0),"load attacks");
    check(fresh.filter(v=>v.id===song).length===Number(handoff||reload)&&fresh.filter(v=>v.id===hiss).length===Number(handoff||reload),"song/hiss count");
    check(!reload||fresh.some((v,i)=>v.id===load&&later[i]>0),"replay silent");
    check(!player.stats().waitingForFile,"pending");
    sound.standUp();
  }finally{
    AudioNode.prototype.connect=connect;AudioBufferSourceNode.prototype.start=start;
    await ctx.close();
  }
}
document.querySelector("button").onclick=async function(){
  this.disabled=true;
  report(navigator.userAgent);
  let failures=0;
  for(const fmt of ["opus","mp3"])for(const op of ["stop","eject","switch","reload","pending-stop","pending-eject","pending-switch","pending-reload"]){
    try{await run(fmt,op)}catch(e){report("FAIL "+fmt+" "+op+" "+String(e).slice(0,240));if(++failures>=2)break}
    if(failures>=2)break;
  }
  report("DONE failures "+failures);
};
