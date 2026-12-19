// Same inputs as the busy hand in hands.mouse-press. Do not count a shoulder
// pulled out of its socket as arm length, or a cancelled press as a stake.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { add, dist, qAngle, rot } from "../src/hands/math";
import { clearances, underFelt } from "../src/hands/bench";
import { headLean, shoulderOf, shoulderFor, SLEEVE } from "../src/hands/sleeve";
import { BOUND, HOVER, mouseHands, mouseKeys, MOUSE_LEAN } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moreOf } from "../src/hands/system";
import { cardsFault } from "../tools/lib/gate-night";

const hz = config.clock.tickHz;
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const tab = mouseKeys.keys.find(k => k.do === "switch")!.codes[0]!;

for (const handoff of [true, false]) it.each(["release", "cancel lean", "cancel reach", "early up", "cancel carry", "watch interrupt"])(
  (handoff ? "stack lean" : "seated retry") + ": own stack in the nearer hand, keys with the other: %s", mode => {
    const flags = [HOVER.onArm, BOUND.on] as const;
    HOVER.onArm = true;
    BOUND.on = false;
    try {
      const engine = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
      const w = engine.world, mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      let x = 0, y = -0.2, stack = "", press = Infinity, first = -1, released = -1;
      let maxReach = 0, maxDrawn = 0, speed = 0, leanSpeed = 0, separation = 0, lean = 0, gaps = Infinity;
      let under = 0, turn = 0, counted = 0, held = 0;
      let initial: [number, number, number] = [0, 0, 0];
      const step = (n: number) => {
        for (let i = 0; i < n; ++i) {
          const before = { left: w.hands.left.wrist, right: w.hands.right.wrist };
          const oldHead = w.hands.head.p;
          const oldQ = w.hands.head.q;
          engine.step(1);
          const fault = cardsFault(w);
          if (fault || w.things.list.filter(t => t.kind === "card").length !== 52 ||
              w.game.view?.totalDollars !== 800 || w.hands.moves.some(m => m.do === "stake_keys"))
            throw Error(`tick ${w.tick}: ${fault ?? "card, money or stake invariant"}`);
          counted++;
          if (w.tick < press) continue;
          if (w.hands.left.holds !== stack) throw Error(`lost stack at ${w.tick}`);
          const offset = headLean(w) ?? [0, 0, 0];
          if (oldQ.some((v, k) => v !== w.hands.head.q[k])) throw Error(`view turn at ${w.tick}`);
          if (w.tick <= press + Math.round(0.1 * hz) && (handoff ? dist(offset, initial) : Math.hypot(...offset)) > 1e-6)
            throw Error(`lean before dwell at ${w.tick}`);
          lean = Math.max(lean, Math.hypot(...offset));
          leanSpeed = Math.max(leanSpeed, dist(oldHead, w.hands.head.p) * hz);
          for (const side of ["left", "right"] as const) {
            const wrist = w.hands[side].wrist;
            speed = Math.max(speed, dist(before[side].p, wrist.p) * hz);
            maxReach = Math.max(maxReach, dist(wrist.p, add(shoulderOf(side, config), offset)));
            maxDrawn = Math.max(maxDrawn, dist(wrist.p, shoulderFor(side, { ...wrist, lean: offset, withHead: true })));
          }
          const gap = clearances(w);
          gaps = Math.min(gaps, gap.hands, gap.head);
          under = Math.max(under, underFelt(w, { port: tablePort }));
          const h = w.hands.right;
          if (h.holds === "keys") {
            if (first < 0) first = w.tick;
            else turn = Math.max(turn, qAngle(h.wrist.q, before.right.q));
            const local = moreOf(w).right.thingInHand!;
            const actual = tablePort.shape(w, "keys")!;
            separation = Math.max(separation, dist(add(h.wrist.p, rot(h.wrist.q, local.p)), actual.p));
            held++;
          } else if (first >= 0 && released < 0) released = w.tick;
        }
      };
      const swap = () => {
        mouse.push(w.tick, { type: "key", code: tab, down: true });
        step(3);
        mouse.push(w.tick, { type: "key", code: tab, down: false });
      };
      const aim = (id: string) => {
        for (const seconds of [0.3, 0.15, 0.1]) {
          const p = mouse.screenOf(tablePort.shape(w, id)!.p)!;
          const n = Math.round(hz * seconds), a = x, b = y;
          for (let i = 1; i <= n; ++i) {
            x = a + (p[0] - a) * (i / n);
            y = b + (p[1] - b) * (i / n);
            mouse.push(w.tick, { type: "move", x, y });
            step(1);
          }
          step(12);
        }
      };
      while (w.tick < 120 * hz && w.game.pending?.actor !== "You") step(1);
      expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
      if (mouse.active() !== "left") { swap(); step(18); }
      stack = tablePort.playerMoney(w).filter(t => t.id.startsWith("stack.")).sort((a,b) => b.p[1]-a.p[1])[0]!.id;
      aim(stack);
      mouse.push(w.tick, { type: "down" });
      for (let i = 0; i < 300 && w.hands.left.holds !== stack; i++) step(1);
      expect(w.hands.left.holds).toBe(stack);
      swap();
      mouse.push(w.tick, { type: "up" });
      step(30);
      aim("keys");
      expect(mouse.active()).toBe("right");
      // With the new stack reach the first key press starts leaned. Cancel
      // that approach first for the separate, fully seated control.
      if (!handoff) {
        mouse.push(w.tick, { type: "down" });
        step(20);
        mouse.push(w.tick, { type: "cancel" });
        step(120);
        expect(w.hands.left.holds).toBe(stack);
        expect(w.hands.right.holds).toBeNull();
        aim("keys");
      }
      initial = headLean(w) ?? [0, 0, 0];
      if (handoff) expect(Math.hypot(...initial)).toBeGreaterThan(1e-6);
      else expect(Math.hypot(...initial)).toBeLessThan(1e-6);
      press = w.tick;
      const start = [...tablePort.shape(w, "keys")!.p];
      mouse.push(w.tick, { type: "down" });
      if (mode === "release" || mode === "cancel carry") {
        for (let i = 0; i < 300 && first < 0; ++i) step(1);
        expect(first).toBeGreaterThan(press);
        step(120);
        expect(w.hands.right.holds).toBe("keys");
      } else step(mode === "cancel reach" ? 47 : 20);
      if (mode === "watch interrupt") {
        const code = mouseKeys.keys.find(k => k.do === "watch")!.codes[0]!;
        mouse.push(w.tick, { type: "key", code, down: true });
        step(3);
        mouse.push(w.tick, { type: "key", code, down: false });
        step(100);
        expect(w.ui.watchUp).toBe(false);
      }
      mouse.push(w.tick, mode.startsWith("cancel") ? { type: "cancel" } : { type: "up" });
      step(120);
      expect(Math.hypot(...(headLean(w) ?? [0,0,0]))).toBeLessThan(1e-6);
      step(120);
      if (mode === "release") {
        expect(released).toBeGreaterThan(first);
        expect(w.hands.right.holds).toBeNull();
      } else if (mode === "cancel carry") {
        expect(w.hands.right.holds).toBe("keys");
        expect(released).toBe(-1);
      } else {
        expect(held).toBe(0);
        expect(tablePort.shape(w, "keys")!.p).toEqual(start);
      }
      console.log({ mode, counted, first, released, held, maxReach, maxDrawn, speed, leanSpeed, separation, turn, gaps, under });
      expect(counted).toBe(w.tick);
      expect(w.game.view?.seats.You.dollars).toBe(200);
      expect(w.game.view?.stage).toBe("ante");
      expect(lean).toBeGreaterThan(0);
      expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
      expect(Math.hypot(...(headLean(w) ?? [0,0,0]))).toBeLessThan(1e-6);
      expect(maxReach).toBeLessThanOrEqual(arm);
      expect(maxDrawn).toBeLessThanOrEqual(arm);
      expect(leanSpeed).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond);
      expect(speed).toBeLessThanOrEqual(2.2);
      expect(turn).toBeLessThan(Math.PI / 6);
      expect(separation).toBeLessThan(1e-6);
      expect(gaps).toBeGreaterThanOrEqual(0);
      expect(under).toBeLessThanOrEqual(1e-6);
    } finally { [HOVER.onArm, BOUND.on] = flags; }
  }, 120000,
);
