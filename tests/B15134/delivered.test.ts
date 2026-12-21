// B15132's exact inputs, independently measured. Its original +1 expectation
// remains red: the game has not delivered the shop event to Donnie then.
import type { Face } from "../../src/faces/types";
import { afterAll, beforeAll, expect, it } from "vitest";
import { Quaternion, Vector3 } from "three";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { cardOf } from "../../src/game/cards";
import { add, dist, norm, rot, scale, sub, qConj } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { FAST_HAND_MPS, CHEEK_BELOW_EYES_M, CROWN_OVER_EYES_M } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

const tiers: SeatedMen[] = [];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const choices: Record<string,string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const seats = ["You","Donnie","Vince","Sal"] as const;
const deck = Array.from({length:52}, (_, i) => cardOf(i));
const cue = "hands.slap.donnie";
beforeAll(async () => {
  await readTheList();
  for (const tier of ["rough","film"] as const) tiers.push(await seatThree(tier,false));
});
afterAll(() => tiers.forEach(s => s.leave()));

function play(short: boolean) {
  const n = startNight({ preset:"night.later", seed:1060, mode:"live", byHands:true, autoplay:false });
  const { engine } = n, w = engine.world, keys = pokerKeys();
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config,tablePort,{ fovDegrees:eyesFovDegrees(config,16/9), aspect:16/9, ahead:sub(aim,from) });
  const key = (code:string, down:boolean, shift=false) => m.push(w.tick,{type:"key",code,down,shift});
  let asked = -1, start = -1, end = -1, paid = -1, matched = false;
  let seat: Vec3 = [0,0,0], extent = 0, lean = 0, nearest = Infinity;
  const receipts: number[] = [], ledger: string[] = [];
  const events: GameEvent[] = [], lines:number[] = [], starts = new Set<number>();
  const blocks: {tick:number; speed:number; man:string; part:string; hand:string; y:number}[] = [];
  const frames: {tier:string; tick:number; action:string; cards:string; head:Quaternion; sum:Quaternion;
    eyes:string; seen?:number; L:Vector3; R:Vector3; centre:Vector3; state:string}[] = [];
  const inputPath: {tick:number; head:Vec3; right:Vec3}[] = [];
  n.setSource({ name:"mouse", at(tick,world) {
    const input = m.at(tick,world);
    // Same lean, aim, fingers, timing and poker keys. Only the control's final
    // extension is arrested at ready distance; no event or solid is removed.
    if (start >= 0 && tick-start >= 38 && tick-start <= 61) {
      const shoulder = add(shoulderOf("right"),sub(input.head.p,seat));
      const wrist = input.hands.right.wrist, delta = sub(wrist.p,shoulder);
      if (short && dist(wrist.p,shoulder) > .35)
        input.hands.right.wrist = { ...wrist,p:add(shoulder,scale(norm(delta),.35)) };
      inputPath.push({tick,head:[...input.head.p],right:[...input.hands.right.wrist.p]});
    }
    const { pending,stepNumber } = world.game;
    if (pending?.actor === "You" && asked !== stepNumber) {
      const press = [...(choices[pending.what] ?? "")].map(c => keys.press(world,c)).find(Boolean);
      if (press) { input.presses.push(press); asked = stepNumber; }
    }
    return input;
  }});
  for (let i=0;i<16000 && paid<0 && !w.game.over;i++) {
    const tick = w.tick, s = w.men.Donnie;
    if (start<0 && s.action === "push a bet") {
      seat = [...w.hands.head.p]; start = tick; end = s.actionUntil;
      const [x,y] = m.screenOf(tablePort.headEggOf!(w,"Donnie")!.p)!;
      expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThanOrEqual(1);
      m.push(tick,{type:"move",x,y});
    }
    if (start>=0 && tick===start+1) { key("KeyE",true); key("KeyT",true,true); key("KeyT",false); }
    if (start>=0 && tick===start+110) key("KeyE",false);
    const egg = start<0 ? null : tablePort.headEggOf!(w,"Donnie")!;
    engine.step(1);
    const v = w.game.view, d = w.men.Donnie;
    const cards = cardsOf(w.things);
    if (cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
      const j=Number(c.data.index), face=deck[j];
      return !face || c.id!=="card."+j || c.data.rank!==face.rank || c.data.suit!==face.suit;
    })) throw Error("deck at "+tick);
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind==="thing_done" && e.name===cue && e.man==="Donnie") receipts.push(e.tick);
      if (e.kind==="hand_ended") {
        paid=tick;
        matched=worthOf(potOf(w.things))===v!.potStacks &&
          seats.every(a=>worthOf(moneyOf(w.things,a))===v!.seats[a].stacks && e.dollarsAfter[a]===v!.seats[a].dollars);
      }
    }
    for (const l of w.talk.started) if (l.lineId==="H1.03" && l.speaker==="Donnie") lines.push(l.startTick);
    if (start<0) continue;
    if (w.tick<=end) ledger.push(JSON.stringify([w.tick,w.game.stepNumber,w.game.pending,v!.stage,v!.turn,v!.potStacks,
      seats.map(a=>[v!.seats[a].dollars,v!.seats[a].cards,worthOf(moneyOf(w.things,a))]),
      cards.map(c=>[c.id,c.owner,c.where,c.heldBy]),potOf(w.things).map(t=>[t.id,t.p]),d.action,d.actionSince,d.actionUntil,d.cards]));
    const g=d.gesture;
    if (g?.id==="H1.03" && g.since!=null) starts.add(g.since);
    const more=w.hands.more.right, b=more.blockedBy, real=more.real.p;
    if (tick>=start+1 && tick<=start+61) {
      const by=sub(w.hands.head.p,seat), shoulder=add(shoulderOf("right"),by);
      extent=Math.max(extent,dist(shoulder,real),dist(shoulder,w.hands.right.wrist.p));
      lean=Math.max(lean,dist(seat,w.hands.head.p));
      nearest=Math.min(nearest,dist(real,egg!.p));
      if (!w.hands.right.tracked || w.hands.right.holds) throw Error("not a free tracked wrist");
    }
    if (b) blocks.push({tick,...b,y:rot(qConj(egg!.q),sub(real,egg!.p))[1]});
    if (w.tick%k===0 && w.tick<=end+200) for (const t of tiers) {
      const man=t.men.Donnie, head=man.root.getObjectByName("head")!, bones=t.bones.Donnie;
      const {face}=man.drawAt(w,w.tick) as { face: Face };
      frames.push({tier:t.tier,tick:w.tick,action:d.action,cards:d.cards,
        eyes:JSON.stringify([face.eyes,face.gaze,face.blink]), seen:d.replies?.seen["H1.03"],
        head:head.getWorldQuaternion(new Quaternion()).normalize(), centre:head.getWorldPosition(new Vector3()),
        sum:new Quaternion().fromArray(d.headDrawn!.q).normalize(),
        L:bones.L.getWorldPosition(new Vector3()), R:bones.R.getWorldPosition(new Vector3()),
        state:JSON.stringify([w.game.stepNumber,w.game.pending,v!.stage,v!.turn,v!.potStacks,v!.seats.Donnie.cards,
          potOf(w.things).map(t=>t.id),seats.map(a=>v!.seats[a].dollars)])});
    }
  }
  const sent=n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands."));
  const heard=n.set.shop.heardByHands().filter(e=>e.by==="touch");
  const outcome=events.filter(e=>["pot_pushed","pot_ended","hand_ended","move_refused"].includes(e.kind));
  console.log(JSON.stringify({short,start,end,extent,lean,nearest,blocks,heard,sent,lines,starts:[...starts],paid,matched,outcome}));
  return {receipts,ledger,start,end,frames,extent,lean,nearest,blocks,heard,sent,lines,starts:[...starts],paid,matched,outcome,inputPath};
}

