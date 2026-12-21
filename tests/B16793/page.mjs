// Isolated event bench. No gameplay, scene, script picks, explicit audio wants,
// clock writes, loader options, production edits or substitute decoder.
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { talkJoin, linesSetOff } from "../../src/talk/system";
import { secondNightMemory } from "../../src/talk/bench";
import { createSound, noteWordCut, soundingSpanOf } from "../../src/sound";
import { TUNING } from "../../src/sound/tuning";
import format from "../../audio/FORMAT.json";

const seed = 1, hz = config.clock.tickHz, ids = ["A10.20","A10.22","A10.22a"];
const record = (label, data) => console.log("B16793 "+JSON.stringify({label,...data}));
const marker = `
class Meter extends AudioWorkletProcessor {
  first = -1;
  process(inputs) {
    const input = inputs[0];
    if (!input.length) return true;
    for (let i=0; i<input[0].length; i++) {
      const v=Math.max(Math.abs(input[0][i]),Math.abs(input[1]?.[i]??0));
      if (v>0 && this.first<0) this.first=currentFrame+i;
      if (v>10**(-45/20)) {
        this.port.postMessage({first:this.first, minus45:currentFrame+i, channels:input.length});
        return false;
      }
    }
    return true;
  }
}
registerProcessor("lead-meter",Meter);`;

