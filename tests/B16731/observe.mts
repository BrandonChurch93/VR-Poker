// Private observation, not a test or game module. No scene render or file writes.
import * as THREE from "three";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { markStandIn } from "../../src/core/parts";
import { createRandom } from "../../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../../src/core/world";
import { builtSal, builtState } from "../../src/scenes/sal/built";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { SAL } from "../../src/scenes/sal/character";
import { system as table } from "../../src/scenes/table";
import { handOf } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE, eyesOf } from "../../src/scenes/table/layout";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import type { Manifest } from "../../src/sound/manifest";

const clock = clockNumbers(config), hz = clock.tickHz, sr = 48000, seed = 1;
const id = "cards.flip", list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const report = (label:string, data:unknown) => console.log(label, JSON.stringify(data));
const decode = (path:string) => {
  const bytes = execFileSync("ffmpeg", ["-v","error","-i",path,"-ac","1","-ar",String(sr),"-f","f32le","-"]);
  return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
};
function energy(a:Float32Array) {
  const n = sr/100;
  let sum = 0, best = -1, start = 0, peak = 0;
  for (let i=0;i<a.length;i++) {
    sum += a[i]**2;
    if (i>=n) sum -= a[i-n]**2;
    if (i>=n-1 && sum>best) { best=sum; start=i-n+1; }
    if (Math.abs(a[i])>Math.abs(a[peak])) peak=i;
  }
  return { samples:a.length, seconds:a.length/sr, maxAbsSample:peak, strongest10msFrom:start,
    strongest10msCentre:(start+n/2)/sr, rms:Math.sqrt(best/n) };
}
const pieces = list.items[id].pieces;
const flips = pieces.map(p => {
  const pcm = decode("public/audio/opus/"+p.file+".ogg");
  const b = new FakeBuffer(1,pcm.length,sr,p.file);
  b.getChannelData(0).set(pcm);
  return b;
});
const other = new Map<string,FakeBuffer>();
const audio = new FakeAudio();
const player = createPlayer({ audio, config, clock, loader:{
  fileState:()=>"loaded", want(){}, release(){}, pieces:key=>list.items[key]?.pieces ?? [],
  buffer(key,i=0) {
    if (key===id) return flips[i];
    const piece=list.items[key]?.pieces[i];
    if (!piece) return undefined;
    // Keep non-flip durations without allocating the game's whole soundtrack.
    if (!other.has(piece.file)) other.set(piece.file,new FakeBuffer(1,Math.ceil(piece.seconds*1000),1000));
    return other.get(piece.file);
  }
}});
console.log((await readTheList()).said);
await player.resume();
const root = new THREE.Group();
const stage = {root,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(50,1,.05,30),
  tier:"rough",standIn:(name:string,o:THREE.Object3D)=>markStandIn(name,o)} as Stage;
