/**
 * THE FAN TRULY BEHIND THE DRAWN HAND, THEN THE SCRIPT'S HAND JUMPS (the lead's B8360, Dec 16, 2026: "an actual
 * lag and recovery stress case in place of the invalid 40 mm premise ... not a smaller number").
 * With the hand itself kept out of a man's head as drawn (src/hands), a jump "3 and 8 ticks past his seat's
 * axis" no longer finds the fan behind at head height (MEASURED 14 to 27 mm at 1.346 m): the hand is held there
 * with it. Here the tick of the jump is not said by hand. A first pass carries the fan the whole way and reads on
 * which tick the middle card is furthest behind its place in the drawn hand; the second pass is the same night
 * to that tick, and there the script's hand jumps. The premise keeps its number: 40 mm behind or more on the
 * tick before. All bars are by ticks; nothing is read from a clock.
 */
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { Quat, Vec3 } from "../src/core/world";
import { FAN_ID, HAND, SEATS, spotOf } from "../src/scenes/table";

type Drawn = { p: Vec3; q: Quat; halfM: Vec3; radiusM: number };
type Man = "Vince" | "Donnie" | "Sal";
const far3 = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turned = (q: Quat, v: Vec3): Vec3 => {
  const tx = (q[1] * v[2] - q[2] * v[1]) * 2, ty = (q[2] * v[0] - q[0] * v[2]) * 2, tz = (q[0] * v[1] - q[1] * v[0]) * 2;
  return [v[0] + q[3] * tx + (q[1] * tz - q[2] * ty), v[1] + q[3] * ty + (q[2] * tx - q[0] * tz), v[2] + q[3] * tz + (q[0] * ty - q[1] * tx)];
};
const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const LEAD = 80, PAST_M = 0.35, AFTER = 100, BEHIND_M = 0.04;

/** `legs`: where the script's hand is from the jump on, each for `ticks` ticks; the last one stays. */
type Jump = { at: number; legs: { to: "far" | "felt"; ticks: number }[] };

