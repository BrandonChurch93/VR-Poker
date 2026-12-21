// Offline arithmetic only. No application imports and no control of the visit.
import {readFileSync,writeFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {tsImport} from "tsx/esm/api";
import {Box3,Quaternion,Vector3} from "three";
const {measure}=await tsImport("./separation.ts",import.meta.url);
const dir=new URL("./",import.meta.url);
const read=name=>readFileSync(new URL(name,dir));
const raw=JSON.parse(read("trail.json"));
const mesh=new Map(gunzipSync(read("geometry.ndjson.gz")).toString().trim().split("\n")
  .map(s=>{const row=JSON.parse(s);return [row.tick,row];}));
const mm=(a,b)=>a&&b?1000*Math.hypot(...a.map((x,i)=>x-b[i])):null;
const ranges=(xs,get)=>{
  const out=[];
  for(const x of xs){
    const value=get(x)??null,prev=out.at(-1);
    if(prev&&prev.end+1===x.tick&&JSON.stringify(prev.value)===JSON.stringify(value))prev.end=x.tick;
    else out.push({start:x.tick,end:x.tick,value});
  }
  return out;
};
const digest=[];
for(const id of [...new Set(raw.map(r=>r.id))]){
  const rows=raw.filter(r=>r.id===id);
  const held=rows.filter(r=>r.held), first=held[0], hit=mesh.get(first?.tick-1);
  const ref=hit?.dart;
  // The private moving part goes invisible when the static batch takes it.
  // Check the last independent mesh in held coordinates. The model's
  // barrel runs on +Z; the bottom of the rolled fins is -6 mm.
  // props3d.ts:1178, dartlay.ts, draw3d.ts:2478-2493, kinds.ts:64.
  let bounds=null;
  if(ref?.verts.length){
    const inv=new Quaternion(...first.held.q).invert(),p=new Vector3(...first.held.from);
    const box=new Box3().setFromPoints(ref.verts.map(([,x,y,z])=>
      new Vector3(x,y,z).sub(p).applyQuaternion(inv).multiplyScalar(1000)));
    const half=(11+0.7*140/97)/Math.sqrt(2);
    const expected=[-half,-6,-70,half,2*half-6,70],actual=[...box.min.toArray(),...box.max.toArray()];
    bounds={expected,actual,maxErrorMm:Math.max(...actual.map((x,i)=>Math.abs(x-expected[i])))};
  }
  const heldRows=held.map(r=>{
    const live=mesh.get(r.tick);
    const same=bounds?.maxErrorMm<0.001&&hit.id===id&&
      JSON.stringify(first.held.q)===JSON.stringify(r.held.q)&&
      mm(hit.centre,r.held.from)===0&&mm(live?.centre,r.held.from)===0;
    const estimated=same&&live?.hand?.faces?.length?measure({hand:live.hand,dart:ref}):null;
    return {tick:r.tick,image:r.image,holderMm:mm(live?.centre,r.held.from),
      wristMm:mm(live?.bones.hand_R,r.held.from),indexMm:mm(live?.bones.index_3_R,r.held.from),
      thumbMm:mm(live?.bones.thumb_3_R,r.held.from),direct:r.gap,estimated};
  });
  const vince=r=>{const s=r.Vince;return {action:s.action,args:s.args,busyUntil:s.busyUntil,
    queue:s.queue,awaits:s.awaits,inbox:s.inbox,gesture:s.gesture??null,
    carried:s.carried,replies:s.replies?.waiting??null,catchMotion:s.catchMotion??null,
    handback:s.handback??null,replacingPick:s.replacingPick??null};};
  const events=rows.flatMap(r=>r.events);
  const stuck=rows.find(r=>r.stuck)?.stuck;
  const palm=events.find(e=>e.id==="catch.palm"),board=events.find(e=>e.id==="darts.board");
  digest.push({id,samples:rows.length,begin:rows[0].tick,end:rows.at(-1).tick,
    irregular:rows.filter((r,i)=>r.tick!==rows[0].tick+i||r.image!==r.tick+1||
      r.stepped!==r.image||r.drawn?.image!==r.image||mesh.get(r.tick)?.id!==id).map(r=>r.tick),
    approach:ranges(rows,r=>r.approach&&[r.approach.phase,r.approach.share]),
    vince:ranges(rows,vince),directFaces:ranges(rows,r=>r.gap?.dartFaces),
    events,held:first?.held,stuck,palmMm:mm(palm?.at,first?.held.from),
    fromMm:mm(stuck?.from,first?.held.from),boardMm:mm(board?.at,stuck?.p),
    referenceTick:hit?.tick,bounds,heldRows});
}
writeFileSync(new URL("digest.json",dir),JSON.stringify(digest,null,2)+"\n",{flag:"wx"});