stage.scene.add(root);
const ctx:Ctx = {config,clock,random:createRandom(seed)};
const sal = await builtSal({site:"/",standIn:():never=>{throw Error("missing Sal")},load:()=>joinFromDisk("rough")})(SAL,stage,ctx);
if (builtState().drawn!=="built") throw Error("no built Sal");
await table.build!(stage,ctx);
const mesh = root.getObjectByName("every card") as THREE.InstancedMesh;
if (!mesh?.isInstancedMesh) throw Error("no card mesh");
const eye = new THREE.Vector3(...eyesOf("You"));
const size = kindOf("card").size;
function pose(key:string) {
  const slot = mesh.userData.rows.indexOf(key);
  if (slot<0) throw Error("lost "+key);
  const m = new THREE.Matrix4().fromArray(mesh.userData.place(slot));
  const p = new THREE.Vector3(), q = new THREE.Quaternion();
  m.decompose(p,q,new THREE.Vector3());
  const up = new THREE.Vector3(0,1,0).applyQuaternion(q);
  const x = new THREE.Vector3(1,0,0).applyQuaternion(q), z = new THREE.Vector3(0,0,1).applyQuaternion(q);
  const bottom = p.y - (Math.abs(x.y)*size[0]+Math.abs(up.y)*size[1]+Math.abs(z.y)*size[2])/2;
  return {p:p.toArray(),face:up.dot(eye.clone().sub(p).normalize()),up:up.y, gapMm:(bottom-TABLE.feltY)*1000};
}
const {engine}=startNight({preset:"night.first",seed,mode:"capture",autoplay:true});
const w=engine.world;
const limit=40000, tail=120;
let show=-1, firstRow=0, firstSource=0, ids:string[]=[];
const frames:{dt:number; spots:string; cards:ReturnType<typeof pose>[]; action:string; since:number}[]=[];
const starts:{tick:number;when:number;offset:number;rate:number;piece:number;source:string|null;node:number}[]=[];
report("PLAN",{seed,hz,mode:w.mode,limit,tail,eye:eye.toArray(),size,felt:TABLE.feltY});
while (show<0 ? w.tick<limit && !w.game.over : w.tick<show+tail) {
  engine.step(1);
  audio.currentTime=w.tick/hz;
  player.sync(w);
  const rows = w.sound.events.slice(firstRow).filter(r=>r.id===id && r.action==="play");
  const nodes = audio.starts.slice(firstSource).filter(n=>flips.some(b=>b===n.buffer));
  if (rows.length || nodes.length) report("FLIP_BATCH",{readAt:w.tick,rows,nodes:nodes.length});
  for (const n of nodes) {
    const piece = flips.findIndex(b=>b===n.buffer);
    const matched=rows.filter(r=>r.take%pieces.length===piece);
    const panner=audio.made.find((x):x is FakePanner=>x instanceof FakePanner && n.reaches(x));
    const s={tick:w.tick,when:n.started!.when,offset:n.started!.offset,rate:n.playbackRate.value,piece,
      source:matched.length===1?matched[0].source:null,node:audio.starts.indexOf(n)};
    starts.push(s);
    report("FLIP_START",{...s,now:audio.currentTime,connected:n.reaches(audio.destination),at:panner?.at,
      scheduledAhead:s.when-audio.currentTime,offsetSamples:s.offset*sr});
  }
  firstRow=w.sound.events.length; firstSource=audio.starts.length;
  if (show<0) {
    const h=w.game.happenings.find(e=>e.kind==="hand_shown" && e.seat==="Sal");
    if (!h) continue;
    show=w.tick; ids=handOf(w.things,"Sal").map(c=>c.id);
    report("FIRST_SAL",{show,h,ids});
    if (new Set(ids).size!==5) throw Error("not five unique cards");
  }
  const f:FrameInfo={tick:w.tick,shutter:0,next:null,frame:0,seed,tier:"rough",diagnostic:"none",captions:false};
  sal.draw(w,f); table.draw!(w,f); root.updateMatrixWorld(true);
  if (ids.some(key=>!mesh.userData.rows.includes(key))) {
    report("LEFT_MESH",{dt:w.tick-show,ids});
    continue;
  }
  const cards=ids.map(pose);
  const spots=ids.map(key=>{
    const d=w.things.list.find(t=>t.id===key)!.data;
    return typeof d.showFrom==="number"?"S":typeof d.fanUp==="number"?"W":String(d.spot)[0];
  }).join("");
  const rec={dt:w.tick-show,spots,cards,action:w.men.Sal.action,since:w.men.Sal.actionSince};
  frames.push(rec); report("FRAME",rec);
}
if (show<0) throw Error("no Sal show in bound");
const first=(pred:(r:typeof frames[number])=>boolean)=>frames.find(pred)?.dt ?? null;
const allTurn=first(r=>r.cards.every(c=>c.face>0));
const flat=first(r=>r.spots==="rrrrr" && r.cards.every(c=>c.up>.999 && Math.abs(c.gapMm)<2));
const contact=first(r=>r.cards.some(c=>c.gapMm<=.05));
report("GEOMETRY",{show,firstFacing:first(r=>r.cards.some(c=>c.face>0)),allTurn,
  perCardTurn:ids.map((_,i)=>first(r=>r.cards[i].face>0)),firstDescent:first(r=>r.spots.includes("W")),
  contact,flat,firstAction:first(r=>r.action==="show his cards"),flatCentres:frames.find(r=>r.dt===flat)?.cards.map(c=>c.p)});
for (const s of starts) {
  const a=flips[s.piece].getChannelData(0);
  const start=s.when-show/hz, end=start+(a.length/sr-s.offset)/s.rate;
  if (end<-.1) continue;
  const n=audio.starts[s.node], p=pieces[s.piece], peak=start+(energy(a).strongest10msCentre-s.offset)/s.rate;
  const strongest=energy(a).rms;
  const profile=frames.map(r=>{
    const index=Math.round(((r.dt/hz-start)*s.rate+s.offset)*sr);
    if (index<0 || index>=a.length || r.dt/hz<start) return null;
    let sum=0;
    for(let i=Math.max(0,index-240); i<Math.min(a.length,index+240); i++) sum+=a[i]**2;
    return {dt:r.dt,index,relativeDb:20*Math.log10(Math.sqrt(sum/480)/strongest)};
  });
  report("PROFILE",{source:s.source,node:s.node,profile});
  report("WINDOW",{...s,start,end,peak,stopped:n.stopped,peakToAllTurn:allTurn===null?null:allTurn/hz-peak,
    peakToContact:contact===null?null:contact/hz-peak,peakToFlat:flat===null?null:flat/hz-peak,
    file:p.file,opus:energy(a),mp3:energy(decode("public/audio/mp3/"+p.file+".mp3")),
    cut:energy(decode("audio/sfx/cuts/cards.flip.piece"+(s.piece+1)+".wav"))});
}
report("END",{tick:w.tick,totalStarts:starts.length,selected:starts.filter(s=>s.tick===show && s.source==="seat:Sal").length});
player.standUp();
