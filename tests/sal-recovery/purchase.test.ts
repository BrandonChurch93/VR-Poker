import assert from "node:assert/strict";
import { Vector3 } from "three";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, lerp3, scale, smooth, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { seatSal } from "../../src/scenes/sal/built/man";
import { CIGAR_RETURN } from "../../src/scenes/sal/built/knock";
import { cigarRootOf, cigarTipOf } from "../../src/scenes/sal/built/measure";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { STEPS } from "../../src/scenes/table/handsteps";
import { ownPlacesOf } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

const hz = config.clock.tickHz, k = hz / config.clock.puppetStepHz;
const release = 1594, buy = 1801;

// Same scripted wrist and released ball as men.sal-cigar-flight; the second
// buy is a command, not a claim about physical reach to the house card.
it("a purchase during Sal's lift keeps the cigar in his grip through the handoff", async () => {
  await readTheList();
  const rigs = await Promise.all((["rough", "film"] as const).map(async tier => {
    const m = await joinFromDisk(tier, { stepped: false });
    seatSal(m, config);
    const node = m.head.own!.node, inner = cigarRootOf(m.head)!, tip = cigarTipOf(m.head)!;
    const wrist = m.root.getObjectByName("hand_R")!;
    return { m, tier, node, inner, tip, wrist, last: null as null | { root: Vector3; hand: Vector3 },
      peak: { root: 0, hand: 0, grip: 0, touch: -1 } };
  }));
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, script = scriptedHands(config, tablePort, n.engine.ctx.random);
  const v: Vec3 = [-0.097, 2.29, -2.49];
  let id = "", start = 0, p0: Vec3 = [0, 0, 0], p1 = p0;
  n.setSource({ name: "scripted", at(tick, world) {
    const x = script.at(tick, world);
    if (tick === 30) x.presses.push("shop.buy:ball");
    if (tick === buy) x.presses.push("shop.buy:dice");
    if (start) {
      const h = x.hands.right, j = tick - release;
      h.wrist.p = j < -6 ? lerp3(p0, add(p1, scale(v, -5 / hz)), smooth((tick - start) / 36))
        : add(p1, scale(v, Math.min(2, j + 1) / hz));
      h.joints = null;
      if (j >= 0) { h.holds = null; h.curl = [0, 0, 0, 0, 0]; h.pinch = 0; }
    }
    return x;
  } });
  let since = -1, seat = -1, home = -1, paid = -1, hit = -1, takeStart = -1;
  const charges: [number, string, number][] = [];
  const price = config.shop.items.find(item => item.id === "dice")!.price;
  for (let t = 0; t < release + 1100; t++) {
    n.engine.step();
    const b = w.things.list.find(x => x.kind === "ball");
    if (!id && b?.asleep) { id = b.id; script.add([{ do: "take", hand: "right", thing: id }]); }
    if (id && b && !start && script.idle() && b.heldBy === "right") {
      start = t + 1;
      p0 = [...w.hands.right.wrist.p];
      p1 = add(p0, sub([0.19, 1.12, 0.57], b.p));
    }
    if (t === release) {
      assert.equal(w.hands.more.right.lastHeld, id);
      assert.equal(w.hands.more.right.letGoAt, t);
      assert.equal(b?.where, "air");
    }
    if (t < release) continue;
    for (const h of w.game.happenings)
      if (h.kind === "money_spent" && h.what === "dice") charges.push([t, h.to, h.dollars]);
    const row = w.men.Sal.replacingCigar;
    if (w.things.happened.some(e => e.id === id && e.what === "hit" && e.on === "Sal")) {
      hit = t;
      assert.equal(row?.lost, hit);
    }
    if (t >= buy) assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
    if (t >= buy && w.men.Sal.action === "take the money" && takeStart < 0) takeStart = w.men.Sal.actionSince;
    if (row?.since != null && since < 0) since = row.since;
    if (w.tick === buy) assert(row && since > release && !row.seated);
    if (row?.seated && seat < 0) seat = w.tick;
    if (!row && since >= 0 && home < 0) home = w.tick;
    const take = w.things.owedTaken;
    const touch = take && take.tick === t && t > buy ? take : null;
    if (touch) {
      assert.equal(touch.kind, "purchase");
      assert.equal(touch.what, "dice");
      assert.equal(touch.things.length * config.game.stackValue, price);
      assert.equal(touch.left, 0);
      assert.equal(paid, -1);
      paid = t;
    }
    if (!touch && (since < 0 || w.tick % k || (home >= 0 && w.tick > home + k))) continue;
    assert.equal(ownPlacesOf(w).filter(p => p.man === "Sal" && p.thing === "cigar").length, row && !row.seated ? 0 : 1);
    for (const r of rigs) {
      const { m, node, inner, tip, peak } = r;
      m.drawAt(w, touch ? t : w.tick);
      m.root.updateMatrixWorld(true);
      const hold = m.body.holds.R.getWorldPosition(new Vector3());
      if (touch) { peak.touch = hold.distanceTo(new Vector3(...touch.at)); continue; }
      let visible = 0;
      m.root.traverseVisible(o => { if (o.name === node.name) visible++; });
      assert.equal(visible, 1);
      const root = node.localToWorld(inner.clone()), hand = r.wrist.getWorldPosition(new Vector3());
      if (r.last) {
        peak.root = Math.max(peak.root, root.distanceTo(r.last.root));
        peak.hand = Math.max(peak.hand, hand.distanceTo(r.last.hand));
      }
      if (w.tick >= since + CIGAR_RETURN.reach * k && (seat < 0 || w.tick === seat))
        peak.grip = Math.max(peak.grip, hold.distanceTo(inner.clone().lerp(tip, 0.42).applyMatrix4(node.matrixWorld)));
      r.last = { root, hand };
    }
  }
  const delivered = w.shop.bought.filter(x => x.item === "dice").map(x => x.tick);
  console.log("Sal purchase", JSON.stringify({ hit, since, seat, home, takeStart, paid, charges, delivered, rigs: rigs.map(r => [r.tier, r.peak]) }));
  for (const { tier, peak } of rigs) {
    assert(peak.root <= STEPS.stepMostM, tier + " cigar " + peak.root);
    assert(peak.hand <= STEPS.stepMostM, tier + " wrist " + peak.hand);
    assert(peak.grip < 0.001, tier + " grip " + peak.grip);
    assert(peak.touch >= 0 && peak.touch <= STEPS.touchMostM, tier + " payment " + peak.touch);
  }
  assert(hit > release && since > hit && seat > buy && paid > home);
  assert.equal(seat, since + CIGAR_RETURN.seat * k);
  assert.equal(home, since + CIGAR_RETURN.end * k);
  assert.equal(takeStart, home + k);
  assert.equal(charges.length, 1);
  assert(charges[0][0] >= buy && charges[0][0] < seat);
  assert.deepEqual(charges[0].slice(1), ["house", price]);
  assert.equal(delivered.length, 1);
  assert(delivered[0] > paid && delivered[0] <= buy + SERVED_BY_TICKS);
  assert.equal(n.set.shop.dispatchedEvents().filter(e => e.event === "buy.dice").length, 1);
  assert.equal(w.things.list.filter(x => x.data.item === "dice" && x.where === "table").length, 2);
  assert(!w.things.list.some(x => x.kind === "cigar"));
}, 60000);
