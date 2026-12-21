// Passive comparison of the guard's actual wait, not a substitute queue.
import { resolve } from "node:path";
const root=resolve(process.argv[2]);
const {readTheList}=await import(root+"/src/sound/testing/listread.ts");
const {ShopEngine}=await import(root+"/src/shop/engine.ts");
const {playNight,PLATE_TICKS}=await import(root+"/tests/shop.nomoney-nights.ts");
console.log((await readTheList({root})).said);
const step=ShopEngine.prototype.step;
let first, held;
ShopEngine.prototype.step=function(...args) {
  first??=this.tick;
  const tick=this.tick-first+1;
  const gate=args[0]??{};
  const o=this.buying.queue[0], phase=o?.phase;
  const result=step.apply(this,args);
  if(o && phase==="queued" && !gate.tableWaitsOnSal && !gate.level1TalkActive &&
      !gate.salDealing && !gate.salTakesMoney && gate.holdNewPrice && !held.has(o.orderId)) {
    console.log("HOLD",tick,o.orderId,o.itemId,o.phase);
    held.add(o.orderId);
  }
  if(o && phase!==o.phase && ["taking_payment","reaching_under","waiting"].includes(o.phase))
    console.log("PHASE",tick,o.orderId,o.itemId,o.phase);
  if(o && this.fullOrders.some(f=>f.orderId===o.orderId))
    console.log("GUARD",tick,o.itemId,"asked",o.orderedAtTick-first,"behind",o.behindTicks,"age",this.tick-o.orderedAtTick-o.behindTicks);
  return result;
};
for(const [seed,limit] of [[52,18756],[122,36229]]) {
  first=undefined;held=new Set();
  console.log("SEED",seed);
  const tally={served:[],byTheGuard:-1,lastTick:-1,over:false,shortTicks:[],
    bill:{offers:[],debits:[],antes:[],deliveries:[]}};
  const rows=playNight(seed,false,limit+PLATE_TICKS+2,undefined,PLATE_TICKS,tally);
  console.log("RESULT",JSON.stringify({seed,rows,tally}));
}
