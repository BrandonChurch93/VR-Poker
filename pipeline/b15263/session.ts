// One live-mode controller stream, one night. No named holds, no commands or scripted player.
import {readFile} from "node:fs/promises";
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {sessionInputs} from "../../src/capture/headset";
import {config} from "../../src/core/config";
import {createEngine} from "../../src/core/engine";
import {headsetSource,noHeadsetHand,seatEyes,type HeadsetFrame} from "../../src/core/headset";
import {makeSystems} from "../../src/core/systems";
import {stillInputs,type Pose,type Quat,type Vec3,type Stage} from "../../src/core/world";
import {loadBuiltHands} from "../../src/hands/built";
import {HAND_PART} from "../../src/hands/clay-pose";
import {add,sub,rot,qAxis,qMul,dist,scale,lerp3,qSlerp,smooth,toRoom} from "../../src/hands/math";
import {handPoints,pinchPointLocal} from "../../src/hands/skeleton";
import {GRIP_TO_WRIST} from "../../src/hands/sources/controllers";
import {SLEEVE,shoulderOf} from "../../src/hands/sleeve";
import {watchButton,watchWrist,WATCH_SEAT} from "../../src/hands/watch-seat";
import {handsTuning as gates} from "../../src/hands/tuning";
import {makeThing} from "../../src/scenes/table/things";
import {TABLE,eyesOf} from "../../src/scenes/table/layout";
import {buildWatch3D} from "../../src/ui/watch3d";
import {COINS} from "../../src/shop/coins";

const id = "quarter.B15263";
const eyes = seatEyes(config);
const zero: Quat = [0,0,0,1];
const origin: Pose = {p:[0,0,0], q:zero};
const ctl = (p:Vec3,q:Quat,trigger=0) => ({
  grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},trigger,squeeze:0,joints:null
});
let sample:HeadsetFrame = {head:null,left:noHeadsetHand(),right:noHeadsetHand()};
const live = headsetSource(()=>sample,stillInputs(0,config));
const {systems} = makeSystems({playerByHands:true});
const engine = createEngine({systems,mode:"live",seed:config.seed,source:sessionInputs(live,()=>sample)});
const world = engine.world;
const start:Vec3 = [.143,TABLE.feltY+.000875,.428];
// The only fixture. Created after system init, before the first sample.
const coin = makeThing(world.things,"quarter",start,{id,owner:"You",data:{made:"B15263",from:"quarters.B15263"}});
const stage = (tier:Stage["tier"]):Stage => ({tier,root:new T.Group(),scene:new T.Scene(),
  camera:new T.PerspectiveCamera(),standIn(){throw Error("unexpected stand-in")}});
