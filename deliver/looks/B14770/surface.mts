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

// Actual rendered geometry: work in the bill instance's local coordinates.
// Never change a live geometry or its index; build the hierarchy on a copy.
import {MeshBVH} from "three-mesh-bvh";
import assert from "node:assert/strict";
const money=root.getObjectByName("every stack");
assert(money?.isInstancedMesh);
const source=money.geometry.clone(),bvh=new MeshBVH(source);
const tri=new T.Triangle(),bounds=new T.Box3();
const inspect=(parts,inverse)=>{
  const fingers={},surfaces={};
  let crossed=0,index=0,nearest=Infinity,indexNearest=Infinity;
  for(const {m,points,faces,map} of parts){
    const names=new Map(points);
    for(const [i,v] of map)m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).applyMatrix4(inverse);
    for(const [i,name] of points){
      const d=bvh.closestPointToPoint(map.get(i)).distance*1000;
      nearest=Math.min(nearest,d);
      if(name.startsWith("index_3_"))indexNearest=Math.min(indexNearest,d);
      surfaces[name]=Math.min(surfaces[name]??Infinity,d);
    }
    for(const [i,j,k] of faces){
      tri.set(map.get(i),map.get(j),map.get(k));bounds.setFromPoints([tri.a,tri.b,tri.c]);
      if(!bvh.shapecast({intersectsBounds:b=>b.intersectsBox(bounds),intersectsTriangle:t=>t.intersectsTriangle(tri)}))continue;
      crossed++;
      const labels=new Set([names.get(i),names.get(j),names.get(k)].filter(Boolean));
      if([...labels].some(n=>n.startsWith("index_3_")))index++;
      for(const label of labels)fingers[label]=(fingers[label]??0)+1;
    }
  }
  return {crossed,index,nearest,indexNearest,fingers,surfaces};
};
const result={commit:git("rev-parse","HEAD"),tree:git("rev-parse","HEAD^{tree}"),tier,list,stackVertices:source.attributes.position.count,stackFaces:source.index.count/3,runs:[]};
for(const side of ["right","left"]){
  const n=startNight({preset:"night.later",seed:1987,autoplay:true}),w=n.engine.world;
  const controls=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
  n.setSource({name:"scripted",gripBlend:1,at:(t,w)=>controls.at(t,w)});
  n.engine.step(991-w.tick);
  const id=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep&&!o.data.path).reduce((a,b)=>b.p[1]>a.p[1]?b:a).id;
  controls.add([{do:"take",hand:side,thing:id},{do:"toss",hand:side,toward:[side==="left"?-1.4:1.4,1.1]},{do:"rest",hand:side}]);
  const man=side==="left"?"Vince":"Donnie",body=rig.men[man];
  const right=skinOf(body,"R"),left=skinOf(body,"L");
  let launch=null;const rows=[];
  while(w.tick<1400){
    n.engine.step(1);
    const t=w.tick,piece=w.things.list.find(o=>o.id===id);
    if(piece.where==="man")launch=piece.data.pathT0;
    if(!launch||t<launch-8)continue;
    if(t>launch+8)break;
    body.drawAt(w,t);system.draw(w,{tick:t,frame:-1,seed:w.seed,tier,diagnostic:"none",shutter:0,next:null,captions:false});
    money.updateWorldMatrix(true,false);
    const matches=money.userData.rows.slice(0,money.count).flatMap((v,i)=>v===id?[i]:[]);
    assert.equal(matches.length,1);
    const matrix=new T.Matrix4();money.getMatrixAt(matches[0],matrix);
    matrix.premultiply(money.matrixWorld);
    const rendered=new T.Vector3().setFromMatrixPosition(matrix);
    const delta=1000*rendered.distanceTo(new T.Vector3(...piece.p));
    const inverse=matrix.clone().invert();
    rows.push({t,where:piece.where,delta,position:rendered.toArray(),R:inspect(right,inverse),L:inspect(left,inverse)});
  }
  result.runs.push({man,id,launch,rows});
  console.log(man,rows.map(r=>[r.t,r.R.crossed,r.R.index,r.L.crossed,r.delta]));
}
disposeTable();rig.leave();
writeFileSync(output,JSON.stringify(result,null,1));
