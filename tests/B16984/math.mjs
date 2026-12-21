// Pure measurement. No audio context or constructed sample stream.
export const markers=[[0,19680],[34080,17280],[65760,15840]];
// B16978 controller observations and transport fixtures, ticks at 60 Hz.
export const runs={
  controller:[[1102,0],[1356,1],[1371,2]],
  stopBefore:[[0,0,18],[18,1,24]],
  stopBoth:[[0,0,18],[18,1,34],[33,2,34]],
  leave:[[0,0,18],[18,1,24,2400]],
  reload:[[0,0,18],[18,1,24],[24,0,27],[27,1],[42,2]],
};
export function plan(rows){
  return rows.map(([tick,id,stop,ramp=96])=>{
    const start=(tick-rows[0][0])*800,[offset,length]=markers[id];
    const release=stop===undefined?Infinity:(stop-rows[0][0])*800;
    return {id,start,offset,length,release,ramp,end:Math.min(start+length,release+ramp)};
  });
}
const db=p=>20*Math.log10(p);
const span=a=>Math.max(...a)-Math.min(...a);
function peak(from,to,get){
  let p=0,pos=-1;
  for(let n=from;n<to;n++){
    const y=Math.abs(get(n));
    if(!Number.isFinite(y))throw Error("invalid sample");
    if(y>p){p=y;pos=n;}
  }
  if(pos<0)throw Error("empty window");
  return {db:db(p),pos};
}
function corr(a,b,from,length,lag=0){
  let xy=0,xx=0,yy=0;
  for(let n=Math.max(0,-lag);n<Math.min(length,length-lag);n++){
    const x=a[from+n],y=b[from+n+lag];
    xy+=x*y;xx+=x*x;yy+=y*y;
  }
  return xy/Math.sqrt(xx*yy);
}
function channels([l,r],ref,[from,count]){
  const zero=corr(l,r,from,count);
  let lag=0,best=zero;
  for(let i=-96;i<=96;i++){
    const c=corr(l,r,from,count,i);
    if(c>best){best=c;lag=i;}
  }
  const fold=peak(from,from+count,n=>Math.fround((l[n]+r[n])/2));
  const at=fold.pos;
  return {zero,best,lag,pcmL:corr(l,ref[0],from,count),pcmR:corr(r,ref[1],from,count),
    foldFrame:at,atL:l[at],atR:r[at],foldDb:fold.db};
}
function sample(voices,get,n){
  let sum=0;
  for(const v of voices)if(v.start<=n && n<v.end){
    const g=n<v.release?1:1-(n-v.release)/v.ramp;
    sum+=get(v.offset+n-v.start)*g;
  }
  return sum;
}
export function measure(pair,ref){
  if(pair.length!==2 || pair.some(x=>x.length!==81600))throw Error("unexpected channel count or length");
  const [l,r]=pair;
  const views=[n=>l[n],n=>r[n],n=>Math.fround((l[n]+r[n])/2)];
  const voices=plan(runs.controller);
  const byView=views.map(get=>{
    const isolated=markers.map(([o,m])=>peak(o,o+m,get).db);
    const moved=voices.map(v=>peak(v.start,v.end,n=>sample([v],get,n)).db);
    const mix=n=>sample(voices,get,n);
    // Do not attribute T3's attack to T2. Also report why raw overlapping
    // measurements can double-count the same sample.
    const onset=voices.map((v,i)=>peak(v.start,Math.min(v.end,voices[i+1]?.start??Infinity),mix));
    const inclusive=voices.map(v=>peak(v.start,v.end,mix));
    return {isolated,spread:span(isolated),margin:3-span(isolated),
      delta:Math.max(...moved.map((p,i)=>Math.abs(p-isolated[i]))),
      onset,onsetSpread:span(onset.map(p=>p.db)),inclusive,inclusiveSpread:span(inclusive.map(p=>p.db))};
  });
  const cuts={};
  for(const [key,rows] of Object.entries(runs)){
    const list=plan(rows),end=Math.max(...list.map(v=>v.end));
    const retiring=list.filter(v=>v.release<v.end);
    const residual=views.map(get=>Math.max(0,...retiring.map(v=>
      Math.abs(sample([v],get,v.end)))));
    cuts[key]={end,residual,lastGain:retiring.map(v=>1-(v.end-1-v.release)/v.ramp)};
  }
  return {byView,diag:markers.map(m=>channels(pair,ref,m)),cuts};
}
