// Kit 13 §5: rail stroke from table.quarterthrow. The order is a press; no named holds or use actions.
import {it,expect} from "vitest";
import {config} from "../src/core/config";
import {createEngine} from "../src/core/engine";
import {makeSystems} from "../src/core/systems";
import {stillInputs,type Vec3,type Thing} from "../src/core/world";
import {pinchPointLocal} from "../src/hands/skeleton";
import {TABLE,SEATS} from "../src/scenes/table";
import {controllerHands,GRIP_TO_WRIST} from "../src/hands/sources/controllers";
import {add,sub,scale,norm} from "../src/hands/math";
import {moneyOf,potOf,worthOf} from "../src/scenes/table/money";
import {readTheList} from "../src/sound/testing/listread";

const night = async(native=false)=>{
  await readTheList();
  const set=makeSystems(),e=createEngine({seed:1987,mode:"capture",preset:"night.first",config,systems:set.systems,autoplay:true});
  const w=e.world,hz=config.clock.tickHz;
  for(let i=0;i<15000&&w.game.view?.stage!=="before_draw";i++)e.step(1);
  for(let i=0;i<3000&&(w.men.Sal.action!=="idle"||w.things.waitingDeal!==null||w.things.list.some(t=>(t.kind==="card"||t.kind==="stack")&&t.data.path===true));i++)e.step(1);
  const off=pinchPointLocal("right"),wr:Vec3=[.3,1.1,.75];
  let pinch=0,buy=false,grip=0;
  let lost=false,leftTrigger=0,leftGrip=0;
  const left:Vec3=[-.3,1.08,.72];
  const seat=stillInputs(w.tick,config);
  const controls=controllerHands(()=>({
    head:seat.head,
    right:{grip:lost?null:{p:sub(wr,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:pinch,squeeze:grip},
    left:{grip:{p:sub(left,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:leftTrigger,squeeze:leftGrip},
  }),seat);
  e.setSource({name:native?"controllers":"scripted",at:(tick,world)=>{
    const a=native?controls.at(tick,world):stillInputs(tick,config);
    if(!native)a.hands.right={tracked:true,wrist:{p:[...wr],q:[0,0,0,1]},pinch,curl:[pinch,pinch,grip,grip,grip],joints:null};
    if(buy){a.presses.push("shop.buy:quarters");buy=false}
    return a;
  }});
  const coins=()=>w.things.list.filter(t=>t.kind==="quarter");
  const got=new Set<string>(),released=new Set<string>(),releaseTicks=new Set<number>(),foreign=new Set<string>();
  let checking=false;
  let most=0,rail=-1,ended=-1,dealt=-1;
  const hits:string[]=[],landed:string[]=[];
  const step=()=>{
    const before=coins().filter(t=>t.heldBy==="right");
    e.step(1);
    for(const h of w.game.happenings){
      if(h.kind==="hand_ended"&&ended<0)ended=w.tick;
      if(h.kind==="deal_done"&&ended>0&&dealt<0)dealt=w.tick;
    }
    for(const row of w.things.happened)if(got.has(row.id)){
      if(row.what==="hit"&&["Donnie","Sal","Vince"].includes(String(row.on)))hits.push([row.id,row.on,w.tick-1].join(":"));
      if(row.what==="landed")landed.push([row.id,row.on,w.tick-1].join(":"));
    }
    for(const t of before)if(t.heldBy===null){released.add(t.id);releaseTicks.add(w.tick-1)}
    if(checking)for(const t of w.things.list)if(t.heldBy==="right"&&t.kind!=="quarter")foreign.add(t.id);
    const held=coins().filter(t=>t.heldBy==="right");
    most=Math.max(most,held.length);
    for(const t of held)got.add(t.id);
    if(w.things.happened.some(h=>h.what==="struck"&&h.on==="rail"))rail=w.tick-1;
  };
  const go=(p:Vec3,ticks:number,mps=1)=>{
    for(let i=0;i<ticks;i++){
      const d=p.map((x,j)=>x-wr[j]!-off[j]!);
      const scale=Math.min(1,mps/hz/Math.max(1e-8,Math.hypot(...d)));
      for(let j=0;j<3;j++)wr[j]+=scale*d[j]!;
      step();
    }
  };
  const reach=(p:Vec3)=>{
    go([p[0],p[1]+.12,p[2]],90);
    go(p,40,.3);
    for(let i=0;i<6;i++)step();
  };
  step();step();buy=true;
  let roll:Thing|undefined;
  for(let i=0;i<6000&&!roll;i++){
    step();roll=w.things.list.find(t=>t.kind==="quarters"&&t.where==="table"&&t.asleep&&t.data.path!==true);
  }
  expect(roll).toBeDefined();
  reach([...roll!.p]);pinch=1;
  for(let i=0;i<8&&w.hands.right.holds!==roll!.id;i++)step();
  expect(w.hands.right.holds).toBe(roll!.id);
  const z=Math.sqrt(((TABLE.feltRadius+TABLE.radius)/2)**2-.04),y=TABLE.feltY+TABLE.railRise;
  go([.2,y+.2,z],94);
  for(let i=0;i<40&&rail<0;i++)go([.2,y-.02,z],1,1.5);
  expect(rail).toBeGreaterThan(0);pinch=0;
  for(let i=0;i<30&&!coins().length;i++)step();
  go([.3,1.1,.75],40);
  for(let i=0;i<600&&!coins().every(t=>t.asleep||t.where==="away");i++)step();
  expect(coins()).toHaveLength(9);
  const on=coins().filter(t=>t.where==="table"&&t.heldBy===null&&t.asleep);
  const dist=(a:Vec3,b:Vec3)=>Math.hypot(...a.map((x,j)=>x-b[j]!));
  const [a,b]=on.flatMap((t,i)=>on.slice(i+1).map(o=>[t,o] as const)).sort(([a,b],[c,d])=>dist(a.p,b.p)-dist(c.p,d.p))[0]!;
  const aim=a.p.map((x,i)=>(x+b.p[i]!)/2) as Vec3;
  reach(aim);
  expect([a,b].every(t=>dist(t.p,aim)<.01215),"the close is over both discs").toBe(true);
  const beforeIds=coins().map(t=>t.id);
  checking=true;
  const leftAt=(target:Vec3,ticks=100,speed=1,alsoRight?:Vec3)=>{
    for(let i=0;i<ticks;i++){
      const delta=sub(target,add(left,pinchPointLocal("left")));
      const move=scale(delta,Math.min(1,speed/hz/Math.max(1e-8,Math.hypot(...delta))));
      for(let j=0;j<3;j++)left[j]+=move[j]!;
      if(alsoRight)go(alsoRight,1,speed);
      else step();
    }
  };
  return {w,go,step,coins,got,foreign,released,releaseTicks,beforeIds,hits,landed,
    leftAt,aim,triggerLeft:(v:number)=>{leftTrigger=v},
    gripLeft:(v:number)=>{leftGrip=v},
    heard:()=>set.shop.heardByHands().filter(x=>x.by==="throw"&&x.what==="quarters.throw_at_man"),
    close:(trigger:number,squeeze:number)=>{pinch=trigger;grip=squeeze},
    lose:()=>{lost=true}, most:()=>most,ended:()=>ended,dealt:()=>dealt,
    answers:()=>set.shop.dispatchedEvents().map(x=>x.event).filter(x=>x.startsWith("use.quarters.hit."))};
};

it.each(["pinch","fist"] as const)("one tracked hand: %s on the same pair of loose quarters",async(mode)=>{
  const n=await night();
  const {w,go,step,coins,got,foreign,released,releaseTicks,beforeIds}=n;
  n.close(1,mode==="fist"?1:0);
  for(let i=0;i<12;i++)step();
  go([.25,1,.55],95);
  go([.45,1,.35],8,2);
  n.close(0,0);
  go([.45,1,.35],8,2);
  const most=n.most();
  console.log({mode,most,got:[...got],released:[...released],releaseTicks:[...releaseTicks],foreign:[...foreign],other:coins().filter(t=>!got.has(t.id)).map(t=>[t.id,t.where])});
  expect(coins().map(t=>t.id)).toEqual(beforeIds);
  expect(foreign.size).toBe(0);
  expect(w.hands.right.holds).toBeNull();
  expect(coins().filter(t=>t.heldBy!==null)).toHaveLength(0);
  expect(got.size).toBeGreaterThan(0);
  expect(got.size).toBe(most);
  expect(released.size).toBe(got.size);
  expect(releaseTicks.size).toBe(1);
  if(mode==="pinch")expect(most).toBe(1);
  else expect(most,"kit §5 throwing a handful requires at least two coins in one hand at once").toBeGreaterThan(1);
},120000);

const pastDeal=(n:Awaited<ReturnType<typeof night>>)=>{
  const {w,step}=n;
  for(let i=0;i<15000&&(n.dealt()<0||w.tick<n.dealt()+285);i++)step();
  expect(n.ended()).toBeGreaterThan(0);
  expect(n.dealt()).toBeGreaterThan(n.ended());
  for(const s of ["You","Sal","Vince","Donnie"] as const){
    expect(w.things.list.filter(t=>t.kind==="card"&&t.owner===s)).toHaveLength(5);
    expect(worthOf(moneyOf(w.things,s))).toBe(w.game.view!.seats[s].stacks);
  }
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  expect(n.coins().map(t=>t.id)).toEqual(n.beforeIds);
  expect(n.coins().every(t=>t.data.quarterThrow===undefined&&t.data.quarterWith===undefined)).toBe(true);
  console.log("checked through",n.ended(),n.dealt(),w.tick,n.heard(),n.answers());
};

// Two different controller grips. The left flight to Donnie takes six ticks
// longer than the right. Release together, or stagger at the two sides of
// the same-event gate (addendum 001 §4, talk.betweenCausesSeconds).
it.each([0,83,84])("two controller groups: second release +%i ticks",async(delay)=>{
  const n=await night(true);
  const {w,coins,leftAt,step,aim}=n;
  const far=coins().sort((a,b)=>Math.hypot(...sub(b.p,aim))-Math.hypot(...sub(a.p,aim)))[0]!;
  leftAt([...far.p]);
  n.gripLeft(1);
  n.close(0,1);
  for(let i=0;i<12;i++)step();
  const left=coins().filter(t=>t.heldBy==="left"),right=coins().filter(t=>t.heldBy==="right");
  const ids=[w.hands.left.holds,w.hands.right.holds];
  console.log("groups",ids,left.map(t=>t.id),right.map(t=>t.id));
  expect(left.length).toBeGreaterThan(1);
  expect(right.length).toBeGreaterThan(1);
  expect(ids[0]).not.toBe(ids[1]);
  const man:Vec3=[SEATS.Donnie.at[0],1,SEATS.Donnie.at[1]];
  const speed=3.6;
  const start=(p:Vec3)=>sub(p,scale(norm(sub(man,p)),speed*8/config.clock.tickHz));
  leftAt(start([.02,1.12,.56]),100,1,start([.35,1,.55]));
  for(let i=0;i<8;i++)step();
  if(delay===0){
    leftAt(man,8,speed,man);
    n.gripLeft(0);
  }else n.go(man,8,speed);
  n.close(0,0);
  const releaseTick=w.tick;
  step();
  const check=(group:Thing[],id:string|null,tick:number)=>{for(const t of group){
    expect(t.heldBy).toBeNull();
    expect(t.data.quarterThrow).toBe(id);
    expect(t.data.quarterAt).toBe(tick);
  }};
  check(right,ids[1]!,releaseTick);
  if(delay===0)check(left,ids[0]!,releaseTick);
  const hits=new Set<string>();
  for(let i=0;i<180;i++){
    if(delay>0&&w.tick===releaseTick+delay-8){
      expect(left.every(t=>t.heldBy==="left")).toBe(true);
      leftAt(man,8,speed);
      n.gripLeft(0);
    }
    step();
    if(delay>0&&w.tick===releaseTick+delay+1)check(left,ids[0]!,releaseTick+delay);
    for(const h of w.things.happened)if(h.what==="hit"&&h.on==="Donnie")hits.add(h.id);
  }
  console.log("joint",releaseTick,[...hits],n.heard(),n.answers());
  expect(hits).toEqual(new Set([...left,...right].map(t=>t.id)));
  expect(n.heard()).toHaveLength(2);
  const gap=n.heard()[1]!.tick-n.heard()[0]!.tick;
  const gate=config.clock.tickHz*config.talk.betweenCausesSeconds;
  expect(gate).toBe(90);
  expect(gap).toBe(delay+6);
  expect(n.answers()).toEqual(Array(gap<gate?1:2).fill("use.quarters.hit.donnie"));
  const answers=n.answers();
  pastDeal(n);
  expect(n.heard()).toHaveLength(2);
  expect(n.answers()).toEqual(answers);
  expect(coins().every(t=>t.heldBy===null)).toBe(true);
},120000);

it("controller regrips the primary in flight while other coins still reach Donnie",async()=>{
  const n=await night(true);
  const {w,go,step,coins}=n;
  n.close(0,1);
  for(let i=0;i<12;i++)step();
  const first=coins().find(t=>t.id===w.hands.right.holds)!;
  const mates=coins().filter(t=>t.heldBy==="right"&&t!==first);
  expect(mates.length).toBeGreaterThan(0);
  const from:Vec3=[.35,1,.55];
  const man:Vec3=[SEATS.Donnie.at[0],1,SEATS.Donnie.at[1]];
  go(sub(from,scale(norm(sub(man,from)),30/config.clock.tickHz)),90,.8);
  for(let i=0;i<8;i++)step();
  go(man,10,3);
  n.close(0,0);
  const tick=w.tick;
  step();
  console.log("regrab before",tick,first.id,first.p,first.v,mates[0]!.p,w.hands.right.wrist.p);
  n.close(1,0);
  step();
  console.log("regrab after",w.tick-1,w.hands.right.holds,first.p);
  expect(w.hands.right.holds).toBe(first.id);
  expect(first.data.quarterAt).toBe(-1);
  for(const t of mates){
    expect(t.where).toBe("air");
    expect(t.data.quarterAt).toBe(tick);
    expect(t.data.quarterThrow).toBe(first.id);
  }
  for(let i=0;i<180;i++)step();
  console.log("after regrab",n.hits,n.heard(),n.answers());
  expect(n.hits.some(x=>x.startsWith(first.id+":"))).toBe(false);
  expect(new Set(n.hits.map(x=>x.split(":")[0]))).toEqual(new Set(mates.map(t=>t.id)));
  expect(n.heard()).toHaveLength(1);
  pastDeal(n);
  expect(w.hands.right.holds).toBe(first.id);
  expect(mates.every(t=>t.heldBy===null)).toBe(true);
  expect(n.heard()).toHaveLength(1);
  expect(n.answers()).toEqual(["use.quarters.hit.donnie"]);
},120000);

it.each(["hit","miss","loss","trigger","deal","both"] as const)("controller quarters: %s",async(mode)=>{
  const n=await night(true);
  const {w,go,step,coins,got,foreign,released,releaseTicks,beforeIds,hits,landed}=n;
  if(mode==="both"){n.leftAt(n.aim);n.triggerLeft(1);}
  n.close(mode==="trigger"?1:0,mode==="trigger"?0:1);
  for(let i=0;i<12;i++)step();
  const held=coins().filter(t=>t.heldBy==="right");
  console.log({mode,held:held.map(t=>t.id),primary:w.hands.right.holds,left:w.hands.left.holds});
  if(mode==="trigger")expect(held).toHaveLength(1);
  else expect(held.length).toBeGreaterThan(1);
  if(mode==="both"){
    const other=coins().filter(t=>t.heldBy==="left");
    expect(other).toHaveLength(1);
    expect(w.hands.left.holds).toBe(other[0]!.id);
    expect(got.has(other[0]!.id)).toBe(false);
    n.close(0,0);
    for(let i=0;i<12;i++)step();
    expect(other[0]!.heldBy).toBe("left");
    expect(held.every(t=>t.heldBy===null)).toBe(true);
    n.triggerLeft(0);
    for(let i=0;i<12;i++)step();
    expect(coins().every(t=>t.heldBy===null)).toBe(true);
    return;
  }
  const from:Vec3=[.35,1,.55];
  const toward:Vec3=[SEATS.Donnie.at[0],1,SEATS.Donnie.at[1]];
  const u=norm(sub(toward,from)),speed=3;
  go(sub(from,scale(u,speed*10/config.clock.tickHz)),90,.8);
  for(let i=0;i<8;i++)step();
  if(mode==="deal"){
    for(let i=0;i<15000&&(n.dealt()<0||w.tick<n.dealt()+285);i++)step();
    console.log({ended:n.ended(),dealt:n.dealt(),tick:w.tick,held:held.map(t=>t.heldBy)});
    expect(n.ended()).toBeGreaterThan(0);
    expect(n.dealt()).toBeGreaterThan(n.ended());
    expect(released.size).toBe(0);
    expect(held.every(t=>t.heldBy==="right"&&t.where==="hand")).toBe(true);
    for(const s of ["You","Sal","Vince","Donnie"] as const){
      expect(w.things.list.filter(t=>t.kind==="card"&&t.owner===s)).toHaveLength(5);
      expect(worthOf(moneyOf(w.things,s))).toBe(w.game.view!.seats[s].stacks);
    }
    expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  }
  if(mode!=="miss")go(add(from,u),10,speed);
  if(mode==="loss")n.lose();
  else n.close(0,0);
  step();
  if(mode==="loss")for(const t of held){
    expect(t.data.quarterAt).toBe(-1);
    expect([t.v[0],t.v[2],...t.w]).toEqual([0,0,0,0,0]);
  }
  go([.3,1.1,.75],40);
  for(let i=0;i<250;i++)step();
  console.log({mode,hits,answers:n.answers(),landed:landed.slice(0,10),released:[...released],tick:[...releaseTicks]});
  expect(released).toEqual(got);
  expect(releaseTicks.size).toBe(1);
  expect(foreign.size).toBe(0);
  expect(coins().map(t=>t.id)).toEqual(beforeIds);
  expect(coins().every(t=>t.heldBy===null&&t.data.quarterWith===undefined)).toBe(true);
  if(mode==="hit"||mode==="trigger"||mode==="deal"){
    expect(new Set(hits.map(x=>x.split(":")[0]))).toEqual(got);
    expect(n.answers()).toEqual(["use.quarters.hit.donnie"]);
  }else{
    expect(hits).toHaveLength(0);
    expect(n.answers()).toEqual([]);
  }
},120000);
