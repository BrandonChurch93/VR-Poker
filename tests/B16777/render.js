import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";

// One native context per codec. Serial eight-second slots; a new log
// closes the previous slot. More than 2 s between the two-measurement
// windows of adjacent slots, with the room cleared by natural decay.
window.replay=async({files,manifest,rows,samples,codec})=>{
  const key="spray.stream",rate=48000,clock=clockNumbers(config),origin=420;
  const variants={
    full:rows,
    once:rows.slice(0,3),
    held:rows.slice(0,2),
    bursts:rows.filter(x=>x.id!==key),
    burstDry:rows.filter(x=>x.id!==key),
    loop:rows.filter(x=>x.id===key),
    dry:rows.filter(x=>x.id===key),
    continuous:[rows[1]]
  };
  const names=Object.keys(variants),slot=8*rate;
  const ctx=new OfflineAudioContext(2,slot*names.length,rate);
  const errors=[],asks=[],check=(ok,why)=>{if(!ok)errors.push(why);};
  const loader=createLoader({
    fetchBytes:async url=>{
      asks.push(url);
      if(url==="audio/manifest.json")return new TextEncoder().encode(JSON.stringify(manifest)).buffer;
      if(codec==="mp3"&&url==="audio/opus/decode-test.ogg")return null;
      if(!files[url])throw Error(url);
      return Uint8Array.from(atob(files[url]),c=>c.charCodeAt(0)).buffer;
    },
    decode:b=>ctx.decodeAudioData(b),log:console.log
  });
  const start=await loader.start();
  console.log(JSON.stringify({codec,start,asks}));
  check(start.set===(codec==="opus"?"first":"second"),"set");
  loader.begin();
  await loader.idle();
  const decoded=Object.entries(manifest.items).flatMap(([id,item])=>item.pieces.map((p,i)=>{
    const b=loader.buffer(id,i);
    if(!b)throw Error("not decoded "+id+" "+i+" "+JSON.stringify(asks));
    return [p.file,b.sampleRate,b.numberOfChannels,b.length];
  }));
  // Same boundary as sound/testing/offline: the simulation clock is open
  // between offline quanta. No changes to gains, scheduling or nodes.
  const pans=[],shapers=[],sources=[];
  const audio=new Proxy(ctx,{get(c,k){
    if(k==="state")return "running";
    if(k==="createWorkletNode")return (name,o)=>new AudioWorkletNode(c,name,o);
    if(k==="createPanner")return ()=>{const p=c.createPanner();pans.push(p);return p;};
    if(k==="createWaveShaper")return ()=>{const s=c.createWaveShaper();shapers.push(s);return s;};
    if(k==="createBufferSource")return ()=>{
      const node=c.createBufferSource(),entry={};
      for(const action of ["start","stop"]){
        const native=node[action].bind(node);
        node[action]=(...args)=>{
          entry[action]=[c.currentTime,...args];entry.loop=node.loop;
          return native(...args);
        };
      }
      sources.push(entry);
      return node;
    };
    const v=c[k];return typeof v==="function"?v.bind(c):v;
  }});
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  console.log(JSON.stringify({decoded,stats:player.stats()}));
  const edges={},starts={},ticks=[461,473,511,512,559,627,671,672,673,695,696,708,742];
  const frame=t=>Math.round((t-origin)*rate/clock.tickHz/128)*128;
  const poses=new Map(samples.map(x=>[x.t,x]));
  const sync=(name,t,w,can)=>{
    const hold=name==="held"||name==="continuous";
    const active=t>=473&&(hold||t<512)||t>=708&&t<742&&["full","loop","dry"].includes(name);
    const where=hold?"hand":t<512?"hand":t<672?"away":t===672?"air":"hand";
    can.where=where;can.heldBy=where==="hand"?"left":null;
    w.hands.left.holds=can.heldBy||t===512?can.id:null;
    // B16773 recorded motion between the saved positions. In the no-stop
    // counterfactual the initial nozzle simply stays at its last point.
    can.p=t<673||hold?[-.219+.001*Math.max(0,Math.min(t,509)-461),.91,.14]:
      [.21-.002*Math.max(0,Math.min(t,742)-696),.95,.14];
    if(!hold&&poses.has(t))can.p=[...poses.get(t).can];
    if(active&&name!=="bursts"&&name!=="burstDry")w.shop.sprayStream={thing:can.id,since:t>=708&&!hold?708:473};
    else delete w.shop.sprayStream;
    w.tick=t+1;
    // A new event per independent history: startedLoose is a WeakSet
    // and suppresses intentional repeats of the very same object.
    for(const row of variants[name])if(row.tick===t)w.sound.events.push(structuredClone(row));
    player.sync(w);
    if(ticks.includes(t)){
      const index=names.indexOf(name),local=Math.round(ctx.currentTime*rate)-slot*index;
      edges[name].push([t,local,player.sounding().includes(key),sources.length]);
      check(local===frame(t),"clock "+name+" "+t+" "+local);
    }
  };
  for(const [i,name] of names.entries()){
    const w=emptyWorld(config,16773,"live","night.later");
    const can={id:"bought.5",kind:"hairspray",owner:"You",data:{item:"hairspray",bought:"bought.5"}};
    w.things.list.push(can);w.shop.bought=[{uid:can.id,tick:12,item:"hairspray"}];
    edges[name]=[];
    player.room.back.gain.setValueAtTime(name==="dry"||name==="burstDry"?0:1,i*8);
    const quiet=emptyWorld(config,16773,"live","night.later");
    for(let t=origin;t<origin+480;t++){
      const step=()=>{
        if(t===origin)starts[name]=sources.length;
        if(t>=823){quiet.tick=t+1;player.sync(quiet);}
        else sync(name,t,w,can);
      };
      if(!i&&t===origin)step();
      else void ctx.suspend((i*slot+frame(t)+.1)/rate).then(()=>{
        try{step();}catch(e){if(errors.length<5)errors.push(String(e.stack));}
        finally{void ctx.resume();}
      });
    }
  }
  const output=await ctx.startRendering();
  const stats=player.stats(),channels=[output.getChannelData(0),output.getChannelData(1)];
  const graph={pans:pans.map(p=>p.panningModel),guard:shapers.map(s=>[s.oversample,s.curve?.length]),stats};
  check(stats.limiter==="on"&&shapers.length===1&&shapers[0].curve?.length,"guard");
  check(pans.length>1&&pans.every(p=>p.panningModel==="HRTF"),"HRTF");
  for(const [i,name] of names.entries()){
    const count=(starts[names[i+1]]??sources.length)-starts[name];
    check(count===variants[name].filter(row=>row.action==="play").length,"starts "+name+" "+count);
  }
  check(sources.slice(0,4).filter(s=>s.loop&&s.stop&&Math.abs(s.stop[1]-s.stop[0]-.05)<1e-6).length===2,"native stops");
  const db=v=>v>0?Number((20*Math.log10(v)).toFixed(3)):-300;
  function measure(name,a,b){
    const offset=names.indexOf(name)*slot;
    let peak=0,l=0,r=0;
    for(let i=offset+a;i<offset+b;i++){
      const x=channels[0][i],y=channels[1][i];
      l+=x*x;r+=y*y;peak=Math.max(peak,Math.abs(x),Math.abs(y));
    }
    if(!Number.isFinite(l+r))throw Error("nonfinite");
    return [db(Math.sqrt((l+r)/(2*(b-a)))),db(Math.sqrt(l/(b-a))),db(Math.sqrt(r/(b-a))),db(peak)];
  }
  const windows={},bounds=[-200,-50,0,10,20,30,40,50,60,75,100,150,250,400,550,700,950,1400,2100,2600];
  for(const t of [512,742]){
    for(const [j,ms] of bounds.slice(1).entries()){
      const from=bounds[j];
      if(t===742&&ms>950)continue;
      windows[t+":"+from+".."+ms]=Object.fromEntries(names.map(name=>[name,
        measure(name,frame(t)+from*48,frame(t)+ms*48)]));
    }
  }
  const life={};
  for(const name of names){
    const off=names.indexOf(name)*slot;
    const spans=[[420,612],[612,823]];
    life[name]=spans.map(([a,b])=>{
      let first=null,last=null;
      for(let i=frame(a);i<frame(b);i++){
        if(Math.max(Math.abs(channels[0][off+i]),Math.abs(channels[1][off+i]))>1e-5){
          first??=i;last=i;
        }
      }
      return {first,last};
    });
  }
  const gap=measure("full",frame(612),frame(696));
  const late=measure("once",frame(612),frame(823));
  const wet=windows["512:100..150"],bed=windows["512:550..700"];
  check(gap[3]<-95&&late[3]<-95,"restart before fresh edge");
  check(life.loop[0].first>=frame(473)&&life.loop[1].first>=frame(708),"early loop");
  check(life.full[1].first>=frame(696)&&life.full[1].first<frame(696)+4800,"fresh onset");
  check(wet.loop[0]>wet.dry[0]+10&&wet.loop[0]<wet.continuous[0]-10,"room vs dry and hold");
  check(bed.continuous[0]>-75&&bed.loop[0]<bed.continuous[0]-45,"loop vs sustained");
  check(measure("full",frame(716),frame(741))[0]>-75,"second play");
  const release=windows["742:150..250"];
  check(Math.abs(release.full[0]-release.bursts[0])<.1&&release.burstDry[0]>-50&&release.loop[0]<-60,"separate second burst");
  for(const t of [512,742]){
    check(windows[t+":75..100"].dry[3]<-95,"dry stop "+t);
    check(windows[t+":50..60"].loop[0]<windows[t+":0..10"].loop[0]-8,"fade "+t);
  }
  const same=(a,b,from,to)=>{
    const x=slot*names.indexOf(a),y=slot*names.indexOf(b);
    let peak=0;
    for(const c of channels)for(let i=frame(from);i<frame(to);i++)peak=Math.max(peak,Math.abs(c[i+x]-c[i+y]));
    return db(peak);
  };
  const residuals={onceBeforeFresh:same("full","once",420,696),heldBeforeStop:same("full","held",420,512),
    secondBurstAfter250ms:same("full","bursts",757,767)};
  check(residuals.onceBeforeFresh< -80&&residuals.heldBeforeStop< -80,"matched controls");
  const report={codec,asks,start,decoded,graph,edges,starts,sources,life,windows,gap,late,residuals,errors};
  // Only the unmodified joined recording, no boosts or joins. PCM16 for
  // portable review; all metrics above use the native float output.
  const pcm=new DataView(new ArrayBuffer((frame(823)-frame(449))*4));
  for(let i=0;i<pcm.byteLength/4;i++)for(let ch=0;ch<2;ch++){
    const v=channels[ch][i+frame(449)];
    pcm.setInt16(i*4+ch*2,Math.max(-32768,Math.min(32767,Math.round(v*32768))),true);
  }
  const bytes=new Uint8Array(pcm.buffer);
  let raw="";
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return {report,pcm:btoa(raw)};
};
