// QA #5: interrupt only the input. The normal hands and table own release, re-grip and speech.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { add, dist, sub } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const id = "glass.You";
const sip: ScriptStep = { do: "sip", hand: "right", tipDegrees: 48, seconds: 0 };
const toast = (at: [number, number] = [0, 0.16]): ScriptStep => ({ do: "toast", hand: "right", at, seconds: 1 });
const wait = (ticks: number): ScriptStep => ({ do: "wait", seconds: ticks / config.clock.tickHz });

function seated(loss?: number, untracked = false) {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false, mode: "live" });
  const { engine } = n, w = engine.world;
  const make = () => scriptedHands(config, tablePort, engine.ctx.random);
  let h = make();
  n.setSource({ name: h.name, at(tick, world) {
    const input = h.at(tick, world);
    if (input.presses.length) throw Error("Named input at " + tick);
    if (tick !== loss) return input;
    expect([input.hands.right.holds, world.hands.right.holds]).toEqual([id, id]);
    const right = { ...input.hands.right, ...(untracked ? { tracked: false } : { holds: null }) };
    return { ...input, hands: { ...input.hands, right } };
  } });
  engine.step(268);
  h.add([{ do: "take", hand: "right", thing: id }, wait(60)]);
  engine.step(149);
  const g = w.things.list.find(t => t.id === id)!;
  expect([w.tick, h.idle(), g.heldBy, w.hands.right.gripBlend]).toEqual([417, true, "right", 1]);
  function reload() {
    const saved = JSON.parse(JSON.stringify(h.save()));
    h = make();
    h.load(saved);
  }
  return { w, g, engine, reload, get h() { return h; } };
}

for (const loss of [489, 525]) {
  const vince = loss === 525;
  it(`lost ${vince ? "tracking over Vince" : "grip over the middle"}: the empty hand returns with the shoulder`, () => {
    const n = seated(loss, vince), { w, g, engine } = n;
    const home = structuredClone(w.hands.head.p), fill = g.data.fill;
    n.h.add([toast(vince ? [-0.335, 0.09] : [0, 0.16])]);
    const cues: number[] = [], events: number[] = [], replies = new Set<string>();
    let peak = 0, returning = 0, idle = 0;
    while (w.tick < loss + 360) {
      const t = w.tick;
      if (t === loss + 2) n.reload(); // The loss is known, the return has not finished.
      engine.step(1);
      const lean = sub(w.hands.head.p, home), withHead = w.hands.more.bodyWithHead;
      for (const side of ["right", "left"] as const) {
        const wrist = w.hands[side].wrist;
        const reach = Math.max(dist(wrist.p, add(shoulderOf(side), lean)),
          dist(wrist.p, shoulderFor(side, { ...wrist, lean, withHead })));
        peak = Math.max(peak, reach);
        if (side === "right" && t >= loss) returning = Math.max(returning, reach);
      }
      if (t === loss) {
        expect(n.h.doing()?.do).toBe("toast");
        expect(w.hands.right.tracked).toBe(!vince);
        expect(cues).toHaveLength(1);
      }
      if (t >= loss && (g.heldBy !== null || w.hands.right.holds !== null || (t > loss && n.h.holding("right") !== null)))
        throw Error("Re-grab at " + t);
      if (t > loss && n.h.idle()) idle++;
      for (const a of w.things.happened) if (a.what === "activity" && (a.cue === "sip" || a.cue === "glass.up")) {
        expect([a.cue, a.id, a.on]).toEqual(["glass.up", id, vince ? "Vince" : "middle"]);
        cues.push(t);
      }
      for (const e of w.game.happenings) if (e.kind === "thing_done" && (e.name === "glass.up" || e.name === "sip")) {
        expect(e.name).toBe("glass.up");
        events.push(t);
      }
      // Replies to the real pre-loss toast can legitimately start after the hand is empty.
      for (const l of w.talk.started) if (/^C[13]\./.test(l.lineId)) {
        expect(l.setOffTick).toBe(cues[0]);
        expect(vince ? ["C3.06"] : ["C3.07", "C3.08", "C3.09"]).toContain(l.lineId);
        expect(replies.has(l.lineId)).toBe(false);
        replies.add(l.lineId);
      }
    }
    console.log("Interrupted toast", { loss, peak, returning, idle, cues, replies: [...replies] });
    expect(cues).toHaveLength(1);
    expect(events).toEqual(cues);
    expect(peak).toBeLessThanOrEqual(BOUND.armM);
    expect(idle).toBeGreaterThanOrEqual(90);
    expect(w.hands.head.p).toEqual(home);
    expect(g.data.fill).toBe(fill);
  }, 50_000);
}

it("rejects a queued malformed hand after JSON reload, then plays the valid step", () => {
  const n = seated();
  const bad = [{ ...sip, hand: null }, { ...toast(), hand: "both" }] as unknown as ScriptStep[];
  n.h.add([...bad, sip]);
  n.reload();
  n.engine.step(1);
  expect(n.h.skipped).toHaveLength(2);
  expect(n.h.doing()).toEqual({ do: "sip", hand: "right" });
  n.engine.step(230);
  expect(n.h.idle()).toBe(true);
  expect(Number(n.g.data.fill)).toBeLessThan(0.5);
}, 50_000);

it("skips both drinks during a real re-grip, not after it has settled", () => {
  const n = seated(418);
  n.h.add([wait(3), sip, toast(), wait(15), sip]);
  n.engine.step(3); // 418 releases, 419 closes again. Don't suppress the ordinary re-grip.
  expect(n.g.heldBy).toBe("right");
  expect(n.w.hands.right.gripBlend).toBeGreaterThan(0);
  expect(n.w.hands.right.gripBlend).toBeLessThan(1);
  n.engine.step(1);
  expect(n.h.skipped).toHaveLength(2);
  expect(n.h.doing()?.do).toBe("wait");
  n.engine.step(15);
  expect(n.w.hands.right.gripBlend).toBe(1);
  expect(n.h.doing()?.do).toBe("sip");
  n.engine.step(230);
  expect(n.h.idle()).toBe(true);
  expect(Number(n.g.data.fill)).toBeLessThan(0.5);
}, 50_000);
