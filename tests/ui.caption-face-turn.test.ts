// NO PLATE LEFT ON A FACE THAT HAS COME UNDER IT (the lead's B8442, Dec 16, 2026: "Take the face-overlap defect when the
// character moves under the caption: retain stable placement when possible, no jitter, watch handheld cards, test start,
// laugh, turn and the 65-tick repro"; B8452: "handle the head-turn overlap and moving speakers ... Skip any change that
// makes captions jitter, or moves them every frame, or covers the active hand").
//
// WHAT WAS WRONG, MEASURED on 17397da40 (the plate's four corners against the men's faces as drawn, by ticks):
//   A plate was hung clear of the faces for the head's turn of that tick and then kept its place until it left the view.
//   The take phase6.menu-in-hand's own hands (night.later, seed 1987): the player's head pitches to the card and Donnie's
//   E3.04 lies on his own face for 65 ticks (24 to 88), 42 of them after its first 30. A head turned by a script (20
//   degrees of yaw over 6 s, 8 of pitch over 4.3 s): hand.showdown seed 9, 40 ticks; seed 2, 144; hand.pot seed 1987, 23.
// WHAT IS DONE (src/ui/system.ts): a plate that has hung 30 ticks and lies on a face as drawn (read once a puppet step) is
// moved the least way off it, no more than 4 degrees, to a place that is free; only when none is, by the placer.
// A plate in its first 30 ticks is not moved (no plate moves twice in 30 ticks); a plate near the view's edge waits for
// the head to stay. With a head that stays nothing here does anything.
// By ticks, never by seconds. A headset is UNKNOWN: these are measures of the seat's middle eye, nothing is MET.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Quat, type Vec3, type World } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { cardHands, type CardHandStep } from "../src/shop/cardhands";
import { readTheList } from "../src/sound/testing/listread";
import { eyesView, overlaps, rectOfBox, rectOfPlacement, type Box, type Rect } from "../src/ui/placer";
import { FACE_NUDGE_MAX_DEGREES, FACE_REHANG_MIN_TICKS, faceBox, heldMenuBox, plateOnBoxNumbers, playerCardsBox, trialEPlayerObstacles } from "../src/ui/system";

const MEN = ["Sal", "Vince", "Donnie"] as const;
const HZ = config.clock.tickHz;

/** yaw about +y, then pitch about the turned x. */
const headTurn = (yawDeg: number, pitchDeg: number): Quat => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  const [ax, ay, az, aw] = [0, Math.sin(y), 0, Math.cos(y)];
  const [bx, by, bz, bw] = [Math.sin(p), 0, 0, Math.cos(p)];
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
};
/** The steps of PHASE6_SHOTS["menu-in-hand"] (tools/phase6takes.mjs), word for word. */
const MENU_IN_HAND: CardHandStep[] = [
  { do: "wait", seconds: 0.4 },
  { do: "take", hand: "left" },
  { do: "wait", seconds: 0.5 },
  { do: "tap", press: "shop.category:Bad ideas" },
  { do: "wait", seconds: 0.4 },
  { do: "tap", press: "shop.tile:flare" },
  { do: "wait", seconds: 0.5 },
  { do: "tap", press: "shop.buy" },
  { do: "wait", seconds: 0.5 },
  { do: "tap", press: "shop.back" },
  { do: "rest", hand: "right" },
  { do: "wait", seconds: 0.4 },
  { do: "put" },
];

