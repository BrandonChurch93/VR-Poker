import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {stress} from "./stress.mjs";

async function measure(){
  const ctx=new OfflineAudioContext(2,48000,48000);
  const report={ua:navigator.userAgent};
  const {runs,gains}=await (await fetch("./plan")).json();
  for(const codec of ["opus","mp3"]){
    const parts=[],peaks=[],tp=[],frames=[];
    for(let i=0;i<3;i++){
      const file="T"+(i+1)+(codec==="opus"?".ogg":".mp3");
      const b=await ctx.decodeAudioData(await (await fetch("./"+file)).arrayBuffer());
      if(b.numberOfChannels!==2 || b.sampleRate!==48000)throw Error(file+" framing");
      frames.push(b.length);
      const l=b.getChannelData(0),r=b.getChannelData(1);
      const data=[l,r,l.map((v,j)=>(v+r[j])/2)];
      const s=ctx.createBufferSource(),g=ctx.createGain();
      s.buffer=b;g.gain.value=gains[i];s.connect(g);g.connect(ctx.destination);
      if(g.gain.value!==Math.fround(gains[i]))throw Error("gain precision");
      s.start(0,0,b.duration);s.disconnect();g.disconnect();
      parts.push({data,frames:b.length});
      const final=data.map(x=>x.map(v=>v*g.gain.value));
      const p=final.map(a=>20*Math.log10(a.reduce((m,n)=>Math.max(m,Math.abs(n)),0)));
      peaks.push([Math.max(p[0],p[1]),...p]);
      tp.push(truePeakDb(final));
    }
    const rows=stress(runs,parts,gains);
    const deltas=[0,1].map(i=>peaks[2].map((x,j)=>x-peaks[i][j]));
    report[codec]={frames,peaks,deltas,tp,cases:rows.length,
      peak:Math.max(...rows.flatMap(c=>c.tp??[]))};
  }
  return {...report,time:ctx.currentTime};
}
measure().then(r=>document.querySelector("pre").textContent=JSON.stringify(r))
  .catch(e=>document.querySelector("pre").textContent="ERROR "+e.message);
