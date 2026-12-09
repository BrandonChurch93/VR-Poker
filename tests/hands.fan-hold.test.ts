// THE CARD FAN'S HOLD, MEASURED ON THE CLAY (ruling B417, 2c: "the thumb's pad on the top card's face, the fingers
// behind ... thumb and fingers 0 to 0.5 mm into the cards, both tiers"). No browser and no picture: each hand's file of
// each tier is read off the disk, posed by the unit's own poser with the curls the grip gives, and every point of its
// clay is asked which side of each card it is on and by how much, the cards placed as the table places them in a fan
// (pipeline/look/bench/hands_tools/hold_fit.ts). For a fan of one to five cards, both hands, both tiers.
//
// TWO SETS OF ROWS (rulings B1271, 1 and B1286, 6): the table draws the player's own fan at 0.33 rad from one card to
// the next from its commit f9dd156c on, and at a man's 0.2 before it. The hold has rows for each and chooses by the
// table's own step. Every measure here is made on both sets, each against cards placed at its own step, whatever
// this tree's table draws; and the set the game's own table gets is the one reckoned for the step it draws.
import { beforeAll, describe, expect, it } from "vitest";
import { PLAYER_FAN_STEP, cardsAt, fanCardPoseAt, fitFingers, loadClay, measure, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { HandSide, Pose, Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { FAN_HOLD, FAN_HOLD_STEP, FAN_HOLD_WIDE, FAN_HOLD_WIDE_STEP, fanHold, gripFor, heldAs, turnedUp } from "../src/hands/grips";
import { dot, norm, qMul, rot, sub } from "../src/hands/math";
import { carryPose, graspPose, lookPose, showPose } from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { elbowFor } from "../src/hands/sleeve";
import * as table from "../src/scenes/table";
import { eyesOf } from "../src/scenes/table/layout";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";

const SIDES: HandSide[] = ["left", "right"];
const TIERS = ["rough", "film"] as const;
const fan = (count: number, step: number): ThingShape => ({ id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count, step });
/** The two sets of rows and the step each was reckoned at. */
const SETS = [
  { step: FAN_HOLD_STEP, rows: FAN_HOLD },
  { step: FAN_HOLD_WIDE_STEP, rows: FAN_HOLD_WIDE },
] as const;
/** Metres into the cards the skin may be: resting on them, not in the air before them and not through them. */
const MOST_IN = 0.0005;
const eyes: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const deg = (r: number) => (r * 180) / Math.PI;

describe("the card fan held up: which rows the hold takes (B1286, 6)", () => {
  it("the cards the measures are made on are the table's own: fanCardPoseAt at a man's step is the table's fanCardPose, and at the player's step where the table has one", () => {
    const hold: Pose = { p: [0.1, 0.9, 0.4], q: [0.18257, 0.36515, 0.54772, 0.7303] };
    const same = (a: Pose, b: Pose) => {
      for (let k = 0; k < 3; k++) expect(Math.abs(a.p[k]! - b.p[k]!)).toBeLessThan(1e-7);
      expect(Math.abs(a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3])).toBeGreaterThan(1 - 1e-7);
    };
    const stepped = table.fanCardPose as unknown as (hold: Pose, i: number, n: number, step?: number) => Pose;
    const theTablesOwn = (table as unknown as { fanStepOf?: (seat: string) => number }).fanStepOf?.("You");
    for (let n = 1; n <= 5; n++) for (let i = 0; i < n; i++) {
      same(fanCardPoseAt(hold, i, n, table.FAN.step), table.fanCardPose(hold, i, n));
      if (theTablesOwn !== undefined) same(fanCardPoseAt(hold, i, n, theTablesOwn), stepped(hold, i, n, theTablesOwn));
    }
    expect(PLAYER_FAN_STEP).toBe(theTablesOwn ?? table.FAN.step);
    console.log(`[fan-hold] the table draws the player's fan at ${PLAYER_FAN_STEP} rad from one card to the next (${theTablesOwn === undefined ? "it has no step of the player's own" : "its own fanStepOf"})`);
  });

  it("the rows are the ones reckoned for the step: a man's 0.2 and none said give the first set, the player's 0.33 the wide set, and the game's own table gets the set for the step it draws", () => {
    expect(table.FAN.step).toBe(FAN_HOLD_STEP);
    for (const side of SIDES) for (let n = 1; n <= 5; n++) {
      expect(fanHold(side, n)).toBe(FAN_HOLD[side][n - 1]);
      expect(fanHold(side, n, FAN_HOLD_STEP)).toBe(FAN_HOLD[side][n - 1]);
      expect(fanHold(side, n, FAN_HOLD_WIDE_STEP)).toBe(FAN_HOLD_WIDE[side][n - 1]);
    }
    expect([FAN_HOLD_STEP, FAN_HOLD_WIDE_STEP]).toContain(PLAYER_FAN_STEP);
    // the game's own table: five cards of its deck laid as the player's row, and the fan the hands' port then gives
    const bench = handsBench({ seed: 2, real: true });
    const w = bench.world;
    table.cardsOf(w.things).slice(0, 5).forEach((t, i) => {
      const at = table.rowCardPose("You", i, false);
      Object.assign(t, { p: at.p, q: at.q, where: "table", heldBy: null });
      Object.assign(t.data, { seat: "You", spot: "row", slot: i });
      delete t.data.path;
    });
    const shape = bench.table.port.shape(w, "fan.You")!;
    expect(shape.count).toBe(5);
    expect(shape.step).toBe(PLAYER_FAN_STEP);
    const rows = PLAYER_FAN_STEP === FAN_HOLD_WIDE_STEP ? FAN_HOLD_WIDE : FAN_HOLD;
    for (const side of SIDES) expect(gripFor(side, shape).up!.thingInHand).toEqual({ p: rows[side][shape.count! - 1]!.p, q: rows[side][shape.count! - 1]!.q });
  });
});

for (const SET of SETS) describe(`the card fan held up, the rows for ${SET.step} rad from one card to the next: the clay rests on the cards (B417, 2c)`, () => {
  const clays = new Map<string, Clay>();
  beforeAll(async () => {
    for (const side of SIDES) for (const tier of TIERS) clays.set(`${side} ${tier}`, await loadClay(side, tier));
  });

  it("the thumb's pad is 0 to 0.5 mm in the face of the top card and the index 0 to 0.5 mm in the backs, for one to five cards, both hands, both tiers; no finger is deeper, and no card passes through the palm or the thumb's root", () => {
    const wrong: string[] = [];
    let measured = 0;
    for (const side of SIDES) for (const tier of TIERS) for (let n = 1; n <= 5; n++) {
      const up = gripFor(side, fan(n, SET.step)).up!;
      const m = measure(clays.get(`${side} ${tier}`)!, up.curl, 0, 0, cardsAt(up.thingInHand, n, SET.step));
      const at = `${side} ${tier}, ${n} cards`;
      const mm = (x: number) => (x * 1000).toFixed(2);
      measured++;
      if (!(m.overTop["thumb pad"] > 0)) wrong.push(`${at}: the thumb's pad is over no part of the top card`);
      if (!(m.top["thumb pad"] >= 0 && m.top["thumb pad"] <= MOST_IN)) wrong.push(`${at}: the thumb's pad is ${mm(m.top["thumb pad"])} mm in the top card's face`);
      if (m.front["thumb pad"] > MOST_IN) wrong.push(`${at}: the thumb's pad is ${mm(m.front["thumb pad"])} mm in a card under the top one`);
      if (!(m.back.index >= 0 && m.back.index <= MOST_IN)) wrong.push(`${at}: the index is ${mm(m.back.index)} mm in the backs`);
      for (const f of ["middle", "ring", "little"] as const) if (m.back[f] > MOST_IN) wrong.push(`${at}: the ${f} finger is ${mm(m.back[f])} mm in the backs`);
      // the left hand's middle finger lies on the backs too, whatever the count; the right's does with five cards
      if ((side === "left" || n === 5) && !(m.back.middle >= 0)) wrong.push(`${at}: the middle finger is ${mm(m.back.middle)} mm in the backs`);
      for (const g of ["thumb root", "palm"] as const) if (m.cut[g] > 0) wrong.push(`${at}: a card is ${mm(m.cut[g])} mm through the ${g}`);
    }
    expect(measured).toBe(20);
    expect(wrong).toEqual([]);
  }, 60_000);

  it("the top card stays where it is in the hand as cards leave the fan: the same card pose for one to five cards", () => {
    for (const side of SIDES) {
      const five = cardsAt(SET.rows[side][4]!, 5, SET.step)[4]!;
      for (let n = 1; n <= 4; n++) {
        const top = cardsAt(SET.rows[side][n - 1]!, n, SET.step)[n - 1]!;
        for (let a = 0; a < 3; a++) expect(Math.abs(top.p[a]! - five.p[a]!)).toBeLessThan(0.00005);
        expect(Math.abs(dot(rot(top.q, [0, 0, 1]), rot(five.q, [0, 0, 1])))).toBeGreaterThan(0.99999);
        expect(dot(rot(top.q, [0, 1, 0]), rot(five.q, [0, 1, 0]))).toBeGreaterThan(0.99999);
      }
    }
  });
});

for (const SET of SETS) describe(`the card fan held up, the rows for ${SET.step} rad from one card to the next: where the hand is (B417, 2c)`, () => {
  it("held up to look, the faces are to the player's eyes, the wrist is turned up off the level and bends no more than a living one, and the forearm comes up from his own lower corner", () => {
    for (const side of SIDES) {
      const grip = gripFor(side, fan(5, SET.step));
      const pose = lookPose(side, config, grip, eyes);
      expect(turnedUp(pose.q)).toBe(1);
      const as = heldAs(grip, pose.q);
      expect(as.thingInHand).toEqual(grip.up!.thingInHand);
      const plate: Pose = { p: [0, 0, 0], q: qMul(pose.q, as.thingInHand.q) };
      const faces = rot(plate.q, [0, 1, 0]);
      const at: Vec3 = [pose.p[0] + rot(pose.q, as.thingInHand.p)[0], pose.p[1] + rot(pose.q, as.thingInHand.p)[1], pose.p[2] + rot(pose.q, as.thingInHand.p)[2]];
      // within 35 degrees of the line to his eyes (they are tipped back 25 to 30)
      expect(dot(faces, norm(sub(eyes, at)))).toBeGreaterThan(Math.cos((35 * Math.PI) / 180));
      const e = elbowFor(side, pose);
      const arm = rot([-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]], norm(sub(e.elbow, pose.p)));
      expect(Math.abs(deg(Math.asin(arm[0])))).toBeLessThanOrEqual(30.001);
      expect(deg(Math.acos(arm[2]))).toBeLessThanOrEqual(45);
      // the elbow is out from the body's middle beyond the wrist, below it and nearer the player
      expect(Math.abs(e.elbow[0])).toBeGreaterThan(Math.abs(pose.p[0]) + 0.08);
      expect(e.elbow[1]).toBeLessThan(pose.p[1]);
      expect(e.elbow[2]).toBeGreaterThan(pose.p[2] + 0.1);
    }
  });

  it("held up to look, no man at the table has the faces: every card's face is turned from each man's eyes (0.1 at most, where the table calls 0.2 shown), by the hands' bench table and by the game's table", () => {
    const men: Record<string, Vec3>[] = [handsBench({ seed: 2 }).table.port.layout(handsBench({ seed: 2 }).world).menEyes, { Sal: eyesOf("Sal"), Vince: eyesOf("Vince"), Donnie: eyesOf("Donnie") }];
    const said: string[] = [];
    for (const side of SIDES) for (let n = 1; n <= 5; n++) {
      const grip = gripFor(side, fan(n, SET.step));
      const pose = lookPose(side, config, grip, eyes);
      const cards = cardsAt(grip.up!.thingInHand, n, SET.step).map((c) => ({ p: [0, 1, 2].map((a) => pose.p[a]! + rot(pose.q, c.p)[a]!) as Vec3, face: rot(qMul(pose.q, c.q), [0, 1, 0]) }));
      for (const set of men) for (const [name, at] of Object.entries(set)) {
        const most = Math.max(...cards.map((c) => dot(c.face, norm(sub(at, c.p)))));
        if (n === 5 && set === men[1]) said.push(`${side} ${name} ${most.toFixed(3)}`);
        expect(most, `${side}, ${n} cards: how far the faces are turned to ${name}`).toBeLessThanOrEqual(0.1);
      }
      // and his own eyes have every face: within 40 degrees of square
      for (const c of cards) expect(dot(c.face, norm(sub(eyes, c.p)))).toBeGreaterThan(Math.cos((40 * Math.PI) / 180));
    }
    console.log(`[fan-hold] the faces toward each man's eyes, five cards, the game's table (1 is square on): ${said.join("; ")}`);
  });

  it("turned to the men, the faces look straight down the table from the player and the wrist bends no more than 55 degrees", () => {
    for (const side of SIDES) {
      const grip = gripFor(side, fan(5, SET.step));
      const pose = showPose(side, config, grip);
      expect(turnedUp(pose.q)).toBe(1);
      const faces = rot(qMul(pose.q, grip.up!.thingInHand.q), [0, 1, 0]);
      expect(faces[2]).toBeLessThan(-0.9999);
      const e = elbowFor(side, pose);
      const arm = rot([-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]], norm(sub(e.elbow, pose.p)));
      expect(deg(Math.acos(arm[2]))).toBeLessThanOrEqual(55);
    }
  });

  it("taken from the felt, carried over it and laid down, the fan lies flat under a level palm as it did: the wrist is not turned up and the grip is its flat one", () => {
    const bench = handsBench({ seed: 2 });
    bench.table.dealRow(bench.world);
    const shape = bench.table.port.shape(bench.world, "fan.You")!;
    for (const side of SIDES) {
      const grip = gripFor(side, shape);
      for (const pose of [graspPose(side, config, shape), carryPose(side, config, shape, [0, config.seat.tableHeightM + 0.1, 0.3]), carryPose(side, config, shape, [0, config.seat.tableHeightM + 0.1, 0.3], "up")]) {
        expect(turnedUp(pose.q)).toBe(0);
        expect(heldAs(grip, pose.q).thingInHand).toEqual(grip.thingInHand);
        expect(heldAs(grip, pose.q).curl).toEqual(grip.curl);
      }
    }
  });

  it("in the game's own step: the hand takes the fan flat from the felt, and held up to look the fan is where the measured hold has it, the curls the measured ones", () => {
    for (const side of SIDES) {
      const bench = handsBench({ seed: 2 });
      bench.table.dealRow(bench.world);
      const script = scriptedHands(config, bench.table.port, createRandom(2), [
        { do: "take", hand: side, thing: "fan.You" },
        { do: "look", hand: side },
        { do: "wait", seconds: 1 },
      ]);
      bench.engine.setSource(script);
      let w = bench.world;
      for (let t = 0; t < 1500 && !script.idle(); t++) w = bench.tick();
      expect(script.idle()).toBe(true);
      expect(w.hands[side].holds).toBe("fan.You");
      expect(w.hands[side].gripBlend).toBe(1);
      const grip = gripFor(side, bench.table.port.shape(w, "fan.You")!);
      const m = moreOf(w)[side];
      expect(turnedUp(w.hands[side].wrist.q)).toBe(1);
      for (let a = 0; a < 3; a++) expect(Math.abs(m.thingInHand!.p[a]! - grip.up!.thingInHand.p[a]!)).toBeLessThan(0.00002);
      const qa = m.thingInHand!.q, qb = grip.up!.thingInHand.q;
      expect(Math.abs(qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3])).toBeGreaterThan(0.9999999);
      for (let f = 0; f < 5; f++) expect(Math.abs(w.hands[side].curl[f]! - grip.up!.curl[f]!)).toBeLessThan(0.0005);
      expect(w.hands[side].pinch).toBe(0);
    }
  });
});


