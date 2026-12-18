// EACH OF THE EIGHTEEN, SERVED BY SAL, TAKEN AND WORKED FROM THE SEAT BY THE MOUSE AND KEYS OF THE GUIDE (the lead's
// B10233 and the mail of 5:48 AM MT, Dec 17, 2026: "all 18 seated, unmodified game and controls, include
// preconditions of the last two and reach instrumentation"; "actual nut/rim & boombox turn-down and use, compare the
// control guide to the inputs that worked"; "Don't extend reach or move the seat").
//
// What a row plays. night.later, seed 1987, the mouse's own source (src/hands/sources/mouse.ts) with the eyes of the
// page (room.v1). One thing is bought alone by the card's own press `shop.buy:<item>` on the source's 30th call (the
// buy by a fingertip is held by other files); the real night serves it. Nothing here moves a thing, a hand, the seat
// or the eyes, and no switch of the hands (BOUND, REACH, HOVER) is touched. Every input is one the guide names
// (src/hands/mouse-keys.json): the pointer moved, a drag on empty space, the button, E, F, T, Shift and T, Tab.
//   - NOT LEANED: the pointer on the thing, a press. MEASURED and printed, not barred (it is past the seated arm).
//   - BY THE GUIDE ("Hold E to lean… Let go of E to sit back with what you took"): the pointer on it, E held, a press,
//     E let go with the button down. BARRED: a hand holds it and still holds it sat back.
//   - THE BOOMBOX lies by the floor at his right, out of the picture: first a drag on empty space ("Looks around
//     from the seat") brings it into the picture; the pointer goes on its top.
//   - THE PEANUTS: a press on what is in the bowl makes one peanut in the hand and leaves the bowl; a press on the
//     rim takes the bowl ("a press on the peanuts in the bowl takes one peanut…; a press on the bowl's rim takes the
//     bowl").
//   - THE USE, sat back with it: the pointer on Vince's head as drawn, T, T again, F and T, then the button let go
//     with the pointer on him; for the roll of quarters T over the rail at his right; for the dice T over open felt;
//     for the boombox T, T, Shift and T, T, F, Shift and T, T; for the clippers and the tonic the guide's "Hold E and T" and nothing
//     before it: the pointer kept on Donnie's head, then Vince's, E held, T twice.
//   - THE LEFT HAND: Tab first, then the same take, each of the eighteen (the bowl by its rim). What the shop heard (its dispatched events) and the table's rows are
//     PRINTED against each input; the bars are few and named in the rows.
// REACH, each tick from the first press: the wrist from the shoulder carried by the head's lean (the arm's two
// bones, 0.56 m), the lean, the largest step of a wrist. Printed; the take's bar is the hold, not a metre.
// Ticks are the bars; metres are printed as measures. A headset: UNKNOWN. No picture is made here.
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, Thing, Vec3, World } from "../src/core/world";
import { dist } from "../src/hands/math";
import { aimAtHead, HAIR_AIM, lookUpHolding } from "./helpers/aim-at-head";
import { graspPose } from "../src/hands/poses";
import { BOUND, REACH } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { HOVER, MOUSE_LEAN, NUT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The source's own bound of a wrist from its shoulder (src/hands/sources/mouse.ts, BOUND_FULL_M, not exported: the same sum). */
const BOUND_FULL_M = BOUND.reachM + BOUND.leanMostM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const f3 = (p: readonly number[] | null | undefined) => (p ? `(${p.map((v) => v.toFixed(3)).join(", ")})` : "none");
const ITEMS = config.shop.items.map((i) => i.id);
/** A place on the leather at his right that is in the seat's picture, and open felt (tests/hands.mouse-roll.test.ts). */
const RAIL: Vec3 = [0.385, 0.76, 0.427];
const FELT: Vec3 = [0.1, 0.78, 0.35];
const told: string[] = [];
const say = (line: string) => {
  told.push(line);
  console.log(line);
};
afterAll(() => {
  if (process.env.SEATED18_OUT) writeFileSync(process.env.SEATED18_OUT, told.join("\n") + "\n");
});

/** The night with `item` bought alone and at rest where Sal put it, under the mouse's own source. */
const served = (item: string, more: readonly string[] = []) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      // each further thing ten source calls after the one before it (tests/shop.servedreach.test.ts)
      more.forEach((m, k) => {
        if (n === 40 + 10 * k) i.presses.push(`shop.buy:${m}`);
      });
      n++;
      return i;
    },
  });
  const bought = (): Thing[] => world.things.list.filter((t) => t.data?.bought !== undefined);
  /** What the shop and the table said since the last `heard()`: the shop's events, the table's rows, the hands' presses. */
  let said: string[] = [];
  let seen = 0;
  const read = { on: false, wristMost: 0, wristMostAt: "", wristMostOwn: 0, wristMostOwnAt: "", pastBound: 0, stepMost: 0, leanMost: 0, pastArm: 0, pastFirst: -1, pastLast: -1 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  const lean = (): Vec3 => [world.hands.head.p[0] - seatHead[0], world.hands.head.p[1] - seatHead[1], world.hands.head.p[2] - seatHead[2]];
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const all = night.set.shop.dispatchedEvents();
      for (; seen < all.length; seen++) said.push(`${all[seen]!.event}@${world.tick}`);
      for (const r of world.things.happened) if (r.what !== "knock" || r.id.startsWith("hand")) said.push(`table:${r.what} ${r.id} on ${r.on}@${world.tick}`);
      for (const p of world.hands.presses) if (!p.startsWith("shop.buy:")) said.push(`press:${p}@${world.tick}`);
      if (!read.on) continue;
      const l = lean();
      // the source's own lean (its saved state), beside the head's: the shoulder is carried by one of them
      const saved = (mouse.save() as { s?: Record<string, any> }).s ?? {};
      const own = (saved.lean ?? [0, 0, 0]) as number[];
      read.leanMost = Math.max(read.leanMost, Math.hypot(l[0], l[1], l[2]));
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        const d = dist(p, [S[0] + l[0], S[1] + l[1], S[2] + l[2]]);
        if (d > read.wristMost) [read.wristMost, read.wristMostAt] = [d, `the ${side} wrist on ${world.tick}, holding ${world.hands[side].holds ?? "nothing"}, the head ${Math.hypot(l[0], l[1], l[2]).toFixed(3)} m from the seat's`];
        // the source's own measure (src/hands/sources/mouse.ts, shoulderNow and BOUND_FULL_M): the wrist from the shoulder carried by its own lean
        const So: Vec3 = [S[0] + own[0]!, S[1] + own[1]!, S[2] + own[2]!];
        const dOwn = dist(p, So);
        const mode = String(saved[side]?.mode);
        if (d === read.wristMost && !read.wristMostAt.includes("; there")) read.wristMostAt += `; there h.mode ${mode}, key E ${saved.keys?.lean === true || saved.leaning === true ? "down" : "up or not told"}, wrist ${f3(p)}, shoulder by the head ${f3([S[0] + l[0], S[1] + l[1], S[2] + l[2]])}, shoulder by the source's lean ${f3(So)} (its lean ${Math.hypot(own[0]!, own[1]!, own[2]!).toFixed(3)} m), from that shoulder ${dOwn.toFixed(4)} m`;
        if (dOwn > read.wristMostOwn) [read.wristMostOwn, read.wristMostOwnAt] = [dOwn, `the ${side} wrist on ${world.tick}, h.mode ${mode}, holding ${world.hands[side].holds ?? "nothing"}, wrist ${f3(p)}, shoulder ${f3(So)} (the source's lean ${Math.hypot(own[0]!, own[1]!, own[2]!).toFixed(3)} m, the head's ${Math.hypot(l[0], l[1], l[2]).toFixed(3)} m)`];
        if (dOwn > BOUND_FULL_M + 5e-7) read.pastBound++;
        if (d > ARM_M + 0.002) {
          read.pastArm++;
          if (read.pastFirst < 0) read.pastFirst = world.tick;
          read.pastLast = world.tick;
        }
        const was = last[side];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        last[side] = [p[0], p[1], p[2]];
      }
    }
  };
  /** What was said, a run of the same words on following ticks told once with its count and first and last tick. */
  const heard = (): string => {
    const runs: { what: string; first: string; last: string; n: number }[] = [];
    for (const one of said) {
      const k = one.lastIndexOf("@");
      const [what, tick] = [one.slice(0, k), one.slice(k + 1)];
      const run = runs.find((r) => r.what === what);
      if (run) [run.last, run.n] = [tick, run.n + 1];
      else runs.push({ what, first: tick, last: tick, n: 1 });
    }
    said = [];
    return runs.map((r) => (r.n === 1 ? `${r.what}@${r.first}` : `${r.what} x${r.n}@${r.first} to ${r.last}`)).join(", ") || "nothing";
  };
  let lies = -1;
  let S = -1;
  for (let i = 0; i < 2600 + 1200 * more.length && lies < 0; i++) {
    step(1);
    const now = bought();
    if (S < 0 && now.length > 0) S = world.tick;
    if (world.shop.bought.length === 1 + more.length && now.length > 0 && now.every((t) => t.asleep && t.where !== "air" && t.data.path !== true)) lies = world.tick;
  }
  const things = bought();
  const ids = things.map((t) => t.id);
  heard();
  let x = 0;
  let y = -0.2;
  const inputs: string[] = [];
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const inPicture = (p: Readonly<Vec3>): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    go(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean, shift = false) => {
    inputs.push(`${shift ? "Shift+" : ""}${mouseKeys.keys.find((k) => k.do === what)!.label.replace(/^Hold /, "")} ${down ? "down" : "up"}@${world.tick + 1}`);
    mouse.push(world.tick, { type: "key", code: code(what), down, ...(shift ? { shift: true } : {}) });
  };
  const down = () => {
    inputs.push(`button down@${world.tick + 1}`);
    mouse.push(world.tick, { type: "down" });
  };
  const up = () => {
    inputs.push(`button up@${world.tick + 1}`);
    mouse.push(world.tick, { type: "up" });
  };
  /** A key pressed for `ticks` and let go, then `after` ticks: what was heard. */
  const tap = (what: MouseDo, ticks: number, after: number, shift = false): string => {
    key(what, true, shift);
    step(ticks);
    key(what, false, shift);
    step(after);
    return heard();
  };
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  const holds = (): string => `right ${world.hands.right.holds ?? "nothing"}, left ${world.hands.left.holds ?? "nothing"}`;
  const state = () => (mouse.save() as { s?: Record<string, any> }).s ?? {};
  /** A drag on empty space from the picture's upper corner away from the place to the lower corner on its side (tests/shop.servedreach.test.ts). */
  const lookTo = (p: Readonly<Vec3>) => {
    const side = p[0] < 0 ? -1 : 1;
    go(-0.9 * side, 0.95, 5);
    inputs.push(`drag on empty space from@${world.tick + 1}`);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * side, -0.95, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  };
  /** The least grasp of the thing's members from a shoulder carried by `l`, by the hands' own grasp pose. */
  const grasp = (side: HandSide, l: Readonly<Vec3> = [0, 0, 0]): number => {
    const Sh = shoulderOf(side, config);
    let least = Infinity;
    for (const id of ids) {
      const shape = tablePort.shape(world, id);
      if (!shape) continue;
      least = Math.min(least, dist(graspPose(side, config, shape).p, [Sh[0] + l[0], Sh[1] + l[1], Sh[2] + l[2]]));
    }
    return least;
  };
  const headOf = (man: "Vince" | "Donnie" | "Sal"): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  return { night, world, mouse, things, ids, S, lies, step, heard, go, point, inPicture, key, down, up, tap, holder, holds, state, lookTo, grasp, lean, headOf, read, inputs };
};
type Night = ReturnType<typeof served>;