const night = (man: Man, speed: number, axisY: number | null, jump: Jump | null) => {
  const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
  const world = n.engine.world;
  const head = (m: Man): Drawn | undefined => (world.men[m] as unknown as { headDrawn?: Drawn }).headDrawn;
  const d0 = head(man)!;
  const o = HAND.gripOffset, t0 = world.tick;
  const aim: Vec3 = axisY === null ? [d0.p[0], d0.p[1], d0.p[2]] : [SEATS[man].at[0], axisY, SEATS[man].at[1]];
  const from: Vec3 = [aim[0] < 0 ? -0.2 : 0.2, 1.3, 0.25];
  const len = far3(from, aim);
  const to = from.map((f, k) => aim[k] + ((aim[k] - f) * PAST_M) / len) as Vec3;
  const steps = Math.max(1, Math.ceil(far3(from, to) / speed));
  const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You");
  const at0 = [0, 1, 2].map((k) => mine.reduce((s, t) => s + t.p[k], 0) / mine.length + (k === 1 ? 0.01 : 0)) as Vec3;
  const rows: ScriptRow[] = [];
  const hand = (tick: number, p: Vec3) => rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] }, pinch: 1, holds: FAN_ID } });
  hand(0, at0);
  for (let i = 1; i <= 30; i++) hand(10 + i, between(at0, from, i / 30));
  const carry = jump ? jump.at - 1 : steps;
  for (let i = 1; i <= carry; i++) hand(LEAD + i, between(from, to, i / steps));
  let total = LEAD + steps + AFTER;
  let last: Vec3 = to;
  if (jump) {
    let i = jump.at;
    for (const leg of jump.legs) {
      last = leg.to === "far" ? to : from;
      for (let k = 0; k < leg.ticks; k++) hand(LEAD + i++, last);
    }
    total = LEAD + i - 1 + AFTER;
  }
  n.setSource(scriptedSource(rows, config));
  const fan = () => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  const was = new Map<string, Vec3>();
  let wasGrip: Vec3 | null = null;
  const from1: number[] = []; // by tick: the middle card from the drawn hand's grip
  const away: boolean[] = []; // by tick: the table's own marks say the fan is away from where it sits by the hand
  let over = 0, overAt = -1, worst = 0, most = 0, mostHand = 0, inHead = 0, held = 0, cards = 0;
  const k0 = jump ? LEAD + jump.at : LEAD + 1;
  for (let i = 1; i <= total; i++) {
    n.engine.step(1);
    const c = fan();
    const w = world.hands.right.wrist.p;
    const grip: Vec3 = [w[0] + o[0], w[1] + o[1], w[2] + o[2]];
    const mid = c[Math.floor(c.length / 2)];
    from1[i] = mid ? far3(mid.p, grip) : NaN;
    away[i] = c.some((t) => "roundX" in t.data);
    if (i >= k0) {
      cards = c.length;
      if (world.hands.right.holds === FAN_ID) held++;
      const hs = wasGrip ? far3(grip, wasGrip) : 0;
      mostHand = Math.max(mostHand, hs);
      let inNow = false;
      for (const t of c) {
        const b = was.get(t.id);
        if (b) {
          const st = far3(t.p, b);
          most = Math.max(most, st);
          worst = Math.max(worst, st / Math.max(0.05 / 2.5, hs));
          if (st > Math.max(0.05, 2.5 * hs) + 1e-9) { over++; if (overAt < 0) overAt = i - k0; }
        }
        for (const m of ["Vince", "Donnie", "Sal"] as const) {
          const d = head(m);
          if (!d) continue;
          const own = turned([-d.q[0], -d.q[1], -d.q[2], d.q[3]], [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
          if ((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1) inNow = true;
        }
      }
      if (inNow) inHead++;
    }
    for (const t of c) was.set(t.id, [t.p[0], t.p[1], t.p[2]]);
    wasGrip = grip;
  }
  const w = world.hands.right.wrist.p;
  const end = from1[total];
  // Behind on each tick: further from the drawn hand than where it sits in it at the end.
  let furthest = 0, furthestAt = -1;
  for (let i = LEAD + 1; i <= LEAD + steps; i++) if (from1[i] - end > furthest) { furthest = from1[i] - end; furthestAt = i - LEAD; }
  // The first tick from the jump from which the fan is where it sits by the hand, and stays there.
  let back = total;
  while (back > k0 && !away[back] && Math.abs(from1[back] - end) < 0.001) back--;
  const handOff = far3([w[0] + o[0], w[1] + o[1], w[2] + o[2]], last);
  // What the hands say holds the drawn hand at the end: a man's part, a solid of the room, or nothing.
  const more = (world.hands as unknown as { more?: { right?: { blocked?: boolean; blockedBy?: { man: string; part: string } | null } } }).more?.right;
  const heldBy = more?.blockedBy ? `${more.blockedBy.man}.${more.blockedBy.part}` : more?.blocked ? "a solid" : "";
  return { steps, total, ticks: total - k0 + 1, held, cards, over, overAt, worst, most, mostHand, inHead, furthest, furthestAt, before: jump ? from1[k0 - 1] - end : 0, awayBefore: jump ? away[k0 - 1] : false, backIn: back + 1 - k0, awayEnd: away[total], handOff, heldBy, inHand: from1[LEAD], end };
};

const CASES: { man: Man; speed: number; axisY: number | null; said: string }[] = [
  { man: "Donnie", speed: 0.02, axisY: null, said: "through the middle of Donnie's head at 20 mm a tick" },
  { man: "Donnie", speed: 0.04, axisY: null, said: "through the middle of Donnie's head at 40 mm a tick" },
  { man: "Sal", speed: 0.04, axisY: null, said: "through the middle of Sal's head at 40 mm a tick" },
  { man: "Sal", speed: 0.02, axisY: null, said: "through the middle of Sal's head at 20 mm a tick" },
  { man: "Vince", speed: 0.02, axisY: 1.0, said: "through Vince's seat's axis at 1.000 m at 20 mm a tick" },
];
const JUMPS: { said: string; legs: Jump["legs"] }[] = [
  { said: "to his far side", legs: [{ to: "far", ticks: 1 }] },
  { said: "back to over the felt", legs: [{ to: "felt", ticks: 1 }] },
  { said: "to and fro eight times, 3 ticks each, then over the felt", legs: [...Array.from({ length: 8 }, (_, k) => ({ to: k % 2 ? "felt" : "far", ticks: 3 }) as Jump["legs"][number]), { to: "felt", ticks: 1 }] },
];

describe("the fan truly behind the drawn hand when the script's hand jumps: it comes back by its step (B8360)", () => {
  for (const c of CASES) {
    it(`the fan carried ${c.said}; on the tick it is furthest behind its place in the drawn hand (found by a first pass, 40 mm or more) the script's hand jumps to his far side, back over the felt, and to and fro: no card steps over 2.5 times the drawn hand's own step in that tick or 50 mm, no card's middle is in a head, and the fan sits by the hand again`, () => {
      const first = night(c.man, c.speed, c.axisY, null);
      const lines: string[] = [`first pass: ${first.steps} ticks of carry, the middle card furthest behind its place in the drawn hand ${(first.furthest * 1000).toFixed(1)} mm on tick ${first.furthestAt} of the carry`];
      expect(first.furthest, `${c.said}: the first pass finds the fan behind`).toBeGreaterThanOrEqual(BEHIND_M);
      for (const j of JUMPS) {
        // The script's hand is elsewhere on the tick after the fan is furthest behind.
        const g = night(c.man, c.speed, c.axisY, { at: first.furthestAt + 1, legs: j.legs });
        const said = `${c.said}, the script's hand jumps ${j.said}`;
        lines.push(`${j.said}: ${(g.before * 1000).toFixed(1)} mm behind on the tick before (the table's marks say away: ${g.awayBefore}); ${g.ticks} ticks read; a card's largest step ${(g.most * 1000).toFixed(1)} mm, the drawn hand's ${(g.mostHand * 1000).toFixed(1)} mm, at the worst ${g.worst.toFixed(2)} times; over the bar on ${g.over} ticks; ticks with a card's middle in a head ${g.inHead}; by the hand again and for good ${g.backIn} ticks after the jump; the drawn hand from the script at the end ${(g.handOff * 1000).toFixed(3)} mm${g.heldBy ? `, held there by ${g.heldBy}` : ""}`);
        expect(g.cards, `${said}: cards in the fan`).toBe(5);
        expect(g.held, `${said}: ticks with the fan held`).toBe(g.ticks);
        // THE PREMISE, its number kept: the fan is behind when the script jumps.
        expect(g.before, `${said}: the middle card behind its place in the drawn hand on the tick before`).toBeGreaterThanOrEqual(BEHIND_M);
        expect(g.awayBefore, `${said}: the table's own marks say the fan is away on the tick before`).toBe(true);
        // THE BAR, the table's own (tests/table.throwman, B3619 (3)), here of every card.
        expect(g.over, `${said}: ticks with a card's step over 2.5 times the drawn hand's own or 50 mm (first ${g.overAt} ticks after the jump, at the worst ${g.worst.toFixed(2)} times)`).toBe(0);
        expect(g.inHead, `${said}: ticks with a card's middle in a head`).toBe(0);
        // THE RECOVERY: the hand is on the script (or the hands name what holds it where the script ends in a solid),
        // the marks are off, and it was so before the last 20 ticks read.
        if (g.heldBy === "") expect(g.handOff, `${said}: the drawn hand from the script's at the end, nothing holding it`).toBeLessThan(1e-6);
        else expect(j.said, `${said}: the drawn hand is held at the end (${g.heldBy}); only his far side may end in a solid`).toBe("to his far side");
        expect(g.awayEnd, `${said}: the table's marks say the fan is away at the end`).toBe(false);
        expect(g.backIn, `${said}: ticks after the jump until the fan sits by the hand for good`).toBeLessThanOrEqual(g.ticks - 20);
      }
      console.log(`MEASURED ${c.said}:\n  ${lines.join("\n  ")}`);
    }, 240000);
  }
});
