// One warm-file rendition of a live-mode event log. Never write to a world or to a production parameter.
import {take} from './seat.mjs';
import {config,clockNumbers} from '../../src/core/config';
import {sound} from '../../src/sound/index';
import {wordTimesList} from '../../src/capture/wordtimes';
import {LINE} from '../../src/talk/data';
import {useWordTimes} from '../../src/talk/captions';
import {useWordlessStarts} from '../../src/faces/laugh-sound';
import {createPlayer,liveLevelOf} from '../../src/sound/player';
import {urlOfFile,lineTimingFrom} from '../../src/sound/manifest';
import {MANIFEST_URL} from '../../src/sound/loader';
import {TUNING} from '../../src/sound/tuning';
import {kWeighted,truePeakDb} from '../../tools/lib/mixer.mjs';
const clock=clockNumbers(config),rate=48000,hz=clock.tickHz;
const threshold=config.mix.voiceOverRestMinDb;
const frame=t=>Math.round(rate*t);
const pair=(buf,c)=>[buf.getChannelData(c),buf.getChannelData(c+1)];
const windowEnergy=(samples,a,b)=>{
  let sum=0;
  for(const ch of samples) for(let i=a;i<b;i++) sum+=ch[i]*ch[i];
  return sum;
};
const db=(a,b)=>10*Math.log10(a/b);
const subtract=(a,b)=>a.map((ch,i)=>ch.map((x,j)=>x-b[i][j]));
const sum=(a,b)=>a.map((ch,i)=>ch.map((x,j)=>x+b[i][j]));

