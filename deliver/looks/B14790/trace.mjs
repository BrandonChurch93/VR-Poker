// From each clean code checkout: node --import tsx /path/to/trace.mjs rough /path/to/payment-geometry.ts
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const THREE = createRequire(resolve("package.json"))("three");
const load = path => import(pathToFileURL(resolve(path)));
const { startNight } = await load("src/capture/worldtake.ts");
const { config } = await load("src/core/config.ts");
const { readTheList } = await load("src/sound/testing/listread.ts");
const { seatThree } = await load("src/scenes/men/nightwrists.tool.ts");
const { registerSalHandSteps } = await load("src/scenes/sal/built/handsteps.ts");
const { stepsOnMove, drawnOnMove } = await load("src/scenes/table/onmove.ts");
const { kindOf } = await load("src/scenes/table/kinds.ts");
const { halfOf, tipped } = await load("src/scenes/table/things.ts");

const { clearThrough, overlap, propContact } = await load(process.argv[3]);
const { landingTickOf } = await load("src/scenes/table/handsteps.ts");
const tier=process.argv[2];
const [width,height,depth] = kindOf("stack").size;
// Unchanged flat props: separate on height or bound horizontal travel by
// centre motion and maximum corner arc. Recursive subdivision supplies
// a conservative test, with a failure meaning not certified.
function clearProp(a,b,c,d,o,k=10) {
  const y = a.center.y-b.center.y, z = c.center.y-d.center.y, h = height/2+halfOf(o)-1e-9;
  if (Math.min(y,z)>=h || Math.max(y,z)<=-h) return true;
  const {size,shape} = kindOf(o.kind);
  const round = shape==="disc" || tipped(o);
  const R = tipped(o) ? Math.hypot(size[1],size[2])/2 : size[0]/2;
  const travel = a.center.clone().sub(b.center).distanceTo(c.center.clone().sub(d.center))
    + Math.hypot(width,depth)/2*a.turn.angleTo(c.turn)
    + (round ? 0 : Math.hypot(size[0],size[2])/2*b.turn.angleTo(d.turn));
  if(round){
    const p=b.center.clone().sub(a.center).applyQuaternion(a.turn.clone().invert());
    if(Math.hypot(Math.max(0,Math.abs(p.x)-width/2),Math.max(0,Math.abs(p.z)-depth/2))>R+travel) return true;
  } else {
    const axes = [a,b].map(q => [new THREE.Vector3(1,0,0).applyQuaternion(q.turn),new THREE.Vector3(0,0,1).applyQuaternion(q.turn)]);
    for(const v of axes.flat()) {
      const sum = axes.reduce((s,[x,z],i)=>s+(Math.abs(x.dot(v))*(i?size[0]:width)+Math.abs(z.dot(v))*(i?size[2]:depth))/2,travel);
      if(Math.abs(a.center.dot(v)-b.center.dot(v))>sum) return true;
    }
  }
  if(!k) return false;
  const mid = (x,y) => ({ center:x.center.clone().lerp(y.center,.5), turn:x.turn.clone().slerp(y.turn,.5) });
  const m=mid(a,c), n=mid(b,d);
  return clearProp(a,b,m,n,o,k-1) && clearProp(m,n,c,d,o,k-1);
}

