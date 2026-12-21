// B15738: natural H1, same fan shown vs private, then a physical bet, never a check.
// Non-playing selection before playback: seeds 1..10000 ascending, createRandom(seed),
// shuffledDeck(stream("deal")), indices [0,1,2,3] + 4*i. First of each strength of You
// with Vince and Donnie each a pair and !stream("man.Donnie").chance(.9). Stop at 651.
// No deck, script line, clock, pose, reader result or game state is supplied to the engine.
// Left fan → own row → left stack. Right fan faces the opposite neighbour;
// leaving the left occupied would instead require a long cross-body reach to cash.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { dot, norm, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort as port } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { cardOfThing, cardsOf, deckCards, handOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";

const cases = [
  { seed:253, id:"B7.17", move:"raise", reason:"saw_weak", amount:2,
    deal:[[30,42,10,48,28],[51,41,22,38,32],[49,19,5,18,14],[34,2,25,23,16]] },
  { seed:651, id:"B7.16", move:"fold", reason:"saw_strong", amount:0,
    deal:[[3,31,6,26,30],[51,44,38,45,37],[23,11,29,20,39],[13,0,4,2,22]] },
] as const;
const seats = ["Donnie","You","Vince","Sal"] as const;
const dwell = Math.round(config.clock.tickHz * config.game.cardsSeenSeconds);
beforeAll(async () => {
  const list = await readTheList();
  console.log(list.said);
  assert(list.items > 0 && list.linesTimed > 0);
  for (const id of ["B7.11","B7.16","B7.17"]) {
    const seconds = sound.lineSeconds(id);
    assert(seconds && Number.isFinite(seconds) && seconds > 0);
    console.log({id, seconds});
  }
});

