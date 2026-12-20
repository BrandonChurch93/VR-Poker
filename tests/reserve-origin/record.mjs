// Run from the unmodified measured checkout, with tsx and that checkout's dependencies.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const load = path => import(pathToFileURL(resolve("src",path+".ts")));
const { Vector3: V, Quaternion: Q } = createRequire(resolve("package.json"))("three");
const {startNight}=await load("capture/worldtake");
const {config}=await load("core/config");
const {readTheList}=await load("sound/testing/listread");
const {seatThree}=await load("scenes/men/nightwrists.tool");
const {registerSalHandSteps}=await load("scenes/sal/built/handsteps");
const {hasGiver}=await load("scenes/table/handsteps");
const {stepsOnMove,drawnOnMove}=await load("scenes/table/onmove");
const {halfOf,tipped}=await load("scenes/table/things");
const {TABLE}=await load("scenes/table/layout");
const {REACH}=await load("scenes/men/reach");
const {kindOf}=await load("scenes/table/kinds");
const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const k=config.clock.tickHz/config.clock.puppetStepHz;
const [width,height,depth]=kindOf("stack").size;
// B14790 identities; no tick pin, no world replacement.
const pairs=[["stack.Donnie.6","stack.Sal.14"],["stack.You.12","stack.Donnie.12"],
  ["stack.Donnie.39","stack.Sal.1"],["stack.Sal.5","stack.Sal.13"]];
function fingertips(root) {
  const pads=[];
  root.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    const {skinIndex:i,skinWeight:w}=mesh.geometry.attributes;
    for(let n=0;n<i.count;n++){
      let j=0;
      for(let a=1;a<4;a++)if(w.getComponent(n,a)>w.getComponent(n,j))j=a;
      if(/^(thumb|index|middle|ring|little|pinky)_3_R$/.test(mesh.skeleton.bones[i.getComponent(n,j)].name))pads.push({mesh,n});
    }
  });
  const skeletons=new Set(pads.map(p=>p.mesh.skeleton));
  return ()=>{
    for(const s of skeletons)s.update();
    return pads.map(({mesh,n})=>mesh.getVertexPosition(n,new V()).applyMatrix4(mesh.matrixWorld));
  };
}
await readTheList();
for(const tier of ["rough","film"]){
  const seat=await seatThree(tier), off=registerSalHandSteps(seat.men.Sal,config);
  try{
    const registered=()=>["Sal","Vince","Donnie"].every(n=>hasGiver(n));
    if(!registered())throw Error("Missing giver");
    const man=seat.men.Vince,skin=fingertips(man.root);
    const {engine}=startNight({preset:"night.first",seed:93,mode:"capture",autoplay:true});
    const events=[],before=createHash("sha256");
    let event;
    while(!engine.world.game.over&&events.length<pairs.length){
      const w=engine.step(1),t=w.tick,list=w.things.list,ids=pairs[events.length];
      const group=ids.map(id=>list.find(o=>o.id===id));
      if(!event&&!group.every((o,i)=>o&&o.data.mvSeat==="Vince"&&o.data.mvOf===2&&o.data.mvKind==="call"&&o.data.mvNth===i&&o.data.mvSince===group[0].data.mvSince))continue;
      const ons=group.map(o=>stepsOnMove(list,o));
      if(!registered())throw Error("Missing giver");
      if(!event){
        if(!ons.every(on=>on&&!on.alone))continue;
        event={hand:w.game.view.handNumber,ids,since:group[0].data.mvSince,action:group[0].data.mvAction,
          from:ons.map(on=>on.move.from),to:ons.map(on=>on.move.to),touch:ons.map(on=>on.steps.touch),release:ons[0].steps.letGo,frames:[]};
      }
      if(ons.some((on,i)=>!on||on.alone||on.steps.touch!==event.touch[i]||on.steps.letGo!==event.release))throw Error("Changed schedule");
      man.drawAt(w,t);man.root.updateMatrixWorld(true);
      const wrist=man.root.getObjectByName("hand_R").getWorldPosition(new V()).toArray();
      const pose=o=>{
        const d=drawnOnMove(w,o,t);
        if(d?.hidden||(!d&&o.where==="man"))return null;
        return {id:o.id,p:d?.p??o.p,q:d?.q??o.q,part:d?.part};
      };
      const stacks=group.map(pose);
      for(const o of list)if(ids.includes(o.id)){
        const {p,q,part}=stacks[ids.indexOf(o.id)];
        before.update(JSON.stringify([t,o.id,p,q,part])+"\n");
      }
      const rolls=list.filter(o=>o.kind==="roll"&&o.where!=="away").flatMap(o=>{
        const p=pose(o);return !p?[]:[{...p,where:o.where,half:halfOf(o),tipped:tipped(o)}];
      });
      const row={t,stacks,rolls,wrist};
      if(t>=Math.max(...event.touch)){
        const pads=skin(),top=stacks[stacks[0].p[1]>=stacks[1].p[1]?0:1];
        const inv=new Q(...top.q).invert(),center=new V(...top.p);
        const over=pads.map(p=>p.clone().sub(center).applyQuaternion(inv)).filter(p=>Math.abs(p.x)<=width/2&&Math.abs(p.z)<=depth/2);
        if(!over.length)throw Error("no pad");
        row.gap=Math.min(...over.map(p=>p.y))-height/2;
        row.pad=stacks.map(s=>Math.min(...pads.map(p=>p.distanceTo(new V(...s.p)))));
        row.holds=ons.map(on=>on.steps.holdAt(t));
      }
      event.frames.push(structuredClone(row));
      if(t===event.release){
        console.log(tier,event.hand,event.frames.length,rolls.length);
        events.push(event);event=undefined;
      }
    }
    if(events.length!==4)throw Error("Missing groups");
    const record={commit,tier,k,registered:registered(),felt:TABLE.feltY,target:REACH.clearM,before:before.digest("hex"),events};
    writeFileSync(resolve(process.argv[2],tier+".json"),JSON.stringify(record)+"\n",{flag:"wx"});
  }finally{off();seat.leave()}
}
