// Routing unit checks, not gameplay observations. One fake parameter graph and one offline
// arithmetic probe (no audio files written). The separate B15937 run tests actual reach.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {statfsSync} from 'node:fs';
import {fromSrc} from '../../tools/lib/src.mjs';
import {RATE,plainRow,renderMix} from '../../tools/lib/mixer.mjs';
import {duckFor,roomArgsOf,speakerBand,tapeAboveRadioDbOf,gainDbOf,referenceDistanceM,SOUND_TUNING as tuning} from '../../tools/mix.mjs';

const disk=statfsSync('.');
assert(disk.bavail*disk.bsize>5*1024**3);
assert.equal(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}),'');
const {config,clockNumbers}=await fromSrc('core','config.ts');
const {FakeAudio,FakeBuffer}=await fromSrc('sound','testing','fake-audio.ts');
const {createPlayer,liveLevelOf,busOf}=await fromSrc('sound','player.ts');
const {mix}=config,hz=config.clock.tickHz;
const near=(v,w,tol=1e-8)=>assert(Math.abs(v-w)<tol,v+' != '+w);
const low=10**(-6/20);
const tape=plainRow({id:config.music.tape.id,tick:0,kind:'music',key:'boombox.tape',source:'thing:bought.1',at:[0,0,-1]});
const hiss={...tape,kind:'sound',loop:true,key:'boombox.hiss',id:'tape.hiss'};
const line=plainRow({id:'G3.19',kind:'line',key:'line:Donnie',tick:30,at:[1,0,0],source:'Donnie.mouth'});
const piece={lufs:-23.4,lufsAfterBand:-22.85,peakDb:-6.5,seconds:2,loop:null};
const spec=duckFor(mix);
assert.equal(tuning.tapeAboveRadioDb,8);
assert.equal(spec.tape.depthDb,6);
assert.equal(spec.rampSeconds,.08);
assert.equal(spec.tape.matches(tape),true);
assert.equal(duckFor(mix,new Set(),false,null).tape,null);
for(const r of [hiss,line,{...tape,key:'radio'},{...tape,loop:true},{...tape,kind:'sound'},
  {...tape,id:config.music.radio[0].id},{...hiss,id:'bed.radio_static'},{...hiss,id:'tape.buttons'}])
  assert.equal(spec.tape.matches(r),false);
assert.equal(spec.turned(tape),false);
assert.equal(spec.furtherDb(tape),0);
assert.equal(spec.furtherDb({id:'ext.end',kind:'sound'}),8);
assert.equal(busOf(tape),'radio');
near(liveLevelOf(tape,piece,mix).gainDb,-6.15);
near(liveLevelOf(hiss,piece,mix).gainDb,0);
console.log('PASS: keyed selector, sampler opt-out, normal tape/hiss levels, effect class unchanged');

const audio=new FakeAudio(),clock=clockNumbers(config);
const loader={pieces:()=>[piece],buffer:id=>new FakeBuffer(1,id===line.id?RATE/2:RATE*2,RATE),
  fileState:()=>'loaded',want(){},release(){}};
const player=createPlayer({audio,loader,config,clock,guard:false});
await player.resume();
const world={sound:{events:[]},hands:{head:{p:[0,0,0],q:[0,0,0,1]}},things:{list:[{id:'bought.1',p:tape.at}]}};
const step=(t,...rows)=>{
  audio.currentTime=t/hz;
  world.tick=t+1;
  world.sound.events.push(...rows);
  player.sync(world);
};
const bandOutput=s=>{
  const own=s.outputs[0],hp=own.outputs[0],lp=hp.outputs[0];
  assert.deepEqual([hp.frequency.value,lp.frequency.value],[90,9000]);
  return lp;
};
step(0,tape,hiss);
const node=bandOutput(audio.starts[0]).outputs[0];
assert.equal(node.kind,'gain');
assert(node.outputs.includes(player.room.feeds.radio));
assert(node.outputs.some(x=>x.panningModel==='HRTF'&&x.outputs.includes(player.buses.radio)));
assert(bandOutput(audio.starts[1]).outputs.includes(player.room.feeds.radio));
near(node.gain.value,1);
step(30,line);
near(node.gain.value,low);
near(node.gain.calls.at(-1).time,.58);
near(player.buses.radio.gain.value,1);
near(player.room.feeds.radio.gain.value,1);
near(player.buses.effects.gain.value,10**(-mix.voiceOverRestMinDb/20));
assert.deepEqual(player.further(),[]);
step(32,{...tape,tick:32});
const join=bandOutput(audio.starts.at(-1)).outputs[0];
near(join.gain.calls[0].value,1+(low-1)*(2/hz)/.08);
near(join.gain.calls.at(-1).time,.58);
step(45,{...tape,tick:45});
const held=bandOutput(audio.starts.at(-1)).outputs[0];
near(held.gain.calls[0].value,low);
step(60);
near(held.gain.calls.at(-1).time,1.08);
near(held.gain.calls.at(-1).value,1);
step(62,{...tape,tick:62});
const release=bandOutput(audio.starts.at(-1)).outputs[0];
near(release.gain.calls[0].value,low+(1-low)*(2/hz)/.08);
near(release.gain.calls.at(-1).time,1.08);
assert.equal(player.stats().late,0);
console.log('PASS: post-band gain before HRTF and room, attack/hold/release joins, hiss bypass, effects API');

// One two-second offline mix. Tape centred, marker on the far right. Subtract the two
// actual room returns and read the dry left. Also read the raw tape send before convolution.
const {room}=roomArgsOf(mix),folds=[];
const traced={ears:room.ears,fold(feed,ears){
  const answer=room.fold(feed,ears);
  folds.push({feed:feed.slice(),answer});
  return answer;
}};
const result=renderMix({events:[tape,line],ticks:2*hz,tickHz:hz,mix,room:traced,
  speakerBand,aboveDb:tapeAboveRadioDbOf,gainOf:gainDbOf,referenceDistanceM,duck:spec,
  listed:()=>piece,load:r=>Float32Array.from({length:r.kind==='line'?RATE/2:RATE*2},
    (_,i)=>.1*Math.cos(2*Math.PI*(r.kind==='line'?500:1000)*i/RATE))});
assert.deepEqual(result.stats.tapeUnderVoice,{depthDb:6,rampSeconds:.08,rows:1});
assert.equal(result.stats.duck.rowsTurned,0);
assert.equal(folds.length,3);
const dry=i=>result.left[i]/result.programGain-folds.reduce((s,f)=>s+f.answer.left[i],0);
const feed=i=>folds[1].feed[i];
const ratios=[];
for(const [s,g] of [[.4,1],[.54,(1+low)/2],[.75,low],[1.04,(1+low)/2],[1.2,1]]){
  const i=Math.round(s*RATE),ref=Math.round(.3*RATE);
  const pair=[dry(i)/dry(ref),feed(i)/feed(ref)];
  for(const x of pair) near(x,g,1e-5);
  ratios.push({s,dry:pair[0],send:pair[1]});
}
console.log('PASS: offline mixer dry and actual mono room send ratios',JSON.stringify(ratios));
