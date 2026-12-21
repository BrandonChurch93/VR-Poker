// Standalone diagnostic, not a second automatic night. Replay only selected arm
// windows; the engine advances normally. Negative controls change observations
// passed to the reader, never the world, ring, body, cards or game.
import assert from "node:assert/strict";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sinceBodyStep } from "../../src/scenes/men/lookhold";
import { seatSal } from "../../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { KEYS_ACTION, keysTakeIn } from "../../src/scenes/sal/built/keys";
import { readTheList } from "../../src/sound/testing/listread";
import { TransferControls, Transfers } from "./transfers";

await readTheList();
const man = await joinFromDisk("rough", { stepped: false });
seatSal(man, config);
const off = registerSalHandSteps(man, config);
const { engine } = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
const w = engine.world;
const good = new Transfers(0.01), controls = new TransferControls();
const l = new THREE.Vector3(), r = new THREE.Vector3(), e = new THREE.Vector3();
const elbow = man.root.getObjectByName("forearm_R")!;
const k = config.clock.tickHz / config.clock.puppetStepHz;
try {
  while (!w.game.over && good.keys.finished === 0) {
    engine.step(1);
    const t = w.tick, s = w.men.Sal;
    const deal = s.action === "deal" && good.deck.finished < 4;
    const plan = keysTakeIn(w.things.list, t, s);
    if (!deal && !plan && !good.keys.started && s.action !== KEYS_ACTION) continue;
    const shown = man.drawAt(w, t);
    const left = man.body.holds.L.getWorldPosition(new THREE.Vector3());
    const right = man.body.holds.R.getWorldPosition(new THREE.Vector3());
    const joint = elbow.getWorldPosition(new THREE.Vector3());
    const between = sinceBodyStep(t, s.actionSince, k) > 0;
    if (deal) {
      const pairs = good.readDeck(w, left, l, between);
      controls.deck(pairs, w, left, l, between);
    } else {
      const slide = shown.order.includes("slide");
      const contact = plan && t === plan.touch;
      const first = plan && t === plan.since;
      const dr = first ? 0 : right.distanceTo(r) * 1000;
      const dl = first ? 0 : left.distanceTo(l) * 1000;
      const de = first ? 0 : joint.distanceTo(e) * 1000;
      good.readKeys(w, slide, right, dr, dl, de, between, false);
      controls.keys(w, slide, right, dr, dl, de, between, false);
      if (contact || first || !plan) console.log(t, "key", { slide, contact, first }, good.keys);
    }
    l.copy(left); r.copy(right); e.copy(joint);
  }
} finally {
  off();
  man.dispose();
}
console.log("observed", good.deck, good.keys, good.errors);
const { slip, missed, separated } = controls;
console.log("negative controls", slip.errors[0], missed.errors, separated.errors);
assert.deepEqual(good.errors, []);
assert.equal(good.deck.finished, 4);
assert.equal(good.keys.finished, 1);
assert.ok(slip.errors.some(x => x.includes("drift")));
assert.ok(missed.errors.some(x => x.includes("missing key tick")));
assert.ok(separated.errors.some(x => x.includes("lost key contact")));
