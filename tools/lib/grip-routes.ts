// The two grips the bench cannot measure as single tabletop things. Use the real owners:
// the table's five independent cards and the room's moving pull. Never substitute a disc
// for the fan or a named tabletop hold for the room's chain.
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { FiveFingers, HandSide, Pose, Vec3, World } from "../../src/core/world";
import { clearances, handsBench, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { chainGripFor, fingerDepthInBody, fingerDepthInPadded, gripFor, LAMP_CHAIN_HANDLE, outsideLathe, PAD_GRIPS, turnedUp } from "../../src/hands/grips";
import { dist, qConj, qMul, rot, sub, toLocal } from "../../src/hands/math";
import mouseKeys from "../../src/hands/mouse-keys.json";
import { playerHands } from "../../src/hands/player-script";
import { fingerChain, HAND, shownCurls, thumbChain } from "../../src/hands/skeleton";
import { mouseHands, type MouseDo } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { timing } from "../../src/scenes/room/layout";
import { lampPlaces } from "../../src/scenes/room/room";
import { FAN_ID, kindOf, ROWS, rowCardPose } from "../../src/scenes/table";
import type { GripResult } from "./gate-hands";

const checks = config.hands.checks, hz = config.clock.tickHz;
const blend = Math.round(hz * checks.blendInSeconds);
const mm = (x: number): number => +(x * 1000).toFixed(3);
const cardSize = kindOf("card").size;
const card = { kind: "card", flat: true, radius: cardSize[0] / 2, halfHeight: cardSize[1] / 2, boxHalf: cardSize.map(x => x / 2) as Vec3 };
/** Skin against the real rectangles and thumb pad against the nearest point of the fan, in wrist space. */
export const fanContact = (side: HandSide, curls: FiveFingers, cards: readonly Pose[]) => {
  const tip = thumbChain(side, curls[0])[3];
  let deepest = -Infinity, thumb = Infinity;
  for (const c of cards) {
    for (let f = 0; f < curls.length; f++) deepest = Math.max(deepest, fingerDepthInBody(side, f, curls[f], c, card));
    const v = toLocal(c, tip);
    const outside = v.map((d, i) => Math.max(0, Math.abs(d) - card.boxHalf[i]));
    thumb = Math.min(thumb, Math.hypot(...outside) - HAND.tipRadius);
  }
  return { deepest, thumb };
};

const above = (x: number, bar: number) => !Number.isFinite(x) || x > bar;
const finish = (grip: string, kind: string, why: string[], numbers: GripResult["numbers"], deepest: number, thumb: number, blendTicks: number, rest: number): GripResult => {
  if (above(deepest * 1000, checks.skinDeepMm)) why.push(`skin ${mm(deepest)} mm in ${grip}`);
  if (above(thumb * 1000, checks.thumbSeatMm)) why.push(`thumb ${mm(thumb)} mm off ${grip}`);
  if (above(blendTicks, blend) || blendTicks < 1) why.push(`the grip did not close within ${blend} ticks`);
  if (above(rest * 1000, checks.returnToleranceMm)) why.push(`return ${mm(rest)} mm out`);
  Object.assign(numbers, { deepestMm: mm(deepest), thumbFromSeatMm: mm(thumb), blendTicks, restFromAimMm: mm(rest) });
  return { grip, kind, measured: true, pass: why.length === 0, why, numbers };
};

export const measureFan = (side: HandSide = "right"): GripResult => {
  const seed = 4, bench = handsBench({ seed, real: true, game: true });
  const { world: w, engine } = bench;
  engine.setSource(playerHands(config, tablePort, engine.ctx.random));
  const down = () => tablePort.playerCards(w).filter(c => c.inFan && c.onFelt && c.atRest && !c.heldBy);
  while (w.tick < 120 * hz && down().length !== 5) bench.tick();
  const row = down();
  if (row.length !== 5 || new Set(row.map(c => c.place)).size !== 5) throw Error("no whole dealt row");
  const source = scriptedHands(config, tablePort, engine.ctx.random);
  // Join the live clock while the script is empty, so the take does not run during the deal.
  source.at(w.tick - 1, w);
  source.add([
    { do: "take", hand: side, thing: FAN_ID }, { do: "look", hand: side },
    { do: "wait", seconds: 1 }, { do: "put", hand: side, at: [...ROWS.You.at] }, { do: "rest", hand: side },
  ]);
  engine.setSource(source);
  const why: string[] = [];
  const start = w.tick, ids = new Set(row.map(c => c.id));
  let held = 0, read = 0, closedBy = 0, badHold = 0, badBodies = 0, tested = 0;
  let deepest = -Infinity, thumb = 0, pad = 0, under = -Infinity, head = Infinity, hands = Infinity;
  let settling = 0, worstAt = -1;
  while (w.tick - start < 3000) {
    if (source.idle() && ++settling > 30) break;
    bench.tick();
    const space = clearances(w);
    hands = Math.min(hands, space.hands);
    head = Math.min(head, space.head);
    under = Math.max(under, underFelt(w, bench.table));
    const h = w.hands[side];
    const cards = w.things.list.filter(t => t.heldBy === side && ids.has(t.id));
    if (!h.holds && !cards.length) continue;
    const shape = tablePort.shape(w, FAN_ID);
    if (h.holds !== FAN_ID || !shape || gripFor(side, shape).core !== "card fan") badHold++;
    if (cards.length !== row.length) badBodies++;
    held++;
    const poses = cards.map(t => ({ p: toLocal(h.wrist, t.p), q: qMul(qConj(h.wrist.q), t.q) }));
    const contact = fanContact(side, shownCurls(h.pinch, h.curl), poses);
    tested += poses.length;
    if (contact.deepest > deepest) worstAt = w.tick;
    deepest = Math.max(deepest, contact.deepest);
    if (h.gripBlend === 1) {
      if (!closedBy) closedBy = held;
      if (turnedUp(h.wrist.q) === 1) read++;
      pad = Math.max(pad, contact.thumb);
      thumb = Math.max(thumb, thumbFromSeat(w, side, bench.table) ?? Infinity);
    } else if (closedBy) badHold++;
  }
  if (!source.idle() || source.skipped.length || settling < 30) why.push("the take, look and put did not finish cleanly");
  if (read < hz || badHold || badBodies || tested !== 5 * held) why.push(`the grip failed on ${badHold} ticks, the five bodies on ${badBodies}; ${read} ticks raised`);
  if (!(head > 0 && hands > 0) || above(under * 1000, 0.001)) why.push("the hands crossed a hand, the head or the felt");
  const lag = moreOf(w)[side].lag;
  if (above(lag * 1000, checks.returnToleranceMm)) why.push(`hand ${mm(lag)} mm from its rest`);
  const back = down();
  const rest = Math.max(...row.map(c => {
    const t = w.things.list.find(t => t.id === c.id);
    return t && back.some(b => b.id === c.id && b.place === c.place && !b.faceUp) ? dist(t.p, rowCardPose("You", c.place, false).p) : Infinity;
  }));
  if (w.hands[side].holds !== null || back.length !== 5) why.push("the five cards are not back down");
  return finish("card fan", "fan", why, {
    seed, side, ticks: w.tick - start, ticksHeld: held, ticksRaised: read, heldIn: "card fan",
    cardsMeasured: tested, cardsReturned: back.length, worstAt, padGapMm: mm(pad), seatGapMm: mm(thumb),
    handsClearMm: mm(hands), headClearMm: mm(head), underFeltMm: mm(under), lagAfterMm: mm(lag),
  }, deepest, Math.max(thumb, pad), closedBy, rest);
};

const chainOutline = PAD_GRIPS.lamp_chain!.lathe!;
const chainContact = (w: Readonly<World>, side: HandSide) => {
  const h = w.hands[side], handle = lampPlaces(w.room).handle;
  const thing = { p: toLocal(h.wrist, handle), q: qConj(h.wrist.q) };
  const off = (tip: Vec3) => {
    const d = rot(qConj(thing.q), sub(tip, thing.p));
    return outsideLathe(chainOutline, Math.hypot(d[0], d[2]), d[1]) - HAND.tipRadius;
  };
  return {
    deep: Math.max(...h.curl.map((c, f) => fingerDepthInPadded(side, f, c, thing, LAMP_CHAIN_HANDLE))),
    thumb: off(thumbChain(side, h.curl[0])[3]), index: off(fingerChain(side, 1, h.curl[1])[3]),
    grip: dist(thing.p, chainGripFor(side).thingInHand.p),
  };
};

export const measureChain = (side: HandSide = "right"): GripResult => {
  const seed = 2, { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems }), w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  while (w.tick < 120 * hz && w.game.pending?.actor !== "You") engine.step(1);
  if (w.game.pending?.actor !== "You" || !w.room.lamp.on) throw Error("the player did not get a turn with the lamp on");
  const why: string[] = [], pending = JSON.stringify(w.game.pending);
  const start = w.tick, pulls = w.room.lamp.pulls;
  let x = 0, y = -0.2, held = 0, closedBy = 0, wrong = 0, released = false, moved = false;
  let deep = -Infinity, thumb = 0, index = 0, grip = 0, pull = 0;
  let under = -Infinity, head = Infinity, hands = Infinity;
  const table = { port: tablePort };
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      const space = clearances(w);
      hands = Math.min(hands, space.hands);
      head = Math.min(head, space.head);
      under = Math.max(under, underFelt(w, table));
      const l = w.room.lamp;
      if (JSON.stringify(w.game.pending) !== pending) moved = true;
      if (w.hands.left.holds !== null || w.hands.right.holds !== null) wrong++;
      if (l.chainHeldBy === null) {
        if (held) released = true;
        continue;
      }
      if (l.chainHeldBy !== side || released) wrong++;
      held++;
      const s = chainContact(w, side);
      deep = Math.max(deep, s.deep);
      grip = Math.max(grip, s.grip);
      pull = Math.max(pull, l.chainPull);
      if (!closedBy && Math.max(s.thumb, s.index) < 0.001) closedBy = held;
      if (closedBy) {
        thumb = Math.max(thumb, s.thumb);
        index = Math.max(index, s.index);
      }
    }
  };
  const key = (what: MouseDo, down: boolean) => {
    mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0], down });
    tick();
  };
  const move = (nx: number, ny: number, n: number) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + (nx - x0) * i / n;
      y = y0 + (ny - y0) * i / n;
      mouse.push(w.tick, { type: "move", x, y });
      tick();
    }
  };
  const aim = (n: number) => {
    const at = mouse.screenOf(lampPlaces(w.room).handle);
    if (!at) throw Error("the handle is not on screen");
    move(at[0], at[1], n);
  };
  if (side === "left") { key("switch", true); key("switch", false); tick(20); }
  move(0.6, 0.5, 6);
  mouse.push(w.tick, { type: "down" });
  tick(); move(0.6, 0.95, 20);
  mouse.push(w.tick, { type: "up" });
  tick(6); aim(20); key("lean", true); tick(60); aim(10); tick(10);
  if (!w.room.lamp.on || held) why.push("the reach itself pulled the chain");
  mouse.push(w.tick, { type: "down" });
  tick(19);
  mouse.push(w.tick, { type: "up" });
  tick(221);
  const lamp = w.room.lamp;
  if (!(head > 0 && hands > 0) || above(under * 1000, 0.001)) why.push("the hands crossed a hand, the head or the felt");
  if (wrong || !released || held <= closedBy || lamp.chainHeldBy || w.hands.more[side].shown) why.push("the room did not give and release just its handle");
  if (above(grip, 0.0005) || above(index, 0.001) || above(thumb, 0.001)) why.push("both pads did not stay on the real handle");
  if (lamp.pulls !== pulls + 1 || lamp.on || !(pull >= timing.lamp.pullM)) why.push("not exactly one pull to turn the lamp off");
  if (moved) why.push("the pull changed the pending poker move");
  // The lamp is free to swing after the release. Return is the actual extension of its chain,
  // not the horizontal distance travelled by the lamp in the room.
  return finish("lamp chain", "lamp_chain", why, {
    seed, side, ticks: w.tick - start, ticksHeld: held, heldIn: "lamp chain", pullMm: mm(pull), pulls: lamp.pulls - pulls,
    gripErrorMm: mm(grip), indexGapMm: mm(index), pending: moved ? "changed" : "unchanged", released,
    handsClearMm: mm(hands), headClearMm: mm(head), underFeltMm: mm(under),
  }, deep, thumb, closedBy, Math.abs(lamp.chainPull));
};
