// kit/13 §§4,5,7. Controller poses for both bottles and every menu touch;
// scriptFor's ordinary poker hands for the ante, calls, knocks and show.
// Adapted from controller-pour/served and house-return-deadline.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { carryPose, closedFor, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { insideReach } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { litresOf, mouthPointOf, rimOf } from "../../src/scenes/table/pour";
import { START_FILL } from "../../src/scenes/table/setup";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

it("empty a reachable whiskey, tap lighter then whiskey, pour the new order and play through payout and redeal", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const poker = scriptedHands(config, tablePort, engine.ctx.random, []);
  n.setSource(poker);
  const init = stillInputs(0, config);
  const hand = { left: restPose("left", config), right: restPose("right", config) };
  let lean: Vec3 = [0,0,0];
  const pad = (s: HandSide) => ({ ...emulatedController({ wrist: hand[s], pinch: hand[s].pinch, curl: hand[s].curl }), joints: null });
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: pad("left"), right: pad("right") }), init);
  const id = "whiskey_bottle";
  const find = (key: string) => w.things.list.find(t => t.id === key)!;
  const old = find(id), glass = find("glass.You");
  const view = () => w.game.view!;
  const cash = () => view().seats.You.dollars;
  const signature = () => JSON.stringify([w.game.stepNumber, w.game.pending, view().stage, view().handNumber,
    view().potDollars, potOf(w.things).map(t => t.id).sort(), view().seats.You.cards, handOf(w.things,"You").map(t => t.id).sort()]);
  const liquid = (t: Thing) => Number(t.data.fill)*litresOf(t.kind) + Number(t.data.neck ?? 0);
  const status = (t?: Thing) => t && [t.id, t.where, t.heldBy, t.p, t.data.fill, t.data.neck, t.data.wetL, t.data.broken === true];
  const dry = () => old.data.fill === 0 && old.data.neck === 0;
  const inReach = (t: Thing) => t.where === "table" && t.heldBy === null && t.asleep && t.data.broken !== true &&
    insideReach([t.p[0], t.p[2]]);
  const taps: string[] = [], buys: number[] = [], sales: string[] = [], milestones: string[] = [];
  const charges: [string,number,string][] = [], cues: [string,string][] = [];
  const pours = new Map<string, number>();
  const orders = new Map<string,string>();
  let turn = "", last = "", requireDry = false, bodyEmpty = -1, neckEmpty = -1, queuedTogether = false;
  const trace = (event: string, detail?: unknown) => console.log(JSON.stringify({ tick: w.tick, event, detail,
    hand: view().handNumber, stage: view().stage, step: w.game.stepNumber, pending: w.game.pending, cash: cash(),
    pot: view().potDollars, old: status(old), lighter: status(find("bought.1")), fresh: status(find("bought.2")),
    glass: glass.data.fill, grip: w.hands.right.holds }));
  const step = (ticks = 1) => {
    for (let k = 0; k < ticks; k++) {
      const tick = w.tick;
      engine.step(1);
      if (turn) {
        assert.equal(signature(), turn);
        assert.equal(xr.kinds().right, "controller");
        assert.equal(xr.kinds().left, "controller");
        assert.equal(engine.lastInputs!.presses.length + w.hands.presses.length, 0);
        assert(!w.hands.autoplay);
        assert(find(id) === old && old.data.broken !== true);
        if (requireDry) assert(dry() && inReach(old), "original must remain intact, dry and reachable");
        if (bodyEmpty < 0 && old.data.fill === 0) { bodyEmpty = w.tick; trace("body empty"); }
        if (neckEmpty < 0 && dry()) { neckEmpty = w.tick; trace("neck empty"); }
      }
      for (const p of n.set.shop.cardTouch().presses) if (!p.startsWith("shop.hover:")) {
        taps.push(p);
        trace(p);
        if (p === "shop.buy") buys.push(w.tick);
      }
      const queue = n.set.shop.engine().buying.queue;
      for (const o of queue) orders.set(o.uid, o.itemId);
      const key = JSON.stringify([queue.map(o => [o.uid,o.itemId,o.phase,o.paid]), w.shop.bought]);
      if (key !== last) { trace("service",JSON.parse(key)); last = key; }
      if (queue.some(o => o.itemId === id) && queue.some(o => o.itemId === "lighter" && o.phase === "sliding")) queuedTogether = true;
      for (const t of w.things.list) if (t.kind === id && t.data.pourTick === tick) {
        assert.equal(t.heldBy, "right");
        assert.equal(w.hands.right.holds, t.id);
        if (!pours.has(t.id)) trace("first flow", t.id);
        pours.set(t.id, (pours.get(t.id) ?? 0) + 1);
      }
      for (const h of w.things.happened) if (h.what === "activity" && h.cue?.startsWith("pour.")) {
        trace(h.cue, [h.id,h.on]);
        cues.push([h.cue,h.id]);
      }
      for (const h of w.game.happenings) {
        if (h.kind === "move_refused") throw Error(JSON.stringify(h));
        if (h.kind === "money_spent") {
          trace("debit", [h.what,h.dollars,h.to,h.tick]);
          assert(buys.length > charges.length);
          charges.push([h.what,h.dollars,h.to]);
        }
        if (h.kind === "thing_done" && h.name.startsWith("buy.")) { trace(h.name); sales.push(h.name); }
        if (["deal_done","pot_ended","pot_pushed","hand_ended"].includes(h.kind)) {
          milestones.push(h.kind);
          trace(h.kind, h.kind === "pot_pushed" ? h.to : h.kind === "hand_ended" ? h.dollarsAfter : undefined);
        }
      }
    }
  };
  const wait = (ready: () => boolean, limit: number, label: string) => {
    for (let i = 0; i < limit && !ready(); i++) step();
    trace(label);
    assert(ready(), label);
  };
  const answer = () => {
    const p = w.game.pending!;
    const stacks = p.what === "ante" ? config.game.anteStacks : p.what === "turn" ? view().toCallStacks : 0;
    const action = stacks ? { do: "push_stacks" as const, stacks } :
      p.what === "show" ? { do: "show" as const } : { do: "knock" as const };
    trace("poker", action);
    const steps = scriptFor(config, tablePort, w, action, w.hands.right.holds === "fan.You");
    assert(steps);
    poker.add(steps);
  };
  const go = (to: HandPose, count: number, body = lean) => {
    const from = hand.right, base = lean;
    for (let i = 1; i <= count; i++) {
      lean = lerp3(base, body, i/count);
      hand.right = { ...to, p: lerp3(from.p,to.p,i/count), q: qSlerp(from.q,to.q,i/count) };
      step();
    }
  };
  const up = (h: HandPose, y: number) => ({ ...h, p: add(h.p,[0,y,0]) });
  const pour = (t: Thing, drain: boolean) => {
    const home: Vec3 = [...t.p], shape = tablePort.shape(w,t.id)!;
    const grasp = graspPose("right",config,shape);
    const body: Vec3 = [.06,-.02,-.24];
    go(up(hand.right,.35),24,body);
    go(up(grasp,.36),42);
    go(grasp,34);
    step(6);
    hand.right = { ...grasp, ...closedFor(gripFor("right",shape)) };
    step(28);
    trace("grip",t.id);
    assert.equal(w.hands.right.holds,t.id);
    go(up(hand.right,.16),18);
    step(10);
    const upright = hand.right, lip = sub(mouthPointOf(t),upright.p);
    const tilt = (u: number) => {
      const delta = qAxis([0,0,1], u*Math.PI*.56);
      // Empty the stock bottle onto bare felt, not into the glass used to
      // measure the replacement. Pivot both pours about the bottle mouth.
      const at = add(rimOf(glass), [drain ? -.145 : 0,.38-u*.26,0]);
      return { ...upright, q: qMul(delta,upright.q), p: sub(at,rot(delta,lip)) };
    };
    go(tilt(0),38,[.16,-.04,-.19]);
    for (let i = 1; i <= 48; i++) go(tilt(i/48),1);
    trace("tilted",t.id);
    if (drain) wait(dry,1100,"both empty");
    else step(180);
    for (let i = 47; i >= 0; i--) go(tilt(i/48),1);
    step(30);
    trace("upright",t.id);
    assert.equal(t.heldBy,"right");
    go(hand.right,20,body);
    const place = carryPose("right",config,shape,add(home,[0,.004,0]));
    go(up(place,.15),35);
    go(place,18);
    step(15);
    hand.right = { ...place, pinch: 0, curl: CURLS.open };
    step(10);
    assert.equal(w.hands.right.holds,null);
    go(up(hand.right,.36),28);
    go(restPose("right",config),30,[0,0,0]);
    wait(() => inReach(t),240,"down "+t.id);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante",3000,"first ante");
  const total = () => Object.values(view().seats).reduce((sum,s) => sum+s.dollars,view().potDollars);
  const start = total();
  answer();
  wait(() => poker.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn",5000,"before draw");
  assert.equal(handOf(w.things,"You").length,5);
  const initial = cash(), fill = Number(glass.data.fill);
  assert.equal(old.data.fill,START_FILL.whiskey_bottle);
  assert(Math.abs(liquid(old)-.30) < 1e-12);
  assert(inReach(old));
  n.setSource(xr);
  turn = signature();
  console.log("turn",turn);
  step(30);
  pour(old,true);
  assert(bodyEmpty > 0 && neckEmpty > bodyEmpty && dry());
  assert(Math.abs(Number(old.data.wetL)-.30) < 1e-9);
  assert.equal(glass.data.fill,fill);
  assert.equal(cash(),initial);
  assert.equal(w.shop.bought.length + w.shop.orders.length + charges.length,0);
  requireDry = true;
  go(hand.right,30,[0,0,-.26]);
  const actions = ["shop.card.pick","shop.tile:lighter","shop.buy","shop.back","shop.tile:whiskey_bottle","shop.buy","shop.back"];
  for (const action of actions) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = action === "shop.card.pick" ? [.5,.5,.5,.5] : getHouseCardLayout(state).regions.find(r => r.press === action)!.uv;
    const center = cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
    const q = qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
    const tip = indexTipOf("right",{p:[0,0,0],q},0,[.3,.25,.3,.3,.3]);
    const at = (y: number) => ({ ...hand.right,p: sub(add(center,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q });
    const count = taps.length;
    go(at(.055),Math.max(10,Math.ceil(dist(hand.right.p,at(.055).p)/.02)));
    go(at(.0002),8);
    assert(fingerOnCard(w,"right",face,state).touching,action);
    go(at(.055),8);
    assert.deepEqual(taps.slice(count),[action]);
  }
  go(restPose("right",config),42,[0,0,0]);
  wait(() => w.shop.bought.length === 2,buys[1]+SERVED_BY_TICKS-w.tick,"both served");
  step(90);
  const lighter = find("bought.1"), fresh = find("bought.2");
  assert(queuedTogether,"whiskey must be waiting during the lighter slide");
  assert.deepEqual([...orders],[["bought.1","lighter"],["bought.2",id]]);
  assert.deepEqual(w.shop.bought.map(b => [b.uid,b.item]),[...orders]);
  assert(inReach(lighter) && inReach(fresh));
  assert.equal(fresh.data.bought,fresh.id);
  assert.equal(fresh.kind,id);
  assert.equal(fresh.data.fill,1);
  assert.equal(cash(),initial-30);
  pour(fresh,false);
  const gained = (Number(glass.data.fill)-fill)*litresOf(glass.kind);
  const lost = litresOf(id)-liquid(fresh), overflow = Number(fresh.data.wetL);
  console.log("volume L", { lost,gained,overflow,bodyEmpty,neckEmpty,pours:[...pours] });
  assert(gained > 0 && overflow > 0 && Math.abs(lost-gained-overflow) < 1e-9);
  assert.equal(fresh.data.pourTo,glass.id);
  assert.equal(glass.data.fill,1);
  assert.deepEqual([...pours.keys()],[old.id,fresh.id]);
  assert.deepEqual(cues,[["pour.own",fresh.id],["pour.overfill",fresh.id]]);
  assert.equal(cash(),initial-30);
  turn = "";
  n.setSource(poker);
  let answered = -1;
  for (let k = 0; k < 30_000; k++) {
    if (w.game.pending?.actor === "You" && poker.idle() && answered !== w.game.stepNumber) {
      if (view().handNumber === 2 && w.game.pending.what !== "ante") break;
      answered = w.game.stepNumber;
      answer();
    }
    step();
    if (view().handNumber === 2 && milestones.at(-1) === "deal_done" && milestones.length === 5 &&
        handOf(w.things,"You").filter(t => t.asleep && !t.data.path && t.data.spot === "row").length === 5) break;
  }
  trace("receipt",{taps,buys,charges,sales,milestones,total:total(),start,skipped:poker.skipped});
  assert.deepEqual(milestones,["deal_done","pot_ended","pot_pushed","hand_ended","deal_done"]);
  assert.equal(view().handNumber,2);
  assert.equal(handOf(w.things,"You").filter(t => t.asleep && !t.data.path && t.data.spot === "row").length,5);
  assert.equal(cardsOf(w.things).length,52);
  assert.equal(new Set(cardsOf(w.things).map(t => t.id)).size,52);
  assert.equal(worthOf(potOf(w.things)),view().potStacks);
  assert.equal(worthOf(moneyOf(w.things,"You")),view().seats.You.stacks);
  assert.equal(total(),start-30);
  assert.deepEqual(taps,actions);
  assert.deepEqual(charges,[["lighter",10,"house"],[id,20,"house"]]);
  assert.deepEqual(sales,["buy.card","buy.lighter","buy.whiskey_bottle"]);
  assert.equal(w.shop.bought.length,2);
  assert.equal(w.shop.orders.length+w.shop.held.length,0);
  assert.equal(w.shop.serve,null);
  assert.deepEqual(n.set.shop.refusedPresses(),[]);
  assert.deepEqual(poker.skipped,[]);
}, 180_000);
