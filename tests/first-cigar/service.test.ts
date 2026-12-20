// B14851. Service controls adapted from tests/mouse-own-grip/close.test.ts:1–66.
// Actual mouse only. save() is observational; no load, world writes, synthetic moves or shop presses.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { readTheList } from "../../src/sound/testing/listread";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { len, norm, scale } from "../../src/hands/math";
import { pinchPointLocal, qFacing } from "../../src/hands/skeleton";
import { wristFor } from "../../src/hands/poses";
import { handsTuning } from "../../src/hands/tuning";

beforeAll(async () => { await readTheList(); });
type Man = "Sal" | "Donnie" | "Vince";
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

function visit(side: Side) {
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  n.setSource(m);
  const step = (ticks = 1) => engine.step(ticks);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) step();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  step(120);
  const seat: Vec3 = [...w.hands.head.p];
  const socket = (man: Man) => man === "Sal" ? w.men.Sal.headDrawn!.cigar!.p :
    man === "Donnie" ? w.men.Donnie.own!.chain! : w.men.Vince.own!.toothpick!;
  const point = (p: Vec3) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick, { type: "move", x, y });
  };
  const key = (code: string, down: boolean, focused = false, shift = false) => m.push(w.tick, { type: "key", code, down, focused, shift });
  const tap = (code: string) => { key(code, true); step(); key(code, false); step(); };
  const button = (down: boolean, ticks: number) => {
    m.push(w.tick, { type: down ? "down" : "up" });
    step(ticks);
  };
  const house = () => w.things.list.find(t => t.kind === "house_card")!;
  const takeCard = () => {
    point(house().p); step(28); button(true, 60); tap("KeyF"); step(60);
    expect(w.hands[m.active()].holds).toBe(house().id);
  };
  // Same physical order as hands.mouse-contact, to bring Sal over the felt.
  const serve = () => {
    takeCard(); tap("Tab"); button(false, 30);
    for (const press of ["shop.category:Bad ideas", "shop.tile:flare", "shop.buy"]) {
      const [a, b, x, y] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
      point(cardPointOfUv(cardPoseOfWorld(w)!, (a + x) / 2, (b + y) / 2)); step(28);
      button(true, 8); button(false, 90);
    }
    tap("Tab"); button(true, 4); button(false, 70);
    if (m.active() !== "right") tap("Tab");
    m.push(w.tick, { type: "move", x: 0, y: 0.57 }); button(true, 3);
    m.push(w.tick, { type: "move", x: 0, y: 0.99 }); button(false, 4);
    if (m.active() !== side) tap("Tab"); else step(2);
    expect(m.active()).toBe(side);
    m.push(w.tick, { type: "move", x: 0, y: 0.32 }); key("KeyE", true);
    for (let i = 0; i < 900 && tablePort.headEggOf!(w, "Sal")!.p[2] < -0.27; i++) step();
    expect(tablePort.headEggOf!(w, "Sal")!.p[2]).toBeGreaterThanOrEqual(-0.27);
  };
  const events = () => n.set.shop.engine().raisedEvents.filter(e => e.event.startsWith("hands."));
  return { shop: n.set.shop, w, m, socket, point, key, tap, step, button, house, takeCard, serve, events, seat };
}
type Side = "left" | "right";
const event = "hands.grab.cigar.sal";
const mm = (m: number) => Math.round(m * 1e6) / 1000;
// Geometry only. Preserve the first physical G for the service. The source also
// checks the ray, active hand and idle state, and takes only a single sample.
function geometry(side: Side, at: Vec3) {
  const v = sub(at, shoulderOf(side, config)), d = len(v);
  const lean = scale(v, Math.max(0, Math.min(MOUSE_LEAN.mostM, d - MOUSE_LEAN.easyM)) / d);
  lean[1] = Math.min(0, lean[1]);
  const shoulder = add(shoulderOf(side, config), lean);
  const p = wristFor(qFacing(norm(sub(at, shoulder)), [0,-1,0]), pinchPointLocal(side), at);
  return { at, neededMm: mm(dist(p, shoulder)), within: dist(p, shoulder) <= arm };
}
type State = { mode: string; line: { gripReach?: true }[]; follow: number };
for (const side of ["left","right"] as const) it(side + ": seated before service, out of reach", () => {
  const { w, m, socket, point, key, step, tap, events } = visit(side);
  if (m.active() !== side) tap("Tab"); else step(2);
  expect(m.active()).toBe(side);
  point(socket("Sal")); key("KeyE",true); step();
  const at = socket("Sal"), before = geometry(side, at), tick = w.tick;
  point(at); key("KeyG",true); step();
  const accepted = (m.save() as {s: Record<Side, State>}).s[side].line.some(x => x.gripReach);
  key("KeyG",false);
  let pinch = w.hands[side].pinch;
  for (let i=0; i<110; i++) { step(); pinch = Math.max(pinch,w.hands[side].pinch); }
  key("KeyE",false); step();
  console.log("B14851",JSON.stringify({side,tick,before,accepted,pinch,hands:events()}));
  expect(before.within).toBe(false);
  expect(accepted).toBe(false);
  expect(pinch).toBeLessThan(handsTuning.grabPinch);
  expect(events()).toEqual([]);
},60000);
function run(side: Side, grip: boolean, baseline?: Map<number, number>) {
  const { w, m, socket, point, key, step, serve, events, seat, shop } = visit(side);
  const before = geometry(side, socket("Sal"));
  serve();
  const start = w.tick, beforeGame = structuredClone(w.game.view);
  const attempts: { tick: number; geometry: ReturnType<typeof geometry>; accepted: boolean; speech: string[] }[] = [];
  const speech = () => w.talk.speaking.filter(l => l.speaker === "Sal" && l.cutTick === null).map(l => l.lineId);
  const state = () => (m.save() as {s: Record<Side, State>}).s[side];
  const close: { tick: number; gapMm: number; clayMm: number; atMouth: boolean; speech: string[]; action: string; held: string|null }[] = [];
  const moves: unknown[] = [], lines: SpokenLine[] = [], actions: unknown[] = [];
  const heads = new Map<number, number>(), off: number[] = [], answers = new Set<number>();
  const stolen: unknown[] = [], altered: number[] = [], blocked: number[] = [];
  let peak = 0, previous = false, action = -1, lastDown = -10;
  let answerBack = 0, rawBack = 0, extraBack = 0, origin = 0, spokenBack = 0;
  let lineTicks = 0, answerTicks = 0;
  const endLean = 220;
  const aim = () => {
    const at = socket("Sal");
    point(at);
    attempts.push({ tick: w.tick, geometry: geometry(side, at), accepted: false, speech: speech() });
    if (grip) { key("KeyG", true); lastDown = w.tick; }
  };
  aim();
  for (let i = 0; i < 900; i++) {
    const tick = w.tick;
    if (tick === lastDown + 1) key("KeyG", false);
    // A NEW edge only after the first program has fully withdrawn. No auto-repeat.
    if (grip && attempts.length === 1 && i >= 2 && i < 110) {
      const h = state();
      if (h.mode === "free" && !h.line.length && !h.follow) aim();
    }
    if (i === endLean) key("KeyE", false);
    const prior = w.men.Sal.headDrawn!.p[2], previousSocket = socket("Sal");
    step();
    const sal = w.men.Sal, drawn = sal.headDrawn!, cigar = drawn.cigar!;
    const hand = w.hands[side], more = w.hands.more[side];
    if (tick === lastDown) {
      const accepted = state().line.some(x => x.gripReach);
      attempts[attempts.length - 1]!.accepted = accepted;
    }
    const z = drawn.p[2];
    heads.set(tick, z);
    if (i < endLean) {
      const shoulder = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
      peak = Math.max(peak, dist(shoulder, more.real.p), dist(shoulder, hand.wrist.p));
    }
    if (more.blockedBy?.man === "Sal") blocked.push(tick);
    if (hand.pinch >= handsTuning.grabPinch && !previous) {
      if (!close.length) origin = prior;
      close.push({tick, gapMm:mm(dist(previousSocket, more.real.p)), clayMm:mm(dist(previousSocket,hand.wrist.p)),
        atMouth:cigar.atMouth, speech:speech(), action:sal.action, held:hand.holds});
    }
    previous = hand.pinch >= handsTuning.grabPinch;
    if (w.hands.left.holds || w.hands.right.holds) stolen.push([tick,w.hands.left.holds,w.hands.right.holds]);
    if (!hand.tracked || w.hands.moves.some(move => move.do !== "thing") ||
        w.hands.presses.length || w.game.pending?.actor !== "You" || w.game.pending.what !== "ante" ||
        w.game.happenings.some(e => ["money_spent","move","move_refused"].includes(e.kind))) altered.push(tick);
    if (sal.actionSince !== action) {
      actions.push([tick, sal.action, sal.args[0], sal.actionSince, sal.actionUntil]);
      action = sal.actionSince;
    }
    lines.push(...w.talk.started.filter(l => l.speaker === "Sal"));
    for (const e of w.game.happenings) if (e.kind === "thing_done") moves.push([tick,e.name,e.happenedTick]);
    if (close.length) {
      if (!cigar.atMouth) off.push(tick);
      rawBack = Math.max(rawBack, origin - z);
      const extra = (baseline?.get(tick) ?? z) - z;
      extraBack = Math.max(extraBack, extra);
      if (speech().includes("H1.16")) { lineTicks++; spokenBack = Math.max(spokenBack, extra); }
      if (sal.action === "answer" && sal.args[0] === event) {
        answers.add(sal.actionSince);
        answerTicks++;
        answerBack = Math.max(answerBack, origin - z);
      }
    }
  }
  const hands = events(), grabs = hands.filter(e => e.event === event);
  const h1 = lines.filter(l => l.lineId === "H1.16");
  const read = shop.heardByHands().filter(h => h.tick >= start);
  const dispatched = shop.dispatchedEvents().filter(e => e.raisedTick >= start);
  console.log("B14851", JSON.stringify({ side, grip, start, before, attempts, close, read, hands, dispatched, moves,
    lines:lines.map(l => [l.lineId,l.setOffTick,l.startTick,l.endTick,l.cutTick]), actions,
    answers:[...answers], answerTicks, lineTicks, rawBack:mm(rawBack), extraBack:mm(extraBack),
    spokenExtra:mm(spokenBack), answerBack:mm(answerBack), firstOff:off[0], offCount:off.length,
    firstBlocked:blocked[0], blockedCount:blocked.length, peak:mm(peak), stolen:stolen.slice(0,4),
    altered:altered.slice(0,4), temper:w.shop.temper.Sal, end:w.tick }));
  expect(stolen).toEqual([]);
  expect(altered).toEqual([]);
  expect(w.game.view).toEqual({ ...beforeGame, tick: w.game.view!.tick });
  if (!grip) { expect(hands).toEqual([]); return heads; }
  expect(attempts[0]!.accepted, "first E+G must be accepted by the source").toBe(true);
  expect(close.length, "a real pinch must be observed").toBeGreaterThan(0);
  expect(close[0]!.gapMm).toBeLessThanOrEqual(200);
  expect(peak).toBeLessThanOrEqual(arm + .000002);
  expect(attempts).toHaveLength(2);
  expect(grabs[0]?.tick, "first close must raise the cigar event").toBe(close[0]!.tick);
  const secondCounts = close.length === 2 && close[1]!.gapMm <= 200 &&
    close[1]!.tick - close[0]!.tick >= Math.round(config.talk.betweenCausesSeconds * config.clock.tickHz);
  expect(hands.map(h => h.event)).toEqual(secondCounts ? [event,event] : [event]);
  expect(read.filter(h => h.by === "touch" && h.what === "grab.Sal")[0]?.tick).toBe(close[0]!.tick);
  expect(dispatched.filter(e => e.event === event).map(e => e.givenTick)).toEqual(grabs.map(g => g.tick + 1));
  expect(moves.filter(e => Array.isArray(e) && e[1] === event)).toEqual(grabs.map(g => [g.tick + 1,event,g.tick]));
  expect(w.shop.temper.Sal).toBe(secondCounts ? 2 : 1);
  expect(h1.map(l => l.setOffTick)).toEqual([grabs[0]!.tick]);
  expect(lineTicks).toBeGreaterThan(0);
  expect(off.filter(t => t < h1[0]!.endTick)).toEqual([]);
  // As in men.salacts, require the named action. An unrelated serve
  // returning its head to the chair is not by itself the scripted pullback.
  expect(answers.size, "H1.16 answer starts, not merely line or service motion").toBeGreaterThan(0);
  expect(answerBack).toBeGreaterThan(.05);
  return heads;
}
let control: Map<number,number>;
it("matched service without G: no grab; record ordinary return", () => {
  control = run("right", false);
}, 60000);
for (const side of ["left","right"] as const)
  it(side + ": first cigar pinch, fresh retry and Sal's own pullback", () => {
    run(side, true, control);
  }, 60000);