interface Move { tick: number; line: string; degrees: number; heldTicks: number; offAFace: boolean }
interface Sums {
  ticks: number;
  plateTicks: number;
  /** Ticks on which a hung plate's rectangle shares the view with a face as drawn. */
  faceTicks: number;
  /** Of them, the plate had hung FACE_REHANG_MIN_TICKS or more. */
  lateFaceTicks: number;
  faceSpans: string[];
  moves: Move[];
  /** Moves of a plate that had hung less than 30 ticks where it was. */
  shortMoves: number;
  mostMovesOfALine: number;
  /** The fewest ticks between two moves of one line's plate. */
  leastTicksBetweenMoves: number;
  /** Ticks on which a plate shares the view with the player's cards, the hand that holds them or the reach of the other. */
  onPlayer: number;
  /** Ticks on which a plate shares the view with the box kept about a house card in his hand (heldMenuBox: wider than the card's picture). */
  onHeldCard: number;
  /** Ticks on which a man's action is "laugh", and of them the ticks a plate hung. */
  laughTicks: number;
  laughTicksWithAPlate: number;
  /** plateOnBoxNumbers against overlaps(rectOfPlacement, rectOfBox): cases, of them true, and cases that differ. */
  cases: number;
  casesTrue: number;
  casesDiffer: number;
}
interface RunOf { preset: string; seed: number; ticks: number; head: "turn" | "hands"; line?: string }