let base: ReturnType<typeof play>;
it("keeps the arrested reach clear of the cheek",()=>{
  base=play(true);
  expect(base.start).toBeGreaterThan(0);
  expect(base.blocks).toEqual([]);
  expect(base.sent).toEqual([]);
});
it("distinguishes an open cheek hit during a bet from a near miss and a later sore-cheek rub",()=>{
  const hit=play(false), at=hit.heard[0]?.tick ?? -1;
  const rows=hit.frames.map((f,i)=>{
    const b=base.frames[i];
    return {tier:f.tier,t:f.tick-at,action:f.action,cards:f.cards,same:f.tick===b.tick && f.state===b.state && f.action===b.action && f.cards===b.cards,
      seen:f.seen,eyes:f.eyes===b.eyes,turn:f.head.angleTo(b.head),proxy:f.sum.angleTo(b.sum),L:f.L.distanceTo(b.L),R:f.R.distanceTo(b.R),cheek:f.R.distanceTo(f.centre)};
  });
  const early=rows.filter(r=>r.t>=1-k && r.t+at<hit.end);
  expect.soft(hit.receipts).toEqual([at+1]);
  expect.soft(hit.sent).toMatchObject([{dispatchedTick:at,givenTick:at+1}]);
  expect.soft(hit.ledger).toEqual(base.ledger);
  expect.soft(hit.lines).toEqual([1420]);
  expect.soft(hit.starts).toEqual([hit.end]);
  expect.soft(hit.paid).toBe(4624);
  expect.soft(hit.blocks[0]).toMatchObject({tick:at,part:"face",man:"Donnie",hand:"open"});
  expect.soft(hit.start).toBe(1184);
  expect.soft(hit.end).toBe(1276);
  expect.soft(at).toBe(1227);
  const rub=rows.filter(r=>r.t+at>=hit.starts[0] && r.t+at<hit.starts[0]+40*k);
  console.log(JSON.stringify({early,closest:Math.min(...rub.map(r=>r.cheek)),maxRight:Math.max(...rub.map(r=>r.R))}));
  for (const r of [base,hit]) {
    expect.soft(r.matched).toBe(true);
    expect.soft(r.paid).toBeGreaterThan(r.end);
    expect.soft(r.outcome.map(e=>e.kind).sort()).toEqual(["hand_ended","pot_ended","pot_pushed"]);
    expect.soft(r.extent).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
    expect.soft(r.lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM+.000002);
  }
  expect.soft(base.blocks).toEqual([]);
  expect.soft(base.nearest).toBeLessThan(.45);
  expect.soft([base.sent,base.heard,base.lines,base.starts]).toEqual([[],[],[],[]]);
  expect.soft(hit.inputPath.map(p=>p.head)).toEqual(base.inputPath.map(p=>p.head));
  expect.soft(hit.outcome).toEqual(base.outcome);
  expect.soft(hit.heard).toEqual([{tick:at,by:"touch",what:"slap.Donnie"}]);
  expect.soft(hit.sent).toMatchObject([{event:cue,raisedTick:at,man:"Donnie"}]);
  expect.soft(hit.blocks.some(b=>b.man==="Donnie" && b.hand==="open" && b.part==="face" &&
    b.speed>=FAST_HAND_MPS && b.y>=-CHEEK_BELOW_EYES_M && b.y<CROWN_OVER_EYES_M)).toBe(true);
  expect.soft(at).toBeGreaterThan(hit.start);
  expect.soft(at+6*k).toBeLessThan(hit.end);
  expect.soft(hit.lines).toHaveLength(1);
  expect.soft(hit.starts).toHaveLength(1);
  expect.soft(hit.starts[0]).toBeGreaterThanOrEqual(hit.end);
  for (const tier of tiers) {
    const poses=early.filter(r=>r.tier===tier.tier);
    expect.soft(poses.map(p=>p.t)).toEqual([-3,1,5,9,13,17,21,25,29,33,37,41,45]);
    expect.soft(poses.every(p=>p.eyes)).toBe(true);
    expect.soft(poses[1]?.seen).toBeUndefined();
    expect.soft(poses[2]?.seen).toBe(at);
    expect.soft(poses.every(r=>r.same && r.action==="push a bet" && r.cards==="held" && r.L<.00001 && r.R<.00001)).toBe(true);
    expect.soft(poses.every(r=>Math.abs(r.turn-r.proxy)<.000001 && r.turn<.16)).toBe(true);
    // Unchanged through delivery. The four nonzero samples use the
    // occupied head response, not the delayed cheek rub or voice.
    const curve=[0,0,.72,1,.55,.18];
    for (const [i,p] of poses.entries()) {
      const u=curve[i] ?? 0;
      const angle=2*Math.acos(Math.cos(.13*u/2)*Math.cos(.065*u/2));
      expect.soft(p.turn).toBeCloseTo(angle,6);
      if (i) expect.soft(Math.abs(p.turn-poses[i-1]!.turn)).toBeLessThan(.11);
    }
    expect.soft(rub.some(r=>r.tier===tier.tier && r.cheek<.32 && r.R>.1)).toBe(true);
  }
});
