import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, addSound } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";

// Predeclared strict paired null. 8 channels per player: raw stereo music and
// hiss, mono post-gain music and hiss, placed stereo master (room on, guard
// off). No time alignment, tolerance, level matching or exclusion for HRTF.
// Numeric equality AND finite positive energy required in every channel and
// prefix. Separate source offset/time criterion. Only a silent gate carrier;
// not a measurement of static, overlap, subjective quality or network latency.
export async function pair(files) {
  const rate = 48000, first = 80768, ready = 81536, zero = first + 2400;
  const music = "tape.donnie", hiss = "tape.hiss", bed = "bed.radio_static";
  const ctx = new OfflineAudioContext(16, 115200, rate);
  const merge = ctx.createChannelMerger(16);
  merge.connect(ctx.destination);
  const buf = {[bed]:ctx.createBuffer(1, 16*rate, rate)};
  const decoded = {};
  for (const id of [music,hiss]) {
    const bytes = Uint8Array.from(atob(files[id]), c => c.charCodeAt(0));
    const b = buf[id] = await ctx.decodeAudioData(bytes.buffer);
    decoded[id] = [b.sampleRate,b.numberOfChannels,b.length];
  }
  const stereo = (node,index) => {
    const g = ctx.createGain(), split = ctx.createChannelSplitter(2);
    g.channelCountMode = "explicit";
    g.channelCount = 2;
    node.connect(g);
    g.connect(split);
    for (let i=0;i<2;i++) split.connect(merge,i,index+i);
  };
  const starts = [], stamps = [];
  let delivered = false;
  async function arm(base) {
    const destination = ctx.createGain();
    stereo(destination,base+6);
    function source() {
      const s = ctx.createBufferSource(), start = s.start.bind(s), connect = s.connect.bind(s);
      let voice;
      s.connect = (...args) => {
        voice ??= args[0];
        return connect(...args);
      };
      s.start = (when,offset,...rest) => {
        const id = s.buffer === buf[music] ? music : s.buffer === buf[hiss] ? hiss : null;
        if (id) {
          const k = id === music ? 0 : 1;
          starts.push({base,id,called:Math.round(ctx.currentTime*rate),frame:Math.round(when*rate),offset});
          stereo(s,base+2*k);
          voice.connect(merge,0,base+4+k);
        }
        return start(when,offset,...rest);
      };
      return s;
    }
    const audio = {
      get currentTime(){return ctx.currentTime;}, sampleRate:rate, listener:ctx.listener,
      destination, state:"running", resume:async()=>{}, suspend:async()=>{}, createBufferSource:source,
    };
    for (const key of ["createGain","createPanner","createBiquadFilter","createConvolver",
      "createWaveShaper","createAnalyser","createChannelSplitter","createBuffer"])
      audio[key] = ctx[key].bind(ctx);
    const held = id => base === 8 && id !== bed && !delivered;
    const p = createPlayer({audio,config,clock:clockNumbers(config),guard:false,loader:{
      pieces:id=>files.manifest[id]?.pieces ?? [],
      fileState:id=>held(id)?"waiting":"loaded",
      buffer:id=>held(id)?undefined:buf[id], want:()=>{}, release:()=>{},
    }});
    await p.resume();
    return p;
  }
  const players = [await arm(0),await arm(8)];
  const w = emptyWorld(config,1987,"live");
  const sync = tick => {
    w.tick = tick;
    stamps.push([tick,Math.round(ctx.currentTime*rate)]);
    for (const p of players) p.sync(w);
  };
  w.tick = 4885;
  addSound(w,{id:bed,key:bed,loop:true,source:"radio",fadeTicks:18,gain:.501187});
  sync(4886);
  const stops = [79232,first,ready].map(frame=>ctx.suspend(frame/rate));
  const rendered = ctx.startRendering();
  await stops[0];
  w.tick = 4984;
  addSound(w,{id:bed,key:bed,action:"stop",fadeTicks:18,gain:0});
  sync(4985);
  await ctx.resume();
  await stops[1];
  const deck = {source:"boombox",at:[0,.74,.39999999999999997]};
  addSound(w,{...deck,id:hiss,key:"boombox.hiss",loop:true});
  addSound(w,{...deck,id:music,key:"boombox.tape",kind:"music"});
  sync(4987);
  await ctx.resume();
  await stops[2];
  delivered = true;
  sync(4988);
  await ctx.resume();
  const out = await rendered;
  const timing = [0,8].every(base=>[music,hiss].every(id=>starts.some(s=>
    s.base===base && s.id===id && s.called===(base?ready:first) &&
    s.frame===zero && s.offset===(id===music?0:.5)))) && starts.length===4;
  const names = ["rawMusicL","rawMusicR","rawHissL","rawHissR","gainMusic","gainHiss","masterL","masterR"];
  const measures = {};
  let pass = timing;
  names.forEach((name,k)=>{
    const warm = out.getChannelData(k), cold = out.getChannelData(8+k);
    measures[name] = [1600,2400,24000].map(n=>{
      let a=0,b=0,d=0,max=0,mismatch=null;
      for(let i=0;i<n;i++){
        const x=warm[zero+i],y=cold[zero+i],err=Math.abs(x-y);
        if(x!==y && mismatch===null) mismatch=i;
        a+=x*x; b+=y*y; d+=err*err; max=Math.max(max,err);
      }
      if(!(a>0 && b>0 && Number.isFinite(a+b) && mismatch===null)) pass=false;
      return [n,Math.sqrt(a/n),Math.sqrt(b/n),max,Math.sqrt(d/n),mismatch];
    });
  });
  return {decoded,stamps,starts,zero,timing,columns:"frames warmRMS coldRMS maxAbsDiff rmsDiff firstMismatch",measures,pass};
}
