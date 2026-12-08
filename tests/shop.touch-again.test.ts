// ONE LANDING IS ONE ACT, AND A HAND AT REST IS HEARD WHILE IT RESTS (src/shop/hears.ts, touchesHeard:
// TOUCH_AGAIN_SECONDS and REST_HAND_MPS).
//
// Why. src/shop/HEARS.md (MEASURED Dec 7, 2026, 3:40 to 3:47 PM MT) found two of the shop's constants with no row
// that fails when they are changed: TOUCH_AGAIN_SECONDS changed to 0.001 and to 60, and REST_HAND_MPS changed to
// 0.0001, each left every row of tests/shop.by-hands.test.ts passing. These three rows are those guards.
//
// What a row plays. The night is night.later, seed 1987; the hands are the hands' own scripted source with the
// right wrist led by this file from stop to stop (as tests/shop.by-hands.test.ts leads it to one place). The man is
// Donnie and the place the crown of his head AS DRAWN (world.men.Donnie.headDrawn, the men's builder's 8ff99f92):
// CROWN_PAST_TOP_M past the top of it along the head's own up, and "clear" CLEAR_PAST_TOP_M past it. "On him" is
// the shop's own measure of a head: the real wrist inside the ellipsoid of his head as drawn grown by
// HEAD_MARGIN_M, read each tick. (Until Dec 8, 2026 the place was 0.10 m over world.men.Donnie.head and "on him" the
// stand-in ball of HEAD_TOUCH_M 0.13 m round it; both went out with the lead's B3339.)
//
// THE NUMBERS OF THE ROWS ARE THE SHOP'S BUILDER'S OWN (STATED): "inside half a second" is played as about 20 ticks
// off him, "two seconds later" as 120 ticks off him and more, and "a hand at rest is not still" as a drift of
// 0.03 m a second along his crown.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { HEAD_MARGIN_M } from "../src/shop/hears";

/** One stop of the led wrist: `ticks` ticks to come to `to` from the stop before, then `hold` ticks there. `to` null is the hand's own rest. */
interface Stop { to: Vec3 | null; ticks: number; hold: number }

/** A place turned by a quaternion [x, y, z, w]. */
const rot = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
/** The rows' own places: metres past the top of Donnie's head as drawn, along the head's own up. */
const CROWN_PAST_TOP_M = 0.02;
const CLEAR_PAST_TOP_M = 0.15;
/** How far out of Donnie's head as drawn, grown by the shop's HEAD_MARGIN_M, a place stands: at or under 1 is on him. */
const outOfDonnie = (world: World, at: Vec3): number => {
  const h = world.men.Donnie.headDrawn!;
  const d = rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [at[0] - h.p[0], at[1] - h.p[1], at[2] - h.p[2]]);
  return Math.hypot(d[0] / (h.halfM[0] + HEAD_MARGIN_M), d[1] / (h.halfM[1] + HEAD_MARGIN_M), d[2] / (h.halfM[2] + HEAD_MARGIN_M));
};
/** A place `past` metres past the top of Donnie's head as drawn, `own` off its middle in the head's own axes. */
const overDonnie = (world: World, past: number, own: Vec3 = [0, 0, 0]): Vec3 => {
  const h = world.men.Donnie.headDrawn;
  expect(h, "world.men.Donnie.headDrawn").toBeDefined();
  const r = rot(h!.q, [own[0], own[1] + h!.halfM[1] + past, own[2]]);
  return [h!.p[0] + r[0], h!.p[1] + r[1], h!.p[2] + r[2]];
};

