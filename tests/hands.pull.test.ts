// The pinch that draws one card out of the held fan comes from the player's own side and from below his eyes
// (ruling B650, 3).
//
// Before this the pinching hand hung fingers-down over the fan with its wrist above the card, 1.13 m up at a seat
// whose eyes are at 1.20 m, and its forearm went on up out of the top of the frame. The rule now: at every tick of
// the made-up player's night `hand.whole` on seeds 1987, 2, 5 and 9, from the moment the free hand starts for a card
// of the fan until it has drawn the card clear, its wrist is no higher than that card's top edge plus 0.06 m, is
// below the eyes, and stands on the hand's own side of the card's middle.
//
// The second half holds the pose itself (`pullPose`) to the same at the fan's own held-up place, for every card of
// a fan of five and for either hand, and to what makes it a pinch: the index's tip on the card's face just inside
// its top edge, the thumb behind the card, the fingers across the card and not down it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { FiveFingers, HandSide, Quat, Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { gripFor } from "../src/hands/grips";
import { add, dot, qConj, qMul, rot, sub } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import * as poses from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { scriptedHands } from "../src/hands/sources/scripted";
import { kindOf } from "../src/scenes/table";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const OVER_TOP_MAX_M = 0.06;
const EYE_Y = config.seat.eyeHeightM;
const [CARD_W, , CARD_L] = kindOf("card").size;
const other = (s: HandSide): HandSide => (s === "left" ? "right" : "left");

/** The highest point of a card's top edge (its own -z end), metres. */
const topEdgeY = (p: Vec3, q: Quat): number =>
  Math.max(...[1, -1].map((k) => add(p, add(rot(q, [0, 0, -CARD_L / 2]), rot(q, [(k * CARD_W) / 2, 0, 0])))[1]));

interface Pinch { seed: number; side: HandSide; card: string; from: number; to: number; wristTopY: number; overTopM: number; ownSideM: number }

/** Every pinch of a night: the free hand takes a card while the other hand holds the fan. */
interface Row {
  wrist: Record<HandSide, Vec3>;
  holds: Record<HandSide, string | null>;
  cards: Map<string, { p: Vec3; q: Quat }>;
  /** The hands as the engine has them, fingers and all, and the cards that are in a hand. */
  hands: Record<HandSide, { p: Vec3; q: Quat; pinch: number; curl: FiveFingers }>;
  inHand: { id: string; p: Vec3; q: Quat; heldBy: HandSide | null }[];
}
const nights = new Map<number, Row[]>();
/** Every tick of one night, stepped once and kept for every test of this file. */
const rowsOf = (seed: number): Row[] => {
  const kept = nights.get(seed);
  if (kept) return kept;
  const night = startNight({ preset: "hand.whole", seed });
  const w = night.engine.world;
  const rows: Row[] = [];
  const hand = (s: HandSide) => ({ p: [...w.hands[s].wrist.p] as Vec3, q: [...w.hands[s].wrist.q] as Quat, pinch: w.hands[s].pinch, curl: [...w.hands[s].curl] as FiveFingers });
  for (let t = 0; t < TICKS; t++) {
    night.engine.step(1);
    rows.push({
      wrist: { left: [...w.hands.left.wrist.p] as Vec3, right: [...w.hands.right.wrist.p] as Vec3 },
      holds: { left: w.hands.left.holds, right: w.hands.right.holds },
      cards: new Map(w.things.list.filter((k) => k.kind === "card").map((k) => [k.id, { p: [...k.p] as Vec3, q: [...k.q] as Quat }])),
      hands: { left: hand("left"), right: hand("right") },
      inHand: w.things.list.filter((k) => k.kind === "card" && k.where === "hand").map((k) => ({ id: k.id, p: [...k.p] as Vec3, q: [...k.q] as Quat, heldBy: k.heldBy })),
    });
  }
  nights.set(seed, rows);
  return rows;
};
const pinchesOf = (seed: number): Pinch[] => {
  const rows = rowsOf(seed);
  const out: Pinch[] = [];
  for (let t = 1; t < rows.length; t++) {
    for (const side of ["left", "right"] as HandSide[]) {
      const now = rows[t], was = rows[t - 1];
      const id = now.holds[side];
      if (!id || !id.startsWith("card.") || was.holds[side] === id || !(now.holds[other(side)] ?? "").startsWith("fan.")) continue;
      // the card as it stood in the fan the tick before the hand closed on it
      const card = was.cards.get(id);
      if (!card) continue;
      const top = topEdgeY(card.p, card.q);
      const face = rot(card.q, [0, 1, 0]);
      const acrossRight: Vec3 = [face[2], 0, -face[0]]; // level, to the right of one who looks at the face
      // the reach in: back from the grab while the hand still came nearer the card, and no farther back than 1.5 s
      let from = t - 1;
      while (from > 0 && t - from < 90 && Math.hypot(...sub(rows[from - 1].wrist[side], card.p)) > Math.hypot(...sub(rows[from].wrist[side], card.p)) - 1e-6) from--;
      const to = Math.min(rows.length - 1, t + 45);
      let wristTopY = -Infinity, ownSideM = Infinity;
      for (let k = from; k <= to; k++) {
        wristTopY = Math.max(wristTopY, rows[k].wrist[side][1]);
        if (k <= t) ownSideM = Math.min(ownSideM, dot(sub(rows[k].wrist[side], card.p), acrossRight) * (side === "right" ? 1 : -1));
      }
      out.push({ seed, side, card: id, from, to, wristTopY, overTopM: wristTopY - top, ownSideM });
    }
  }
  return out;
};

