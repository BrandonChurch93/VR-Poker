// B14792: plain scripted fingers on the actual night's objects, not bench fixtures.
// "Use" here is lifting for inspection, not a claim that every item's effect works.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { HAND_SIDES, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { gripFor, genericGripFor } from "../../src/hands/grips";
import { add, dist, sub, toLocal, qMul, qConj } from "../../src/hands/math";
import { playerHands } from "../../src/hands/player-script";
import { HAND, handPoints, shownCurls } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { KINDS } from "../../src/scenes/table/kinds";
import { FAN_ID, ROWS, rowCardPose } from "../../src/scenes/table";
import { fanContact } from "../../tools/lib/grip-routes";
import { freePlaceNear, gripPointOf, reachOf } from "../../src/scenes/table/queries";
import { footprintOf, gapBetween } from "../../src/scenes/table/landing";
import { readTheList } from "../../src/sound/testing/listread";
import { THINGS, isTablesOwn } from "../../tools/lib/gate-hands";

const seed = 1987, checks = config.hands.checks;
const mm = (m: number) => Math.round(m * 1e6) / 1000;
type Night = ReturnType<typeof startNight>;
beforeAll(async () => { await readTheList(); });

// Use ordinary mouse inputs to obtain the contents before the scripted measurement.
// The game creates the item. Do not supply a hold ID, change a pose or edit inventory.
function fromBox(n: Night, kind: string) {
  const w = n.engine.world, view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from),
  });
  n.setSource(mouse);
  const step = (ticks: number) => n.engine.step(ticks);
  const button = (type: "down" | "up") => mouse.push(w.tick, { type });
  const key = (action: "switch" | "lean", down: boolean) => mouse.push(w.tick,
    { type: "key", code: mouseKeys.keys.find(k => k.do === action)!.codes[0]!, down });
  let x = 0, y = -0.2;
  function move(tx: number, ty: number, ticks: number) {
    const a = x, b = y;
    for (let i = 1; i <= ticks; i++) {
      x = a + (tx - a) * i / ticks;
      y = b + (ty - b) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
  }
  step(30);
  const beer = kind === "beer_bottle";
  const container = beer ? "beer_case" : kind === "peanut" ? "peanut_bowl" : "cigar_box";
  const box = w.things.list.find(t => t.kind === container)!;
  const top = add(box.p, [0, 0.025, 0]);
  if (beer) {
    key("switch", true); step(2); key("switch", false); step(10);
    const toward = sub(stillInputs(0, config).head.p, box.p);
    const f = 0.07 / Math.hypot(toward[0], toward[2]);
    top[0] += toward[0] * f; top[2] += toward[2] * f;
    top[1] = box.p[1] + tablePort.shape(w, box.id)!.halfHeight;
  }
  const point = (p: Vec3, ticks: number) => {
    const s = mouse.screenOf(p);
    if (!s || Math.max(Math.abs(s[0]), Math.abs(s[1])) > 1) throw Error("off screen at " + w.tick);
    move(s[0], s[1], ticks);
  };
  for (let i = 0; i < 6; i++) {
    const s = mouse.screenOf(top);
    if (!s || Math.max(Math.abs(s[0]), Math.abs(s[1])) < 0.85) break;
    const dx = Math.abs(s[0]) > 0.85 ? Math.sign(s[0]) * 0.75 : 0;
    const dy = Math.abs(s[1]) > 0.85 ? Math.sign(s[1]) * 0.5 : 0;
    move(-dx / 2 - 0.1, dy < 0 ? 0.95 : 0.9, 20);
    step(5); button("down"); step(2); move(x + dx, y + dy, 40);
    step(5); button("up"); step(20);
  }
  point(top, 24); step(10);
  if (kind !== "cigar") {
    key("lean", true); step(60); point(top, 10); step(5);
  }
  const old = new Set(w.things.list.map(t => t.id));
  button("down");
  const made = () => w.things.list.find(t => !old.has(t.id) && t.kind === kind &&
    (kind !== "cigar" || typeof t.data.made === "string"));
  for (let i = 0; i < 300 && !made()?.heldBy; i++) step(1);
  expect(made()?.heldBy, "box pickup at " + w.tick).toBeTruthy();
  if (kind !== "cigar") { key("lean", false); step(90); }
  // Aiming the peanut beside the glass at (0.20, 0.35) left it away, not on
  // the table. Use the felt target from hands.mouse-peanut for its setup only.
  step(40); point(kind === "peanut" ? [0.18, tablePort.layout(w).feltY, 0.4] :
    [beer ? -0.12 : 0.2, tablePort.layout(w).feltY, 0.35], 60);
  step(60); button("up"); step(90);
  expect(made()?.where, "mouse set-down at " + w.tick).toBe("table");
  return made()!.id;
}

