import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Inputs, type Vec3, type World } from "../../src/core/world";
import { playerHands } from "../../src/hands/player-script";
import { controllerHands } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import type { Manifest } from "../../src/sound/manifest";
import { placeOf } from "../../src/sound/places";
import { createPlayer } from "../../src/sound/player";
import { createSoundSystem } from "../../src/sound/system";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";
import { emulatedController } from "../../tools/emulator/controllers-map";

const id = "cards.flip", seed = 67, source = "seat:You";
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const pieces = manifest.items[id].pieces;
const mm = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v,i) => v - b[i])) * 1000;
const plays = (w: World) => w.sound.events.filter(e => e.id === id && e.source === source && e.action === "play");
beforeAll(async () => { console.log((await readTheList()).said); });

// One change at a time to a detached copy of a real accepted show. Keep
// the original controller sample, including the hand reader's input identity.
function guards(w: World, input: Inputs, side: HandSide) {
  const tick = input.tick;
  const event = w.game.happenings.find(e => e.kind === "hand_shown" && e.seat === "You")!;
  const cases: Record<string,(c: World, i: Inputs) => void> = {
    shortcut: c => { c.hands.more.reader.shortcutShowTick = tick; },
    scripted: (_,i) => { i.presses = ['move:{"do":"show"}']; },
    autoplay: c => { c.hands.autoplay = true; },
    stale: c => { c.game.happenings = [{ ...event, tick: tick-1 }]; },
    missing: c => { c.things.list.pop(); },
    duplicate: c => { c.things.list[1].data.slot = 0; },
    replaced: c => { c.things.list[0].id = "card.unknown"; },
    invalid: c => { c.things.list[1].p[2] = NaN; },
    path: c => { c.things.list[0].data.path = true; },
    partial: c => { c.things.list[0].heldBy = null; c.things.list[0].where = "table"; },
    split: c => { c.things.list[0].heldBy = side === "right" ? "left" : "right"; },
    lost: c => { c.hands[side].tracked = false; },
    noCommit: c => { c.hands.moves = []; },
    staleGrip: c => { c.hands.more.reader.cardsHeldTick--; },
    refused: c => { c.game.happenings = [{kind:"move_refused",tried:"show",reason:"not_now",words:"Not now",tick,hand:event.hand}]; },
  };
  for (const [name, change] of Object.entries(cases)) {
    const c = emptyWorld(config, seed, w.mode), ctx = ctxOf(seed), sound = createSoundSystem();
    sound.init(c,ctx);
    c.tick = tick;
    c.hands = structuredClone(w.hands);
    c.game.view = w.game.view;
    c.game.happenings = [event];
    c.things.list = structuredClone(handOf(w.things,"You"));
    const i = {...input};
    change(c,i);
    sound.step(c,i,tick,ctx);
    if (name === "refused") expect(plays(c),name).toHaveLength(0);
    else expect(plays(c),name).toMatchObject([{at:placeOf(source,c,config), tick}]);
  }
  console.log("guards",w.mode,side,Object.keys(cases));
}

