// B15309. One new trajectory. Fingertip and crown mechanics: B15120 + B15081.
// Poker uses accepted keyboard shortcuts, not simulated physical wagers.
import { expect, it, beforeAll } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { toRoom, add, dist, lerp3, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { HEAD_REACH_M, manAt } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
it("Vince: paid ante haircut, paid pot regrowth and next live turn", () => {
  const man = "Vince", phase = "pot", seed = 1060, line = "G5.12", moment = "G5.m10";
  const event = "use.tonic.grow.vince", clipEvent = "use.clippers.hair.vince";
  let clip = true, cut = -1, left = 0, paid = 0, frames = 0;
  const trace: unknown[] = [], sweep: number[][] = [], cutActions = new Set<number>();
  const words: { id: string; tick: number; cue?: number; speaker: string; moment?: string | null }[] = [];
  const actions = new Set<number>();
  let check = "buy/take", tick = -1, offset: Vec3 = [0, 0, 0], dip = 0, peak = 0;
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  let side: HandSide = "right", asked = -1, raise = 0, play = false, pinch = false;

  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error(JSON.stringify(input.presses));
    if (raise) {
      const h = input.hands[side];
      const head = world.men[man].headDrawn!;
      const crown = clip ? toRoom(head,[0,head.halfM[1]+.019,-head.halfM[2]*.1]) :
        add(head.p, [0, head.halfM[1] + .106 - dip, .065]);
      h.wrist = { p: lerp3(h.wrist.p, sub(crown, offset), raise), q: h.wrist.q };
      h.pinch = pinch ? 1 : 0;
      h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber, view } = world.game;
    if (play && !pinch && pending?.actor === "You" && asked !== stepNumber &&
        (view?.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { trace.push([tick,"poker",pending.what,key]); input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
  };
  const grips = () => [w.hands.left,w.hands.right].map(h=>[h.holds,h.grip,h.gripBlend]);
  const cash = () => seats.map(a=>[a,w.game.view?.seats[a].dollars,worthOf(moneyOf(w.things,a))]);
  let last = "";
  const faults = new Set<string>();
  const step = () => {
    const t=w.tick;
    engine.step(1);
    const state=JSON.stringify([w.game.view?.stage,...grips().map(g=>g.slice(0,2)),w.shop.hair.vinceHairCut]);
    if(last!==state){trace.push([t,JSON.parse(state)]);last=state;}
    for(const p of shop.cardTouch().presses) if(!p.startsWith("shop.hover:")) trace.push([t,p]);
    for (const l of w.talk.started) if (l.lineId.startsWith("G5."))
      words.push({ id: l.lineId, tick: l.startTick, cue: l.setOffTick, speaker: l.speaker, moment: l.momentId });
    const s = w.men[man];
    const g=s.gesture;
    if(g?.event===clipEvent && g.cue===cut && g.since!=null)cutActions.add(g.since);
    if(g?.event===event && g.cue===tick && g.id===line && g.since!=null && !g.done){
      actions.add(g.since);
      const k=config.clock.tickHz/config.clock.puppetStepHz;
      const p=linePoseAt(w,man,w.tick,k);
      if(p?.id===line && w.tick%k===0){
        if(p.L)left++;
        peak=Math.max(peak,p.R.share);
        sweep.push([w.tick,p.step,p.R.share,...sub(p.R.at,s.headDrawn!.p)]);
      }
    }
    for(const e of w.game.happenings){
      if(e.kind==="money_spent") paid+=e.dollars;
      if(["money_spent","ante_paid","deal_done","move","pot_ended","pot_pushed","hand_ended","thing_done"].includes(e.kind))trace.push(e);
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "hand_ended") balance();
      events.push(e);
    }
    const cards=cardsOf(w.things), v=w.game.view;
    if(cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 ||
        new Set(cards.map(c=>c.data.rank+":"+c.data.suit)).size!==52) faults.add("deck");
    if(v && seats.reduce((sum,a)=>sum+v.seats[a].dollars,v.potDollars)!==800-paid)faults.add("ledger");
    if(w.mode!=="live"||w.hands.autoplay)faults.add("mode");
    frames++;
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
    expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
  };
  const act = (...inputs: ScriptStep[]) => {
    hands.add(inputs);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  const buy=(item:"clippers"|"tonic",n:number)=>{
    check=item+" BUY";
    if(!w.shop.cardOpen)act(tap("open"));
    if(w.shop.card.category!=="Bad ideas")act(tap({category:"Bad ideas"}));
    act(tap({item}),tap("buy"),tap("back"));
    wait(()=>w.shop.bought.length===n);
    const {uid}=w.shop.bought[n-1];
    expect(w.shop.bought[n-1].item).toBe(item);
    const tool = w.things.list.find(t => t.id === uid)!;
    wait(() => tool.asleep && tool.where === "table");
    const settled = w.tick;
    side = tool.p[0] < 0 ? "left" : "right";
    act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
    expect(w.hands[side].holds).toBe(uid);
    const taken = w.tick;
    offset = sub(w.hands.more[side].thing!.p, w.hands[side].wrist.p);
    trace.push([uid,settled,taken,side,grips(),cash()]);
    expect(w.hands[side].grip).toBeTruthy();
    for(let i=1;i<=80;i++){raise=i/80;step();}
    expect(w.hands[side]).toMatchObject({holds:uid,tracked:true,gripBlend:1});
    expect(tool).toMatchObject({kind:item,data:{bought:uid},heldBy:side,where:"hand"});
    return {uid,tool};
  };
  try {
    wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    const opening = w.game.view!;
    const before={...w.shop.hair};
    expect(before.vinceHairCut).toBe(false);
    const first=buy("clippers",1);
    check="cut";
    cut=w.tick;
    expect(w.game.view!.stage).toBe("ante");
    expect(manAt(w,w.hands.more[side].thing!.p)).toBe(man);
    pinch=true; step();
    const cutHair={...w.shop.hair};
    pinch=false;step();pinch=true;step();pinch=false;
    for(let i=1;i<=80;i++){raise=1-i/80;step();}
    act({do:"put",hand:side,at:[.31,.338]},{do:"rest",hand:side});
    expect(w.hands[side].holds).toBeNull();
    expect(cutHair).toEqual({...before,vinceHairCut:true});
    clip=false;
    const item="tonic", {uid,tool}=buy(item,2);
    expect(uid).not.toBe(first.uid);
    const opened = w.tick;
    pinch = true; step(); pinch = false; step();
    const heard = () => shop.heardByHands().filter(e => e.what.startsWith("tonic."));
    expect(heard()).toMatchObject([{ what: "tonic.open", tick: opened }]);
    play = true;
    check = "held bottle in range";
    wait(() => w.game.view?.stage === phase && w.game.view.handNumber === 1);
    tick = w.tick;
    const at = w.hands.more[side].thing!.p;
    const range = dist(at, w.men[man].headDrawn!.p);
    expect(w.hands[side]).toMatchObject({ holds: uid, tracked: true, gripBlend: 1 });
    expect(tool).toMatchObject({ kind: item, data: { bought: uid }, heldBy: side, where: "hand" });
    expect(range).toBeLessThan(HEAD_REACH_M);
    expect(manAt(w, at)).toBe(man);
    expect(w.shop.hair).toEqual(cutHair);
    trace.push(["pot",tick,range,grips(),cash()]);
    check = "use/effect";
    pinch = true; dip = .022; step();
    const grown={...w.shop.hair};
    pinch = false;
    for (let i = 1; i <= 80; i++) { raise = 1 - i / 80; dip = Math.max(0, .022 - i * .003); step(); }
    check = "payout/redeal";
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e=>e.kind==="money_spent")).toMatchObject([
      {what:"clippers",to:"house",dollars:30},{what:"tonic",to:"house",dollars:30}]);
    expect(paid).toBe(60);
    expect([...faults]).toEqual([]);
    const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(end.tick).toBeGreaterThan(tick);
    expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
    const cards = cardsOf(w.things);
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map(c => c.id)).size).toBe(52);
    for (const s of seats) {
      const start = opening.seats[s];
      expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? 60 : 0) +
        (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
      expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
    }
    balance();
    for(const a of seats) trace.push([a,cards.filter(c=>c.owner===a).map(c=>c.id)]);
    check="exact response";
    expect(grown).toEqual(before);
    expect(w.shop.hair).toEqual(before);
    expect(heard()).toMatchObject([{what:"tonic.open",tick:opened},{what:"tonic.shake_on_man",tick}]);
    expect(shop.heardByHands().filter(e=>e.what.startsWith("clippers.switch"))).toMatchObject([
      {what:"clippers.switch_on",tick:cut},{what:"clippers.switch_off",tick:cut+2}]);
    expect(shop.dispatchedEvents().filter(e=>e.event.startsWith("use.clippers."))).toMatchObject([
      {event:clipEvent,man,moment:"G5.m04",dispatchedTick:cut,givenTick:cut+1}]);
    expect(words.filter(l=>l.id==="G5.06"&&l.cue===cut&&l.speaker===man&&l.moment==="G5.m04")).toHaveLength(1);
    expect(cutActions.size).toBe(1);
    const tonic = shop.dispatchedEvents().filter(e => e.event.startsWith("use.tonic."));
    const direct = tonic.filter(e => e.event !== "use.tonic.shuffle");
    const shuffles = tonic.filter(e => e.event === "use.tonic.shuffle");
    const answer = words.filter(l => l.id === line && l.cue === tick && l.speaker === man && l.moment === moment);
    expect(direct).toMatchObject([{ event, man, moment, dispatchedTick: tick, givenTick: tick + 1 }]);
    expect(events.filter(e => e.kind === "thing_done" && e.name === event)).toMatchObject([{ happenedTick: tick, tick: tick + 1 }]);
    expect(answer).toHaveLength(1);
    expect(answer[0].tick).toBeGreaterThanOrEqual(tick + 1);
    expect(shuffles).toEqual([]);
    expect(words.filter(l=>l.id==="G5.17")).toEqual([]);
    expect(actions.size).toBe(1);
    expect(left).toBe(0);
    expect(peak).toBe(1);
    const full=sweep.filter(a=>a[2]===1);
    expect(full[0][3]).toBeCloseTo(.103,5);
    expect(full.at(-1)![3]).toBeLessThan(0);
    for(let i=1;i<full.length;i++)expect(full[i][3]).toBeLessThanOrEqual(full[i-1][3]);
    check="complete";
  }finally{
    console.log("B15309",JSON.stringify({check,trace,frames,cut,tick,paid,faults:[...faults],words,
      dispatched:shop.dispatchedEvents(),heard:shop.heardByHands(),cutActions:[...cutActions],actions:[...actions],
      sweep,left,peak,next:w.tick,pending:w.game.pending,grips:grips(),cash:cash(),pot:w.game.view?.potDollars}));
  }
});
