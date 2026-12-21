// B16663: independent paid first hands. Input recipes: shop-last-chance/offer and
// shop-reaction-matrix/others. Only input presses, never a shop or game state edit.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent, ManName } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { MEN_NAMES, SHOP_ITEMS, type ShopItemId } from "../../src/shop/catalog";
import { usePress } from "../../src/shop/gags";
import type { ItemUseAction } from "../../src/shop/items";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENTS } from "../../src/talk/data";

const deck = Array.from({length:52}, (_,i) => cardOf(i));
const seats = [...MEN_NAMES, "You"] as const;
const price = (id: ShopItemId) => SHOP_ITEMS.find(x => x.id === id)!.price;
const byPrice = [...SHOP_ITEMS].sort((a,b) => b.price-a.price);
const room = new Set(["boombox","flare","bottle_rocket"]);
const cases = SHOP_ITEMS.flatMap(({id}) => (room.has(id) ? [null] : [...MEN_NAMES])
  .map(man => ({item:id,man})));
beforeAll(async () => {
  console.log((await readTheList()).said);
  expect(new Set(cases.map(x => x.item + "/" + x.man)).size).toBe(48);
});

function recipe(item: ShopItemId, target: ManName | null) {
  const man = target!, m = man?.toLowerCase();
  const take = (act: ItemUseAction, name: string, pre?: ItemUseAction, post?: ItemUseAction) =>
    ({act,name,pre,post});
  switch (item) {
    case "lighter": return take({item,kind:"flame_at_man",man},"use.lighter.flame."+m);
    case "beer": case "whiskey_bottle": return take({item,kind:"pour_on_man",man},"hands.drink."+m);
    case "glass": return take({item,kind:"throw_drink_at_man",man},"hands.drink."+m);
    case "dice": return take({item,kind:"throw_at_man",man},"hands.throw."+m);
    case "peanuts": return take({item,kind:"throw_at_man",man},"hands.peanut."+m);
    case "ball": case "darts": case "quarters": return take({item,kind:"throw_at_man",man},
      "use."+item+".hit."+m, item==="quarters" ? {item,kind:"crack_roll"} : undefined);
    case "camera": return take({item,kind:"snap",centerMan:man},"use.camera.shot."+m);
    case "hairspray": return take({item,kind:"spray",men:[man]},"use.hairspray.spray."+m);
    case "firecrackers": return take({item,kind:"throw_single",man},"use.firecrackers.single."+m);
    case "extinguisher": return take({item,kind:"blast",men:[man]},"use.extinguisher.blast."+m,
      {item,kind:"pull_pin"},{item,kind:"release"});
    case "clippers": {
      const zone = man==="Sal" ? "sides" : man==="Donnie" ? "mullet" : "hair";
      return take({item,kind:"cut",man,zone},"use.clippers."+zone+"."+m,
        {item,kind:"switch_on"},{item,kind:"switch_off"});
    }
    case "tonic": return take({item,kind:"shake_on_man",man},
      "use.tonic."+(man==="Sal"?"grow":"nothing")+"."+m,{item,kind:"open"});
    case "boombox": return take({item,kind:"play"},"use.boombox.play",undefined,{item,kind:"stop"});
    case "flare": return take({item,kind:"strike"},"use.flare.strike");
    case "bottle_rocket": return take({item,kind:"launch"},"use.bottle_rocket.launch");
  }
}