describe("the pinch out of the held fan, in the made-up player's night (ruling B650, 3)", () => {
  const all = SEEDS.flatMap(pinchesOf);
  console.log(
    `pinches on seeds ${SEEDS.join(", ")}: ${all.length}; the wrist's highest over the card's top edge ${(Math.max(...all.map((p) => p.overTopM)) * 1000).toFixed(0)} mm ` +
      `(bar ${OVER_TOP_MAX_M * 1000}); the wrist's highest ${Math.max(...all.map((p) => p.wristTopY)).toFixed(3)} m (eyes ${EYE_Y}); ` +
      `nearest to the card's middle on the hand's own side ${(Math.min(...all.map((p) => p.ownSideM)) * 1000).toFixed(0)} mm`,
  );
  it("the night draws cards on every seed (or the rule below tests nothing)", () => {
    for (const seed of SEEDS) expect(all.filter((p) => p.seed === seed).length, `seed ${seed}`).toBeGreaterThan(0);
  });
  it("the wrist is never higher than the card's top edge plus 0.06 m, from the reach in until the card is clear", () => {
    for (const p of all) expect(p.overTopM, `seed ${p.seed} ${p.side} ${p.card} ticks ${p.from}..${p.to}`).toBeLessThanOrEqual(OVER_TOP_MAX_M);
  });
  it("the wrist is below the eyes", () => {
    for (const p of all) expect(p.wristTopY, `seed ${p.seed} ${p.side} ${p.card}`).toBeLessThan(EYE_Y);
  });
  it("the hand comes from its own side: the wrist is never on the far side of the card's middle", () => {
    for (const p of all) expect(p.ownSideM, `seed ${p.seed} ${p.side} ${p.card}`).toBeGreaterThan(0);
  });
});

