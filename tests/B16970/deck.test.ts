import * as THREE from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { startNight } from "../../src/capture/worldtake";
import { readTheList } from "../../src/sound/testing/listread";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { seatSal } from "../../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { dealRideWindow } from "../../src/scenes/sal/built/dealride";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { STEPS } from "../../src/scenes/table/handsteps";

// Replicate both the all-labelled observation and the actual lift-to-release
// interval of men.dealride. Keep the first and worst tick of each, including
// stationary cards. No game, time, stamp, pose, card or world overrides.
it("night.first 1987, Sal deals at 26400: distinguish pickup tag from lifted cards", async () => {
  await readTheList();
  const man = await joinFromDisk("rough", { stepped: false });
  seatSal(man, config);
  const unregister = registerSalHandSteps(man, config);
  const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
  const w = engine.world;
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const since = 26400;
  const nodes = [man.body.holds.L, man.body.holds.R, ...["hand_L", "hand_R", "forearm_L", "forearm_R"].map(name => man.root.getObjectByName(name)!)];
  let previous: THREE.Vector3[] = [];
  const pickup = new Map<string, THREE.Vector3>();
  let old = new Map<string, THREE.Vector3>();
  let lift = -1, firstTag = -1, lastLeaf = -1, leaves = 0, unsupported = 0;
  let maxLeft = 0, maxRightOff = 0, maxWrist = 0;
  const stats = () => ({ pairs: 0, over: 0, first: -1, peak: 0, tick: -1, card: "", maxCard: 0 });
  const all = stats(), waiting = stats(), raised = stats(), off = stats();
  try {
    while (!w.game.over && w.tick < since + 200) {
      engine.step(1);
      const tick = w.tick;
      if (tick < since - 1) continue;
      const s = w.men.Sal;
      if (tick > since && (s.action !== "deal" || s.actionSince !== since)) break;
      const shown = man.drawAt(w, tick);
      man.root.updateMatrixWorld(true);
      const now = nodes.map(node => node.getWorldPosition(new THREE.Vector3()));
      if (tick === since - 1) { previous = now; continue; }
      const moves = now.map((p, i) => p.distanceTo(previous[i]!) * 1000);
      const between = (tick - since) % k !== 0;
      if (between) maxRightOff = Math.max(maxRightOff, moves[1]!);
      const win = dealRideWindow(shown.now.name)!;
      lastLeaf = since + win.to * k;
      const cards = new Map<string, THREE.Vector3>();
      for (const x of w.things.list) {
        if (x.kind !== "card" || x.data.mvSeat !== "Sal") continue;
        const dr = drawnOnMove(w, x, tick);
        if (dr?.part !== "rides") continue;
        const sm = stepsOnMove(w.things.list, x);
        if (!sm || sm.alone) unsupported++;
        if (firstTag < 0) firstTag = tick;
        const p = new THREE.Vector3().fromArray(dr.p);
        cards.set(x.id, p);
        if (!pickup.has(x.id)) pickup.set(x.id, p);
        if (lift < 0 && p.distanceTo(pickup.get(x.id)!) > 0.0005) lift = tick;
      }
      const carrying = lift >= 0 && tick <= lastLeaf;
      let peak = 0, cardStep = 0;
      for (const [id, p] of cards) {
        const was = old.get(id);
        if (!was) continue;
        const drift = p.clone().sub(now[0]!).distanceTo(was.clone().sub(previous[0]!)) * 1000;
        const move = p.distanceTo(was) * 1000;
        peak = Math.max(peak, drift);
        cardStep = Math.max(cardStep, move);
        const add = (a: ReturnType<typeof stats>) => {
          a.pairs++;
          if (drift > 0.01) { a.over++; if (a.first < 0) a.first = tick; }
          if (drift > a.peak) { a.peak = drift; a.tick = tick; a.card = id; }
          a.maxCard = Math.max(a.maxCard, move);
        };
        if (tick <= 26504) add(all);
        if (between) add(off);
        if (carrying) add(raised);
        if (lift < 0) add(waiting);
      }
      if (carrying) {
        maxLeft = Math.max(maxLeft, moves[0]!);
        maxWrist = Math.max(maxWrist, moves[2]!);
      }
      for (const id of old.keys()) if (!cards.has(id)) leaves++;
      console.log("ROW " + JSON.stringify([tick, shown.now.name, cards.size, cardStep, peak, ...now.map(v => v.toArray())]));
      previous = now;
      old = cards;
      if (tick > lastLeaf && tick >= 26504) break;
    }
  } finally {
    unregister();
  }
  console.log("TOTAL " + JSON.stringify({ firstTag, lift, lastLeaf, leaves, unsupported, maxLeft, maxRightOff, maxWrist, all, waiting, raised, off }));
  expect(unsupported).toBe(0);
  expect(pickup.size).toBe(20);
  expect(leaves).toBe(20);
  expect(firstTag).toBeGreaterThanOrEqual(since);
  expect(lift).toBeGreaterThan(firstTag);
  expect(lastLeaf).toBeGreaterThan(lift);
  expect(all.pairs).toBe(1516);
  expect(raised.pairs).toBeGreaterThan(0);
  expect.soft(waiting.maxCard).toBeLessThanOrEqual(0.001);
  expect.soft(raised.peak).toBeLessThanOrEqual(0.01);
  expect.soft(off.peak).toBeLessThanOrEqual(0.01);
  expect.soft(maxLeft).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
  expect.soft(maxWrist).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
  expect.soft(maxRightOff).toBeLessThanOrEqual(0.01);
}, 120_000);
