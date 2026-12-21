import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { readTheList } from "../../src/sound/testing/listread";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { seatSal } from "../../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { keysTakeIn } from "../../src/scenes/sal/built/keys";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { kindOf } from "../../src/scenes/table/kinds";
import { STEPS } from "../../src/scenes/table/handsteps";
import { sinceBodyStep } from "../../src/scenes/men/lookhold";
import { moneyOnWay } from "../../src/scenes/sal/built/moneyway";
import { keysTakeEnd } from "../../src/scenes/sal/built/keys";

const pointsOf = (root: THREE.Object3D) => {
  const points: { mesh: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse(o => {
    if (!(o instanceof THREE.SkinnedMesh)) return;
    const index = o.geometry.getAttribute("skinIndex"), weights = o.geometry.getAttribute("skinWeight");
    if (!index || !weights) return;
    for (let i = 0; i < index.count; i++) {
      let weight = 0;
      for (let j = 0; j < 4; j++) {
        const name = o.skeleton.bones[index.getComponent(i, j)]?.name ?? "";
        if (/^(forearm|hand|(index|little|middle|ring|thumb)_[123])_R$/.test(name)) weight += weights.getComponent(i, j);
      }
      if (weight > 0.01) points.push({ mesh: o, i });
    }
  });
  return points;
};

// Original grip coordinates (mm, rounded) from before.log. This is a regression
// comparison, not the target: contact below reads the actual ring on every tick.
const grip = [
  "-111/767/14", "-106/765/19", "-101/769/4", "-97/777/-30",
  "-91/786/-72", "-85/794/-113", "-79/799/-155", "-73/802/-196",
  "-67/801/-238", "-62/799/-279", "-56/793/-320", "-50/786/-362",
  "-44/777/-403", "-39/768/-438", "-37/763/-459", "-36/762/-466",
];

// Engine advances every tick, no world edits. Only skin these windows and
// the same +92 deal step throughout (including the unnamed seed 3 deal).
const spans: Record<number, number[][]> = {
  2: [[67632, 67740]],
  1987: [[9388, 9391], [26400, 26504], [27400, 27508]],
  3: [[32300, 32376], [100604, 100720]],
};
for (const [id, windows] of Object.entries(spans)) it("Sal right arm, night.first seed " + id, async () => {
  await readTheList();
  const man = await joinFromDisk("rough", { stepped: false });
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const points = pointsOf(man.root);
  expect(points.length).toBe(797);
  const { engine } = startNight({ preset: "night.first", seed: Number(id), mode: "capture", autoplay: true });
  const w = engine.world;
  const elbow = man.root.getObjectByName("forearm_R")!;
  const at = new THREE.Vector3(), local = new THREE.Vector3();
  const half = new THREE.Vector3().fromArray(kindOf("stack").size).multiplyScalar(0.5);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  let prev: { tick: number; r: THREE.Vector3; l: THREE.Vector3; e: THREE.Vector3 } | undefined;
  let own = 0, won = 0, drift = 0, contact = 0, reach = 0, carry = 0, samples = 0;
  let end = -1, exit = -1, elbowExit = -1, entry = -1, roll = 0, rollOff = 0, offCount = 0;
  let liveMoney = 0, cards = 0, deckDrift = 0, deckStep = 0;
  let oldDeck = new Map<string, THREE.Vector3>();
  const pickAt = new Map<string, THREE.Vector3>();
  let lift = -1, waiting = 0, carried = 0, betweenPairs = 0, over = 0, labelledDrift = 0;
  let beforeLiftMotion = 0, offDrift = 0;
  const held: string[] = [];
  try {
    while (!w.game.over && w.tick < windows.at(-1)![1]!) {
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      if (!windows.some(([a, b]) => t >= a! && t <= b!) && !(s.action === "deal" && t - s.actionSince === 92)) continue;
      samples++;
      const shown = man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      const r = man.body.holds.R.getWorldPosition(new THREE.Vector3()), l = man.body.holds.L.getWorldPosition(new THREE.Vector3());
      const e = elbow.getWorldPosition(new THREE.Vector3());
      const step = prev && prev.tick === t - 1 ? [r.distanceTo(prev.r), l.distanceTo(prev.l), e.distanceTo(prev.e)].map(x => x * 1000) : [0,0,0];
      const previousLeft = prev?.l;
      prev = { tick: t, r, l, e };
      const take = keysTakeIn(w.things.list, t, s);
      const rounded = r.toArray().map(x => Math.round(x * 1000)).join("/");
      const between = sinceBodyStep(t, s.actionSince, k) > 0;
      if (take) {
        if (t === take.since + 1) entry = step[0]!;
        end = keysTakeEnd(take);
        reach = Math.max(reach, step[0]!);
        if (t >= take.touch && t <= take.letGo) {
          const ring = w.things.list.find(x => x.kind === "keys")!;
          const p = drawnOnMove(w, ring, t)?.p ?? ring.p;
          contact = Math.max(contact, (take.side === "R" ? r : l).distanceTo(at.fromArray(p)) * 1000);
          held.push(rounded);
          carry++;
        }
      } else if (t === end) {
        exit = step[0]!;
        elbowExit = step[2]!;
      } else if (s.action === "break a roll") {
        roll = Math.max(roll, step[0]!);
        if (between) {
          offCount++;
          rollOff = Math.max(rollOff, step[0]!, step[2]!);
          drift = Math.max(drift, step[2]! - step[0]!);
        }
      }
      if (s.action === "ante" && between && moneyOnWay(w.things.list, t).length && step[0]! > 0.01) {
        liveMoney++;
        expect(step[0]).toBeLessThanOrEqual(5);
        expect(step[2]).toBeLessThanOrEqual(step[0]!);
      }
      const deck = new Map<string, THREE.Vector3>();
      if (s.action === "deal" && t >= 26400 && t <= 26504) {
        // B16970: the pickup label predates the actual lift. Preserve the full
        // labelled reading and require the waiting deck itself to stand still.
        // men.dealride measures carry from the first lift, not the first label.
        for (const x of w.things.list) {
          if (x.kind !== "card" || x.data.mvSeat !== "Sal") continue;
          const on = drawnOnMove(w, x, t);
          if (!on || on.part !== "rides") continue;
          const p = new THREE.Vector3().fromArray(on.p);
          if (!pickAt.has(x.id)) pickAt.set(x.id, p);
          if (lift < 0 && p.distanceTo(pickAt.get(x.id)!) > 0.0005) lift = t;
          deck.set(x.id, p);
        }
        for (const [card, p] of deck) {
          const was = oldDeck.get(card);
          if (was) {
            cards++;
            const change = p.clone().sub(l).distanceTo(was.clone().sub(previousLeft!)) * 1000;
            labelledDrift = Math.max(labelledDrift, change);
            if (change > 0.01) over++;
            if (lift < 0) {
              waiting++;
              beforeLiftMotion = Math.max(beforeLiftMotion, p.distanceTo(pickAt.get(card)!) * 1000);
            } else {
              carried++;
              deckDrift = Math.max(deckDrift, change);
            }
            if (between) {
              betweenPairs++;
              offDrift = Math.max(offDrift, change);
            }
            deckStep = Math.max(deckStep, step[1]!);
          }
        }
      }
      oldDeck = deck;
      const stacks = [];
      for (const x of w.things.list) {
        if (x.kind !== "stack") continue;
        const mine = x.id.startsWith("stack.Sal.");
        const dr = mine ? null : drawnOnMove(w, x, t);
        if (dr ? dr.hidden || !["stands", "landed"].includes(dr.part) : x.where !== "table") continue;
        const p = dr?.p ?? x.p;
        if (!mine && (p[0] < -0.45 || p[0] > -0.04 || p[2] < -0.46 || p[2] > -0.12)) continue;
        stacks.push({ mine, p: new THREE.Vector3().fromArray(p), q: new THREE.Quaternion().fromArray(dr?.q ?? x.q).invert(), name: x.id });
      }
      let deepest = 0, where = "";
      for (const {mesh, i} of points) {
        mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld);
        for (const box of stacks) {
          local.copy(at).sub(box.p).applyQuaternion(box.q);
          const depth = Math.min(half.x - Math.abs(local.x), half.y - Math.abs(local.y), half.z - Math.abs(local.z)) * 1000;
          if (depth > deepest) {
            deepest = depth;
            where = box.name + " " + mesh.name + ":" + i;
          }
          if (box.mine) own = Math.max(own, depth);
          else won = Math.max(won, depth);
        }
      }
      if (take || t === end || deepest > 0 || (t % 4 === 0 && s.action === "break a roll") || t === 67641 || t === 26492)
        console.log(t, s.action, shown.order.join("/"), step.map(x => x.toFixed(3)).join("/"), "depth", deepest.toFixed(3), where, "R", rounded, take?.side ?? "-");
    }
  } finally {
    off();
  }
  console.log(id, { samples, own, won, drift, roll, rollOff, offCount, reach, contact, carry, entry, exit, elbowExit, liveMoney, cards, deckDrift, deckStep });
  expect(samples).toBeGreaterThan(100);
  expect(offCount).toBeGreaterThan(24);
  expect.soft(rollOff).toBeLessThanOrEqual(0.01);
  expect.soft(roll).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
  expect.soft(own).toBeLessThanOrEqual(2);
  expect.soft(won).toBeLessThanOrEqual(2);
  expect.soft(drift).toBeLessThanOrEqual(0.01);
  if (id === "3") {
    expect(carry).toBe(16);
    expect.soft(held).toEqual(grip);
    expect(entry).toBeGreaterThan(0);
    expect(exit).toBeGreaterThanOrEqual(0);
    expect.soft(exit).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
    expect.soft(elbowExit).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
    expect.soft(reach).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
    expect.soft(contact).toBeLessThanOrEqual(STEPS.touchMostM * 1000);
  }
  if (id === "1987") {
    console.log("B16970", { lift, waiting, carried, betweenPairs, over, labelledDrift, beforeLiftMotion, offDrift });
    expect.soft(liveMoney).toBeGreaterThan(0);
    expect.soft(cards).toBe(1516);
    expect.soft(waiting).toBe(240);
    expect.soft(carried).toBe(1276);
    expect.soft(betweenPairs).toBeGreaterThan(0);
    expect.soft(lift).toBe(26433);
    expect.soft(over).toBe(60);
    expect.soft(labelledDrift).toBeCloseTo(24.27922561941777, 6);
    expect.soft(beforeLiftMotion).toBe(0);
    expect.soft(offDrift).toBeLessThanOrEqual(0.01);
    expect.soft(deckDrift).toBeLessThanOrEqual(0.01);
    expect.soft(deckStep).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
  }
}, 120_000);
