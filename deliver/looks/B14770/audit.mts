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
let rig=await seatThree(tier,true);
let root;
globalThis.window={};
const original=GLTFLoader.prototype.loadAsync;
async function freshTable(){
  const scene=new T.Scene();
  root=new T.Group();scene.add(root);
  GLTFLoader.prototype.loadAsync=async url=>parseGlb(resolve("public/models/table/"+(url.includes("table_props.")?"table_props":"table")+"."+tier+".glb"));
  try{await buildTable({scene,root,tier,camera:new T.PerspectiveCamera(),standIn(){throw Error("table substitute")}}, {config,clock:clockNumbers()})}
  finally{GLTFLoader.prototype.loadAsync=original}
}
await freshTable();
function rows(group,id){
  const positions=[];
  group.traverseVisible(m=>{
    if(m.name==="every stack")for(let i=0;i<m.count;i++)if(m.userData.rows[i]===id)positions.push(Array.from(m.userData.place(i)).slice(12,15));
  });
  return positions;
}
function skinOf(body,side){
  const parts=[];
  body.root.traverseVisible(m=>{
    if(!m.isSkinnedMesh)return;
    const ids=m.geometry.attributes.skinIndex,weights=m.geometry.attributes.skinWeight;
    const points=[];
    for(let i=0;i<ids.count;i++){
      let j=0;
      for(let u=1;u<4;u++)if(weights.getComponent(i,u)>weights.getComponent(i,j))j=u;
      const name=m.skeleton.bones[ids.getComponent(i,j)].name;
      if(/^(hand|thumb|index|middle|ring|little|pinky)(_[0-9]+)?_[LR]$/.test(name)&&name.endsWith("_"+side))points.push([i,name]);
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

// B14770. The table/skin readers above follow the B14761 referee's measurements.
const {worthOf,potOf}=await load("scenes/table/money");
const {grabNear,grabbable}=await load("scenes/table/queries");
const {default:assert}=await import("node:assert/strict");
const stage=git("rev-parse","HEAD"),tree=git("rev-parse","HEAD^{tree}");
const vec=a=>new T.Vector3(...a);
const mm=(a,b)=>1000*vec(a).distanceTo(vec(b));
const sit=["You","Sal","Vince","Donnie"];
const makeReader=(rig,man)=>{
  const b=rig.men[man],hand=rig.bones[man],index=b.root.getObjectByName("index_3_R");
  const right=skinOf(b,"R"),left=skinOf(b,"L");
  return (w,id)=>{
    const t=w.tick,ten=w.things.list.find(o=>o.id===id),s=w.men[man],c=vec(ten.p),inv=new T.Quaternion(...ten.q).invert();
    const p=linePoseAt(w,man,t,k);
    const frozen=hash([s,ten]);
    const draw=b.drawAt(w,t);
    system.draw(w,{tick:t,frame:-1,seed:w.seed,tier,diagnostic:"none",shutter:0,next:null,captions:false});
    const table=rows(root,id),manRows=rows(b.root,id);
    const R=pos(hand.R).toArray(),L=pos(hand.L).toArray(),pad=pos(index).toArray();
    const gaze=draw.face?.gaze?.point;
    const read={t,where:ten.where,heldBy:ten.heldBy,owner:ten.owner,p:[...ten.p],q:[...ten.q],table,manRows,action:s.action,line:s.lineId,
      pose:p?.id,share:p?.R.share,lookAt:s.lookAt,lookPoint:[...s.lookPoint],lookMm:mm(s.lookPoint,ten.p),gaze,gazeMm:gaze?mm(gaze,ten.p):null,
      eyes:draw.face?.eyes,head:draw.face?.head,R,L,pad,padMm:mm(pad,ten.p),padBoxMm:1000*box.distanceToPoint(vec(pad).sub(c).applyQuaternion(inv)),
      right:skin(right,c,inv),left:skin(left,c,inv),order:draw.order,grabbable:grabbable(w.things,ten.p).some(a=>a.id===id)};
    assert.equal(frozen,hash([s,ten]));
    return JSON.parse(JSON.stringify(read));
  };
};
function night(side,draw=false){
  const n=startNight({preset:"night.later",seed:1987,autoplay:true}),w=n.engine.world;
  const controls=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
  n.setSource({name:"scripted",gripBlend:1,at:(t,w)=>controls.at(t,w)});
  const man=side==="left"?"Vince":"Donnie",other=side==="left"?"right":"left";
  const read=draw?makeReader(rig,man):null,states=[],frames=[],money=[],schedule=[],inputs=[],path=[];
  let id="",exit=-1,release=-1,held=false,pickup=-1,launch=-1,air=-1,land=-1,regrab=-1,floor=-1,returns=0;
  for(let i=0;i<1700;i++){
    n.engine.step(1);
    const t=w.tick,v=w.game.view;
    if(!id&&v?.stage==="before_draw"&&v.potDollars>0&&w.things.list.filter(o=>o.kind==="card"&&o.owner==="You"&&o.asleep&&o.data.spot==="row"&&!o.data.path).length===5){
      const pile=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep&&!o.data.path);
      if(!pile.length)continue;
      id=pile.reduce((a,b)=>b.p[1]>a.p[1]?b:a).id;
      if(side)controls.add([{do:"take",hand:side,thing:id},{do:"toss",hand:side,toward:[side==="left"?-1.4:1.4,1.1]},{do:"rest",hand:side}]);
    }
    if(!id)continue;
    const ten=w.things.list.find(o=>o.id===id);
    money.push([t,v?.potDollars,worthOf(potOf(w.things)),...sit.map(m=>[v?.seats[m].dollars,worthOf(moneyOf(w.things,m))])]);
    schedule.push([t,v?.stage,v?.turn,w.game.stepNumber,w.game.pending?.what,w.game.pending?.actor,w.game.nextStepTick,
      ...Object.values(w.men).map(s=>[s.action,s.actionSince,s.variant,s.lineId,s.busyUntil])]);
    inputs.push([t,w.hands.left.holds,w.hands.right.holds,w.hands.moves,w.hands.presses]);
    if(!side)continue;
    assert.equal(w.things.list.filter(o=>o.id===id).length,1);
    assert(ten.owner==="You"&&ten.data.spot==="pile"&&worthOf([ten])===1);
    if(typeof ten.data.stackExit==="number")exit=ten.data.stackExit;
    if(ten.heldBy===side)held=true;else if(held&&release<0)release=t;
    if(release>0&&floor<0&&ten.where==="floor")floor=t;
    for(const e of w.things.happened)if(e.id===id&&e.what==="came_back"){
      returns++;assert.equal(e.on,man);pickup=t;launch=ten.data.pathT0;
    }
    if(pickup>0&&air<0&&ten.where==="air")air=t;
    if(air>0&&land<0&&ten.asleep&&ten.where==="table"&&!ten.data.path){
      land=t;assert.equal(grabNear(w.things,ten.p),id);
      controls.add([{do:"take",hand:other,thing:id}]);
    }
    if(land>0&&regrab<0&&ten.heldBy===other){regrab=t;assert.equal(w.hands[other].holds,id)}
    if(release>0&&(regrab<0||t<=regrab)){
      path.push([t,ten.where,[...ten.p],[...ten.q],ten.heldBy,ten.owner]);
      if(draw){states.push(JSON.stringify(w));frames.push(read(w,id))}
    }
  }
  const random=["sal","vince","donnie"].flatMap(m=>["look","business"].map(label=>n.engine.ctx.random.stream(m+"."+label).save()));
  const summary={side,man,other,id,exit,release,floor,pickup,launch,air,land,regrab,returns,skipped:controls.skipped,
    schedule:hash(schedule),money:hash(money),random:hash(random),path:hash(path),inputs:hash(inputs),moneyAtPickup:money.find(x=>x[0]===pickup),moneyAtRegrab:money.find(x=>x[0]===regrab)};
  if(side){assert(regrab>land&&land>air&&air===launch+2&&pickup>floor&&floor>release&&returns===1);assert.deepEqual(controls.skipped,[])}
  return {summary,states,frames};
}
const compare=(a,b)=>{
  const diff={};
  for(const key of Object.keys(a))if(hash(a[key])!==hash(b[key]))diff[key]=["R","L","pad","gaze","p"].includes(key)&&a[key]&&b[key]?mm(a[key],b[key]):true;
  return diff;
};
const peak=(rows,key)=>{
  let max=0,at=null,travel=0;
  for(let i=1;i<rows.length;i++){const d=mm(rows[i-1][key],rows[i][key]);travel+=d;if(d>max){max=d;at=rows[i].t}}
  return {max,at,travel};
};
const out={stage,tree,tier,list,k,BAR_MM,quiet:night(null).summary,runs:[]};
for(const side of ["right","left"]){
  const {summary:s,states,frames}=night(side,true),second=night(side).summary;
  const {id,man,pickup,air,land,regrab}=s;
  console.log("sequential",s);
  const read=makeReader(rig,man),reverse=[],cold=[];
  for(let i=states.length-1;i>=0;i--){
    const a=frames[i],b=read(JSON.parse(states[i]),id),diff=compare(a,b);
    if(Object.keys(diff).length)reverse.push({t:a.t,diff});
  }
  const held=frames.filter(a=>a.where==="man");
  const firstLook=held.find(a=>a.lookAt===id&&a.lookMm<10);
  const closest=held.reduce((a,b)=>a.padMm<b.padMm?a:b);
  const marks=new Set([pickup-1,pickup,pickup+1,air-4,air-2,air-1,air,air+1,land,regrab,firstLook?.t,closest.t]);
  rig.leave();rig=null;
  for(const t of marks)if(t!=null){
    const ix=t-s.release;
    const fresh=await seatThree(tier,true);
    await freshTable();
    const b=makeReader(fresh,man)(JSON.parse(states[ix]),id);
    cold.push({t,diff:compare(frames[ix],b),sample:b});
    fresh.leave();
  }
  rig=await seatThree(tier,true);
  const result={...s,quietSchedule:s.schedule===out.quiet.schedule,quietMoney:s.money===out.quiet.money,sameReplay:hash(s)===hash(second),
    held:held.length,firstLook:firstLook?.t??null,firstFaceLook:held.find(a=>a.lookAt===id&&a.gazeMm!=null&&a.gazeMm<10)?.t??null,
    closestMm:closest.padMm,closestTick:closest.t,skinTicks:held.filter(a=>a.right.intersectingFaces>0).map(a=>a.t),
    otherSkinTicks:held.filter(a=>a.left.intersectingFaces>0).map(a=>a.t),
    wrongTable:frames.filter(a=>a.table.length!==1||mm(a.table[0],a.p)>0.001||a.manRows.length).map(a=>a.t),
    grabbableHeld:held.filter(a=>a.grabbable).map(a=>a.t),firstAirGrabbable:frames.find(a=>a.t===air).grabbable,
    rightWrist:peak(frames,"R"),leftWrist:peak(frames,"L"),joint:peak(frames,"pad"),lift:peak(held,"p"),flight:peak(frames.filter(a=>a.t>=air-1&&a.t<=land),"p"),
    reverseCount:states.length,reverseDiffs:reverse.length,coldDiffs:cold.filter(x=>Object.keys(x.diff).length).length};
  console.log("summary",JSON.stringify(result),"reverse sample",reverse.slice(0,2),"cold",cold.map(({t,diff})=>({t,diff})));
  out.runs.push({summary:result,reverse,cold,frames});
  writeFileSync(output,JSON.stringify(out,null,1));
}
disposeTable();rig.leave();