function dealt(n: Night) {
  const w = n.engine.world;
  // Normal decisions and the production scripted hands through the ante. Never submit a game move.
  n.setSource(playerHands(config, tablePort, n.engine.ctx.random, { fingersOnly: true }));
  const row = () => tablePort.playerCards(w).filter(c => c.inFan && c.onFelt && c.atRest && !c.heldBy);
  while (w.tick < 120 * config.clock.tickHz && row().length !== 5) n.engine.step(1);
  expect(row(), "dealt row at " + w.tick).toHaveLength(5);
  return row().sort((a, b) => a.place - b.place)[0]!.id;
}

function inspect(core: string, side: HandSide, pull = false, open = false) {
  const kind = THINGS[core]!;
  const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world;
  const box = ["cigar", "beer_bottle", "peanut"].includes(kind);
  const prepared = box ? fromBox(n, kind) : kind === "card" ? dealt(n) : null;
  const script = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
  if (w.tick) script.at(w.tick - 1, w);
  n.setSource(script);
  n.engine.step(60);
  const player = w.things.list.filter(t => t.kind === kind && t.where === "table" &&
    (t.owner === "You" || t.id.startsWith(kind + ".You.")));
  const id = prepared ?? (kind === "glass" ? "glass.You" :
    kind === "die" ? w.things.list.find(t => t.kind === "die")?.id :
    kind === "roll" || kind === "stack" ? player.sort((a,b) => b.p[1] - a.p[1])[0]?.id : kind);
  if (!id) throw Error(JSON.stringify({ core, side, tick: w.tick, unavailable: kind }));
  const thing = () => w.things.list.find(t => t.id === id);
  const initial = thing();
  if (!initial || initial.kind !== kind || initial.where !== "table")
    throw Error(JSON.stringify({ core, side, id, tick: w.tick, unavailable: initial?.where ?? "absent" }));
  const shape = tablePort.shape(w, id)!;
  const start = w.tick, from = [...initial.p];
  const aim: [number, number] = open ? [0.065, 0.46] : kind === "cigar_cutter" ? [0.12, 0.39] :
    kind === "bottle_opener" ? [-0.12, 0.39] : [from[0]!, from[2]!];
  const table = handsBench({ real: true, seed }).table; // port for the standard measurements only
  expect(table.port).toBe(tablePort);
  const other = side === "right" ? "left" : "right";
  const cards = tablePort.playerCards(w);
  const drink = ["glass", "beer_bottle", "whiskey_bottle"].includes(kind);
  const target = footprintOf(initial).map(([x,z]): [number, number] =>
    [x - from[0]! + aim[0], z - from[2]! + aim[1]]);
  function surrounding() {
    const nearest = w.things.list.filter(t => t.where === "table" && t.id !== id)
      .map(t => ({ id: t.id, gap: mm(gapBetween(target, footprintOf(t))) }))
      .sort((a,b) => a.gap - b.gap)[0];
    return { nearest, free: freePlaceNear(w.things, id!, aim) };
  }
  const initialGap = drink ? surrounding() : undefined;
  const trace: unknown[] = [];
  let moved = false, mispick = false;
  const seat = stillInputs(0, config).head.p;
  const errors: Record<string, number> = {};
  let first: unknown;
  const bad = (key: string) => {
    errors[key] ??= w.tick;
    first ??= { key, tick: w.tick, action: script.doing()?.do, holds: w.hands[side].holds,
      wrist: [...w.hands[side].wrist.p], object: thing()?.p.slice() };
  };
  if (!isTablesOwn(shape, KINDS[kind])) bad("size");
  if (pull) {
    script.add([{ do: "take", hand: other, thing: FAN_ID }, { do: "look", hand: other },
      { do: "pull", hand: side, card: cards.find(c => c.id === id)!.place }]);
  } else script.add([{ do: "take", hand: side, thing: id }]);
  script.add([
    { do: "look", hand: side },
    { do: "wait", seconds: 1 }, { do: "put", hand: side, at: aim }, { do: "rest", hand: side },
  ]);
  if (pull) script.add([{ do: "put", hand: other, at: [...ROWS.You.at] }, { do: "rest", hand: other }]);
  let fanHeld = 0, fanBlend = 0, fanDeep = -Infinity, fanThumb = 0, fanRead = 0;
  let firstOff = -1, firstRest = -1, releaseError = -1, firstLong = -1;
  let grab = -1, release = -1, held = 0, blend = 0, full = 0, looked = 0, settling = 0;
  let deep = -Infinity, thumb = 0, under = -Infinity, head = Infinity, hands = Infinity, arm = 0;
  let closest = Infinity, near = "", farAt = -1, lift = 0;
  const grips = new Set<string>();
  while (w.tick - start < 3000) {
    if (script.idle() && ++settling > 180) break;
    n.engine.step(1);
    if (script.skipped.length) bad("skipped");
    const gaps = clearances(w), h = w.hands[side], more = moreOf(w)[side];
    if (kind === "ranking_card" && !mispick) {
      const card = thing()!, house = w.things.list.find(t => t.kind === "house_card")!;
      const pushed = Math.hypot(card.p[0]-from[0]!, card.p[2]-from[2]!);
      if ((!moved && pushed > 0.000001) || h.holds) {
        const grip = gripPointOf(h.wrist);
        trace.push({ tick: w.tick, holds: h.holds, grip, ranking: [...card.p], house: [...house.p],
          pushed: mm(pushed), toRank: mm(reachOf(card, grip)), toHouse: mm(reachOf(house, grip)) });
        moved = true;
        mispick = !!h.holds;
      }
    }
    hands = Math.min(hands, gaps.hands);
    head = Math.min(head, gaps.head);
    under = Math.max(under, underFelt(w, table));
    if (!(gaps.hands > 0)) bad("hands");
    if (!(gaps.head > 0)) bad("head");
    if (!(under * 1000 <= 0.001)) bad("felt");
    const f = w.hands[other], step = script.doing();
    if (pull && f.holds === FAN_ID) {
      const fanShape = tablePort.shape(w, FAN_ID);
      if (!fanShape || gripFor(other, fanShape).core !== "card fan") bad("fanGrip");
      const bodies = w.things.list.filter(t => t.heldBy === other && cards.some(c => c.id === t.id));
      if (bodies.length !== 4 && bodies.length !== 5) bad("fanCount");
      const contact = fanContact(other, shownCurls(f.pinch, f.curl), bodies.map(t =>
        ({ p: toLocal(f.wrist, t.p), q: qMul(qConj(f.wrist.q), t.q) })));
      fanHeld++;
      fanDeep = Math.max(fanDeep, contact.deepest);
      if (f.gripBlend === 1) {
        fanRead++;
        fanThumb = Math.max(fanThumb, contact.thumb, thumbFromSeat(w, other, table) ?? Infinity);
      } else fanBlend = fanHeld;
      if (fanBlend > Math.round(checks.blendInSeconds * config.clock.tickHz)) bad("fanBlend");
      if (!(fanDeep * 1000 <= checks.skinDeepMm)) bad("fanSkin");
      if (!(fanThumb * 1000 <= checks.thumbSeatMm)) bad("fanThumb");
    } else if (pull && fanHeld && release < 0) bad("fanLost");
    for (const s of HAND_SIDES) {
      const hand = w.hands[s];
      if (!hand.tracked) bad("untracked");
      const expectedId = s === side ? id : pull ? FAN_ID : null;
      if (hand.holds !== null && hand.holds !== expectedId) bad("wrong:" + hand.holds);
      const reach = dist(hand.wrist.p, add(shoulderOf(s), sub(w.hands.head.p, seat)));
      if (reach > arm) { arm = reach; farAt = w.tick; }
      if (firstLong < 0 && reach > SLEEVE.upperArmM + SLEEVE.forearmM + 0.002) firstLong = w.tick;
      const points = handPoints(s, hand.wrist, hand.pinch, hand.curl, moreOf(w)[s].around ?? 0);
      for (const t of w.things.list) {
        if (t.where !== "table" || (t.id === id && s === side)) continue;
        const check = (p: Vec3, radius: number) => {
          const gap = reachOf(t, p) - radius;
          if (gap < closest) { closest = gap; near = s + ":" + t.id + "@" + w.tick; }
          if (gap < 0) bad("other:" + s + ":" + t.id);
        };
        check(points.wrist, HAND.wristRadius);
        for (const p of points.knuckles) check(p, HAND.knuckleRadius);
        for (const p of points.tips) check(p, HAND.tipRadius);
      }
    }
    if (h.holds !== id) {
      if (grab >= 0 && release < 0) {
        release = w.tick;
        if (step?.do !== "put" || step.hand !== side) bad("earlyRelease");
      }
      if (step?.do === "look" && step.hand === side) bad("emptyLook");
      const t = thing();
      if (release >= 0 && t) {
        const gap = Math.hypot(t.p[0] - aim[0], t.p[2] - aim[1]);
        if (drink && (w.tick - release <= 8 || (firstOff < 0 && gap * 1000 > checks.returnToleranceMm) ||
          (firstRest < 0 && t.asleep && t.where === "table"))) {
          trace.push({ tick: w.tick, p: [...t.p], v: [...t.v], gap: mm(gap), where: t.where, asleep: t.asleep,
            grip: gripPointOf(h.wrist), by: [t.data.byX, t.data.byZ], letGo: !!t.data.letGo,
            neighbors: w.tick === release ? surrounding() : undefined,
            events: w.things.happened.filter(e => e.id === t.id || e.on === t.id).map(e => [e.what, e.id, e.on]) });
        }
        if (release === w.tick) releaseError = mm(gap);
        if (firstOff < 0 && gap * 1000 > checks.returnToleranceMm) firstOff = w.tick;
        if (firstRest < 0 && t.asleep && t.where === "table") firstRest = w.tick;
      }
      continue;
    }
    if (release >= 0) bad("regrab");
    if (grab < 0) grab = w.tick;
    held++;
    if (step?.do === "look" && step.hand === side) looked++;
    const actual = thing(), sh = tablePort.shape(w, id);
    if (!sh || !actual || actual.heldBy !== side || actual.kind !== kind) { bad("ownership"); continue; }
    lift = Math.max(lift, actual.p[1] - from[1]!);
    const g = gripFor(side, sh);
    const used = g.core && g.around && !more.wrapped ? genericGripFor(side, sh) : g;
    grips.add(used.core ?? used.name);
    if (used.core !== core) bad("fallback");
    if (h.gripBlend < 1) blend = w.tick - grab + 1;
    if (blend > Math.round(checks.blendInSeconds * config.clock.tickHz)) bad("blend");
    deep = Math.max(deep, skinDepth(w, side, table));
    if (!(deep * 1000 <= checks.skinDeepMm)) bad("skin");
    const d = thumbFromSeat(w, side, table);
    if (d !== null) { full++; thumb = Math.max(thumb, d); }
    if (!(thumb * 1000 <= checks.thumbSeatMm)) bad("thumb");
  }
  const end = thing();
  const rest = end ? Math.hypot(end.p[0] - aim[0], end.p[2] - aim[1]) : Infinity;
  const lag = moreOf(w)[side].lag;
  if (!script.idle() || settling <= 180) bad("unfinished");
  if (!looked || !full || held <= 30 || lift <= 0 || grips.size !== 1) bad("hold");
  if (release <= grab || !end?.asleep || end.where !== "table" || end.heldBy !== null) bad("rest");
  if (!(rest * 1000 <= checks.returnToleranceMm)) bad("return");
  if (!(lag * 1000 <= checks.returnToleranceMm)) bad("lag");
  if (pull) {
    if (!fanRead || fanHeld <= 30 || fanned() !== 5) bad("fanReturn");
    if (moreOf(w)[other].lag * 1000 > checks.returnToleranceMm) bad("fanLag");
  }
  function fanned() {
    return cards.filter(c => {
      const t = w.things.list.find(o => o.id === c.id);
      return t?.asleep && t.where === "table" && !t.heldBy &&
        dist(t.p, rowCardPose("You", c.place, false).p) * 1000 <= checks.returnToleranceMm;
    }).length;
  }
  console.log("NIGHT", JSON.stringify({ core, side, id, source: "scripted:fingersOnly",
    fan: pull ? { fanHeld, fanBlend, fanRead, deep: mm(fanDeep), thumb: mm(fanThumb), back: fanned() } : undefined,
    firstOff, firstRest, releaseError, firstLong, open, initialGap, trace,
    setup: box ? "mouse" : kind === "card" ? "playerHands" : "seat", start, stop: w.tick, from, aim, grab, release,
    held, looked, full, blend, grips: [...grips], lift: mm(lift), hands: mm(hands), head: mm(head),
    deep: mm(deep), thumb: mm(thumb), under: mm(under), closest: mm(closest), near,
    arm: mm(arm), farAt, armLength: mm(SLEEVE.upperArmM + SLEEVE.forearmM),
    where: end?.where, asleep: end?.asleep, rest: mm(rest), lag: mm(lag), skipped: script.skipped, errors, first }));
  expect(errors).toEqual({});
}

