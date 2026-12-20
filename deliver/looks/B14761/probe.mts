// B14761. Run externally with the checkout's tsx from a clean product root.
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
const [tier,output,mode] = process.argv.slice(2);
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
if(git("status","--porcelain")||!output||!["rough","film"].includes(tier))throw Error("clean checkout, tier and external output required");
const load=(f)=>import(resolve("src", f+".ts"));
const T=await import(resolve("node_modules/three/build/three.module.js"));
const {startNight}=await load("capture/worldtake");
const {config,clockNumbers}=await load("core/config");
const {scriptedHands}=await load("hands/sources/scripted");
const {tablePort}=await load("hands/table-port");
const {linePoseAt}=await load("scenes/men/lineplay");
const {knownNextTick}=await load("scenes/men/known");
const {seatThree,BAR_MM}=await load("scenes/men/nightwrists.tool");
const {moneyOf}=await load("scenes/table/money");
const {kindOf}=await load("scenes/table/kinds");
const {readTheList}=await load("sound/testing/listread");
const {buildTable,disposeTable}=await load("scenes/table/draw");
const {system}=await load("scenes/table/index");
const {parseGlb}=await load("scenes/sal/built/testing");
const {GLTFLoader}=await import(resolve("node_modules/three/examples/jsm/loaders/GLTFLoader.js"));
const list=(await readTheList()).said;
console.log(list);
const k=config.clock.tickHz/config.clock.puppetStepHz;
const pos=b=>b.getWorldPosition(new T.Vector3());
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const half=new T.Vector3(...kindOf("stack").size).multiplyScalar(.5);
const box=new T.Box3(half.clone().negate(),half);
const rig=await seatThree(tier,mode==="registered");
const scene=new T.Scene(),root=new T.Group();
scene.add(root);
globalThis.window={};
const original=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async url=>parseGlb(resolve("public/models/table/"+(url.includes("table_props.")?"table_props":"table")+"."+tier+".glb"));
await buildTable({scene,root,tier,camera:new T.PerspectiveCamera(),standIn(){}},{config,clock:clockNumbers()});
GLTFLoader.prototype.loadAsync=original;
function rows(group,id){
  const positions=[];
  group.traverseVisible(m=>{
    if(m.name==="every stack")for(let i=0;i<m.count;i++)if(m.userData.rows[i]===id)positions.push(Array.from(m.userData.place(i)).slice(12,15));
  });
  return positions;
}
function skinOf(body){
  const parts=[];
  body.root.traverseVisible(m=>{
    if(!m.isSkinnedMesh)return;
    const ids=m.geometry.attributes.skinIndex,weights=m.geometry.attributes.skinWeight;
    const points=[];
    for(let i=0;i<ids.count;i++){
      let j=0;
      for(let u=1;u<4;u++)if(weights.getComponent(i,u)>weights.getComponent(i,j))j=u;
      const name=m.skeleton.bones[ids.getComponent(i,j)].name;
      if(/^(hand|thumb|index|middle|ring|little|pinky)(_[0-9]+)?_R$/.test(name))points.push([i,name]);
    }
    if(points.length){
      const selected=new Set(points.map(p=>p[0])),faces=[],ix=m.geometry.index;
      for(let i=0;i<(ix?.count??ids.count);i+=3){
        const f=[i,i+1,i+2].map(j=>ix?ix.getX(j):j);
        if(f.some(j=>selected.has(j)))faces.push(f);
      }
      parts.push({m,points,faces,map:new Map([...new Set(faces.flat())].map(i=>[i,new T.Vector3()]))});
    }
  });
  return parts;
}
function skin(parts,c,inv){
  const gaps={},inside={};
  let intersectingFaces=0;
  for(const {m,points,faces,map} of parts){
    for(const [i,v] of map)m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).sub(c).applyQuaternion(inv);
    for(const [a,b,d] of faces)if(box.intersectsTriangle(new T.Triangle(map.get(a),map.get(b),map.get(d))))intersectingFaces++;
    for(const [i,name] of points){
    const v=map.get(i);
    const d=box.distanceToPoint(v)*1000;
    gaps[name]=Math.min(gaps[name]??Infinity,d);
    if(!d)inside[name]=(inside[name]??0)+1;
    }
  }
  return {gaps,inside,intersectingFaces};
}
function play(side,draw){
  const n=startNight({preset:"night.later",seed:1987,autoplay:true}),w=n.engine.world;
  const controls=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
  n.setSource({name:"scripted",gripBlend:1,at:(t,w)=>controls.at(t,w)});
  const man=side==="left"?"Vince":"Donnie",body=rig.men[man],wrist=rig.bones[man].R,pad=body.root.getObjectByName("index_3_R");
  const parts=draw?skinOf(body):[];
  const schedule=[],trace=[],ticks=[],props=new Set(),interruptions=[];
  let id="",first=-1,released=-1,taken=-1,landed=-1,firstReach=-1,firstLook=-1,moves=0,previous,worst=0,worstAt=-1,held=false,on,exit;
  for(let i=0;i<1700;i++){
    n.engine.step(1);
    const t=w.tick,v=w.game.view;
    if(!id&&v?.stage==="before_draw"&&v.potDollars>0&&w.things.list.filter(o=>o.kind==="card"&&o.owner==="You"&&o.asleep&&o.data.spot==="row"&&!o.data.path).length===5){
      const pile=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep&&!o.data.path);
      if(!pile.length)continue;
      first=t;id=pile.reduce((a,b)=>b.p[1]>a.p[1]?b:a).id;
      if(side)controls.add([{do:"take",hand:side,thing:id},{do:"toss",hand:side,toward:[side==="left"?-1.4:1.4,1.1]},{do:"rest",hand:side}]);
    }
    if(!id)continue;
    schedule.push([v?.stage,v?.potDollars,v?.seats.You.dollars,...[w.men.Sal,w.men.Vince,w.men.Donnie].map(a=>[a.action,a.actionSince,a.variant,a.lineId,a.busyUntil])]);
    if(!side)continue;
    const a=w.things.list.find(o=>o.id===id),s=w.men[man];
    if(a.heldBy===side)held=true;else if(held&&released<0)released=t;
    if(a.data.stackExit!=null)exit=a.data.stackExit;
    for(const e of w.things.happened)if(e.id===id&&e.what==="came_back"){taken=t;on=e.on}
    if(taken>0&&landed<0&&a.asleep&&a.where==="table"&&!a.heldBy&&!a.data.path)landed=t;
    if(!held||released<0||(landed>0&&t>landed+80))continue;
    const p=linePoseAt(w,man,t,k),c=new T.Vector3(...a.p),lookMm=1000*c.distanceTo(new T.Vector3(...s.lookPoint));
    if(p?.id==="handback"){
      if(firstReach<0)firstReach=t;
      moves++;
      if(s.action!=="idle"||s.lineId||s.gesture&&!s.gesture.done)interruptions.push(t);
      if(firstLook<0&&s.lookAt===id&&lookMm<10)firstLook=t;
    }
    trace.push([a.where,a.p.slice(),s.handR,s.lookAt,s.lookPoint,p?.id,p?.R.share]);
    if(!draw)continue;
    const order=body.drawAt(w,t).order;
    const now=pos(wrist),q=pos(pad),mm=previous?previous.distanceTo(now)*1000:0;
    if(mm>worst){worst=mm;worstAt=t}
    previous=now;
    if(taken<0&&a.where!=="floor"||landed>0&&t>landed)continue;
    system.draw(w,{tick:t,frame:-1,seed:w.seed,tier,diagnostic:"none",shutter:0,next:null,captions:false});
    body.root.traverseVisible(m=>{if(m.isMesh)props.add(m.name)});
    const inv=new T.Quaternion(...a.q).invert();
    ticks.push({t,where:a.where,heldBy:a.heldBy,physical:a.p.slice(),rotation:a.q.slice(),launch:a.data.pathT0,end:a.data.stackLiftEnd,
      since:s.handback?.since,action:s.action,line:s.lineId,business:s.nextBusinessAt,next:w.game.nextStepTick,pending:w.game.pending?.actor,
      known:knownNextTick(w,man,s,t,config.clock.tickHz,true,true),kind:w.game.pending?.what,
      table:rows(root,id),manRows:rows(body.root,id),order,pose:p?.id,share:p?.R.share,target:p?.R.at,
      lookAt:s.lookAt,lookMm,lookPoint:s.lookPoint.slice(),wrist:now.toArray(),stepMm:mm,pad:q.toArray(),padMm:1000*q.distanceTo(c),
      padBoxMm:1000*box.distanceToPoint(q.clone().sub(c).applyQuaternion(inv)),...skin(parts,c,inv)});
  }
  const random=["sal","vince","donnie"].flatMap(m=>["look","business"].map(label=>n.engine.ctx.random.stream(m+"."+label).save()));
  const heldRows=ticks.filter(r=>r.where==="man");
  const summary={side,man,id,on,first,released,exit,taken,landed,firstReach,firstLook,moves,interruptions,worst,worstAt,cleared:!Object.hasOwn(w.men[man],"handback"),
    schedule:hash(schedule),trace:hash(trace),random:hash(random),held:heldRows.length,visible:heldRows.filter(r=>r.table.length===1).length,
    minPadMm:Math.min(...heldRows.map(r=>r.padMm)),touch:heldRows.filter(r=>Object.keys(r.inside).length).map(r=>r.t)};
  if(draw)console.log(JSON.stringify(summary),JSON.stringify(heldRows.at(-1)));
  return {summary,ticks,meshes:[...props],skin:parts.map(({m,points})=>[m.name,points.length])};
}
const quiet=play(null,false).summary;
const runs=["left","right"].map(side=>play(side,true));
for(const run of runs){
  const replay=play(run.summary.side,false).summary,s=run.summary;
  run.check={sameSchedule:s.schedule===quiet.schedule,sameTrace:s.trace===replay.trace,sameRandom:s.random===replay.random};
  console.log(run.check);
}
disposeTable();rig.leave();
writeFileSync(output,JSON.stringify({commit:git("rev-parse","HEAD"),tree:git("rev-parse","HEAD^{tree}"),tier,mode:mode??"stock",list,BAR_MM,k,quiet,runs},null,1));