// One player turn at showdown, not a night survey. The goals drive only
// controller positions, trigger and squeeze. No named moves or forced grips.
for (const [mode,side] of [["live","right"],["live","left"],["capture","right"]] as const)
it(mode+" / "+side+" hand: one accepted flip at the five held cards", async () => {
  const n = startNight({mode,seed,preset:"night.later",byHands:true,autoplay:false});
  const w = n.engine.world, clock = n.engine.ctx.clock;
  const motion = playerHands(config,tablePort,n.engine.ctx.random,{
    fingersOnly:true,
    override(step,view) {
      if(step.what==="show") return {do:"show"};
      if(step.what==="draw") return {do:"knock"};
      return {do:"push_stacks",stacks:step.what==="ante" ? 1 : view.toCallStacks};
    },
  });
  let exchanged=false;
  n.setSource(controllerHands((tick,world)=>{
    if(side==="left" && !exchanged && world.game.pending?.actor==="You" && world.game.pending.what==="show"){
      exchanged=true;
      motion.add([
        {do:"put",hand:"right",at:[.08,.448]}, {do:"rest",hand:"right"},
        {do:"take",hand:"left",thing:"fan.You"}, {do:"look",hand:"left"},
        {do:"show",hand:"left",seconds:config.game.commitSeconds+.6},
      ]);
    }
    const a = motion.at(tick,world);
    return {head:a.head,left:emulatedController(a.hands.left),right:emulatedController(a.hands.right)};
  },stillInputs(0,config)));
  const audio=new FakeAudio(), buffers=pieces.map(p=>new FakeBuffer(1,Math.round(48000*p.seconds),48000));
  const player=createPlayer({config,clock,audio,loader:{
    demand:async()=>{},want(){},release(){},pieces:k=>k===id?pieces:[],
    fileState:k=>k===id?"loaded":"absent",buffer:(k,i=0)=>k===id?buffers[i]:undefined,
  }});
  if(mode==="live") await player.resume();
  while(w.tick<10000 && !w.game.over) {
    const tick=w.tick;
    n.engine.step(1);
    if(n.engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("not controller-only");
    const start=audio.starts.length;
    if(mode==="live") { audio.advance(1/clock.tickHz); player.sync(w); }
    const e=w.game.happenings.find(x=>x.kind==="hand_shown" && x.seat==="You");
    if(!e) continue;
    const cards=handOf(w.things,"You"), reader=w.hands.more.reader;
    console.log("show",mode,side,tick,reader.showSince,reader.cardsHeldTick,reader.showGiven,w.hands.moves,
      cards.map(c=>[c.id,c.data.slot,c.heldBy,c.data.spot,c.p]),motion.skipped);
    expect(tick-reader.showSince).toBe(Math.round(config.game.commitSeconds*clock.tickHz));
    expect(w.hands[side].holds).toBe("fan.You");
    expect(cards.map(t=>t.data.slot)).toEqual([0,1,2,3,4]);
    expect(cards.every(t=>t.heldBy===side && t.where==="hand" && t.data.spot==="fan")).toBe(true);
    expect(plays(w)).toHaveLength(1);
    const row=plays(w)[0], at=[0,1,2].map(i=>cards.reduce((s,t)=>s+t.p[i],0)/5) as Vec3;
    expect(row).toMatchObject({tick,loop:false,key:null,rate:1});
    const seat=placeOf(source,w,config)!;
    expect(mm(at,seat)).toBeGreaterThan(150);
    // worldtake serializes the same event array, not the player's panner.
    const serialized=JSON.parse(JSON.stringify(row));
    let onset:Vec3|undefined, connected:Vec3|undefined;
    if(mode==="live"){
      const voices=audio.starts.slice(start).filter(v=>v.buffer===buffers[row.take]);
      expect(voices).toHaveLength(1);
      const pan=audio.made.find((x):x is FakePanner=>x instanceof FakePanner && voices[0].reaches(x));
      if(!pan || !pan.reaches(audio.destination)) throw Error("no connected pickup");
      onset=[pan.positionX,pan.positionY,pan.positionZ].map(p=>p.calls[0].value) as Vec3;
      connected=pan.at;
      expect.soft(mm(onset,at)).toBeLessThan(.001);
      expect.soft(mm(connected,at)).toBeLessThan(.001);
      player.sync(w);
      expect(audio.starts.length).toBe(start+1);
    }
    console.log("RESULT",JSON.stringify({mode,side,at,seat,row,onset,connected,seatMm:mm(seat,at),errorMm:mm(serialized.at,at)}));
    expect.soft(mm(serialized.at,at)).toBeLessThan(.001);
    guards(w,n.engine.lastInputs!,side);
    n.engine.step(2);
    expect(plays(w)).toEqual([serialized]);
    return;
  }
  throw Error("no physical show: "+JSON.stringify({side,exchanged,skipped:motion.skipped,pending:w.game.pending}));
},120000);
