// The hands' builder: what the made-up player's script is doing on the ticks where the left sleeve's cloth was read
// inside his roll and inside the ashtray's outline (SLEEVE_POINTS_READ.md), and what the script's own count of the
// hand's solid says there. Read only: no src line changed, no step added, no press, nothing drawn, no cloth posed.
// Each night (hand.whole; seeds 1987, 2, 5, 9) is stepped to the last tick asked. On each span (the cloth's first to
// last tick of a pair, 40 ticks more each side) it prints, as runs of ticks: the line in play and its hand
// (player-script.ts handsDoing: the script's own word), and what each hand holds (the world's). On the tick of
// the deepest cloth sample of each pair it prints the left hand's clear way to the thing BY THE SCRIPT'S SUM:
// src/hands/sources/scripted.ts 592 to 610 (solidClear) reckoned here in the tool, on the world's wrist and fingers
// of that tick (the hand as it stood; the script itself reads its asked poses ahead), with the ball that is nearest.
// And over the span the least of that sum, with its tick.
//   npx tsx /tmp/wp/fo16/step.print.ts > /tmp/wp/fo16/step.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { FiveFingers, HandSide, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { handsDoing } from "/home/user/workspace/VR-Poker/src/hands/player-script";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

type Span = { thing: string; from: number; to: number; deep: number };
const SPANS: Record<number, Span[]> = {
  1987: [{ thing: "roll.You.0", from: 4147, to: 4153, deep: 4148 }],
  2: [{ thing: "roll.You.0", from: 4352, to: 4518, deep: 4353 }, { thing: "ashtray", from: 4674, to: 4691, deep: 4685 }],
  5: [{ thing: "roll.You.0", from: 4700, to: 4879, deep: 4701 }, { thing: "ashtray", from: 5035, to: 5052, deep: 5046 }],
  9: [{ thing: "roll.You.0", from: 4660, to: 4824, deep: 4661 }, { thing: "ashtray", from: 4985, to: 4998, deep: 4993 }],
};
const MORE = 40;
const HAND_SIDE: HandSide = "left";
const mm = (v: number): string => (v * 1000).toFixed(2);

/** scripted.ts 592 to 610, against one thing: the least over the hand's balls of (how far outside the thing's round outline, how far over its top) less the ball's radius. */
const clearBy = (world: Readonly<World>, id: string): { clear: number; ball: string; radius: number; top: number; at: Vec3 } | null => {
  const o = tablePort.all(world).find((t) => t.id === id);
  if (!o) return null;
  const hand = world.hands[HAND_SIDE];
  const pose: Pose = hand.wrist;
  const curl = (hand.curl ?? [0, 0, 0, 0, 0]) as FiveFingers;
  const points = handPoints(HAND_SIDE, pose, hand.pinch ?? 0, curl);
  const balls: { c: Vec3; r: number; name: string }[] = [
    { c: pose.p as Vec3, r: HAND.wristRadius, name: "the wrist" },
    { c: add(pose.p as Vec3, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius, name: "the palm" },
    ...points.tips.map((c, k) => ({ c, r: HAND.tipRadius, name: `the end of finger ${k}` })),
    ...points.knuckles.map((c, k) => ({ c, r: HAND.knuckleRadius, name: `knuckle ${k}` })),
    ...HAND.watchColliders.map((w, k) => ({ c: add(pose.p as Vec3, rot(pose.q, w.at)), r: w.r, name: `the watch ${k}` })),
  ];
  const top = o.p[1] + o.halfHeight;
  let clear = Infinity; let ball = "";
  for (const b of balls) {
    const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
    const c = Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r;
    if (c < clear) { clear = c; ball = b.name; }
  }
  return { clear, ball, radius: o.radius, top, at: o.p as Vec3 };
};

for (const seed of [1987, 2, 5, 9]) {
  const spans = SPANS[seed]!;
  const last = Math.max(...spans.map((s) => s.to)) + MORE;
  const night = startNight({ preset: "hand.whole", seed });
  const world = night.engine.world;
  type Seg = { from: number; to: number; what: string };
  const segs = new Map<Span, Seg[]>();
  const least = new Map<Span, { clear: number; tick: number; ball: string }>();
  for (let t = 1; t <= last; t++) {
    night.engine.step(1);
    for (const s of spans) {
      if (t < s.from - MORE || t > s.to + MORE) continue;
      const d = handsDoing(night.engine.ctx.random);
      const what = `the line in play ${d ? `"${d.do}" by the ${d.hand} hand` : "none"}; left holds ${world.hands.left.holds ?? "nothing"}; right holds ${world.hands.right.holds ?? "nothing"}`;
      const list = segs.get(s) ?? [];
      const tail = list[list.length - 1];
      if (tail && tail.what === what && tail.to === t - 1) tail.to = t; else list.push({ from: t, to: t, what });
      segs.set(s, list);
      const c = clearBy(world, s.thing);
      if (c && t >= s.from && t <= s.to) {
        const l = least.get(s);
        if (!l || c.clear < l.clear) least.set(s, { clear: c.clear, tick: t, ball: c.ball });
      }
      if (t === s.deep) {
        const w = world.hands.left.wrist.p;
        console.log(`STEP seed ${seed} ${s.thing}, tick ${t} (the deepest cloth sample): ${what}; ${c ? `the thing at (${c.at[0].toFixed(3)}, ${c.at[2].toFixed(3)}), radius ${mm(c.radius)} mm; the left wrist ${mm(Math.hypot(w[0] - c.at[0], w[2] - c.at[2]))} mm across from its middle and ${mm(w[1] - c.top)} mm over its top; BY THE SCRIPT'S SUM the hand's solid is ${mm(c.clear)} mm clear of it, nearest ${c.ball}` : "the thing is not in the port's list"}`);
      }
    }
  }
  for (const s of spans) {
    const l = least.get(s);
    console.log(`STEP seed ${seed} ${s.thing}, ticks ${s.from} to ${s.to}: the least of the script's sum ${l ? `${mm(l.clear)} mm at tick ${l.tick}, nearest ${l.ball}` : "not read"}`);
    for (const g of segs.get(s) ?? []) console.log(`STEP seed ${seed} ${s.thing} span, ticks ${g.from} to ${g.to}: ${g.what}`);
  }
}
