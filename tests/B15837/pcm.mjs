import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { initRoom, stepRoom } from "../../src/scenes/room/room";
import { createShopEngine } from "../../src/shop/engine";
import { createSoundSystem, STATIC_KEY } from "../../src/sound/system";
import { createLoader } from "../../src/sound/loader";
import { createPlayer, liveLevelOf } from "../../src/sound/player";

const rate = 48000, length = 3 * rate, floor = 2400;
const ids = [STATIC_KEY, "tape.hiss", config.music.tape.id];
const insist = (ok, note) => { if (!ok) throw Error(note); };
const frame = t => Math.round(t * rate);
const abs = Math.abs;

function caseRows() {
  const shop = createShopEngine();
  let seen = 0;
  const engine = createEngine({seed:1987, mode:"live", systems:[
    {name:"room",slot:"room",init:initRoom,step:stepRoom},
    {name:"shop",slot:"shop",init(){},step(w,inputs,tick) {
      if (tick === 4985) shop.useItem({item:"boombox",kind:"play"});
      shop.step();
      seen = shop.syncWorld(w,seen);
    }},
    createSoundSystem(),
  ]});
  const w = engine.step(4985);
  insist(w.room.radioQueue.nextAt === 5002, "not the intended gap");
  engine.step(1);
  const rows = w.sound.events.filter(e => ids.includes(e.id));
  insist(w.shop.boomboxPlaying && rows.length === 4 && rows[0].tick === 4885 &&
    rows[0].action === "play" && rows[0].fadeTicks === 18 &&
    rows[1].action === "stop" && rows[1].tick === 4984 && rows[1].fadeTicks === 18 &&
    rows.slice(0,2).every(r => r.key === STATIC_KEY && r.id === STATIC_KEY) &&
    rows[2].id === ids[1] && rows[2].key === "boombox.hiss" && rows[2].loop &&
    rows[3].id === "tape.donnie" && rows[3].key === "boombox.tape" && !rows[3].loop &&
    rows.slice(2).every(r => r.action === "play" && r.tick === 4985) &&
    rows.filter(r => r.action === "play").every(r => r.rate === 1 && r.offsetTicks === 0 && r.at),
    "unexpected shop or static rows: " + JSON.stringify(rows));
  return { w, rows, clock:engine.ctx.clock };
}

// Fan-outs do not replace any production connection. Channel 0/1 is the
// ordinary stereo destination; 2..16 are observations, never fed back.
function graph(ctx) {
  const merge = ctx.createChannelMerger(17);
  merge.connect(ctx.destination);
  function stereo(node, first) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    for (let i=0;i<2;i++) split.connect(merge,i,first+i);
  }
  const destination = ctx.createGain();
  destination.channelCountMode = "explicit";
  destination.channelCount = 2;
  stereo(destination,0);
  const sources = [];
  const audio = {
    destination, listener:ctx.listener, sampleRate:rate, audioWorklet:ctx.audioWorklet,
    // Player.resume opens the master; only startRendering drives the offline clock.
    state:"running", get currentTime(){return ctx.currentTime;},
    createWorkletNode:(...args) => new AudioWorkletNode(ctx,...args),
    createBufferSource() {
      const s = ctx.createBufferSource();
      const info = {s, starts:[], stops:[], filters:[]};
      sources.push(info);
      const connect = s.connect.bind(s), start = s.start.bind(s), stop = s.stop.bind(s);
      s.connect = (node,...args) => {
        const result = connect(node,...args);
        info.gain = node;
        node.connect(merge,0,12+sources.length-1);
        return result;
      };
      s.start = (...args) => { info.starts.push(args); start(...args); };
      s.stop = (...args) => { info.stops.push(args); stop(...args); };
      return s;
    },
    createPanner() {
      const p = ctx.createPanner();
      if (sources.length) stereo(p,6+2*(sources.length-1));
      return p;
    },
    createBiquadFilter() {
      const f = ctx.createBiquadFilter();
      sources.at(-1)?.filters.push(f);
      return f;
    },
  };
  for (const key of ["createGain","createBuffer","createConvolver","createAnalyser",
    "createChannelSplitter","createWaveShaper"]) audio[key] = ctx[key].bind(ctx);
  return {audio,sources,stereo};
}

