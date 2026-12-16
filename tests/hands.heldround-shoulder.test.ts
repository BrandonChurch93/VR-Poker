/**
 * THE HELD FAN GOES ROUND WITH THE HAND, NEVER PUT THERE IN ONE TICK (the lead's B8353, Dec 16, 2026).
 * The hand is kept out of a man's head as drawn (src/hands) and goes round it under his jaw and over his
 * shoulder; the fan it holds is kept out by the table (things.ts, heldRound) and goes round his head and his
 * post. Where the two ways part, heldRound gave the fan back as put and it was by the hand in one tick
 * (MEASURED before the mend: Donnie at 20 mm a tick 444.9 mm in one tick). Read here on a night of the page's
 * own systems, the right hand by a script of inputs, nothing said by hand, all bars by ticks.
 */
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { Quat, Vec3 } from "../src/core/world";
import { FAN_ID, HAND, spotOf } from "../src/scenes/table";

type Drawn = { p: Vec3; q: Quat; halfM: Vec3; radiusM: number };
const far3 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turned = (q: Quat, v: Vec3): Vec3 => {
  const tx = (q[1] * v[2] - q[2] * v[1]) * 2, ty = (q[2] * v[0] - q[0] * v[2]) * 2, tz = (q[0] * v[1] - q[1] * v[0]) * 2;
  return [v[0] + q[3] * tx + (q[1] * tz - q[2] * ty), v[1] + q[3] * ty + (q[2] * tx - q[0] * tz), v[2] + q[3] * tz + (q[0] * ty - q[1] * tx)];
};
const LEAD = 80, AFTER = 80, PAST_M = 0.35;

const carried = (man: "Vince" | "Donnie" | "Sal", speed: number) => {
  const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
  const world = n.engine.world;
  const head = (): Drawn | undefined => (world.men[man] as unknown as { headDrawn?: Drawn }).headDrawn;
  const d0 = head()!;
  const p0: Vec3 = [d0.p[0], d0.p[1], d0.p[2]];
  const o = HAND.gripOffset, t0 = world.tick;
  const from: Vec3 = [p0[0] < 0 ? -0.2 : 0.2, 1.3, 0.25];
  const len = far3(from, p0);
  const to = from.map((f, k) => p0[k] + ((p0[k] - f) * PAST_M) / len) as Vec3;
  const steps = Math.max(1, Math.ceil(far3(from, to) / speed));
  const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You");
  const at0 = [0, 1, 2].map((k) => mine.reduce((s, t) => s + t.p[k], 0) / mine.length + (k === 1 ? 0.01 : 0)) as Vec3;
  const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const rows: ScriptRow[] = [];
  const hand = (tick: number, p: Vec3) => rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] }, pinch: 1, holds: FAN_ID } });
  hand(0, at0);
  for (let i = 1; i <= 30; i++) hand(10 + i, between(at0, from, i / 30));
  for (let i = 1; i <= steps; i++) hand(LEAD + i, between(from, to, i / steps));
  n.setSource(scriptedSource(rows, config));
  const fan = () => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  const was = new Map<string, Vec3>();
  let most = 0, mostAt = -1, inHead = 0, held = 0, cards = 0, inHand = 0, away = 0, awayTicks = 0, handMost = 0;
  let wasW: Vec3 | null = null;
  for (let i = 1; i <= LEAD + steps + AFTER; i++) {
    n.engine.step(1);
    const c = fan();
    const d = head()!;
    const w = world.hands.right.wrist.p;
    if (i > LEAD && world.hands.right.holds === FAN_ID) held++;
    const mid = c[Math.floor(c.length / 2)];
    // The fan in the hand: the middle card from the wrist on the last tick before the carry.
    if (i === LEAD && mid) inHand = far3(mid.p, w);
    if (i > LEAD) {
      cards = c.length;
      if (wasW) handMost = Math.max(handMost, far3(w, wasW));
      const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
      let inNow = false;
      for (const t of c) {
        const b = was.get(t.id);
        if (b) { const st = far3(t.p, b); if (st > most) { most = st; mostAt = i; } }
        const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
        if ((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1) inNow = true;
      }
      if (inNow) inHead++;
      if (mid) { const off = Math.abs(far3(mid.p, w) - inHand); if (off > 0.001) awayTicks++; away = Math.max(away, off); }
    }
    for (const t of c) was.set(t.id, [t.p[0], t.p[1], t.p[2]]);
    wasW = [w[0], w[1], w[2]];
  }
  const c = fan();
  const mid = c[Math.floor(c.length / 2)];
  const end = mid ? Math.abs(far3(mid.p, world.hands.right.wrist.p) - inHand) : Infinity;
  return { cards, held, carry: steps + AFTER, ticks: LEAD + steps + AFTER, most, mostAt, inHead, away, awayTicks, end, handMost };
};

describe("the held fan and the hand kept out of a man's head as drawn (B8353)", () => {
  for (const man of ["Vince", "Donnie", "Sal"] as const) {
    it(`the fan carried through the middle of ${man}'s head at 20 and 40 mm a tick and 0.35 m past, the hand itself kept out of his head: no card of the fan steps over 50 mm or 2.5 times the script's step in a tick, no card's middle is in his head, and the fan is in the hand again at the end`, () => {
      const lines: string[] = [];
      for (const speed of [0.02, 0.04]) {
        const g = carried(man, speed);
        const said = `${man}, ${speed * 1000} mm a tick`;
        lines.push(`${said}: ${g.ticks} ticks, a card's largest step ${(g.most * 1000).toFixed(1)} mm (tick ${g.mostAt}), the hand's ${(g.handMost * 1000).toFixed(1)} mm; ticks with a card's middle in his head ${g.inHead}; the fan away from its place in the hand on ${g.awayTicks} ticks, ${(g.away * 1000).toFixed(1)} mm at the most, ${(g.end * 1000).toFixed(3)} mm at the end`);
        expect(g.held, `${said}: ticks of the carry and after with the fan held`).toBe(g.carry);
        expect(g.cards, `${said}: cards in the fan`).toBe(5);
        expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
        expect(g.most, `${said}: a card's largest step in a tick (tick ${g.mostAt})`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
        expect(g.end, `${said}: the fan from its place in the hand at the end`).toBeLessThan(0.001);
      }
      console.log(lines.join("\n"));
    }, 120000);
  }
});
