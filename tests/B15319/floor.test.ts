// Table role regression, NOT a joined game, paid input, controller or stage-timing claim.
// One shop wallet/order and one post-purchase cash fixture. Stage and eye samples are supplied;
// the single final fall, rest, accounting and cleanup are production operations.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { createShopEngine } from "../../src/shop/engine";
import { newCoinMemory, coinsStep, writeCoins } from "../../src/shop/coins";
import { madeToRetire } from "../../src/shop/loose";
import { sight, stepBroken } from "../../src/scenes/table/acts";
import { stepBought } from "../../src/scenes/table/bought";
import { kindOf } from "../../src/scenes/table/kinds";
import { makeMoney, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { carry, hold, release } from "../../src/scenes/table/queries";
import { quartersNear, takeQuarters, carryQuarters, releaseQuarters, stepQuarters } from "../../src/scenes/table/quarters";
import { layAt, makeThing, stepFreeThings } from "../../src/scenes/table/things";

it("one handled quarter below overflow: keep through play and both sight vetoes; tidy in the first safe gap",()=>{
  const w=emptyWorld(config,1987,"live"), clock=clockNumbers(), input=stillInputs(0,config);
  const shop=createShopEngine(), mem=newCoinMemory(), table=w.things;
  const log:unknown[]=[];
  const coins=()=>table.list.filter(t=>t.kind==="quarter");
  const cash=()=>[shop.availableDollars,w.shop.card.dollars,
    ...(["Sal","Vince","Donnie","You"] as const).map(s=>worthOf(moneyOf(table,s))*config.game.stackValue),
    worthOf(potOf(table))*config.game.stackValue];
  const counts=()=>[coins().length,coins().filter(t=>t.where!=="away").length,shop.looseQuartersMade,
    w.shop.coinCount?.made,w.shop.coinCount?.gathered,w.shop.coinCount?.inGlass];
  const account=()=>{
    expect(coinsStep(w,w.tick,mem).ask).toEqual([]);
    writeCoins(w.shop,mem);
    expect(w.shop.coinsTaken).toBeUndefined();
    expect(w.shop.coinReach).toBeUndefined();
    expect(cash()).toEqual([190,190,200,200,200,190,0]);
    expect(w.shop.bought).toHaveLength(1);
    expect(madeToRetire(table.list,w.hands.head,"quarter",config.shop.maxLooseOfAKind)).toEqual([]);
  };
  const stage=(name:"none"|"pot",n:number)=>{w.game.view={stage:name,handNumber:n,nightOver:false} as never;};
  const zero:Vec3=[0,0,0];
  const pose=(p:Vec3):Pose=>({p:[...p],q:[0,0,0,1]});
  try{
    expect(shop.availableDollars).toBe(200);
    shop.buyDirect("quarters");
    for(let i=0;i<1200 && !shop.buying.purchaseHistory.length;i++)shop.step();
    const order=shop.buying.purchaseHistory[0];
    expect(order?.itemId).toBe("quarters");
    const uid=order.uid;
    // The table's served roll location and four post-charge piles are fixture inputs.
    makeThing(table,"quarters",[0,.90,0],{id:uid,owner:"You",data:{bought:uid,item:"quarters"}});
    for(const s of ["Sal","Vince","Donnie","You"] as const)makeMoney(table,s,s==="You"?9:10,2);
    w.tick=shop.tick;
    shop.useItem({item:"quarters",kind:"crack_roll"},{uid,kind:"quarters"});
    shop.syncWorld(w);
    log.push(["crack",w.tick,uid,cash(),structuredClone(w.shop.made)]);
    expect(w.shop.made).toMatchObject([{kind:"quarter",from:uid,count:9}]);
    stepBought(w,++w.tick,clock);
    expect(table.list.find(t=>t.id===uid)?.where).toBe("away");
    expect(shop.buying.looseItems.some(t=>t.uid===uid)).toBe(false);
    expect(new Set(coins().map(t=>t.id)).size).toBe(9);
    // Deliberate fixture layout: just two scoop neighbours. No other loose change in the room.
    const spread=()=>coins().forEach((c,i)=>layAt(table,c,i<2?i*.026:(i-5)*.045,i<2?0:-.22,[0,0,0,1]));
    spread();
    account();
    expect(counts()).toEqual([9,9,9,9,0,0]);
    const [a,b]=coins();
    stage("pot",1);
    const hand=input.hands.right;
    hand.tracked=true; hand.curl=[1,1,1,1,1]; delete hand.holds;
    const grasp=(grip:Pose)=>{
      const near=quartersNear(w,"right",a.id,hand,grip);
      expect(hold(table,a.id,"right",grip)).toBe(true);
      w.hands.right.holds=a.id;
      takeQuarters(table,a.id,"right",grip,near);
      carryQuarters(table,a.id,"right");
      return coins().filter(t=>t.heldBy==="right").map(t=>t.id);
    };
    const drop=()=>{
      releaseQuarters(table,a.id,"right",null,zero,zero,[],w.tick);
      release(table,a.id,zero,zero,[],w.tick);
      w.hands.right.holds=null;
    };
    const pair=grasp(pose(a.p));
    expect(pair).toEqual([a.id,b.id]);
    expect(b.data.quarterWith).toBe(a.id);
    log.push(["scoop","right",w.tick,pair]);
    ++w.tick;drop();
    expect(coins().some(t=>t.heldBy!==null)).toBe(false);
    // End the scoop control on the felt. Re-space the same nine on felt, not on the floor.
    spread();stepQuarters(w);
    expect(b.data.quarterWith).toBeUndefined();
    hand.curl=[.1,.1,.1,.1,.1]; hand.pinch=1;
    ++w.tick;
    expect(grasp(pose(a.p))).toEqual([a.id]);
    carry(table,a.id,"right",pose([.40,1.06,1.35]));
    ++w.tick;hand.pinch=0;drop();
    const released=w.tick;
    log.push(["single release",released,a.id,[...a.p],a.data.quarterAt]);
    expect(a.data.quarterAt).toBe(released);
    let landed=-1;
    for(let j=0;j<360;j++){
      table.happened.length=0;
      stepFreeThings(table,clock,w.tick);
      stepQuarters(w);
      account();
      if(a.where==="floor"&&landed<0)landed=w.tick;
      if(a.where==="floor"&&a.asleep)break;
      w.tick++;
    }
    log.push(["rest",landed,w.tick,a.where,a.asleep,[...a.p],a.v,a.w,{...a.data}]);
    expect(landed).toBeGreaterThan(released);
    expect(a).toMatchObject({where:"floor",asleep:true,heldBy:null,data:{from:uid,quarterAt:-1}});
    expect(coins().filter(c=>c.where==="floor").map(c=>c.id)).toEqual([a.id]);
    const siblings=()=>coins().filter(c=>c!==a).map(c=>[c.id,c.where,[...c.p],c.heldBy]);
    const unchanged=siblings();
    const at:Vec3=[...a.p], eye:Vec3=[at[0],1.2,at[2]-.55];
    const halfAngle=Math.atan2(eye[1]-at[1],.55)/2;
    const seen:Pose={p:eye,q:[0,Math.cos(halfAngle),Math.sin(halfAngle),0]};
    const hidden=pose(eye);
    const radius=Math.hypot(...kindOf("quarter").size)/2;
    const outside=(p?:Pose)=>sight(p,70)?.outside(...at,radius)??null;
    log.push(["eyes",seen,hidden,radius,at[2]-eye[2]-radius-.06]);
    expect([outside(seen),outside(hidden),outside(undefined)]).toEqual([false,true,null]);
    const sample=(why:string,raw:Pose|undefined,tracked:Pose)=>{
      ++w.tick; table.happened.length=0;
      w.hands.head=tracked;
      stepBroken(w,raw,w.tick,clock,70,input.hands);
      account();
      log.push([why,w.tick,outside(raw),outside(tracked),a.where,counts()]);
      expect(siblings()).toEqual(unchanged);
      expect(table.happened).toEqual([]);
      return a.where;
    };
    const keep=(why:string,raw:Pose|undefined=hidden,tracked=hidden)=>{
      expect(sample(why,raw,tracked)).toBe("floor");
      expect(counts()).toEqual([9,9,9,9,0,0]);
    };
    // Deliberately supplied veto states. These are not a timeline of game transitions.
    stage("none",0);keep("pre-hand");
    stage("pot",1);keep("during pot");
    stage("none",1);
    keep("both see",seen,seen);
    keep("input sees",seen);
    keep("tracked sees",hidden,seen);
    expect(sample("no reliable head",undefined,hidden)).toBe("floor");
    input.hands.left.pendingPickup=a.id; keep("left pending"); delete input.hands.left.pendingPickup;
    input.hands.right.pendingPickup=a.id; keep("right pending"); delete input.hands.right.pendingPickup;
    w.hands.left.holds=a.id; keep("left grip claims"); w.hands.left.holds=null;
    input.hands.right.holds=a.id; keep("right input claims"); delete input.hands.right.holds;
    w.shop.reservedQuarters=[a.id]; keep("reserved"); delete w.shop.reservedQuarters;
    const first=sample("eligible",hidden,hidden), second=sample("repeat",hidden,hidden);
    expect([first,second,counts()]).toEqual(["away","away",[9,8,9,9,0,0]]);
  }finally{
    console.log("B15319",JSON.stringify({log,cash:cash(),counts:counts(),tick:w.tick}));
  }
});
