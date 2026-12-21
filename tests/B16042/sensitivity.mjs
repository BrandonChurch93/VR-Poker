// One in-memory counterfactual; run with the verified R worktree as cwd. No media output.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const file = f => readFileSync(f);
const digest = b => createHash('sha256').update(b).digest('hex');
const base = process.cwd();
const M = await import(base+'/tools/mix.mjs');
const {renderMix,truePeakDb} = await import(base+'/tools/lib/mixer.mjs');
const {config} = await import(base+'/tools/lib/cli.mjs');
const cfg=config(), mix=cfg.mix;
const raw=file('out/work/takes/preview01.wholehand.take.json');
assert.equal(digest(raw),'e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80');
const rec=file('out/work/mix/preview01.wholehand.mix.wav.record.json');
assert.equal(digest(rec),'02b8f41da572f5f2ebb47312ff91ab238e856c798f90329cf9782a387b37abe1');
const take=JSON.parse(raw), receipt=JSON.parse(rec), log=M.soundLogOf(take);
const head=M.listenerOf(take,cfg), bedIds=M.bedIdsOf(), manifest=M.readManifest();
const start=2800, end=3330, lineTick=2986, tickHz=take.clock.tickHz;
assert.equal(tickHz,60);
const events=log.filter(r=>r.tick<end && (r.tick>=start ||
 ['bed.room_tone','bed.fan_motor','bed.neon','bed.street'].includes(r.id)))
 .map(r=>({...r,tick:r.tick-start}));
const decoded=new Map(), cache=new Map();
const key=r=>[r.kind,r.id,r.take].join('|');
function load(r){
 const k=key(r);
 if(!cache.has(k)){
   const input=M.mixerInputOf(r,cfg,{base,manifest,shipped:true,decoded});
   assert.equal(input.road.road,'shipped');
   const hash=digest(file(input.c.file));
   if(receipt.used[k]) assert.equal(hash,receipt.used[k].sha256);
   else console.log('additional',k,input.c.file.slice(base.length),hash);
   cache.set(k,input);
 }
 return cache.get(k).samples;
}
const args={ticks:end-start,tickHz,mix,load,listener:t=>head(t+start),bedIds,reverb:true,
 noPlace:'page', aboveDb:M.tapeAboveRadioDbOf,...M.roomArgsOf(mix),
 referenceDistanceM:M.referenceDistanceM,classOfRow:M.classOf,fallsWithDistance:M.fallsWithDistance,
 speakerBand:M.speakerBand,listed:r=>cache.get(key(r))?.c?.listed??null,gainOf:M.gainDbOf,
 duck:M.duckFor(mix,bedIds,false,cfg.music.tape.id),...M.leastFadeArgs()};
const cases=[
 ['pair',['coins.break','coins.scatter'],'table',[0,.74,0],[.18199173210656422,.752,.5481750443856451],1],
 ['slap',['hit.slap'],'Vince',[-.39999999999999997,.74,0],[-.6393677411245768,1.2921406957107275,-.01572052852834016],-1]
];
assert(!log.some(r=>cases.some(c=>c[1].includes(r.id))));
const f=x=>Number(x.toFixed(3));
function measure(label,extra){
 const out=renderMix({...args,events:events.concat(extra).sort((a,b)=>a.tick-b.tick)});
 const s=out.stats, line=s.lines.find(l=>l.id==='G4.21');
 const hits=out.played.filter(r=>extra.some(e=>e.id===r.id));
 assert.equal(hits.length,extra.length); assert.equal(s.skipped,0);
 const tp=[out.left,out.right].map(x=>truePeakDb([x.subarray((lineTick-start)*800,(3256-start)*800)]));
 const gain=20*Math.log10(out.programGain);
 const raw=tp.map(x=>f(x-gain));
 const impact=[out.left,out.right].map(x=>f(truePeakDb([x.subarray((lineTick-start)*800,(lineTick-start+30)*800)])-gain));
 console.log(JSON.stringify({label,n:s.played,added:hits.map(h=>[h.id,h.distanceM,h.gain,h.fileGainDb,h.turnedUnderAVoice]),
 impact,rawLR:raw,atRgainLR:raw.map(v=>f(v+receipt.stats.programGainDb)),normalLR:tp.map(f),
 before:s.beforeProgram,gain:s.programGainDb,held:s.heldByPeak,after:[s.lufs,s.truePeakDb],
 line:line.overRestDb,plain:line.overPlainDb,blocks:line.blocksAtOrOver,total:line.blocks,low:line.lowestBlock}));
}
console.log('event count',events.length,'R gain',receipt.stats.programGainDb,'heads',head(lineTick),head(lineTick+5));
measure('control',[]);
for(const [label,ids,source,old,point,side] of cases) for(const offset of [0,5]){
 const t=lineTick+offset, [x,y,z]=head(t);
 for(const [position,at] of Object.entries({old,point,bound:[x+side*.5,y,z]})){
  measure([label,offset,position].join(':'),ids.map(id=>({tick:t-start,action:'play',id,kind:'sound',
   at,source,gain:1,take:0,rate:1,loop:false,key:null,offsetTicks:0,fadeTicks:0})));
 }
}
console.log('shipped inputs',cache.size,'peakRSSKiB',process.resourceUsage().maxRSS);
