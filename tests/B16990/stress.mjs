import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {tapeGain} from "../../src/sound/tape-window.ts";
// Only local neighborhoods around active boundaries are measured. Duration
// always comes from the slice. Evaluate each interval with 32-frame guards;
// do not concatenate outputs or use a limiter.
export function stress(runs,parts,gains){
  const result=[];
  for(const {name,voices} of runs){
    const edges=[...new Set(voices.flatMap(v=>[v.start,v.end]))].sort((a,b)=>a-b);
    let maxVoices=0,tp=-Infinity;
    for(let i=1;i<edges.length;i++){
      const start=edges[i-1],end=edges[i];
      const count=voices.filter(v=>v.start<=start && v.end>start).length;
      if(!count)continue;
      maxVoices=Math.max(maxVoices,count);
      const local=Array.from({length:3},()=>new Float32Array(end-start+64));
      for(const v of voices){
        const idx=Number(v.part[1])-1,part=parts[idx],scalar=Math.fround(gains[idx]);
        if(part.frames!==v.naturalEnd-v.start)throw Error("slice duration mismatch");
        for(let n=Math.max(start-32,v.start);n<Math.min(end+32,v.end);n++){
          const g=tapeGain(v,n)*scalar;
          for(let c=0;c<3;c++)local[c][n-start+32]+=part.data[c][n-v.start]*g;
        }
      }
      tp=Math.max(tp,truePeakDb(local));
    }
    result.push({name,maxVoices,tp:Number.isFinite(tp)?tp:null});
  }
  return result;
}
