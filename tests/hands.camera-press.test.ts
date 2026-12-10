// ONE HAND LIFTS THE BOUGHT CAMERA AND PRESSES (the lead's B5234 (5), B5312; the bars (C1) to (C11) of
// pipeline/look/bench/hands_tools/camera_script/BARS.md).
//
// The shop hears a snap on the tick the index of the source's own input closes (0.7 or over) after it has been open
// (0.4 or under) while the same hand holds the camera settled in its grip (src/shop/hears.ts). The scripted hands
// had no step that does it: a hand that holds by the fist gave the input pinch 0 for the whole hold.
//
// THE LINES. `linesOf` below is the one place this file is given the script: the built lines (the step `work` and
// `cameraLines` of src/hands/sources/scripted.ts). Before the step existed it laid the nearest script the steps
// then allowed (take, hold it up to the men for two seconds, put it back, rest), and every row that asks for a
// press was red for its own reason. The build put the built lines there and changed no row and no number.
//
// THE ROWS, on night.later, each seed of SEEDS, the right hand (B5312 (3)), the camera bought by the shop's own press:
//   (C1)  the take moves the camera no more than 1 mm before the hand holds it, and from the first held tick to the
//         let-go the hand holds it on every tick; no line is skipped
//   (C2)  the shop's flash fires once for each closing of the index, on the tick of the closing, and at no other
//         tick; one closing is made
//   (C3)  no two closings stand nearer than the shop's recharge time
//   (C4)  at the closing the lens (the camera's own +z) points at the asked man's head within 10 degrees and the
//         camera's own up stands within 10 degrees of upright
//   (G6)  at the closing the camera's back (its own -z) stands no more than 45 degrees off the line from the camera
//         to the player's eyes (the lead's B5463 (3))
//   (C5)  printed, no bar: how far the camera is from each man's head at the closing (the shop names a man at 0.4 m)
//   (C6)  one print is made, and it comes to rest flat on the felt, on the player's side of his line and inside the
//         felt, its outline's circle (69 mm) clear of every other thing's
//   (C7)  the drawn index's tip moves 8 mm or more in the hand while the camera is held settled
//   (C8)  no thing of the player's, and no thing of nobody's on his side of the table, that lay asleep before the
//         take lies more than 1 mm from where it lay (the men move their own things meanwhile); the table tells no
//         hit and no strike of the camera
//   (C9)  the camera stands again within 10 mm of where it stood and within 5 degrees of upright, and the hand's
//         drawn wrist and fingers are again what they were before the take
//   (C11) printed, no bar yet: the script's whole time
//   (C13) inside the arm's bars as they stand: on every tick of the script the wrist bends 75 degrees at the most
//         (the hand's own line against the line to the elbow as the arm is reckoned, src/hands/sleeve.ts), and at the
//         closing the wrist stands 0.54 m at the most from the shoulder's place over the seat (REACH.stretchM).
//         Printed with it, no bar: the farthest the wrist stands from that place over the whole script (the take of
//         a thing that stands far out reaches past it today, and the body leans for it: src/hands/reach.ts)
//   (N)   the script's own numbers for where the table makes a print are the table's (src/scenes/table/bought.ts,
//         kinds.ts): its distance from the camera's middle, and the half diagonal of its outline
// THE TICK OF A CLOSING: the engine has counted on by one when a step returns, so the tick whose input closed the
// index is world.tick - 1 read after the step; the shop writes that same tick in world.shop.flashTick. As first
// written this file took world.tick itself, one late: MEASURED with the built lines on the four seeds, the flash
// at 536, 537, 534, 545 against closings counted at 537, 538, 535, 546. Corrected here, before the build's commit.
// (C10) is held by the tests that stand (line_ticks of seeds 1987, 2, 5 and 9, the let-go, the hands' group).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { FiveFingers, Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { REACH } from "../src/hands/reach";
import { dist, rot, sub } from "../src/hands/math";
import { handPoints } from "../src/hands/skeleton";
import { cameraLines, scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { elbowFor, shoulderOf } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { MADE } from "../src/scenes/table/bought";
import { kindOf } from "../src/scenes/table/kinds";
import { LINE, TABLE, eyesOf } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const SIDE = "right" as const;
const MEN = ["Donnie", "Vince", "Sal"] as const;
/** The man the lens is asked to (Donnie sits on the player's right, the camera's side). */
const ASKED: (typeof MEN)[number] = "Donnie";
const PRESSES = 1;
const CLOSED = 0.7;
const OPEN = 0.4;
const MOVED_M = 0.001;
const LENS_DEG = 10;
const UP_DEG = 10;
/** (G6) at the closing the camera's back no further off the line from the camera to the player's eyes, degrees (the lead's B5463 (3)). */
const EYE_BACK_DEG = 45;
const TIP_M = 0.008;
const OTHERS_M = 0.001;
const BACK_M = 0.01;
const BACK_DEG = 5;
const PRINT_HALF_DIAGONAL_M = Math.hypot(0.088, 0.107) / 2;
const FLAT_M = 0.002;
/** (C13) the arm's bars as they stand (ruling B904: tests/hands.arm.test.ts; src/hands/reach.ts). */
const WRIST_BEND_DEG = 75;
/** Ticks the night runs after the script is done, for the print to come to rest. */
const SETTLE_TICKS = 360;
const MOST_TICKS = 2400;

/** The script: the built lines (src/hands/sources/scripted.ts, cameraLines). */
const linesOf = (thing: string, stood: Vec3): ScriptStep[] => cameraLines(SIDE, thing, [stood[0], stood[2]], ASKED);

const deg = (a: Vec3, b: Vec3): number => {
  const la = Math.hypot(...a);
  const lb = Math.hypot(...b);
  return la === 0 || lb === 0 ? 180 : (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb)))) * 180) / Math.PI;
};
const headOf = (world: Readonly<World>, man: (typeof MEN)[number]): Vec3 => (world.men?.[man]?.headDrawn?.p ?? eyesOf(man)) as Vec3;
const tipInHand = (pinch: number, curl: FiveFingers): Vec3 => handPoints(SIDE, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch, curl).tips[1]!;

