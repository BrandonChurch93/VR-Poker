// B14799: no injected holds, positions, purchases or game moves.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { HAND_SIDES, type HandSide, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat } from "../../src/hands/bench";
import { gripFor } from "../../src/hands/grips";
import { dist, sub } from "../../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { freePlaceNear, gripPointOf } from "../../src/scenes/table/queries";
import { footprintOf, gapBetween } from "../../src/scenes/table/landing";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const mm = (m: number) => Math.round(m * 1e6) / 1000;
const cores = { glass: "whiskey glass", whiskey_bottle: "whiskey bottle", beer_bottle: "beer bottle" };
const seed = 1987;
function route(kind: keyof typeof cores, side: HandSide) {
  const n = startNight({ preset: "night.later", mode: "live", seed, byHands: true, autoplay: false });
  const w = n.engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const table = handsBench({ real: true, seed }).table;
  const beer = kind === "beer_bottle", glass = kind === "glass";
  const felt = tablePort.layout(w).feltY;
  const target = () => w.things.list.find(t => t.kind === kind && (!glass || t.id === "glass.You"));
  const errors: Record<string, number> = {}, trace: unknown[] = [], moves: unknown[] = [], paid: number[] = [];
  let phase = "wait", watch = false, up = -1, grabbed = -1, released = -1, rest = -1;
  let home: Vec3 | undefined, laid: Vec3 | undefined, sleeping: Vec3 | undefined;
  let max = 0, after = 0, high = 0, depth = 0, thumb = 0, blend = 0, full = 0, hands = Infinity, head = Infinity;
  let toggle = "", active = "", x = 0, y = -.2;
  const snap = (why: string) => {
    const t = target();
    trace.push({ why, tick: w.tick, phase, id: t?.id, held: t?.heldBy, where: t?.where, asleep: t?.asleep,
      p: t?.p.slice(), q: t?.q.slice(), v: t?.v.slice(), by: [t?.data.byX, t?.data.byZ],
      hands: HAND_SIDES.map(s => [s, w.hands[s].holds, gripPointOf(w.hands[s].wrist), w.hands[s].gripBlend]) });
  };
  const bad = (why: string) => {
    if (errors[why] === undefined) { errors[why] = w.tick; snap(why); }
  };
  function free(p: Vec3, why: string) {
    const t = target()!, at: [number, number] = [p[0], p[2]], answer = freePlaceNear(w.things, t.id, at);
    const poly = footprintOf(t).map(([a,b]): [number,number] => [a-t.p[0]+at[0], b-t.p[2]+at[1]]);
    const closest = w.things.list.filter(o => o.id !== t.id && o.where === "table").map(o =>
      [mm(gapBetween(poly, footprintOf(o))), o.id] as const).sort((a,b) => a[0]-b[0])[0];
    trace.push({ why, tick: w.tick, at, answer, closest });
    return answer && Math.hypot(answer[0]-at[0], answer[1]-at[1]) < 1e-6;
  }
  function run(count: number) {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      const t = target(), h = w.hands;
      if (h.autoplay || h.presses.length || w.shop.serve) bad("not manual");
      moves.push(...h.moves);
      for (const e of w.game.happenings) {
        if (e.kind === "ante_paid" && e.seat === "You") { paid.push(e.dollars); snap("paid"); }
        if (e.kind === "move_refused") bad("refused");
      }
      if (phase === "wait") continue;
      const ids = [h.left.holds,h.right.holds].join("/");
      if (ids !== toggle) { toggle = ids; snap("ownership"); }
      const gaps = clearances(w);
      hands = Math.min(hands, gaps.hands); head = Math.min(head, gaps.head);
      if (gaps.hands <= 0) bad("hands");
      if (gaps.head <= 0) bad("head");
      if (!watch || !t) continue;
      if (t.heldBy) {
        if (released >= 0) bad("retaken");
        if (grabbed < 0) { grabbed = w.tick; active = t.heldBy; }
        if (t.heldBy !== side || h[side].holds !== t.id) bad("wrong hand");
        if (h[side].holds === t.id) {
          const shape = tablePort.shape(w,t.id);
          if (!shape || gripFor(side,shape).core !== cores[kind]) bad("core");
          const checks = config.hands.checks;
          high = Math.max(high, t.p[1]-home![1]);
          depth = Math.max(depth,skinDepth(w,side,table));
          const d = thumbFromSeat(w,side,table);
          if (d !== null) { full++; thumb = Math.max(thumb,d); }
          if (h[side].gripBlend < 1) blend = w.tick-grabbed+1;
          if (blend > Math.round(checks.blendInSeconds*config.clock.tickHz)) bad("blend");
          if (!(depth*1000 <= checks.skinDeepMm)) bad("depth");
          if (!(thumb*1000 <= checks.thumbSeatMm)) bad("thumb");
        }
      } else if (grabbed >= 0) {
        if (!laid) {
          released = w.tick; laid = [...t.p]; snap("released");
          if (up < 0) bad("lost");
          if (!free(laid,"actual release")) bad("blocked release");
        }
        if (t.where === "table" && t.asleep && !sleeping) {
          rest = w.tick; sleeping = [...t.p]; snap("rest");
          if (!free(sleeping,"actual rest")) bad("blocked rest");
        }
        if (w.tick-released <= 30 && (w.tick-released)%5 === 0) snap("withdraw");
        max = Math.max(max,Math.hypot(laid[0]-t.p[0],laid[2]-t.p[2]));
        if (sleeping) after = Math.max(after,dist(sleeping,t.p));
        if (max*1000 > config.hands.checks.returnToleranceMm) bad("release shift");
        if (after*1000 > config.hands.checks.returnToleranceMm) bad("rest shift");
        if (t.data.byX !== undefined) bad("push");
      }
      for (const s of HAND_SIDES) if (h[s].holds && h[s].holds !== t.id &&
        !(phase === "ante" && h[s].holds === "stack.You.14")) bad("other hold");
    }
  }
  const key = (a: MouseDo, down: boolean) => mouse.push(w.tick, { type:"key", code:mouseKeys.keys.find(k => k.do === a)!.codes[0]!,down });
  const tab = () => { key("switch",true); run(2); key("switch",false); run(10); };
  const button = (type: "down"|"up") => mouse.push(w.tick,{type});
  function point(p: Vec3, ticks = 28) {
    const q = mouse.screenOf(p), a=x, b=y;
    trace.push({ point:p.slice(), q, tick:w.tick, phase });
    if (!q || q.some(c => Math.abs(c)>1)) throw Error("off screen");
    for (let i=1;i<=ticks;i++) {
      x = a+(q[0]-a)*i/ticks; y = b+(q[1]-b)*i/ticks;
      mouse.push(w.tick,{type:"move",x,y}); run(1);
    }
    run(18);
  }
  function take(p: Vec3, lean: boolean) {
    point(p);
    if (lean) { key("lean",true); run(60); point(p,10); }
    button("down"); run(120);
    if (!target()?.heldBy) throw Error("not taken");
    if (lean) { key("lean",false); run(90); }
  }
  try {
    while (w.tick<4800 && w.game.pending?.actor !== "You") run(1);
    run(120);
    if (w.game.pending?.what !== "ante") throw Error("not ante");
    phase = "stage";
    if (beer || (glass && side === "left")) {
      if (beer) {
        tab();
        const box = tablePort.shape(w,"beer_case")!, d = sub(w.hands.head.p,box.p), k = .07/Math.hypot(d[0],d[2]);
        take([box.p[0]+k*d[0],box.p[1]+box.halfHeight,box.p[2]+k*d[2]],true);
      } else take([...target()!.p],false);
      point([-.12,felt,.35],60); run(60); button("up"); run(180); snap("staged");
      if (target()?.where !== "table" || !target()!.asleep) throw Error("stage");
    }
    if ((side === "left") !== beer) tab();
    phase = "take"; home = [...target()!.p]; watch = true; snap("home");
    take(home,kind === "whiskey_bottle" && side === "left");
    phase = "put";
    point([home[0],felt,home[2]],60); run(60);
    free(home,"home"); snap("up"); up=w.tick; button("up"); run(180); snap("withdrawn");
    phase = "ante";
    point([...tablePort.shape(w,"stack.You.14")!.p]); button("down"); run(90);
    if (w.hands.left.holds !== "stack.You.14") bad("missed stack");
    point([.115,felt,.19]); point([-.04,felt,.09]); button("up"); run(360); snap("end");
    if (!full || high <= 0 || released < 0 || rest < 0 || !target()?.asleep || target()?.where !== "table") bad("incomplete");
    if (w.hands.left.holds || w.hands.right.holds) bad("not empty");
  } catch (e) { bad(String(e)); }
  console.log("DRINK", JSON.stringify({kind,side,active,grabbed,up,released,rest,stop:w.tick,phase,
    max:mm(max),after:mm(after),high:mm(high),depth:mm(depth),thumb:mm(thumb),full,blend,
    hands:mm(hands),head:mm(head),moves,paid,errors,trace}));
  expect(errors).toEqual({});
  expect(moves).toEqual([{do:"push_stacks",stacks:1}]);
  expect(paid).toEqual([10]);
}
for (const side of HAND_SIDES)
  it.each(["glass","whiskey_bottle","beer_bottle"] as const)("release then ante "+side+" %s", kind => route(kind,side));
