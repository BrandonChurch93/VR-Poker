import { it, expect } from "vitest";
import { Vector3 } from "three";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { readTheList } from "../src/sound/testing/listread";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { seatSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { dealRideWindow } from "../src/scenes/sal/built/dealride";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { LOSE_H1, TIE_KEYS, WIN_KEYS, shortBrokeConfig } from "./helpers/keys-decks";

it("keys tie and redeal: left wrist and hold from BEFORE each deal through release", async () => {
  await readTheList();
  const config = shortBrokeConfig();
  const { systems } = makeSystems({ config, playerByHands: false,
    stackedDeck: (h, d) => h === 1 ? LOSE_H1 : h === 2 ? d === 1 ? TIE_KEYS : WIN_KEYS : null });
  const engine = createEngine({ seed: 7, mode: "live", config, systems, autoplay: true });
  const w = engine.world, k = config.clock.tickHz / config.clock.puppetStepHz;
  const rigs = await Promise.all((["rough", "film"] as const).map(async tier => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const wrist = man.root.getObjectByName("hand_L")!;
    return { tier, man, wrist, hold: man.body.holds.L, peak: 0, at: -1 };
  }));
  const off = registerSalHandSteps(rigs[0].man, config);
  const sample = () => rigs.map(({ man, wrist, hold }) => {
    const { name } = man.drawAt(w, w.tick).now;
    man.root.updateMatrixWorld(true);
    return { name, wrist: wrist.getWorldPosition(new Vector3()), hold: hold.getWorldPosition(new Vector3()) };
  });
  let before: ReturnType<typeof sample> = [], prior = -1, armed = false, end = -1;
  const cards = new Map<string, Vector3>(), events: string[] = [];
  let carried = 0, drift = 0, step = 0;
  try {
    while (!w.game.over && !events.includes("keys_won") && w.tick < 600 * config.clock.tickHz) {
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      for (const e of w.game.happenings) {
        if (e.kind === "keys_offered") {
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: t + 10, moves: [{ do: "stake_keys" }] }], config));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "shuffle_started") armed = true;
        if (e.kind.startsWith("keys_") || e.kind === "deal_done") events.push(e.kind);
      }
      if (armed && t % k === k - 1) { before = sample(); prior = t; }
      if (s.action === "deal" && s.actionSince === t) {
        expect(prior).toBe(t - 1);
        armed = false;
        end = Infinity;
        cards.clear();
        carried = 0;
      }
      if (t > end) continue;
      if (s.action !== "deal") throw Error("interrupted reach at " + t);
      const now = sample();
      if (end === Infinity) end = t + dealRideWindow(now[0].name)!.to * k;
      for (const [i, r] of rigs.entries()) {
        const mm = 1000 * Math.max(now[i].hold.distanceTo(before[i].hold), now[i].wrist.distanceTo(before[i].wrist));
        if (mm > r.peak) { r.peak = mm; r.at = t; }
      }
      let riding = 0;
      for (const q of w.things.list) {
        if (q.kind !== "card" || q.data.mvKind !== "deal") continue;
        const d = drawnOnMove(w, q, t);
        if (d?.part !== "rides") continue;
        if (d.hidden) throw Error("hidden " + q.id);
        riding++;
        const p = new Vector3(...d.p), was = cards.get(q.id);
        if (was) {
          const delta = p.clone().sub(was);
          step = Math.max(step, 1000 * delta.length());
          if (delta.length() > 0.0005) carried++;
          if (carried) now.forEach((a, i) => {
            drift = Math.max(drift, 1000 * delta.distanceTo(a.hold.clone().sub(before[i].hold)));
          });
        }
        cards.set(q.id, p);
      }
      before = now;
      if (t === end) {
        expect([cards.size, riding]).toEqual([20, 1]);
        expect(carried).toBeGreaterThan(0);
        events.push("release");
      }
    }
    console.log("keys", events, rigs.map(({ tier, peak, at }) => ({ tier, peak, at })), { drift, step });
    expect(events).toEqual(["deal_done", "release", "keys_offered", "keys_staked",
      "keys_matched", "keys_matched", "keys_matched", "deal_done", "release",
      "keys_hand_tied", "deal_done", "release", "keys_won"]);
    expect(step).toBeLessThanOrEqual(BAR_MM);
    expect(drift).toBeLessThanOrEqual(0.1);
    for (const r of rigs) expect.soft(r.peak, r.tier + " at " + r.at).toBeLessThanOrEqual(BAR_MM);
  } finally {
    off();
    for (const r of rigs) r.man.dispose();
  }
}, 180000);