for (const c of cases) for (const driver of ["scripted","mouse"] as const)
for (const exposed of [false,true]) it(driver+" H1 "+c.seed+(exposed ? " "+c.id : " private call"), () => {
  const night = startNight({ preset:"night.later", mode:"live", seed:c.seed, byHands:true, autoplay:false });
  const {engine} = night, w = engine.world, {aim,from} = gameViews["room.v1"];
  const mouse = mouseHands(config,port,{ahead:sub(aim,from),aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9)});
  const script = scriptedHands(config,port,engine.ctx.random);
  const desktop = driver === "mouse";
  night.setSource(desktop ? mouse : script);
  const view = () => w.game.view!;
  const purse = () => [...seats.map(s=>view().seats[s].stacks), view().potStacks];
  const guards = {cashAndDeck:0, private:false, returned:false, heldBet:false, sawTicks:0, answer:false};
  const trace: unknown[] = [], reads:string[] = [];
  const heard: {id:string; cause:number; start:number; end:number; samples:number}[] = [];
  let paid=-1, checked=-1, seen=-1, bet=-1, acted=-1, facing=0, stake="";
  const due = exposed ? c.amount : 1;
  const verifyDeal = () => {
    assert.equal(deckCards(w.things).length,32);
    const ids = seats.map(s=>{
      const held=handOf(w.things,s);
      assert.deepEqual(held.map(cardOfThing),view().seats[s].cards);
      return held.map(t=>t.data.index);
    });
    assert.deepEqual(ids,c.deal);
  };
  function tick() {
    const t=w.tick;
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
    const deck=cardsOf(w.things);
    if(deck.length!==52 || new Set(deck.map(x=>x.id)).size!==52 ||
      deck.some(x=>x.id!=="card."+x.data.index || !Number.isInteger(x.data.index) ||
        Number(x.data.index)<0 || Number(x.data.index)>=52)) throw Error("deck at "+t);
    const piles=seats.map(s=>moneyOf(w.things,s)), pot=potOf(w.things);
    const all=[...piles.flat(),...pot], game=purse();
    if(new Set(all.map(x=>x.id)).size!==all.length || worthOf(all)!==80 || view().totalDollars!==800 ||
      [...piles.map(p=>worthOf(p)),worthOf(pot)].some((a,i)=>a!==game[i])) throw Error("cash at "+t+" "+game);
    guards.cashAndDeck++;
    for(const m of w.hands.moves) if(m.do!=="thing") {
      reads.push(m.do); trace.push([t,m]);
      if(m.do==="push_stacks") assert.equal(m.stacks,1);
      else assert.equal(m.do,"show_cards_to");
    }
    if(w.hands.left.holds==="fan.You" && seen<0) {
      const five=port.playerCards(w), eye=port.layout(w).menEyes.Vince;
      facing=five.length===5 && five.every(x=>x.heldBy==="left" &&
        dot(x.faceNormal,norm(sub(eye,port.shape(w,x.id)!.p)))>=handsTuning.facesMen) ? facing+1 : 0;
      guards.sawTicks=Math.max(guards.sawTicks,facing);
    } else facing=0;
    for(const e of w.game.happenings) {
      assert.notEqual(e.kind,"move_refused");
      if(e.kind==="ante_paid" && e.seat==="You") {
        assert(paid<0 && e.stacks===1); paid=t;
      }
      if(e.kind==="cards_seen") {
        trace.push([t,"seen",e.by,facing]);
        assert(exposed && seen<0 && bet<0 && e.by.includes("Vince") && e.by.includes("Sal"));
        assert(facing>dwell && t-w.hands.more.reader.seenBySince.Vince>=dwell);
        assert.deepEqual(view().player.cardsSeenBy,e.by);
        seen=t;
      }
      if(e.kind!=="move") continue;
      trace.push([t,e.seat,e.move,e.why?.code,e.stacks,game]);
      if(e.seat==="Donnie" && checked<0) {
        assert.equal(e.move,"check"); checked=t;
      }
      if(e.seat==="You") {
        assert(checked>paid && paid>0 && bet<0 && guards.returned && guards.heldBet);
        assert.deepEqual([e.move,e.stacks,e.dollars,e.stacksSlidBack],["bet",1,10,0]);
        assert(pot.some(x=>x.id===stake));
        assert.equal(view().player.cardsSeenBy.includes("Vince"),exposed);
        assert.deepEqual(game,[19,18,19,19,5]);
        bet=t;
      }
      if(e.seat==="Vince" && acted<0) {
        assert(t>bet && bet>0 && e.tick===t && !e.foldedWhenCheckWasFree);
        assert.deepEqual([e.move,e.why?.code,e.stacks,e.dollars,e.raisedWhose],
          [exposed?c.move:"call",exposed?c.reason:"pair_calls",due,due*10,due===2?"You":null]);
        assert.deepEqual(game,[19,18,19-due,19,5+due]);
        assert(!view().player.cardsSeenBy.includes("Vince"));
        acted=t; guards.answer=true;
      }
    }
    for(const l of w.talk.started) {
      if(acted>=0 && l.setOffTick===acted && l.speaker==="Vince" && exposed)
        assert(!l.lineId.startsWith("A6."));
      if(!l.lineId.startsWith("B7.")) continue;
      trace.push([t,l.lineId,l.speaker,l.setOffTick,l.endTick]);
      assert(exposed && !l.notLoaded && l.what==="line" && l.startTick===t && l.cutTick===null);
      const first=heard.length===0, cause=first?seen:acted;
      assert(cause>=0 && t>=cause);
      assert.deepEqual([l.lineId,l.momentId,l.speaker,l.setOffTick],first ?
        ["B7.11","B7.m03","Sal",seen] : [c.id,"B7.m04","Vince",acted]);
      assert.equal(l.endTick-t,Math.round(sound.lineSeconds(l.lineId)!*config.clock.tickHz));
      assert.equal(w.sound.events.filter(s=>s.kind==="line" && s.id===l.lineId && s.action==="play" &&
        !s.silent && s.tick===t).length,1);
      heard.push({id:l.lineId,cause,start:t,end:l.endTick,samples:0});
    }
    for(const l of heard) if(t>=l.start && t<l.end) {
      assert(w.talk.speaking.some(a=>a.lineId===l.id && a.startTick===l.start && !a.notLoaded && a.cutTick===null));
      l.samples++;
    }
  }
  function step(n:number) { for(let i=0;i<n;i++) tick(); }
  function until(done:()=>boolean,n:number) {
    for(let i=0;i<n && !done();i++) tick();
    assert(done(),"deadline "+w.tick);
  }
  let x=0,y=-.2;
  function point(p:Vec3,n=28) {
    const xy=mouse.screenOf(p); assert(xy && xy.every(a=>Math.abs(a)<=1));
    const a=x,b=y;
    for(let i=1;i<=n;i++) {
      x=a+(xy[0]-a)*i/n; y=b+(xy[1]-b)*i/n;
      mouse.push(w.tick,{type:"move",x,y}); tick();
    }
    step(18);
  }
  function key(code:string) {
    for(const down of [true,false]) {mouse.push(w.tick,{type:"key",code,down});tick();}
  }
  function privateFan() {
    assert.equal(w.hands.left.holds,"fan.You");
    const five=port.playerCards(w);
    assert(five.length===5 && five.every(x=>x.heldBy==="left" &&
      dot(x.faceNormal,norm(sub(w.hands.head.p,port.shape(w,x.id)!.p)))>.7));
    assert.deepEqual(view().player.cardsSeenBy,[]); assert.equal(seen,-1);
    guards.private=true;
  }
  try {
    step(368); assert.deepEqual(w.game.pending,{actor:"You",what:"ante"});
    if(desktop) {
      key("Tab"); point(port.shape(w,"stack.You.14")!.p);
      mouse.push(w.tick,{type:"down"}); step(90);
      assert.equal(w.hands.left.holds,"stack.You.14");
      point([-.04,port.layout(w).feltY,.09]); mouse.push(w.tick,{type:"up"});
    } else {
      step(2); script.add(scriptFor(config,port,w,{do:"push_stacks",stacks:1},false)!);
    }
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn",3000);
    step(60); verifyDeal();
    assert.deepEqual([view().handNumber,view().stage,view().toCallStacks],[1,"before_draw",0]);
    assert.deepEqual(purse(),[19,19,19,19,4]);
    const prompt=w.game.stepNumber;
    trace.push([w.tick,"deal",c.deal]);
    if(desktop) {
      point(port.shape(w,port.playerCards(w)[2].id)!.p);
      mouse.push(w.tick,{type:"down"}); step(90); key("KeyF");
    } else script.add([{do:"take",hand:"left",thing:"fan.You"},{do:"look",hand:"left"}]);
    step(154); privateFan();
    if(desktop) {if(exposed) key("KeyF"); else step(2);}
    else if(exposed) script.add([{do:"show",hand:"left",seconds:3}]);
    step(260);
    if(exposed) assert(seen>checked && heard.length===1);
    else privateFan();
    assert.equal(w.hands.left.holds,"fan.You");
    if(desktop) mouse.push(w.tick,{type:"up"});
    else script.add([{do:"put",hand:"left",at:[0,.418]},{do:"rest",hand:"left"}]);
    step(160);
    assert(!w.hands.left.holds && !w.hands.right.holds && script.idle());
    verifyDeal();
    assert(port.playerCards(w).every(x=>!x.heldBy && !x.pastLine && x.atRest));
    assert.equal(w.game.stepNumber,prompt);
    assert.deepEqual(w.game.pending,{actor:"You",what:"turn"});
    assert.deepEqual(purse(),[19,19,19,19,4]);
    guards.returned=true;
    const top=moneyOf(w.things,"You").filter(x=>x.kind==="stack" && x.where==="table" &&
      !x.data.path && !isPastLineOf("You",[x.p[0],x.p[2]])).sort((a,b)=>b.p[1]-a.p[1]||a.p[0]-b.p[0])[0];
    stake=top.id;
    trace.push([w.tick,"row then ten",stake]);
    if(desktop) {point(top.p,24); mouse.push(w.tick,{type:"down"});}
    else script.add([{do:"take",hand:"left",thing:stake},{do:"put",hand:"left",at:[-.065,.074]},{do:"rest",hand:"left"}]);
    until(()=>w.hands.left.holds===stake,160);
    assert.equal(top.heldBy,"left"); guards.heldBet=true;
    if(desktop) {
      step(32); point([-.065,port.layout(w).feltY,.074],64);
      assert.equal(w.hands.left.holds,stake); mouse.push(w.tick,{type:"up"});
    }
    until(()=>acted>=0,1000);
    step(450);
    assert.deepEqual(reads,exposed?["push_stacks","show_cards_to","push_stacks"]:["push_stacks","push_stacks"]);
    assert.deepEqual(script.skipped,[]);
    assert.deepEqual(heard.map(l=>l.id),exposed?["B7.11",c.id]:[]);
    for(const l of heard) assert.equal(l.samples,l.end-l.start);
    if(!exposed) assert(seen===-1 && guards.sawTicks<=dwell);
    assert(guards.answer && guards.cashAndDeck>acted);
    trace.push("complete");
  } finally {
    console.log(JSON.stringify({driver,seed:c.seed,exposed,guards,tick:w.tick,paid,checked,seen,bet,acted,
      holds:[w.hands.left.holds,w.hands.right.holds],pending:w.game.pending,skipped:script.skipped,reads,heard,trace}));
  }
},30000);
