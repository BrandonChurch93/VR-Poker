// From a code checkout: node --import tsx /path/to/trace.mjs rough 1987
// The optional fourth argument "partial" deliberately omits Sal's giver.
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
const { seatMen } = await load("tests/men.reach.helpers.ts");
const { registerSalHandSteps } = await load("src/scenes/sal/built/handsteps.ts");
const { stepsOnMove, drawnOnMove } = await load("src/scenes/table/onmove.ts");
const { kindOf } = await load("src/scenes/table/kinds.ts");
const { halfOf, tipped } = await load("src/scenes/table/things.ts");
const { clearThrough, overlap, propContact } = await load("tests/pot-flight/geometry.ts");
const tier = process.argv[2], seed = Number(process.argv[3]), partial = process.argv[4] === "partial";
const vince = seed === 1987, who = vince ? "Vince" : "Donnie";
const ids = vince ? ["stack.Sal.12", "stack.Vince.13", "stack.Vince.12", "stack.Donnie.11", "stack.You.8", "stack.You.11"] : ["stack.Vince.14"];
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
const hashes = Object.fromEntries(["game","physical","visible","beforeRelease","afterRelease","landings","wrist"].map(k=>[k,createHash("sha256")]));
const push=(k,value)=>hashes[k].update(JSON.stringify(value)+"\n");
const issues = { held:[], inside:[], outside:[], props:[], stackSweep:[], propSweep:[] };
let previous = new Map(), release, since, lands = {}, steps=0, first=0, samples=0, stackIntervals=0, propIntervals=0;
let crossing;
await readTheList();
const seat = partial ? await seatMen(tier) : await seatThree(tier);
const off = partial ? null : registerSalHandSteps(seat.men.Sal,config);
try {
  const {engine}=startNight({preset:"night.first",mode:"capture",seed,autoplay:true}), w=engine.world;
  while(!w.game.over) {
    engine.step(1);
    const t=w.tick, list=w.things.list;
    if(w.game.happenings.length) push("game",[t,w.game.happenings]);
    if(!since){
      const top=list.find(o=>o.id===ids[0] && o.data.mvSeat===who && o.data.mvKind===(vince?"raise":"ante") && o.data.mvSince && o.data.mvOf===ids.length);
      if(!top||!stepsOnMove(list,top)) continue;
      if(!vince && !list.some(o=>o.id==="stack.Vince.29" && o.where==="table")) continue;
      const pieces = list.filter(o=>o.kind==="stack" && o.data.mvSeat===who && o.data.mvSince===top.data.mvSince).sort((a,b)=>a.data.mvNth-b.data.mvNth);
      if(pieces.length!==ids.length || pieces.some((o,i)=>o.id!==ids[i])) continue;
      since=top.data.mvSince;
      release=stepsOnMove(list,top).steps.letGo;
    }
    const frame=new Map();
    const man=seat.men[who];
    man.drawAt(w,t);
    man.root.updateMatrixWorld(true);
    push("wrist",[t,man.root.getObjectByName("hand_R").matrixWorld.elements]);
    push("physical",[t,w.game,list.filter(o=>o.kind==="stack" || o.kind==="roll")]);
    for(const o of list){
      if(o.where==="away")continue;
      const d=drawnOnMove(w,o,t);
      if(d?.hidden || !d && o.where==="man")continue;
      const p=d?.p??o.p, q=d?.q??o.q;
      const b={id:o.id,center:new THREE.Vector3(...p),turn:new THREE.Quaternion(...q)};
      frame.set(o.id,b);
      if(!vince && o.id==="stack.Vince.29" && t>=release && o.data.mvSeat==="Sal" && o.data.mvSince>since)
        crossing=[t,o.data.mvSince,d?.part??o.where,p];
      if(!ids.includes(o.id))continue;
      const last=previous.get(o.id);
      if(last) {
        const s=last.center.distanceTo(b.center);
        steps=Math.max(steps,s);
        if(t===release+1)first=Math.max(first,s);
      }
      if(t<=release) push("beforeRelease",[t,o.id,d]);
      else if(!d || d.part==="landed") {
        lands[o.id]??=t;
        push("landings",[t,o.id,p,q]);
      } else push("afterRelease",[t,o.id,p,q]);
    }
    push("visible",[t,[...frame.keys()]]);
    for(const [i,id] of ids.entries()) {
      const a=frame.get(id);
      if(!a)throw Error("Missing "+id+" "+t);
      for(const o of list){
        const b=frame.get(o.id), j=ids.indexOf(o.id);
        if(!b || j>=i || t<release && j<0) continue;
        const tag=[t,id,o.id];
        if(o.kind==="stack"){
          if(overlap(a,b))issues[t<=release?"held":j<0?"outside":"inside"].push(tag);
          if(t>release && previous.has(o.id)){
            stackIntervals++;
            if(!clearThrough(previous.get(id),previous.get(o.id),a,b))issues.stackSweep.push(tag);
          }
        } else {
          if(propContact(a,b,o))issues.props.push(tag);
          if(t>release && previous.has(o.id)){
            propIntervals++;
            if(!clearProp(previous.get(id),previous.get(o.id),a,b,o))issues.propSweep.push(tag);
          }
        }
      }
    }
    previous=frame;
    samples++;
    if(Object.keys(lands).length===ids.length)break;
  }
  if(Object.keys(lands).length!==ids.length)throw Error("Missing payment or landing");
  console.log(JSON.stringify({tier,seed,partial,since,release,lands,crossing,steps,first,samples,stackIntervals,propIntervals,
    issues:Object.fromEntries(Object.entries(issues).map(([k,v])=>[k,[v.length,v.slice(0,3)]])),
    hashes:Object.fromEntries(Object.entries(hashes).map(([k,v])=>[k,v.digest("hex")]))}));
}finally{off?.();seat.leave();}
