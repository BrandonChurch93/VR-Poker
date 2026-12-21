import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { fingerDepthInPadded, fingerDepthInRound, gripFor } from "../../src/hands/grips";
import { qConj, qMul, sub, toLocal } from "../../src/hands/math";
import { shownCurls } from "../../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { boughtUidOf } from "../../src/shop/things";

// Mouse sequence: tests/hands.mouse-flame.test.ts, Donnie (no reposition).
// No world writes. Follow both specific purchases, not the table's own lighter.
it("checks both grips and the other hand's prop through a live mouse fire spray", () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world;
  const view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(view.aim, view.from),
  });
  let n = 0, order = "";
  night.setSource({ name: mouse.name, at(tick, world) {
    const input = mouse.at(tick, world);
    if (n++ === 30) input.presses.push("shop.buy:lighter");
    if (order) input.presses.push("shop.buy:" + order);
    order = "";
    return input;
  } });

  const checks = config.hands.checks;
  const blend = Math.round(checks.blendInSeconds * config.clock.tickHz);
  // These two bench readers only consume .port.shape (bench.ts:43–62).
  const live = { port: tablePort } as Parameters<typeof skinDepth>[2];
  const metrics: Record<string, { count: number; worstMm: number; tick: number; phase: string; over: number; first?: number }> = {};
  const unknown = new Set<string>();
  let phase = "serve", observed = 0, start = -1, paired = 0, burning = 0;
  const measure = (key: string, metres: number, limitMm: number) => {
    if (!Number.isFinite(metres)) { unknown.add(key + " nonfinite @" + w.tick); return; }
    const mm = metres * 1000;
    const row = metrics[key] ??= { count: 0, worstMm: -Infinity, tick: -1, phase, over: 0 };
    row.count++;
    if (mm > row.worstMm) Object.assign(row, { worstMm: mm, tick: w.tick, phase });
    if (mm > limitMm + 1e-7) { row.over++; row.first ??= w.tick; }
  };
  const slot = (kind: string, side: HandSide) => ({
    kind, side, id: "", uid: "", grab: -1, release: -1, held: 0, closed: 0, blending: 0,
    grips: new Set<string>(),
  });
  const lighter = slot("lighter", "right"), can = slot("hairspray", "left");
  const pair = [lighter, can];
  const thing = (s: typeof can) => w.things.list.find(t => t.id === s.id);
  const read = () => {
    observed++;
    const gaps = clearances(w);
    measure("hands penetration", -gaps.hands, 0);
    measure("head penetration", -gaps.head, 0);
    const felt = underFelt(w, live);
    if (felt !== -Infinity) measure("felt", felt, 0);
    const both = pair.every(s => s.id && w.hands[s.side].holds === s.id);
    if (both) paired++;
    if (phase === "fire" && both && w.shop.lighterLit) burning++;
    for (const s of pair) {
      if (!s.id) continue;
      const h = w.hands[s.side], m = moreOf(w)[s.side];
      const held = h.holds === s.id;
      if (held) {
        if (s.grab < 0) s.grab = w.tick;
        s.held++;
        if (h.gripBlend < 1) s.blending = w.tick - s.grab + 1;
        else s.closed++;
      } else if (s.grab >= 0 && s.release < 0) s.release = w.tick;
      const t = thing(s), shape = tablePort.shape(w, s.id);
      if (!t || !shape || t.where === "away" || t.kind !== s.kind || boughtUidOf(t) !== s.uid) {
        unknown.add(s.kind + " source " + phase); continue;
      }
      if (held !== (t.heldBy === s.side)) unknown.add(s.kind + " owner " + phase);
      if (held) {
        s.grips.add(gripFor(s.side, shape).core ?? h.grip ?? "none");
        if (!m.thingInHand) unknown.add(s.kind + " missing pose " + phase);
        else {
          measure(s.kind + " own", skinDepth(w, s.side, live), checks.skinDeepMm);
          const thumb = thumbFromSeat(w, s.side, live);
          if (thumb !== null) measure(s.kind + " thumb", thumb, checks.thumbSeatMm);
          else if (h.gripBlend === 1) unknown.add(s.kind + " missing seat " + phase);
        }
      }
      // Transform the actual table pose into the OTHER wrist frame. Padded
      // depth uses around=0; never substitute it silently on a wrapped thumb.
      const other = s === lighter ? can.side : lighter.side;
      const hand = w.hands[other], around = moreOf(w)[other].around ?? 0;
      const local = { p: toLocal(hand.wrist, t.p), q: qMul(qConj(hand.wrist.q), t.q) };
      if (s === lighter && around !== 0) { unknown.add("wrapped opposite thumb " + phase); continue; }
      const depths = shownCurls(hand.pinch, hand.curl).map((curl, f) => s === lighter
        ? fingerDepthInPadded(other, f, curl, local, shape)
        : fingerDepthInRound(other, f, curl, local, shape.radius, shape.halfHeight, around));
      const name = other + " vs " + s.kind;
      measure(name, Math.max(...depths), 0);
      if (both) measure(name + " paired", Math.max(...depths), 0);
      if (phase === "fire") measure(name + " fire", Math.max(...depths), 0);
    }
  };
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      if (n >= 6000) throw new Error("6000 tick bound: " + phase);
      night.engine.step(1);
      if (start >= 0) read();
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(w.tick, {
    type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down,
  });
  const button = (type: "up" | "down") => mouse.push(w.tick, { type });
  const tab = () => { key("switch", true); step(2); key("switch", false); step(10); };
  let x = 0, y = -0.2;
  const point = (p: Vec3, ticks: number) => {
    const end = mouse.screenOf(p);
    if (!end || Math.max(Math.abs(end[0]), Math.abs(end[1])) > 1) return false;
    const a = x, b = y;
    for (let i = 1; i <= ticks; i++) {
      x = a + ((end[0] - a) * i) / ticks; y = b + ((end[1] - b) * i) / ticks;
      mouse.push(w.tick, { type: "move", x, y }); step(1);
    }
    return true;
  };
  const serve = (s: typeof can) => {
    for (let i = 0; i < 2400; i++) {
      step(1);
      const t = w.things.list.find(t => t.kind === s.kind && boughtUidOf(t) && t.asleep);
      if (t) { s.id = t.id; s.uid = boughtUidOf(t)!; return; }
    }
    throw new Error("no serve: " + s.kind);
  };
  const take = (s: typeof can) => {
    phase = "reach " + s.kind;
    point(thing(s)!.p, 24); step(10); key("lean", true); step(60);
    point(thing(s)!.p, 18); step(10); point(thing(s)!.p, 6); step(10);
    button("down");
    for (let i = 0; i < 120 && s.grab < 0; i++) step(1);
    expect(w.hands[s.side].holds).toBe(s.id);
    key("lean", false); step(90);
  };
  serve(lighter); start = w.tick; step(120); take(lighter);
  phase = "light"; point([0.15, 0.85, 0.4], 20); step(20);
  key("tip", true); step(20); key("tip", false); step(40);
  phase = "serve can"; order = "hairspray"; serve(can);
  tab(); button("up"); step(2); take(can);
  phase = "aim"; expect(point(w.men.Donnie!.headDrawn!.p, 20)).toBe(true); step(40);
  const before = night.set.shop.dispatchedEvents().length;
  phase = "fire"; key("tip", true); step(20);
  phase = "after fire"; key("tip", false); step(30);
  const events = night.set.shop.dispatchedEvents().slice(before).map(d => d.event);
  phase = "drop can"; button("up"); step(40);
  phase = "drop lighter"; tab(); button("up"); step(2); button("down"); step(10); button("up");
  phase = "settle"; step(180);
  console.log(JSON.stringify({ start, end: w.tick, observed, paired, burning, events, blend,
    pair: pair.map(s => ({ ...s, grips: [...s.grips], where: thing(s)?.where, asleep: thing(s)?.asleep })),
    metrics, unknown: [...unknown] }));
  expect(observed).toBe(w.tick - start);
  expect(events).toContain("use.hairspray.fire.donnie");
  expect(burning).toBe(20);
  expect(lighter.uid).not.toBe(can.uid);
  expect([...unknown]).toEqual([]);
  for (const s of pair) {
    expect(s.held).toBeGreaterThan(30);
    expect(s.release).toBe(s.grab + s.held);
    expect(s.blending).toBeLessThanOrEqual(blend);
    expect(metrics[s.kind + " own"].count).toBe(s.held);
    expect(metrics[s.kind + " thumb"].count).toBe(s.closed);
    expect([...s.grips]).toEqual([s === lighter ? "lighter" : "fist"]);
  }
  for (const key of ["left vs lighter", "right vs hairspray"]) {
    expect(metrics[key + " paired"].count).toBe(paired);
    expect(metrics[key + " fire"].count).toBe(20);
  }
  expect(Object.entries(metrics).filter(([, row]) => row.over)).toEqual([]);
}, 120_000);