const lerp = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** A night by hands whose right wrist is led from stop to stop. */
const nightLed = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let path: { from: number; stops: Stop[] } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (path) {
        let k = n - path.from;
        const hand = inputs.hands.right;
        const rest = [...hand.wrist.p] as Vec3;
        let was = rest;
        for (const stop of path.stops) {
          const to = stop.to ?? rest;
          if (k < 0) break;
          if (k < stop.ticks + stop.hold) {
            hand.wrist = { p: k < stop.ticks ? lerp(was, to, (k + 1) / stop.ticks) : to, q: hand.wrist.q };
            break;
          }
          k -= stop.ticks + stop.hold;
          was = to;
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  /** Leads the wrist by these stops and plays them and 120 ticks more; says what the shop heard of a hand and where the real wrist stood. */
  const play = (stops: Stop[], more = 120) => {
    path = { from: n, stops };
    const total = stops.reduce((a, s) => a + s.ticks + s.hold, 0) + more;
    const said: { event: string; at: number; moment: string | null }[] = [];
    /** Each line the talk started in these ticks (world.talk.started), with its moment. */
    const lines: { lineId: string; momentId: string | null; at: number }[] = [];
    const heardBefore = night.set.shop.heardByHands().length;
    const soundsBefore = night.set.shop.engine().sounds.length;
    const tickBefore = world.tick;
    /** For each tick played: whether the real wrist stood inside his head as drawn grown by HEAD_MARGIN_M, and the hands' speed of it. */
    const on: boolean[] = [];
    const speeds: number[] = [];
    for (let i = 0; i < total; i++) {
      const before = night.set.shop.dispatchedEvents().length;
      night.engine.step(1);
      const more = (world.hands as unknown as { more?: { right?: { real?: { p?: Vec3 }; v?: Vec3 } } }).more?.right;
      const real = more?.real?.p ?? world.hands.right.wrist.p;
      on.push(outOfDonnie(world, real as Vec3) <= 1);
      speeds.push(more?.v ? Math.hypot(more.v[0], more.v[1], more.v[2]) : NaN);
      for (const e of night.set.shop.dispatchedEvents().slice(before)) if (e.event.startsWith("hands.")) said.push({ event: e.event, at: i, moment: e.moment ?? null });
      for (const l of world.talk.started) lines.push({ lineId: l.lineId, momentId: l.momentId, at: i });
    }
    // What the shop itself HEARD of a bare hand on a man (ShopSystem.heardByHands, "touch"): what touchesHeard gave,
    // before the shop's engine answers it. And what the shop then asked to SOUND for it: the engine's own sound
    // rows of id hair.ruffle from Donnie (ShopEngine.sounds), one for each act it was given.
    // The events alone do not show a second act that comes soon: the shop's temper takes two acts of one event less
    // than talk.betweenCausesSeconds apart as one act and raises no second event (src/shop/temper.ts,
    // resolveTemperEvent, `debounced`; STATED by reading it), while the sound is asked for each time
    // (src/shop/engine.ts, handOnMan). MEASURED Dec 7, 2026, 6:46 PM MT: with TOUCH_AGAIN_SECONDS at 0.001 the
    // hand was off him 21 ticks, the shop heard a second ruffle 64 ticks after the first (ticks 40 and 104 of the
    // row) and asked for the sound twice, and raised hands.hair.donnie once. 64 ticks is under the 90 of
    // talk.betweenCausesSeconds (1.5 s).
    const heard = night.set.shop.heardByHands().slice(heardBefore).filter((h) => h.by === "touch").map((h) => h.what);
    const rang = night.set.shop.engine().sounds.slice(soundsBefore).filter((s) => s.id === "hair.ruffle" && s.source === "Donnie").map((s) => s.tick - tickBefore);
    return { said, heard, rang, lines, on, speeds };
  };
  return { night, world, play };
};

/** The runs of ticks on which the real wrist stood off his head, between two stretches on it. */
const gapsOff = (on: boolean[]): number[] => {
  const gaps: number[] = [];
  const first = on.indexOf(true);
  const last = on.lastIndexOf(true);
  let run = 0;
  for (let i = first; i >= 0 && i <= last; i++) {
    if (!on[i]) run++;
    else if (run > 0) { gaps.push(run); run = 0; }
  }
  return gaps;
};

describe("a hand on a man: one landing is one act, and a hand at rest is heard while it rests (TOUCH_AGAIN_SECONDS, REST_HAND_MPS)", () => {
  const hz = config.clock.tickHz;
  /** The crown of Donnie's head as drawn, and a place clear over it, both as the head stands on the tick they are read. */
  const places = (world: World) => ({ crown: overDonnie(world, CROWN_PAST_TOP_M), clear: overDonnie(world, CLEAR_PAST_TOP_M) });
  const told = (got: { said: { event: string; at: number }[]; heard: string[]; rang: number[]; on: boolean[] }) =>
    `the real wrist stood on his head as drawn (grown by HEAD_MARGIN_M ${HEAD_MARGIN_M}) on ${got.on.filter(Boolean).length} ticks, off it between on ${gapsOff(got.on).join(", ") || "no"} ticks; the shop heard of a bare hand: ${got.heard.join(", ") || "nothing"}; it asked for the sound hair.ruffle from Donnie ${got.rang.length} times${got.rang.length ? ` (ticks ${got.rang.join(", ")})` : ""}; the shop said: ${got.said.map((s) => `${s.event} on tick ${s.at}`).join("; ") || "nothing"}`;

  it("a hand that rests on Donnie's crown, comes off him and is on him again inside half a second is ONE act: the shop hears one ruffle and raises hands.hair.donnie once", () => {
    const n = nightLed();
    n.night.engine.step(30);
    const { crown, clear } = places(n.world);
    const got = n.play([{ to: crown, ticks: 40, hold: 40 }, { to: clear, ticks: 10, hold: 4 }, { to: crown, ticks: 10, hold: 40 }, { to: null, ticks: 40, hold: 0 }]);
    console.log(`MEASURED off and on again inside half a second (${0.5 * hz} ticks): ${told(got)}`);
    // The row is a row of a hand that came OFF him and on again: once off, for at least 5 ticks and under half a
    // second. The half second is the ROW's own number, not read from the shop's constant: a row that read
    // TOUCH_AGAIN_SECONDS here would fail by its own measure when the constant is changed, and guard nothing.
    const gaps = gapsOff(got.on);
    expect(gaps.length, told(got)).toBe(1);
    expect(gaps[0]!, told(got)).toBeGreaterThanOrEqual(5);
    expect(gaps[0]!, told(got)).toBeLessThan(0.5 * hz);
    expect(got.rang.length, told(got)).toBe(1);
    expect(got.heard, told(got)).toEqual(["hair_ruffle.Donnie"]);
    expect(got.said.map((s) => s.event), told(got)).toEqual(["hands.hair.donnie"]);
  });

  it("a hand that rests on Donnie's crown, comes off him and rests on him again two seconds later is a SECOND act: the shop hears two ruffles and raises hands.hair.donnie twice", () => {
    const n = nightLed();
    n.night.engine.step(30);
    const { crown, clear } = places(n.world);
    const got = n.play([{ to: crown, ticks: 40, hold: 40 }, { to: clear, ticks: 10, hold: 2 * hz }, { to: crown, ticks: 10, hold: 40 }, { to: null, ticks: 40, hold: 0 }]);
    console.log(`MEASURED on again two seconds later: ${told(got)}`);
    const gaps = gapsOff(got.on);
    expect(gaps.length, told(got)).toBe(1);
    expect(gaps[0]!, told(got)).toBeGreaterThanOrEqual(2 * hz);
    expect(got.rang.length, told(got)).toBe(2);
    expect(got.heard, told(got)).toEqual(["hair_ruffle.Donnie", "hair_ruffle.Donnie"]);
    expect(got.said.map((s) => s.event), told(got)).toEqual(["hands.hair.donnie", "hands.hair.donnie"]);
  });

  // THE GAP THAT STANDS (the lead's B3086 (2), Dec 7, 2026): a second landing later than TOUCH_AGAIN_SECONDS (0.5 s)
  // and sooner than the shop's own lockout (talk.betweenCausesSeconds, 1.5 s; src/shop/temper.ts) is a second act to
  // the shop's ears: it gets its sound, and no second event, so no second line. The row's numbers are its own: the
  // second sound over 0.5 s and under 1.5 s after the first.
  it("a hand that is on Donnie's crown again about a second after its first landing: the second ruffle SOUNDS and no second line starts (hair.ruffle twice, hands.hair.donnie once, one line of its moment)", () => {
    const n = nightLed();
    n.night.engine.step(30);
    const { crown, clear } = places(n.world);
    const got = n.play([{ to: crown, ticks: 40, hold: 20 }, { to: clear, ticks: 10, hold: 34 }, { to: crown, ticks: 10, hold: 40 }, { to: null, ticks: 40, hold: 0 }], 600);
    // The shop's own lines are parts G and H of the script (what is bought and used, and hands on the men): a second
    // act that got through would start one, by its event or by the temper it raised. MEASURED Dec 7, 2026, 7:37 PM MT,
    // with the temper's lockout taken out: a second hands.hair.donnie on tick 114 and a second line, H2.06 of H2.m05,
    // on tick 350.
    const answers = got.lines.filter((l) => /^[GH]/.test(l.momentId ?? ""));
    const says = `${told(got)}; lines of the shop's parts G and H started: ${answers.map((l) => `${l.lineId} (${l.momentId}) on tick ${l.at}`).join(", ") || "none"}; every line started in the ${got.on.length} ticks: ${got.lines.map((l) => `${l.lineId} (${l.momentId}) on tick ${l.at}`).join(", ") || "none"}`;
    console.log(`MEASURED on again about a second later: ${says}`);
    expect(got.rang.length, says).toBe(2);
    expect(got.rang[1]! - got.rang[0]!, says).toBeGreaterThan(0.5 * hz);
    expect(got.rang[1]! - got.rang[0]!, says).toBeLessThan(1.5 * hz);
    expect(answers.map((l) => l.momentId), says).toEqual([got.said[0]?.moment]);
    expect(got.said.map((s) => s.event), says).toEqual(["hands.hair.donnie"]);
  });

  it("a hand that comes to rest on Donnie's crown and drifts there at 0.03 m a second is heard WHILE it rests, not when it leaves: hands.hair.donnie within 20 ticks of its coming", () => {
    const n = nightLed();
    n.night.engine.step(30);
    const { crown } = places(n.world);
    const COME = 40;
    const DRIFT = 60;
    // 0.03 m a second for 60 ticks, across his crown along the room's z.
    const along = (0.03 * DRIFT) / hz;
    const from: Vec3 = [crown[0], crown[1], crown[2] - along / 2];
    const to: Vec3 = [crown[0], crown[1], crown[2] + along / 2];
    const got = n.play([{ to: from, ticks: COME, hold: 0 }, { to, ticks: DRIFT, hold: 0 }, { to: null, ticks: 40, hold: 0 }]);
    const drift = got.speeds.slice(COME + 10, COME + DRIFT - 5);
    const says = `${told(got)}; while it drifted (ticks ${COME + 10} to ${COME + DRIFT - 5}) the hands gave its speed as ${Math.min(...drift).toFixed(3)} to ${Math.max(...drift).toFixed(3)} m a second`;
    console.log(`MEASURED a hand that drifts on the crown: ${says}`);
    // The row is a row of a hand that MOVES while it rests: never still, and never over 0.05 m a second (the row's
    // own number, not read from the shop's REST_HAND_MPS).
    expect(Math.min(...drift), says).toBeGreaterThan(0.01);
    expect(Math.max(...drift), says).toBeLessThanOrEqual(0.05);
    expect(got.said.map((s) => s.event), says).toEqual(["hands.hair.donnie"]);
    expect(got.said[0]!.at, says).toBeLessThanOrEqual(COME + 20);
  });
});