const film = stage("film");
const dial = buildWatch3D(film,engine.ctx);
const bezel=dial.group.getObjectByName("ui.watch.bezel") as T.Mesh;
bezel.geometry.computeBoundingBox();
const localTop=bezel.position.z+bezel.geometry.boundingBox!.max.z;
const outputs = [film,stage("rough")];
// Supply the loader's browser check only during loading. No renderer or texture decoding:
// read the shipped nodes, bind transforms, weights, vertex attributes and indices.
Object.assign(globalThis,{window:{}});
const rigs = await Promise.all(outputs.map(async s=>{
  const drawer = await loadBuiltHands(s,async url=>{
    const bytes = await readFile("public"+url);
    const loader = new GLTFLoader().register(()=>({name:"skip-images",loadTexture:async()=>new T.Texture()}));
    return loader.parseAsync(Uint8Array.from(bytes).buffer,"");
  });
  if(!drawer)throw Error("no hands");
  s.root.updateMatrixWorld(true);
  const mesh = s.root.getObjectByName(s.tier==="film"?"left_watch_strap":"left_hand") as T.SkinnedMesh;
  const part = mesh.geometry.getAttribute("_part");
  const points:{i:number,at:Vec3}[]=[];
  for(let i=0;i<mesh.geometry.getAttribute("position").count;i++){
    if(s.tier==="rough" && Math.round(part.getX(i))!==HAND_PART.strap)continue;
    const at=mesh.localToWorld(mesh.getVertexPosition(i,new T.Vector3())).toArray() as Vec3;
    points.push({i,at});
  }
  return {s,drawer,mesh,points,maxMM:0,samples:0};
}));
Reflect.deleteProperty(globalThis,"window");
const shots:unknown[]=[];
const moves = new Set<string>(), faults = new Set<string>();
const watchEvents:unknown[]=[];
const impacts:number[]=[];
const mark=(reason:string)=>faults.add(reason);
const note=(obj:object)=>shots.push(structuredClone(obj));
let maxGlassMM=0,peakReach=0,peakCatch=0,held=0,recovery=0,latched=0,contact=0,cleared=0;
let lost=false,rest=-1,free=0,longestFree=0,available=0,readings=0,fresh=0,firstHelp=-1;
let prevTip=Infinity,firstReturnMM=Infinity,peakLeft=0,sourceGap=0;
const geometry=(tick:number)=>{
  const seat=watchWrist(world);
  const glass=toRoom(seat,watchButton(seat).at);
  dial.draw(world,{tick:world.tick,tier:"film",shutter:0,frame:-1,seed:world.seed,next:null,captions:false,diagnostic:"none"});
  const face=dial.group.localToWorld(new T.Vector3(0,0,localTop));
  maxGlassMM=Math.max(maxGlassMM,1000*dist(glass,face.toArray() as Vec3));
  const q=dial.group.quaternion;
  for(const r of rigs){
    r.drawer.draw(world);
    r.s.root.updateMatrixWorld(true);
    // UI x is strap -z, UI y is strap -x, UI z is strap +y.
    for(const {i,at} of r.points){
      const [x,y,z]=sub(at,WATCH_SEAT.atM);
      const wanted=new T.Vector3(-z,-x,y).applyQuaternion(q).add(dial.group.position);
      const actual=r.mesh.localToWorld(r.mesh.getVertexPosition(i,new T.Vector3()));
      r.maxMM=Math.max(r.maxMM,1000*actual.distanceTo(wanted));
    }
    r.samples++;
  }
  if(tick===0)note({tick,geometry:rigs.map(r=>[r.s.tier,r.points.length,r.maxMM])});
  return glass;
};
const at=(head:Vec3,right:ReturnType<typeof ctl>|null,phase:string,snapshot=false)=>{
  const tick=world.tick;
  const prev=world.hands.right.wrist.p;
  const wasHeld=world.hands.right.holds;
  const left=add(head,[-.032,-.145,-.283]);
  sample={head:{p:head,q:zero},left:ctl(left,leftQ),right:right??noHeadsetHand()};
  engine.step();
  const {hands,shop,ui,things}=world;
  const {right:h,more}=hands;
  const m=more!.right,w=more!.watch;
  const glass=geometry(tick);
  const tip=handPoints("right",h.wrist,h.pinch,h.curl).tips[1];
  const gap=dist(glass,tip);
  const step=dist(h.wrist.p,prev);
  peakLeft=Math.max(peakLeft,dist(add(shoulderOf("left"),sub(head,eyes)),hands.left.wrist.p));
  if(engine.lastInputs!.presses.length||engine.lastInputs!.hands.right.holds!==undefined||
     live.kinds().left!=="controller"||live.kinds().right!==(right?"controller":"lost"))mark("input source");
  const observed=(globalThis as unknown as {coinSample?:{tick:number,free:boolean,hit:string[],ask:string[]}}).coinSample;
  if(observed?.tick===tick){
    readings++;
    if(observed.hit.length||observed.ask.length)mark("coin claimed or asked");
  }
  const count=shop.coinCount;
  if(count?.made!==1||count.gathered||count.inGlass||things.list.filter(t=>t.kind==="quarter").length!==1||
      !things.list.includes(coin)||coin.owner!=="You"||coin.where==="away"||coin.where==="man")mark("coin not conserved");
  if(shop.coinReach||shop.coinsTaken?.length||shop.usedUp?.includes(id))mark("reach, receipt or removal");
  if(!more!.bodyWithHead||!w.up||!ui.watchUp||!hands.left.tracked)mark("dial down or not XR");
  if(phase==="carry"||phase==="lift"){
    if(h.holds===id&&coin.heldBy==="right")held++;
    else mark("not held through carry");
  }
  if(phase==="loss"&&!lost){
    lost=true;
    if(wasHeld!==id||h.tracked||coin.heldBy||coin.v[0]||coin.v[2]||coin.v[1]>0||Math.hypot(...coin.w)>0)mark("loss release");
  }
  if(lost&&(coin.data.quarterAt!==-1||coin.data.quarterThrow!==undefined||h.holds||coin.heldBy))mark("flight stamp or regrab");
  if(hands.left.holds||(h.holds&&h.holds!==id))mark("unintended grab");
  if(h.tracked)peakReach=Math.max(peakReach,dist(add(shoulderOf("right"),sub(head,eyes)),h.wrist.p));
  for(const row of things.happened)if(row.id===id){
    note({tick,row,stamp:coin.data.quarterAt});
    if(row.what==="hit"&&row.on==="Donnie"&&lost)impacts.push(tick);
  }
  const d=eyesOf("Donnie"),radius=Math.hypot(coin.p[0],coin.p[2]);
  const eligible=lost&&coin.asleep&&coin.where==="table"&&coin.p[1]>=TABLE.feltY-.02&&radius<=TABLE.radius&&
    Math.hypot(coin.p[0]-d[0],coin.p[2]-d[2])<=COINS.reachM;
  if(eligible&&rest===-1){rest=tick;note({tick,rest:coin.p,radius,on:coin.data.on})}
  available=eligible?available+1:0;
  free=eligible&&observed?.free?free+1:0;
  longestFree=Math.max(free,longestFree);
  if(phase==="return"){
    if(!latched)firstReturnMM=1000*dist(engine.lastInputs!.hands.right.wrist.p,prev);
    const raw=engine.lastInputs!.hands.right;
    sourceGap=Math.max(sourceGap,dist(handPoints("right",raw.wrist,raw.pinch,raw.curl).tips[1],glass));
    if(m.recoveryStep){recovery++;peakCatch=Math.max(peakCatch,step)}
    if(m.awaitingOpen)latched++;else mark("closed without latch");
    if(m.awaitingOpen&&gap<=gates.watchTouchM&&w.waitForClear)contact++;
  }
  if(phase==="open"&&gap>gates.watchTouchM&&!m.awaitingOpen&&!w.waitForClear)cleared++;
  for(const p of hands.presses){
    watchEvents.push({tick,phase,p,gap,prevTip});
    if(p==="watch.help"&&phase==="tap"&&gap<=gates.watchTouchM&&prevTip>gates.watchTouchM&&ui.helpOpen)fresh++;
    else mark("unexpected press");
  }
  if(ui.helpOpen&&firstHelp<0)firstHelp=tick;
  if(ui.helpOpen&&phase!=="tap"&&phase!=="after")mark("early Help");
  for(const move of hands.moves){
    moves.add(move.do);
    if(["knock","push_stacks","cards_past_line","show","stake_keys","leave","show_cards_to"].includes(move.do))mark("player decision");
  }
  if(snapshot)note({tick,phase,source:live.kinds(),hand:h.wrist.p,hold:h.holds,p:coin.p,v:coin.v,w:coin.w,
    stamp:coin.data.quarterAt,where:coin.where,gap,latched:!!m.awaitingOpen,waiting:!!w.waitForClear,
    recovering:!!m.recoveryStep,head:phase==="loss"?world.men.Donnie.headDrawn?.p:undefined});
  prevTip=gap;
};
const leftQ=qMul(qAxis([1,0,0],1.085),qAxis([0,1,0],-Math.PI/2));
const pickup=sub(add(start,[0,.016,0]),pinchPointLocal("right"));
const approach=add(pickup,[0,.12,0]);
const lift=add(pickup,[0,.34,0]);
const leaning=add(eyes,[.203,0,-.427]);
const yaw=qAxis([0,1,0],-Math.PI/2);
const end:Vec3=[.545,1.319,.072];
for(let i=0;i<24;i++)at(eyes,ctl(approach,zero),"ready");
for(let i=1;i<=40;i++)at(eyes,ctl(lerp3(approach,pickup,smooth(i/40)),zero),"reach",i===40);
for(let i=0;i<18;i++)at(eyes,ctl(pickup,zero,1),"grip",i===0||i===17);
for(let i=1;i<=32;i++)at(eyes,ctl(lerp3(pickup,lift,smooth(i/32)),zero,1),"lift",i===32);
for(let i=1;i<=60;i++){
  const u=smooth(i/60);
  at(lerp3(eyes,leaning,u),ctl(lerp3(lift,end,u),qSlerp(zero,yaw,u),1),"carry",i===60);
}
for(let i=0;i<10;i++)at(leaning,null,"loss",i===0);
// With the controller missing it can be carried back still squeezed. Target from
// the previous displayed watch; translate by the same head delta as the left grip.
const cross=qAxis([0,1,0],Math.PI/2);
const touch=(head:Vec3,trigger:number,off:number,phase:string,snapshot=false)=>{
  const seat=watchWrist(world),button=watchButton(seat);
  const target=add(sub(head,world.hands.head.p),toRoom(seat,add(button.at,scale(button.out,off))));
  const tip=handPoints("right",origin,trigger,[.3+.3*trigger,.25,.3,.3,.3]).tips[1];
  at(head,ctl(sub(target,rot(cross,tip)),cross,trigger),phase,snapshot);
};
for(let i=1;i<=72;i++)touch(lerp3(leaning,eyes,smooth(i/72)),1,.008,"return",i===1||i===36||i===72);
for(let i=1;i<=12;i++)touch(eyes,1,.008+.066*smooth(i/12),"withdraw",i===12);
for(let i=1;i<=18;i++)touch(eyes,0,.074,"open",i===18);
for(let i=1;i<=14;i++)touch(eyes,0,.074-.066*smooth(i/14),"tap",i===14);
for(let i=1;i<=150;i++)touch(eyes,0,.008+.066*smooth(Math.min(i/12,1)),"after",i===150);
const geometryResult=rigs.map(r=>({tier:r.s.tier,n:r.points.length,maxMM:r.maxMM,samples:r.samples}));
const uncovered:string[]=[];
if(!impacts.length||world.tick-1-impacts.at(-1)!<=COINS.gatherTicks)uncovered.push("cancelled impact + wait");
if(available<=COINS.gatherTicks||longestFree<=COINS.approachTicks)uncovered.push("settled gather opportunity");
if(readings!==world.tick)uncovered.push("shop observation");
if(!contact||!recovery||!latched||!cleared||sourceGap>gates.watchTouchM)uncovered.push("recovery gate");
if(!geometryResult.every(r=>r.n>0&&r.samples===world.tick))uncovered.push("GLB samples");
if(!geometryResult.every(r=>r.maxMM<.001)||!(maxGlassMM<.001))mark("placement");
if(Math.max(peakLeft,peakReach)>SLEEVE.upperArmM+SLEEVE.forearmM+1e-6||peakCatch>gates.recoveryMetresPerSecond/config.clock.tickHz+1e-6)mark("reach or recovery step");
if(fresh!==1||!world.ui.helpOpen)mark("fresh Help");
console.log(JSON.stringify({ticks:world.tick,seed:world.seed,held,lost,impacts,rest,available,longestFree,readings,
  peakReach,peakCatch,recovery,latched,contact,cleared,firstHelp,fresh,watchEvents,moves:[...moves],geometryResult,
  localTop,maxGlassMM,firstReturnMM,sourceGap,peakLeft,count:world.shop.coinCount,uncovered,faults:[...faults],shots},null,2));
if(faults.size||uncovered.length)process.exitCode=1;