const six = (b: Box, d: Vec3 = [0, 0, 0]): number[] => [b.min[0] + d[0], b.min[1] + d[1], b.min[2] + d[2], b.max[0] + d[0], b.max[1] + d[1], b.max[2] + d[2]];
const run = (of: RunOf): Sums => {
  const night = startNight({ preset: of.preset, seed: of.seed, mode: "capture", autoplay: of.head !== "hands", captions: true, ...(of.line ? { line: of.line } : {}) });
  const world: Readonly<World> = night.engine.world;
  if (of.head === "turn") {
    const t0 = night.startTick;
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const i = stillInputs(tick, config);
        const s = (tick - t0) / HZ;
        return { ...i, head: { p: i.head.p, q: headTurn(20 * Math.sin((2 * Math.PI * s) / 6), -8 * Math.sin((2 * Math.PI * s) / 4.3)) } };
      },
    });
  } else night.setSource(cardHands(MENU_IN_HAND, tablePort, config, night.startTick));
  const s: Sums = { ticks: 0, plateTicks: 0, faceTicks: 0, lateFaceTicks: 0, faceSpans: [], moves: [], shortMoves: 0, mostMovesOfALine: 0, leastTicksBetweenMoves: Infinity, onPlayer: 0, onHeldCard: 0, laughTicks: 0, laughTicksWithAPlate: 0, cases: 0, casesTrue: 0, casesDiffer: 0 };
  const hung = new Map<string, { since: number; first: number; p: Vec3; q: Quat; w: number; h: number }>();
  const movesOf = new Map<string, number>();
  const lastMove = new Map<string, number>();
  let span: { key: string; from: number; to: number } | null = null;
  const endSpan = () => {
    if (span) s.faceSpans.push(`${span.key} ${span.from}..${span.to}`);
    span = null;
  };
  // a seeded step for the made cases of plateOnBoxNumbers (the same every run)
  let seed = 0x1987 + of.seed;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let t = 1; t <= of.ticks && !world.game.over; t++) {
    night.engine.step(1);
    s.ticks = t;
    const laugh = MEN.some((m) => world.men[m].action === "laugh");
    if (laugh) s.laughTicks++;
    const caps = world.ui.captions.filter((c) => c.place);
    if (!caps.length) {
      hung.clear();
      endSpan();
      continue;
    }
    if (laugh) s.laughTicksWithAPlate++;
    const view = eyesView(world.hands.head, config);
    const faceBoxes = MEN.map((m) => faceBox(world, m, config));
    const faces = faceBoxes.map((b) => rectOfBox(view, b));
    const pc = playerCardsBox(world);
    const ob = trialEPlayerObstacles(world, config);
    const mine = [...(pc ? [pc] : []), ...ob.cardsHandObstacles, ...ob.reachObstacles].map((b) => rectOfBox(view, b));
    const held = heldMenuBox(world);
    const heldRect = held ? rectOfBox(view, held) : null;
    for (const id of [...hung.keys()]) if (!caps.some((c) => c.lineId === id)) hung.delete(id);
    let onFace = "";
    for (const cap of caps) {
      const place = cap.place!;
      s.plateTicks++;
      const r = rectOfPlacement(view, place);
      // plateOnBoxNumbers, to the number: the faces as they are, and each face moved about the plate by a seeded step
      for (let i = 0; i < MEN.length; i++) {
        const d: Vec3 = [place.p[0] - (faceBoxes[i].min[0] + faceBoxes[i].max[0]) / 2 + (rnd() - 0.5) * 0.6, place.p[1] - (faceBoxes[i].min[1] + faceBoxes[i].max[1]) / 2 + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.3];
        const moved: Box = { min: [faceBoxes[i].min[0] + d[0], faceBoxes[i].min[1] + d[1], faceBoxes[i].min[2] + d[2]], max: [faceBoxes[i].max[0] + d[0], faceBoxes[i].max[1] + d[1], faceBoxes[i].max[2] + d[2]] };
        for (const [box, numbers] of [[faceBoxes[i], six(faceBoxes[i])], [moved, six(moved)]] as const) {
          const fr = rectOfBox(view, box);
          const want = Boolean(r && fr && overlaps(r, fr));
          const got = plateOnBoxNumbers(view, place, numbers);
          s.cases++;
          if (want) s.casesTrue++;
          if (want !== got) s.casesDiffer++;
        }
      }
      if (!r) continue;
      const age = world.tick - 1 - place.sinceTick;
      faces.forEach((fr: Rect | null, i) => {
        if (!fr || !overlaps(r, fr)) return;
        s.faceTicks++;
        if (age >= FACE_REHANG_MIN_TICKS) s.lateFaceTicks++;
        onFace = `${cap.lineId} on ${MEN[i]}${age >= FACE_REHANG_MIN_TICKS ? ", hung 30 ticks or more" : ""}`;
      });
      if (mine.some((mr) => mr && overlaps(r, mr))) s.onPlayer++;
      if (heldRect && overlaps(r, heldRect)) s.onHeldCard++;
      const was = hung.get(cap.lineId);
      if (!was) hung.set(cap.lineId, { since: place.sinceTick, first: world.tick, p: [...place.p], q: [...place.q], w: place.widthM, h: place.heightM });
      else if (place.sinceTick !== was.since) {
        if (Math.hypot(place.p[0] - was.p[0], place.p[1] - was.p[1], place.p[2] - was.p[2]) > 1e-3) {
          const e = view.eye;
          const a = [was.p[0] - e[0], was.p[1] - e[1], was.p[2] - e[2]];
          const b = [place.p[0] - e[0], place.p[1] - e[1], place.p[2] - e[2]];
          const degrees = (Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(a[0], a[1], a[2]) * Math.hypot(b[0], b[1], b[2])))) * 180) / Math.PI;
          const old = rectOfPlacement(view, { p: was.p, q: was.q, widthM: was.w, heightM: was.h });
          const heldTicks = world.tick - was.first;
          s.moves.push({ tick: t, line: cap.lineId, degrees, heldTicks, offAFace: Boolean(old && faces.some((fr) => fr && overlaps(old, fr))) });
          if (heldTicks < FACE_REHANG_MIN_TICKS) s.shortMoves++;
          movesOf.set(cap.lineId, (movesOf.get(cap.lineId) ?? 0) + 1);
          const last = lastMove.get(cap.lineId);
          if (last !== undefined) s.leastTicksBetweenMoves = Math.min(s.leastTicksBetweenMoves, t - last);
          lastMove.set(cap.lineId, t);
        }
        hung.set(cap.lineId, { since: place.sinceTick, first: world.tick, p: [...place.p], q: [...place.q], w: place.widthM, h: place.heightM });
      }
    }
    if (onFace) {
      if (span && span.key === onFace && span.to === t - 1) span.to = t;
      else {
        endSpan();
        span = { key: onFace, from: t, to: t };
      }
    } else endSpan();
  }
  endSpan();
  s.mostMovesOfALine = Math.max(0, ...movesOf.values());
  return s;
};
const say = (name: string, s: Sums): void => {
  console.log(
    `MEASURED ${name}: ${s.ticks} ticks (${(s.ticks / HZ).toFixed(1)} s), ${s.plateTicks} with a plate; a plate on a face ${s.faceTicks} ticks, ${s.lateFaceTicks} of them after its first ${FACE_REHANG_MIN_TICKS}` +
      `${s.faceSpans.length ? ` (${s.faceSpans.slice(0, 6).join("; ")})` : ""}; ${s.moves.length} moves` +
      `${s.moves.length ? ` (${s.moves.map((m) => `tick ${m.tick} ${m.line} ${m.degrees.toFixed(2)} deg after ${m.heldTicks} ticks${m.offAFace ? ", off a face" : ""}`).join("; ")})` : ""}` +
      `, ${s.shortMoves} of a plate hung under ${FACE_REHANG_MIN_TICKS} ticks, at most ${s.mostMovesOfALine} of one line, at least ${Number.isFinite(s.leastTicksBetweenMoves) ? s.leastTicksBetweenMoves : "-"} ticks between two;` +
      ` on the player's cards or hands ${s.onPlayer} ticks, on the box kept about a held house card ${s.onHeldCard}; a man laughing ${s.laughTicks} ticks, ${s.laughTicksWithAPlate} with a plate;` +
      ` plateOnBoxNumbers ${s.cases} cases, ${s.casesTrue} true, ${s.casesDiffer} differ`,
  );
};

