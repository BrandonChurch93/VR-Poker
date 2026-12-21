import { expect, it, beforeAll } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { dist, lerp3, sub, toLocal, toRoom } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { reactionLook } from "../../src/scenes/men/lineacts";
import { gestureAt } from "../../src/scenes/men/gesture";
import { alreadyAnswered } from "../../src/scenes/men/physicals";
import { CLIPPERS_BLADE_M, manAt } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { afterAll } from "vitest";
import { Mesh, Vector3 } from "three";
import { hairAt } from "../../src/shop/clipzone";
let cast: SeatedMen;
beforeAll(async () => { await readTheList(); cast = await seatThree("rough", false); });
afterAll(() => cast?.leave());

const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;

const phases = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"] as const;

const cells = phases.flatMap(phase => men.map(man => ({phase,man}))).filter(({phase,man}) =>
  man !== "Vince" && (phase === "deal" || phase === "before_draw" ||
    (man === "Donnie" && (phase === "after_draw" || phase === "showdown"))));
import { knownNextTick } from "../../src/scenes/men/known";
import { gestureFree } from "../../src/scenes/men/gesture";
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const lines = { Sal: "G5.07", Donnie: "G5.03", Vince: "G5.06" };
const moments = { Sal: "G5.m05", Donnie: "G5.m02", Vince: "G5.m04" };