/** Where the pointer goes for a thing: its top if it lies by the floor (it is seen from above), else its middle. */
const topOf = (t: Thing): Vec3 => (t.where === "floor" ? [t.p[0], t.p[1] + kindOf(t.kind).size[1] / 2, t.p[2]] : [t.p[0], t.p[1], t.p[2]]);

/** The pointer on `at()`, E if `leaned`, a press; then up to 150 ticks for a hand to hold something. What it took and how. */
const take = (n: Night, at: () => Vec3, leaned: boolean, hand: HandSide = "right", only: HandSide | null = null) => {
  const { world } = n;
  if (hand === "left" && only === null) {
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(10);
  }
  const fromSeat = n.inPicture(at());
  if (!fromSeat) n.lookTo(at());
  const looked = n.inPicture(at());
  n.read.on = true;
  n.point(at(), 24);
  n.step(10);
  if (leaned) {
    n.key("lean", true);
    n.step(60);
    n.point(at(), 18);
    n.step(10);
    n.point(at(), 6);
    n.step(10);
  }
  const l = n.lean();
  const leanM = Math.hypot(l[0], l[1], l[2]);
  const screen = n.mouse.screenOf(at());
  const g = { right: n.grasp("right", l), left: n.grasp("left", l) };
  const before = new Set(world.things.list.map((t) => t.id));
  n.down();
  const pressed = world.tick + 1;
  n.step(1);
  const s = n.state();
  const look = s.looking === true;
  const sent = [s.left, s.right].some((h: any) => h && (h.mode !== "free" || (h.line?.length ?? 0) > 0));
  let held: string | null = null;
  let by: HandSide | null = null;
  let after = -1;
  for (let i = 0; i < 150 && held === null; i++) {
    for (const side of only ? [only] : (["right", "left"] as const)) if (world.hands[side].holds !== null) [held, by, after] = [world.hands[side].holds, side, world.tick - pressed];
    if (held === null) n.step(1);
  }
  const made = world.things.list.filter((t) => !before.has(t.id)).map((t) => `${t.id} (${t.kind})`);
  return { fromSeat, looked, leanM, screen, g, pressed, look, sent, held, by, after, made };
};