describe("B8442: a plate that a face has come under is moved off it once, the least way", () => {
  it("the 65-tick repro (the take phase6.menu-in-hand's own hands, night.later, seed 1987): no plate stays on a face after its first 30 ticks but while it waits at the view's edge, no more on his hands or the held card's box than before, no move added to a plate hung under 30 ticks", async () => {
    await readTheList();
    const s = run({ preset: "night.later", seed: 1987, ticks: 240, head: "hands" });
    say("the 65-tick repro (before, on 17397da40: 65 ticks on a face, 42 after the first 30, 4 moves, 1 short, 23 on the player's)", s);
    expect(s.plateTicks).toBeGreaterThan(150);
    expect(s.casesDiffer).toBe(0);
    expect(s.casesTrue).toBeGreaterThan(20);
    // before 42. The 2 left are E3.04 within 4 degrees of the view's edge while the head still pitches: it waits a puppet step or two, not moved twice.
    expect(s.lateFaceTicks).toBeLessThanOrEqual(4);
    expect(s.faceTicks).toBeLessThanOrEqual(FACE_REHANG_MIN_TICKS + 4);
    // the plate is moved off Donnie's face once, the least way: it stays where it is read
    const first = s.moves.find((m) => m.offAFace);
    expect(first, "a move off a face").toBeDefined();
    expect(first!.degrees).toBeLessThanOrEqual(FACE_NUDGE_MAX_DEGREES);
    expect(first!.heldTicks).toBeGreaterThanOrEqual(FACE_REHANG_MIN_TICKS);
    // no jitter: before 1 (A1.01, hung 15 ticks, the card taken into its place: B8370's own rule), and none added; never two moves of a line within 30 ticks
    expect(s.shortMoves).toBeLessThanOrEqual(1);
    expect(s.leastTicksBetweenMoves).toBeGreaterThanOrEqual(FACE_REHANG_MIN_TICKS);
    expect(s.mostMovesOfALine).toBeLessThanOrEqual(3);
    // the hands: on his own cards and hands, and on the box kept about the card he holds, no more than before (23 and 23,
    // the same ticks 162 to 184: A1.01 in its first 30 ticks where it was hung at 155, B8370's rule, not this change's).
    // The card's own picture under a plate is tests/ui.caption-housecard's to measure (0 ticks, with this change too).
    expect(s.onHeldCard).toBeLessThanOrEqual(23);
    expect(s.onPlayer).toBeLessThanOrEqual(23);
  }, 240_000);

  it("turn (the player's head turned by a script, 20 degrees of yaw over 6 s and 8 of pitch over 4.3 s): hand.showdown seeds 9 and 2, hand.pot seed 1987: no plate on a face after its first 30 ticks, each moved off by 4 degrees at most, none moved twice in 30 ticks", async () => {
    await readTheList();
    const takes: [RunOf, string][] = [
      [{ preset: "hand.showdown", seed: 9, ticks: 700, head: "turn" }, "before: 40 ticks on a face, all after the first 30, no move"],
      [{ preset: "hand.showdown", seed: 2, ticks: 420, head: "turn" }, "before, 1,500 ticks: 144 on a face, 141 after the first 30"],
      [{ preset: "hand.pot", seed: 1987, ticks: 500, head: "turn" }, "before: 23 ticks on a face, 15 after the first 30, no move"],
    ];
    let offAFace = 0;
    for (const [of, before] of takes) {
      const s = run(of);
      say(`turn, ${of.preset} seed ${of.seed} (${before})`, s);
      expect(s.plateTicks).toBeGreaterThan(150);
      expect(s.casesDiffer).toBe(0);
      expect(s.lateFaceTicks).toBe(0);
      expect(s.shortMoves).toBe(0);
      expect(s.mostMovesOfALine).toBeLessThanOrEqual(2);
      expect(s.leastTicksBetweenMoves).toBeGreaterThanOrEqual(FACE_REHANG_MIN_TICKS);
      for (const m of s.moves.filter((x) => x.offAFace)) {
        offAFace++;
        expect(m.degrees, `${of.preset} seed ${of.seed}, tick ${m.tick} ${m.line}`).toBeLessThanOrEqual(FACE_NUDGE_MAX_DEGREES);
      }
      expect(s.onPlayer).toBe(0);
    }
    expect(offAFace).toBeGreaterThanOrEqual(3);
  }, 240_000);

  it("start (night.first, seed 1987, the same turned head): no plate on a face, no plate moved that was not moved before, none on the player's cards or hands more than before", async () => {
    await readTheList();
    const s = run({ preset: "night.first", seed: 1987, ticks: 1000, head: "turn" });
    say("start, night.first seed 1987, a turned head (before, 1,800 ticks: 0 on a face, 2 moves at ticks 815 and 945, 5 on the player's)", s);
    expect(s.plateTicks).toBeGreaterThan(500);
    expect(s.casesDiffer).toBe(0);
    expect(s.faceTicks).toBe(0);
    expect(s.shortMoves).toBe(0);
    expect(s.moves.length).toBeLessThanOrEqual(2);
    expect(s.mostMovesOfALine).toBeLessThanOrEqual(1);
    expect(s.onPlayer).toBeLessThanOrEqual(5);
  }, 240_000);

  it("laugh (night.later, seed 1987, Sal's D2.10 and Donnie's D2.78 said at the start, the same turned head): no plate on a face, no move added", async () => {
    await readTheList();
    for (const [line, movesBefore, shortBefore] of [["D2.10", 0, 0], ["D2.78", 2, 1]] as const) {
      const s = run({ preset: "night.later", seed: 1987, ticks: 400, head: "turn", line });
      // said as it is: in these takes no plate hangs on a tick a man's action is "laugh" (the laugh comes before the row's words)
      say(`laugh, night.later seed 1987 line ${line} (before: 0 on a face, ${movesBefore} moves, ${shortBefore} short)`, s);
      expect(s.laughTicks).toBeGreaterThan(30);
      expect(s.plateTicks).toBeGreaterThan(150);
      expect(s.casesDiffer).toBe(0);
      expect(s.faceTicks).toBe(0);
      expect(s.moves.length).toBeLessThanOrEqual(movesBefore);
      expect(s.shortMoves).toBeLessThanOrEqual(shortBefore);
    }
  }, 240_000);
});
