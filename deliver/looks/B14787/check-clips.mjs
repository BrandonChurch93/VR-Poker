// Run with node --import tsx from the red checkout 75051c3d4. Query
// the original pure giver; no game, scripted action or state mutation.
import {resolve} from "node:path";
const get = path => import(resolve("src",path+".ts"));
const {seatThree}=await get("scenes/men/nightwrists.tool");
const {pileSpots}=await get("scenes/table/layout");
const {PUSH_STEPS}=await get("scenes/men/reach");
for(const tier of ["rough","film"]){
  const s=await seatThree(tier),r=s.reaches.Donnie;
  const [x,z]=pileSpots("Donnie")[2].at;
  let minX=1,minR=1,minD=1,n=0;
  for(const name of r.clips){
    const [u,v]=PUSH_STEPS[name][0];
    if(v-u<6)throw Error("short");
    for(const radius of [0,.003,.045])for(let i=0;i<(radius?36:1);i++)for(let layer=0;layer<=40;layer++){
      const a=i*Math.PI/18;
      const from=[x+radius*Math.cos(a),.755+layer*.006,z+radius*Math.sin(a)];
      const kind=name.includes("bet")?"bet":name.includes("call")?"call":"raise";
      const step=r.giver({seat:"Donnie",thingKind:"stack",action:kind==="bet"?"push a bet":kind,
        variant:Number(name.at(-1))-1,kind,of:1,nth:0,from,top:from,first:0,actionSince:0,to:[0,.743,0]});
      if(!step)throw Error(name);
      const p=step.holdAt(step.letGo),q=step.holdAt(step.touch);
      const tx=p[0]-q[0]+from[0],ty=p[1]-q[1]+from[1];
      minX=Math.min(minX,tx);
      minR=Math.min(minR,tx*tx+(ty-.761)**2-.094**2);
      minD=Math.min(minD,p[2]-q[2]-.058*.0315/Math.hypot(.051,.0315));
      n++;
    }
  }
  console.log({tier,minX,minR,minD,n});s.leave();
}