for (const side of HAND_SIDES) {
  it.each(["whiskey glass", "whiskey bottle"])("open felt %s " + side, core => inspect(core, side, false, true));
  it("mouse ranking centre " + side, () => {
    const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
    const w = n.engine.world, mouse = mouseHands(config, tablePort);
    n.setSource(mouse);
    n.engine.step(60);
    const card = w.things.list.find(t => t.kind === "ranking_card")!;
    const house = w.things.list.find(t => t.kind === "house_card")!;
    const center: Vec3 = [...card.p], screen = mouse.screenOf(center)!;
    expect(Math.max(Math.abs(screen[0]), Math.abs(screen[1]))).toBeLessThan(1);
    const toHouse = mm(reachOf(house, center));
    const gap = mm(gapBetween(footprintOf(card), footprintOf(house)));
    for (let i = 1; i <= 20; i++) {
      mouse.push(w.tick, { type: "move", x: screen[0] * i / 20, y: -0.2 + (screen[1]+0.2) * i / 20 });
      n.engine.step(1);
    }
    n.engine.step(20);
    if (side === "left") for (const down of [true, false]) {
      mouse.push(w.tick, { type: "key", code: "Tab", down });
      n.engine.step(1);
    }
    n.engine.step(6);
    const press = w.tick + 1;
    mouse.push(w.tick, { type: "down" });
    let took = -1, pushed = 0;
    for (let i = 0; i < 60; i++) {
      n.engine.step(1);
      if (w.hands[side].holds === card.id && took < 0) took = w.tick;
      if (took < 0) pushed = Math.max(pushed, dist(card.p, center));
    }
    console.log("CENTRE", JSON.stringify({ side, center, screen, gap, toHouse, press, took, pushed: mm(pushed),
      result: w.hands[side].holds, other: w.hands[side === "left" ? "right" : "left"].holds }));
    expect(toHouse).toBeGreaterThan(0);
    expect(w.hands[side].holds).toBe(card.id);
    expect(w.hands[side === "left" ? "right" : "left"].holds).toBeNull();
    expect(pushed * 1000).toBeLessThanOrEqual(1);
  });
  it("pull from held fan " + side, () => inspect("single card", side, true));
  it.each(["house card", "cigar cutter", "cigar"])("night %s " + side, core => inspect(core, side));
  it.each(["single card", "banded stack", "roll", "car keys", "whiskey glass", "whiskey bottle",
    "beer bottle", "bottle opener", "lighter", "peanut", "dice", "ranking card"])(
      "more %s " + side, core => inspect(core, side));
}
