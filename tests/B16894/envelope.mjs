// Numerical mixer units, not a live grant. Observe the actual voice room
// input before normalization and compare its post-stop samples with an
// independently mixed replacement. Never write audio to disk.
import { renderMix, truePeakDb, RATE, OWN } from "../../tools/lib/mixer.mjs";
import { roomArgsOf } from "../../tools/mix.mjs";
import { fromSrc } from "../../tools/lib/src.mjs";
const {TUNING}=await fromSrc("sound","tuning.ts");

const hz=60, hop=RATE/hz, start=3, origin=start*hop, ticks=240;
const edge=Math.round(OWN.edgeFadeSeconds*RATE);
const peak = a=>a.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
const row = (id,tick,key)=>({id,tick,key,action:"play",kind:"line",take:0,gain:1,loop:false,
  rate:1,fadeTicks:0,offsetTicks:0,at:[0,1,-.6],source:null});

export function measureEnvelope({id,man,pcm,level,mix,pieces,gainDbOf,readLine,windows}) {
  const room=roomArgsOf(mix).room;
  const target=row(id,start,"gesture:"+man);
  const render=(privateVoice,events=[])=>{
    let feed,wet;
    const out=renderMix({ticks,tickHz:hz,mix,gainOf:gainDbOf,events,referenceDistanceM:TUNING.pannerRefDistanceM,
      gestures:privateVoice?[privateVoice]:[],listed:r=>pieces[r.id].pieces[0],
      load:r=>r.id===id?pcm:readLine(r.id),room:{ears:room.ears,fold(samples,ears) {
        const result=room.fold(samples,ears);
        if (!feed) { feed=samples.slice(); wet=result; }
        return result;
      }}});
    return {feed,wet,plays:out.played.map(p=>p.id),program:truePeakDb([out.left,out.right])};
  };
  const run=(age,reply)=>{
    const endTick=age==null?null:start+age;
    const releaseFrames=reply?Math.round(.005*RATE):0;
    const events=reply?[row(reply,endTick,"line:replacement")]:[];
    const control=reply?render(null,events):null;
    const main=render({row:target,startTick:start,endTick,releaseFrames,fadeOutTicks:0,
      changes:[{tick:start,at:target.at,gain:1}]},events);
    const end=age==null?pcm.length:Math.min(age*hop,pcm.length);
    const tail=Math.min(releaseFrames,pcm.length-end);
    const deadline=origin+end+tail;
    let spill=0,early=0,error=0,wetAfter=0,top=0;
    for(let n=0;n<main.feed.length;n++) {
      const diff=main.feed[n]-(control?.feed[n]??0), i=n-origin;
      if(n<origin) early=Math.max(early,Math.abs(diff));
      if(n>=deadline) {
        spill=Math.max(spill,Math.abs(diff));
        for(const ear of ["left","right"]) wetAfter=Math.max(wetAfter,Math.abs(main.wet[ear][n]-(control?.wet[ear][n]??0)));
      }
      const fall=age==null?Math.min(1,(pcm.length-i)/edge):i<end?1:tail?(end+tail-i)/tail:0;
      const expected=i<0||n>=deadline?0:pcm[i]*level*Math.min(1,i/edge)*fall;
      error=Math.max(error,Math.abs(diff-expected));
      top=Math.max(top,Math.abs(diff));
    }
    const replacementOk=!reply || (control.plays.length===1 && control.plays[0]===reply &&
      peak(control.feed)>0 && main.plays.includes(reply));
    const ok=error<1e-5 && !early && !spill && replacementOk && top>0 &&
      main.plays.filter(key=>key===id).length===1 && main.program<=mix.truePeakMaxDb;
    return {age,reply,tail,spill,early,error,wetAfter,top,program:main.program,replacementOk,ok};
  };
  // The regular line is an isolated stress input, not a claim that every
  // gesture meets it in the game. Observed competitions are added separately.
  const checks=[run(null,null),run(12,"A6.54"),run(8,null)];
  for (const w of windows) {
    const line=w.reason.startsWith("clock:")?null:w.reason;
    if(w.window*hop<pcm.length && !checks.some(r=>r.age===w.window && r.reply===line)) checks.push(run(w.window,line));
  }
  return checks;
}
