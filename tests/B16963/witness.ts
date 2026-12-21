import { expect } from "vitest";
import { SHOP_ITEMS, type ShopItemId } from "../../src/shop/catalog";
import { playNight, PLATE_TICKS, LOCKOUT_TICKS, type Left, type Tally } from "../shop.nomoney-nights";
import { playCue } from "../B16962/inputs";
import { guardClockTicks } from "../../src/shop/buying";
import { plateFromWorld, plateText } from "../../src/shop/plate";

export type Pin = {item: ShopItemId; pressed: number; left: number; dollars: number; price: number; g102: number};

// The archive still has eleven cases. 35/7 acquired additional unpaid orders:
// assert the entire departure list, not just the suffix matching the old names.
export function locked(seed: number, old: Pin[]): Pin[] {
  switch(seed) {
    case 18: return old.map(o => ({...o, left: 13563 + (o.left - 13327), g102: 12364}));
    case 198: return old.map(o => ({...o, left: 8568 + 213}));
    case 35: return [
      {item:"ball", pressed:2431, left:7896+4, dollars:0, price:10, g102:3342},
      ...old.map(o => ({...o, left:7896+456})),
    ];
    case 7: return [
      {item:"firecrackers", pressed:1831, left:6436+505, dollars:0, price:20, g102:2184},
      ...old.map(o => ({...o, left:6436+505})),
    ];
    default: return old;
  }
}

// Reconcile paid orders against both independent game spend events and
// shop history. The bounded 18 rotation ends with one paid camera en route.
export function ledger(rows: Left[], tally: Tally, count: number, total: number, pendingCamera = false) {
  const bill = tally.bill!;
  const sales = tally.served.map(s => ({
    item:s.item, dollars:SHOP_ITEMS.find(i => i.id === s.item)!.price,
  }));
  expect(tally.served).toHaveLength(count);
  expect(bill.deliveries).toEqual(sales);
  expect(bill.debits.map(({item,dollars}) => ({item,dollars}))).toEqual(
    pendingCamera ? [...sales,{item:"camera",dollars:40}] : sales);
  expect(bill.debits.reduce((sum,d) => sum+d.dollars,0)).toBe(total);
  if (pendingCamera) expect(bill.debits.at(-1)?.tick).toBe(13532);
  for (const [i,s] of tally.served.entries()) {
    expect(bill.debits[i].tick).toBeGreaterThanOrEqual(s.pressed);
    expect(bill.debits[i].tick).toBeLessThanOrEqual(s.served);
    if (i) expect(s.pressed).toBeGreaterThan(tally.served[i-1].pressed);
    expect(rows.some(o => o.pressed === s.pressed)).toBe(false);
  }
  expect(tally.byTheGuard).toBe(rows.filter(o => o.by === "guard").length);
  for (const o of rows) {
    const shorts=rows.filter(p => p.left === o.left && p.by === "short").length;
    expect(o.shortsListed).toBe(shorts);
    expect(o.events).toEqual(Array(shorts).fill("buy.short"));
    expect(o.eventsBefore).toEqual([]);
    expect([o.word,o.ticksSaid,o.after,o.apart]).toEqual([o.by==="guard"?"TABLE'S FULL":"NO MONEY",180,"BUY",0]);
    if (o.by==="short") expect(o.dollars).toBeLessThan(o.price);
  }
}

export function witness(seed: 18|30|51|166, end: number) {
  const at=({18:13760,30:5592,51:18303,166:22151})[seed];
  const targets: [ShopItemId,number][]=seed===18 ? [["hairspray",8731]]
    : seed===30 ? [["lighter",1831],["glass",2431]]
    : seed===51 ? [["darts",8131],["ball",8431]] : [["clippers",19831]];
  const edges=targets.map(()=>[] as string[]);
  const result = playCue(seed,end,true,(tick,w,shop)=>{
    if(tick!==at-1 && tick!==at && tick!==at+179 && tick!==at+180) return;
    for(const [i,[item,pressed]] of targets.entries()) {
      const word=plateText(plateFromWorld(w.shop,item));
      expect(plateText(shop.plate(item))).toBe(word);
      edges[i].push(word);
      if(tick===at-1) {
        const order=shop.buying.queue[i];
        expect([order.itemId,order.orderedAtTick-(shop.tick-tick)+1,order.paid]).toEqual([item,pressed,false]);
        if(seed===51 && i===0) expect(guardClockTicks(order,shop.tick)).toBe(1799);
      }
    }
  });
  for(const [i,[item]] of targets.entries()) {
    const word=item==="darts"?"TABLE'S FULL":"NO MONEY";
    expect(edges[i]).toEqual(["ORDERED",word,word,"BUY"]);
  }
  const {rows,tally,slides,signals,taps,shifts}=result;
  const [count,total]=({18:[14,270],30:[13,250],51:[16,250],166:[17,390]})[seed];
  ledger(rows,tally,count,total);
  expect(new Set(slides.map(s => s[2])).size).toBe(count);
  expect(slides.map(([tick,item,,paid,matched]) => ({tick,item,paid,matched}))).toEqual(
    tally.served.map(s => ({tick:s.served-79,item:s.item,paid:true,matched:true})));
  if(seed===18) {
    expect(signals).toContainEqual([5559,"call",20]);
    expect(shifts[5430]).toEqual([5560,"lighter"]);
    expect(tally.noOrder!.find(o=>o.pressed===5561)).toMatchObject({item:"lighter",free:0,events:["buy.short"]});
    expect(tally.served.at(-1)).toEqual({item:"boombox",pressed:8431,served:13563});
    expect(tally.lastTick).toBe(13760+PLATE_TICKS+2);
  } else if(seed===51) {
    expect(taps).toContainEqual([5760,"tonic",30,5,0]);
    expect(signals).toContainEqual([5995,"pot",160]);
    expect(tally.served.at(-1)).toEqual({item:"peanuts",pressed:7831,served:15958});
    expect(tally.lastTick).toBe(18303+PLATE_TICKS+2);
  } else if(seed===30) {
    expect(tally.bill!.debits).toContainEqual({item:"glass",tick:9553,dollars:10});
    expect(taps).toContainEqual([9600,"darts",50,5,10]);
    expect(signals).toContainEqual([9738,"call",10]);
    expect(tally.served.at(-1)).toEqual({item:"ball",pressed:9331,served:13048});
  } else {
    expect(slides.map(([t,id]) => [t,id])).toContainEqual([22056,"extinguisher"]);
    expect(taps).toContainEqual([22126,"darts",20,2,0]);
    expect(tally.served).toContainEqual({item:"extinguisher",pressed:19531,served:22135});
    expect(tally.served.slice(-2).map(s => s.item)).toEqual(["ball","quarters"]);
  }
  console.log("CUE",JSON.stringify({seed,shifts,signals,slides,rows,served:tally.served,debits:tally.bill!.debits,
    replies:tally.replies,ending:tally.ending,farewell:tally.farewell}));
  return result;
}

