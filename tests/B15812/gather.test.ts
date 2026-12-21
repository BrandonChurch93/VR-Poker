// sound/build_sounds.py:70–72. Observe the player's actual gather, not the
// NPC "look at his cards" mark and not a manually injected sound. Node only.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("one pickup at the left wrist from five on felt; none for carrying, pinching one out or returning it", async () => {
  console.log((await readTheList()).said);
  const n = startNight({ mode:"live", preset:"night.later", seed:1987, byHands:true, autoplay:false });
  const w = n.engine.world;
  const poses = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly:true });
  const lean = leaningHead();
  let offset: Vec3 = [0,0,0], open = false;
  const xr = headsetSource((t,world) => {
    const a = poses.at(t,world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    right.grip.p = add(right.grip.p,offset);
    if (open) right.trigger = right.squeeze = 0;
    return { head:lean(a), left:{...left,joints:null}, right:{...right,joints:null} };
  },stillInputs(0,config));
  n.setSource(xr);
  const mine = () => handOf(w.things,"You");
  const prompt = (what:string) => w.game.pending?.actor==="You" && w.game.pending.what===what;
  const row = () => mine().length===5 && mine().every(c => c.asleep && c.where==="table" &&
    c.data.on==="felt" && c.data.spot==="row" && !c.data.path && c.heldBy===null);
  const fan = () => w.hands.left.holds===FAN_ID && mine().length===5 && mine().every(c =>
    c.heldBy==="left" && c.where==="hand" && c.data.spot==="fan" && !c.data.path);
  const split = () => w.hands.left.holds===FAN_ID && w.hands.right.holds===ids[4] &&
    mine().every((c,i) => c.heldBy===(i===4?"right":"left") && c.data.spot===(i===4?"loose":"fan"));
  const ids:string[] = [], antes:number[] = [], phases:[number,string][] = [];
  let funds = -1, pot = -1, faces = "", pickup = -1, wrist:Vec3|undefined;
  let state = "", high = 0, carried = 0, apart = 0;
  const report = () => JSON.stringify({ tick:w.tick, phases, ids, antes, funds, pot, pickup, wrist, high, carried, apart,
    pending:w.game.pending, holds:[w.hands.left.holds,w.hands.right.holds], skipped:poses.skipped,
    cards:mine().map(c=>[c.id,c.data.spot,c.data.slot,c.heldBy,c.where,c.p]),
    sounds:w.sound.events.filter(e=>e.id==="cards.pickup") });
  function step(count=1) {
    for (let i=0;i<count;i++) {
      const t = w.tick; // core/engine.ts:80–84: event tick, before increment
      const wasRow = ids.length===5 && row() && w.hands.left.holds===null;
      n.engine.step(1);
      const input = n.engine.lastInputs!;
      assert(w.tick===t+1 && !w.hands.autoplay && !input.presses.length && !w.hands.presses.length);
      for (const s of ["left","right"] as const) {
        const h = input.hands[s];
        assert(xr.kinds()[s]==="controller" && h.tracked && h.joints===null && h.holds===undefined &&
          !h.sentTo && !h.intoFan && !h.keyboardKnockStep && w.hands[s].tracked);
      }
      const deck = cardsOf(w.things);
      assert(deck.length===52 && new Set(deck.map(c=>c.id)).size===52 &&
        new Set(deck.map(c=>c.data.rank+":"+c.data.suit)).size===52);
      for (const e of w.game.happenings) {
        if (e.kind==="ante_paid" && e.seat==="You") antes.push(e.dollars);
        if (e.kind==="money_spent" || e.kind==="move_refused" ||
            ((e.kind==="move" || e.kind==="cards_swapped") && e.seat==="You"))
          assert.fail(JSON.stringify(e)+report());
      }
      assert(!w.shop.orders.length && !w.shop.bought.length && !w.shop.held.length && !w.shop.serve);
      if (!ids.length) continue;
      const view = w.game.view!, cards = mine();
      if (!prompt("turn") || view.seats.You.dollars!==funds || view.potDollars!==pot ||
          JSON.stringify(view.seats.You.cards)!==faces || cards.length!==5 ||
          cards.some((c,j)=>c.id!==ids[j] || c.owner!=="You" || c.data.slot!==j ||
            c.data.rank!==view.seats.You.cards[j].rank || c.data.suit!==view.seats.You.cards[j].suit) ||
          w.hands.moves.some(m=>m.do!=="thing" && m.do!=="show_cards_to")) assert.fail(report());
      const next = row() ? "felt" : fan() ? "five" : split() ? "four+one" : "other";
      if (next!==state) { phases.push([t,next]); state=next; }
      if (fan()) {
        if (pickup<0) {
          if (!wasRow || w.hands.more.left.recoveryStep || w.hands.right.holds!==null) assert.fail(report());
          pickup=t;
          wrist=[...w.hands.left.wrist.p];
        }
        high=Math.max(high,Math.min(...cards.map(c=>c.p[1]-config.seat.tableHeightM)));
        carried++;
      }
      if (split()) apart++;
    }
  }
  const until = (ok:()=>boolean) => {
    const bound = w.tick+5400;
    while (!ok() && w.tick<bound) step();
    if (!ok()) assert.fail(report());
  };
  function play(...steps:ScriptStep[]) {
    poses.add(steps); step(); until(()=>poses.idle()); assert.deepEqual(poses.skipped,[]);
  }
  until(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  until(()=>prompt("turn") && row());
  ids.push(...mine().map(c=>c.id));
  funds=w.game.view!.seats.You.dollars; pot=w.game.view!.potDollars;
  faces=JSON.stringify(w.game.view!.seats.You.cards);
  step(30);
  assert(row() && pickup<0);
  play({do:"take",hand:"left",thing:FAN_ID},{do:"look",hand:"left"});
  step(120);
  if (!fan() || pickup<0 || high<0.05) assert.fail(report());
  play({do:"pull",hand:"right",card:4});
  step(24);
  if (!split()) assert.fail(report());
  // Move the controller, not the card. Close the gap, dwell with a quiet
  // wrist, open the right hand. The table alone decides whether it rejoins.
  const target = sub(mine()[3].p,mine()[4].p);
  for (let i=1;i<=36;i++) { offset=lerp3([0,0,0],target,i/36); step(); }
  step(12);
  const gap = dist(mine()[3].p,mine()[4].p);
  assert(split(),report());
  open=true; step();
  if (!fan() || w.hands.right.holds!==null) assert.fail(report());
  step(120);
  console.log("B15812", {gap}, report());
  assert.deepEqual(phases.map(p=>p[1]),["felt","five","four+one","five"]);
  assert.deepEqual(antes,[10]);
  assert(funds===190 && carried>=240 && apart>=24 && prompt("turn"));
  // Every non-NPC pickup from night start counts, including a wrongly placed
  // anonymous or seat:You row. A man's simultaneous seat cue is not the player's.
  const rows = w.sound.events.filter(e=>e.id==="cards.pickup" &&
    !["seat:Sal","seat:Vince","seat:Donnie"].includes(e.source??""));
  assert.deepEqual(rows.map(e=>[e.action,e.tick,e.source,e.at]),[["play",pickup,"hand:left",wrist]]);
  assert(rows[0].kind==="sound" && !rows[0].loop && rows[0].key===null &&
    rows[0].gain>0 && [0,1,2].includes(rows[0].take));
});
