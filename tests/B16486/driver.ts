import { config, clockNumbers } from "../../src/core/config";
import { addSound } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { wordTimesList } from "../../src/capture/wordtimes";
import { useWordlessStarts } from "../../src/faces/laugh-sound";
import { LINE } from "../../src/talk/data";
import { useWordTimes } from "../../src/talk/captions";
import { sound, createPlayer } from "../../src/sound";
import { createLoader } from "../../src/sound/loader";
import { soundVisibility } from "../../src/sound/visibility";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";
import type { AudioLike } from "../../src/sound/audio-types";

type Params = { mode: "early"|"late"|"pending"|"owned"; files: string[]; manifest: string };
type Block = { frame: number; n: number; absent?:boolean; left: number; right: number; peak: number; last: number; count: number };
const page = window as unknown as { params: Params; proof: Promise<unknown>; ready: boolean; failed: boolean };
const id = "crackers.string";
const check = (v: unknown, s: string) => { if (!v) throw Error(s); };
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const sha = async (b: ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)),
  x => x.toString(16).padStart(2,"0")).join("");
const log = (v: unknown) => console.log(JSON.stringify(v));

async function run({ mode, files, manifest }: Params) {
  const audio = new AudioContext({sampleRate: 48000});
  await audio.resume();
  check(await sound.prepareList(), "list");
  const timing = wordTimesList(LINE.keys(), line => sound.lineTiming(line));
  log({ times: useWordTimes(timing), starts: useWordlessStarts(timing) });
  const night = startNight({ preset:"night.later", mode:"live", byHands:true, autoplay:false,
    seed:1987, gag:"use.firecrackers.string" });
  const w = night.engine.world;
  const hashes = new Map<AudioBuffer,string>();
  const loader = createLoader({
    async fetchBytes(url) {
      const r = await fetch(url);
      if (!r.ok) throw Error(url);
      const bytes = await r.arrayBuffer();
      if (url.endsWith("manifest.json")) check(await sha(bytes) === manifest, "manifest");
      return bytes;
    },
    async decode(bytes) {
      const tag = await sha(bytes);
      const b = await audio.decodeAudioData(bytes);
      hashes.set(b,tag);
      return b;
    },
  });
  const codec = await loader.start();
  check(codec.state === "ready" && codec.set === "first", "native Opus");
  loader.want([id]);
  await Promise.all(files.map((_,i) => loader.demand(id,i)));
  const context = audio as unknown as AudioLike;
  const owner = soundVisibility(() => context);
  const clock = clockNumbers(config);
  const player = createPlayer({ audio:context, loader, config, clock, ownsPause:owner.ownsPause,
    canResumeBed: () => !owner.isHidden() });
  await player.limiterReady;
  await audio.audioWorklet.addModule("/tap.js");
  const meter = (samples: Block[]) => {
    const m = new AudioWorkletNode(audio,"final-meter",{ numberOfInputs:2,numberOfOutputs:0,channelCount:2,channelCountMode:"explicit" });
    m.port.onmessage = e => samples.push(e.data);
    return m;
  };
  const blocks: Block[] = [], direct: Block[] = [];
  const guard = player.guard as unknown as WaveShaperNode;
  check(guard instanceof WaveShaperNode && player.stats().limiter === "on","guard");
  const finalTap = meter(blocks), sourceTap = meter(direct);
  guard.connect(finalTap);
  guard.connect(sourceTap,0,1);
  await player.resume();
  const leave = watchSeatVisibility(() => true, owner.visibility);
  const stamp = () => ({ tick:w.tick, wall:performance.now(), audio:audio.currentTime, state:audio.state,
    ours:owner.ownsPause(), refused:owner.ownsPause.refusedWake() });
  const events: unknown[] = [];
  const mark = (what:string, extra:object = {}) => {
    const event = { what, ...stamp(), ...extra };
    events.push(event); log(event);
  };
  const shots: AudioBufferSourceNode[] = [];
  const stops: {tick:number; when:number}[] = [], drops: number[] = [];
  const proto = AudioBufferSourceNode.prototype;
  const {start,stop,disconnect} = proto;
  proto.start = function(...args) {
    const i = shots.length;
    const out = Reflect.apply(start,this,args);
    shots.push(this);
    const tag = this.buffer && hashes.get(this.buffer);
    mark("start",{i,args,tag,duration:this.buffer?.duration,loop:this.loop});
    check(this.buffer === loader.buffer(id,i) && this.buffer?.duration === 4 && tag === files[i] && !this.loop,"identity");
    this.connect(sourceTap);
    return out;
  };
  proto.stop = function(when) {
    const out = Reflect.apply(stop,this,arguments);
    if (this === shots[0]) { stops.push({tick:w.tick,when:when ?? 0}); mark("stop",{when}); }
    return out;
  };
  proto.disconnect = function() {
    const out = Reflect.apply(disconnect,this,arguments);
    if (this === shots[0]) { drops.push(w.tick); mark("disconnect",{arguments:arguments.length}); }
    return out;
  };
  // Preserve the paid event itself, omit every other voice, notably the fuse.
  const isolated: typeof w.sound.events = [];
  let cursor = 0;
  const sync = () => {
    while (cursor < w.sound.events.length) {
      const e = w.sound.events[cursor++];
      if (e.id === id) { isolated.push(e); mark("row",e); }
    }
    player.sync({...w,sound:{events:isolated}});
  };
  const to = async (tick:number) => {
    const begin = performance.now(), initial = w.tick;
    while (w.tick < tick) {
      await wait(Math.max(0,begin + (w.tick-initial+1)*1000/clock.tickHz - performance.now()));
      night.engine.step(1); sync();
    }
  };
  const rate = audio.sampleRate;
  const read = (data:Block[], a:number, b:number, full=true) => {
    const frames = data.filter(x => x.frame >= Math.round(a*rate) && x.frame+x.n <= Math.round(b*rate));
    const n = frames.reduce((s,x) => s+x.n,0);
    if (full) check(n > (b-a)*rate-256 && frames.every((x,i) => !i || x.frame === frames[i-1].frame+frames[i-1].n),"coverage "+a+" "+b+" "+n);
    const last = Math.max(-1,...frames.map(x => x.last));
    return {a,b,n,absent:frames.reduce((s,x)=>s+(x.absent?x.n:0),0),peak:Math.max(0,...frames.map(x => x.peak)), count:frames.reduce((s,x)=>s+x.count,0),
      last, left:Math.sqrt(frames.reduce((s,x)=>s+x.left,0)/(n||1)), right:Math.sqrt(frames.reduce((s,x)=>s+x.right,0)/(n||1))};
  };
  try {
    await to(944);
    const row = isolated[0];
    check(w.shop.bought.some(b => b.item === "firecrackers") && night.set.shop.dispatchedEvents().some(e => e.event === "use.firecrackers.string")
      && row.tick === 940 && row.take === 0 && row.key === null && row.rate === 1 && !row.loop && shots.length === 1,"paid row");
    await owner.visibility(true);
    const frozen = audio.currentTime;
    mark("frozen");
    check(owner.ownsPause() && audio.state === "suspended" && !owner.ownsPause.refusedWake(),"owned");
    const refused = mode === "early" || mode === "late";
    const retry = mode === "early" ? 1001 : 1211;
    const resume = audio.resume.bind(audio);
    let release!: () => void;
    let waking: Promise<boolean> | undefined;
    if (mode !== "owned") {
      audio.resume = () => {
        audio.resume = resume;
        mark("model:"+mode);
        return refused ? Promise.reject(Error("modeled refusal")) :
          new Promise<void>((resolve,reject) => { release = () => void resume().then(resolve,reject); });
      };
      waking = owner.visibility(false);
      if (refused) check(!(await waking),"refusal");
    }
    for (const t of [1001,1180,1181,1211].filter(t => t <= retry)) {
      await to(t);
      mark("suspended",{stops:[...stops],drops:[...drops]});
      const cut = mode === "late" && t >= 1181;
      check(audio.currentTime === frozen && audio.state === "suspended" && owner.ownsPause.refusedWake() === refused,"frozen");
      check(cut ? stops.length === 1 && stops[0].tick === 1181 && stops[0].when === frozen && drops[0] === 1181 :
        !stops.length && !drops.length,"expiry");
    }
    if (refused) {
      const press = new Promise<boolean>(resolve => window.addEventListener("pointerdown",e => resolve(e.isTrusted),{once:true}));
      page.ready = true;
      check(await press,"trusted retry");
      while (String(audio.state) === "suspended") await wait(5);
    } else if (mode === "pending") {
      release(); check(await waking,"pending completed");
    } else check(await owner.visibility(false),"owned wake");
    mark("before draw");
    check(String(audio.state) === "running" && shots.length === 1 && !owner.ownsPause(),"woke");
    await to(retry+258);
    while (audio.currentTime < frozen+4.2) await wait(20);
    check(isolated.length === 1 && shots.length === 1,"no repeat");
    const body = read(blocks,frozen+.6,frozen+4.1);
    const raw = read(direct,frozen,frozen+4.1);
    const all = read(blocks,frozen,frozen+4.1);
    mark("PCM",{all,raw,body,msLast:all.last<0 ? null : 1000*(all.last/rate-frozen),
      before:read(direct,frozen-.04,frozen,false),first:read(blocks,frozen,frozen+.1)});
    const next = audio.currentTime;
    addSound(w,{id,take:1,source:row.source,at:row.at});
    await to(w.tick+90);
    while (audio.currentTime < next+1.4) await wait(20);
    const recovered = read(blocks,next+.1,next+1.3);
    mark("recovery",recovered);
    check(shots.length === 2 && recovered.left > 1e-5 && recovered.right > 1e-5,"recovery");
    check(mode === "late" ? raw.peak === 0 && body.peak < 1e-7 :
      raw.peak > 1e-4 && body.left > 1e-5 && body.right > 1e-5,"tail");
    return {ok:true,mode,rate,all,raw,body,recovered};
  } finally {
    leave();
    proto.start = start; proto.stop = stop; proto.disconnect = disconnect;
    player.standUp(); await audio.close();
  }
}
document.querySelector("button")!.addEventListener("click",() => {
  page.proof = run(page.params).catch(e => { page.failed = true; return {ok:false,error:String(e),stack:e.stack}; });
},{once:true});
