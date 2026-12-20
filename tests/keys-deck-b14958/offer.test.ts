import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, SpokenLine, Vec3 } from "../../src/core/world";
import { add, dist, len, lerp3, qAxis, qSlerp, sub, toRoom } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { HAND, jointsOf } from "../../src/hands/skeleton";
import { BOOM_KEYS, keyUnder } from "../../src/shop/boomkeys";
import { deckPlaying, deliveredDeck } from "../../src/shop/decks";
import { indexTipOf } from "../../src/shop/touch";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { MEN_NAMES } from "../../src/shop/catalog";
import type { GameEvent } from "../../src/game/events";

beforeAll(async () => { await readTheList(); });

// B14916's basket, ring and poker ledger; seated-tape's fingertip geometry.
// No supplied shop command, contact, autoplay, forced state or scripted stop.
it("only the second paid deck plays through the keys wager and stops with the night", () => {
  const n = startNight({ seed: 1, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const planner = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keyboard = pokerKeys(), played: [string,number][] = [];
  const rules = config.game, seats = [...MEN_NAMES, "You"] as const;
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const events: GameEvent[] = [], balances = () => [w.game.view!.potStacks,...seats.map(s=>w.game.view!.seats[s].stacks)];
  let spent = 0, offer = -1, keysEnabled = false, staked = false, middle = false, before = "";
  let wrist: Pose | undefined, lean: Vec3 = [0,0,0];
  n.setSource({ name: planner.name, at(t, world) {
    const input = planner.at(t, world);
    if (input.presses.length || input.hands.right.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("not fingers alone");
    if (wrist) {
      input.head = { ...input.head, p: add(input.head.p, lean) };
      const h = input.hands.left;
      h.wrist = wrist;
      h.pinch = 0;
      h.curl = [0,0,0,0,0];
      h.joints = jointsOf("left", wrist, h.pinch, h.curl);
    }
    const p = world.game.pending;
    if (keysEnabled && p?.actor === "You") {
      const key = p.what === "stake_keys" ? "y" : p.what === "draw" ? "d" : p.what === "show" ? "s" : null;
      if (key && !played.some(([k]) => k === key)) {
        const action = keyboard.press(world, key);
        if (action) { input.presses.push(action); played.push([key,t]); }
      }
    }
    return input;
  } });
  const sale: unknown[] = [], lines: SpokenLine[] = [], states: unknown[] = [];
  const room = () => n.set.shop.engine().recovery.room;
  const receipts = () => w.shop.bought.filter(b => b.item === "boombox").map(b => b.uid);
  let ids: string[] = [], play = -1, deadline = -1, prior = "", activeTicks = 0, gate = -1;
  const contacts: number[] = [], lastWord = new Map<SpokenLine,number>();
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      engine.step(1);
      if (!w.hands.right.tracked || !w.hands.left.tracked || w.hands.autoplay) throw Error("lost player input");
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "money_spent") { sale.push([e.what, e.dollars, e.to]); spent += e.dollars; }
        if (e.kind === "keys_offered") { offer = w.tick; before = JSON.stringify(balances()); }
        if (e.kind === "keys_staked") staked = true;
        if (e.kind === "keys_lost") staked = false;
      }
      if (w.game.view) {
        const sums = balances(), total = rules.startMoney + MEN_NAMES.length * rules.menStartMoney;
        if (sums.some(s => !Number.isInteger(s) || s < 0) || w.game.view.totalDollars !== total ||
            sums.reduce((a,b)=>a+b) * rules.stackValue + spent !== total)
          throw Error(JSON.stringify({ tick, sums, spent, total }));
        if (offer >= 0 && played.length === 0 && (w.game.view.stage !== "keys_offer" ||
            w.game.pending?.what !== "stake_keys" || w.game.pending.actor !== "You" ||
            w.game.view.seats.You.stacks || before !== JSON.stringify(sums))) throw Error("offer changed at " + tick);
        const cards = cardsOf(w.things), rings = w.things.list.filter(t => t.kind === "keys");
        if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 ||
            new Set(cards.map(c => c.data.rank + ":" + c.data.suit)).size !== 52) throw Error("deck at " + tick);
        if (rings.length !== 1 || rings[0] !== ring) throw Error("ring at " + tick);
        if (staked && ring.data.spot === "pot" && !ring.data.path) middle = true;
        if (staked && middle && (ring.data.spot !== "pot" || ring.owner !== null || ring.heldBy !== null))
          throw Error("ring left pot at " + tick);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("G3.")) lines.push(l);
      for (const l of lines) if (w.talk.speaking.includes(l)) lastWord.set(l,tick);
      if (!ids.length) continue;
      const key = keyUnder(w,"left");
      if (key) {
        if (key.thing !== ids[1] || key.key !== "play") throw Error(JSON.stringify({tick,key}));
        contacts.push(tick);
      }
      if (keyUnder(w,"right")) throw Error("other hand on a deck");
      const playing = ids.map(id=>deckPlaying(w.shop,id));
      const {boomboxPlaying,radioDucked,tapeEndsAtTick} = room();
      const state = JSON.stringify({playing,boomboxPlaying,radioDucked,tapeEndsAtTick});
      if (state !== prior) { states.push([tick, JSON.parse(state)]); prior = state; }
      if (boomboxPlaying && play < 0) {
        play = tick;
        deadline = tapeEndsAtTick ?? -1;
        console.log("first play",JSON.stringify({tick,key,ids,deadline,states}));
      }
      // The shop sees the game's terminal view before the farewell is over.
      if (gate < 0 && (w.game.view!.nightOver || w.game.over)) gate = tick;
      if (gate >= 0 && (playing.some(Boolean) || boomboxPlaying || radioDucked || tapeEndsAtTick !== null))
        throw Error(JSON.stringify({tick,gate,states}));
      if (play >= 0 && gate < 0) {
        if (!playing[1] || playing[0] || playing[2] || !boomboxPlaying || !radioDucked ||
            tapeEndsAtTick !== deadline || tick >= deadline || receipts().join() !== ids.join())
          throw Error(JSON.stringify({tick,states,ids}));
        activeTicks++;
      }
    }
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  function until(done:()=>boolean, limit=4000) {
    for (let i=0; i<limit && !done(); i++) step();
    expect(done(), JSON.stringify({tick:w.tick, paid:sale, card:w.shop.card, pending:w.game.pending,
      orders:w.shop.orders, skipped:planner.skipped, offer})).toBe(true);
  }
  function act(...steps:ScriptStep[]) {
    planner.add(steps);
    until(()=>planner.idle());
    expect(planner.skipped).toEqual([]);
  }
  until(()=>w.game.pending?.what==="ante" && w.game.pending.actor==="You");
  // Three floor orders first. Leave felt space for the bowl, and don't
  // wait out the decision while Sal serves the final purchase.
  const box = ["boombox","Fun and games",50] as const;
  const basket = [box,box,box,["peanuts","Buy it again",10],["extinguisher","Bad ideas",40]] as const;
  act(tap("open"));
  for (const [i,[item,category]] of basket.entries()) {
    if (w.shop.card.category !== category) act(tap({category}));
    act(tap({item}),tap("buy"),tap("back"));
    if (i === basket.length-1) break;
    until(()=>w.shop.bought.length === i+1 && !w.shop.serve && !w.shop.held.length);
    console.log("served",w.tick,item,w.shop.bought.at(-1),offer);
  }
  until(()=>offer>=0);
  console.log("decision",JSON.stringify({offer,tick:w.tick,sale,items:w.things.list.filter(t=>t.data.bought).map(t=>[t.id,t.kind,t.where,t.p])}));
  expect(sale).toEqual(basket.map(([item,,price])=>[item,price,"house"]));
  expect(spent).toBe(rules.startMoney);
  ids = receipts();
  expect(new Set(ids).size).toBe(3);
  const units = ids.map(id=>w.things.list.find(t=>t.id===id)!);
  for (const unit of units) {
    expect(deliveredDeck(w,unit)).toBe(true);
    expect(unit).toMatchObject({where:"floor",owner:"You",heldBy:null});
  }
  const rest = structuredClone(w.hands.left.wrist);
  wrist = rest;
  const reach = {arm:0,speed:0,lean:0};
  const move = (to: Pose, count: number, body = lean) => {
    const start = wrist!, head = lean;
    for (let i=1; i<=count; i++) {
      const previous = wrist!.p;
      wrist = { p:lerp3(start.p,to.p,i/count), q:qSlerp(start.q,to.q,i/count) };
      lean = lerp3(head,body,i/count);
      reach.arm = Math.max(reach.arm,dist(wrist.p,add(shoulderOf("left",config),lean)));
      reach.speed = Math.max(reach.speed,dist(wrist.p,previous)*config.clock.tickHz);
      reach.lean = Math.max(reach.lean,len(lean));
      step();
    }
  };
  const q = qAxis([1,0,0],-1.25);
  const tip = indexTipOf("left",{p:[0,0,0],q},0,[0,0,0,0,0]);
  const point = (y:number):Pose => ({
    p:sub(toRoom(units[1],[BOOM_KEYS.x.play,BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius+y,BOOM_KEYS.z]),tip),q
  });
  const clear: Pose = {p:[-.40,.89,.81],q};
  move(clear,45);
  move(point(.075),45,[-.10,-.30,0]);
  expect(keyUnder(w,"left")).toBeNull();
  move(point(0),10);
  step(4);
  console.log("press",JSON.stringify({tick:w.tick,contacts,states,wrist:w.hands.left.wrist,key:keyUnder(w,"left")}));
  expect(keyUnder(w,"left")).toEqual({thing:ids[1],key:"play"});
  move(point(.075),10);
  move(clear,45,[0,0,0]);
  move(rest,45);
  expect(keyUnder(w,"left")).toBeNull();
  expect(play).toBeGreaterThan(offer);
  expect(w.game.pending).toMatchObject({actor:"You",what:"stake_keys"});
  until(()=>w.tick>=offer+16*config.clock.tickHz);
  keysEnabled = true;
  until(()=>w.game.over,16000);
  const path = ["out_of_money","keys_offered","keys_staked",...MEN_NAMES.map(()=>"keys_matched"),
    "deal_done","showdown_started","pot_ended","pot_pushed","keys_lost","hand_ended","night_ended"];
  const route = events.filter(e=>path.includes(e.kind));
  console.log("settlement",JSON.stringify({sale,played,middle,route,ring:[ring.id,ring.where,ring.owner],sums:balances(),end:w.tick}));
  const hooks = n.set.shop.engine().sounds.filter(e=>e.key?.startsWith("boombox.") || e.id==="tape.buttons");
  const sound = w.sound.events.filter(e=>e.key?.startsWith("boombox.") || e.id==="tape.buttons");
  const dispatch = n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("use.boombox."));
  const game = events.filter(e=>e.kind==="thing_done" && e.name.startsWith("use.boombox."));
  console.log("playback",JSON.stringify({reach,contacts,dispatch,game,states,activeTicks,gate,deadline,hooks,sound,
    lines:lines.map(l=>({...l,lastSpeaking:lastWord.get(l)}))}));
  expect(dispatch).toMatchObject([{event:"use.boombox.play",raisedTick:contacts[0]}]);
  expect(game).toMatchObject([{name:"use.boombox.play",happenedTick:contacts[0]}]);
  expect(contacts.at(-1)!-contacts[0]+1).toBe(contacts.length);
  expect(contacts[0]).toBe(play);
  const source = "thing:"+ids[1];
  expect(sound.filter(e=>e.id==="tape.buttons")).toMatchObject([{source,action:"play"}]);
  for (const key of ["boombox.tape","boombox.hiss"]) {
    expect(hooks.filter(e=>e.key===key && e.action==="stop")).toMatchObject([{source,cause:"night ended"}]);
    expect(sound.filter(e=>e.key===key)).toMatchObject([
      {source,action:"play",tick:play,at:units[1].p},
      {source,action:"stop",tick:gate,at:units[1].p}
    ]);
  }
  expect(deadline).toBe(play+1+Math.round(config.music.tape.seconds*config.clock.tickHz));
  expect(w.tick).toBeLessThan(deadline);
  expect(gate).toBe(events.find(e=>e.kind==="hand_ended")!.tick);
  expect(gate).toBeGreaterThan(events.find(e=>e.kind==="pot_pushed")!.tick);
  expect(gate).toBeLessThan(events.find(e=>e.kind==="night_ended")!.tick);
  expect(activeTicks).toBe(gate-play);
  expect(room()).toMatchObject({boomboxPlaying:false,radioDucked:false,tapeEndsAtTick:null});
  expect(w.shop.boomboxPlaying).toBe(false);
  expect(receipts()).toEqual(ids);
  expect(reach.arm).toBeLessThanOrEqual(.56);
  expect(reach.speed).toBeLessThanOrEqual(2.2);
  expect(reach.lean).toBeLessThanOrEqual(.45);
  expect(played.map(([key])=>key)).toEqual(["y","d","s"]);
  expect(played[0][1]).toBeGreaterThan(contacts.at(-1)!);
  expect(events.filter(e=>e.kind==="move_refused" || e.kind==="player_left" || e.kind==="keys_kept")).toEqual([]);
  expect(route.map(e=>e.kind)).toEqual(path);
  expect(middle).toBe(true);
  expect(ring).toMatchObject({where:"table",owner:"Sal",heldBy:null,asleep:true});
  expect(route.at(-1)).toMatchObject({reason:"lost_keys_hand",playerDollars:0});
  const pot = events.find(e=>e.kind==="pot_ended")!;
  expect(pot).toMatchObject({keysHand:true,endedBy:"showdown",potStacks:MEN_NAMES.length*rules.keysMatchStacks});
  expect(events.find(e=>e.kind==="pot_pushed")!.to).toEqual(pot.winners);
  expect(n.set.shop.engine().givenBack).toEqual([]);
  expect(w.shop.bought.map(b=>b.item)).toEqual(basket.map(b=>b[0]));
  expect(worthOf(potOf(w.things))).toBe(0);
  for (const seat of seats) {
    const initial = seat==="You" ? 0 : rules.menStartMoney/rules.stackValue;
    const stake = seat==="You" ? 0 : rules.keysMatchStacks;
    expect(pot.putInStacks[seat]).toBe(stake);
    expect(w.game.view!.seats[seat].stacks).toBe(initial-stake+(pot.shares[seat]??0));
    expect(worthOf(moneyOf(w.things, seat))).toBe(w.game.view!.seats[seat].stacks);
  }
  // Report speech separately; a cue alone is not a completed reply.
  const replies = lines.filter(l=>l.momentId==="G3.m17");
  expect(replies.map(l=>l.lineId)).toEqual(["G3.19","G3.20","G3.21"]);
  for (const line of replies) {
    expect(line.setOffTick).toBe(play);
    expect(line.cutTick).toBeNull();
    expect(lastWord.get(line)).toBe(line.endTick-1);
  }
}, 180_000);