// B15081's house-card checkout and redeal, but electric clippers.
// Switch the motor on only once the idle tool is against the real, uncut hair.
for (const {man,phase} of cells) it("paid clippers on "+man+" during "+phase+" through reply and redeal", () => {
  const seed = 1060, item = "clippers";
  const zone = { Sal:"sides", Vince:"hair", Donnie:"mullet" }[man];
  const flag = { Sal:"salSidesCut", Vince:"vinceHairCut", Donnie:"donnieMulletCut" } as const;
  const event = "use.clippers." + zone + "." + man.toLowerCase();
  const model = cast.men[man], samples: number[][] = [];
  const bookings: unknown[] = [];
  let last = "", stolen = 0, top = 0, both = 0;
  const speech = new Map<string,number>();
  const grip: unknown[] = [];
  let changed = 0, maxChange = 0, acceptance = -1;
  const line = lines[man], moment = moments[man];
  const { category, price } = SHOP_ITEMS.find(i => i.id === item)!;
  const words: { id: string; tick: number; cue?: number; speaker: string; moment?: string | null }[] = [];
  const actions = new Set<number>();
  let check = "buy/take", tick = -1, offset: Vec3 = [0, 0, 0], peak = 0;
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
      const [x,y,z] = head.halfM;
      const crown = toRoom(head, man === "Sal" ? [x*.65, y*.28, -z*.81] : [0,y+.019,-z*.1]);
      h.wrist = { p: lerp3(h.wrist.p, sub(crown, offset), raise), q: h.wrist.q };
      h.pinch = pinch ? 1 : 0;
      h.curl = [h.curl[0], pinch ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber, view } = world.game;
    if (play && !pinch && pending?.actor === "You" && asked !== stepNumber &&
        (view?.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
  };
  const step = () => {
    engine.step(1);
    for (const l of w.talk.started) if (l.lineId.startsWith("G5."))
      words.push({ id: l.lineId, tick: l.startTick, cue: l.setOffTick, speaker: l.speaker, moment: l.momentId });
    const s = w.men[man];
    for (const l of w.talk.speaking) if (l.lineId.startsWith("G5."))
      speech.set(l.lineId,(speech.get(l.lineId) ?? 0)+1);
    if (tick >= 0 && acceptance < 0 && alreadyAnswered(s,line,tick)) acceptance = w.tick;
    if (tick>=0 && w.tick%4===0 && w.tick < tick+900) {
      const g=s.gesture, c=s.clipperCue;
      const next=knownNextTick(w,man,s,w.tick,60,false,true)-w.tick;
      const state = [s.action,s.cards,s.lineId,g?.id,g?.since,c?.end,gestureFree(s,w.tick),
        next>=(man==="Sal"?144:184),!!s.heldBusiness,!!s.showdownLoss,!!s.handback,!!s.homing,
        !!s.carried.length,!!w.shop.serve,s.inbox.some(r=>r.action),w.game.pending?.what,w.game.pending?.actor];
      if (JSON.stringify(state)!==last) {
        last=JSON.stringify(state);
        bookings.push([w.tick,...state,next]);
      }
    }
    if (s.gesture?.id === line && (s.gesture.cue === tick || man==="Sal") && s.gesture.since != null && !s.gesture.done) {
      actions.add(s.gesture.since);
      if (w.tick % 4 === 0) {
        const pose = linePoseAt(w, man, w.tick, config.clock.tickHz / config.clock.puppetStepHz);
        if (man==="Vince" && reactionLook(w,man,w.tick,4)==="show-right")
          peak = Math.max(peak,gestureAt(s,w.tick,4)?.share ?? 0);
        if (pose?.id === line) peak = Math.max(peak, pose.R.share, pose.L?.share ?? 0);
        if (pose?.id===line) {
          if (pose.L && s.cards==="held") stolen++;
          if (pose.L && pose.L.share>.5) both++;
          if (pose.R.share>.5) top++;
        }
        model.drawAt(w,w.tick);
        samples.push([w.tick,...cast.bones[man].R.getWorldPosition(new Vector3()).toArray()]);
      }
    }
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "hand_ended") balance();
      events.push(e);
    }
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
  try {
    wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    const opening = w.game.view!;
    act(tap("open"), tap({ category }), tap({ item }), tap("buy"), tap("back"));
    wait(() => w.shop.bought.length === 1);
    const { uid } = w.shop.bought[0];
    expect(w.shop.bought[0].item).toBe(item);
    const tool = w.things.list.find(t => t.id === uid)!;
    wait(() => tool.asleep && tool.where === "table");
    const settled = w.tick;
    side = tool.p[0] < 0 ? "left" : "right";
    act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 });
    expect(w.hands[side].holds).toBe(uid);
    const taken = w.tick;
    offset = sub(w.hands.more[side].thing!.p, w.hands[side].wrist.p);
    check = "idle grip";
    for (let i = 1; i <= 80; i++) { raise = i / 80; step(); }
    play = phase !== "ante";
    wait(() => w.game.view?.stage === phase && w.game.view.handNumber === 1);
    tick = w.tick;
    const current = () => {
      const head = w.men[man].headDrawn!, at = w.hands.more[side].thing!.p;
      const local = toLocal(head,at);
      const radius = Math.hypot(...local.map((x,i)=>x/(head.halfM[i]+CLIPPERS_BLADE_M)));
      const hair = hairAt(man,man === "Sal" ? "grey" : "hair",local,head.halfM);
      const h = w.hands[side];
      grip.push({ t:w.tick, at:[...at], local, half:head.halfM, radius, hair, range:dist(at,head.p),
        wrist:h.wrist, holds:h.holds, tracked:h.tracked, blend:h.gripBlend, pinch });
      expect(h).toMatchObject({ holds:uid, tracked:true, gripBlend:1 });
      expect(tool).toMatchObject({kind:item,data:{bought:uid},heldBy:side,where:"hand"});
      return {radius,hair,man:manAt(w,at)};
    };
    const before = current();
    const heard = () => shop.heardByHands().filter(e=>e.what.startsWith("clippers."));
    expect(heard()).toEqual([]);
    const initial = {salBald:true,salSidesCut:false,salNewHairCut:false,donnieMulletCut:false,
      donnieMustacheWhole:true,vinceHairCut:false};
    expect(w.shop.hair).toEqual(initial);
    const finalHair = {...initial,[flag[man]]:true};
    check = "motor";
    model.drawAt(w,w.tick);
    const meshes: Mesh[] = [];
    model.root.traverse(o=>{
      // In rough, Donnie's mullet is part of head (layDonnieMullet).
      if (o instanceof Mesh && o.visible && o.name === "head") meshes.push(o);
    });
    const points = meshes.map(m=>m.geometry.getAttribute("position"));
    const last = points.map(p=>p.clone());
    pinch = true; step();
    const atCut = current();
    model.drawAt(w,w.tick);
    points.forEach((p,j)=>{
      for(let i=0;i<p.count;i++){
        const d = Math.hypot(p.getX(i)-last[j].getX(i),p.getY(i)-last[j].getY(i),p.getZ(i)-last[j].getZ(i));
        if(d>1e-6) changed++;
        maxChange = Math.max(maxChange,d);
      }
    });
    const cutHair = {...w.shop.hair};
    pinch=false; step();
    pinch=true; step();
    pinch=false; play=true;
    for (let i=1;i<=80;i++) {raise=1-i/80;step();}
    check = "payout/redeal";
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: item, to: "house", dollars: price }]);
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
      expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
        (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
      expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
    }
    balance();
    const spent = events.find(e => e.kind === "money_spent")!;
    expect(spent.tick).toBeLessThan(tick);
    const sent = shop.dispatchedEvents().filter(e=>e.event.startsWith("use.clippers."));
    const accepted = events.filter(e=>e.kind==="thing_done" && e.name.startsWith("use.clippers."));
    const sounds = w.sound.events.filter(e=>e.id==="clip.cut" || e.id.startsWith("G5."));
    const response = words.filter(l=>l.moment===moment && l.cue===tick);
    const motion = Math.max(0,...samples.map(a=>Math.hypot(...a.slice(1).map((v,i)=>v-samples[0][i+1]))));
    const trace = {bookings,stolen,top,both,man,phase,uid,side,price,paid:spent.tick,settled,taken,tick,grip,before,atCut,heard:heard(),
      cutHair,meshes:points.map(p=>p.count),changed,maxChange,sent,accepted,sounds,words,speech:Object.fromEntries(speech),
      acceptance,actions:[...actions],peak,motion,samples:samples.length,pot:pot.potDollars,winners:pot.winners,
      end:end.tick,after:end.dollarsAfter,next:w.tick,redeal:w.game.view?.stage};
    console.log("B15120",JSON.stringify(trace));
    check="cut";
    expect(atCut.man).toBe(man);
    expect(atCut.radius).toBeLessThanOrEqual(1);
    expect(atCut.hair).toBe(true);
    expect(cutHair).toEqual(finalHair);
    expect(w.shop.hair).toEqual(finalHair);
    expect(changed).toBeGreaterThan(0);
    expect(heard().filter(e=>e.what==="clippers.cut")).toMatchObject([{by:"work",tick}]);
    expect(heard().filter(e=>e.what.startsWith("clippers.switch"))).toMatchObject([
      {what:"clippers.switch_on",tick},{what:"clippers.switch_off",tick:tick+2}]);
    expect(sounds.filter(e=>e.id==="clip.cut" && e.action==="play" && !e.silent)).toMatchObject([{tick}]);
    check="acceptance and reply";
    expect(sent).toMatchObject([{event,man,moment,dispatchedTick:tick,givenTick:tick+1}]);
    expect(accepted).toMatchObject([{name:event,man,happenedTick:tick,tick:tick+1}]);
    expect(response.map(l=>l.id)).toEqual(man==="Donnie"?[line,"G5.r01","G5.04"]:[line]);
    for(const l of response) expect(speech.get(l.id)).toBeGreaterThan(0);
    if (man!=="Sal") expect(acceptance).toBeGreaterThanOrEqual(tick);
    expect(actions.size).toBe(1);
    expect(peak).toBeGreaterThan(.5);
    expect(top).toBeGreaterThan(0);
    expect(motion).toBeGreaterThan(.09);
    expect(stolen).toBe(0);
    expect([...actions][0]).toBeLessThan(tick+768);
  } catch (error) {
    console.error("B15120 failure",JSON.stringify({man,phase,check,tick,now:w.tick,words,grip,changed,actions:[...actions]}));
    throw error;
  }
});
