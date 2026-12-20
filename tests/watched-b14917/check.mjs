// B14917. No game imports: recompute the short arc at 0.1 ms from recorded poses.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function rotate(q,v){
  const a=cross(q,v),b=cross(q,a);
  return v.map((x,j)=>x+2*(q[3]*a[j]+b[j]));
}
function checkArc(m){
  const a=rotate(m.q,[0,1,0]),dir=[a[0]*a[1],a[1]*a[1]-1,a[2]*a[1]];
  const lip=m.p.map((x,j)=>x+.0425*a[j]+.033*dir[j]/Math.hypot(...dir));
  const {q,p,halfM}=m.drawn,inv=[-q[0],-q[1],-q[2],q[3]];
  const norm=xyz=>Math.hypot(...rotate(inv,sub(xyz,p)).map((x,j)=>x/halfM[j]));
  const speed=Math.sqrt(2*9.81*.085);
  let closest=Infinity;
  for(let i=0;i<=1500;i++){
    const t=i*.0001,u=speed*t;
    if(u*Math.hypot(a[0],a[2])>.22)break;
    closest=Math.min(closest,norm([lip[0]+u*a[0],lip[1]+u*Math.min(0,a[1])-4.905*t*t,lip[2]+u*a[2]]));
  }
  const d=m.data, end=d.deliveryMan?[d.deliveryX,d.deliveryY,d.deliveryZ]:[d.wetX,d.wetY,d.wetZ];
  return {lip,end,closest,norm:norm(end)};
}
for(const mode of ["aim"]){
  const hit=mode==="aim",n=Number(hit);
  const r=JSON.parse(gunzipSync(readFileSync("deliver/looks/B14917/receipt.json.gz")));
  const rows=k=>r.events.filter(e=>e[2]===k);
  const game=k=>rows("game").filter(e=>e[3].kind===k).map(e=>e[3]);
  const player=k=>game(k).filter(e=>e.seat==="You");
  const mark=label=>r.marks.find(m=>m.label===label);
  assert(r.stamp.commit==="07fddeca7cceacc0bdf84c825ecbef0f880dc967"&&r.tree==="6558cc81396c505f5fa04a864d5effa230dda070");
  assert(r.cleanStart&&r.cleanEnd&&r.fresh&&r.complete&&r.finishedPoker&&!r.stamp.changes&&!r.errors.length);
  assert(r.dom.length&&r.dom.every(d=>d[1])&&r.mode===mode);
  assert.deepEqual(game("money_spent").map(e=>[e.what,e.to,e.dollars]),[["glass","house",10]]);
  assert.deepEqual(mark("served").bought.map(t=>[t.item,t.uid]),[["glass","bought.1"]]);
  for(const [, ,s] of r.history){
    assert(!s.autoplay&&!s.dodge&&s.total===800);
    assert.deepEqual(s.served.find(g=>g[0]==="glass.You"),["glass.You",null,"table",true,0.5]);
  }
  const steps=r.dom.filter(d=>["KeyE","KeyT"].includes(d[3])&&d[6]>=6664);
  assert.deepEqual(steps.map(d=>[d[0],d[3]]),[["keydown","KeyE"],["keydown","KeyT"],["keyup","KeyT"],["keyup","KeyE"]]);
  assert.deepEqual(steps.map(d=>d[6]),[6809,6999,7035,7070]);
  const flows=r.trace.filter(([, ,m])=>m.flow);
  const arc=checkArc(flows[0][2]);
  console.log(mode,{ticks:r.ticks,trusted:r.dom.length,keys:steps.map(d=>d[6]),flow:flows.map(e=>e[0]),arc});
  assert.deepEqual(flows.map(e=>e[0]),[7035]);
  const m=flows[0][2];
  assert.deepEqual(r.dom.filter(e=>e[6]>=6664&&e[6]<6734&&["keydown","pointerdown","pointerup"].includes(e[0])).map(e=>[e[0],e[3],e[6]]),
    [["keydown","Tab",6664],["pointerup",null,6674],["pointerdown",null,6689],["pointerup",null,6704],["keydown","Tab",6714],["pointerdown",null,6726]]);
  assert.notDeepEqual(mark("05-grip").eye.q,mark("05-look").eye.q);
  assert.deepEqual(mark("05-grip").eye.p,mark("05-look").eye.p);
  assert.deepEqual(m.p,[-.6753009,1.3809345,.2285554]);
  assert.deepEqual(m.head,[-.8152828915942465,1.3210944432996137,.03085838394499364]);
  assert.deepEqual(arc.end,[-.7290114779485086,1.3761752745711826,.15268026537408771]);
  assert(Math.hypot(...sub(m.lip,arc.lip))<1e-6);
  for(const [x,y] of Object.values(m.frame))assert(x>=0&&x<1280&&y>=0&&y<720);
  console.log(m.frame,"projected lip to impact pixels",Math.hypot(...sub(m.frame.lip,m.frame.end)));
  assert.equal(m.temper,hit?3:2);
  assert.equal(m.wet.wetUntil,hit?7514:null);
  assert.equal(m.data.deliveryTick,7034);
  assert.equal(m.data.deliveryL,hit?.005:0);
  if(hit)assert(Math.abs(arc.norm-1)<.001);
  else assert(m.data.wetOn==="rail"&&m.data.wetY===.752&&m.data.wetL===.005&&!m.data.deliveryMan);
  assert.deepEqual(rows("table").filter(e=>e[3].what==="spill").map(e=>[e[0],e[3].id]),[[7035,"bought.1"]]);
  for(const [t,,s] of r.trace){
    assert(Math.hypot(...s.wrist.map((x,i)=>x-s.eye[i]+[.2,.16,0][i]))<=.56);
    if(t>=6564&&t<=(hit?7241:7720))assert.equal(s.holder,"left");
  }
  assert.equal(arc.closest<1,hit);
  assert.equal(flows.some(e=>e[2].data.deliveryMan==="Vince"),hit);
  assert.equal(rows("sound").filter(e=>e[3].id==="liquid.poured"&&e[3].source==="Vince").length,n);
  for(const [name,count] of [["hands.fist.vince",1],["hands.drink.vince",n],["temper.vince.3",n]])
    assert.equal(game("thing_done").filter(e=>e.name===name).length,count);
  for(const line of ["H1.11","H2.05"])assert.equal(rows("talk").filter(e=>e[3].line===line).length,n);
  assert.deepEqual(rows("take").map(e=>e[3]),hit?[["bought.1"]]:[]);
  assert.deepEqual(rows("back").map(e=>e[3].map(g=>g.id)),hit?[["bought.1"]]:[]);
  const paid=s=>s.served.find(t=>t[0]==="bought.1");
  if(hit){
    const at=t=>r.history.find(h=>h[0]===t)[2];
    assert.equal(rows("take")[0][0],7241);
    assert.equal(rows("back")[0][0],12364);
    assert.equal(at(7241).left,"bought.1");
    assert.equal(at(7243).left,null);
    for(const [t,,s] of r.history)if(t>=7242&&t<12364)assert.equal(paid(s)[2],"away");
    assert.equal(paid(at(12365))[2],"table");
    assert.equal(paid(at(12380))[3],true);
  }else assert(!r.history.some(([t,,s])=>t>=6564&&paid(s)?.[2]==="away"));
  assert.deepEqual(player("move").map(e=>[e.move,e.dollars]),[["check",0],["call",20]]);
  assert.deepEqual(player("cards_swapped").map(e=>e.count),[1]);
  assert.deepEqual(player("ante_paid").map(e=>e.dollars),[10,10]);
  assert.deepEqual(game("move_refused"),[]);
  assert.equal(mark("10-next").cash,150);
  assert.equal(mark("10-next").glasses.find(g=>g.id==="bought.1").where,"table");
  assert.deepEqual(r.after,r.before);
  console.log("PASS",mode);
}
