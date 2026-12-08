// THE WORLD HAND'S STEP UNDER keepOut (the lead's B3544 (3)). The table's row for the fan carried through the middle
// of Donnie's head (tests/table.throwman.test.ts, agent/blender-table 083b25d4) is red by name on the hands'
// keepOut (src/hands/system.ts): the table's builder MEASURED, at 20 mm a tick, the world's wrist stepping 30.6 to
// 36.6 mm on the ticks where the fan's middle card steps over his bar of 50 mm (the table's fan goes at 2 times
// the hand the world gives it), and standing up to 62.3 mm from where the script has it.
//
// The measure, the hands' own: the same night (startNight, the preset hand.before-draw, the seed of the config,
// nobody playing for the player); a script of inputs takes the fan in the right hand, lifts it to over the felt and
// carries it at `speed` a tick straight through the middle of the man's head where world.men.<man>.headDrawn says it
// on the tick the carry begins, and 0.35 m on. On every tick of the carry and 60 after: how far the world's right
// wrist steps, and how far it stands from where the script has it.
//
// THE BAR, written here before any mend: no step of the world's wrist over 25 mm, or over 1.25 times the script's
// step where that is more. It is half the table's bar for his middle card (50 mm, or 2.5 times the speed), because
// his fan goes at 2 times the hand. Asked of both men at 20 and 40 mm a tick.
// THE SECOND BAR (the lead's B3570 (1)), written here before any mend, from a reckoning of half round a ball: the
// world's wrist is first held on tick t at a distance R from the place the script's wrist has when the grip is at the
// head's middle. Were the hand a ball of R about that place and the wrist went round it from the first tick of touch
// at 1.25 times the script's step (the first bar), then with s the script's way in over R: the wrist stands
// sqrt((1 - s - cos 1.25 s)^2 + sin^2 1.25 s) R from the script, 1.04 R at the most (at s 1.2); it is half round after
// pi R / 1.25 steps of the script, which is 0.35 m past the middle after R + 0.35 m of them, so the wrist is back on
// the script (0.713 R - 0.07 m) / step ticks after the script's last row, or before it. The hand is not a ball, so:
// (a) the greatest distance from the script no more than 1.3 R; (b) the wrist within 5 mm of the script, to stay, by
// the script's last tick + (0.713 R - 0.07 m) / step (0 at the least) + 6 ticks. Both widths (1.3 against 1.04; 6
// ticks) are the hands' builder's own choice.
// A man whose row carries no headDrawn is NOT MET by name, as in tests/hands.head-drawn.test.ts: the men's commits
// write it, and this branch does not hold them.
//
// THE FAN AND HIS POST (the lead's B3584 (2)). The table has each man as a round post of SEATS.<man>.solidRadius about
// his seat's axis under his shoulders (things.ts, keepOut) and holds each card of a held fan out of it as an upright
// round thing 44.5 mm wide and tall from its middle; the hands have him there as a ball of 0.22 m, 0.35 m under his
// eyes. MEASURED on a scratch merge with agent/blender-table 1c03c4dd, the fan carried through Vince's seat's axis at
// 0.9 and 1.0 m: the middle card's place by the wrist alone stood up to 176.6 mm inside his post, on 12 to 35 ticks,
// and the table then took the card round his post at 1.62 to 2.37 times the world's wrist's step (24.3 to 48.3 mm, in
// the first bar), which is over the table's bar for it (58.7 against 50 mm at 20 mm a tick; 114.2 and 109.7 against
// 100 at 40). THE BAR, written here before any mend: on no tick does a card's place by the wrist alone (the five
// cards, each as it sat by the wrist on the tick before the carry) stand more than 1 mm inside his post, a card
// counting as in it where its middle is nearer his seat's axis than solidRadius + 44.5 mm and its lower end (its
// middle - 44.5 mm) is under his head's lower end as headDrawn has it on that tick. The 1 mm is the hands' builder's
// own choice. The first bar (the wrist's step) is asked on these carries too.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { Quat, Vec3 } from "../src/core/world";
import { FAN_MEN } from "../src/hands/system";
import { FAN, FAN_ID, FAN_PLATE_BELOW_MIDDLES_M, HAND, SEATS, kindOf } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

