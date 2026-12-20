// External observer: tsx from a clean game root. No edits in the game.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const [output, registered, before] = process.argv.slice(2);
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
assert(!git("status","--porcelain"));
const commit = git("rev-parse","HEAD"), tree = git("rev-parse","HEAD^{tree}");
const load = name => import(resolve("src/scenes/table",name+".ts"));
const {HOME_WAY,holdPointOf}=await load("cards");
const {stackLiftAt}=await load("stack-lift");
const {kindOf}=await load("kinds");
const {TABLE,SIDE_TABLE,CRATE,ROOM,SEAT_HEIGHT_M}=await load("layout");
const {FLOOR}=await load("landing");
const {MEN_SOLIDS}=await load("things");
const [width,h,depth]=kindOf("stack").size;
const r=Math.hypot(width,depth)/2;
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const read=f=>JSON.parse(readFileSync(f,"utf8"));
const boxes={side:SIDE_TABLE,crate:CRATE,chair:{...FLOOR.chairBuilt,top:SEAT_HEIGHT_M}};
// Clearance lower bounds in mm. The radius covers any yaw. Treat each
// top as solid to the floor. Bound each chord by its complete sweep
// rectangle for furniture, exact horizontal segment for cylinders.
function sweep([x,y,z],[a,b,c],min) {
  const save=(k,v)=>min[k]=Math.min(min[k]??Infinity,v*1000);
  const dx=a-x,dz=c-z,dd=dx*dx+dz*dz;
  const near=(u,v)=>{
    const t=dd?Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/dd)):0;
    return Math.hypot(x+t*dx-u,z+t*dz-v)-r;
  };
  const bottom=Math.min(y,b)-h/2;
  save("floor",bottom);
  save("wall",Math.min(Math.min(x,a)-ROOM.x0,ROOM.x1-Math.max(x,a),
    Math.min(z,c)-ROOM.z0,ROOM.z1-Math.max(z,c))-r);
  save("rail",Math.max(near(0,0)-TABLE.radius,bottom-TABLE.feltY-TABLE.railRise));
  for(const m of MEN_SOLIDS)save(m.name,near(m.x,m.z)-m.r);
  for(const [key,k] of Object.entries(boxes)){
    const xGap=Math.max(k.x0-Math.max(x,a),Math.min(x,a)-k.x1,0);
    const zGap=Math.max(k.z0-Math.max(z,c),Math.min(z,c)-k.z1,0);
    save(key,Math.max(Math.hypot(xGap,zGap)-r,bottom-k.top));
  }
}
function measure(poses) {
  const clearanceMm={},steps=[];
  for(let i=1;i<poses.length;i++){
    sweep(poses[i-1],poses[i],clearanceMm);
    steps.push(1000*dist(poses[i-1],poses[i]));
  }
  return {clearanceMm,steps:steps.length,straightMm:dist(poses[0],poses.at(-1))*1000,
    chordSumMm:steps.reduce((a,b)=>a+b,0),peakMm:Math.max(...steps),
    over50:steps.filter(x=>x>50).length,over51:steps.filter(x=>x>51).length,
    distanceThreeTicksBeforeEndMm:1000*dist(poses.at(-4),poses.at(-1))};
}
const record=read(registered);
assert(record.commit===commit&&record.tree===tree);
const real=record.runs.map(({summary,ticks,check})=>{
  const held=ticks.filter(row=>row.where==="man");
  const start=held[0].physical,end=held.at(-1).physical,n=held.length-1;
  for(const [i,t] of held.entries()){
    assert.deepEqual(t.physical,stackLiftAt(start,end,n,i-n,HOME_WAY.stepM));
    assert.deepEqual(t.table,[t.physical]);
    assert(t.rotation[0]===0&&t.rotation[2]===0);
  }
  const stats=measure(held.map(t=>t.physical));
  const invariant=ticks.map(({t,where,heldBy,physical,rotation,launch,end,action,line,pending,business,next,kind,wrist})=>
    [t,where,heldBy,t>held[0].t&&t<held.at(-1).t?null:physical,rotation,launch,end,action,line,pending,business,next,kind,wrist]);
  return {summary,check,stats,start,end,launch:held[0].launch,firstAir:ticks.find(t=>t.where==="air")?.t,
    invariantHash:digest(invariant),physicalHash:digest(ticks.map(t=>t.physical))};
});
const grid={};
for(let ix=-24;ix<=48;ix++)for(let iz=-38;iz<=38;iz++){
  const x=ix/20,z=iz/20,p=[x,h/2,z],clear={};
  sweep(p,p,clear);
  if(Math.min(...Object.values(clear))<0)continue;
  const m=MEN_SOLIDS.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<Math.hypot(x-b.x,z-b.z)?a:b);
  const hand=holdPointOf(m.name);
  for(const n of [36,40,44]){
    const poses=Array.from({length:n+1},(_,i)=>stackLiftAt(p,hand,n,i-n,HOME_WAY.stepM));
    assert.deepEqual(poses[0],p);
    assert.deepEqual(poses.at(-1),hand);
    const {peakMm,clearanceMm,straightMm}=measure(poses);
    grid[[x,z,n].join(",")]={hash:digest(poses),peakMm,straightMm,clearanceMm,man:m.name};
  }
}
const totals=g=>({cases:Object.keys(g).length,over50:Object.values(g).filter(o=>o.peakMm>50).length,
  impossibleEvenStraight:Object.entries(g).filter(([k,o])=>o.straightMm>Number(k.split(",")[2])*50).length,
  clearanceNotCertified:Object.values(g).filter(o=>Math.min(...Object.values(o.clearanceMm))<0).length});
if(!before){
  writeFileSync(output,JSON.stringify({commit,tree,grid,real}));
}else{
  const base=read(before);
  const changes=Object.keys(grid).filter(k=>grid[k].hash!==base.grid[k].hash);
  const min={},byMan={},byWait={};
  for(const k of changes){
    const {peakMm,clearanceMm,man}=grid[k],n=k.split(",")[2];
    assert(peakMm<=50 && peakMm<base.grid[k].peakMm);
    assert(Math.min(...Object.values(clearanceMm))>=0);
    for(const [key,v] of Object.entries(clearanceMm))min[key]=Math.min(min[key]??Infinity,v);
    byMan[man]=(byMan[man]??0)+1;
    byWait[n]=(byWait[n]??0)+1;
  }
  for(const [i,r] of real.entries()){
    const old=base.real[i];
    assert(r.invariantHash===old.invariantHash&&r.summary.schedule===old.summary.schedule&&r.summary.random===old.summary.random);
    assert(Object.values(r.check).every(Boolean)&&r.stats.peakMm<=50);
  }
  const results={base:{commit:base.commit,tree:base.tree,real:base.real,grid:totals(base.grid)},
    candidate:{commit,tree,real,grid:totals(grid)},changes:{count:changes.length,byMan,byWait,
    minimumClearanceMm:min,peakMm:Math.max(...changes.map(k=>grid[k].peakMm)),keys:changes}};
  writeFileSync(output,JSON.stringify(results,null,2)+"\n");
}