describe("the pinch's pose (pullPose)", () => {
  const pullPose = (poses as unknown as { pullPose?: typeof poses.pullPose }).pullPose;
  const headAt: Vec3 = [0, EYE_Y, config.seat.tableDiameterM / 2 + 0.3];
  const cases = (["left", "right"] as HandSide[]).flatMap((holder) => {
    const fan: ThingShape = { id: "fan.You", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count: 5 };
    const held = poses.lookPose(holder, config, gripFor(holder, fan), headAt, "fan");
    const grip = gripFor(holder, fan);
    const fanQ = qMul(held.q, grip.thingInHand.q);
    const fanP = add(held.p, rot(held.q, grip.thingInHand.p));
    // the cards of the fan about its foot, each a step of 0.2 rad from the next (the table's own fan)
    return [-2, -1, 0, 1, 2].map((i) => {
      const turn = qMul(fanQ, [0, Math.sin((i * 0.2) / 2), 0, Math.cos((i * 0.2) / 2)]);
      const foot = add(fanP, rot(fanQ, [0, 0, CARD_L / 2]));
      const card: ThingShape = { id: `card.${i + 2}`, kind: "card", p: add(foot, rot(turn, [0, i * 0.0006, -CARD_L / 2])), q: turn, radius: CARD_W / 2, halfHeight: 0.0003, halfLength: CARD_L / 2, flat: true, where: "hand" };
      return { holder, puller: other(holder), card };
    });
  });
  it("exists", () => expect(typeof pullPose).toBe("function"));
  it("the wrist is below the card's top edge plus 0.06 m, coming in and at the card, and below the eyes", () => {
    for (const k of cases) {
      const r = pullPose!(k.puller, k.card);
      const top = topEdgeY(k.card.p, k.card.q);
      for (const p of [r.pose.p, add(r.pose.p, r.away)]) {
        expect(p[1] - top, `${k.puller} ${k.card.id}`).toBeLessThanOrEqual(OVER_TOP_MAX_M);
        expect(p[1], `${k.puller} ${k.card.id}`).toBeLessThan(EYE_Y);
      }
      expect(r.topY).toBeCloseTo(top, 6);
    }
  });
  it("the wrist is on the hand's own side of the card and the fingers point across it, not down it", () => {
    for (const k of cases) {
      const r = pullPose!(k.puller, k.card);
      const face = rot(k.card.q, [0, 1, 0]);
      const acrossRight: Vec3 = [face[2], 0, -face[0]];
      const own = k.puller === "right" ? 1 : -1;
      expect(dot(sub(r.pose.p, k.card.p), acrossRight) * own, `${k.puller} ${k.card.id}`).toBeGreaterThan(0.03);
      const fingers = rot(r.pose.q, [0, 0, -1]);
      expect(dot(fingers, acrossRight) * -own, `${k.puller} ${k.card.id}`).toBeGreaterThan(0.5);
      // down the card would be -0.8 or less here; these fall no more than 30 degrees below the level
      expect(fingers[1], `${k.puller} ${k.card.id}: the fingers do not hang down`).toBeGreaterThan(-0.5);
    }
  });
  it("the index's tip lies on the card's face inside its top edge and its outline, and the thumb's is behind the card", () => {
    for (const k of cases) {
      const r = pullPose!(k.puller, k.card);
      const pts = handPoints(k.puller, { p: r.pose.p, q: r.pose.q }, r.closed.pinch, r.closed.curl);
      const local = (p: Vec3) => rot([-k.card.q[0], -k.card.q[1], -k.card.q[2], k.card.q[3]], sub(p, k.card.p));
      const index = local(pts.tips[1]);
      expect(Math.abs(index[0]), `${k.puller} ${k.card.id}`).toBeLessThan(CARD_W / 2);
      expect(index[2], `${k.puller} ${k.card.id}`).toBeLessThan(-CARD_L / 2 + 0.02);
      expect(index[2], `${k.puller} ${k.card.id}`).toBeGreaterThan(-CARD_L / 2);
      // the ball of the tip is on the face: its middle no more than its own radius and 5 mm in front of it, and not behind it
      expect(index[1], `${k.puller} ${k.card.id}`).toBeGreaterThan(0);
      expect(index[1] - k.card.halfHeight - HAND.tipRadius, `${k.puller} ${k.card.id}`).toBeLessThan(0.005);
      expect(local(pts.tips[0])[1], `${k.puller} ${k.card.id}: the thumb`).toBeLessThan(0);
    }
  });
  it("the hand's bones are a hand's (the pose is finite)", () => {
    for (const k of cases) {
      const r = pullPose!(k.puller, k.card);
      const pts = handPoints(k.puller, { p: r.pose.p, q: r.pose.q }, r.pose.pinch, r.pose.curl);
      for (const p of Object.values(pts).flat(2) as number[]) expect(Number.isFinite(p)).toBe(true);
    }
  });
});

// ---- the three loose fingers and the other cards of the fan (ruling B696, 5) ----
//
// The pinch is the thumb's and the forefinger's; the middle, ring and little fingers take no part in it. Before
// this they closed to the single card's grip (0.9) as the card left the fan, and the ring fingertip's ball stood up
// to 5.8 mm inside a neighbouring card. The rule: the ball of each of those three fingertips stays 0 mm or more from
// every card of the fan, for each card of a fan of five and for a fan in either hand, as the hand comes in, as it
// closes, as the engine blends the fingers into the card's grip, and as the card is drawn out; and at every tick of
// the made-up player's night from the reach in until the hand lets the card go. It is held by the curl of those
// fingers, not by where the cards are.
const LOOSE = [2, 3, 4];
const FINGER = ["thumb", "index", "middle", "ring", "little"];
/** From a point to a card's own rectangle, metres (0 inside it). */
const toCard = (k: { p: Vec3; q: Quat; halfHeight?: number }, p: Vec3): number => {
  const l = rot(qConj(k.q), sub(p, k.p));
  return Math.hypot(Math.max(0, Math.abs(l[0]) - CARD_W / 2), Math.max(0, Math.abs(l[1]) - (k.halfHeight ?? 0)), Math.max(0, Math.abs(l[2]) - CARD_L / 2));
};
const mix = (a: FiveFingers, b: FiveFingers, k: number): FiveFingers => a.map((x, i) => x + (b[i] - x) * k) as FiveFingers;

