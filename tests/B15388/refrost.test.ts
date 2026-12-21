// B15388. The purchase, protected-table snapshot and wrist adapter follow
// tests/frost-in-play. Only one target: clear, come back, keep holding.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Quat, Thing, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dot, lerp3, norm, qAxis, qMul, qNorm, qSlerp, rot, sub } from "../../src/hands/math";
import { FAN, scriptFor } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { dollarsWorth, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { isManFrosted } from "../../src/shop/comeback";
import { MARK_HOLD, MARK_MOMENTS } from "../../src/shop/markhold";
import { manInStream, nozzleOf } from "../../src/shop/stream";
import { readTheList } from "../../src/sound/testing/listread";
const SERVED_BY_TICKS = 5400;
const men = ["Sal", "Vince", "Donnie"] as const;
const seats = [...men, "You"] as const;
const thaw = config.shop.frostThawSeconds * config.clock.tickHz;
it("one paid horn returns to Sal after complete thaw without a second provocation", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop, room = shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let side: HandSide = "right", turn: Quat | undefined, place: Vec3 | undefined;
  let pressing=false;
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (turn && place) {
      const h = input.hands[side];
      h.wrist = { p: place, q: qMul(turn, h.wrist.q) };
      h.pinch=pressing?1:0;
      h.curl=[h.curl[0],pressing ? .9 : .08,h.curl[2],h.curl[3],h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    return input;
  } });
  const events: GameEvent[] = [];
  const order = new Map<string, string>();
  const phases = new Map<string, number>();
  const slide: [number, string, Vec3][] = [];
  const cards = () => w.things.list.filter(t => t.kind === "card" && t.owner !== null);
  const mine = () => cards().filter(t => t.owner === "You");
  const row = () => mine().filter(t => t.where === "table" && t.asleep && t.data.spot === "row" && !t.data.path);
  const turnDue = () => w.game.pending?.actor === "You" && w.game.pending.what === "turn";
  const anteDue = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  const piece = (t: Thing) => [t.id, t.owner, t.data.spot, t.where, ...t.p,
    t.kind === "card" ? String(t.data.rank) + t.data.suit : dollarsWorth(t)];
  const protectedState = () => {
    const v = w.game.view!;
    return JSON.stringify([v.handNumber, v.stage, v.potDollars, potOf(w.things).map(piece),
      seats.map(s => [v.seats[s].dollars, moneyOf(w.things, s).map(piece)]), mine().map(piece), v.seats.You.cards]);
  };
  const agree = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) {
      expect(worthOf(moneyOf(w.things, s)), s).toBe(v.seats[s].stacks);
      expect(cards().filter(t => t.owner === s)).toHaveLength(5);
    }
    expect(new Set(cards().map(t => String(t.data.rank) + t.data.suit)).size).toBe(20);
    expect(mine().map(t => String(t.data.rank) + t.data.suit).sort())
      .toEqual(v.seats.You.cards.map(c => String(c.rank) + c.suit).sort());
  };
  const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher.blast."));
  let guard="", observe:(()=>void)|undefined;
  const step = () => {
    engine.step(1);
    const input = engine.lastInputs!;
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("not finger-only input");
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      events.push(e);
    }
    for (const o of room.buying.queue) {
      order.set(o.orderId, o.uid);
      if (!phases.has(o.phase)) phases.set(o.phase, w.tick);
      if (o.phase === "sliding") {
        const carried = w.things.list.find(t => t.id === o.uid && t.data.bought === o.uid && t.data.path);
        if (carried) slide.push([w.tick, carried.id, [...carried.p]]);
      }
    }
    if (!guard) return;
    if (!turnDue() || protectedState() !== guard)
      throw Error("turn or protected pieces changed at " + w.tick + ": " + protectedState());
    observe?.();
  };
  const wait = (ready: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ready(); i++) step();
    expect(ready(), "tick " + w.tick + " pending " + JSON.stringify(w.game.pending)).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle(), 1500);
    expect(hands.skipped).toEqual([]);
  };
  const ante = () => play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep => ({ do: "tap_card", hand: "right", target });
  wait(anteDue, 1800);
  const bank = w.game.view!.seats.You.dollars;
  expect(config.shop.frostThawSeconds).toBe(5);
  play(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1, SERVED_BY_TICKS);
  const { uid, tick: delivered } = w.shop.bought[0];
  const spent = events.filter(e => e.kind === "money_spent");
  console.log("serve", JSON.stringify({ order: [...order], phases: [...phases], spent, delivered, uid,
    first: slide[0], last: slide.at(-1), bank, after: w.game.view!.seats.You.dollars }));
  expect([...order]).toEqual([["order_1", uid]]);
  expect(w.game.view!.seats.You.dollars).toBe(bank - 40);
  expect(new Set(slide.map(s => s[1]))).toEqual(new Set([uid]));
  expect(slide.at(-1)![2]).not.toEqual(slide[0][2]);
  expect(spent).toEqual([expect.objectContaining({ to: "house", what: "extinguisher", dollars: 40 })]);
  expect(phases.get("sliding")).toBeGreaterThan(spent[0].tick);
  expect(delivered).toBeGreaterThan(phases.get("sliding")!);
  expect(w.sound.events.filter(e => e.id === "shop.slide")).toHaveLength(1);
  const tank = w.things.list.find(t => t.id === uid)!;
  wait(() => tank.asleep && tank.where === "table", 180);
  expect(tank).toMatchObject({ kind: "extinguisher", data: { bought: uid } });
  ante();
  wait(() => turnDue() && row().length === 5 && potOf(w.things).every(t => t.asleep), 5000);
  expect(w.game.view!.stage).toBe("before_draw");
  expect(w.game.view!.potDollars).toBeGreaterThan(0);
  agree();
  side = tank.p[0] < 0 ? "left" : "right";
  const at: [number, number] = [tank.p[0], tank.p[2]];
  guard = protectedState();
  console.log("protected", w.tick, guard);
  play({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .3 }, { do: "squeeze", hand: side });
  expect(w.hands[side].holds).toBe(uid);
  expect(w.shop.blast).toBeNull();
  const heard = () => shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what);
  expect(heard()).toEqual(["extinguisher.pull_pin"]);

  const tool = () => ({ kind: tank.kind, ...w.hands.more[side].thing! });
  const neutral: Quat = [0, 0, 0, 1], sky = qAxis([1, 0, 0], .7);
  const start = [...w.hands[side].wrist.p] as Vec3, raised: Vec3 = [side === "left" ? -.12 : .16, 1.2, .57];
  const nozzle = nozzleOf(tool())!, offset = sub(nozzle.from, start);
  const toward = (point: Vec3) => {
    let q = neutral;
    for (let i = 0; i < 6; i++) {
      const u = rot(q, nozzle.along), v = norm(sub(point, add(raised, rot(q, offset))));
      q = qMul(qNorm([...cross(u, v), 1 + dot(u, v)]), q);
    }
    return q;
  };
  const move = (to: Quat, ticks: number, live = true, end = raised) => {
    const from = turn ?? neutral, p = place ?? start;
    for (let i = 1; i <= ticks; i++) {
      turn = qSlerp(from, to, i / ticks);
      place = lerp3(p, end, i / ticks);
      step();
      expect(w.hands[side].holds).toBe(uid);
      if (live) {
        expect(w.shop.blast?.until).toBeNull();
        expect(engine.lastInputs!.hands[side].pinch).toBeGreaterThan(.9);
      }
    }
  };
  const mechanical=()=>room.recovery.men.Sal.frostedUntilTick;
  const drawn=()=>w.shop.marks.Sal.frostUntil;
  const aim=()=>manInStream(w,tool());
  const before=w.shop.temper.Sal;
  const replies=new Set<number>(), contacts:unknown[]=[], changes:unknown[]=[];
  let last="", target="", end=-1, clear=-1, refrost=-1, secondClear=-1, reentry=-1, off=0;
  const cues=()=>w.sound.events.filter(e=>/^ext\.(start|blast|end)$/.test(e.id)&&e.action!=="set").map(e=>[e.id,e.action]);
  const trace=()=>JSON.stringify({tick:w.tick,uid,side,contacts,changes,off,clear,end,reentry,refrost,secondClear,
    replies:[...replies],events:hits().map(e=>[e.event,e.dispatchedTick]),heard:heard(),cues:cues(),
    temper:w.shop.temper.Sal,before,turn:w.game.pending,cash:w.game.view!.seats.You.dollars,pot:w.game.view!.potDollars});
  observe=()=>{
    const on=aim(), now=on??"none";
    if(pressing){
      if(w.shop.blast?.until!==null || w.shop.blastSources?.length!==1 ||
         w.shop.blastSources[0].thing!==uid || w.hands[side].holds!==uid ||
         !w.hands[side].tracked || engine.lastInputs!.hands[side].pinch<.9) throw Error("lost live nozzle "+trace());
      if(target!==now){
        contacts.push([w.tick,now,nozzleOf(tool()),[...w.men.Sal.headDrawn!.p]]);
        if(clear>=0 && on==="Sal" && reentry<0) reentry=w.tick;
        target=now;
      }
      if(on===null)off++;
    }
    const line=w.talk.speaking.find(l=>l.speaker==="Sal" && l.momentId===MARK_MOMENTS.frost.Sal && l.what==="line");
    if(line){replies.add(line.startTick); end=line.cutTick??line.endTick;}
    const state=JSON.stringify([mechanical(),drawn()]);
    if(state!==last){changes.push([w.tick,mechanical(),drawn(),now]);last=state;}
    if(end>0 && clear<0 && drawn()===null && mechanical()===null) clear=w.tick;
    if(clear>=0 && mechanical()!==null && drawn()!==null && refrost<0) refrost=w.tick;
    if(refrost>=0 && secondClear<0 && mechanical()===null && drawn()===null) secondClear=w.tick;
  };
  try {
    move(toward(w.men.Sal.headDrawn!.p),42,false);
    expect(aim()).toBe("Sal");
    const startTick=w.tick;
    pressing=true; step();
    expect(hits().map(e=>e.event)).toEqual(["use.extinguisher.blast.sal"]);
    expect(mechanical()).toBe(startTick+thaw);
    expect(isManFrosted(room.recovery,"Sal",w.tick)).toBe(true);
    move(sky,42);
    expect(aim()).toBeNull();
    wait(()=>clear>=0,MARK_HOLD.waitTicks+MARK_HOLD.maxLineTicks+thaw);
    expect(clear).toBe(end+thaw);
    expect(target).toBe("none");
    expect(off).toBeGreaterThan(thaw);
    expect(replies.size).toBe(1);
    for(let i=0;i<15;i++)step();
    move(toward(w.men.Sal.headDrawn!.p),42);
    expect(aim()).toBe("Sal");
    expect(reentry).toBeGreaterThan(clear);
    // One uninterrupted exposure after the second entry, beyond another thaw.
    for(let i=0;i<thaw+15;i++){step();expect(aim()).toBe("Sal");}
    pressing=false;step();
    expect(w.shop.blast?.until).not.toBeNull();
    expect(mechanical()).toBeNull();
    expect(drawn()).toBeNull();
    expect(contacts).toHaveLength(3);
    expect(hits()).toHaveLength(1);
    expect(replies.size).toBe(1);
    expect(w.shop.temper.Sal).toBe(before+1);
    expect(heard()).toEqual(["extinguisher.pull_pin","extinguisher.squeeze","extinguisher.release"]);
    expect(cues()).toEqual([["ext.start","play"],["ext.blast","play"],["ext.blast","stop"],["ext.end","play"]]);
    console.log("BEFORE_CHECK",trace());
    observe=undefined;
    move(neutral,40,false,start);
    turn=place=undefined;
    play({do:"put",hand:side,at},{do:"rest",hand:side});
    agree();
    guard="";
    const other=side==="left"?"right":"left";
    play({do:"knock",hand:other},{do:"rest",hand:other});
    wait(()=>!turnDue(),900);
    expect(w.game.pending?.actor).toBe("Vince");
    expect(events.filter(e=>e.kind==="move" && e.seat==="You" && e.move==="check")).toHaveLength(1);
    expect(events.filter(e=>e.kind==="money_spent")).toHaveLength(1);
    expect(w.game.view!.potDollars).toBe(40);
    expect(w.game.view!.seats.You.dollars).toBe(150);
    expect(refrost,"same horn crossed clear skin but no renewed physical frost").toBeGreaterThanOrEqual(reentry);
    expect(refrost-reentry).toBeLessThanOrEqual(1);
    expect(secondClear).toBe(refrost-1+thaw);
  } finally {console.log("REFROST",trace());}
},75000);