const pairs=[["stack.Donnie.6","stack.Sal.14"],["stack.You.12","stack.Donnie.12"],["stack.Donnie.39","stack.Sal.1"],["stack.Sal.5","stack.Sal.13"]];
const sums=Object.fromEntries(["game","world","before","after","land","visible","wrist"].map(k=>[k,createHash("sha256")]));
const add=(k,v)=>sums[k].update(JSON.stringify(v)+"\n");
await readTheList();
const seat=await seatThree(tier), off=registerSalHandSteps(seat.men.Sal,config);
try {
  const {engine}=startNight({preset:"night.first",seed:93,mode:"capture",autoplay:true});
  let event,prev,idx=0;
  const records=[];
  while(!engine.world.game.over && idx<pairs.length){
    const w=engine.step(1), t=w.tick, list=w.things.list, ids=pairs[idx];
    if(w.game.happenings.length)add("game",[t,w.game.happenings]);
    if(!event){
      const first=list.find(o=>o.id===ids[0] && o.data.mvSeat==="Vince" && o.data.mvKind==="call" && o.data.mvOf===2 && o.data.mvNth===0);
      if(!first || !list.some(o=>o.id===ids[1]&&o.data.mvSeat==="Vince"&&o.data.mvSince===first.data.mvSince&&o.data.mvNth===1))continue;
      const ons=ids.map(id=>stepsOnMove(list,list.find(o=>o.id===id)));
      if(ons.some(o=>!o || o.alone))continue;
      event={hand:w.game.view?.handNumber,ids,since:first.data.mvSince,touch:ons.map(o=>o.steps.touch),release:ons[0].steps.letGo,
        cuts:ons.map(o=>o.move.cutAt),from:ons.map(o=>o.move.from),to:ons.map(o=>o.move.to),
        end:ons.map(o=>landingTickOf(o.move,o.steps,config.clock.tickHz)),landed:{},held:[],post:[],sweeps:[],outside:[],props:[],outsideSweep:[],propSweep:[],path:[],max:0};
      prev=new Map();
    }
    const man=seat.men.Vince;
    man.drawAt(w,t);man.root.updateMatrixWorld(true);
    add("wrist",[t,man.root.getObjectByName("hand_R").matrixWorld.elements]);
    add("world",[t,w.game,list.filter(o=>o.kind==="stack"||o.kind==="roll")]);
    const now=new Map();
    for(const o of list){
      if(o.where==="away")continue;
      const d=drawnOnMove(w,o,t);
      if(d?.hidden || !d&&o.where==="man")continue;
      const p=d?.p??o.p,q=d?.q??o.q;
      const a={id:o.id,center:new THREE.Vector3(...p),turn:new THREE.Quaternion(...q)};
      now.set(o.id,a);
      if(!ids.includes(o.id))continue;
      const land=t>event.release&&(!d||d.part==="landed");
      if(land)event.landed[o.id]??=t;
      if(prev.has(o.id))event.max=Math.max(event.max,a.center.distanceTo(prev.get(o.id).center));
      add(t<=event.release?"before":land?"land":"after",[t,o.id,p,q,d?.part]);
    }
    add("visible",[t,[...now.keys()]]);
    const [a,b]=ids.map(id=>now.get(id));
    if(t>=event.release-1)event.path.push([t,...[a,b].map(v=>v.center.toArray().map(n=>Math.round(n*100000)/100))]);
    if(overlap(a,b))event[t<=event.release?"held":"post"].push(t);
    if(t>event.release){
      if(!clearThrough(prev.get(a.id),prev.get(b.id),a,b))event.sweeps.push(t);
      for(const x of [a,b])for(const o of list){
        const y=now.get(o.id);
        if(!y||ids.includes(o.id))continue;
        const stack=o.kind==="stack", tag=[t,x.id,o.id];
        if(stack?overlap(x,y):propContact(x,y,o))event[stack?"outside":"props"].push(tag);
        if(prev.has(o.id)&&!(stack?clearThrough:clearProp)(prev.get(x.id),prev.get(o.id),x,y,...(stack?[]:[o])))event[stack?"outsideSweep":"propSweep"].push(tag);
      }
    }
    prev=now;
    if(t>=Math.max(...event.end)){
      console.log(JSON.stringify({tier,hand:event.hand,release:event.release,held:event.held,post:event.post,sweeps:event.sweeps,outside:event.outside,props:event.props}));
      records.push(event);event=undefined;idx++;
    }
  }
  if(idx!==4)throw Error("Witnesses found: "+idx);
  const hashes=Object.fromEntries(Object.entries(sums).map(([k,v])=>[k,v.digest("hex")]));
  console.log(JSON.stringify(hashes));
  const {writeFileSync}=await import("node:fs");
  const {execFileSync}=await import("node:child_process");
  const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
  writeFileSync(new URL(commit.slice(0,9)+"-"+tier+".json",import.meta.url),JSON.stringify({commit,tier,seed:93,records,hashes},null,2)+"\n",{flag:"wx"});
}finally{off();seat.leave()}
