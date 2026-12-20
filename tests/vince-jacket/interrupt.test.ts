import assert from "node:assert/strict";
import { Mesh, Vector3 } from "three";
import { it } from "vitest";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { dist } from "../../src/hands/math";
import { gestureAt } from "../../src/scenes/men/gesture";
import { guardPoseAt } from "../../src/scenes/men/guardplay";
import { resetPick } from "../../src/scenes/men/toothpick";
import { lineOnDisk, parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { ownPlacesOf } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";
import { play } from "./controller";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const lost = 1609, lift = 1724, cut = 1764, touch = cut + 12 * k;
const retry = cut + 32 * k, seat = retry + 16 * k, done = retry + 40 * k;

async function model(tier: "rough" | "film") {
  const body = await parseGlb(repoPath("public", "assets", "men", "vince-body." + tier + ".glb"));
  const file = await parseGlb(repoPath("public", "assets", "men", "vince-head." + tier + ".glb"));
  const head = headOf("Vince", tier, file.scene);
  const man = joinVince({ config, body: body.scene, animations: body.animations, tier, head, stepped: false,
    lines: { get: id => id ? lineOnDisk(id) : null } });
  seatVince(man, config);
  reachVince(man, config);
  return man;
}

function draw(m: BuiltVince, w: World) {
  const { order } = m.drawAt(w, w.tick);
  m.root.updateMatrixWorld(true);
  const { node, home, rest } = m.head!.own!;
  const at = (name: string) => m.root.getObjectByName(name)!.getWorldPosition(new Vector3());
  const pad = at("index_3_R");
  const grip = home.localToWorld(node.position.clone().add(new Vector3(0.03892, -0.02325, 0.03455)));
  let visible = 0;
  m.root.traverseVisible(o => {
    if (o.name === node.name || (o instanceof Mesh && o.geometry === (node as Mesh).geometry)) {
      assert(o === node, "a second pick was drawn");
      ++visible;
    }
  });
  return { visible, pad, grip, left: at("hand_L"), right: at("hand_R"), line: order.includes("line"),
    matrix: node.matrixWorld.toArray(), atMouth: node.position.distanceTo(new Vector3(...rest)) < 0.02 };
}

// Lock the existing clock, including its one interruption before delivery.
// Accept neither a postponed guard nor a replacement that starts over twice.
function lifecycle(w: World) {
  const t = w.tick, s = w.men.Vince, p = s.replacingPick;
  const inMouth = t <= lost || t >= seat;
  const places = ownPlacesOf(w).filter(o => o.thing === "toothpick");
  assert.equal(places.length, Number(inMouth), "shop guard " + t);
  if (inMouth) assert(places[0].byBone && places[0].man === "Vince");
  assert.equal(!!s.own?.toothpick, inMouth);
  assert.equal(p?.lost, t > lost && t < done ? lost : undefined);
  assert.equal(p?.since, t >= lift && t < cut ? lift : t >= retry && t < done ? retry : undefined);
  assert.equal(!!p?.seated, t >= seat && t < done);
  const g = gestureAt(s, t, k);
  if (t < cut || t >= retry) {
    assert.notEqual(g?.id, "C14.07");
    return;
  }
  assert(g?.id === "C14.07" && s.gesture?.since === cut && s.gesture.event === "hands.jacket.vince");
  assert.deepEqual([g.rise, g.hold, g.fall], [12, 8, 12]);
  const guard = guardPoseAt(w, "Vince", t, k);
  if (t < cut + k) return;
  assert(guard?.id === "C14.07" && !guard.L && guard.R.share === g.share);
  assert(dist(guard.R.at, s.own!.jacket!) < 0.03);
  assert.equal(g.share === 1, t >= touch && t < touch + 9 * k);
  return guard.R;
}

function observe(m: BuiltVince) {
  const tier = m.head!.set;
  type Pose = ReturnType<typeof draw>;
  const seek: { frame: World; pose: Pose }[] = [];
  const peak = { left: 0, right: 0 };
  const history: Pose[] = [];
  let tucked = 0, miss = 0, samples = 0, full = 0;
  return {
    step(w: World, target: ReturnType<typeof lifecycle>) {
      const t = w.tick, pose = draw(m, w);
      const { visible, pad, grip, atMouth } = pose;
      // Check both consecutive frames AND the four-tick steps including
      // each offset inside a held step, not just the cut's two key poses.
      if (t >= lift) {
        ++samples;
        for (const prev of [history.at(-1), history.at(-k)]) if (prev) {
          for (const hand of ["left", "right"] as const)
            peak[hand] = Math.max(peak[hand], pose[hand].distanceTo(prev[hand]));
        }
        history.push(pose);
      }
      if (target) {
        assert(pose.line, "missing jacket guard " + t);
        if (target.share === 1) {
          ++full;
          miss = Math.max(miss, pad.distanceTo(new Vector3(...target.at)));
        }
      }
      if (t <= lost || t >= seat) {
        assert(visible === 1 && atMouth, tier + " missing seated pick " + t);
        if (t === seat) assert(grip.distanceTo(pad) < 0.005);
      } else if ((t >= lift + k && t < retry) || t >= retry + k) {
        if (t < retry && !visible && !tucked) tucked = t;
        if (t >= retry || !tucked) {
          assert.equal(visible, 1, tier + " lost finger pick " + t);
          assert(grip.distanceTo(pad) < 0.005, tier + " detached pick " + t);
        } else assert.equal(visible, 0, "pick reappeared before retry");
      } else assert.equal(visible, 0);
      if ([lost + 1, cut - 1, cut, cut + 1, cut + 7, touch - 1, touch, touch + k, retry, retry + k,
        seat - 1, seat, done].includes(t)) seek.push({ frame: JSON.parse(JSON.stringify(w)), pose });
    },
    check() {
      const mm = (d: number) => Math.round(d * 10000) / 10;
      console.log(tier, { samples, tucked, full, leftMM: mm(peak.left), rightMM: mm(peak.right), missMM: mm(miss) });
      assert.equal(samples, 2060 - lift + 1);
      assert.equal(full, 9 * k);
      assert(miss < 0.003);
      assert.equal(seek.length, 13);
      for (const { frame, pose } of [...seek].reverse().concat(seek)) {
        const replay = draw(m, frame);
        assert.equal(replay.visible, pose.visible);
        for (const key of ["pad", "left", "right", "grip"] as const)
          assert(replay[key].distanceTo(pose[key]) < 1e-8, tier + " seek " + key + " " + frame.tick);
        assert(replay.matrix.every((v, i) => Math.abs(v - pose.matrix[i]) < 1e-8));
      }
      // Reset on a copy of the actual interruption, never on the live run.
      const reset = seek.find(row => row.frame.tick === cut + 1)!.frame;
      resetPick(reset);
      assert(!reset.men.Vince.replacingPick);
      const clean = draw(m, reset);
      assert(clean.visible === 1 && clean.atMouth);
      return { tier, peak, tucked };
    },
  };
}

it("Vince carries the interrupted pick to his lapel, guards it on time, then fits exactly one", async () => {
  await readTheList();
  assert.equal(k, 4);
  const men = await Promise.all([model("rough"), model("film")]);
  try {
    const observers = men.map(observe);
    play(w => {
      const target = lifecycle(w);
      for (const observer of observers) observer.step(w, target);
    });
    const rows = observers.map(observer => observer.check());
    for (const { tier, peak, tucked } of rows) {
      assert(peak.left < 0.06 && peak.right < 0.06, tier + " wrist snap " + JSON.stringify(peak));
      // One whole visible contact step, then stow during the lapel hold.
      assert(tucked >= touch + k && tucked < touch + 9 * k && tucked % k === 0, tier + " tucked at " + tucked);
    }
    assert.equal(rows[0].tucked, rows[1].tucked);
  } finally {
    for (const m of men) m.dispose();
  }
}, 120_000);
