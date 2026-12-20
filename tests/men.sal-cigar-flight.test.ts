import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, lerp3, rot, scale, smooth, sub } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import places from "../src/scenes/sal/built/places.json";
import { playersCigarOf } from "../src/shop/cigar";
import { ownPlacesOf } from "../src/shop/hears";
import { headDrawnOf } from "../src/scenes/sal/built/headdrawn";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const end = sub(places.cigarTip as Vec3, places.head.centre as Vec3);
const hz = config.clock.tickHz;
const release = 1594;
const origin: Vec3 = [0.19, 1.12, 0.57];
// Input only: buy, take, swing the wrist for six samples and open it.
it.each([true, false])("Sal replaces his own cigar only after a ball crosses it (tip: %s)", direct => {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world;
  const script = scriptedHands(config, tablePort, e.ctx.random);
  let id = "", start = 0, p0: Vec3 = [0, 0, 0], p1 = p0;
  const v: Vec3 = [direct ? -0.097 : -0.78, 2.29, -2.49];
  n.setSource({ name: "scripted", at(tick, world) {
    const x = script.at(tick, world);
    if (tick === 30) x.presses.push("shop.buy:ball");
    if (start) {
      const h = x.hands.right, j = tick - release;
      const wind = add(p1, scale(v, -5 / hz));
      h.wrist.p = j < -6 ? lerp3(p0, wind, smooth((tick - start) / 36)) : add(p1, scale(v, Math.min(2, j + 1) / hz));
      h.joints = null;
      if (j >= 0) { h.holds = null; h.curl = [0, 0, 0, 0, 0]; h.pinch = 0; }
    }
    return x;
  } });
  let nearest = Infinity, hit = -1, present = true, lost = -1, back = -1, ended = -1, reach = -1;
  const changes: number[] = [];
  for (let t = 0; t < release + 600; t++) {
    e.step(1);
    const b = w.things.list.find(x => x.kind === "ball");
    if (!id && b?.asleep) {
      id = b.id;
      script.add([{ do: "take", hand: "right", thing: id }]);
    }
    if (id && b && !start && script.idle() && b.heldBy === "right") {
      start = t + 1;
      p0 = [...w.hands.right.wrist.p];
      p1 = add(p0, sub(origin, b.p));
    }
    if (t < release - 1) continue;
    const s = w.men.Sal, h = s.headDrawn!, row = s.replacingCigar;
    assert(b && typeof b.data.bought === "string");
    if (t === release - 1) assert.equal(b.heldBy, "right");
    if (t === release) {
      assert.equal(w.hands.more.right.letGoAt, t);
      assert.equal(b.where, "air");
    }
    const targets = ownPlacesOf(w).filter(p => p.man === "Sal" && p.thing === "cigar");
    assert.equal(targets.length, h.cigar ? 1 : 0);
    assert.equal(playersCigarOf(w), null);
    assert(!w.shop.made.some(m => m.kind === "cigar"));
    assert(!w.things.list.some(x => x.kind === "cigar"));
    const tip = add(h.p, rot(h.q, end));
    nearest = Math.min(nearest, dist(tip, b.p));
    if (w.things.happened.some(r => r.id === id && r.what === "hit" && r.on === "Sal")) {
      assert(h.cigar?.atMouth || row?.lost === t);
      assert.equal(hit, -1);
      hit = t;
    }
    if (row) {
      if (lost < 0) lost = row.lost;
      assert.equal(row.lost, lost);
      assert.equal(!!h.cigar, !!row.seated);
      if (row.since != null) {
        if (reach < 0) reach = row.since;
        assert.equal(reach, row.since);
        assert.equal(s.action, "idle");
      }
      if (row.seated && back < 0) back = t;
    } else if (lost >= 0 && ended < 0) ended = t;
    if (present !== !!h.cigar) {
      present = !!h.cigar;
      changes.push(t);
      assert.equal(!!headDrawnOf(JSON.parse(JSON.stringify(w))).cigar, present);
    }
  }
  console.log("CIGAR", JSON.stringify({ direct, id, start, release, v, nearest, hit, lost, reach, back, ended, changes }));
  assert(start && start < release - 42 && hit > release);
  assert.deepEqual(changes, direct ? [hit, back] : []);
  if (direct) assert(nearest < 0.03 && lost === hit && reach > lost && back > reach && ended > back);
  else assert(nearest > 0.03 && lost === -1);
}, 60000);