// THE MIDDLE FINGER'S DEPTH ON THE TWO TIERS, AT THE PLAYER'S PLATE AND BESIDE IT (the lead's B3313 (4), Dec 8, 2026).
// WHY: the left hand's rows for the player's fan (FAN_HOLD_WIDE.left) stand where the middle finger meets the back
// cards near a card's edge, and how deep it lies there differs between the two tiers' clay from plate to plate: a
// scan of 49 plates 1 mm apart in the fan's own plane read the two tiers 0.00 to 1.5 mm apart on it (MEASURED, 12:18
// AM MT). A card is thinner than that, so a finger fitted to lie 0.25 mm in the backs as the mean of the tiers stands
// before the faces on one of them (tests/hands.fan-spots.test.ts read 3 points 0.1 mm before a face on film at the
// plate 31.14 across, 5.69 down).
// HELD: the plate of five as src/hands/grips.ts has it, and the two plates beside it named to the lead (1 mm less
// across; 1 mm less across and 1 mm further down), each with the fingers fitted there as hold_fit.ts fits them: the
// middle finger's depth in the backs on rough and on film within 0.3 mm of each other.
// PRINTED, no bar: the same at the four plates 1 mm from it across and along the cards.
describe("the left hand's rows for the player's fan: the middle finger's depth on the two tiers at the plate and beside it (B3313 (4))", () => {
  it("at the plate of five and at the two plates beside it named to the lead, the middle finger lies within 0.3 mm of the same depth in the backs on rough and film", async () => {
    const clays = [await loadClay("left", "rough"), await loadClay("left", "film")];
    const row = FAN_HOLD_WIDE.left[4]!;
    const across = rot(row.q, [1, 0, 0]), down = rot(row.q, [0, 0, 1]);
    const apart = (a: number, d: number, fitted: boolean): { apart: number; said: string } => {
      const plate: Pose = { p: [0, 1, 2].map((k) => row.p[k]! + (across[k]! * a + down[k]! * d) / 1000) as Vec3, q: row.q };
      const cards = cardsAt(plate, 5, FAN_HOLD_WIDE_STEP);
      const curl = fitted ? fitFingers(clays, row.curl[0], 0, cards, [0.6, 0.7, 0.75, 0.8]) : row.curl;
      const [r, f] = clays.map((c) => measure(c, curl, 0, 0, cards).back.middle);
      return { apart: Math.abs(r! - f!), said: `${a} mm across, ${d} mm down: rough ${(r! * 1000).toFixed(2)}, film ${(f! * 1000).toFixed(2)} mm in the backs, ${(Math.abs(r! - f!) * 1000).toFixed(2)} mm apart (middle's curl ${curl[2].toFixed(3)})` };
    };
    const held = [apart(0, 0, false), apart(1, 0, true), apart(1, 1, true)];
    const beside = [apart(-1, 0, true), apart(0, -1, true), apart(0, 1, true)];
    console.log(`[fan-hold] the left plate of five for the player's fan, the middle finger on the two tiers. HELD: ${held.map((h) => h.said).join("; ")}. PRINTED, no bar: ${beside.map((h) => h.said).join("; ")}`);
    for (const h of held) expect(h.apart, h.said).toBeLessThanOrEqual(0.0003);
  }, 120_000);
});
