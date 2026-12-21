import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { guardClockTicks } from "../../src/shop/buying";
import { plateFromWorld } from "../../src/shop/plate";
import type { ShopItemId } from "../../src/shop/catalog";
import { MOMENT } from "../../src/talk/data";

export type Target = "hairspray" | "lighter" | "boombox";
export const gap = (target: Target, prime: boolean) => {
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop.engine(), keys = pokerKeys();
  const presses: string[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const cash = () => w.game.view!.seats.You.dollars;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const lesson = () => w.talk.speaking.find(s => s.momentId === "E2.m02" && s.cutTick === null && s.endTick > w.tick);
  const events: {event: number; seen: number}[] = [];
  const lines: {id: string; raised: number | undefined; began: number; seen: number}[] = [];
  const debits: [string, number][] = [], bets: [number, number][] = [], antes: [number, number][] = [];
  const trace = () => JSON.stringify({target,prime,t:w.tick,pending:w.game.pending,cash:w.game.view?.seats.You.dollars,
    queue:shop.buying.queue,lines,events,debits,bets,antes,said:w.talk.speaking.map(s=>s.momentId)});
  const step = (press?: string | null) => {
    if (press === null) throw Error("unavailable shortcut " + trace());
    if (press) presses.push(press);
    night.engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error("illegal input " + trace());
      if (e.kind === "money_spent") debits.push([e.what,e.dollars]);
      if (e.kind === "ante_paid" && e.seat === "You") antes.push([w.tick,e.dollars]);
      if (e.kind === "move" && e.seat === "You") bets.push([w.tick,e.dollars]);
      if (e.kind === "thing_done" && e.name === "buy.short") events.push({event:e.tick,seen:w.tick});
    }
    for (const s of w.talk.started) if (s.lineId === "G1.02" || s.momentId === "G1.m02")
      lines.push({id:s.lineId,raised:s.setOffTick,began:s.startTick,seen:w.tick});
  };
  const until = (label: string, budget: number, done: () => boolean) => {
    const end = w.tick + budget;
    while (w.tick < end && !w.game.over && !done()) step();
    if (!done()) throw Error(label+" "+trace());
  };
  until("ante",5000,()=>prompt("ante"));
  const setup: ShopItemId[] = target === "boombox" ? ["camera","camera","tonic","clippers"]
    : ["camera","camera","boombox","extinguisher"];
  if (target === "lighter") setup.push("ball");
  for (const [i,id] of setup.entries()) {
    step("shop.buy:"+id);
    until("delivery "+id,3500,()=>shop.buying.purchaseHistory.length===i+1);
    if (!prompt("ante")) throw Error("ante skipped "+trace());
  }
  const tap = prime ? w.tick : null;
  if (prime) {
    step("shop.buy:boombox");
    until("prior reply",1500,()=>lines.length>0);
  }
  const beforeAnte = cash();
  if (!prompt("ante") || shop.buying.queue.length) throw Error("unexpected reservation "+trace());
  const antePress=w.tick;
  step(keys.press(w,"a"));
  until("turn with lesson",6000,()=>prompt("turn") && !!lesson());
  const end = lesson()!.endTick, pot = w.game.view!.potDollars, start = cash();
  const pressed = w.tick;
  step("shop.buy:"+target);
  const wanted = shop.buying.queue[0];
  if (!wanted || wanted.itemId!==target || !prompt("turn") || wanted.paid || wanted.phase!=="queued")
    throw Error("not queued during turn "+trace());
  const reserved = [cash(),w.shop.card.dollars,w.game.view!.potDollars,w.game.view!.toCallStacks];
  const words: string[] = [], ages: number[] = [];
  const occupied = new Set<string>();
  let apart=0,coming=0;
  const sample = () => {
    const plate = plateFromWorld(w.shop,target);
    if (JSON.stringify(plate)!==JSON.stringify(shop.plate(target))) apart++;
    words.push(plate.word);
    ages.push(guardClockTicks(wanted,shop.tick));
    if (shop.buying.queue.includes(wanted)) {
      if (wanted.phase!=="queued" || wanted.paid) throw Error("early charge or reach "+trace());
      for (const s of w.talk.speaking) if (s.momentId && MOMENT.get(s.momentId)?.level===1) occupied.add(s.momentId);
    }
  };
  sample();
  step(keys.press(w,"b"));
  if (!bets.length) throw Error("bet not accepted on the next step "+trace());
  const wager = [cash(),w.game.view!.potDollars,wanted.phase,wanted.betLeftShort];
  sample();
  // E2.m02 is followed by the B1.m02 bet call. Not a grace period:
  // the order must disappear on the FIRST tick that can age it.
  while (shop.buying.queue.includes(wanted) && w.tick < pressed+1200) {
    if (ages.at(-1)!==0) throw Error("missed first gap "+trace());
    step(); sample();
  }
  if (shop.buying.queue.includes(wanted)) throw Error("gap not reached "+trace());
  const left = w.tick, atExit = [cash(),w.shop.card.dollars,w.game.view!.potDollars,wanted.paid];
  const age = ages.pop();
  const before = words.slice(0,-1);
  const tail = [words.at(-1)];
  const pendingReply = () => w.talk.coming.some(s=>s.lineId==="G1.02" || s.momentId==="G1.m02");
  if (pendingReply()) coming++;
  while (w.tick < left+1200) {
    step(); sample(); tail.push(words.at(-1));
    if (pendingReply()) coming++;
  }
  const receipt = shop.buying.purchaseHistory.map(h=>[h.itemId,h.priceDollars]);
  const dispatch = night.set.shop.dispatchedEvents().filter(e=>e.event==="buy.short")
    .map(e=>[e.raisedTick,e.dispatchedTick,e.givenTick]);
  return {target,prime,tap,beforeAnte,antePress,pressed,end,start,pot,reserved,wager,left,atExit,age,
    dispatch,
    occupied:[...occupied],behind:wanted.behindTicks,orderTick:wanted.orderedAtTick,price:wanted.paidDollars,
    elapsed:left-pressed,queued:before.length,priorWords:[...new Set(before)],preAges:[...new Set(ages.slice(0,before.length))],
    tail:tail.map((word,i)=>word!==tail[i-1]?[i,word]:null).filter(Boolean),apart,coming,
    events,lines,debits,receipt,bets,antes,shorts:shop.raisedEvents.filter(e=>e.event==="buy.short").map(e=>e.tick),
    dropped:shop.shortOrders.map(o=>[o.itemId,o.tick,o.orderId===wanted.orderId,o.uid===wanted.uid]),
    full:shop.fullOrders.length,refunds:shop.givenBack.length,finish:w.tick};
};