interface Row {
  seed: number;
  skipped: string[];
  movedBefore: number;
  heldTicks: number;
  gaps: number;
  closings: number[];
  flashes: number[];
  lensDeg: number | null;
  upDeg: number | null;
  /** (G6) the camera's back off the line to the player's eyes at the first closing, degrees */
  eyeBackDeg: number | null;
  toHeads: Record<string, number> | null;
  lifted: { lensDeg: number; upDeg: number; toHeads: Record<string, number>; p: Vec3 };
  prints: { id: string; asleep: boolean; where: string; overFelt: number; fromMiddle: number; playersSide: boolean; clear: number; nearest: string }[];
  tipMoved: number;
  othersMoved: { id: string; m: number }[];
  hits: string[];
  backM: number;
  backDeg: number;
  restSame: boolean;
  scriptTicks: number;
  bendMost: number;
  reachAtClosing: number | null;
  reachMost: number;
}

const night = (seed: number): Row => {
  const run = startNight({ preset: "night.later", seed });
  const world = run.engine.world;
  const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
  let n = 0;
  let inPinch = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      inPinch = inputs.hands[SIDE].pinch;
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  run.setSource(source);
  const before = new Set(world.things.list.map((t) => t.id));
  let thing: string | null = null;
  for (let i = 0; i < MOST_TICKS && thing === null; i++) {
    run.engine.step(1);
    const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
    if (made && made.asleep) thing = made.id;
  }
  expect(thing, `seed ${seed}: the bought camera lies on the table within ${MOST_TICKS} ticks`).not.toBeNull();
  run.engine.step(120);
  const cam = () => world.things.list.find((t) => t.id === thing)!;
  expect(cam().kind, `seed ${seed}: its kind`).toBe("camera");
  const stood = [...cam().p] as Vec3;
  // The men play on while the hand works (MEASURED before the step, seed 1987: stack.Sal.14 went 413.3 mm, a man's own
  // bet): the row reads what is the player's, and what is nobody's on his side of the table.
  const others = world.things.list
    .filter((t) => t.id !== thing && t.asleep && t.heldBy === null && (t.owner === "You" || (t.owner === null && t.p[2] > Math.abs(t.p[0]))))
    .map((t) => ({ id: t.id, p: [...t.p] as Vec3 }));
  const rest = JSON.stringify([world.hands[SIDE].wrist, world.hands[SIDE].pinch, world.hands[SIDE].curl]);
  const printsBefore = new Set(world.things.list.filter((t) => t.kind === "print").map((t) => t.id));
  const hitsOf = (): string[] => world.things.happened.filter((h) => (h.what === "hit" || h.what === "struck") && (h.id === thing || h.on === thing)).map((h) => `${world.tick}: ${h.what} ${h.id} on ${h.on}`);

  hands.add(linesOf(thing!, stood));
  const row: Row = { seed, skipped: [], movedBefore: 0, heldTicks: 0, gaps: 0, closings: [], flashes: [], lensDeg: null, upDeg: null, eyeBackDeg: null, toHeads: null, lifted: { lensDeg: 180, upDeg: 180, toHeads: {}, p: [0, 0, 0] }, prints: [], tipMoved: 0, othersMoved: [], hits: [], backM: 0, backDeg: 0, restSame: false, scriptTicks: 0, bendMost: 0, reachAtClosing: null, reachMost: 0 };
  const lookAt = () => {
    const c = cam();
    const q = c.q as Quat;
    return { lensDeg: deg(rot(q, [0, 0, 1]), sub(headOf(world, ASKED), c.p as Vec3)), upDeg: deg(rot(q, [0, 1, 0]), [0, 1, 0]), toHeads: Object.fromEntries(MEN.map((m) => [m, dist(c.p as Vec3, headOf(world, m))])), p: [...c.p] as Vec3 };
  };
  let wasOpen = false;
  let wasHeld = false;
  let lastHeld = -1;
  let tipAt: Vec3 | null = null;
  let flash = world.shop.flashTick;
  let highest = -1;
  const hits = new Set<string>();
  for (let i = 0; i < MOST_TICKS && !(hands.idle() && i > 0); i++) {
    run.engine.step(1);
    row.scriptTicks++;
    const h = world.hands[SIDE];
    const held = h.holds === thing;
    const wristNow = { p: h.wrist.p as Vec3, q: h.wrist.q as Quat };
    row.bendMost = Math.max(row.bendMost, deg(rot(wristNow.q, [0, 0, 1]), sub(elbowFor(SIDE, wristNow).elbow, wristNow.p)));
    const reachNow = dist(wristNow.p, shoulderOf(SIDE));
    row.reachMost = Math.max(row.reachMost, reachNow);
    if (held) {
      row.heldTicks++;
      if (wasHeld && lastHeld !== world.tick - 1) row.gaps++;
      wasHeld = true;
      lastHeld = world.tick;
      const settled = h.gripBlend >= 1;
      if (settled) {
        const tip = tipInHand(h.pinch, h.curl);
        if (tipAt === null) tipAt = tip;
        row.tipMoved = Math.max(row.tipMoved, dist(tip, tipAt));
        if (inPinch <= OPEN) wasOpen = true;
        if (wasOpen && inPinch >= CLOSED) {
          wasOpen = false;
          row.closings.push(world.tick - 1);
          if (row.reachAtClosing === null) row.reachAtClosing = reachNow;
          if (row.lensDeg === null) {
            const at = lookAt();
            row.lensDeg = at.lensDeg;
            row.upDeg = at.upDeg;
            row.eyeBackDeg = deg(rot(cam().q as Quat, [0, 0, -1]), sub(eyesOf("You") as Vec3, cam().p as Vec3));
            row.toHeads = at.toHeads;
          }
        }
        if (cam().p[1] > highest) {
          highest = cam().p[1];
          row.lifted = lookAt();
        }
      }
    } else {
      if (!wasHeld) row.movedBefore = Math.max(row.movedBefore, dist(cam().p as Vec3, stood));
      wasOpen = false;
    }
    if (world.shop.flashTick !== flash) {
      flash = world.shop.flashTick;
      if (flash !== null) row.flashes.push(flash);
    }
    for (const line of hitsOf()) hits.add(line.replace(/^\d+: /, ""));
  }
  run.engine.step(SETTLE_TICKS);
  if (world.shop.flashTick !== flash && world.shop.flashTick !== null) row.flashes.push(world.shop.flashTick);
  row.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  row.hits = [...hits];
  const c = cam();
  row.backM = dist(c.p as Vec3, stood);
  row.backDeg = deg(rot(c.q as Quat, [0, 1, 0]), [0, 1, 0]);
  row.restSame = JSON.stringify([world.hands[SIDE].wrist, world.hands[SIDE].pinch, world.hands[SIDE].curl]) === rest;
  row.othersMoved = others
    .map((o) => {
      const now = world.things.list.find((t) => t.id === o.id);
      return { id: o.id, m: now ? dist(now.p as Vec3, o.p) : Infinity };
    })
    .filter((o) => o.m > OTHERS_M);
  for (const p of world.things.list.filter((t) => t.kind === "print" && !printsBefore.has(t.id))) {
    let clear = Infinity;
    let nearest = "";
    for (const s of tablePort.all(world)) {
      if (s.id === p.id) continue;
      const round = s.flatHalf ? Math.hypot(s.flatHalf[0], s.flatHalf[1]) : s.flat ? Math.hypot(s.radius, s.halfLength ?? s.radius) : s.radius;
      const d = Math.hypot(s.p[0] - p.p[0], s.p[2] - p.p[2]) - round - PRINT_HALF_DIAGONAL_M;
      if (d < clear) {
        clear = d;
        nearest = s.id;
      }
    }
    const fromMiddle = Math.hypot(p.p[0], p.p[2]);
    row.prints.push({ id: p.id, asleep: p.asleep, where: String(p.where), overFelt: p.p[1] - TABLE.feltY, fromMiddle, playersSide: p.p[2] > Math.abs(p.p[0]), clear, nearest });
  }
  return row;
};