interface Row { item: string; lay: string; sat: string; guide: string; back: string; use: string[]; reach: string; inputs: string }
const rows = new Map<string, Row>();
/** One thing by the guide: not leaned (printed), leaned (the take), sat back, and its use. */
const play = (item: string, aim: "middle" | "rim" = "middle", hand: HandSide = "right"): { row: Row; took: ReturnType<typeof take>; n: Night; stillHeld: boolean } => {
  const rimOf = (t: Thing): Vec3 => {
    const to = [seatHead[0] - t.p[0], seatHead[2] - t.p[2]];
    const l = Math.hypot(to[0]!, to[1]!);
    return [t.p[0] + (to[0]! / l) * (NUT.inM + 0.013), t.p[1] + 0.025, t.p[2] + (to[1]! / l) * (NUT.inM + 0.013)];
  };
  const target = (n: Night) => () => {
    const t = n.world.things.list.find((x) => x.id === n.ids[0])!;
    if (item === "peanuts") return aim === "rim" ? rimOf(t) : ([t.p[0], t.p[1] + 0.025, t.p[2]] as Vec3);
    return topOf(t);
  };
  // not leaned
  const a = served(item);
  expect(a.lies, `${item} is served and at rest`).toBeGreaterThan(0);
  const lay = `${a.things.length} thing(s) ${a.things.map((t) => `${t.id} ${t.kind} on ${t.where} at ${f3(t.p)}`).join("; ")}; first in the world on ${a.S}, at rest on ${a.lies}; grasp from the seated shoulders right ${a.grasp("right").toFixed(3)} m, left ${a.grasp("left").toFixed(3)} m (arm ${ARM_M.toFixed(2)} m)`;
  const ta = take(a, target(a), false, hand);
  const sat = `in the picture from the seat ${ta.fromSeat}${ta.fromSeat ? "" : `, after a drag ${ta.looked}`}; pointer ${f3(ta.screen)}; the press: ${ta.look ? "a look" : ta.sent ? "a hand sent" : "no hand sent"}; held ${ta.held ?? "nothing"}${ta.made.length ? `; made ${ta.made.join(", ")}` : ""}`;
  // by the guide
  const n = served(item);
  const t = take(n, target(n), true, hand);
  const guide = `${t.fromSeat ? "in the picture from the seat" : `out of the picture from the seat, in it after a drag: ${t.looked}`}; E held: lean ${t.leanM.toFixed(3)} m (most ${MOUSE_LEAN.mostM}); pointer ${f3(t.screen)}; grasp from the leaned shoulders right ${t.g.right.toFixed(3)} m, left ${t.g.left.toFixed(3)} m; the press on ${t.pressed}: ${t.look ? "a look" : t.sent ? "a hand sent" : "no hand sent"}; held ${t.held ?? "nothing"}${t.held ? ` by the ${t.by} hand ${t.after} ticks after` : ""}${t.made.length ? `; made ${t.made.join(", ")}` : ""}`;
  n.key("lean", false);
  n.step(90);
  const l = n.lean();
  const stillHeld = t.held !== null && n.holder(t.held) !== null;
  const back = `E let go, 90 ticks: lean ${Math.hypot(l[0], l[1], l[2]).toFixed(3)} m; ${n.holds()}`;
  const row: Row = { item, lay, sat, guide, back, use: [], reach: "", inputs: "" };
  n.heard();
  return { row, took: t, n, stillHeld };
};
const finish = (key: string, row: Row, n: Night) => {
  row.reach = `wrist at most ${n.read.wristMost.toFixed(3)} m from the shoulder carried by the head (${n.read.wristMostAt}), ${n.read.wristMostOwn.toFixed(4)} m from the shoulder carried by the source's own lean (${n.read.wristMostOwnAt}) against BOUND_FULL_M ${BOUND_FULL_M.toFixed(3)} m (reachM ${BOUND.reachM} + leanMostM ${BOUND.leanMostM}), ${n.read.pastBound} wrist-ticks past BOUND_FULL_M from that shoulder (arm ${ARM_M.toFixed(2)} m), ${n.read.pastArm} wrist-ticks more than 2 mm past the arm${n.read.pastArm ? ` (ticks ${n.read.pastFirst} to ${n.read.pastLast})` : ""}, lean at most ${n.read.leanMost.toFixed(3)} m, largest step of a wrist ${(n.read.stepMost * 1000).toFixed(1)} mm; BOUND.on ${BOUND.on}, REACH.on ${REACH.on}, HOVER.onArm ${HOVER.onArm}`;
  row.inputs = n.inputs.join(", ");
  rows.set(key, row);
  say(
    `SEATED ${key}\n  LAY: ${row.lay}\n  NOT LEANED: ${row.sat}\n  BY THE GUIDE: ${row.guide}\n  SAT BACK: ${row.back}\n${row.use.map((u) => `  USE ${u}`).join("\n")}\n  REACH: ${row.reach}\n  INPUTS: ${row.inputs}`,
  );
};

