// Compare identical world snapshots under different Sal draw histories.
import { Bone, SkinnedMesh, Vector3 } from "three";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { replay } from "./replay";

const {night}=await replay();
const frames=new Map<number,World>();
while(night.engine.world.tick<6340){
  night.engine.step(1);
  const w=night.engine.world;
  if((w.tick>=5320&&w.tick<=5406)||w.tick>=6204)frames.set(w.tick,structuredClone(w));
  for(const h of w.game.happenings)if(h.kind==="money_spent"&&h.what==="quarters")console.log(h);
}
const seq=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const keys=[5325,5326,5388,5395,5396,5404,5405,6209,6210,6240,6271,6272,6273,...seq(6278,6290)];
const cold=[6280,6289,6293,6294,6295,6296,6340];
function record(man:BuiltSal){
  const bones:Bone[]=[],hands:[SkinnedMesh,number][][]=[[],[]];
  man.root.traverse(m=>{
    if(m instanceof Bone)bones.push(m);
    if(!(m instanceof SkinnedMesh))return;
    const {skinIndex,skinWeight,position}=m.geometry.attributes;
    const side=m.skeleton.bones.map(b=>/^(hand|(?:thumb|index|middle|ring|little)_[123])_[LR]$/.test(b.name)?Number(b.name.endsWith("R")):-1);
    for(let i=0;i<position.count;i++){
      const sums=[0,0];
      for(let j=0;j<4;j++){
        const k=side[skinIndex.getComponent(i,j)];
        if(k>=0)sums[k]+=skinWeight.getComponent(i,j);
      }
      for(let k=0;k<2;k++)if(sums[k]>=0.25)hands[k].push([m,i]);
    }
  });
  return (t:number)=>{
    man.drawAt(frames.get(t)!,t);man.root.updateMatrixWorld(true);
    return {bones:bones.map(b=>({name:b.name,m:b.matrixWorld.clone()})),
      hands:hands.map(h=>h.map(([m,i])=>m.getVertexPosition(i,new Vector3()).applyMatrix4(m.matrixWorld)))};
  };
}
type Snap=ReturnType<ReturnType<typeof record>>;
const mm=(n:number)=>+(n*1000).toFixed(6);
for(const tier of ["rough","film"] as const){
  const fresh=async()=>{
    const man=await joinFromDisk(tier);
    seatSal(man,config);
    return {man,sample:record(man)};
  };
  const compare=(label:string,t:number,ref:Snap,test:Snap)=>{
    const changed=test.bones.flatMap(({name,m},i)=>{
      const base=ref.bones[i].m;
      if(m.equals(base))return [];
      const delta=new Vector3().setFromMatrixPosition(m).sub(new Vector3().setFromMatrixPosition(base));
      return [{name,dist:delta.length(),delta}];
    }).sort((a,b)=>b.dist-a.dist);
    const skin=test.hands.map((pts,k)=>Math.max(...pts.map((p,i)=>p.distanceTo(ref.hands[k][i]))));
    if(!changed.length&&!skin.some(Boolean))return 1;
    console.log(tier,label,t,"skinLR",skin.map(mm),"changed",changed.length,"peak",changed[0]?.name,mm(changed[0]?.dist??0),
      "wrist deltas",changed.filter(b=>/^hand_[LR]$/.test(b.name)).map(b=>b.name+":"+b.delta.toArray().map(mm).join(",")));
    return 0;
  };
  const a=await fresh(),b=await fresh();
  const saved=new Map<number,Snap>();
  const full=[...seq(5320,5406),...seq(6204,6290)];
  let exact=0;
  for(const t of full){
    const snap=a.sample(t);
    if(keys.includes(t))saved.set(t,snap);
    exact+=compare("play",t,snap,b.sample(t));
  }
  console.log(tier,"play",exact,full.length);
  exact=0;
  for(const t of [...keys].reverse())exact+=compare("reverse",t,saved.get(t)!,a.sample(t));
  console.log(tier,"reverse",exact,keys.length);
  if(tier==="rough"){
    for(const prior of [6271,6273,6279]){
      const trial=await fresh();
      trial.sample(prior);
      console.log(tier,"one prior",prior,"exact",compare("after-"+prior,6272,saved.get(6272)!,trial.sample(6272)));
      trial.man.dispose();
    }
  }
  a.man.dispose();b.man.dispose();
  const c=await fresh();
  const later=new Map<number,Snap>();
  for(const t of seq(6278,6340)){
    const snap=c.sample(t);
    if(t<=6296||t===6340)later.set(t,snap);
  }
  c.man.dispose();
  exact=0;
  for(const t of [6272,...seq(6279,6296),6340]){
    const d=await fresh();
    const ok=compare("cold",t,t===6272?saved.get(t)!:later.get(t)!,d.sample(t));
    if(cold.includes(t))exact+=ok;
    d.man.dispose();
  }
  console.log(tier,"cold seven",exact,cold.length);
}
