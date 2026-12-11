// The hands builder (the lead's B6375, 5): what lifts the world's wrist over the source's wrist in the tipped-glass
// starts. Read-only; no take is changed. Darts, RIGHT hand, ten seeds, night.later, the tree's own way.
// Each tick to the hold (or 150): the lift (world wrist y less the source's wrist y), and at the tick of the most
// lift: more.around, more.blocked, more.blockedBy, how far glass.You's own up leans from up, and the lowest ball of
// the hand set at the SOURCE's wrist, under the felt, with the thumb laid round as it is and with it not laid round.
//   npx tsx /tmp/wp/fo4/around.print.ts > /tmp/wp/fo4/around.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { FiveFingers, HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
const hand: HandSide = "right";
const mm = (v: number): string => (v * 1000).toFixed(1);
const lowest = (pose: Pose, pinch: number, curl: FiveFingers, around: number): { under: number; ball: string } => {
  const pts = handPoints(hand, pose, pinch, curl, around);
  const balls: { c: Vec3; r: number; n: string }[] = [
    { c: pose.p, r: HAND.wristRadius, n: "wrist" }, { c: add(pose.p, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius, n: "palm" },
    ...pts.tips.map((c, i) => ({ c, r: HAND.tipRadius, n: `tip ${i}` })), ...pts.knuckles.map((c, i) => ({ c, r: HAND.knuckleRadius, n: `knuckle ${i}` })),
  ];
  let best = { under: -Infinity, ball: "none" };
  for (const b of balls) { const u = feltY - (b.c[1] - b.r); if (u > best.under) best = { under: u, ball: b.n }; }
  return best;
};
for (const seed of [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push("shop.buy:darts"); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 40 * hz && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= 3 && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id === null) { console.log(`AROUND darts right ${seed}: NOT SERVED`); continue; }
  for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  const glass = world.things.list.find((x) => x.id === "glass.You")!;
  const lean = (): number => (Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (glass.q[0] * glass.q[0] + glass.q[2] * glass.q[2])))) * 180) / Math.PI;
  hands.add([{ do: "take", hand, thing: id }]);
  let most = { lift: -Infinity, tick: 0, says: "" };
  let hold = -1;
  for (let t = 1; t <= 150 && hold < 0; t++) {
    night.engine.step(1);
    const st = world.hands[hand];
    if (st.holds === id) { hold = t; break; }
    const m = (world.hands as unknown as { more: Record<HandSide, { real: Pose; around?: number; blocked: boolean; blockedBy: unknown; lag: number }> }).more[hand];
    const lift = st.wrist.p[1] - m.real.p[1];
    if (lift > most.lift) {
      const a = m.around ?? 0;
      const withA = lowest(m.real, st.pinch, st.curl, a);
      const without = lowest(m.real, st.pinch, st.curl, 0);
      most = { lift, tick: t, says: `around ${a.toFixed(3)}, blocked ${m.blocked}, blockedBy ${m.blockedBy === null ? "null" : JSON.stringify(m.blockedBy)}, lag ${mm(m.lag)} mm, glass.You leans ${lean().toFixed(1)} deg; ` +
        `the hand's lowest ball at the source's wrist: thumb laid round as it is ${mm(withA.under)} mm under the felt (${withA.ball}), not laid round ${mm(without.under)} mm (${without.ball})` };
    }
  }
  console.log(`AROUND darts right ${seed}: ${hold >= 0 ? `held on tick ${hold}` : "never held in 150 ticks"}; glass.You leans ${lean().toFixed(1)} deg at the end; most lift ${mm(most.lift)} mm on tick ${most.tick}: ${most.says}`);
}