describe("each of the eighteen served by Sal: taken from the seat by the guide's own inputs and worked (B10233)", () => {
  const plain = ITEMS.filter((i) => !["peanuts", "boombox", "quarters", "dice", "clippers", "tonic"].includes(i));
  /** The guide's "Hold E and T with the clippers or tonic": the pointer kept on the man's head as drawn, E held, T twice, E let go. */
  const brought = (n: Night, man: "Vince" | "Donnie", hair = false): string => {
    const target = () => hair ? aimAtHead(n.world, man, HAIR_AIM[man]) : n.headOf(man);
    const inPicture = n.point(target(), 20);
    expect(inPicture, `${man} before leaning`).toBe(true);
    n.step(10);
    n.key("lean", true);
    let nearest = Infinity;
    const track = (ticks: number) => {
      const stride = hair ? 1 : 5;
      for (let i = 0; i < ticks; i += stride) {
        expect(n.point(target(), stride), `${man} on screen at tick ${n.world.tick}`).toBe(true);
        const t = n.world.things.list.find((x) => x.id === n.ids[0]);
        const h = n.headOf(man);
        if (t) nearest = Math.min(nearest, Math.hypot(t.p[0] - h[0], t.p[1] - h[1], t.p[2] - h[2]));
      }
    };
    track(120);
    const l = n.lean();
    const first = (n.key("tip", true), track(20), n.key("tip", false), track(40), n.heard());
    const second = (n.key("tip", true), track(20), n.key("tip", false), track(40), n.heard());
    n.key("lean", false);
    n.step(90);
    return `pointer on ${man}'s head (in the picture ${inPicture}), E held 120 ticks (lean ${Math.hypot(l[0], l[1], l[2]).toFixed(3)} m), the thing's middle at nearest ${(nearest * 1000).toFixed(0)} mm from the middle of his head, T: ${first}; T again: ${second}; E let go: ${n.heard()}; ${n.holds()}`;
  };
  it.each(plain)("%s: E held and a press takes it, he sits back with it; T, T, F and T, and the button let go on Vince are printed", (item) => {
    const { row, took, n, stillHeld } = play(item);
    if (took.held !== null && stillHeld) {
      n.point(n.headOf("Vince"), 24);
      n.step(20);
      row.use.push(`pointer on Vince, T (20 ticks): ${n.tap("tip", 20, 80)}; ${n.holds()}`);
      row.use.push(`T again: ${n.tap("tip", 20, 80)}; ${n.holds()}`);
      row.use.push(`F: ${n.tap("turn", 2, 60)}; then T (40 ticks): ${n.tap("tip", 40, 80)}; ${n.holds()}`);
      n.point(n.headOf("Vince"), 12);
      n.up();
      n.step(240);
      row.use.push(`the button let go, pointer on Vince, 240 ticks: ${n.heard()}; ${n.holds()}`);
    }
    finish(item, row, n);
    expect(took.held, `${item}: a hand holds something after E and the press`).not.toBeNull();
    expect(n.ids, `${item}: what is held is the thing served`).toContain(took.held);
    expect(stillHeld, `${item}: still in the hand sat back`).toBe(true);
  });

  it.each(["clippers", "tonic"])("%s: E held and a press takes it, he sits back with it; the guide's Hold E and T at Donnie, then at Vince, nothing pressed before", (item) => {
    const { row, took, n, stillHeld } = play(item);
    if (took.held !== null && stillHeld) {
      row.use.push(`E and T at Donnie: ${brought(n, "Donnie")}`);
      row.use.push(`E and T at Vince: ${brought(n, "Vince")}`);
    }
    finish(item, row, n);
    expect(took.held).not.toBeNull();
    expect(n.ids).toContain(took.held);
    expect(stillHeld).toBe(true);
  });

  // THE CLIPPERS AND THE HAND ON HIS SIDE (the lead's "Finish clippers", Dec 17): by the guide's "Hold E and T" the right
  // hand cuts Donnie's hair and the left hand (Tab first) cuts Vince's, nothing pressed before. The other man is then
  // tried with the same hand and what is heard is printed, not required (no miss is pinned here).
  it.each([["left", "Vince", "use.clippers.hair.vince", "Donnie"], ["right", "Donnie", "use.clippers.mullet.donnie", "Vince"]] as const)("clippers in the %s hand: the guide's Hold E and T at %s, nothing pressed before, is heard as %s; then at the other man, printed", (hand, man, cue, other) => {
    const { row, took, n, stillHeld } = play("clippers", "middle", hand);
    expect(took.held, "the clippers are held").not.toBeNull();
    expect(took.by, "by the hand that was asked").toBe(hand);
    expect(stillHeld, "still in the hand sat back").toBe(true);
    lookUpHolding(n, man);
    const near = brought(n, man, true);
    row.use.push(`E and T at ${man}'s hair: ${near}`);
    lookUpHolding(n, other, man);
    row.use.push(`E and T at ${other}'s hair, the same hand: ${brought(n, other, true)}`);
    finish(`clippers (${hand} hand at ${man} first)`, row, n);
    expect(near, `${man}'s hair is cut by the ${hand} hand`).toContain(cue);
    // The guide says which hand reaches which man (the lead's B10261): src/hands/mouse-keys.json, "tool".
    const tool = mouseKeys.mouse.find((r) => (r.do as string) === "tool");
    expect(tool?.says, `the guide's "tool" row names the ${hand} hand for ${man}`).toContain(`the ${hand} for ${man}`);
    expect(n.holds(), "he sits back with them").toContain(`${hand} ${took.held}`);
  });

  it.each(ITEMS)("%s by the LEFT hand (Tab first): E held and a press, he sits back; what the left hand took is printed", (item) => {
    const { row, took, n, stillHeld } = play(item, "rim", "left");
    finish(`${item} (left hand)`, row, n);
    expect(took.held, `${item}: a hand holds something after Tab, E and the press`).not.toBeNull();
    expect(n.ids, `${item}: what is held is the thing served`).toContain(took.held);
    expect(took.by, `${item}: the hand that was asked`).toBe("left");
    expect(stillHeld, `${item}: still in the hand sat back`).toBe(true);
  });

  it("quarters: E held and a press takes the roll, he sits back with it; over the rail at his right T strikes it", () => {
    const { row, took, n, stillHeld } = play("quarters");
    if (took.held !== null && stillHeld) {
      const inPicture = n.point(RAIL, 30);
      n.step(30);
      row.use.push(`pointer on the rail at his right (in the picture ${inPicture}), T (40 ticks): ${n.tap("tip", 40, 60)}; loose quarters ${n.world.things.list.filter((t) => t.kind === "quarter").length}; ${n.holds()}`);
    }
    finish("quarters", row, n);
    expect(took.held).not.toBeNull();
    expect(n.ids).toContain(took.held);
    expect(stillHeld).toBe(true);
  });

  it("dice: E held and a press on a die, he sits back; over open felt T", () => {
    const { row, took, n, stillHeld } = play("dice");
    if (took.held !== null && stillHeld) {
      row.use.push(`both dice in hands: ${n.ids.map((id) => `${id} ${n.holder(id) ?? "in no hand"}`).join(", ")}`);
      const inPicture = n.point(FELT, 24);
      n.step(20);
      row.use.push(`pointer on open felt (in the picture ${inPicture}), T (20 ticks): ${n.tap("tip", 20, 180)}; ${n.holds()}; the dice ${n.ids.map((id) => f3(n.world.things.list.find((t) => t.id === id)?.p)).join(" ")}`);
    }
    finish("dice", row, n);
    expect(took.held).not.toBeNull();
    expect(n.ids).toContain(took.held);
    expect(stillHeld).toBe(true);
  });

  it("peanuts, a press on what is in the bowl: one peanut is made and held, the bowl is in no hand; F and T are printed", () => {
    const { row, took, n } = play("peanuts", "middle");
    const bowl = n.ids[0]!;
    if (took.held !== null) {
      row.use.push(`F: ${n.tap("turn", 2, 90)}; ${n.holds()}; peanuts about ${n.world.things.list.filter((t) => t.kind === "peanut").length}`);
      row.use.push(`T (20 ticks): ${n.tap("tip", 20, 90)}; ${n.holds()}; peanuts about ${n.world.things.list.filter((t) => t.kind === "peanut").length}`);
    }
    finish("peanuts (contents)", row, n);
    expect(took.held, "a hand holds something").not.toBeNull();
    expect(took.held, "not the bowl").not.toBe(bowl);
    expect(n.holder(bowl), "the bowl is in no hand").toBeNull();
  });

  it("peanuts, a press on the bowl's rim: the bowl is taken and no peanut is made; he sits back with it", () => {
    const { row, took, n, stillHeld } = play("peanuts", "rim");
    finish("peanuts (rim)", row, n);
    expect(took.held, "the bowl in a hand").toBe(n.ids[0]);
    expect(took.made, "no peanut made").toEqual([]);
    expect(stillHeld).toBe(true);
  });

  it("boombox: out of the picture from the seat; a drag on empty space, the pointer on its top, E and a press take it; T, T, Shift and T, T, F, Shift and T, T are printed", () => {
    const { row, took, n, stillHeld } = play("boombox");
    if (took.held !== null && stillHeld) {
      n.point(FELT, 24);
      n.step(30);
      const door = () => `the tape door ${(n.world.shop as { tapeDoorOpen?: boolean } | undefined)?.tapeDoorOpen ? "open" : "shut"}`;
      row.use.push(`T (10 ticks): ${n.tap("tip", 10, 120)}; ${door()}`);
      row.use.push(`T again: ${n.tap("tip", 10, 120)}; ${door()}`);
      row.use.push(`Shift and T: ${n.tap("tip", 10, 240, true)}; ${door()}; ${n.holds()}`);
      row.use.push(`T: ${n.tap("tip", 10, 180)}; ${door()}; ${n.holds()}`);
      row.use.push(`F: ${n.tap("turn", 2, 90)}; ${door()}; ${n.holds()}`);
      row.use.push(`Shift and T, turned by F: ${n.tap("tip", 10, 240, true)}; ${door()}; ${n.holds()}`);
      row.use.push(`T: ${n.tap("tip", 10, 180)}; ${door()}; ${n.holds()}`);
    }
    finish("boombox", row, n);
    expect(took.fromSeat, "out of the picture from the seat").toBe(false);
    expect(took.looked, "in the picture after the drag").toBe(true);
    expect(took.held, "the boombox in a hand").toBe(n.ids[0]);
    expect(stillHeld).toBe(true);
  });

  // TWO HANDS (the lead's mail of 6:06 AM MT: "actual both-handed reach and use"). kit/13-SHOP.md: "light the fuse"
  // with the lighter; src/shop/hears.ts: a fuse is lit when the other hand holds the lit lighter within
  // FLAME_REACH_M of the thing. The guide has no row for it. PRINTED: what these inputs give; the bars are the two
  // takes alone.
  it.each(["bottle_rocket", "firecrackers", "flare"])("%s in the right hand and the lighter in the left (Tab), both served: T flicks the lighter; the pointer brought to the other hand's thing is printed", (item) => {
    const n = served(item, ["lighter"]);
    expect(n.lies, "both are served and at rest").toBeGreaterThan(0);
    const { world } = n;
    const lighter = n.things.find((t) => t.kind === "lighter")!;
    const thing = n.things.find((t) => t.kind !== "lighter")!;
    const at = (id: string): Vec3 => {
      const t = world.things.list.find((x) => x.id === id)!;
      return [t.p[0], t.p[1], t.p[2]];
    };
    const use: string[] = [];
    const first = take(n, () => at(thing.id), true, "right", "right");
    n.key("lean", false);
    n.step(90);
    use.push(`the ${item} (${thing.id}): held ${first.held ?? "nothing"} by the ${first.by ?? "no"} hand; sat back: ${n.holds()}`);
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(10);
    n.up();
    n.step(30);
    use.push(`Tab, the button let go, 30 ticks: ${n.heard()}; ${n.holds()}`);
    const second = take(n, () => at(lighter.id), true, "left", "left");
    n.key("lean", false);
    n.step(90);
    use.push(`the lighter (${lighter.id}), E held, a press: held ${second.held ?? "nothing"} by the ${second.by ?? "no"} hand ${second.after} ticks after (lean ${second.leanM.toFixed(3)} m); sat back: ${n.holds()}`);
    n.heard();
    const lit = () => `the lighter ${world.shop.lighterLit ? "lit" : "not lit"}`;
    use.push(`T (20 ticks): ${n.tap("tip", 20, 40)}; ${lit()}`);
    /** The pointer led to a place over `ticks`, and the least way between the two held things on the way. */
    const lead = (to: () => Vec3, ticks: number): string => {
      let least = Infinity;
      for (let i = 0; i < ticks; i += 5) {
        n.point(to(), 5);
        least = Math.min(least, dist(at(thing.id), at(lighter.id)));
      }
      return `least way between the two ${(least * 1000).toFixed(0)} mm (the flame's reach ${150} mm); wrists ${(dist(world.hands.left.wrist.p, world.hands.right.wrist.p) * 1000).toFixed(0)} mm apart; ${n.heard()}; ${lit()}; ${n.holds()}`;
    };
    use.push(`the left hand's lighter carried to the ${item} by the pointer (120 ticks): ${lead(() => at(thing.id), 120)}`);
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(10);
    use.push(`Tab, the button still down, the ${item} carried to the lighter by the pointer (120 ticks): ${lead(() => at(lighter.id), 120)}`);
    use.push(`T (20 ticks) with the ${item} the pointer's: ${n.tap("tip", 20, 120)}; ${lit()}; ${n.holds()}`);
    if (world.hands.right.holds === thing.id && world.hands.left.holds === lighter.id) {
      // other places for the pointer, the thing's hand the pointer's: the other wrist, and 5 cm to each side of, over and under the lighter
      // the guide's Tab row: "With both hands full, switch hands, release the button and press again to carry what that hand holds"
      n.up();
      n.step(10);
      n.down();
      n.step(20);
      const st = n.state();
      use.push(`the button let go and pressed again (the right hand the pointer's): ${n.heard()}; ${lit()}; ${n.holds()}; the source: active ${String(st.active)}, right ${String(st.right?.mode)}, left ${String(st.left?.mode)}`);
      const w = (): Vec3 => [world.hands.left.wrist.p[0], world.hands.left.wrist.p[1], world.hands.left.wrist.p[2]];
      const by = (d: Vec3) => (): Vec3 => [at(lighter.id)[0] + d[0], at(lighter.id)[1] + d[1], at(lighter.id)[2] + d[2]];
      for (const [name, to] of [["the left wrist", w], ["5 cm left of the lighter", by([-0.05, 0, 0])], ["5 cm right of it", by([0.05, 0, 0])], ["5 cm over it", by([0, 0.05, 0])], ["5 cm under it", by([0, -0.05, 0])], ["5 cm beyond it", by([0, 0, -0.05])], ["5 cm before it", by([0, 0, 0.05])]] as const) {
        if (world.hands.right.holds !== thing.id) break;
        use.push(`the pointer led to ${name} (60 ticks): ${lead(to, 60)}`);
      }
    }
    const row: Row = { item, lay: n.things.map((t) => `${t.id} ${t.kind} on ${t.where} at ${f3(t.p)}`).join("; "), sat: "not played", guide: "see USE", back: "see USE", use, reach: "", inputs: "" };
    finish(`${item} (with the lighter, two hands)`, row, n);
    expect(first.held, `the ${item} in the right hand`).toBe(thing.id);
    expect(second.held, "the lighter in the left hand").toBe(lighter.id);
    // the fuse is lit by these inputs: the rocket by the lighter carried to it, the string once its hand is the
    // pointer's by the guide's Tab row (Tab, the button let go and pressed again) and the pointer is on the lighter
    const all = n.night.set.shop.dispatchedEvents().map((e) => e.event);
    const fuse: Record<string, string> = { bottle_rocket: "use.bottle_rocket.launch", firecrackers: "use.firecrackers.string" };
    if (fuse[item]) expect(all, `the ${item}'s fuse is lit`).toContain(fuse[item]);
    else expect(all.filter((e) => e.startsWith(`use.${item}`)), "the flare is struck by T, not lit by the lighter: nothing of it heard here").toEqual([]);
  });

  // THE GUIDE'S ROW FOR A FUSE (the lead's B10251): src/hands/mouse-keys.json, "fuse". Its words are the steps given
  // here, sentence for sentence and in their order, and the steps light the bottle rocket and the firecrackers.
  it.each(["bottle_rocket", "firecrackers"])("%s by the guide's Light a fuse row: each sentence of the row is one step given here, in its order, and the fuse catches", (item) => {
    const n = served(item, ["lighter"]);
    expect(n.lies, "both are served and at rest").toBeGreaterThan(0);
    const { world } = n;
    const lighter = n.things.find((t) => t.kind === "lighter")!;
    const thing = n.things.find((t) => t.kind !== "lighter")!;
    const at = (id: string): Vec3 => {
      const t = world.things.list.find((x) => x.id === id)!;
      return [t.p[0], t.p[1], t.p[2]];
    };
    const fuse = { bottle_rocket: "use.bottle_rocket.launch", firecrackers: "use.firecrackers.string" }[item]!;
    const lit = () => n.night.set.shop.dispatchedEvents().some((e) => e.event === fuse);
    const tab = () => {
      n.key("switch", true);
      n.step(2);
      n.key("switch", false);
      n.step(10);
    };
    const mark = { first: null as string | null, kept: "", second: null as string | null, flame: false, before: false, both: "", active: "", caught: -1, wayMm: -1, on: "" };
    const way = () => (world.things.list.some((x) => x.id === thing.id) ? Math.round(dist(at(thing.id), at(lighter.id)) * 1000) : -1);
    const wrists = () => (dist(world.hands.left.wrist.p, world.hands.right.wrist.p) * 1000).toFixed(0);
    const steps: [string, () => string][] = [
      ["For the bottle rocket or the firecrackers.", () => `the ${item} ${thing.id} and the lighter ${lighter.id} served and at rest`],
      ["Hold E, press on it with the right hand and let go of E.", () => {
        const t = take(n, () => at(thing.id), true, "right", "right");
        n.key("lean", false);
        n.step(90);
        mark.first = t.held;
        return `held ${t.held ?? "nothing"} by the ${t.by ?? "no"} hand; sat back: ${n.holds()}`;
      }],
      ["Switch to your left hand with Tab and release the button.", () => {
        tab();
        n.up();
        n.step(30);
        mark.kept = n.holds();
        return `${n.holds()}; the source: active ${String(n.state().active)}`;
      }],
      ["Hold E, press on the lighter and let go of E.", () => {
        const t = take(n, () => at(lighter.id), true, "left", "left");
        n.key("lean", false);
        n.step(90);
        mark.second = t.held;
        return `held ${t.held ?? "nothing"} by the ${t.by ?? "no"} hand; sat back: ${n.holds()}`;
      }],
      ["Press T to light it.", () => {
        n.heard();
        const said = n.tap("tip", 20, 40);
        mark.flame = world.shop.lighterLit === true;
        mark.before = lit();
        return `${said}; the lighter ${mark.flame ? "lit" : "not lit"}; the fuse ${mark.before ? "caught already" : "not caught"}`;
      }],
      ["Point at the fuse.", () => {
        // the left hand, the pointer's, carries the lit lighter to what the right hand holds
        const from = world.tick;
        const started = way();
        let least = started;
        for (let i = 0; i < 120 && !lit(); i++) {
          n.point(at(thing.id), 1);
          if (way() >= 0) least = Math.min(least, way());
        }
        if (lit()) [mark.caught, mark.wayMm, mark.on] = [world.tick - from, least, "Point at the fuse."];
        return `${lit() ? `${fuse} ${mark.caught} ticks after the pointer started for it` : "not caught in 120 ticks"}; the two ${started} mm apart at the start, ${least} mm at the least (the flame's reach 150 mm); wrists ${wrists()} mm apart; ${n.heard()}; ${n.holds()}`;
      }],
      ["The bottle rocket goes off.", () => `${fuse} ${lit() ? "heard" : "not heard"}; ${n.holds()}`],
      ["For the firecrackers, Tab back, release the button and press again.", () => {
        if (item !== "firecrackers") return "not given: not the firecrackers";
        tab();
        n.up();
        n.step(10);
        n.down();
        n.step(1);
        const st = n.state();
        mark.both = n.holds();
        mark.active = String(st.active);
        return `${n.holds()}; the source: active ${String(st.active)}, right ${String(st.right?.mode)}, left ${String(st.left?.mode)}; the string ${lit() ? "caught already" : "not caught"}`;
      }],
      ["Point at your left hand until the string catches.", () => {
        if (item !== "firecrackers") return "not given: not the firecrackers";
        const from = world.tick;
        const started = way();
        let least = started;
        // the pointer on the left hand's wrist, where it is each tick (SEATED18_FUSE_AT=lighter: on the lighter itself, a measure)
        const to = (): Vec3 => (process.env.SEATED18_FUSE_AT === "lighter" ? at(lighter.id) : [world.hands.left.wrist.p[0], world.hands.left.wrist.p[1], world.hands.left.wrist.p[2]]);
        for (let i = 0; i < 240 && !lit(); i++) {
          n.point(to(), 1);
          if (way() >= 0) least = Math.min(least, way());
        }
        if (lit()) [mark.caught, mark.wayMm, mark.on] = [world.tick - from, least, "Point at your left hand until the string catches."];
        return `${lit() ? `${fuse} ${mark.caught} ticks after the pointer started for the left wrist` : "not caught in 240 ticks"}; the two ${started} mm apart at the start, ${least} mm at the least (the flame's reach 150 mm); wrists ${wrists()} mm apart; ${n.heard()}; ${n.holds()}`;
      }],
    ];
    const use = steps.map(([says, give]) => `"${says}" ${give()}`);
    const row: Row = { item, lay: n.things.map((t) => `${t.id} ${t.kind} on ${t.where} at ${f3(t.p)}`).join("; "), sat: "not played", guide: "see USE", back: "see USE", use, reach: "", inputs: "" };
    finish(`${item} (by the guide's Light a fuse row)`, row, n);
    expect(mark.first, `the ${item} in the right hand`).toBe(thing.id);
    expect(mark.kept, "Tab and the button let go: the right hand keeps it").toBe(`right ${thing.id}, left nothing`);
    expect(mark.second, "the lighter in the left hand").toBe(lighter.id);
    expect(mark.flame, "T lit the lighter").toBe(true);
    expect(mark.before, "no fuse before the last step").toBe(false);
    if (item === "firecrackers") {
      expect(mark.both, "both still held after Tab, the button let go and pressed again").toBe(`right ${thing.id}, left ${lighter.id}`);
      expect(mark.active, "the right hand is the pointer's").toBe("right");
    }
    expect(mark.caught, `${fuse} heard`).toBeGreaterThanOrEqual(0);
    expect(mark.on, "the step it was heard on").toBe(item === "firecrackers" ? "Point at your left hand until the string catches." : "Point at the fuse.");
    // the guide holds these steps and no other, word for word
    const guide = mouseKeys.mouse.find((r) => (r.do as string) === "fuse");
    expect(guide?.input, "the guide has the row").toBe("Light a fuse");
    expect(guide?.says, "the row's sentences are the steps given, in their order").toBe(steps.map(([says]) => says).join(" "));
  });

  it("every one of the eighteen has its row above", () => {
    expect([...new Set([...rows.keys()].map((k) => k.split(" ")[0]))].sort()).toEqual(ITEMS.slice().sort());
  });
});