it.each(cases)("$item / $man at the keys offer through payout", ({item,man}) => {
  const n = startNight({mode:"live",seed:1,byHands:true,autoplay:false});
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys(), view = () => w.game.view!;
  const ring = w.things.list.find(t => t.kind==="keys")!;
  const plan = recipe(item,man);
  const orders = [item];
  let rest = 190-price(item);
  for (const f of byPrice) if (f.id!==item && f.price<=rest) {
    orders.push(f.id); rest-=f.price;
  }
  const last = SHOP_ITEMS.find(x => x.price===10 && !orders.includes(x.id))!.id;
  const events: GameEvent[] = [], queue: string[] = [], played: string[] = [];
  const sent: [number,string,string|undefined,number|undefined][] = [];
  let phase="setup", play=false, middle=false, inPot=false, done=false, ok=false;
  let offer=-1, use=-1, uid="", served=-1;
  n.setSource({name:"scripted",at(tick,world) {
    const input = stillInputs(tick,config);
    if (queue.length) {
      const press = queue.shift()!;
      input.presses.push(press);
      sent.push([tick,press,world.game.view?.stage,world.game.view?.handNumber]);
    }
    const p = world.game.pending;
    if (play && p?.actor==="You") {
      const k = p.what==="stake_keys" ? "y" : p.what==="draw" ? "d" : p.what==="show" ? "s" : null;
      const press = k && keys.press(world,k);
      if (k && press && !played.includes(k)) { input.presses.push(press); played.push(k); }
    }
    return input;
  }});
  function until(cond: () => boolean) {
    while (!cond()) {
      if (done || w.game.over || w.tick>=24000) throw Error("stopped during "+phase+" tick "+w.tick);
      n.engine.step(1);
      for (const h of w.game.happenings) {
        events.push(h);
        if (h.kind==="move_refused" || h.kind==="keys_hand_tied" || h.hand>1) throw Error(JSON.stringify(h));
        if (h.kind==="keys_staked") inPot=true;
        if (h.kind==="keys_lost" || h.kind==="keys_won") inPot=false;
        if (h.kind==="hand_ended") done=true;
      }
      if (shop.refusedPresses().length) throw Error("refused press "+JSON.stringify(shop.refusedPresses()));
      const cards=cardsOf(w.things);
      if (cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
        const i=Number(c.data.index), face=deck[i];
        return !face || c.id!=="card."+i || c.data.rank!==face.rank || c.data.suit!==face.suit;
      })) throw Error("deck changed at "+w.tick);
      const rings=w.things.list.filter(t=>t.kind==="keys");
      if (rings.length!==1 || rings[0]!==ring) throw Error("ring identity changed");
      if (inPot && ring.data.spot==="pot" && !ring.data.path) middle=true;
      if (inPot && middle && (ring.owner!==null || ring.heldBy!==null || ring.data.spot!=="pot"))
        throw Error("ring left pot");
    }
  }
  const balances = () => [view().potDollars,...seats.map(s=>view().seats[s].dollars)];
  try {
    expect(rest).toBe(0);
    until(()=>w.tick>=200);
    queue.push(...orders.map(x=>"shop.buy:"+x));
    until(()=>w.shop.bought.length===orders.length && !w.shop.held.length && !w.shop.serve &&
      w.game.pending?.what==="ante" && w.game.pending.actor==="You");
    expect(view().seats.You.dollars).toBe(10);
    queue.push("shop.buy:"+last);
    until(()=>view().stage==="keys_offer");
    offer=w.tick;
    expect(view().seats.You.dollars).toBe(0);
    expect(view().handNumber).toBe(1);
    expect(alwaysComesBack(ring)).toBe(true);
    expect(ring.owner).toBe("You");
    const charges=events.filter(e=>e.kind==="money_spent");
    expect(charges.map(h=>[h.to,h.what,h.dollars])).toEqual([...orders,last].map(x=>["house",x,price(x)]));
    expect(charges.every(h=>h.tick<offer)).toBe(true);
    const owned=w.shop.bought.filter(b=>b.item===item);
    expect(owned).toHaveLength(1);
    uid=owned[0].uid; served=owned[0].tick;
    expect(served).toBeLessThan(offer);
    const piece=w.things.list.find(t=>t.id===uid);
    expect(piece).toMatchObject({owner:"You",data:{bought:uid,item}});
    expect(piece!.where).not.toBe("away");
    phase="offer-action";
    const before=balances();
    for (const a of [plan.pre,plan.act,plan.post]) if (a) {
      const tick=w.tick, press=usePress(a);
      if (a===plan.act) use=tick;
      queue.push(press);
      until(()=>!queue.length);
      expect(sent.at(-1)).toEqual([tick,press,"keys_offer",1]);
      if (item==="boombox") expect(shop.engine().recovery.room.boomboxPlaying).toBe(a===plan.act);
    }
    expect(view().stage).toBe("keys_offer");
    expect(w.game.pending).toMatchObject({actor:"You",what:"stake_keys"});
    expect(balances()).toEqual(before);
    expect(ring.owner).toBe("You");
    phase="play";
    play=true;
    until(()=>done);
    phase="dispatch";
    const row=SHOP_EVENTS.find(e=>e.event===plan.name)!;
    expect(shop.dispatchedEvents().filter(e=>e.event===plan.name)).toEqual([expect.objectContaining({
      man,raisedTick:use,dispatchedTick:use,givenTick:use+1,moment:row.moment??null,
    })]);
    expect(events.filter(h=>h.kind==="thing_done" && h.name===plan.name)).toEqual([
      expect.objectContaining({man,happenedTick:use,tick:use+1})]);
    phase="settlement";
    expect(played).toEqual(["y","d","s"]);
    const pot=events.find(e=>e.kind==="pot_ended")!;
    const end=events.find(e=>e.kind==="hand_ended")!;
    const won=pot.winners.length===1 && pot.winners[0]==="You";
    const path=["out_of_money","keys_offered","keys_staked","keys_matched","keys_matched","keys_matched",
      "deal_started","deal_done","showdown_started","pot_ended","pot_pushed",won?"keys_won":"keys_lost","hand_ended"];
    expect(events.filter(h=>path.includes(h.kind)).map(h=>h.kind)).toEqual(path);
    expect(events.find(h=>h.kind==="keys_staked")!.tick).toBeGreaterThan(use);
    expect(middle).toBe(true);
    expect(ring.owner).toBe(won?"You":config.game.dealer);
    expect(ring.heldBy).toBeNull();
    expect(pot).toMatchObject({keysHand:true,endedBy:"showdown",potStacks:3*config.game.keysMatchStacks});
    expect(events.find(h=>h.kind==="pot_pushed")!.to).toEqual(pot.winners);
    expect(worthOf(potOf(w.things))).toBe(0);
    expect(view().potStacks).toBe(0);
    for (const s of seats) {
      expect(worthOf(moneyOf(w.things,s)),s).toBe(view().seats[s].stacks);
      expect(end.dollarsAfter[s],s).toBe(view().seats[s].dollars);
    }
    expect(shop.engine().recovery.displaced).toEqual([]);
    expect(w.things.list.filter(t=>alwaysComesBack(t) && t.data.spot!=="gone" &&
      ["floor","away","hand"].includes(t.where)).map(t=>t.id)).toEqual([]);
    expect(n.notes).toEqual([]);
    ok=true;
  } finally {
    const audio=w.sound.events, exact=audio.filter(s=>s.tick===use);
    console.log("KEYCELL "+JSON.stringify({item,man,ok,phase,orders,last,uid,served,offer,use,event:plan.name,
      sent:sent.filter(s=>s[0]>=offer && offer>=0),played,middle,owner:ring?.owner,tick:w.tick,
      stage:w.game.view?.stage,refused:shop.refusedPresses(),paid:events.filter(h=>h.kind==="money_spent").map(h=>h.dollars),
      path:events.filter(h=>/^(keys_|hand_ended|deal_|pot_|showdown_|night_ended)/.test(h.kind)).map(h=>[h.kind,h.tick]),
      pot:events.find(h=>h.kind==="pot_ended")?.potStacks,winners:events.find(h=>h.kind==="pot_ended")?.winners,
      audio:audio.length,plays:audio.filter(s=>s.action==="play").length,atUse:exact.map(s=>[s.id,s.action,s.source])}));
  }
});