function metrics(x, a, b) {
  let first = null, last = null, peak = 0, peakAt = null, power = 0, jump = 0;
  for (let n=a;n<b;n++) {
    const z = abs(x[n]);
    if (z > 1e-8) { first ??= n; last = n; }
    if (z > peak) { peak = z; peakAt = n; }
    power += z*z;
    if (n) jump = Math.max(jump,abs(x[n]-x[n-1]));
  }
  return {first,last,peak,peakAt,rms:Math.sqrt(power/(b-a)),jump};
}

export async function measure(choice) {
  const {w,rows,clock} = caseRows();
  const ctx = new OfflineAudioContext(17,length,rate);
  const loader = createLoader({
    async fetchBytes(url) {
      if (choice === "second" && url.endsWith("opus/decode-test.ogg")) return null;
      const res = await fetch(url);
      insist(res.ok, "missing local blob: " + url);
      return res.arrayBuffer();
    },
    decode: bytes => ctx.decodeAudioData(bytes),
  },{config});
  const selected = await loader.start();
  insist(selected.set === choice && selected.state === "ready",JSON.stringify(selected));
  for (const id of ids) {
    await loader.demand(id);
    insist(loader.fileState(id) === "loaded", "not warm: " + id);
  }
  const {audio,sources,stereo} = graph(ctx);
  const player = createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  insist(player.stats().limiter === "on","missing production limiter");
  stereo(player.room.back,2);
  stereo(player.master,15);
  const events = [], stamps = [];
  const sync = batch => {
    events.push(...batch);
    stamps.push(frame(ctx.currentTime));
    player.sync({...w,tick:batch[0].tick+1,sound:{events}});
  };
  sync(rows.slice(0,1));
  // A copy of the room response fed only by the real static low-pass.
  const isolated = ctx.createConvolver();
  isolated.normalize = false;
  isolated.channelCount = 1;
  isolated.channelCountMode = "explicit";
  isolated.buffer = player.room.node.buffer;
  sources[0].filters.at(-1).connect(isolated);
  stereo(isolated,4);
  const jobs = [rows.slice(1,2),rows.slice(2)].map(batch =>
    ctx.suspend((batch[0].tick-rows[0].tick)/clock.tickHz).then(async () => {
      try { sync(batch); } finally { await ctx.resume(); }
    }));
  const [out] = await Promise.all([ctx.startRendering(),...jobs]);
  const stats = player.stats();
  const channels = Array.from({length:17},(_,i) => out.getChannelData(i));
  const [,stop,play] = stamps, zero = play+floor, fade = 18*rate/clock.tickHz;
  const failures = [];
  const check = (ok,note) => { if (!ok) failures.push(choice+": "+note); };
  check(stats.limiter === "on" && stats.started === 3 && !stats.unknown && !stats.late &&
    !stats.notLoaded && !stats.waitingForFile,"player state");
  check(stamps[0] === 0 && abs(stop-79200) <= 128 && abs(play-80000) <= 128 && stop < play,"clock");
  check(channels.every(x => x.every(Number.isFinite)),"nonfinite PCM");
  insist(sources.length === 3,"wrong source count");
  const witness = sources.map(({s,starts,stops,filters},i) => {
    const id = ids[i], piece = loader.pieces(id)[0], row = rows.find(e => e.id === id);
    const start = i ? zero : 0, offset = i === 2 ? 0 : rate/2;
    const target = row.gain * 10 ** (liveLevelOf(row,piece,config.mix).gainDb / 20);
    const x = channels[12+i], buffer = s.buffer;
    check(buffer === loader.buffer(id,0) && filters.length === 2 && starts.length === 1 &&
      abs(frame(starts[0][0])-start) <= 1 && abs(frame(starts[0][1])-offset) <= 1,id+" identity/time");
    check(i ? !stops.length : abs(frame(stops.at(-1)?.[0])-zero) <= 1,id+" stop");
    const files = Array.from({length:buffer.numberOfChannels},(_,j) => buffer.getChannelData(j));
    const standing = (1-(play-stop)/fade)*target;
    let maxError = 0, sumError = 0, sumReference = 0;
    for (let n=start;n<length;n++) {
      const pos = n-start+offset;
      let sample = 0;
      for (const side of files) sample += side[pos]/files.length;
      const gain = i === 2 ? target : i === 1 ? target*Math.min(1,(n-start)/floor)
        : n < stop ? target*Math.min(1,n/fade)
        : n < play ? target*(1-(n-stop)/fade) : standing*Math.max(0,(zero-n)/floor);
      const ref = sample*gain, diff = x[n]-ref;
      maxError = Math.max(maxError,abs(diff));
      sumError += diff*diff;
      sumReference += ref*ref;
    }
    const relative = Math.sqrt(sumError/sumReference);
    const outside = i ? metrics(x,0,zero) : metrics(x,zero,length);
    const active = metrics(x,i ? zero : play,i ? zero+rate : zero);
    check(outside.peak <= 1e-8 && active.peak > 1e-6,id+" exclusion/energy");
    check(maxError <= 2e-5 && relative <= 0.001,id+" native sample/ramp residual");
    return {id,channels:files.length,frames:buffer.length,starts,stops,target,
      standing:i ? undefined : standing,relative,maxError,outside,active,
      head:metrics(x,start,start+floor),attackStep:abs(x[zero]-x[zero-1]),
      switchStep:abs(x[play]-x[play-1]),lastStaticStep:i ? undefined : abs(x[zero-1])};
  });
  const pairs = {}, roomErrors = [];
  for (const [name,k] of Object.entries({guard:0,room:2,staticRoom:4,staticDirect:6,hissDirect:8,musicDirect:10,master:15})) {
    pairs[name] = [0,1].map(side => {
      const x = channels[k+side];
      const before = metrics(x,play-2400,play), fall = metrics(x,play,zero);
      const tail = metrics(x,zero,zero+rate/2), later = metrics(x,zero+rate/2,length);
      if (name === "hissDirect" || name === "musicDirect")
        check(metrics(x,0,zero).peak <= 1e-8 && Math.max(tail.peak,later.peak)>1e-7,name+" onset "+side);
      else check(before.peak>1e-7 && fall.peak>1e-7,name+" initial drive "+side);
      if (name === "staticRoom") {
        let err = 0;
        for (let n=0;n<zero;n++) err = Math.max(err,abs(x[n]-channels[2+side][n]));
        roomErrors.push(err);
        check(err < 1e-5 && tail.peak>1e-8,"room validation "+side);
      }
      if (["room","master","guard"].includes(name)) check(later.peak > 1e-6,name+" post "+side);
      return {before,fall,tail,later,switchStep:abs(x[play]-x[play-1]),zeroStep:abs(x[zero]-x[zero-1])};
    });
  }
  // Observe, do not compensate, the actual curve + limiter group delay.
  const masterToOutput = [0,1].map(side => {
    let best = -1, lag = null;
    for (let d=0;d<=768;d++) {
      let xy = 0, xx = 0, yy = 0;
      for (let n=zero-4800;n<zero+12000;n++) {
        const x = channels[15+side][n], y = channels[side][n+d];
        xy += x*y; xx += x*x; yy += y*y;
      }
      const rho = xy/Math.sqrt(xx*yy);
      if (rho > best) { best = rho; lag = d; }
    }
    check(best > 0.95 && lag >= 240 && lag < 768,"guard transfer "+side);
    return {side,lag,best};
  });
  return {choice,selected,rows,rate,length,stamps,zero,stats,witness,pairs,roomErrors,masterToOutput,failures};
}