describe("the three loose fingers at the pinch stay out of the fan's other cards (ruling B696, 5)", () => {
  const STEPS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  /** The held fan as the table makes it: taken from the felt by `holder` and held up to look at. */
  const fanIn = (holder: HandSide): ThingShape[] => {
    const bench = handsBench({ seed: 5 });
    bench.table.dealRow(bench.world);
    bench.engine.setSource(scriptedHands(config, bench.table.port, createRandom(5), [{ do: "take", hand: holder, thing: "fan.You" }, { do: "look", hand: holder }], {}));
    let w = bench.world;
    for (let t = 0; t < 400; t++) w = bench.tick();
    expect(w.hands[holder].holds, `the fan is in the ${holder} hand`).toBe("fan.You");
    return bench.table.port.playerCards(w).map((c) => bench.table.port.shape(w, c.id)!) as ThingShape[];
  };
  it("for each card of a fan of five and a fan in either hand: coming in, closing, blending into the card's grip and drawing out, each loose fingertip's ball is 0 mm or more from every card", () => {
    const faults: string[] = [];
    const lines: string[] = [];
    for (const holder of ["right", "left"] as HandSide[]) {
      const puller = other(holder);
      const cards = fanIn(holder);
      expect(cards.length).toBe(5);
      let worst = Infinity, what = "";
      cards.forEach((card, ci) => {
        const r = poses.pullPose(puller, card);
        const grip = gripFor(puller, card);
        const gripCurl: FiveFingers = [r.closed.curl[0], r.closed.curl[1], grip.curl[2], grip.curl[3], grip.curl[4]];
        // [the name of the stretch, the pinch, the curls, how far out along `away`, whether the pulled card is still in the fan]
        const stretches: [string, number, FiveFingers, number, boolean][] = [
          ...STEPS.map((s): [string, number, FiveFingers, number, boolean] => ["coming in", r.pose.pinch, r.pose.curl, 1 - s, true]),
          ...STEPS.map((u): [string, number, FiveFingers, number, boolean] => ["closing", u, mix(r.pose.curl, r.closed.curl, u), 0, true]),
          ...STEPS.flatMap((s) => STEPS.map((k): [string, number, FiveFingers, number, boolean] => ["drawing out", r.closed.pinch, mix(r.closed.curl, gripCurl, k), s, s === 0])),
        ];
        for (const [name, pinch, curl, s, ownToo] of stretches) {
          const pts = handPoints(puller, { p: add(r.pose.p, [r.away[0] * s, r.away[1] * s, r.away[2] * s]), q: r.pose.q }, pinch, curl);
          cards.forEach((k, kj) => {
            if (kj === ci && !ownToo) return;
            for (const f of LOOSE) {
              const d = toCard(k, pts.tips[f]) - HAND.tipRadius;
              const at = `fan in the ${holder} hand, the ${puller} pulls card ${ci}, ${name} (${(s * 100).toFixed(0)} in 100 out): the ${FINGER[f]} fingertip ${(d * 1000).toFixed(1)} mm from ${kj === ci ? "its own card" : `card ${kj}`}`;
              if (d < worst) { worst = d; what = at; }
              if (d < 0 && faults.length < 12) faults.push(at);
            }
          });
        }
      });
      lines.push(`[pull] the three loose fingertips' nearest to a card: ${what}`);
    }
    for (const l of lines) console.log(l);
    expect(faults, "a loose fingertip inside a card").toEqual([]);
  });
  it("in the night: from the reach in until the hand lets the card go, each loose fingertip's ball is 0 mm or more from every card left in the fan", { timeout: 120_000 }, () => {
    const faults: string[] = [];
    let worst = Infinity, what = "", n = 0;
    for (const seed of SEEDS) {
      const rows = rowsOf(seed);
      for (let t = 1; t < rows.length; t++) {
        for (const side of ["left", "right"] as HandSide[]) {
          const id = rows[t].holds[side];
          if (!id || !id.startsWith("card.") || rows[t - 1].holds[side] === id || !(rows[t].holds[other(side)] ?? "").startsWith("fan.")) continue;
          n++;
          let to = t;
          while (to + 1 < rows.length && rows[to + 1].holds[side] === id) to++;
          let near = Infinity, nearAt = "";
          for (let k = Math.max(0, t - 90); k <= to; k++) {
            const h = rows[k].hands[side];
            const pts = handPoints(side, { p: h.p, q: h.q }, h.pinch, h.curl);
            for (const c of rows[k].inHand) {
              if (c.heldBy !== other(side)) continue;
              for (const f of LOOSE) {
                const d = toCard(c, pts.tips[f]) - HAND.tipRadius;
                if (d < near) { near = d; nearAt = `seed ${seed}, the ${side} hand pulls ${id} at tick ${t}: the ${FINGER[f]} fingertip ${(d * 1000).toFixed(1)} mm from ${c.id} at tick ${k} (curls ${h.curl.map((x) => x.toFixed(2)).join(" ")})`; }
              }
            }
          }
          if (near < worst) { worst = near; what = nearAt; }
          if (near < 0) faults.push(nearAt);
        }
      }
    }
    console.log(`[pull] in the night, ${n} pinches on seeds ${SEEDS.join(", ")}: the three loose fingertips' nearest to a card left in the fan: ${what}`);
    expect(n).toBeGreaterThan(0);
    expect(faults, "a loose fingertip inside a card of the fan").toEqual([]);
  });
});
