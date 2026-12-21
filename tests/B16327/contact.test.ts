// B16327: independent payment/temper experiment. Grip and taps derived from B10933
// (7a40285300a542cc736413e418e393ee7b5f77c3). This is not a grey-reach test.
// Paired threshold intervention changes only the engine's initial temper for
// order two. Nobody writes an input event, contact, turn, order, debit or pose.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3, type HandSide } from "../../src/core/world";
import { add, sub, scale, dist, norm, lerp3, qConj, qSlerp, qMul, qAxis, rot, dot, cross } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { HAND } from "../../src/hands/skeleton";
import { CLIPPERS_BLADE_M } from "../../src/shop/hears";
import { hairAt, hairCellOf, salsPartAt } from "../../src/shop/clipzone";
import salMap from "../../src/shop/hairmap.json";
import { clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import box from "../../src/scenes/sal/built/headsteps.json";
import { shopSystem } from "../../src/shop/system";

const skinEvent = "use.clippers.skin.sal", answer = "temper.sal.3";
const fine = config.shop.fineStacks * config.game.stackValue;
const top = config.shop.tempers.steps;
for (const side of ["right", "left"] as const) for (const mode of ["fresh", "threshold", "short", "off"] as const) {
  it(`B16327 ${side} hand, ${mode}: account for one payment pass, not each tick`, () => {
    const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, init = stillInputs(0, config);
    const other = side === "left" ? "right" : "left", shoulder = shoulderOf(side, config);
    const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
    let lean: Vec3 = [0, 0, 0], trigger = 0, squeeze = 0;
    const hand = (s: HandSide) => {
      const { p, q } = wrist[s];
      return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: s === side ? squeeze : 0, trigger: s === side ? trigger : 0 };
    };
    night.setSource(headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init));
    let arm = 0, stride = 0, headTravel = 0;
    const shop = night.set.shop, state = shop.engine();
    const paid: {tick:number; what:string; to:string; stacks:number; dollars:number; youDelta:number; salDelta:number}[] = [];
    const asked: number[] = [], debtTicks: number[] = [], refunds: number[] = [];
    const taken: NonNullable<typeof w.things.owedTaken>[] = [];
    const delivered: {tick:number; name:string; happenedTick?:number; answerTo?:{event:string;tick:number}}[] = [];
    const changes: number[][] = [], hairChanged: number[] = [], violations: number[] = [];
    let hair = "";
    let watch = false;
    const step = (count = 1) => {
      for (let j = 0; j < count; j++) {
        const prev = { left: w.hands.left.wrist.p, right: w.hands.right.wrist.p };
        const you = w.game.view?.seats.You.dollars ?? 0, sal = w.game.view?.seats.Sal.dollars ?? 0;
        const before = w.shop.temper.Sal;
        engine.step(1);
        const delta = sub(w.hands.head.p, init.head.p);
        headTravel = Math.max(headTravel, dist(w.hands.head.p, init.head.p));
        for (const s of ["left", "right"] as const) {
          const p = w.hands[s].wrist.p;
          arm = Math.max(arm, dist(p, add(shoulderOf(s, config), delta)));
          if (w.tick > 1) stride = Math.max(stride, dist(p, prev[s]));
        }
        const t = w.tick - 1, view = w.game.view!;
        if (watch && before !== w.shop.temper.Sal) changes.push([t,before,w.shop.temper.Sal]);
        if (watch && JSON.stringify(w.shop.hair) !== hair) hairChanged.push(t);
        for (const h of w.game.happenings) {
          if (h.kind === "money_spent") paid.push({tick:h.tick,what:h.what,to:h.to,stacks:h.stacks,dollars:h.dollars,
            youDelta:view.seats.You.dollars-you, salDelta:view.seats.Sal.dollars-sal});
          if (h.kind === "thing_done" && (h.name.startsWith("use.clippers.") || h.name === answer))
            delivered.push({tick:h.tick,name:h.name,happenedTick:h.happenedTick,answerTo:h.answerTo});
          if (h.kind === "move_refused" && h.tried === "spend") violations.push(t);
        }
        for (const s of w.shop.spends) if (s.what === "fine") asked.push(t);
        if (w.things.owed?.some(r => r.kind === "fine")) debtTicks.push(t);
        if (w.things.owedBack?.tick === t) refunds.push(t);
        const take = w.things.owedTaken;
        if (take?.tick === t) taken.push({...take,things:[...take.things]});
      }
    };
    const move = (s: HandSide, to: Pose, ticks: number, body = lean) => {
      const from = wrist[s], base = lean;
      for (let i = 1; i <= ticks; i++) {
        lean = lerp3(base, body, i / ticks);
        wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
        step();
      }
    };
    const buys: number[] = [];
    const tap = (goal: string) => {
      const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
      const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
      const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
      const q = qMul(qAxis([0, 0, 1], other === "left" ? -0.63 : 0.63), qAxis([1, 0, 0], -0.70));
      const tip = indexTipOf(other, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
      const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
      move(other, at(0.055), Math.max(10, Math.ceil(dist(wrist[other].p, at(0.055).p) / 0.02)));
      move(other, at(0.0002), 8);
      expect(fingerOnCard(w, other, face, state).touching).toBe(true);
      if (goal === "buy") buys.push(w.tick);
      move(other, at(0.055), 8);
    };
    move(side, wrist[side], 30, [0, 0, -0.26]);
    for (const key of ["open", "Bad ideas", "clippers", "buy", "back"]) tap(key);
    const clip = () => w.things.list.find(t => t.id.startsWith("bought") && t.kind === "clippers");
    for (let i = 0; i < 2400 && !clip()?.asleep; i++) step();
    expect(clip()?.asleep).toBe(true);
    const id = clip()!.id, g = graspPose(side, config, tablePort.shape(w, id)!);
    const pickup = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.48));
    move(side, { ...g, p: add(g.p, [0, 0.1, 0]) }, 30, pickup);
    move(side, g, 12);
    step(5);
    squeeze = 1;
    step(24);
    expect(w.hands[side].holds).toBe(id);
    expect(w.hands[side].gripBlend).toBe(1);
    // A fixed pose in the room, not tracking Sal. The tilt accounts for the offset in this grip.
    const d = norm(sub([0, 1.34, -0.26], shoulder));
    const a = norm(rot(g.q, moreOf(w)[side].thingInHand!.p));
    const q = qMul(qAxis(norm(cross(a, d)), Math.acos(dot(a, d))), g.q);
    const body = scale(d, mode === "short" ? 0.27 : 0.35);
    move(side, { ...g, p: add(g.p, [0, 0.14, 0]) }, 15);
    move(side, { p: add(add(shoulder, body), scale(d, 0.553)), q }, 60, body);
    const armed = mode !== "off", meet = armed && mode !== "short";
    const initial = mode === "fresh" ? 0 : top - 1;
    expect(state.temper.temper.Sal).toBe(0);
    if (initial) state.temper.temper.Sal = initial; // explicit precondition, not a claim of two earlier contacts
    trigger = armed ? 1 : 0;
    step();
    trigger = 0;
    expect(w.shop.temper.Sal).toBe(initial);
    hair = JSON.stringify(w.shop.hair);
    watch = true;
    step(100);
    for (const key of ["Buy it again", "peanuts", "buy", "back"]) tap(key);
    const shot = () => {
      const h = w.men.Sal.headDrawn!, p = moreOf(w)[side].thing!.p;
      const own = rot(qConj(h.q), sub(p, h.p));
      const ratio = (pad:number) => Math.hypot(...own.map((v,j) => v / (h.halfM[j] + pad)));
      const cell = hairCellOf(own.map((v,j) => v / h.halfM[j]) as Vec3);
      return {t:w.tick-1,action:w.men.Sal.action,phase:w.shop.serve?.phase,own,
        shell:ratio(CLIPPERS_BLADE_M), bare:ratio(0),cell,paint:salMap.men.Sal.grey[cell[0]][cell[1]],
        grey:hairAt("Sal","grey",own,h.halfM),part:salsPartAt(own,h.halfM)};
    };
    const samples: ReturnType<typeof shot>[] = [];
    // Keep the tool fixed during collection. Switch off only once the merchandise
    // slides, so Sal's later fine collection cannot be a second powered pass.
    let stopped = false;
    for (let i = 0; i < 780; i++) {
      trigger = armed && !stopped && w.shop.serve?.phase === "sliding" ? 1 : 0;
      if (trigger) stopped = true;
      step();
      samples.push(shot());
    }
    trigger = 0;
    // Account through a deferred collection and 600 more ticks, or cap
    // the wait as in shop.wiring. Do not end on the spend request.
    if (mode === "threshold") {
      const by = (changes[0]?.[0] ?? w.tick) + 3000 + 600;
      while (w.tick < by && !taken.some(x => x.kind === "fine")) step();
    }
    step(600);
    const events = shop.dispatchedEvents();
    const uses = events.filter(e => e.event.startsWith("use.clippers."));
    const replies = events.filter(e => e.event === answer);
    const worked = shop.heardByHands().filter(r => r.what.startsWith("clippers."));
    const sounds = w.sound.events.filter(s => s.id.startsWith("clip.")).map(s => [s.tick,s.id,s.action]);
    const at = samples.find(s => s.t === uses[0]?.dispatchedTick);
    const on = samples.filter(s => s.action === "take the money" && s.shell <= 1);
    const nearest = (select:(s:ReturnType<typeof shot>)=>boolean) => Math.min(...samples.filter(select).map(s => s.shell));
    const payment = nearest(s => s.action === "take the money");
    const slide = nearest(s => s.phase === "sliding");
    const bare = Math.min(...samples.map(s => s.bare));
    const fines = paid.filter(h => h.what === "fine"), transfers = taken.filter(x => x.kind === "fine");
    const first = on[0]?.t, last = on.at(-1)?.t;
    const clock = {end:w.tick,first,last,contactTicks:on.length,at,changes};
    console.log("B16327",JSON.stringify({side,mode,initial,arm,stride,headTravel,buys,payment,slide,bare,clock,
      worked,sounds,uses,replies,delivered,hairChanged:hairChanged.length,asked,paid,taken,
      debt:[debtTicks[0],debtTicks.at(-1)],refunds,violations,finalTemper:w.shop.temper.Sal,
      player:w.game.view!.seats.You.dollars,sal:w.game.view!.seats.Sal.dollars}));
    expect(w.shop.bought.map(b => b.item)).toEqual(["clippers","peanuts"]);
    expect(paid.filter(s => s.to === "house").map(s => s.what)).toEqual(["clippers","peanuts"]);
    expect(w.hands[side].holds).toBe(id);
    expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
    expect(stride).toBeLessThanOrEqual(2.2 / config.clock.tickHz + 1e-6);
    expect(headTravel).toBeLessThanOrEqual(0.350001);
    expect(bare).toBeGreaterThan(1);
    expect(Number.isFinite(payment + slide)).toBe(true);
    expect(payment <= 1).toBe(mode !== "short");
    expect(slide).toBeGreaterThan(1);
    expect(sounds.filter(r => r[1] === "clip.on")).toHaveLength(armed ? 1 : 0);
    expect(sounds.filter(r => r[1] === "clip.buzz").map(r => r[2])).toEqual(armed ? ["play","stop"] : []);
    expect(sounds.filter(r => r[1] === "clip.cut")).toEqual([]);
    expect(hairChanged).toEqual([]);
    expect(w.shop.hair.salSidesCut).toBe(false);
    expect(uses.map(e => e.event)).toEqual(meet ? [skinEvent] : []);
    expect(worked.filter(r => r.what === "clippers.cut").map(r => r.tick)).toEqual(meet ? [at?.t] : []);
    if (meet) {
      expect(at).toBeDefined();
      const t = at!.t;
      expect(at!.action).toBe("take the money");
      expect(at!.shell).toBeLessThanOrEqual(1);
      expect(at!.own[2]).toBeGreaterThan(0);
      expect(at!.grey || at!.paint === "#" || at!.part === "bald").toBe(false);
      expect(on.some(s => s.t === t+1)).toBe(true);
      expect(uses[0]).toMatchObject({man:"Sal",moment:null,raisedTick:t,dispatchedTick:t,givenTick:t+1});
      expect(delivered.filter(d => d.name === skinEvent)).toMatchObject([{tick:t+1,happenedTick:t}]);
      expect(changes).toEqual([[t,initial,initial+1]]);
    } else {
      expect(changes).toEqual([]);
      expect(delivered).toEqual([]);
    }
    expect(w.shop.temper.Sal).toBe(initial + Number(meet));
    expect(violations).toEqual([]);
    expect(refunds).toEqual([]);
    expect(w.things.owed?.filter(r => r.kind === "fine") ?? []).toEqual([]);
    if (mode !== "threshold") {
      expect([...asked,...fines,...transfers,...replies,...debtTicks]).toEqual([]);
      return;
    }
    expect(asked).toHaveLength(1);
    const spend = asked[0]+1;
    expect(spend).toBeGreaterThan(at!.t);
    expect(spend-at!.t).toBeLessThanOrEqual(3000);
    expect(fines).toEqual([{tick:spend,what:"fine",to:"Sal",stacks:config.shop.fineStacks,dollars:fine,youDelta:-fine,salDelta:fine}]);
    expect(debtTicks[0]).toBe(spend+1);
    expect(transfers).toHaveLength(1);
    const receipt = transfers[0];
    expect(receipt).toMatchObject({spent:spend,what:"fine",to:"Sal",left:0});
    expect(receipt.things).toHaveLength(config.shop.fineStacks);
    expect(receipt.tick-spend).toBeLessThanOrEqual(600);
    const cause = {event:skinEvent,tick:at!.t};
    expect(replies).toMatchObject([{raisedTick:receipt.tick,dispatchedTick:receipt.tick,givenTick:receipt.tick+1,answerTo:cause}]);
    expect(delivered.filter(d => d.name === answer)).toMatchObject([{tick:receipt.tick+1,happenedTick:receipt.tick,answerTo:cause}]);
  }, 120000);
}

