// From the isolated tested checkout: node --import tsx /absolute/path/to/replay.mjs rough 3
// No timeline or state edits. Full registration; read the game every tick.
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { createRequire } from "node:module";
const { Vector3,Quaternion }=createRequire(resolve("package.json"))("three");
const get = name => import(resolve("src",name+".ts"));
const { seatThree }=await get("scenes/men/nightwrists.tool");
const { registerSalHandSteps }=await get("scenes/sal/built/handsteps");
const { reachDonnie }=await get("scenes/donnie/built/man");
const { config }=await get("core/config");
const { readTheList }=await get("sound/testing/listread");
const { startNight }=await get("capture/worldtake");
const { drawnOnMove,stepsOnMove }=await get("scenes/table/onmove");
const { landingTickOf }=await get("scenes/table/handsteps");
const { pileSpots }=await get("scenes/table/layout");
const { kindOf }=await get("scenes/table/kinds");
const { REACH }=await get("scenes/men/reach");
const { skinOf }=await import(resolve("tests/donnie-rail-clear/geometry.ts"));
const tier=process.argv[2]??"rough",seed=Number(process.argv[3]??3);
const seat=await seatThree(tier);
const off=registerSalHandSteps(seat.men.Sal,config);
await readTheList();
const { engine }=startNight({preset:"night.first",mode:"capture",seed,autoplay:true});
const w=engine.world,m=seat.men.Donnie,read=skinOf(m.root,true);
const clock=createHash("sha256"),game=createHash("sha256"),ordinary=createHash("sha256"),left=createHash("sha256");
const counts={clock:0,ordinary:0,left:0},rows=[],stamps=new Set();
const k=config.clock.tickHz/config.clock.puppetStepHz;
const [diameter,height]=kindOf("glass").size;
const [width,thick,depth]=kindOf("stack").size;
const piles=pileSpots("Donnie");
const add=(hash,...args)=>hash.update(JSON.stringify(args)+"\n");
const position=o=>drawnOnMove(w,o,w.tick)??o;
let prev,active,previousWrist;
while(!w.game.over){
  engine.step(1);
  const t=w.tick;
  add(game,t,w.game.view,w.game.happenings,w.game.over);
  const group=[];
  for (const o of w.things.list) {
    const d=o.data;
    if(o.kind!=="stack"||!(d.mvSince<=t&&t<=d.mvUntil))continue;
    const stamp=[d.mvSince,d.mvFirst,o.id].join("/");
    if (!stamps.has(stamp)) {
      const on=stepsOnMove(w.things.list,o);
      if(on){
        stamps.add(stamp);
        add(clock,t,o.id,d.mvSince,d.mvFirst,d.mvUntil,d.mvSeat,d.mvKind,on.steps.touch,on.steps.letGo,
          landingTickOf(on.move,on.steps,config.clock.tickHz),on.move.to);
        counts.clock++;
      }
    }
    if(d.mvSeat!=="Donnie"||d.spot!=="pot")continue;
    const pile=piles.findIndex(p=>Math.hypot(p.at[0]-d.mvFx,p.at[1]-d.mvFz)<=REACH.pileM);
    if(pile===2)group.push(o);
    else{
      const other=pile===3;
      add(other?left:ordinary,t,o.id,position(o).p,position(o).q);
      counts[other?"left":"ordinary"]++;
    }
  }
  if(!group.length)continue;
  const on=stepsOnMove(w.things.list,group[0]);
  if(!on||on.alone)continue;
  const {touch,letGo}=on.steps;
  m.drawAt(w,t);m.root.updateMatrixWorld(true);
  if(active?.touch!==touch){
    active={touch,letGo,ids:group.map(o=>o.id),hand:1,sweep:1,stackSkin:1,heldSkin:1,fresh:0,wrist:0,steps:[],contacts:[]};
    rows.push(active);prev=previousWrist=undefined;
  }
  const wrist=seat.bones.Donnie.R.getWorldPosition(new Vector3());
  if(previousWrist)active.wrist=Math.max(active.wrist,wrist.distanceTo(previousWrist));
  previousWrist=wrist;
  const verts=read(),glass=position(w.things.list.find(o=>o.id==="glass.Donnie"));
  const [x,y,z]=glass.p;
  const boxes=group.map(o=>{const p=position(o);return [new Vector3(...p.p),new Quaternion(...p.q).invert()]});
  let margin=1,cash=1,lift=0;
  for(const [i,v] of verts.entries()){
    const gap=Math.max(Math.abs(v.y-y)-height/2,Math.hypot(v.x-x,v.z-z)-diameter/2);
    margin=Math.min(margin,gap);
    if(prev){
      // Minimum distance over the part of the vertex chord within the glass's vertical slab.
      const a=prev[i],dx=v.x-a.x,dy=v.y-a.y,dz=v.z-a.z;
      let lo=0,hi=1;
      if(dy===0){ if(Math.abs(a.y-y)>height/2)lo=2; }
      else{
        const u=(y-height/2-a.y)/dy,b=(y+height/2-a.y)/dy;
        lo=Math.max(0,Math.min(u,b));hi=Math.min(1,Math.max(u,b));
      }
      if(lo<=hi){
        const u=Math.max(lo,Math.min(hi,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
        active.sweep=Math.min(active.sweep,Math.hypot(a.x+dx*u-x,a.z+dz*u-z)-diameter/2);
      }
    }
    for(const [c,q] of boxes){
      const p=v.clone().sub(c).applyQuaternion(q);
      cash=Math.min(cash,Math.max(Math.abs(p.x)-width/2,Math.abs(p.y)-thick/2,Math.abs(p.z)-depth/2));
      if(Math.abs(p.x)<width/2&&Math.abs(p.z)<depth/2)lift=Math.max(lift,thick/2-p.y);
    }
  }
  active.hand=Math.min(active.hand,margin);
  active.stackSkin=Math.min(active.stackSkin,cash);
  if(t>=touch&&t<=letGo)active.heldSkin=Math.min(active.heldSkin,cash);
  if((t-touch)%k===0)active.steps.push([t,margin,cash,...wrist.toArray(),...boxes[0][0].toArray()]);
  if(cash<0)active.contacts.push([t,cash,lift]);
  prev=verts;
  if(t===letGo){
    const fresh=await seatThree(tier,false);
    try{
      const actor=fresh.men.Donnie;
      if(!reachDonnie(actor,config))throw Error("no fresh reach");
      const sample=skinOf(actor.root,true);
      actor.drawAt(w,t);actor.root.updateMatrixWorld(true);
      const vs=sample();
      if(vs.length!==verts.length||!vs.length)throw Error("no matching vertices");
      active.fresh=vs.reduce((r,v,i)=>Math.max(r,v.distanceTo(verts[i])),0);
    }finally{fresh.leave()}
  }
}
off();seat.leave();
if (!counts.clock)throw Error("no stamp times");
console.log("NIGHT",JSON.stringify({tier,seed,end:w.tick,over:w.game.over,counts,game:game.digest("hex"),
 clock:clock.digest("hex"),ordinary:ordinary.digest("hex"),left:left.digest("hex"),rows}));