// The unaltered autoplay rotation, observer OFF, including the complete
// original windows. The separate cue players must never replace this run.
const plans = {
  18: [13706,14,270], 30: [49835,23,380],
  51: [18549,15,260], 166: [30972,16,390],
  35: [8822,8,120], 7: [7170,6,150], 198: [9574,10,150],
} as const;
export type Replay = keyof typeof plans;
type Drop = [ShopItemId, number, number, number, number, number, "short"|"guard"];
const drops: Record<Replay,Drop[]> = {
  18:[["boombox",8431,13280,40,50,12342,"short"]],
  30:[["lighter",1831,5592,0,10,2283,"short"],["glass",2431,5592,0,10,2283,"short"],
    ["darts",9031,16854,0,20,11560,"guard"],["camera",26131,32324,30,40,30098,"short"],
    ["ball",36331,39063,0,10,30098,"short"],["dice",40831,44137,0,10,39495,"short"],
    ["peanuts",41131,44137,0,10,39495,"short"]],
  51:[["dice",7531,15403,0,10,12661,"short"],["peanuts",7831,15403,0,10,12661,"short"]],
  166:[["clippers",19831,22151,20,30,12933,"short"]],
  35:[["ball",2431,7900,0,10,3342,"short"],["quarters",2731,8352,0,10,3342,"short"],["camera",3031,8352,0,40,3342,"short"]],
  7:[["firecrackers",1831,6941,0,20,2184,"short"],["lighter",3331,6941,0,10,2184,"short"]],
  198:[["hairspray",3331,8781,0,20,3201,"short"]],
};
export function rotation(seed: Replay) {
  const [end,count,total] = plans[seed];
  const tally: Tally = { served:[], lastTick:-1, byTheGuard:-1, over:false, noOrder:[], replies:[], shortTicks:[], farewell:[],
    bill:{offers:[],debits:[],antes:[],deliveries:[],wagers:[]} };
  const whole=seed===30 || seed===166;
  const rows=playNight(seed,[7,35].includes(seed),whole?100000:end,undefined,seed===166?1200:PLATE_TICKS,tally);
  console.log("ROTATION",JSON.stringify({seed,rows,served:tally.served,bill:tally.bill,replies:tally.replies,ending:tally.ending}));
  expect([tally.lastTick,tally.over]).toEqual([end,whole]);
  expect(rows.map(o => [o.item,o.pressed,o.left,o.dollars,o.price,o.lastG102,o.by])).toEqual(drops[seed]);
  ledger(rows,tally,count,total,seed===18);
  for(const o of rows) {
    expect(o.earComing).toBe(0);
    if(seed===166) {
      expect(o.left-o.lastG102!).toBeGreaterThanOrEqual(LOCKOUT_TICKS);
      expect(o.earLines).toEqual(["G1.02@22374"]);
    } else {
      expect(o.left-o.lastG102!).toBeLessThan(LOCKOUT_TICKS);
      expect(o.earLines).toEqual([]);
    }
  }
  if(seed===166) {
    expect(tally.replies!.filter(r=>r.observed>=22151)).toEqual([
      {speaker:"Sal",line:"G1.02",moment:"G1.m02",raised:22150,began:22374,observed:22375}]);
    expect(tally.served.at(-1)).toEqual({item:"darts",pressed:22231,served:24287});
  }
  if(seed===30) expect(tally.served.filter(s=>s.item==="darts")).toEqual([{item:"darts",pressed:25231,served:29199}]);
  if(seed===18) expect(tally.noOrder!.find(o=>o.pressed===8731)).toMatchObject({item:"hairspray",free:10,price:20});
  if(seed===51) expect(tally.noOrder!.filter(o=>[8131,8431].includes(o.pressed)).map(o=>[o.item,o.free])).toEqual([["darts",0],["ball",0]]);
  if(seed===35) {
    expect(tally.served.at(-1)).toEqual({item:"darts",pressed:2131,served:7506});
    expect(tally.bill!.wagers).toContainEqual({tick:7896,move:"raise",dollars:40});
    expect(rows[0].left).toBe(7896+4);
  }
  if(seed===7) {
    expect(tally.served.at(-1)).toEqual({item:"flare",pressed:1531,served:6436});
    expect(tally.bill!.wagers).toContainEqual({tick:6071,move:"call",dollars:20});
    expect(rows[0].left).toBe(rows[1].left);
  }
  if(seed===198) expect(tally.served.at(-1)).toEqual({item:"camera",pressed:2731,served:8568});
  return rows;
}
