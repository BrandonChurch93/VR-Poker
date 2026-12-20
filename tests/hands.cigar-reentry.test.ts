import assert from "node:assert/strict";
import { it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { emptyWorld, stillInputs, type Pose, type ShopMade, type Vec3 } from "../src/core/world";
import { add, dist, lerp3, sub } from "../src/hands/math";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsTuning } from "../src/hands/tuning";
import { makeThing } from "../src/scenes/table/things";
import { CIGAR, cigarStep, newCigarMemory, playersCigarOf } from "../src/shop/cigar";

// The night owns the hands, box, made rows and resulting tabletop object. Only XR frames enter it.
for (const device of ["controller", "tracked"] as const) {
  it.each([false, true])(device + ": after tracking loss at the box (closed return: %s), only a fresh close takes one cigar", closed => {
    const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const e = n.engine, w = e.world, rest = stillInputs(0, config);
    const box = w.things.list.find(t => t.kind === "cigar_box")!;
    const near = add(box.p, [-0.12, 0.14, 0.04]);
    const raised = add(near, [-0.08, 0.11, 0]);
    const pose = (p: Vec3): Pose => ({ p, q: [0, 0, 0, 1] });
    const controller = (p: Vec3, trigger: number) => ({ grip: pose(sub(p, GRIP_TO_WRIST)), trigger, squeeze: 0, joints: null });
    let at = raised;
    const frame: HeadsetFrame = {
      head: pose(add(box.p, [-0.48, 0.53, 0.16])),
      left: controller(rest.hands.left.wrist.p, 0), right: controller(at, 0),
    };
    const xr = headsetSource(() => frame, rest);
    n.setSource(sessionInputs(xr, () => frame));
    const made: (ShopMade & { tick: number })[] = [];
    const seen = new Set<string>();
    let latched = 0, recovery = 0;
    const go = (phase: string, to: Vec3, trigger: number, ticks: number) => {
      const from = at;
      for (let i = 1; i <= ticks; i++) {
        at = lerp3(from, to, i / ticks);
        frame.right = phase === "lost" ? noHeadsetHand() : device === "controller"
          ? controller(at, trigger)
          : { ...noHeadsetHand(), joints: jointsOf("right", pose(at), trigger, [0, 0, 0, 0, 0]) };
        const tick = w.tick;
        e.step(1);
        assert.equal(xr.kinds().right, phase === "lost" ? "lost" : device);
        assert.equal(e.lastInputs!.presses.length, 0);
        const h = w.hands.right, m = w.hands.more.right;
        assert.equal(h.tracked, phase !== "lost");
        if (phase === "return") {
          if (m.recoveryStep) recovery++;
          if (m.awaitingOpen) latched++;
          assert.equal(!!m.awaitingOpen, closed);
          assert.equal(h.holds, null);
          assert(dist(h.wrist.p, box.p) <= CIGAR.boxReachM);
          if (closed) assert(h.pinch >= handsTuning.grabPinch);
        }
        for (const row of w.shop.made) if (row.kind === "cigar") made.push({ ...row, tick });
        const cigar = playersCigarOf(w);
        if (cigar) seen.add(cigar.id);
      }
    };
    go("rest", raised, 0, 90);
    go("reach", near, 0, 30);
    go("settle", near, 0, 20);
    assert.equal(made.length, 0);
    go("lost", near, 0, 18);
    const arrival = w.tick;
    go("return", near, Number(closed), 45);
    assert(recovery > 0 && recovery < 45);
    assert.equal(latched, closed ? 45 : 0);
    go("lift", raised, Number(closed), 24);
    go("open", raised, 0, 20);
    assert(!w.hands.more.right.awaitingOpen);
    go("reach", near, 0, 30);
    const fresh = w.tick, before = { made: made.slice(), seen: [...seen] };
    go("grip", near, 1, 35);
    const cigar = playersCigarOf(w);
    console.log("TAKE", JSON.stringify({ device, closed, arrival, recovery, latched, fresh, before, made, seen: [...seen] }));
    assert.deepEqual(before, { made: [], seen: [] }, "tracking return must not create a cigar");
    assert.equal(made.length, 1);
    assert(made[0].tick >= fresh);
    assert.equal(made[0].from, box.id);
    assert.equal(made[0].count, 1);
    assert.equal(cigar?.data.made, made[0].id);
    assert.deepEqual([...seen], [cigar!.id]);
  });
}

// The cigar starts lit by the actual step. Only positions change during the press.
it.each([false, true])("the ashtray keeps the foot out until lifted (lighter stays close: %s)", close => {
  const w = emptyWorld(config, 1987), mem = newCigarMemory();
  const tray = makeThing(w.things, "ashtray", [-0.152, 0.77, 0.182]);
  const clear = add(tray.p, [0, 0.18, 0]);
  const cigar = makeThing(w.things, "cigar", sub(clear, CIGAR.foot), { id: "made.1", data: { made: "made.1" }, where: "hand" });
  const lighter = makeThing(w.things, "lighter", add(clear, [0.07, 0, 0]), { where: "hand" });
  cigar.heldBy = "right";
  lighter.heldBy = "left";
  w.hands.right.holds = cigar.id;
  w.hands.left.holds = lighter.id;
  w.shop.lighterThing = lighter.id;
  w.shop.lighterLit = true;
  const step = () => cigarStep(w, undefined, ++w.tick, mem, false);
  const first = step();
  assert(first.lighted && first.state?.lit);
  assert.deepEqual(first.cues.map(c => c.cue), ["cigar.light"]);
  cigar.p = sub(tray.p, CIGAR.foot);
  if (close) lighter.p = add(tray.p, [0.07, 0, 0]);
  const pressed = Array.from({ length: 12 }, step);
  cigar.p = sub(clear, CIGAR.foot);
  lighter.p = add(clear, [0.07, 0, 0]);
  const relit = step(), next = step();
  const lights = pressed.flatMap(s => s.cues.map(c => c.cue));
  console.log("OUT", JSON.stringify({ close, first: first.state?.litTick, pressed: pressed.map(s => s.state?.litTick), lights, after: relit.state?.litTick }));
  assert.deepEqual(lights, [], "no cigar.light cues while the foot is pressed in the tray");
  assert(pressed.every(s => !s.lighted && s.state?.lit === false && s.state.litTick === null));
  assert(relit.lighted && relit.state?.lit && relit.state.litTick === 14);
  assert.deepEqual(relit.cues.map(c => c.cue), ["cigar.light"]);
  assert(next.state?.lit && !next.lighted && next.cues.length === 0);
});
