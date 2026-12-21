import { type ShopItemId } from "../../src/shop/catalog";
import { playNight, PLATE_TICKS, type Tally, type NightCues } from "../shop.nomoney-nights";

// Fixed alternatives, never a search over seeds or state. First post-pot
// menu: reserve $200 across both pots, the remainder is $40. $10 ante and
// $10 call leave $20; ball and quarters fit, but the next call has priority.
export const variants: readonly (readonly ShopItemId[])[] = [
  ["flare","firecrackers","bottle_rocket","boombox","boombox","bottle_rocket"],
  ["flare","firecrackers","bottle_rocket","extinguisher","boombox","camera"],
  ["flare","firecrackers","bottle_rocket","extinguisher","camera","boombox"],
  ["flare","firecrackers","bottle_rocket","boombox","camera","extinguisher"],
  ["boombox","hairspray","flare","camera","camera","bottle_rocket"],
  ["boombox","camera","camera","extinguisher","firecrackers","ball"],
];
export function triple(path: number, end = 32000, turn?: {
  quartersAfterBall: number; postPot: readonly (readonly [number, ShopItemId])[];
}) {
  const tally: Tally = {served:[], byTheGuard:-1, lastTick:-1, over:false, shortTicks:[], noOrder:[], replies:[],
    bill:{offers:[],debits:[],antes:[],deliveries:[]}};
  const plan = variants[path];
  const taps: [number,string,number,number,number][] = [];
  const signals: [number,string,number][] = [];
  const slides: [number,string,string,boolean,boolean][] = [];
  const scheduled = new Map<number,ShopItemId>();
  let cash = 200, free = 200, standing = 0, pots = 0, exits = 0;
  plan.slice(0,5).forEach((id,i)=>scheduled.set(7830+i*300,id));
  const after: NightCues["after"] = (tick,w,shop) => {
    cash=w.game.view?.seats.You.dollars??-1;
    free=shop.availableDollars;
    standing=shop.buying.queue.length;
    for(const h of w.game.happenings) {
      if(h.kind==="move" && h.seat==="You") signals.push([tick,h.move,h.dollars]);
      if(h.kind==="pot_pushed" && h.to.includes("You")) {
        signals.push([tick,"pot",cash]);
        pots++;
        if(pots===2) {
          scheduled.set(tick+1,plan[5]);
          scheduled.set(tick+31,"extinguisher");
        }
        if(pots===3 && turn) {
          for (const [offset,id] of turn.postPot) scheduled.set(tick+offset,id);
        } else if(pots===3) {
          // Queue legitimate purchases ahead of the repeat. Three waits
          // across the next ante and betting turns; never change the wallet.
          let spend=free-40;
          const orders: ShopItemId[]=[];
          while(spend>=40){ orders.push("bottle_rocket"); spend-=30; }
          while(spend>=10){ orders.push((["glass","peanuts","dice"] as const)[orders.length%3]); spend-=10; }
          orders.push("extinguisher");
          orders.forEach((id,i)=>scheduled.set(tick+1+30*i,id));
        }
      }
    }
    if(shop.shortOrders.length>exits) {
      exits=shop.shortOrders.length;
      if(exits===1 && shop.shortOrders[0].itemId==="extinguisher") {
        scheduled.set(tick+1,"ball");
        scheduled.set(tick+1+(turn?.quartersAfterBall ?? 300),"quarters");
      }
    }
    const head=shop.buying.queue[0];
    if(head?.phase==="sliding" && slides.at(-1)?.[2]!==head.uid)
      slides.push([tick,head.itemId,head.uid,!!head.paid,w.men.Sal.action==="serve" && w.men.Sal.args[0]===head.uid]);
  };
  const buy: NightCues["buy"] = (now,rotating) => {
    // The primer after a filled queue is a genuine rejected tap, not a
    // directly raised voice. No need to keep pressing after the third pot.
    const item=scheduled.get(now) ?? (now===12030 ? "boombox" :
      now<7830 || (now>9030 && pots<3 && free===0) ? rotating : undefined);
    if(item)taps.push([now,item,cash,standing,free]);
    return item;
  };
  const rows=playNight(22,true,end,undefined,PLATE_TICKS,tally,"B16962 triple "+path,{buy,after});
  return {seed:22,path,rows,tally,taps,signals,slides};
}
