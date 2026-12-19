// Seed 1987, no sound-list read. B12367 original left trajectory (not the clearance variant).
// Only shop setup is a buy press. The game and the watch get controller poses/buttons, never moves.
import { createHash } from "node:crypto";
import { nightKeeper, readyForLobby } from "../src/capture/remember";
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
import { FAN_ID, ROWS } from "../src/scenes/table";
import { handOf } from "../src/scenes/table/cards";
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

export function swapExitControllers(leave: boolean, inspect: (w: World) => void, { dwell = 0, stop = 3887, multi = false } = {}) {
  const keeper = nightKeeper("live", () => null);
  const n = startNight({ mode: multi ? "live" : "capture", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config), hash = createHash("sha256");
  const script = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let lean: Vec3 = [0, 0, 0], offset: Vec3 = [0, 0, 0], open = false, flick = -1;
  const watch: Partial<Record<HandSide, Pose>> = {};
  const xr = headsetSource((t, world) => {
    if (watch.left && watch.right) {
      const sample = { left: frame(watch.left), right: frame(watch.right), head: first.head };
      hash.update(JSON.stringify(sample));
      return sample;
    }
    const a = script.at(t, world), left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    if (flick >= 0) {
      const i = flick++;
      offset = [0, .115 * Math.max(0, Math.min(1, i/22, (78-i)/22)), -.15 * Math.max(0, Math.min(1, (i-44)/8, (78-i)/24))];
    }
    left.grip.p = add(left.grip.p, offset);
    if (open) left.trigger = left.squeeze = 0;
    const l = add(a.hands.left.wrist.p, offset), r = a.hands.right.wrist.p;
    const L = shoulderOf("left"), R = shoulderOf("right");
    lean = lerp3(lean, limit(farther(follow(L,l,REACH.comfortM), follow(R,r,REACH.comfortM))), REACH.headFollow);
    for (let i = 0; i < 3; i++) lean = limit(add(lean, farther(follow(add(L,lean),l,REACH.stretchM), follow(add(R,lean),r,REACH.stretchM))));
    const sample = { head: { ...a.head, p: add(a.head.p, lean) }, left: { ...left, joints: null }, right: { ...right, joints: null } };
    hash.update(JSON.stringify(sample));
    return sample;
  }, first);
  n.setSource({ name: "controllers", at(t, world) {
    const input = xr.at(t, world);
    if (t === (multi ? 3185 : 2800)) input.presses.push("shop.buy:beer");
    return input;
  } });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      if (w.tick >= stop) throw Error("missed controller cue");
      n.engine.step(1);
      if (xr.kinds().left !== "controller" || xr.kinds().right !== "controller" || !w.hands.left.tracked || !w.hands.right.tracked)
        throw Error("tracking lost at " + w.tick);
      inspect(w);
    }
  };
  const until = (ok: () => boolean) => { while (!ok()) step(); };
  const play = (...steps: ScriptStep[]) => { script.add(steps); step(); until(() => script.idle()); };
  const prompt = (what: string) => until(() => w.game.pending?.actor === "You" && w.game.pending.what === what);
  const mine = () => handOf(w.things, "You");
  prompt("ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  prompt("turn");
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  prompt("draw");
  play({ do: "pull", hand: "left", card: 2 });
  flick = 0;
  script.add([{ do: "toss", hand: "left", toward: [.18,.02] }, { do: "rest", hand: "left" }]);
  until(() => !!w.things.cardThrows?.some(x => x.id === "card.3"));
  until(() => mine()[2].data.spot === "row" && !!mine()[2].data.path);
  until(() => mine()[2].asleep && !mine()[2].data.path && script.idle());
  flick = -1;
  play({ do: "take", hand: "left", thing: "card.3" });
  const target = sub(mine()[1].p, mine()[2].p);
  for (let i = 1; i <= 30; i++) { offset = lerp3([0,0,0], target, i/30); step(); }
  step(12);
  open = true; step();
  for (let i = 1; i <= 30; i++) { offset = lerp3(target, [0,0,0], i/30); step(); }
  play({ do: "drop", hand: "left" }, { do: "rest", hand: "left" });
  play({ do: "put", hand: "right", at: [...ROWS.You.at] }, { do: "rest", hand: "right" });
  step(60);
  const prefix = hash.copy().digest("hex");
  open = false;
  play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: multi ? [0,1,3] : [1] }, false)!);
  until(() => w.tick === (multi ? 3272 : 2913));
  if (leave) {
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
    aim("watch", .07); aim("watch", 0); aim("watch", .07); aim("leave", .07); step(dwell); aim("leave", 0);
  }
  step(stop - w.tick);
  const again = (read: (world: World) => void) => {
    if (!readyForLobby(w, false) || w.room.lamp.level !== 0 || !keeper.keep(w)) throw Error("lobby not ready");
    const memory = keeper.start();
    const next = startNight({ mode:"live", preset:"night.first", seed:1987, byHands:true, autoplay:false, memory });
    const v = next.engine.world;
    const fresh = scriptedHands(config, tablePort, createRandom(v.seed), [], { fingersOnly:true });
    const source = headsetSource((t, world) => {
      if (t < 30) return {left:frame(watch.left!),right:frame(watch.right!),head:first.head};
      const a = fresh.at(t,world);
      return { head:a.head, left:{...emulatedController(a.hands.left),joints:null}, right:{...emulatedController(a.hands.right),joints:null} };
    },first);
    next.setSource(source);
    read(v);
    const wait = (what: string) => {
      while (v.game.pending?.actor !== "You" || v.game.pending.what !== what) {
        if (v.tick >= 3500) throw Error("fresh visit missed " + what);
        next.engine.step(1);
        if (source.kinds().left !== "controller" || source.kinds().right !== "controller") throw Error("fresh source lost");
        read(v);
      }
    };
    wait("ante");
    fresh.add(scriptFor(config,tablePort,v,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    wait("turn");
    return { carried:memory.nightsPlayed, kept:keeper.kept(), skipped:fresh.skipped };
  };
  return { prefix, hash: hash.digest("hex"), skipped: script.skipped, bought: w.shop.bought.map(x => x.item), held: w.shop.held.length, again };
}
