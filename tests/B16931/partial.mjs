// Run one revision per process. Use the unmodified night player and voice metadata.
import { resolve } from "node:path";
const root=resolve(process.argv[2] || ".");
const {readTheList}=await import(root+"/src/sound/testing/listread.ts");
const {ShopEngine}=await import(root+"/src/shop/engine.ts");
const {playNight,PLATE_TICKS}=await import(root+"/tests/shop.nomoney-nights.ts");
console.log((await readTheList({root})).said);
const original=ShopEngine.prototype.step;
let before="",gateBefore="",first;
ShopEngine.prototype.step=function(...args){
  first??=this.tick;
  const result=original.apply(this,args);
  const tick=this.tick-first;
  const state=JSON.stringify({queue:this.buying.queue.map(o=>[o.itemId,o.phase,o.paid,!!o.betLeftShort]),
    free:this.availableDollars,served:this.buying.purchaseHistory.length,full:this.fullOrders.length});
  const gate=args[0]??{};
  const sig=JSON.stringify(Object.fromEntries(Object.entries(gate).filter(([k,v])=>typeof v==="boolean"&&v)));
  if(state!==before)console.log("STATE",tick,state);
  if((state!==before||sig!==gateBefore)&&this.buying.queue.length)console.log("GATE",tick,sig);
  before=state;gateBefore=sig;
  return result;
};
const tally={served:[],byTheGuard:-1,lastTick:-1,over:false,noOrder:[],shortTicks:[],replies:[],
  bill:{offers:[],debits:[],antes:[],deliveries:[]}};
const rows=playNight(41,false,5705+PLATE_TICKS+2,undefined,PLATE_TICKS,tally);
console.log("RESULT",JSON.stringify({rows,tally}));
