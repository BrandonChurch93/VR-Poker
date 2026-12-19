import { createHash } from "node:crypto";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Pose, type Vec3, type World } from "../src/core/world";
import { add, len, lerp3, qSlerp, rot, scale, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { pressPose, watchPose } from "../src/hands/poses";
import { REACH } from "../src/hands/reach";
import { handPoints } from "../src/hands/skeleton";
import { shoulderOf } from "../src/hands/sleeve";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { emulatedController } from "../tools/emulator/controllers-map";

const frame = (p: Pose) => ({
  grip: { p: sub(p.p, rot(p.q, GRIP_TO_WRIST)), q: p.q }, trigger: 0, squeeze: 0, joints: null,
});
const farther = (a: Vec3, b: Vec3) => len(a) > len(b) ? a : b;
const limit = (v: Vec3) => len(v) > REACH.leanMostM ? scale(v, REACH.leanMostM / len(v)) : v;
const follow = (from: Vec3, to: Vec3, reach: number): Vec3 => {
  const d = sub(to, from);
  return len(d) > reach ? scale(d, 1 - reach / len(d)) : [0, 0, 0];
};

export function initialDeal(start: number, inspect: (w: World) => void, seed=1987) {
  const n = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config), hash = createHash("sha256");
  const script = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let lean: Vec3 = [0, 0, 0];
  const watch: Partial<Record<HandSide, Pose>> = {};
  const xr = headsetSource((t, world) => {
    if (watch.left && watch.right) {
      const sample = { left: frame(watch.left), right: frame(watch.right), head: first.head };
      hash.update(JSON.stringify(sample));
      return sample;
    }
    const a = script.at(t, world), left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    const l = a.hands.left.wrist.p, r = a.hands.right.wrist.p;
    const L = shoulderOf("left"), R = shoulderOf("right");
    lean = lerp3(lean, limit(farther(follow(L,l,REACH.comfortM), follow(R,r,REACH.comfortM))), REACH.headFollow);
    for (let i = 0; i < 3; i++) lean = limit(add(lean, farther(follow(add(L,lean),l,REACH.stretchM), follow(add(R,lean),r,REACH.stretchM))));
    const sample = { head: { ...a.head, p: add(a.head.p, lean) }, left: { ...left, joints: null }, right: { ...right, joints: null } };
    hash.update(JSON.stringify(sample));
    return sample;
  }, first);
  n.setSource({ name: "controllers", at(t, world) {
    const input = xr.at(t, world);
    return input;
  } });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      if (w.tick >= 1650) throw Error("missed controller cue");
      n.engine.step(1);
      if (xr.kinds().left !== "controller" || xr.kinds().right !== "controller" || !w.hands.left.tracked || !w.hands.right.tracked)
        throw Error("tracking lost at " + w.tick);
      inspect(w);
    }
  };
  const until = (ok: () => boolean) => { while (!ok()) step(); };
  const play = (...steps: ScriptStep[]) => { script.add(steps); step(); until(() => script.idle()); };
  const prompt = (what: string) => until(() => w.game.pending?.actor === "You" && w.game.pending.what === what);
  prompt("ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  if (start) {
    step(445-w.tick);
    watch.left = w.hands.left.wrist; watch.right = w.hands.right.wrist;
    const go = (s: HandSide, to: Pose, count: number) => {
      const from = watch[s]!;
      for (let i = 1; i <= count; i++) {
        watch[s] = { p: lerp3(from.p, to.p, i/count), q: qSlerp(from.q, to.q, i/count) };
        step();
      }
      step(8);
    };
    go("left", watchPose(config, first.head.p), 36);
    // Aim the actual curled controller fingertip, not a straight tracked finger.
    const aim = (item: "watch" | "leave", off: number) => {
      const p = pressPose(config, w.hands.left.wrist, item, off);
      const c = controllerHand("right", frame(p), first.hands.right);
      const tip = (h: typeof c | typeof p) => handPoints("right", p, h.pinch, h.curl).tips[1];
      go("right", { p: add(p.p, sub(tip(p), tip(c))), q: p.q }, 18);
    };
    aim("watch", .07);
    if (!w.ui.helpOpen) { aim("watch", 0); aim("watch", .07); }
    step(start-w.tick);
    aim("leave", .07); aim("leave", 0);
  }
  step(1650-w.tick);
  return { hash: hash.digest("hex"), skipped: script.skipped };
}
