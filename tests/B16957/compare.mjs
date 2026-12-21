// One revision per process. Observe only: all inputs and step outputs belong
// to the stock night player; no control, game state or gate is replaced.
import { resolve } from "node:path";
const root = resolve(process.argv[2]);
const { readTheList } = await import(root+"/src/sound/testing/listread.ts");
const { ShopEngine } = await import(root+"/src/shop/engine.ts");
const { SHOP_ITEMS } = await import(root+"/src/shop/catalog.ts");
const { playNight, PLATE_TICKS } = await import(root+"/tests/shop.nomoney-nights.ts");
console.log((await readTheList({root})).said);
let world, trace;
const P=ShopEngine.prototype;
const { buyDirect, settlePendingPayment, step }=P;
P.settlePendingPayment=function(g,w) {
  world=w;
  if (w) for (const h of w.game.happenings) {
    if (h.kind==="move" && h.seat==="You") trace.moves.push([w.tick+1,h.dollars,h.move]);
    if (h.kind==="move_refused") trace.refused.push([w.tick+1,h.tried,h.reason]);
  }
  return settlePendingPayment.apply(this,arguments);
};
P.buyDirect=function(item) {
  const pressed=this.tick+1, free=this.availableDollars, cash=world?.game.view?.seats.You.dollars;
  const standing=this.buying.queue.length, price=SHOP_ITEMS.find(i=>i.id===item).price;
  const outcome=buyDirect.apply(this,arguments);
  const o=outcome.order;
  trace.taps.push([pressed,item,cash,standing,free,price,o?.orderId??null,outcome.menu.blockedReason??null]);
  if(o) trace.orders[o.orderId]={item,pressed,price,cash,free,uid:o.uid,phases:[]};
  return outcome;
};
P.step=function(g) {
  const q=this.buying.queue,t=this.tick+1;
  const head=q[0], before=q.slice();
  const flags=["level1TalkActive","salDealing","salTakesMoney","tableWaitsOnSal","takeOffRuns","holdNewPrice","openingSquare"];
  if (head && head.phase==="queued" && g.holdNewPrice && !g.tableWaitsOnSal && !g.salDealing &&
      !g.level1TalkActive && !g.salTakesMoney && trace.orders[head.orderId] && !trace.orders[head.orderId].held)
    trace.orders[head.orderId].held=[t,world.men.Sal.action];
  const result=step.apply(this,arguments);
  for (const o of before) {
    const row=trace.orders[o.orderId];
    if(!row)continue;
    if(o.paid && !row.paid)row.paid=t;
    if(o.betLeftShort && !row.betShort) row.betShort=t;
    if(o.phase!==row.phases.at(-1)?.[1])row.phases.push([t,o.phase]);
    if (o.phase==="sliding" && !row.slide) row.slide=[t,g.salServes===o.uid,o.paid];
    if(!this.buying.queue.includes(o)) {
      const kind=this.shortOrders.some(r=>r.orderId===o.orderId)?"short":
        this.fullOrders.some(r=>r.orderId===o.orderId)?"guard":
        this.buying.purchaseHistory.some(r=>r.uid===o.uid)?"delivery":"end";
      row.exit=[t,kind,world?.game.view?.seats.You.dollars,t-o.orderedAtTick-o.behindTicks,flags.filter(k=>g[k])];
    }
  }
  return result;
};
// Event windows for the original list. Allow 22's new 28816 departure its
// entire plate and 51 a bounded look beyond the old guard cutoff. The three
// whole-night controls end naturally; 166 needs the full 1200-tick ear.
for (const [seed,end,sweep=false] of [
  [51,23000],[30,52000],[166,33000],[22,28998,true],[18,13706],
  [35,8822,true],[7,7170,true],[198,9574],[93,20500],
]) {
  trace={seed,end,sweep,taps:[],orders:{},moves:[],refused:[]};
  const tally={served:[],byTheGuard:-1,lastTick:-1,over:false,shortTicks:[],replies:[],farewell:[],
    bill:{offers:[],debits:[],antes:[],deliveries:[]}};
  const rows=playNight(seed,sweep,end,undefined,seed===166?1200:PLATE_TICKS,tally);
  console.log("TRACE",JSON.stringify({...trace,rows,tally}));
}