// Local classification positives only. As in B15641, use a synthetic settled
// grip and head, not a seated reach. No scripted "cut" event or patch choice.
for (const sign of [-1, 1]) it("B16327 local control: grey at ear " + sign, () => {
  const w = emptyWorld(config, 1987), shop = shopSystem({config});
  const ctx = {config, clock:clockNumbers(), random:createRandom(1987)};
  shop.init(w,ctx);
  const e = shop.engine();
  e.buyDirect("clippers");
  e.advanceTicks(10 * config.clock.tickHz);
  w.tick = e.tick;
  e.syncWorld(w);
  const id = w.shop.bought[0].uid, half = box.halfM as Vec3;
  const t = makeThing(w.things,"clippers",[0,1,0],{id,owner:"You",data:{bought:id}});
  t.where = "hand";
  t.heldBy = "left";
  Object.assign(w.hands.left,{holds:id,tracked:true,gripBlend:1});
  const p:Vec3 = [0,1.34,-0.62], q = qAxis([0,1,0],sign * 1.4);
  w.men.Sal.head = p;
  w.men.Sal.headDrawn = {p,q,halfM:half,radiusM:Math.min(...half)};
  const step = (pulse:boolean,own?:Vec3) => {
    const input = stillInputs(w.tick,config);
    t.p = own ? add(p,rot(q,own)) : [-0.2,0.91,0.43];
    w.hands.more.left.thing = {p:t.p,q:t.q};
    w.hands.more.left.real.p = [...t.p];
    input.hands.left.tracked = true;
    input.hands.left.pinch = pulse ? 1 : 0;
    shop.step(w,input,w.tick,ctx);
    w.tick++;
  };
  step(false); step(true); step(false);
  const ear:Vec3 = [sign * half[0] * 0.7, 0.08, -half[2] * 0.7];
  expect(hairAt("Sal","grey",ear,half)).toBe(true);
  step(false,ear);
  const uses = shop.dispatchedEvents().filter(r => r.event.startsWith("use.clippers."));
  const cut = w.sound.events.filter(r => r.id === "clip.cut");
  console.log("B16327 ear",JSON.stringify({sign,ear,uses,cut,hair:w.shop.hair}));
  expect(uses).toMatchObject([{event:"use.clippers.sides.sal",moment:"G5.m05",dispatchedTick:w.tick-1}]);
  expect(w.shop.hair).toMatchObject({salSidesCut:true,salSidesMask:sign<0?2:4});
  expect(cut).toMatchObject([{action:"play",loop:true}]);
  shop.dispose();
});
