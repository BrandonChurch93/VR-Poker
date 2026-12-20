// B14817. The room moves the upper end of the cord even while it is held.
// Compare the handle and the grip in the SAME completed world, not at take.
import { createHash } from "node:crypto";
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Pose, type Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { chainGripFor, fingerDepthInPadded, LAMP_CHAIN_HANDLE, outsideLathe, PAD_GRIPS } from "../../src/hands/grips";
import { add, dist, qConj, rot, sub, toLocal } from "../../src/hands/math";
import { HAND, fingerChain, thumbChain } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { lampPlaces } from "../../src/scenes/room/room";
import { cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const hz = config.clock.tickHz;
const blend = Math.round(config.hands.checks.blendInSeconds * hz);
const stroke = () => ({
  take: -1, toggle: -1, release: -1, held: 0, closed: 0, mm: 0, error: 0, depth: 0, open: 0,
  thumbMin: Infinity, indexMin: Infinity, shown: 0, catchDepth: 0, catchAt: -1, outside: [] as number[],
});

for (const side of HAND_SIDES) it(side + ": grip follows the second swing, then both hands are free to pay", () => {
  const night = startNight({ seed: 1987, preset: "night.later", mode: "live", autoplay: false, byHands: true });
  const engine = night.engine, w = engine.world, seat: Vec3 = [...w.hands.head.p];
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  night.setSource(mouse);
  const strokes = [stroke(), stroke()], stack = "stack.You.14";
  const previous = HAND_SIDES.map(s => builtHandPose(w, s).wrist.p);
  const clicks: number[] = [], releases: number[] = [], toggles: number[] = [], paid: number[] = [], actions: string[] = [];
  const raw = createHash("sha256"), lamp = createHash("sha256"), trace: unknown[] = [];
  let pending = "", ante = false, paying = false, paidAt = -1, x = 0, y = -.2;
  let active: ReturnType<typeof stroke> | undefined;
  let head = Infinity, hands = Infinity, under = 0, arm = 0, jump = 0;

  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, was = w.room.lamp.chainHeldBy, pulls = w.room.lamp.pulls;
      engine.step(1);
      const l = w.room.lamp, h = w.hands, gaps = clearances(w);
      raw.update(JSON.stringify([engine.lastInputs, ...HAND_SIDES.map(s => {
        const m = h.more[s];
        return [m.real, m.v, m.w, m.chain, h[s].curl, h[s].pinch, h[s].holds, h[s].tracked];
      })]));
      lamp.update(JSON.stringify(l));
      if (h.autoplay || h.presses.length || engine.lastInputs!.presses.length || cardStateOfWorld(w, config).open ||
          w.shop.orders.length || w.shop.bought.length || w.shop.serve) throw Error("non-manual action or shop visit " + tick);
      if (pending && !paying && JSON.stringify(w.game.pending) !== pending) throw Error("lost ante " + tick);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error("move refused");
        if (e.kind === "ante_paid" && e.seat === "You") { paid.push(e.dollars); paidAt = w.tick; }
      }
      for (const m of h.moves) actions.push(m.do === "thing" ? m.name : m.do);
      for (const e of w.sound.events) if (e.tick === tick && e.action === "play") {
        if (e.id === "lamp.chain") clicks.push(tick);
        if (e.id === "lamp.swing") releases.push(tick);
      }
      head = Math.min(head, gaps.head); hands = Math.min(hands, gaps.hands);
      under = Math.max(under, underFelt(w, { port: tablePort }));
      HAND_SIDES.forEach((s, j) => {
        const a = h[s], m = h.more[s], drawn = builtHandPose(w, s).wrist;
        if (!a.tracked || m.awaitingOpen || m.recoveryStep || m.recovering ||
            (a.holds !== null && !(ante && s === "left" && a.holds === stack))) throw Error("tracking or hold " + tick);
        const shoulder = add(shoulderOf(s, config), sub(h.head.p, seat));
        arm = Math.max(arm, dist(shoulder, a.wrist.p), dist(shoulder, drawn.p));
        jump = Math.max(jump, dist(previous[j]!, drawn.p));
        previous[j] = drawn.p;
      });
      if (l.on !== (l.pulls % 2 === 0)) throw Error("unexpected switch state");
      if (l.pulls !== pulls) {
        if (!active || active.toggle >= 0 || l.chainHeldBy !== side || l.changedAt !== tick ||
            l.chainPull < .04 || l.chainArmed) throw Error("extra or unsupported pull");
        toggles.push(tick); active.toggle = w.tick;
      }
      if (l.chainHeldBy === null) {
        if (h.more[side].chain || l.chainPull !== 0 || !l.chainArmed) throw Error("stale grip " + tick);
        if (was === side && active) active.release = w.tick;
        continue;
      }
      const a = h[side], m = h.more[side], handle = lampPlaces(w.room).handle;
      if (!active || active.release >= 0 || l.chainHeldBy !== side || !m.chain || a.holds !== null)
        throw Error("unexpected chain owner " + tick);
      if (active.take < 0) active.take = w.tick;
      active.held++;
      active.mm = Math.max(active.mm, l.chainPull * 1000);
      // The room reads the raw stroke. Following a swing must not manufacture extra travel.
      const travel = Math.max(0, Math.min(.08, m.chain.realY - m.real.p[1]));
      if (Math.abs(l.chainPull - travel) > 1e-6) throw Error("stroke from swing " + tick);
      const contact = (wrist: Pose) => {
        const thing = { p: toLocal(wrist, handle), q: qConj(wrist.q) };
        const pad = (p: Vec3) => {
          const d = rot(wrist.q, sub(p, thing.p));
          return outsideLathe(PAD_GRIPS.lamp_chain!.lathe!, Math.hypot(d[0], d[2]), d[1]) - HAND.tipRadius;
        };
        return {
          error: dist(thing.p, chainGripFor(side).thingInHand.p),
          depth: Math.max(...a.curl.map((c, f) => fingerDepthInPadded(side, f, c, thing, LAMP_CHAIN_HANDLE))),
          thumb: pad(thumbChain(side, a.curl[0])[3]!), index: pad(fingerChain(side, 1, a.curl[1])[3]!),
        };
      };
      const grip = contact(a.wrist), built = contact(builtHandPose(w, side).wrist);
      if (grip.error >= .0005) active.outside.push(w.tick);
      active.error = Math.max(active.error, grip.error);
      active.depth = Math.max(active.depth, grip.depth);
      active.thumbMin = Math.min(active.thumbMin, grip.thumb);
      active.indexMin = Math.min(active.indexMin, grip.index);
      const off = Math.max(grip.thumb, grip.index);
      if (!active.closed && off < .001) active.closed = active.held;
      if (active.closed) active.open = Math.max(active.open, off);
      // Independent measurement: the shown wrist interpolates over the blend;
      // its transient depth is not the room wrist's grip-position error.
      if (m.shown) {
        active.shown++;
        if (built.depth > active.catchDepth) { active.catchDepth = built.depth; active.catchAt = w.tick; }
      }
      trace.push({ tick: w.tick, grip, built, shown: !!m.shown, handle, wrist: a.wrist.p, raw: m.real.p, pull: l.chainPull });
    }
  };
  const key = (code: string, down: boolean) => { mouse.push(w.tick, { type: "key", code, down }); step(1); };
  const tab = () => { key("Tab", true); key("Tab", false); step(20); };
  const point = (p: Vec3, count: number) => {
    const q = mouse.screenOf(p), a = x, b = y;
    if (!q || q.some(v => Math.abs(v) > 1)) throw Error("off screen");
    for (let i = 1; i <= count; i++) {
      x = a + (q[0] - a) * i / count; y = b + (q[1] - b) * i / count;
      mouse.push(w.tick, { type: "move", x, y }); step(1);
    }
  };
  while (w.game.pending?.actor !== "You" && w.tick < 4800) step(1);
  expect(w.game.pending?.what).toBe("ante");
  pending = JSON.stringify(w.game.pending);
  if (side === "left") tab();
  expect(w.room.lamp.level).toBe(1);
  for (const [i, one] of strokes.entries()) {
    point(lampPlaces(w.room).handle, 20); key("KeyE", true); step(60);
    point(lampPlaces(w.room).handle, 10); step(10);
    active = one;
    mouse.push(w.tick, { type: "down" }); step(20);
    mouse.push(w.tick, { type: "up" }); step(221);
    active = undefined;
    expect(w.room.lamp.pulls).toBe(i + 1);
    expect(w.room.lamp.level).toBe(i);
    expect(w.room.lamp.on).toBe(i === 1);
    expect(w.room.lamp.chainHeldBy).toBeNull();
    key("KeyE", false); step(2 * hz);
    expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-6);
  }
  if (side === "right") tab();
  ante = true;
  const felt = tablePort.layout(w).feltY;
  point(tablePort.shape(w, stack)!.p, 28); step(18);
  mouse.push(w.tick, { type: "down" }); step(90);
  expect(w.hands.left.holds).toBe(stack);
  point([.115, felt, .19], 28); step(18); point([-.04, felt, .09], 28); step(18);
  paying = true; mouse.push(w.tick, { type: "up" }); step(360);
  console.log("CONTACT", JSON.stringify({ side, strokes, toggles, clicks, releases, actions, paid, paidAt,
    stop: w.tick, arm, jump, head, hands, under, raw: raw.digest("hex"), lamp: lamp.digest("hex") }));
  console.log("HELD", side, JSON.stringify(trace));
  expect(clicks).toEqual(toggles);
  expect(clicks).toHaveLength(2);
  expect(releases).toEqual(strokes.map(b => b.release - 1));
  expect(actions).toEqual(["lamp.reach", "lamp.out", "lamp.reach", "lamp.on", "push_stacks"]);
  expect(paid).toEqual([10]);
  expect(w.hands.left.holds ?? w.hands.right.holds).toBeNull();
  expect(w.room.lamp.level).toBe(1);
  expect(head).toBeGreaterThan(0); expect(hands).toBeGreaterThan(0); expect(under).toBeLessThanOrEqual(1e-6);
  expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
  expect(jump).toBeLessThanOrEqual(handsTuning.catchUpMetresPerSecond / hz + 1e-6);
  for (const b of strokes) {
    expect(b.take > 0 && b.take < b.toggle && b.toggle < b.release).toBe(true);
    expect(b.held).toBeGreaterThan(10);
    expect(Math.abs(b.mm - 55)).toBeLessThan(.001);
    expect(b.closed).toBeGreaterThan(0); expect(b.closed).toBeLessThanOrEqual(blend);
    expect(b.open).toBeLessThan(.001);
    expect(b.depth).toBeLessThan(.0005);
    expect(Math.min(b.thumbMin, b.indexMin)).toBeGreaterThan(-.0005);
    expect(b.error, "held grip, metres").toBeLessThan(.0005);
  }
}, 25_000);