globalThis.runLead = async () => {
  const audio = new AudioContext({sampleRate:format.game.effectsAndLoops.sampleRate,latencyHint:"interactive"});
  await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([marker],{type:"text/javascript"})));
  const sound = createSound({makeAudio:()=>audio});
  const talk = talkJoin({lineReady:sound.lineReady,lineSeconds:sound.lineSeconds,
    soundingSpan:soundingSpanOf,wordCut:noteWordCut});
  sound.setLinesSetOff(linesSetOff);
  let engine, hook;
  const taps = new Map(), starts = [], observations = [];
  for (const id of ids) for (const where of ["source","panner"]) {
    const tap = new AudioWorkletNode(audio,"lead-meter",{numberOfInputs:1,numberOfOutputs:0});
    tap.port.onmessage = ({data}) => {
      const source = starts.find(s=>s.id===id);
      const pcm = source?.pcm;
      const info = {id,where,...data,requestedFrame:source?.requestedFrame,
        excessFrames:data.minus45-(source?.requestedFrame??0)-(pcm?.minus45??0)};
      observations.push(info);
      record("meter",info);
    };
    taps.set(id+where,tap);
  }
  const stamp = () => ({tick:engine?.world.tick,audio:audio.currentTime,ms:performance.now()});
  globalThis.inspectLead = (label, fields) => record(label,{...stamp(),...fields});
  // DevTools logpoint at the player's source.start line. Parallel meter
  // inputs produce no output and cannot feed back to the sound graph.
  globalThis.armLead = (row,source,panner,startAt,offset,lateTicks,fromFirstSample) => {
    const id=row.id;
    source.connect(taps.get(id+"source"));
    if (panner) panner.connect(taps.get(id+"panner"));
    const info={...stamp(),id,event:row.tick,offset,startAt,requestedFrame:Math.round(startAt*audio.sampleRate),
      lateTicks,fromFirstSample,source:source.constructor.name,rate:source.playbackRate.value,
      panner:panner && {kind:panner.constructor.name,model:panner.panningModel,at:[panner.positionX.value,panner.positionY.value,panner.positionZ.value]},
      at:row.at,buffers:source.buffer.length,output:audio.getOutputTimestamp()};
    starts.push(info);
    const buffer=source.buffer;
    queueMicrotask(()=>{
      const pcm=new Float32Array(buffer.length);
      buffer.copyFromChannel(pcm,0);
      info.pcm={first:pcm.findIndex(x=>x!==0),minus45:pcm.findIndex(x=>Math.abs(x)>10**(-45/20))};
      info.firstWord=sound.lineTiming(id)?.words[0]?.start;
      record("start",info);
    });
  };
  const start = await sound.prepare();
  record("format",{seed,hz,capMiB:TUNING.decodedLinesMb,state:start.state,set:start.set,rate:audio.sampleRate});
  if (start.state!=="ready") throw Error(start.reason);
  const status = (label,extra={}) => {
    const {loader:l,player:p}=sound.stats();
    record(label,{...stamp(),...extra,ready:ids.map(id=>[id,sound.lineReady(id),sound.isLineLoaded(id)]),
      waitingForFile:p.waitingForFile,late:p.late,waitingForLine:p.waitingForLine,limiter:p.limiter,
      fetched:l.fetched,waiting:l.waiting,missing:l.missing,failed:l.failed,undecodable:l.undecodable,
      decodedBytes:Math.round(l.decodedLineMegabytes*2**20),fileBytes:Math.round(l.megabytes*2**20)});
  };
  // Two independent large-pot award events. 4 antes, all four match
  // a single pre-draw bet, then everyone folds to Donnie's two-stack bet.
  const events = new Map([[0,{kind:"night_started",nightNumber:2,lastNightBust:false,hand:0}]]);
  for (const [hand,at] of [[1,14],[2,32]]) {
    events.set((at-7)*hz,{kind:"ante_called",hand,stacks:1,dollars:10});
    events.set((at-4)*hz,{kind:"ante_paid",hand,seat:"You",stacks:1,dollars:10,allIn:false});
    events.set(at*hz,{kind:"pot_ended",hand,endedBy:"everyone_folded",keysHand:false,
      winners:["Donnie"],potStacks:10,potDollars:100,shares:{Donnie:10},oddStacksLeft:0,
      putInStacks:{Donnie:4,Sal:2,Vince:2,You:2},lostAtTheEnd:[],tie:null,
      lastBetOrRaiseBy:"Donnie",lastBetOrRaiseCalled:false,winnerKind:"pair",winnerStrength:"pair",winnerWasBluffing:false});
    events.set((at+6)*hz,{kind:"pot_pushed",hand,to:["Donnie"]});
  }
  const said=[],checked=[],errors=[];
  const eventInput={name:"isolated-awards",slot:"game",
    init(w,ctx){hook=talk.hook(w,ctx);},
    step(w,_,tick){
      const e=events.get(tick);
      w.game.happenings=e?[{...e,tick}]:[];
      if (e) status("input",{event:w.game.happenings[0]});
      const answers=hook.step(tick,null);
      if(e) answers.push(...hook.tell(w.game.happenings[0],null));
      for(const a of answers) said.push({id:a.lineId,moment:a.moment,tick:a.startTick,speaker:a.speaker});
      if(talk.talk().talk.tick!==tick || w.tick!==tick) errors.push({where:"scheduler",tick});
    }};
  engine=createEngine({seed,mode:"live",systems:[eventInput,talk.system,sound.system],
    before:w=>{w.talk.memory=secondNightMemory();},
    after(w){
      const tick=w.tick-1;
      if(engine.clock.tick!==w.tick || engine.lastInputs.tick!==tick) errors.push({where:"clock",tick});
      for(const l of w.talk.started) {
        const row=w.sound.events.find(r=>r.id===l.lineId && r.action==="play" && r.tick===tick);
        const match=said.some(a=>a.id===l.lineId && a.tick===tick && a.speaker===l.speaker && a.moment===l.momentId);
        const ok=!!row && row.key==="line:"+l.speaker && row.source===l.speaker+".mouth" &&
          row.offsetTicks===0 && !!row.silent===!!l.notLoaded && match && l.startTick===tick;
        if(!ok) errors.push({where:"log",tick,id:l.lineId});
        checked.push({tick,id:l.lineId,ok});
        status("line",{line:l,row,ok});
      }
    }});
  if(!sound.sitDown()) throw Error("sit refused");
  const w=engine.world;
  let draws=0,last,previous="",previousWait=-1,peak=0;
  await new Promise((resolve,reject)=>{
    function frame(now){
      try{
        const elapsed=last===undefined?0:now-last;
        last=now;
        engine.follow(elapsed);
        const state=ids.map(id=>Number(sound.lineReady(id))+Number(sound.isLineLoaded(id))).join("");
        if(state!==previous){status("state",{state});previous=state;}
        engine.draw({tick:w.tick,shutter:0,next:null,frame:-1,seed,tier:"rough",diagnostic:"none",captions:true});
        draws++;
        const stats=sound.stats();
        peak=Math.max(peak,stats.loader.decodedLineMegabytes);
        if(stats.player.waitingForFile!==previousWait){
          status("wait-change");
          previousWait=stats.player.waitingForFile;
        }
        if(w.tick>=44*hz) resolve(); else requestAnimationFrame(frame);
      }catch(e){reject(e);}
    }
    requestAnimationFrame(frame);
  });
  status("final",{draws,peakBytes:Math.round(peak*2**20),audioState:audio.state,engineTick:engine.clock.tick,
    schedulerTick:talk.talk().talk.tick,checked,errors,unknown:talk.talk().unknownNames,
    startCount:starts.length,meterCount:observations.length,baseLatency:audio.baseLatency,outputLatency:audio.outputLatency});
  sound.standUp();
  return {errors,checked,starts,observations};
};