type Drawn = { p: Vec3; q: Quat; halfM: Vec3 };
type Man = "Vince" | "Donnie";
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const PAST_M = 0.35, LEAD = 80, AFTER = 60;
const STEP_MOST_M = 0.025, STEP_MOST_OF_SCRIPT = 1.25;
const OFF_MOST_OF_R = 1.3, BACK_M = 0.005, BACK_SPARE_TICKS = 6;

const CARD_M = 0.0445, IN_POST_M = 0.001;
const turned = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
/** How far a drawn head reaches under its middle: its half sizes along its own axes, turned by q. */
const headDown = (d: Drawn): number => {
  const [x, y, z, w] = d.q;
  const l = Math.hypot(x, y, z, w) || 1;
  const a = [2 * (x * y + z * w), l * l - 2 * (x * x + z * z), 2 * (y * z - x * w)].map((v) => v / (l * l));
  return Math.hypot(a[0]! * d.halfM[0], a[1]! * d.halfM[1], a[2]! * d.halfM[2]);
};

const carried = (man: Man, speed: number, axisY: number | null = null) => {
  const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
  const world = n.engine.world;
  const d0 = (world.men[man] as unknown as { headDrawn?: Drawn }).headDrawn;
  if (!d0) return null;
  const p0: Vec3 = [d0.p[0], d0.p[1], d0.p[2]];
  const o = HAND.gripOffset, t0 = world.tick;
  const from: Vec3 = [p0[0] < 0 ? -0.2 : 0.2, 1.3, 0.25];
  const aim: Vec3 = axisY === null ? p0 : [SEATS[man].at[0], axisY, SEATS[man].at[1]];
  const len = far(from, aim);
  const to = from.map((f, k) => aim[k]! + ((aim[k]! - f) * PAST_M) / len) as Vec3;
  const steps = Math.max(1, Math.ceil(far(from, to) / speed));
  const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You");
  const at0 = [0, 1, 2].map((k) => mine.reduce((sum, t) => sum + t.p[k]!, 0) / Math.max(1, mine.length) + (k === 1 ? 0.01 : 0)) as Vec3;
  const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const rows: ScriptRow[] = [];
  const asked = new Map<number, Vec3>();
  const hand = (tick: number, p: Vec3) => {
    const wrist: Vec3 = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
    asked.set(tick, wrist);
    rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p: wrist, q: [0, 0, 0, 1] }, pinch: 1, holds: FAN_ID } });
  };
  hand(0, at0);
  for (let i = 1; i <= 30; i++) hand(10 + i, between(at0, from, i / 30));
  for (let i = 1; i <= steps; i++) hand(LEAD + i, between(from, to, i / steps));
  n.setSource(scriptedSource(rows, config));
  let was: Vec3 | null = null, want: Vec3 | null = null, held = false;
  let most = 0, mostAt = -1, off = 0, offAt = -1, over = 0;
  // the second bar: the first tick of touch, R, and the last tick the wrist stands over BACK_M from the script
  const mid: Vec3 = [aim[0] - o[0], aim[1] - o[1], aim[2] - o[2]];
  // the fan and his post: each card as it sits by the wrist on the tick before the carry
  const fan = () => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && t.heldBy !== null);
  let sat: Vec3[] | null = null;
  let inPost = 0, deepest = 0, deepestAt = -1;
  const postR = SEATS[man].solidRadius + CARD_M;
  let touchAt = -1, R = 0, lastOff = -1;
  const bar = Math.max(STEP_MOST_M, STEP_MOST_OF_SCRIPT * speed);
  const overAt: string[] = [];
  for (let i = 1; i <= LEAD + steps + AFTER; i++) {
    n.engine.step(1);
    // the script's row of tick i-1 is the one the step just taken has read (the world's tick stood at t0 + i - 1)
    want = asked.get(i - 1) ?? want;
    if (world.hands.right.holds === FAN_ID) held = true;
    const w = world.hands.right.wrist.p;
    const now: Vec3 = [w[0], w[1], w[2]];
    const wq = world.hands.right.wrist.q;
    if (i === LEAD + 1) sat = fan().map((t) => turned([-wq[0], -wq[1], -wq[2], wq[3]], [t.p[0] - w[0], t.p[1] - w[1], t.p[2] - w[2]]));
    const d = (world.men[man] as unknown as { headDrawn?: Drawn }).headDrawn;
    if (sat && d && i > LEAD + 1) {
      const under = d.p[1] - headDown(d);
      let deep = 0;
      for (const r of sat) {
        const c = turned(wq, r);
        const at: Vec3 = [w[0] + c[0], w[1] + c[1], w[2] + c[2]];
        if (at[1] - CARD_M < under) deep = Math.max(deep, postR - Math.hypot(at[0] - SEATS[man].at[0], at[2] - SEATS[man].at[1]));
      }
      if (deep > IN_POST_M) inPost++;
      if (deep > deepest) { deepest = deep; deepestAt = i; }
    }
    if (was && i > LEAD + 1) {
      const st = far(now, was);
      if (st > most) { most = st; mostAt = i; }
      if (st > bar) { over++; if (overAt.length < 6) overAt.push(`tick ${i} ${(st * 1000).toFixed(1)} mm`); }
      if (want) { const d = far(now, want); if (d > off) { off = d; offAt = i; } if (d > BACK_M) lastOff = i; }
      if (touchAt < 0 && world.hands.more.right.blocked && world.hands.more.right.blockedBy) { touchAt = i; R = far(now, mid); }
    }
    was = now;
  }
  const backBar = LEAD + steps + Math.ceil(Math.max(0, 0.713 * R - 0.07) / speed) + BACK_SPARE_TICKS;
  return { held, most, mostAt, off, offAt, over, overAt, bar, ticks: LEAD + steps + AFTER, touchAt, R, lastOff, backBar, last: LEAD + steps, cards: sat ? sat.length : 0, inPost, deepest, deepestAt };
};