window.measure=async()=>{
  // Begin HRTF table loading before the game steps. No warm-up audio is scheduled or rendered.
  const keep=new OfflineAudioContext(2,128,rate).createPanner();
  keep.panningModel='HRTF';
  window.heldPanner=keep;
  const manifest=await sound.prepareList();
  if(!manifest) throw Error('list');
  const list=wordTimesList(LINE.keys(),id=>sound.lineTiming(id));
  await stage({items:Object.keys(manifest.items).length,words:useWordTimes(list),wordless:useWordlessStarts(list),codec:manifest.sets.first});
  const {frames,events,lines,paid}=await take();
  const tapeId=config.music.tape.id,tapeRow=events.find(e=>e.action==='play'&&e.id===tapeId);
  if(!tapeRow) throw Error('no tape row');
  const candidates=events.filter(e=>e.action==='play'&&e.kind==='line'&&e.tick>=tapeRow.tick);
  const channels=16+2*Math.min(8,candidates.length);
  const length=frame((frames.length+1)/hz);
  const ctx=new OfflineAudioContext(channels,length,rate);
  const merge=ctx.createChannelMerger(channels);
  merge.connect(ctx.destination);
  const stereo=()=>Object.assign(ctx.createGain(),{channelCount:2,channelCountMode:'explicit'});
  const tap=(node,index)=>{
    const both=stereo(),split=ctx.createChannelSplitter(2);
    node.connect(both);both.connect(split);
    split.connect(merge,0,index);split.connect(merge,1,index+1);
  };
  const end=stereo();tap(end,0);
  const buffers=new Map(),ids=new WeakMap(),loads=new Map(),issues=[];
  for(const row of events){
    if(row.action!=='play') continue;
    const pieces=manifest.items[row.id]?.pieces;
    if(!pieces?.length){issues.push('missing '+row.id);continue}
    const n=((row.take%pieces.length)+pieces.length)%pieces.length;
    const key=row.id+'#'+n;
    if(loads.has(key)) continue;
    const url=urlOfFile(manifest,'first',pieces[n].file,MANIFEST_URL);
    loads.set(key,(async()=>{
      const response=await fetch(url);
      if(!response.ok) throw Error('audio '+url);
      const buf=await ctx.decodeAudioData(await response.arrayBuffer());
      buffers.set(key,buf);ids.set(buf,{id:row.id,n,kind:row.kind,url});
    })());
  }
  await Promise.all(loads.values());
  const loader={
    pieces:id=>manifest.items[id]?.pieces??[],buffer:(id,n)=>buffers.get(id+'#'+n),
    want:()=>{},release:()=>{},lineTiming:lineTimingFrom(manifest),
    fileState:(id,n)=>buffers.has(id+'#'+n)?'loaded':'absent'
  };
  const starts=[],suspends=[],log=[];
  let tick=0,next=16,player;
  const wet=(...inputs)=>{
    const c=ctx.createConvolver();
    c.channelCount=1;c.channelCountMode='explicit';c.channelInterpretation='speakers';
    c.normalize=false;c.buffer=player.room.node.buffer;
    for(const x of inputs) x.connect(c);
    return c;
  };
  // Observe the native row gain and its actual HRTF output. A separate convolver per measured
  // line excludes even a previous speaker's room tail from this line's numerator.
  function source(){
    const s=ctx.createBufferSource();
    const connect=s.connect.bind(s),start=s.start.bind(s),stop=s.stop.bind(s);
    let own,placed,record;
    s.connect=(dest,...args)=>{
      own=dest;
      const out=own.connect.bind(own);
      own.connect=(to,...opts)=>{
        if(to instanceof PannerNode) placed=to;
        return out(to,...opts);
      };
      return connect(dest,...args);
    };
    s.start=(when=0,offset=0,...args)=>{
      const meta=ids.get(s.buffer);
      record={...meta,sync:tick,clock:frame(ctx.currentTime),requested:when,start:frame(Math.max(when,ctx.currentTime)),offset,frames:s.buffer.length,stops:[]};
      if(meta?.kind==='line'&&tick>=tapeRow.tick+1){
        if(!placed||next>=channels) issues.push('no separate tap '+meta.id);
        else {
          const bus=stereo();placed.connect(bus);wet(own).connect(bus);
          tap(bus,next);record.tap=next;next+=2;
        }
      }
      starts.push(record);
      return start(when,offset,...args);
    };
    s.stop=(t=0)=>{record?.stops.push(frame(Math.max(t,ctx.currentTime)));return stop(t)};
    return s;
  }
  const audio={get currentTime(){return ctx.currentTime},sampleRate:rate,destination:end,listener:ctx.listener,
    state:'running',resume:async()=>{},suspend:async()=>{},createBufferSource:source,
    audioWorklet:ctx.audioWorklet,createWorkletNode:(name,options)=>new AudioWorkletNode(ctx,name,options)};
  for(const name of ['Gain','Panner','BiquadFilter','Convolver','WaveShaper','Analyser','ChannelSplitter','Buffer'])
    audio['create'+name]=ctx['create'+name].bind(ctx);
  player=createPlayer({audio,loader,config,clock,guard:true,tableAtLoad:true});
  await player.limiterReady;
  await player.resume();
  const {buses,room}=player;
  tap(player.master,2);tap(buses.voice,4);tap(wet(room.feeds.voice),6);
  const other=stereo();for(const b of [buses.radio,buses.effects,buses.beds]) b.connect(other);
  tap(other,8);tap(wet(room.feeds.radio,room.feeds.effects),10);tap(room.back,12);
  const speaker=stereo();buses.radio.connect(speaker);wet(room.feeds.radio).connect(speaker);tap(speaker,14);
  await stage({decoded:buffers.size,channels,rate,hz,length,threshold,master:player.masterLevel,
    tapeLevel:liveLevelOf(tapeRow,manifest.items[tapeId].pieces[0],config.mix),
    tapeAboveRadioDb:TUNING.tapeAboveRadioDb,lookAhead:frame(TUNING.limiterLookSeconds),ramp:frame(TUNING.bedFadeSeconds)});
  function sync(f){
    tick=f.tick;
    const at=frame(ctx.currentTime);
    suspends.push(at);
    if(tick!==suspends.length-1||Math.abs(at-tick*rate/hz)>=128||at<=(suspends.at(-2)??-1)) issues.push('clock '+tick);
    while(log.length<f.count) log.push(events[log.length]);
    const world={...f,sound:{events:log}};
    if(tick>0) player.observeReach({...world,tick:tick-1});
    player.sync(world);
  }
  sync(frames[0]);
  const pauses=frames.slice(1).map(f=>ctx.suspend(f.tick/hz).then(()=>{
    try{sync(f)}catch(e){issues.push(String(e))}finally{return ctx.resume()}
  }));
  const result=await ctx.startRendering();
  await Promise.all(pauses);
  const stats=player.stats();
  const tp=truePeakDb(pair(result,0));
  await stage({starts,suspends,stats,tp,framesRendered:result.length});
  if(!paid||stats.limiter!=='on'||stats.notLoaded||stats.unknown||stats.late||stats.heldUnheard||stats.waitingForFile||
    stats.waitingForLine||stats.started!==starts.length||suspends.length!==frames.length||result.length!==length) issues.push('payment/player/clock');
  for(const id of ['shop.under','shop.slide','tape.buttons',tapeId]) if(!starts.some(s=>s.id===id)) issues.push('absent '+id);
  const master=pair(result,2),voice=sum(pair(result,4),pair(result,6)),rest=sum(pair(result,8),pair(result,10));
  const roomDiff=subtract(pair(result,12),sum(pair(result,6),pair(result,10)));
  const masterDiff=subtract(master,sum(voice,rest));
  let roomMax=0,masterMax=0;
  for(let ear=0;ear<2;ear++) for(let i=0;i<length;i++){
    roomMax=Math.max(roomMax,Math.abs(roomDiff[ear][i]));
    if(i>frame(TUNING.bedFadeSeconds)+128) masterMax=Math.max(masterMax,Math.abs(masterDiff[ear][i]));
  }
  if(!(roomMax<1e-5&&masterMax<1e-5)) issues.push('stem null');
  const tape=starts.find(s=>s.id===tapeId),windows=[],excluded=[];
  const weightedMaster=master.map(kWeighted),weightedSpeaker=pair(result,14).map(kWeighted);
  const weightedBus=voice.map(kWeighted);
  for(const row of candidates){
    const line=lines.find(l=>l.lineId===row.id&&l.startTick===row.tick);
    const s=starts.find(s=>s.id===row.id&&s.sync===row.tick+1);
    const a=s?.start,b=a+s?.frames;
    const why=[];
    if(!line||line.cutTick!=null||line.notLoaded) why.push('missing or cut talk');
    if(!s?.tap||s.offset!==0||row.rate!==1||s.stops.some(t=>t<b)||b>suspends.at(-1)) why.push('not whole');
    if(!tape||a<tape.start||b>tape.start+tape.frames||tape.stops.some(t=>t<b)) why.push('not under tape');
    if(starts.some(o=>o.kind==='line'&&o!==s&&o.start<b&&o.start+o.frames>a&&o.stops.every(t=>t>a))) why.push('another voice');
    if(why.length){excluded.push({id:row.id,tick:row.tick,why});continue}
    const own=pair(result,s.tap).map(kWeighted);
    const energy=x=>windowEnergy(x,a,b);
    const foreground=energy(own),allRest=energy(subtract(weightedMaster,own));
    const margin=db(foreground,allRest);
    const group=db(energy(weightedBus),energy(subtract(weightedMaster,weightedBus)));
    const noSpeaker=db(foreground,energy(subtract(subtract(weightedMaster,own),weightedSpeaker)));
    if(!Number.isFinite(margin)||!(energy(weightedSpeaker)>0)) issues.push('invalid '+row.id);
    windows.push({id:row.id,tick:row.tick,from:a,until:b,foreground,allRest,speaker:energy(weightedSpeaker),margin,
      pass:margin>=threshold,allVoiceBusMargin:group,excludingSpeakerDiagnostic:noSpeaker,
      peakAfterGuard:truePeakDb(pair(result,0).map(ch=>ch.subarray(a+frame(TUNING.limiterLookSeconds),b+frame(TUNING.limiterLookSeconds))))});
  }
  const primary=windows.find(v=>v.id==='G3.20')??null;
  return {roomMax,masterMax,windows,excluded,issues,integrity:!issues.length,primary,allMeasuredPass:windows.length>0&&windows.every(v=>v.pass)&&tp<=config.mix.truePeakMaxDb};
};