describe("one hand lifts the bought camera and presses", () => {
  it("is held, pressed once and heard once, with the print on clear felt, on seeds 1987, 2, 5 and 9", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[camera-press] list read: ${read.said.split("\n")[0]}`);
    const rechargeTicks = Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz);
    const rows = SEEDS.map(night);
    const mm = (m: number) => (m * 1000).toFixed(1);
    for (const r of rows) {
      console.log(
        `[camera-press] seed ${r.seed}: skipped ${r.skipped.length}; moved ${mm(r.movedBefore)} mm before held; held ${r.heldTicks} ticks, ${r.gaps} gaps; closings ${r.closings.length} at [${r.closings}]; flashes ${r.flashes.length} at [${r.flashes}]; ` +
          `at the closing: lens ${r.lensDeg === null ? "none" : r.lensDeg.toFixed(1)} deg off ${ASKED}, up ${r.upDeg === null ? "none" : r.upDeg.toFixed(1)} deg; ` +
          `at its highest (${r.lifted.p.map((v) => v.toFixed(3))}): lens ${r.lifted.lensDeg.toFixed(1)} deg off ${ASKED}, up ${r.lifted.upDeg.toFixed(1)} deg, to the heads ${MEN.map((m) => `${m} ${(r.lifted.toHeads[m] ?? NaN).toFixed(3)} m`).join(", ")}; ` +
          `prints ${r.prints.length}${r.prints.map((p) => ` [${p.id}: asleep ${p.asleep}, ${p.where}, ${mm(p.overFelt)} mm over the felt, ${p.fromMiddle.toFixed(3)} m from the middle, player's side ${p.playersSide}, clear ${mm(p.clear)} mm of ${p.nearest}]`).join("")}; ` +
          `index tip moved ${mm(r.tipMoved)} mm; his things moved over 1 mm: ${r.othersMoved.length}${r.othersMoved.slice(0, 4).map((o) => ` ${o.id} ${mm(o.m)} mm`).join(",")}; hits ${r.hits.length}${r.hits.slice(0, 3).map((h) => ` (${h})`).join("")}; ` +
          `back ${mm(r.backM)} mm, ${r.backDeg.toFixed(1)} deg; rest pose the same ${r.restSame}; the script ${r.scriptTicks} ticks (${(r.scriptTicks / config.clock.tickHz).toFixed(2)} s); ` +
          `the wrist's bend ${r.bendMost.toFixed(1)} deg at the most; the wrist from the shoulder's place at the closing ${r.reachAtClosing === null ? "none" : r.reachAtClosing.toFixed(3)} m, over the script ${r.reachMost.toFixed(3)} m at the most`,
      );
    }
    for (const r of rows) {
      const s = `seed ${r.seed}`;
      // (C1)
      expect(r.skipped, `${s} (C1): no line is skipped`).toEqual([]);
      expect(r.movedBefore, `${s} (C1): moved before it was held, metres`).toBeLessThanOrEqual(MOVED_M);
      expect(r.heldTicks, `${s} (C1): held ticks`).toBeGreaterThan(0);
      expect(r.gaps, `${s} (C1): ticks not held between the first hold and the let-go`).toBe(0);
      // (C2)
      expect(r.closings.length, `${s} (C2): closings of the index on the held camera`).toBe(PRESSES);
      expect(r.flashes, `${s} (C2): the shop's flash, on the ticks of the closings`).toEqual(r.closings);
      // (C3)
      for (let i = 1; i < r.closings.length; i++) expect(r.closings[i]! - r.closings[i - 1]!, `${s} (C3): ticks between two closings`).toBeGreaterThanOrEqual(rechargeTicks);
      // (C4)
      expect(r.lensDeg, `${s} (C4): a closing to read the lens at`).not.toBeNull();
      expect(r.lensDeg ?? 180, `${s} (C4): the lens off ${ASKED}'s head, degrees`).toBeLessThanOrEqual(LENS_DEG);
      expect(r.upDeg ?? 180, `${s} (C4): the camera's up off upright, degrees`).toBeLessThanOrEqual(UP_DEG);
      // (G6)
      console.log(`${s} (G6): the camera's back ${(r.eyeBackDeg ?? NaN).toFixed(1)} deg off the line to the player's eyes at the closing, against ${EYE_BACK_DEG}`);
      expect(r.eyeBackDeg ?? 180, `${s} (G6): the camera's back off the line to the player's eyes, degrees`).toBeLessThanOrEqual(EYE_BACK_DEG);
      // (C6)
      expect(r.prints.length, `${s} (C6): prints made`).toBe(PRESSES);
      for (const p of r.prints) {
        expect(p.asleep, `${s} (C6): the print at rest`).toBe(true);
        expect(p.where, `${s} (C6): the print on the table`).toBe("table");
        expect(Math.abs(p.overFelt), `${s} (C6): the print flat on the felt, metres over it`).toBeLessThanOrEqual(FLAT_M);
        expect(p.playersSide, `${s} (C6): on the player's side`).toBe(true);
        expect(p.fromMiddle, `${s} (C6): on the player's side of his line`).toBeGreaterThan(LINE.radius + PRINT_HALF_DIAGONAL_M);
        expect(p.fromMiddle, `${s} (C6): inside the felt`).toBeLessThan(TABLE.feltRadius - PRINT_HALF_DIAGONAL_M);
        expect(p.clear, `${s} (C6): clear of ${p.nearest}, metres`).toBeGreaterThan(0);
      }
      // (C7)
      expect(r.tipMoved, `${s} (C7): the drawn index's tip moved in the hand, metres`).toBeGreaterThanOrEqual(TIP_M);
      // (C8)
      expect(r.othersMoved.map((o) => `${o.id} ${mm(o.m)} mm`), `${s} (C8): the player's things, and nobody's on his side, moved over 1 mm`).toEqual([]);
      expect(r.hits, `${s} (C8): hits and strikes of the camera`).toEqual([]);
      // (C9)
      expect(r.backM, `${s} (C9): the camera from where it stood, metres`).toBeLessThanOrEqual(BACK_M);
      expect(r.backDeg, `${s} (C9): the camera off upright, degrees`).toBeLessThanOrEqual(BACK_DEG);
      expect(r.restSame, `${s} (C9): the hand's wrist and fingers as before the take`).toBe(true);
      // (C13)
      expect(r.bendMost, `${s} (C13): the wrist's bend at the most over the script, degrees`).toBeLessThanOrEqual(WRIST_BEND_DEG);
      expect(r.reachAtClosing, `${s} (C13): a closing to read the reach at`).not.toBeNull();
      expect(r.reachAtClosing ?? Infinity, `${s} (C13): the wrist from the shoulder's place at the closing, metres`).toBeLessThanOrEqual(REACH.stretchM);
    }
  });

  it("(N) reckons where the table makes a print by the table's own numbers", async () => {
    const script = (await import("../src/hands/sources/scripted")) as unknown as { LENS?: { printOffM: number; printHalfM: number } };
    const camera = kindOf("camera").size;
    const print = kindOf("print").size;
    const off = Math.max(camera[0], camera[2]) / 2 + Math.max(print[0], print[2]) / 2 + MADE.besideM;
    const half = Math.hypot(print[0], print[2]) / 2;
    console.log(`[camera-press] the table's numbers: a print is made ${(off * 1000).toFixed(1)} mm from the camera's middle, its outline's half diagonal ${(half * 1000).toFixed(1)} mm; the script's: ${script.LENS ? `${(script.LENS.printOffM * 1000).toFixed(1)} mm, ${(script.LENS.printHalfM * 1000).toFixed(1)} mm` : "none"}`);
    expect(script.LENS, "the script's numbers for the print").toBeDefined();
    expect(Math.abs(script.LENS!.printOffM - off)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(script.LENS!.printHalfM - half)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(PRINT_HALF_DIAGONAL_M - half)).toBeLessThanOrEqual(1e-9);
  });
});