describe("the world hand's step under keepOut: the fan carried through the middle of a man's head in a night (B3544 (3))", () => {
  it(`hand.before-draw, the seed of the config, the right hand by a script of inputs through the middle of Vince's and of Donnie's drawn head at 20 and 40 mm a tick and ${PAST_M} m past: no step of the world's wrist over ${STEP_MOST_M * 1000} mm or ${STEP_MOST_OF_SCRIPT} times the script's step`, async () => {
    await readTheList();
    const lines: string[] = [], off: string[] = [];
    for (const man of ["Vince", "Donnie"] as const) {
      for (const speed of [0.02, 0.04]) {
        const g = carried(man, speed);
        const said = `${man}, ${(speed * 1000).toFixed(0)} mm a tick`;
        if (!g) { lines.push(`${said}: world.men.${man}.headDrawn is not written`); off.push(`${said}: headDrawn is not written (NOT MET until the men's commits)`); continue; }
        lines.push(`${said}: the fan in the hand ${g.held}; ${g.ticks} ticks; the world's wrist steps ${(g.most * 1000).toFixed(1)} mm at the most (tick ${g.mostAt} of the script; the bar ${(g.bar * 1000).toFixed(1)}), over the bar on ${g.over} ticks${g.overAt.length ? ` (${g.overAt.join(", ")})` : ""}; from where the script has it ${(g.off * 1000).toFixed(1)} mm at the most (tick ${g.offAt})`);
        if (!g.held) off.push(`${said}: the fan is not in the hand`);
        if (g.most > g.bar) off.push(`${said}: the wrist steps ${(g.most * 1000).toFixed(1)} mm`);
        lines.push(`    first held by the man on tick ${g.touchAt}, R ${(g.R * 1000).toFixed(1)} mm; the greatest distance ${(g.off * 1000).toFixed(1)} mm against ${(OFF_MOST_OF_R * g.R * 1000).toFixed(1)}; the last tick over ${BACK_M * 1000} mm from the script ${g.lastOff} against ${g.backBar - 1} (the script's last ${g.last})`);
        if (g.touchAt < 0) off.push(`${said}: the man never holds the hand (the carry does not meet his head)`);
        else {
          if (g.off > OFF_MOST_OF_R * g.R) off.push(`${said}: the wrist stands ${(g.off * 1000).toFixed(1)} mm from the script (${(OFF_MOST_OF_R * g.R * 1000).toFixed(1)})`);
          if (g.lastOff >= g.backBar) off.push(`${said}: the wrist is still off the script on tick ${g.lastOff} (back by ${g.backBar})`);
        }
      }
    }
    console.log(`[keepout-step] a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through the middle of a man's head as the world says it:\n  ${lines.join("\n  ")}`);
    expect(off, "carries on which the world's wrist steps over the bar").toEqual([]);
  }, 120_000);

  it("the hands' numbers for the held fan against the men are the table's own (FAN.pivotM, FAN_PLATE_BELOW_MIDDLES_M, FAN.step for a port that says no step, half a card's long side)", () => {
    expect([FAN_MEN.pivotM, FAN_MEN.belowM, FAN_MEN.stepRad, FAN_MEN.cardM]).toEqual([FAN.pivotM, FAN_PLATE_BELOW_MIDDLES_M, FAN.step, kindOf("card").size[2] / 2]);
  });

  it(`the same night, the fan carried through Vince's seat's axis under his shoulders at 0.9 and 1.0 m, at 20 and 40 mm a tick and ${PAST_M} m past: on no tick a card's place by the wrist alone more than ${IN_POST_M * 1000} mm inside his post, and no step of the world's wrist over the first bar`, async () => {
    await readTheList();
    const lines: string[] = [], off: string[] = [];
    for (const y of [0.9, 1.0]) {
      for (const speed of [0.02, 0.04]) {
        const g = carried("Vince", speed, y);
        const said = `Vince's seat's axis at ${y.toFixed(1)} m, ${(speed * 1000).toFixed(0)} mm a tick`;
        if (!g) { lines.push(`${said}: world.men.Vince.headDrawn is not written`); off.push(`${said}: headDrawn is not written (NOT MET until the men's commits)`); continue; }
        lines.push(`${said}: the fan in the hand ${g.held}, ${g.cards} cards; ${g.ticks} ticks; a card's place by the wrist alone inside his post on ${g.inPost} ticks, ${(g.deepest * 1000).toFixed(1)} mm in at the most (tick ${g.deepestAt}); the world's wrist steps ${(g.most * 1000).toFixed(1)} mm at the most (tick ${g.mostAt}; the bar ${(g.bar * 1000).toFixed(1)}), over it on ${g.over} ticks; from where the script has it ${(g.off * 1000).toFixed(1)} mm at the most`);
        if (!g.held || g.cards !== 5) off.push(`${said}: the fan is not in the hand with 5 cards (${g.cards})`);
        if (g.inPost > 0) off.push(`${said}: a card's place inside his post on ${g.inPost} ticks, ${(g.deepest * 1000).toFixed(1)} mm`);
        if (g.most > g.bar) off.push(`${said}: the wrist steps ${(g.most * 1000).toFixed(1)} mm`);
      }
    }
    console.log(`[keepout-step] a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through Vince's post under his shoulders:\n  ${lines.join("\n  ")}`);
    expect(off, "carries on which the fan's place stands in his post, or the wrist steps over the bar").toEqual([]);
  }, 120_000);
});
