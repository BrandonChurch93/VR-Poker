import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, qAngle, qConj, rot, sub } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import { mouthPointOf } from "../../src/scenes/table/pour";
import trace from "../fixtures/bought-glass-mouse.json";

// Read the directed near-rim stream independently at one millisecond intervals.
// This is a geometric check on the hand, not evidence of a shop response.
for (const paid of [false, true]) for (const mode of ["aim", "away", "seated", "rail"] as const) {
  if (!paid && mode === "rail") continue;
  const id = paid ? "bought.1" : "glass.You";
  const side = paid ? "left" : "right", man = paid ? "Vince" : "Donnie";
  it(id + " " + side + " " + man + " " + mode, () => {
    const n = startNight({ preset: "night.later", seed: 1987, autoplay: false });
    const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
    const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
    n.setSource(mouse);
    const send = (ev: MouseEvent) => mouse.push(w.tick, ev);
    const key = (code: string, down: boolean) => send({ type: "key", code, down });
    const glass = () => w.things.list.find(t => t.id === id)!;
    const point = (p: Vec3) => {
      const xy = mouse.screenOf(p);
      if (!xy || Math.abs(xy[0]) > 1 || Math.abs(xy[1]) > 1) return false;
      send({ type: "move", x: xy[0], y: xy[1] });
      return true;
    };
    if (paid) {
      // Real card, purchase and grip, stopping before the old fixture's lay-down.
      const input = trace as { tick: number; ev: MouseEvent }[];
      let j = 0;
      while (w.tick < 2960) {
        while (input[j]?.tick === w.tick) send(input[j++]!.ev);
        n.engine.step(1);
      }
      expect(w.shop.bought.some(t => t.uid === id && t.item === "glass")).toBe(true);
    } else {
      n.engine.step(180);
      expect(point(glass().p)).toBe(true);
      n.engine.step(30);
      send({ type: "down" });
      n.engine.step(120);
    }
    expect(w.hands[side].holds).toBe(id);
    const head = () => w.men[man].headDrawn!;
    const aim = () => point(mode === "away" ? [0, 0.74, 0.12] : mode === "rail" ? [-.56, .74, 0] : head().p);
    const initial = Number(glass().data.fill);
    expect(initial).toBeGreaterThan(0);
    const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    let wrist = structuredClone(w.hands[side].wrist);
    let arm = 0, step = 0, angle = 0, seen = 0, hits = 0, spills = 0, best = Infinity;
    const advance = (ticks: number, follow = false) => {
      for (let i = 0; i < ticks; i++) {
        if (follow && aim()) seen++;
        const before = Number(glass().data.fill);
        n.engine.step(1);
        const hand = w.hands[side], t = glass();
        expect(hand.holds).toBe(id);
        const S = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
        arm = Math.max(arm, dist(hand.wrist.p, S));
        step = Math.max(step, dist(wrist.p, hand.wrist.p));
        angle = Math.max(angle, qAngle(wrist.q, hand.wrist.q));
        wrist = structuredClone(hand.wrist);
        if (!(Number(t.data.fill) < before)) continue;
        const h = head(), a = rot(t.q, [0, 1, 0]), m = mouthPointOf(t);
        const d = sub(m, h.p), dot = -d[0]*a[0]-d[2]*a[2];
        const speed = Math.sqrt(2*9.81*kindOf(t.kind).size[1]);
        let miss = Infinity;
        for (let k = 0; k <= 150; k++) {
          const s = k / 1000, r = speed*s;
          if (r*Math.hypot(a[0], a[2]) > .22) break;
          const local = rot(qConj(h.q), [d[0]+a[0]*r, d[1]+Math.min(0,a[1])*r-4.905*s*s, d[2]+a[2]*r]);
          miss = Math.min(miss, Math.hypot(...local.map((x,j) => x/h.halfM[j])));
        }
        if (dot > 0 && miss < 1) hits++;
        if (spills++ === 0 || miss < best*.85) console.log(JSON.stringify({id, mode, tick:w.tick, S, head:h.p, wrist:wrist.p, q:t.q, a, d, dot, miss}));
        best = Math.min(best, miss);
      }
    };
    if (mode === "rail") send({ type: "wheel", dy: -900 });
    expect(aim()).toBe(true);
    advance(36, true);
    if (mode !== "seated") key("KeyE", true);
    advance(90, true);
    expect(Number(glass().data.fill)).toBe(initial);
    key("KeyT", true);
    advance(60, true);
    key("KeyT", false);
    advance(40, true);
    if (mode !== "seated") key("KeyE", false);
    advance(90);
    console.log(JSON.stringify({id, mode, seen, arm, step, angle, hits, spills, best}));
    expect(arm).toBeLessThanOrEqual(.560);
    expect(step).toBeLessThanOrEqual(.055);
    expect(spills).toBeGreaterThan(0);
    expect(hits > 0).toBe(mode === "aim");
  }, 120000);
}
