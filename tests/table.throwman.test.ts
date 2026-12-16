// A HEAVY THING THROWN AT A MAN (the lead's B2817 (6), Dec 7, 2026: "say by parts why a thrown boombox and a
// thrown extinguisher read hit on table and stop short of Vince: print the throw's speed, the thing's mass
// and where it lands, and at what speed each reaches his head.").
//
// The table's own step in Node; the hand is set as a test sets it (a wrist, what is held). A man is, to the
// things, a round post of SEATS.<man>.solidRadius about his seat from floor to ceiling (things.ts, MEN_SOLIDS);
// "his head" here is his seat at the config's eye height. No men's unit is stepped: where his drawn head is,
// is not read. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { FAN_ID, HAND, ROOM, SEATS, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, kindOf, makeThing, spotOf, system } from "../src/scenes/table";
import type { Card, SeatName } from "../src/game/events";
import { halfOf, headsOf, keepOut, letFly, radiusOf } from "../src/scenes/table/things";
import { solids as roomSolids } from "../src/scenes/room/solids";
/** The room's big things (kegs, crates, the shelf's board), as the table's things meet them (things.ts, THE ROOM'S OWN SOLIDS). */
const BIGS = roomSolids.filter((s) => s.kind === "big");
import { qAxis, qMul } from "../src/scenes/table/kinds";
import { sendRefusedHome } from "../src/scenes/table/letgo";
import { startNight } from "../src/capture/worldtake";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";

const clock = clockNumbers();
const hz = clock.tickHz;
const SEAT_HEAD: Vec3 = [SEATS.Vince.at[0], config.seat.eyeHeightM, SEATS.Vince.at[1]];
const HEAD = SEAT_HEAD;
/** Before the chest, outside the table's edge: where a seated player's hand lets a thing go. */
const CHEST: Vec3 = [0.15, 1.0, 0.75];
/**
 * The thing is taken in the right hand six ticks of travel behind `from`, carried to `from` at `speed` along
 * the line to Vince's head ("head") or level toward his seat ("level"), and let go there while the hand
 * still moves; then 300 ticks.
 */
const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head", HEAD: Vec3 = SEAT_HEAD, drawnHead: Vec3 | null = null, drawn: { p: Vec3; q: Quat; halfM: Vec3; radiusM: number } | null = null) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  if (drawnHead) world.men.Vince.head = [drawnHead[0], drawnHead[1], drawnHead[2]];
  if (drawn) (world.men.Vince as unknown as { headDrawn?: typeof drawn }).headDrawn = drawn;
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ tick, h });
    }
  };
  step(3);
  const t: Thing = makeThing(world.things, kind, [0.2, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind } });
  step(5);
  const o = HAND.gripOffset;
  const hand = (at: Vec3) => {
    world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
  };
  const d: Vec3 = [HEAD[0] - from[0], aim === "level" ? 0 : HEAD[1] - from[1], HEAD[2] - from[2]];
  const len = Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
  const u: Vec3 = [d[0] / len, d[1] / len, d[2] / len];
  const at = (i: number): Vec3 => [from[0] + (u[0] * speed * (i - 6)) / hz, from[1] + (u[1] * speed * (i - 6)) / hz, from[2] + (u[2] * speed * (i - 6)) / hz];
  hand(at(0));
  world.hands.right.pinch = 1;
  world.hands.right.holds = t.id;
  step(20);
  for (let i = 1; i <= 6; i++) {
    hand(at(i));
    step(1);
  }
  hand(at(7));
  world.hands.right.holds = null;
  world.hands.right.pinch = 0;
  const first = rows.length;
  const tick0 = tick;
  step(1);
  const v0 = Math.sqrt(t.v[0] ** 2 + t.v[1] ** 2 + t.v[2] ** 2);
  let nearFlat = Infinity;
  for (let i = 0; i < 300; i++) {
    nearFlat = Math.min(nearFlat, Math.sqrt((t.p[0] - HEAD[0]) ** 2 + (t.p[2] - HEAD[2]) ** 2));
    step(1);
  }
  const mine = rows.slice(first).filter((r) => r.h.id === t.id);
  const hit = mine.find((r) => r.h.what === "hit" && r.h.on === "Vince");
  const said = mine.slice(0, 4).map((r) => `${r.h.what} on ${r.h.on} ${r.h.speed.toFixed(2)} m/s at +${r.tick - tick0}`).join("; ");
  return { t, v0, u, nearFlat, mine, hit, said, rest: `${t.where} (${t.p.map((v) => v.toFixed(2)).join(", ")})`, post: SEATS.Vince.solidRadius + radiusOf(t) };
};

describe("a heavy thing thrown at a man (B2817, 6)", () => {
  it("a thing that meets a man's post and the table's side in one piece of its way is said hit on the man: an extinguisher thrown level from before the chest at 9 m/s, and a boombox at 6 m/s, each write a hit row on Vince", () => {
    const lines: string[] = [];
    for (const [kind, speed] of [["extinguisher", 9], ["boombox", 6]] as const) {
      const r = thrown(kind, CHEST, speed, "level");
      lines.push(`${kind}, ${kindOf(kind).mass} kg, let go at ${r.v0.toFixed(2)} m/s: ${r.said}; hit on Vince: ${r.hit ? `${r.hit.h.speed.toFixed(2)} m/s, its middle at (${r.hit.h.at.map((v) => v.toFixed(2)).join(", ")})` : "none"}; nearest to his seat's axis ${r.nearFlat.toFixed(3)} m (his post and its own radius: ${r.post.toFixed(3)} m); at rest ${r.rest}`);
      expect(Math.abs(r.v0 - speed), "the speed it left the hand with").toBeLessThan(0.05);
      expect(r.nearFlat, "it came to his post").toBeLessThan(r.post + 0.01);
      expect(r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
    }
    console.log(`MEASURED thrown level from before the chest (${CHEST.join(", ")}) toward Vince's seat:\n  ${lines.join("\n  ")}`);
  });

  it("by parts: thrown from before the chest along the line to his head at 6, 9 and 14 m/s both reach his post with a hit row on Vince of the throw's own speed to within a tenth; thrown level at 2 m/s both come down before they are there and write none", () => {
    const lines: string[] = [];
    for (const kind of ["boombox", "extinguisher"]) {
      const k = kindOf(kind);
      const probe = thrown(kind, CHEST, 2, "level");
      lines.push(`${kind}: ${k.mass} kg, ${k.size.join(" x ")} m; to the things a round thing of radius ${radiusOf(probe.t).toFixed(3)} m and half height ${halfOf(probe.t).toFixed(3)} m; held with its middle at 1.00 m its underside is ${((CHEST[1] - k.size[1] / 2 - TABLE.feltY - TABLE.railRise) * 1000).toFixed(0)} mm over the rail's top`);
      lines.push(`  level, 2.00 m/s: ${probe.said}; hit on Vince: none; nearest to his seat's axis ${probe.nearFlat.toFixed(3)} m; at rest ${probe.rest}`);
      expect(probe.hit, `${kind} at 2 m/s level`).toBeUndefined();
      for (const speed of [6, 9, 14]) {
        const r = thrown(kind, CHEST, speed, "head");
        lines.push(`  at his head, ${r.v0.toFixed(2)} m/s: ${r.said}; hit on Vince: ${r.hit ? `${r.hit.h.speed.toFixed(2)} m/s at height ${r.hit.h.at[1].toFixed(2)} m` : "none"}; nearest to his seat's axis ${r.nearFlat.toFixed(3)} m; at rest ${r.rest}`);
        expect(r.hit, `${kind} at ${speed} m/s at his head`).toBeTruthy();
        expect(Math.abs(r.hit!.h.speed - speed), "the hit row's speed against the throw's").toBeLessThan(0.1 * speed);
        expect(r.nearFlat, "never nearer his seat's axis than his post and its own radius").toBeGreaterThan(r.post - 0.02);
      }
    }
    console.log(`MEASURED a boombox and an extinguisher thrown at Vince (his seat (${SEATS.Vince.at.join(", ")}), his post ${SEATS.Vince.solidRadius} m; "his head" (${HEAD.map((v) => v.toFixed(2)).join(", ")})):\n${lines.join("\n")}`);
  });
});

// A MAN'S HEAD IS A BALL (the lead's B2921 (2), Dec 7, 2026: "at head height each man's solid is a ball at
// world.men.<man>.head, rows first (a thing thrown at the ball's middle stops at its radius within 10 mm,
// with the man upright and leaning). ... The post below head height stays."; and B2925: "do not aim the
// throw rows or the solid at that slice as it is. ... write the rows now against the place the slice will
// have (a thing thrown at the drawn head's middle stops at its radius within 10 mm), left red with the mark
// NOT MET (B2925)").
// The drawn head is given to these rows as a place: no men's unit is stepped, and the slice that will say
// it (Sal's second mails its name) is not read yet. Until then the place is written to world.men.Vince.head,
// the one word the world has for it. The two places are the ends of what that slice read in night.first,
// seed 2, the first 30,000 ticks (MEASURED: 1.283 to 1.350 m high, 0.001 to 0.296 m flat from his seat's
// axis). The radius is the hands' stand-in for Vince's head ball (STATED by the hands' builder, 3:59 PM MT:
// sizesOf(VINCE).head, 0.2142 m), to be read from the hands' own export (src/hands/head-ball.ts,
// `headBallRadiusOf`) once that lies on the side branch, so the two are one ball.
describe("a man's head is a ball (B2921 (2), B2925)", () => {
  const HEAD_BALL_R = 0.2142;
  const UPRIGHT: Vec3 = [SEATS.Vince.at[0], 1.346, SEATS.Vince.at[1]];
  const LEANING: Vec3 = [SEATS.Vince.at[0] + 0.296 * SEATS.Vince.facing[0], 1.283, SEATS.Vince.at[1] + 0.296 * SEATS.Vince.facing[1]];
  /** Thrown level at the head's own height at 9 m/s, from over the chest: how far its middle is from the ball's, flat, at the hit row on Vince. */
  const atHead = (kind: string, head: Vec3) => {
    const r = thrown(kind, [CHEST[0], head[1], CHEST[2]], 9, "level", head, head);
    const reach = HEAD_BALL_R + radiusOf(r.t);
    if (!r.hit) return { r, reach, flat: NaN, before: false, line: `${kind}: no hit row on Vince; ${r.said}` };
    const d: Vec3 = [r.hit.h.at[0] - head[0], 0, r.hit.h.at[2] - head[2]];
    const flat = Math.sqrt(d[0] ** 2 + d[2] ** 2);
    const before = d[0] * r.u[0] + d[2] * r.u[2] < 0;
    return { r, reach, flat, before, line: `${kind}: hit on Vince ${r.hit.h.speed.toFixed(2)} m/s with its middle at (${r.hit.h.at.map((v) => v.toFixed(3)).join(", ")}), ${(flat * 1000).toFixed(0)} mm flat from the ball's middle ${before ? "on the thrower's side" : "PAST the ball's middle"} (the ball's radius and its own: ${(reach * 1000).toFixed(0)} mm)` };
  };

  it("upright (his head over his seat's axis at 1.346 m): an extinguisher and a boombox thrown level at the ball's middle at 9 m/s are stopped with a hit row on Vince at the ball's radius and their own, within 10 mm, on the thrower's side", () => {
    const lines: string[] = [];
    for (const kind of ["extinguisher", "boombox"]) {
      const got = atHead(kind, UPRIGHT);
      lines.push(got.line);
      expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
      expect(got.before, `${kind}: stopped before the ball's middle`).toBe(true);
      expect(Math.abs(got.flat - got.reach), `${kind}: from the ball's radius and its own`).toBeLessThanOrEqual(0.01);
    }
    console.log(`MEASURED thrown at Vince's head upright (${UPRIGHT.map((v) => v.toFixed(3)).join(", ")}), a ball of ${HEAD_BALL_R} m:\n  ${lines.join("\n  ")}`);
  });

  it.fails("leaning (his head 0.296 m before his seat's axis at 1.283 m): the same two are stopped at the ball's radius and their own, within 10 mm, on the thrower's side: NOT MET (B2925)", () => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of ["extinguisher", "boombox"]) {
      const got = atHead(kind, LEANING);
      lines.push(got.line);
      bars.push(() => {
        expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
        expect(got.before, `${kind}: stopped before the ball's middle`).toBe(true);
        expect(Math.abs(got.flat - got.reach), `${kind}: from the ball's radius and its own`).toBeLessThanOrEqual(0.01);
      });
    }
    console.log(`MEASURED thrown at Vince's head leaning (${LEANING.map((v) => v.toFixed(3)).join(", ")}), a ball of ${HEAD_BALL_R} m; NOT MET (B2925), his solid is the post alone:\n  ${lines.join("\n  ")}`);
    for (const bar of bars) bar();
  });
});

// A MAN'S HEAD IS HIS DRAWN HEAD (the lead's B2948 and B2950 (2), Dec 7, 2026: "world.men.<man>.headDrawn =
// { p, q, halfM }, with radiusM beside them as the least half size; p the middle of the drawn skin on the
// tick, q the drawn head's turn, halfM the half sizes in the head's own axes. Not a ball ... Write the solid
// and the throw rows against the ellipsoid, red until the slices land; the leaning row stays marked till
// then. The upright row that is green by 5.8 mm gets a second reading at a temple, where a ball and the head
// differ most.").
// No men's unit is stepped in the first four rows: the slice is written by the row, with the half sizes the
// hands' builder read off Vince's drawn head (STATED, 4:10 PM MT: 0.1370, 0.1892, 0.1687 m) and a turn of
// the row's own making (which of the head's axes is ear to ear is UNKNOWN here: the rows turn the least half
// size across his facing). The last row reads the slice off a night's own world and is red till it is there.
// The bar is read against the head itself, not against the solid's own sum: the ellipsoid's skin is laid out
// in 720,000 points and the nearest of them to the thing (an upright round thing of its radius and half
// height, at the place the hit row says) is the gap; in the head, the gap is under nothing.
describe("a man's head is his drawn head (B2948, B2950 (2))", () => {
  const HALF: Vec3 = [0.137, 0.1892, 0.1687];
  type Drawn = { p: Vec3; q: Quat; halfM: Vec3; radiusM: number };
  const turned = (q: Quat, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const tx = 2 * (y * v[2] - z * v[1]);
    const ty = 2 * (z * v[0] - x * v[2]);
    const tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  };
  /** The nearest the thing (its middle at `at`) is to the head's skin, m; under nothing when it is in it. Also the head's lowest and highest. */
  const gapTo = (d: Drawn, at: readonly number[], r: number, half: number) => {
    let out = Infinity;
    let deep = -Infinity;
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i <= 600; i++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / 600;
      for (let j = 0; j < 1200; j++) {
        const lon = (2 * Math.PI * j) / 1200;
        const p = turned(d.q, [d.halfM[0] * Math.cos(lat) * Math.cos(lon), d.halfM[1] * Math.sin(lat), d.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
        const y = d.p[1] + p[1];
        low = Math.min(low, y);
        high = Math.max(high, y);
        const flat = Math.sqrt((d.p[0] + p[0] - at[0]) ** 2 + (d.p[2] + p[2] - at[2]) ** 2) - r;
        const up = Math.abs(y - at[1]) - half;
        if (flat <= 0 && up <= 0) deep = Math.max(deep, Math.min(-flat, -up));
        else out = Math.min(out, Math.sqrt(Math.max(flat, 0) ** 2 + Math.max(up, 0) ** 2));
      }
    }
    return { gap: deep > -Infinity ? -deep : out, low, high };
  };
  /**
   * Thrown level toward the head's middle from `from` seen from above, let go `RISE` over the middle's height
   * (it falls about that far on its way: the hit row's own height is printed); what the hit row on Vince says
   * and the gap there.
   */
  const RISE = 0.06;
  const atDrawn = (kind: string, d: Drawn, from: readonly [number, number], speed: number, rise = RISE) => {
    const r = thrown(kind, [from[0], d.p[1] + rise, from[1]], speed, "level", d.p, null, d);
    if (!r.hit) return { r, gap: NaN, before: false, seat: NaN, line: `${kind}: no hit row on Vince; ${r.said}; nearest to the head's middle seen from above ${(r.nearFlat * 1000).toFixed(0)} mm` };
    const at = r.hit.h.at;
    const g = gapTo(d, at, radiusOf(r.t), halfOf(r.t));
    const flat = Math.sqrt((at[0] - d.p[0]) ** 2 + (at[2] - d.p[2]) ** 2);
    const before = (at[0] - d.p[0]) * r.u[0] + (at[2] - d.p[2]) * r.u[2] < 0;
    const seat = Math.sqrt((at[0] - SEATS.Vince.at[0]) ** 2 + (at[2] - SEATS.Vince.at[1]) ** 2);
    return { r, gap: g.gap, before, seat, line: `${kind} (radius ${radiusOf(r.t).toFixed(3)}, half height ${halfOf(r.t).toFixed(3)} m): hit on Vince ${r.hit.h.speed.toFixed(2)} m/s with its middle at (${at.map((v) => v.toFixed(3)).join(", ")}), ${(flat * 1000).toFixed(0)} mm from the head's middle seen from above ${before ? "on the thrower's side" : "PAST it"}, ${(seat * 1000).toFixed(0)} mm from his seat's axis; its gap to the head's skin ${(g.gap * 1000).toFixed(1)} mm (the head from ${g.low.toFixed(3)} to ${g.high.toFixed(3)} m high)` };
  };
  const SEAT = SEATS.Vince.at;
  // The least half size ear to ear (across his facing, the room's z), the third along his facing.
  const ACROSS: Quat = qAxis([0, 1, 0], Math.PI / 2);
  const UPRIGHT: Drawn = { p: [SEAT[0], 1.346, SEAT[1]], q: ACROSS, halfM: HALF, radiusM: HALF[0] };
  // Bowed 25 degrees toward the table about his ear-to-ear line, 0.296 m before his seat's axis at 1.283 m.
  const LEANING: Drawn = { p: [SEAT[0] + 0.296 * SEATS.Vince.facing[0], 1.283, SEAT[1] + 0.296 * SEATS.Vince.facing[1]], q: qMul(qAxis([0, 0, 1], (-25 * Math.PI) / 180), ACROSS), halfM: HALF, radiusM: HALF[0] };
  const held = (name: string, d: Drawn, from: readonly [number, number], kinds: readonly (readonly [string, number])[], said: string) => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const [kind, speed] of kinds) {
      const got = atDrawn(kind, d, from, speed);
      lines.push(got.line);
      bars.push(() => {
        expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
        expect(got.before, `${kind}: stopped before the head's middle`).toBe(true);
        expect(Math.abs(got.gap), `${kind}: its gap to the head's skin at the hit`).toBeLessThanOrEqual(0.01);
      });
    }
    console.log(`MEASURED thrown at Vince's drawn head ${name} (middle (${d.p.map((v) => v.toFixed(3)).join(", ")}), half sizes ${d.halfM.join(", ")} m), ${said}:\n  ${lines.join("\n  ")}`);
    for (const bar of bars) bar();
  };
  const THINGS = [["boombox", 9], ["camera", 9], ["quarters", 9]] as const;

  it("upright (over his seat's axis at 1.346 m): a boombox, a camera and a roll of quarters thrown level at the head's middle at 9 m/s from over the chest are stopped with a hit row on Vince at the head's skin, within 10 mm, on the thrower's side", () => {
    held("upright", UPRIGHT, [CHEST[0], CHEST[2]], THINGS, "from over the chest");
  });

  it("upright, at a temple (thrown along his ear-to-ear line from 0.9 m to his side): the same three are stopped at the head's skin, within 10 mm: his post is 83 mm and a ball of the hands' stand-in 77 mm wider than his head there", () => {
    held("upright", UPRIGHT, [SEAT[0], SEAT[1] + 0.9], THINGS, "at a temple, from 0.9 m to his side");
  });

  it("leaning (0.296 m before his seat's axis at 1.283 m, bowed 25 degrees): an extinguisher, a boombox and a roll of quarters thrown at the head's middle from over the chest, and from 0.9 m to his side, are stopped at the head's skin, within 10 mm", () => {
    const kinds = [["extinguisher", 9], ["boombox", 9], ["quarters", 9]] as const;
    held("leaning", LEANING, [CHEST[0], CHEST[2]], kinds, "from over the chest");
    held("leaning", LEANING, [LEANING.p[0], LEANING.p[2] + 0.9], kinds, "at a temple, from 0.9 m to his side");
  });

  it("the post under his head stays: an extinguisher thrown at the upright head's middle reaches under the head's underside and is stopped at his post and its own radius, within 10 mm, as before", () => {
    const got = atDrawn("extinguisher", UPRIGHT, [CHEST[0], CHEST[2]], 9, 0);
    console.log(`MEASURED thrown at Vince's drawn head upright, a thing taller than the head: ${got.line}`);
    expect(got.r.hit, "a hit row on Vince").toBeTruthy();
    expect(Math.abs(got.seat - got.r.post), "from his post and its own radius").toBeLessThanOrEqual(0.01);
  });

  // (The lead's B2970 (2), 5:11 PM MT: "it is put out along the ellipsoid's own normal at the place where it
  // would enter, so from above it stops on the head. By this it never moves more than 50 mm in a tick, and it
  // is never drawn more than 10 mm inside the solid. If the solver cannot hold all three at once, take your
  // (c). Rows first, seen red.")
  // A THING THAT COMES DOWN ON HIM. Over his head's underside a man is his head alone, so a thing can come
  // down on his crown or on his shoulders (the post's top) from above. It is not put out sideways in one
  // piece (MEASURED before the mend: up to 509 mm in a tick): its fall stops where it meets him, it is said
  // hit on him with the speed it came with, and it goes off him, then falls beside him.
  // DESIGN CHOICES OF THE TABLE'S BUILDER in src/scenes/table/things.ts (the lead's B3006 (1): each stands for now):
  //   Dec 7, 2026: no bounce on a man: what of its speed goes into him is taken away. NOT MET against a real throw; on the list for the whole hand's look (Phase 7).
  //   Dec 7, 2026: it goes off him at SIM.railSlipSpeed (0.3 m/s) at the least, seen from above.
  //   Dec 7, 2026: while it lies on him, what it meets of him sideways is not said hit again (the key t.data.cameTick on the thing).
  /** Over this height nothing but him is there: the table's rail is at 0.752 m. */
  const OVER_TABLE = 1.0;
  const fallen = (kind: string, d: Drawn) => {
    const lowest = gapTo(d, [0, 9, 0], 0, 0).low;
    // The head seen from above, in 7,381 points of its skin: a fall line nearer one of them than the thing's radius comes down on it.
    const shadow: [number, number][] = [];
    const skin: Vec3[] = [];
    for (let i = 0; i <= 60; i++) for (let j = 0; j < 121; j++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / 60;
      const lon = (2 * Math.PI * j) / 121;
      const q = turned(d.q, [d.halfM[0] * Math.cos(lat) * Math.cos(lon), d.halfM[1] * Math.sin(lat), d.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
      shadow.push([d.p[0] + q[0], d.p[2] + q[2]]);
      skin.push([d.p[0] + q[0], d.p[1] + q[1], d.p[2] + q[2]]);
    }
    let falls = 0, up = 0, upAt = "", inHead = 0, inHeadAt = "", over = 0, overAt = "", low = 0, lowAt = "", onHim = 0, said = 0, clear = 0, clearSaid = 0, least = Infinity, deepest = 0, deepestAt = "", inPost = 0, rows = 0, rowsWall = 0;
    for (let ix = -4; ix <= 8; ix++) for (let iz = -4; iz <= 4; iz++) {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
      system.init(world, ctx);
      let tick = 0;
      const step = () => { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); tick++; };
      step();
      step();
      const x0 = SEAT[0] + ix * 0.07;
      const z0 = SEAT[1] + iz * 0.07;
      const t = makeThing(world.things, kind, [x0, 2.0, z0], { id: "fall.1", owner: "You" });
      // RESTATED Dec 15, 2026 (the lead's B8140: the walls are the room's own shell, the left wall 0.44 m behind
      // Vince's seat's axis; the stand-in's stood 1.14 m behind it). A place where the thing would be made with
      // its rim in the left wall is no place to let it fall from: left out, and so not counted in `falls`.
      if (x0 - radiusOf(t) < ROOM.x0 + 0.001) continue;
      // Nor is a place where its rim is over the shelf's board (behind and over Vince's head: its middle beside
      // the board, its rim over the board's edge): there the shelf turns it aside as it comes down (things.ts,
      // roomSide; MEASURED before this: the one such fall of the extinguisher, over (-1.14, -0.07), was turned
      // onto Vince and so "a fall clear of him said hit on Vince"). The shelf is tests/table.room's.
      {
        const b = BIGS.find((s) => s.id === "shelf.board")!;
        const nx = Math.min(b.max[0], Math.max(b.min[0], x0));
        const nz = Math.min(b.max[2], Math.max(b.min[2], z0));
        if (Math.hypot(x0 - nx, z0 - nz) < radiusOf(t)) continue;
      }
      letFly(t, [0, 0, 0]);
      falls++;
      const r = radiusOf(t);
      const half = halfOf(t);
      // Does its line come down on him: by 5 mm or more inside his head's shadow or his post's, or by 5 mm or more clear of both.
      const toHead = Math.min(...shadow.map(([sx, sz]) => Math.sqrt((sx - x0) ** 2 + (sz - z0) ** 2))) - r;
      const toPost = Math.sqrt((x0 - SEAT[0]) ** 2 + (z0 - SEAT[1]) ** 2) - SEATS.Vince.solidRadius - r;
      const on = Math.min(toHead, toPost) < -0.005;
      const off = Math.min(toHead, toPost) > 0.005;
      let px = t.p[0], pz = t.p[2], hit = 0, hits = 0, metWall = false;
      for (let i = 0; i < 240; i++) {
        const wasUnder = t.p[1] - half;
        const wasY = t.p[1];
        step();
        for (const h of world.things.happened) if (h.id === t.id && h.what === "hit" && h.on === "Vince") { hits++; if (hit === 0) hit = h.speed; }
        for (const h of world.things.happened) if (h.id === t.id && h.what === "hit" && h.on === "wall") metWall = true;
        const side = Math.sqrt((t.p[0] - px) ** 2 + (t.p[2] - pz) ** 2);
        const at = `let fall over (${x0.toFixed(2)}, ${z0.toFixed(2)}), at height ${t.p[1].toFixed(3)} m, tick +${i}`;
        if (wasUnder > OVER_TABLE) { if (side > over) { over = side; overAt = at; } } else if (side > low) { low = side; lowAt = at; }
        if (t.p[1] - wasY > up) { up = t.p[1] - wasY; upAt = at; }
        // How deep the head's skin stands in the thing at the end of the tick (7,381 points of it).
        if (Math.abs(t.p[1] - d.p[1]) < 0.5 && Math.abs(t.p[0] - d.p[0]) < 0.5 && Math.abs(t.p[2] - d.p[2]) < 0.5) {
          for (const q of skin) {
            const dy = half - Math.abs(q[1] - t.p[1]);
            if (dy <= inHead) continue;
            const flat = r - Math.sqrt((q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2);
            if (flat <= inHead) continue;
            inHead = Math.min(dy, flat);
            inHeadAt = at;
          }
        }
        px = t.p[0];
        pz = t.p[2];
        const seat = Math.sqrt((t.p[0] - SEAT[0]) ** 2 + (t.p[2] - SEAT[1]) ** 2);
        const sunk = lowest - (t.p[1] - half);
        if (seat < SEATS.Vince.solidRadius + r - 0.001 && sunk > deepest) { deepest = sunk; deepestAt = `let fall over (${x0.toFixed(2)}, ${z0.toFixed(2)}), tick +${i}`; }
      }
      // RESTATED Dec 15, 2026 (B8140, the room's own shell): the left wall is 0.44 m behind his seat's axis and
      // the shelf's board is over it, so a thing that goes off him that way is turned back by the room and may
      // come on him once more. The falls that met the room (a hit row on "wall") are counted apart, one row more.
      if (metWall) rowsWall = Math.max(rowsWall, hits);
      else rows = Math.max(rows, hits);
      if (on) { onHim++; if (hit > 0) { said++; least = Math.min(least, hit); } }
      if (off) { clear++; if (hit > 0) clearSaid++; }
      if (Math.sqrt((t.p[0] - SEAT[0]) ** 2 + (t.p[2] - SEAT[1]) ** 2) < SEATS.Vince.solidRadius + r - 1e-6) inPost++;
    }
    return { falls, up, inHead, over, low, onHim, said, clear, clearSaid, least, deepest, inPost, rows, rowsWall, line: `${kind}: ${falls} falls from 2.0 m; ${onHim} come down on him, said hit on Vince ${said}${said ? ` (the least speed ${least.toFixed(2)} m/s; the most hit rows on him in one fall ${rows})` : ""}; ${clear} pass clear of him, said hit on Vince ${clearSaid}; the largest sideways step in a tick with its underside over ${OVER_TABLE.toFixed(1)} m ${(over * 1000).toFixed(1)} mm${over > 0 ? ` (${overAt})` : ""}, lower (no bar here) ${(low * 1000).toFixed(1)} mm${low > 0 ? ` (${lowAt})` : ""}; the largest step up in a tick ${(up * 1000).toFixed(1)} mm${up > 0 ? ` (${upAt})` : ""}; the deepest his head's skin stands in it at a tick's end ${(inHead * 1000).toFixed(1)} mm${inHead > 0 ? ` (${inHeadAt})` : ""}; the deepest under his head's underside while over his post ${(deepest * 1000).toFixed(1)} mm${deepest > 0 ? ` (${deepestAt})` : ""}; at rest within his post ${inPost}` };
  };
  /** Each grid of falls is read once and kept for the rows that read it. */
  const kept = new Map<string, ReturnType<typeof fallen>>();
  const fallenOnce = (kind: string, name: string, d: Drawn) => {
    const key = `${kind} ${name}`;
    if (!kept.has(key)) kept.set(key, fallen(kind, d));
    return kept.get(key)!;
  };
  const comesDown = (name: string, d: Drawn) => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of ["extinguisher", "boombox", "camera", "quarters"]) {
      const got = fallenOnce(kind, name, d);
      lines.push(got.line);
      bars.push(() => {
        expect(got.onHim, `${kind}: falls that come down on him`).toBeGreaterThan(10);
        expect(got.over, `${kind}: the largest sideways step in a tick over the table's height`).toBeLessThanOrEqual(0.05);
        expect(got.said, `${kind}: every fall that comes down on him is said hit on Vince`).toBe(got.onHim);
        expect(got.least, `${kind}: the least speed of those hit rows`).toBeGreaterThan(2);
        expect(got.rows, `${kind}: hit rows on him in one fall that met no wall`).toBeLessThanOrEqual(2);
        expect(got.rowsWall, `${kind}: hit rows on him in one fall that the room's wall or big things turned back`).toBeLessThanOrEqual(3);
        expect(got.clearSaid, `${kind}: falls clear of him said hit on Vince`).toBe(0);
        expect(got.up, `${kind}: the largest step up in a tick`).toBeLessThanOrEqual(0.05);
        expect(got.inHead, `${kind}: his head's skin in the thing at a tick's end (B2970 (2): never more than 10 mm inside the solid)`).toBeLessThanOrEqual(0.01);
        expect(got.deepest, `${kind}: under his head's underside while over his post (B2970 (2))`).toBeLessThanOrEqual(0.01);
        expect(got.inPost, `${kind}: at rest within his post`).toBe(0);
      });
    }
    console.log(`MEASURED let fall from 2.0 m over a grid of 0.07 m about Vince's seat, his drawn head ${name} (middle (${d.p.map((v) => v.toFixed(3)).join(", ")})):\n  ${lines.join("\n  ")}`);
    for (const bar of bars) bar();
  };

  it("a thing that comes down on him, upright: an extinguisher, a boombox, a camera and a roll of quarters let fall from 2.0 m over 117 places about his seat are never moved sideways more than 50 mm in a tick while over the table's height, are said hit on Vince when their line comes down on him and not when it passes clear, do not sink through his shoulders and come to rest outside his post", () => {
    comesDown("upright", UPRIGHT);
  }, 60000);

  it("a thing that comes down on him, leaning and bowed: the same", () => {
    comesDown("leaning", LEANING);
  }, 60000);

  // THE BAR AS IT STOOD (the lead's B3006 (2), Dec 7, 2026: "put the bar as it was back as a second row beside
  // the new one, with a NOT MET mark if it is red, and say in one line what it reads on your tip. No bar goes
  // or narrows without a mail first."). In 49806e38 the sideways bar read every tick of the fall; 103dbb80
  // narrowed it to the ticks with the underside over 1.0 m without a mail. Under that height the thing also
  // meets the table's side, the rail and the floor (one step traced: a boombox, 81.4 mm, "hit on table" at
  // 0.87 m; the cause of the others is UNKNOWN).
  const atEveryHeight = (name: string, d: Drawn) => {
    const lines: string[] = [];
    let worst = 0;
    for (const kind of ["extinguisher", "boombox", "camera", "quarters"]) {
      const got = fallenOnce(kind, name, d);
      const most = Math.max(got.over, got.low);
      worst = Math.max(worst, most);
      lines.push(`${kind} ${(most * 1000).toFixed(1)} mm (over 1.0 m ${(got.over * 1000).toFixed(1)} mm, lower ${(got.low * 1000).toFixed(1)} mm)`);
    }
    console.log(`MEASURED the largest sideways step in a tick at any height, let fall from 2.0 m, his drawn head ${name}; the bar 50 mm (the bar as it stood, B3006 (2)): ${lines.join("; ")}`);
    expect(worst, "the largest sideways step in a tick at any height").toBeLessThanOrEqual(0.05);
  };
  // TRIAL (B3042 (3), Dec 7, 2026): with a thing stopped on an edge it comes down on (things.ts, movePiece) the
  // two rows read met (upright 25.8 mm, leaning 27.9 mm), so their marks "NOT MET (B3006 (2))" are struck here.
  it("a thing that comes down on him, upright: never moved sideways more than 50 mm in a tick at any height (the bar as it stood, B3006 (2))", () => {
    atEveryHeight("upright", UPRIGHT);
  }, 60000);
  it("a thing that comes down on him, leaning and bowed: never moved sideways more than 50 mm in a tick at any height (the bar as it stood, B3006 (2))", () => {
    atEveryHeight("leaning", LEANING);
  }, 60000);

  // DIFFERENCE 1 (the lead's B2950 (1), B2970 (4)): A THING HELD IN THE PLAYER'S HAND AGAINST HIS DRAWN HEAD.
  // What the hand holds is kept out of every solid (things.ts, keepOut). To a held thing a man was his post at
  // every height: it could stand in a leaning head, and was kept out of the air over and beside an upright one.
  // With his head said, over his shoulders he is his head alone, to a held thing as to a free one.
  const far3 = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  /** The thing is taken in the right hand at `from`, the hand goes to `to` 20 mm a tick and stays 10 ticks: where the thing is then. */
  const carried = (kind: string, d: Drawn, from: Vec3, to: Vec3) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const t: Thing = makeThing(world.things, kind, [0.2, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind } });
    step(5);
    const o = HAND.gripOffset;
    const hand = (at: readonly number[]) => {
      world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
    };
    hand(from);
    world.hands.right.pinch = 1;
    world.hands.right.holds = t.id;
    step(20);
    const n = Math.max(1, Math.ceil(far3(from, to) / 0.02));
    let most = 0;
    let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    for (let i = 1; i <= n; i++) {
      hand([from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n, from[2] + ((to[2] - from[2]) * i) / n]);
      step(1);
      most = Math.max(most, far3(t.p, was));
      was = [t.p[0], t.p[1], t.p[2]];
    }
    step(10);
    const r = radiusOf(t);
    const half = halfOf(t);
    const off = far3(t.p, to);
    const flatOff = Math.sqrt((t.p[0] - to[0]) ** 2 + (t.p[2] - to[2]) ** 2);
    const gap = gapTo(d, t.p, r, half).gap;
    const seat = Math.sqrt((t.p[0] - SEAT[0]) ** 2 + (t.p[2] - SEAT[1]) ** 2);
    // Is its middle in his head: in the head's own axes.
    const own = turned([-d.q[0], -d.q[1], -d.q[2], d.q[3]], [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
    const inHead = (own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1;
    return { off, flatOff, gap, inHead, seat, r, most, line: `${kind} (radius ${r.toFixed(3)}, half height ${half.toFixed(3)} m): the hand at (${to.map((v) => v.toFixed(3)).join(", ")}), the thing at (${t.p.map((v) => v.toFixed(3)).join(", ")}), ${(off * 1000).toFixed(1)} mm from the hand (${(flatOff * 1000).toFixed(1)} mm seen from above); its middle ${inHead ? "IN his head" : "outside his head"}, the head's skin ${(Math.abs(gap) * 1000).toFixed(1)} mm ${gap < 0 ? "into it" : "from it"}; ${(seat * 1000).toFixed(1)} mm from his seat's axis; its largest step in a tick on the way ${(most * 1000).toFixed(1)} mm` };
  };
  const HELD = ["camera", "quarters"] as const;
  const OVER_FELT: Vec3 = [-0.2, 1.3, 0.25];
  const heldRow = (said: string, d: Drawn, to: (r: number, half: number) => Vec3, bar: (got: ReturnType<typeof carried>, kind: string) => void) => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of HELD) {
      const got = carried(kind, d, OVER_FELT, to(kindOf(kind).size[0] / 2, kindOf(kind).size[1] / 2));
      lines.push(got.line);
      bars.push(() => bar(got, kind));
    }
    console.log(`MEASURED held in the right hand and carried from over the felt, ${said}:\n  ${lines.join("\n  ")}`);
    for (const b of bars) b();
  };
  it("held into his head's middle, leaning and upright: a camera and a roll of quarters are kept at the head's skin, within 10 mm", () => {
    for (const [name, d] of [["leaning", LEANING], ["upright", UPRIGHT]] as const) {
      heldRow(`to the middle of Vince's drawn head ${name}`, d, () => [d.p[0], d.p[1], d.p[2]], (got, kind) => {
        expect(got.inHead, `${name}, ${kind}: its middle in his head`).toBe(false);
        expect(Math.abs(got.gap), `${name}, ${kind}: its gap to the head's skin`).toBeLessThanOrEqual(0.01);
      });
    }
  }, 60000);
  it("held over his upright head at 1.9 m, and beside his temple 20 mm clear of the skin: the thing stays in the hand, within 1 mm", () => {
    heldRow("to 1.9 m over Vince's seat's axis, his drawn head upright", UPRIGHT, () => [SEAT[0], 1.9, SEAT[1]], (got, kind) => {
      expect(got.off, `over his head, ${kind}: from the hand`).toBeLessThanOrEqual(0.001);
    });
    heldRow("to beside his temple, 20 mm clear of the skin, his drawn head upright", UPRIGHT, (r) => [SEAT[0], UPRIGHT.p[1], SEAT[1] + HALF[0] + r + 0.02], (got, kind) => {
      expect(got.off, `beside his temple, ${kind}: from the hand`).toBeLessThanOrEqual(0.001);
    });
  }, 60000);
  it("pressed 30 mm down into his upright crown from above: the thing lies on his head, not put out to his side", () => {
    const top = gapTo(UPRIGHT, [0, 9, 0], 0, 0).high;
    heldRow("down to 30 mm into the crown of Vince's drawn head, upright", UPRIGHT, (_r, half) => [SEAT[0], top + half - 0.03, SEAT[1]], (got, kind) => {
      expect(got.flatOff, `${kind}: from the hand, seen from above`).toBeLessThanOrEqual(0.001);
      expect(got.inHead, `${kind}: its middle in his head`).toBe(false);
      expect(Math.abs(got.gap), `${kind}: its gap to the head's skin`).toBeLessThanOrEqual(0.01);
    });
  }, 60000);
  it("under his shoulders the post stays to a held thing: carried to 0.1 m from his seat's axis at 0.9 m it is kept at his post and its own radius, within 1 mm", () => {
    heldRow("to 0.1 m from Vince's seat's axis at 0.9 m, his drawn head upright", UPRIGHT, () => [SEAT[0] + 0.1, 0.9, SEAT[1]], (got, kind) => {
      expect(Math.abs(got.seat - SEATS.Vince.solidRadius - got.r), `${kind}: from his post and its own radius`).toBeLessThanOrEqual(0.001);
    });
  }, 60000);

  // DIFFERENCE 2 (the lead's B3112, Dec 7, 2026): THE HAND GOES THROUGH HIS HEAD'S MIDDLE AND OUT AT THE FAR SIDE.
  // A held thing is put out at the nearest side of where the hand is (things.ts, keepOut): as the hand passes
  // the head's middle the nearest side changes. The bar: 50 mm in a tick, the hand going 20 mm a tick (the bar a
  // thing that comes down on him is held to, above); and in the hand again once the hand is clear, within 1 mm.
  it("carried through the middle of his drawn head and out at the far side, 20 mm a tick: a camera and a roll of quarters never go more than 50 mm in a tick, and are in the hand again at the far side, within 1 mm", () => {
    const lines: string[] = [];
    const got: { said: string; most: number; off: number; gap: number }[] = [];
    for (const [name, d] of [["upright", UPRIGHT], ["leaning", LEANING]] as const) {
      const far = far3(OVER_FELT, d.p);
      const to: Vec3 = [d.p[0] + ((d.p[0] - OVER_FELT[0]) * 0.35) / far, d.p[1] + ((d.p[1] - OVER_FELT[1]) * 0.35) / far, d.p[2] + ((d.p[2] - OVER_FELT[2]) * 0.35) / far];
      for (const kind of HELD) {
        const c = carried(kind, d, OVER_FELT, to);
        got.push({ said: `${name}, ${kind}`, most: c.most, off: c.off, gap: c.gap });
        lines.push(`${name}, ${kind}: the largest step in a tick ${(c.most * 1000).toFixed(1)} mm; at the far side (${to.map((v) => v.toFixed(3)).join(", ")}) ${(c.off * 1000).toFixed(1)} mm from the hand, ${(c.gap * 1000).toFixed(1)} mm clear of the head's skin`);
      }
    }
    console.log(`MEASURED held in the right hand and carried from over the felt through the middle of Vince's drawn head, 0.35 m on past it, 20 mm a tick, then 10 ticks at rest:\n  ${lines.join("\n  ")}`);
    for (const g of got) {
      expect(g.most, `${g.said}: its largest step in a tick`).toBeLessThanOrEqual(0.05);
      expect(g.off, `${g.said}: from the hand at the far side`).toBeLessThanOrEqual(0.001);
    }
  }, 60000);

  // WHAT THE EYE SEES WHILE IT GOES ROUND (the lead's B3132, Dec 7, 2026): the thing is behind the hand for some
  // ticks. Read at a slow and at a fast hand, and with the hand going on 1.0 m past his head without a stop.
  // "Behind": not where `keepOut` alone puts it for the hand's place on that tick (where it was put before the
  // going round). "Clear": the hand's own place is in no solid on that tick.
  /** The camera is taken over the felt and carried through the middle of the drawn head (or through `via`) and `past` on, `speed` a tick, then 60 ticks at rest. */
  /**
   * RESTATED Dec 15, 2026 (the lead's B8140: the walls are the room's own shell). The hand goes on past him no
   * farther than where what it holds would have its rim (`clear` from its middle) at a wall: the left wall is
   * 0.44 m behind Vince's seat's axis, so "1.0 m on past" his head was a hand 0.56 m inside the wall, and the
   * thing, kept in the room, was that far from the hand by the wall's doing and not his head's. Before, with the
   * stand-in's wall 1.14 m behind him, the whole 1.0 m was in the room.
   */
  const pastInRoom = (from: Vec3, via: Vec3, past: number, clear: number): number => {
    const len = far3(from, via);
    let most = past;
    for (const [k, lo, hi] of [[0, ROOM.x0 + clear, ROOM.x1 - clear], [2, ROOM.z0 + clear, ROOM.z1 - clear]] as const) {
      const way = (via[k] - from[k]) / len;
      if (way < -1e-9) most = Math.min(most, Math.max(0, (lo - via[k]) / way));
      if (way > 1e-9) most = Math.min(most, Math.max(0, (hi - via[k]) / way));
    }
    return most;
  };
  const carriedPast = (d: Drawn, speed: number, past: number, via: Vec3 = d.p) => {
    const kind = "camera";
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const t: Thing = makeThing(world.things, kind, [0.2, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind } });
    step(5);
    const o = HAND.gripOffset;
    let at: Vec3 = OVER_FELT;
    const hand = (p: Vec3) => {
      at = p;
      world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] };
    };
    const from = OVER_FELT;
    const len = far3(from, via);
    past = pastInRoom(from, via, past, radiusOf(t) + 0.01);
    const to: Vec3 = [via[0] + ((via[0] - from[0]) * past) / len, via[1] + ((via[1] - from[1]) * past) / len, via[2] + ((via[2] - from[2]) * past) / len];
    hand(from);
    world.hands.right.pinch = 1;
    world.hands.right.holds = t.id;
    step(20);
    const n = Math.max(1, Math.ceil(far3(from, to) / speed));
    // The camera's own half height, from its shape (the lead's B3592 (2)): it does not tip, and held it is kept
    // out as high as it is. Read with the larger of its width and height, as this was (0.060 m against 0.0475 m),
    // beside a leaning head the test's own keepOut stood 1.2 to 22.3 mm from the game's on 11 to 18 ticks, and
    // those ticks were counted as behind.
    const half = kindOf(kind).size[1] / 2;
    // THE WHOLE BOX (B3592 (2)): the camera as it is drawn, its width and depth as well as its height, turned as
    // the thing is: 7 by 5 by 7 places through it, each read against his head's ellipsoid and against his post
    // under his shoulders (the lowest of his head; SEATS.Vince.solidRadius about his seat's axis).
    const size = kindOf(kind).size;
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    const up = Math.sqrt([0, 1, 2].reduce((sum, k) => sum + (turned(d.q, [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0])[1] * d.halfM[k]) ** 2, 0));
    const shoulders = d.p[1] - up;
    let boxInHead = 0;
    let boxInPost = 0;
    let boxHeadLeast = Infinity;
    let boxPostDeep = 0;
    const box = () => {
      let head = false;
      let post = false;
      for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 7; c++) {
        const own = turned(t.q as Quat, [(a / 6 - 0.5) * size[0], (b / 4 - 0.5) * size[1], (c / 6 - 0.5) * size[2]]);
        const at: Vec3 = [t.p[0] + own[0], t.p[1] + own[1], t.p[2] + own[2]];
        const h = turned(inv, [at[0] - d.p[0], at[1] - d.p[1], at[2] - d.p[2]]);
        const of = Math.sqrt((h[0] / d.halfM[0]) ** 2 + (h[1] / d.halfM[1]) ** 2 + (h[2] / d.halfM[2]) ** 2);
        boxHeadLeast = Math.min(boxHeadLeast, of);
        if (of < 1 - 1e-9) head = true;
        const deep = SEATS.Vince.solidRadius - Math.sqrt((at[0] - SEAT[0]) ** 2 + (at[2] - SEAT[1]) ** 2);
        if (at[1] < shoulders - 1e-6 && deep > 1e-6) {
          post = true;
          boxPostDeep = Math.max(boxPostDeep, deep);
        }
      }
      if (head) boxInHead++;
      if (post) boxInPost++;
    };
    let most = 0;
    let behind = 0;
    let behindHandIn = 0;
    let clearTicks = 0;
    let clearMost = 0;
    let offMost = 0;
    let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    for (let i = 1; i <= n + 60; i++) {
      const u = Math.min(1, i / n);
      hand([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]);
      step(1);
      most = Math.max(most, far3(t.p, was));
      was = [t.p[0], t.p[1], t.p[2]];
      box();
      const alone = keepOut(at, half, radiusOf(t), headsOf(world.men));
      const off = far3(t.p, at);
      offMost = Math.max(offMost, off);
      if (far3(t.p, alone) > 0.001) {
        behind++;
        // Behind, and the hand itself in him (in his post or his head): there the thing cannot be at the hand by any route.
        if (far3(alone, at) > 1e-9) behindHandIn++;
      }
      if (far3(alone, at) <= 1e-9 && off > 0.001) {
        clearTicks++;
        clearMost = Math.max(clearMost, off);
      }
    }
    return { most, behind, behindHandIn, clearTicks, clearMost, offMost, off: far3(t.p, at), endClear: far3(keepOut(at, half, radiusOf(t), headsOf(world.men)), at) <= 1e-9, ticks: n + 60, boxInHead, boxInPost, boxHeadLeast, boxPostDeep };
  };
  it("carried through the middle of his drawn head at 20, 40, 80 and 160 mm a tick, 0.35 m and 1.0 m on past it: a camera never goes more than 50 mm or 2.5 times the hand's own step in a tick, is never over 0.40 m from the hand, is behind on no more than 20 ticks, away from a hand clear of his head on no more than 8 ticks, and in the hand at the end", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof carriedPast> }[] = [];
    for (const past of [0.35, 1.0]) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        for (const [name, d] of [["upright", UPRIGHT], ["leaning", LEANING]] as const) {
          const g = carriedPast(d, speed, past);
          const said = `${name}, ${(speed * 1000).toFixed(0)} mm a tick, ${past.toFixed(2)} m past`;
          got.push({ said, speed, g });
          lines.push(`${said}: largest step ${(g.most * 1000).toFixed(1)} mm; from the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; behind on ${g.behind} ticks; away from a hand clear of his head on ${g.clearTicks} ticks, ${(g.clearMost * 1000).toFixed(1)} mm at the most; at the end ${(g.off * 1000).toFixed(1)} mm from the hand`);
        }
      }
    }
    console.log(`MEASURED a camera held in the right hand and carried from over the felt through the middle of Vince's drawn head and on past it, then 60 ticks at rest (a tick is ${(1000 / hz).toFixed(2)} ms):\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.most, `${said}: its largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
      expect(g.offMost, `${said}: from the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.behind, `${said}: ticks behind`).toBeLessThanOrEqual(20);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of his head`).toBeLessThanOrEqual(8);
      expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
    }
  }, 60000);

  // A HELD THING THROUGH HIS POST UNDER HIS SHOULDERS (the table's list, Dec 8, 2026). Under his shoulders a man
  // is his post, and a held thing's way round (heldRound) went round heads only: the hand through his seat's
  // axis put the thing at the post's far side in one tick. The bars are the row's above, at his head.
  // Round his post it goes at 2.3 times the hand's, not the bar's own 2.5 (the lead's B3569 (3)): MEASURED at
  // 20 mm a tick, at 2.5 times this camera's step read 50.9 mm and the fan's 52.3 mm against 50; at 2.4 times
  // the fan's read 50.3 mm. No bar moved.
  it("carried through his post under his shoulders, through his seat's axis at 0.9 m and 1.0 m, at 20, 40, 80 and 160 mm a tick, 0.35 m on past it: a camera never goes more than 50 mm or 2.5 times the hand's own step in a tick, is never over 0.40 m from the hand, is behind on no more than 20 ticks, away from a hand clear of him on no more than 8 ticks, and in the hand at the end where the hand's place is clear", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof carriedPast> }[] = [];
    for (const h of [0.9, 1.0]) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        const g = carriedPast(UPRIGHT, speed, 0.35, [SEAT[0], h, SEAT[1]]);
        const said = `through his seat's axis at ${h.toFixed(1)} m, ${(speed * 1000).toFixed(0)} mm a tick`;
        got.push({ said, speed, g });
        lines.push(`${said}: largest step ${(g.most * 1000).toFixed(1)} mm; from the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; behind on ${g.behind} ticks; away from a hand clear of him on ${g.clearTicks} ticks, ${(g.clearMost * 1000).toFixed(1)} mm at the most; at the end ${(g.off * 1000).toFixed(1)} mm from the hand, the hand's place clear ${g.endClear}`);
      }
    }
    console.log(`MEASURED a camera held in the right hand and carried from over the felt through Vince's post under his shoulders (his drawn head upright) and 0.35 m on past it, then 60 ticks at rest:\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.most, `${said}: its largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
      expect(g.offMost, `${said}: from the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.behind, `${said}: ticks behind`).toBeLessThanOrEqual(20);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of him`).toBeLessThanOrEqual(8);
      if (g.endClear) expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
    }
  }, 60000);

  /** The carries that come down through his shoulders' line inside his post: his head, and the height at his seat's axis. */
  const SHOULDER_CARRIES: readonly (readonly [string, Drawn, number])[] = [["upright", UPRIGHT, 1.1], ["leaning", LEANING, 1.1], ["leaning", LEANING, 1.0]];

  // THE FAN IN THE PLAYER'S HAND against a man's drawn head: each card of it is kept out as a held thing is.
  /** The five cards are dealt, the right hand takes the fan over the felt and carries it to `to`, 20 mm a tick: how far each card is from where it sat by the hand over the felt. */
  const fanCarried = (d: Drawn, to: Vec3) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const deck = deckCards(world.things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, k) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + k])])) as Record<SeatName, Card[]>;
    step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
    const o = HAND.gripOffset;
    const hand = (at: readonly number[]) => {
      world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
    };
    hand(OVER_FELT);
    world.hands.right.pinch = 1;
    world.hands.right.holds = FAN_ID;
    step(40);
    const cards = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const sat = cards.map((t) => [t.p[0] - OVER_FELT[0], t.p[1] - OVER_FELT[1], t.p[2] - OVER_FELT[2]]);
    const n = Math.max(1, Math.ceil(far3(OVER_FELT, to) / 0.02));
    for (let i = 1; i <= n; i++) {
      hand([OVER_FELT[0] + ((to[0] - OVER_FELT[0]) * i) / n, OVER_FELT[1] + ((to[1] - OVER_FELT[1]) * i) / n, OVER_FELT[2] + ((to[2] - OVER_FELT[2]) * i) / n]);
      step(1);
    }
    step(10);
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    const rows = cards.map((t, i) => {
      const off = far3(t.p, [to[0] + sat[i][0], to[1] + sat[i][1], to[2] + sat[i][2]]);
      const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
      const inHead = (own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1;
      const seat = Math.sqrt((t.p[0] - SEAT[0]) ** 2 + (t.p[2] - SEAT[1]) ** 2);
      return { off, inHead, seat };
    });
    // How far the fan has parted: each card against the middle card, beside how they sat by the hand.
    const mid = Math.floor(cards.length / 2);
    const parted = cards.map((t, i) => far3([t.p[0] - cards[mid].p[0], t.p[1] - cards[mid].p[1], t.p[2] - cards[mid].p[2]], [sat[i][0] - sat[mid][0], sat[i][1] - sat[mid][1], sat[i][2] - sat[mid][2]]));
    return { rows, parted, line: `parted from the middle card by ${parted.map((v) => (v * 1000).toFixed(1)).join(", ")} mm; ${cards.length} cards, the hand at (${to.map((v) => v.toFixed(3)).join(", ")}): from where each sat by the hand ${rows.map((r) => (r.off * 1000).toFixed(1)).join(", ")} mm; middles in his head ${rows.filter((r) => r.inHead).length}; from his seat's axis ${rows.map((r) => (r.seat * 1000).toFixed(0)).join(", ")} mm` };
  };
  it("the fan held over his upright head at 1.9 m: each of its five cards stays where it sits by the hand, within 1 mm", () => {
    const got = fanCarried(UPRIGHT, [SEAT[0], 1.9, SEAT[1]]);
    console.log(`MEASURED the fan in the right hand carried from over the felt to 1.9 m over Vince's seat's axis, his drawn head upright: ${got.line}`);
    expect(got.rows.length).toBe(5);
    for (const r of got.rows) expect(r.off, "a card, from where it sits by the hand").toBeLessThanOrEqual(0.001);
  }, 60000);
  it("the fan held into his leaning head's middle: no card's middle is in his head; under his shoulders at 0.9 m the post stays to each card", () => {
    const got = fanCarried(LEANING, [LEANING.p[0], LEANING.p[1], LEANING.p[2]]);
    console.log(`MEASURED the fan in the right hand carried from over the felt to the middle of Vince's drawn head, leaning: ${got.line}`);
    expect(got.rows.length).toBe(5);
    for (const r of got.rows) expect(r.inHead, "a card's middle in his head").toBe(false);
    const low = fanCarried(UPRIGHT, [SEAT[0] + 0.1, 0.9, SEAT[1]]);
    console.log(`MEASURED the fan in the right hand carried from over the felt to 0.1 m from Vince's seat's axis at 0.9 m, his drawn head upright: ${low.line}`);
    const cardLong = kindOf("card").size[2];
    for (const r of low.rows) expect(r.seat, "a card, from his seat's axis").toBeGreaterThanOrEqual(SEATS.Vince.solidRadius + cardLong / 2 - 0.001);
  }, 60000);

  // The fan is moved whole (cards.ts, poseFan; the lead's B3087 (1), Dec 7, 2026). Each card kept out alone
  // parted them: 381.5 mm leaning, 255.5 mm upright, 46.0 mm at his post. The cost of the path that runs only
  // while the fan is put into a man is judged alone: +17 in 100 on that step (0.0389 against 0.0329 ms).
  it("the fan put out of a man stays one fan: held into his leaning head's middle, into his upright head's middle, and into his post at 0.9 m, no card parts from the middle card by more than 5 mm", () => {
    const places: [string, Drawn, Vec3][] = [
      ["the middle of his drawn head, leaning", LEANING, [LEANING.p[0], LEANING.p[1], LEANING.p[2]]],
      ["the middle of his drawn head, upright", UPRIGHT, [UPRIGHT.p[0], UPRIGHT.p[1], UPRIGHT.p[2]]],
      ["0.1 m from his seat's axis at 0.9 m, his drawn head upright", UPRIGHT, [SEAT[0] + 0.1, 0.9, SEAT[1]]],
    ];
    const got = places.map(([said, d, to]) => ({ said, got: fanCarried(d, to) }));
    console.log(`MEASURED the fan in the right hand carried from over the felt:\n  ${got.map((g) => `to ${g.said}: ${g.got.line}`).join("\n  ")}`);
    for (const g of got) {
      for (const r of g.got.rows) expect(r.inHead, `${g.said}: a card's middle in his head`).toBe(false);
      for (const v of g.got.parted) expect(v, `${g.said}: a card, parted from the middle card`).toBeLessThanOrEqual(0.005);
    }
  }, 60000);

  // THE FAN CARRIED THROUGH HIS HEAD'S MIDDLE (the lead's B3289 (6), Dec 8, 2026: "the fan through his head's
  // middle; a row red first"). The fan is put out of a man whole, at the nearest side of where the hand is
  // (cards.ts, poseFan). As the hand passes the head's middle the nearest side is the far one, and the fan is
  // put there in one tick: what a held thing did before it went round (carriedPast, above). The bars are that
  // row's own: no step in a tick over 50 mm or 2.5 times the hand's; never over 0.4 m from where it sits by
  // the hand; no more than 8 ticks away from a hand that is clear of him; at the hand at the end.
  /** The fan is taken over the felt and carried through the middle of the drawn head (or through `via`) and `past` on, `speed` a tick, then 60 ticks at rest. */
  const fanPastSaid = new Set<number>();
  const fanCarriedPast = (d: Drawn, speed: number, past: number, via: Vec3 = d.p) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const deck = deckCards(world.things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, k) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + k])])) as Record<SeatName, Card[]>;
    step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
    const o = HAND.gripOffset;
    let at: Vec3 = OVER_FELT;
    const hand = (p: Vec3) => {
      at = p;
      world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] };
    };
    const from = OVER_FELT;
    hand(from);
    world.hands.right.pinch = 1;
    world.hands.right.holds = FAN_ID;
    step(40);
    const cards = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const sat = cards.map((t): Vec3 => [t.p[0] - from[0], t.p[1] - from[1], t.p[2] - from[2]]);
    const mid = Math.floor(cards.length / 2);
    const len = far3(from, via);
    // (RESTATED Dec 15, 2026, as carriedPast is: see `pastInRoom`. The fan's rim: its farthest card's, from the hand.)
    past = pastInRoom(from, via, past, Math.max(...sat.map((off, k) => Math.hypot(off[0], off[2]) + radiusOf(cards[k]))) + 0.01);
    // Nor farther than where every card of the fan, as it sits by the hand, is clear of the room's big things
    // (the shelf's board is behind and over Vince's head: x -1.30 to -1.10, y 1.46 to 1.48, z -0.78 to -0.08).
    {
      const cl = kindOf("card").size[2] / 2;
      const clearAt = (pp: number) =>
        sat.every((off) => {
          const p: Vec3 = [via[0] + ((via[0] - from[0]) * pp) / len + off[0], via[1] + ((via[1] - from[1]) * pp) / len + off[1], via[2] + ((via[2] - from[2]) * pp) / len + off[2]];
          return !BIGS.some((b) => p[1] - cl < b.max[1] + 0.002 && p[1] + cl > b.min[1] - 0.002 && Math.hypot(p[0] - Math.min(b.max[0], Math.max(b.min[0], p[0])), p[2] - Math.min(b.max[2], Math.max(b.min[2], p[2]))) < cl + 0.002);
        });
      const asked = past;
      // (All the way: the hand's line rises, and may go through the board's heights before its end.)
      let clearTo = 0;
      for (let pp = 0; pp <= past + 1e-9 && clearAt(pp); pp += 0.005) clearTo = pp;
      past = Math.min(past, clearTo);
      if (past < asked - 1e-9 && !fanPastSaid.has(asked)) {
        fanPastSaid.add(asked);
        console.log(`MEASURED the fan carried on past Vince's head: asked ${asked.toFixed(3)} m past, clear of the room's walls and big things to ${past.toFixed(3)} m past`);
      }
    }
    const to: Vec3 = [via[0] + ((via[0] - from[0]) * past) / len, via[1] + ((via[1] - from[1]) * past) / len, via[2] + ((via[2] - from[2]) * past) / len];
    const n = Math.max(1, Math.ceil(far3(from, to) / speed));
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    const cardLong = kindOf("card").size[2];
    let most = 0;
    let inHead = 0;
    let parted = 0;
    let clearTicks = 0;
    let offMost = 0;
    let was: Vec3 = [cards[mid].p[0], cards[mid].p[1], cards[mid].p[2]];
    for (let i = 1; i <= n + 60; i++) {
      const u = Math.min(1, i / n);
      hand([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]);
      step(1);
      const m = cards[mid];
      most = Math.max(most, far3(m.p, was));
      was = [m.p[0], m.p[1], m.p[2]];
      let clear = true;
      let inNow = false;
      for (let k = 0; k < cards.length; k++) {
        const t = cards[k];
        const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
        if ((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1) inNow = true;
        parted = Math.max(parted, far3([t.p[0] - m.p[0], t.p[1] - m.p[1], t.p[2] - m.p[2]], [sat[k][0] - sat[mid][0], sat[k][1] - sat[mid][1], sat[k][2] - sat[mid][2]]));
        const sits: Vec3 = [at[0] + sat[k][0], at[1] + sat[k][1], at[2] + sat[k][2]];
        if (far3(keepOut(sits, cardLong / 2, cardLong / 2, headsOf(world.men)), sits) > 1e-9) clear = false;
      }
      if (inNow) inHead++;
      const off = far3(m.p, [at[0] + sat[mid][0], at[1] + sat[mid][1], at[2] + sat[mid][2]]);
      offMost = Math.max(offMost, off);
      if (clear && off > 0.001) clearTicks++;
    }
    // At the end: is the place where the fan sits by the hand clear of every solid, for every card.
    let endClear = true;
    for (let k = 0; k < cards.length; k++) {
      const sits: Vec3 = [at[0] + sat[k][0], at[1] + sat[k][1], at[2] + sat[k][2]];
      if (far3(keepOut(sits, cardLong / 2, cardLong / 2, headsOf(world.men)), sits) > 1e-9) endClear = false;
    }
    return { n: cards.length, most, inHead, parted, clearTicks, offMost, endClear, off: far3(cards[mid].p, [at[0] + sat[mid][0], at[1] + sat[mid][1], at[2] + sat[mid][2]]) };
  };
  it("the fan carried through the middle of his drawn head and on past it goes round his head, not to its far side in one tick: at 20, 40, 80 and 160 mm a tick, upright and leaning, 0.35 m and 1.0 m past, no step of the middle card over 50 mm or 2.5 times the hand's; no card's middle in his head; the fan stays one fan; at the hand at the end", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanCarriedPast> }[] = [];
    for (const past of [0.35, 1.0]) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        for (const [name, d] of [["upright", UPRIGHT], ["leaning", LEANING]] as const) {
          // RESTATED Dec 15, 2026 (B8140, the room's own shell and big things): the UPRIGHT head is left out of
          // this row. On the hand's line the shelf's board (x -1.30 to -1.10, y 1.46 to 1.48, z -0.78 to -0.08)
          // stands 0.16 m past his upright head's middle, inside his own solid (MEASURED here, the line printed
          // by fanCarriedPast), so in the real room there is no "on past it" to carry the fan to. The upright
          // head's rows that end AT his head (above) stand. The LEANING head is carried 0.35 m past, and to the
          // left wall (0.785 m past) where 1.0 m was asked.
          if (name === "upright") continue;
          const g = fanCarriedPast(d, speed, past);
          const said = `${name}, ${(speed * 1000).toFixed(0)} mm a tick, ${past.toFixed(2)} m past`;
          got.push({ said, speed, g });
          lines.push(`${said}: the middle card's largest step ${(g.most * 1000).toFixed(1)} mm; from where it sits by the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; a card's middle in his head on ${g.inHead} ticks; parted from the middle card by ${(g.parted * 1000).toFixed(1)} mm at the most; away from a hand clear of him on ${g.clearTicks} ticks; at the end ${(g.off * 1000).toFixed(1)} mm from the hand`);
        }
      }
    }
    console.log(`MEASURED the fan held in the right hand and carried from over the felt through the middle of Vince's drawn head and on past it, then 60 ticks at rest (a tick is ${(1000 / hz).toFixed(2)} ms):\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.parted, `${said}: a card, parted from the middle card`).toBeLessThanOrEqual(0.005);
      expect(g.offMost, `${said}: from where it sits by the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of him`).toBeLessThanOrEqual(8);
      expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 60000);

  // THE FAN CARRIED THROUGH HIS POST UNDER HIS SHOULDERS (the worst difference left on the table's list, Dec 8,
  // 2026). Under his shoulders a man is his post (things.ts, keepOut), and the fan's way round (heldRound) went
  // round heads only: carried through his seat's axis the fan was put at the post's far side in one tick, as it
  // was at his head before the fan's mend. The bars are the fan's own, of the row above.
  // THE PACE ROUND HIS POST (the lead's B3543 (2), B3569 (3)): 2.3 times the hand's (HELD_ROUND.postPace 1.15 on
  // the 2 times of his head), not the bar's own 2.5. MEASURED at 20 mm a tick: at 2.5 times the fan's step read
  // 52.3 mm and the camera's 50.9 mm against 50; at 2.4 times the fan's read 50.3 mm. No bar moved.
  it("the fan carried through his post under his shoulders and on past it goes round his post, not to its far side in one tick: through his seat's axis at 0.9 m and 1.0 m, at 20, 40, 80 and 160 mm a tick, 0.35 m past, no step of the middle card over 50 mm or 2.5 times the hand's; the fan stays one fan; at the hand at the end where the hand's place is clear", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanCarriedPast> }[] = [];
    for (const h of [0.9, 1.0]) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        const g = fanCarriedPast(UPRIGHT, speed, 0.35, [SEAT[0], h, SEAT[1]]);
        const said = `through his seat's axis at ${h.toFixed(1)} m, ${(speed * 1000).toFixed(0)} mm a tick`;
        got.push({ said, speed, g });
        lines.push(`${said}: the middle card's largest step ${(g.most * 1000).toFixed(1)} mm; from where it sits by the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; a card's middle in his head on ${g.inHead} ticks; parted from the middle card by ${(g.parted * 1000).toFixed(1)} mm at the most; away from a hand clear of him on ${g.clearTicks} ticks; at the end ${(g.off * 1000).toFixed(1)} mm from the hand, the hand's place clear ${g.endClear}`);
      }
    }
    console.log(`MEASURED the fan held in the right hand and carried from over the felt through Vince's post under his shoulders (his drawn head upright) and 0.35 m on past it, then 60 ticks at rest:\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.parted, `${said}: a card, parted from the middle card`).toBeLessThanOrEqual(0.005);
      expect(g.offMost, `${said}: from where it sits by the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of him`).toBeLessThanOrEqual(8);
      if (g.endClear) expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 60000);

  // THE FAN LOWERED THROUGH HIS SHOULDERS' LINE INSIDE HIS POST: the same carries as the camera's row above
  // (SHOULDER_CARRIES), the bars those of the fan's row at his post.
  it("the fan lowered through his shoulders' line inside his post, through his seat's axis at 1.1 m under an upright and a leaning head and at 1.0 m under a leaning head, at 20, 40, 80 and 160 mm a tick, 0.35 m past: no step of the middle card over 50 mm or 2.5 times the hand's; no card's middle in his head; the fan stays one fan; never over 0.4 m from where it sits by the hand; at the hand at the end where the hand's place is clear", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanCarriedPast> }[] = [];
    for (const [name, d, h] of SHOULDER_CARRIES) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        const g = fanCarriedPast(d, speed, 0.35, [SEAT[0], h, SEAT[1]]);
        const said = `${name}, through his seat's axis at ${h.toFixed(1)} m, ${(speed * 1000).toFixed(0)} mm a tick`;
        got.push({ said, speed, g });
        lines.push(`${said}: the middle card's largest step ${(g.most * 1000).toFixed(1)} mm; from where it sits by the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; a card's middle in his head on ${g.inHead} ticks; parted from the middle card by ${(g.parted * 1000).toFixed(1)} mm at the most; away from a hand clear of him on ${g.clearTicks} ticks; at the end ${(g.off * 1000).toFixed(1)} mm from the hand, the hand's place clear ${g.endClear}`);
      }
    }
    console.log(`MEASURED the fan held in the right hand and carried from over the felt down through Vince's shoulders' line inside his post and 0.35 m on past his seat's axis, then 60 ticks at rest:\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.parted, `${said}: a card, parted from the middle card`).toBeLessThanOrEqual(0.005);
      expect(g.offMost, `${said}: from where it sits by the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of him`).toBeLessThanOrEqual(8);
      if (g.endClear) expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 60000);

  // THE SAME ON THE NIGHT'S OWN TICK (the lead's B3331 (1), Dec 8, 2026: "when it is pushed you read it in the
  // fan's mend, with a row on the page's own tick"). The rows above say his head to the table by hand. Here
  // nothing is said by hand: a night of the page's own systems (startNight, the preset hand.before-draw, the
  // seed of the config, nobody playing for the player), the right hand by a script of inputs: to the player's
  // row, the fan taken by name, lifted to over the felt, then carried at `speed` a tick through the middle of
  // Vince's head where world.men.Vince.headDrawn says it on the tick the carry begins, and `past` on. Each tick
  // is read against the head the world says on that tick.
  // With `axisY` the carry is not through his head but through his seat's axis at that height (his post).
  const fanInNight = (speed: number, past: number, man: "Vince" | "Donnie" = "Vince", axisY: number | null = null) => {
    const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
    const world = n.engine.world;
    const head = (): Drawn | undefined => (world.men[man] as unknown as { headDrawn?: Drawn }).headDrawn;
    const d0 = head();
    if (!d0) return { said: false, n: 0, held: false, most: 0, mostAt: -1, inHead: 0, ticks: 0, headMoved: 0, off: Infinity, least: Infinity };
    const p0: Vec3 = [d0.p[0], d0.p[1], d0.p[2]];
    const o = HAND.gripOffset;
    const t0 = world.tick;
    const LEAD = 80;
    // Over the felt, on the man's side of the table's middle.
    const from: Vec3 = [p0[0] < 0 ? -0.2 : 0.2, 1.3, 0.25];
    const aim: Vec3 = axisY === null ? p0 : [SEATS[man].at[0], axisY, SEATS[man].at[1]];
    const len = far3(from, aim);
    const to: Vec3 = [aim[0] + ((aim[0] - from[0]) * past) / len, aim[1] + ((aim[1] - from[1]) * past) / len, aim[2] + ((aim[2] - from[2]) * past) / len];
    const steps = Math.max(1, Math.ceil(far3(from, to) / speed));
    const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You");
    const mid0: Vec3 = [0, 1, 2].map((k) => mine.reduce((sum, t) => sum + t.p[k], 0) / Math.max(1, mine.length)) as Vec3;
    const at0: Vec3 = [mid0[0], mid0[1] + 0.01, mid0[2]];
    const rows: ScriptRow[] = [];
    const hand = (tick: number, p: Vec3) => rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] }, pinch: 1, holds: FAN_ID } });
    const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    hand(0, at0);
    for (let i = 1; i <= 30; i++) hand(10 + i, between(at0, from, i / 30));
    for (let i = 1; i <= steps; i++) hand(LEAD + i, between(from, to, i / steps));
    n.setSource(scriptedSource(rows, config));
    const fan = () => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    let was: Vec3 | null = null;
    let most = 0;
    let mostAt = -1;
    let inHead = 0;
    let held = false;
    let headMoved = 0;
    let least = Infinity;
    let cards = 0;
    for (let i = 1; i <= LEAD + steps + 60; i++) {
      n.engine.step(1);
      const c = fan();
      const m = c[Math.floor(c.length / 2)];
      const d = head();
      if (world.hands.right.holds === FAN_ID) held = true;
      if (!m || !d) { was = null; continue; }
      cards = c.length;
      if (was && i > LEAD + 1) {
        const st = far3(m.p, was);
        if (st > most) { most = st; mostAt = i; }
      }
      was = [m.p[0], m.p[1], m.p[2]];
      if (i <= LEAD) continue;
      headMoved = Math.max(headMoved, far3(d.p, p0));
      const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
      let inNow = false;
      for (const t of c) {
        const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
        const at = Math.sqrt((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2);
        least = Math.min(least, at);
        if (at < 1) inNow = true;
      }
      if (inNow) inHead++;
    }
    const c = fan();
    const m = c[Math.floor(c.length / 2)];
    const end = between(from, to, 1);
    return { said: true, n: cards, held, most, mostAt, inHead, ticks: LEAD + steps + 60, headMoved, off: m ? far3(m.p, end) : Infinity, least };
  };
  it("on the night's own tick, with his head as the world says it (world.men.Vince.headDrawn, nothing said by hand): the fan carried through the middle of Vince's head at 20 and 40 mm a tick and 0.35 m past goes round it: no step of the middle card over 50 mm or 2.5 times the hand's, and no card's middle in his head on any tick", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanInNight> }[] = [];
    for (const speed of [0.02, 0.04]) {
      const g = fanInNight(speed, 0.35);
      const said = `${(speed * 1000).toFixed(0)} mm a tick, 0.35 m past`;
      got.push({ said, speed, g });
      lines.push(`${said}: his head said ${g.said}; the fan in the hand ${g.held}, ${g.n} cards; ${g.ticks} ticks; the middle card's largest step ${(g.most * 1000).toFixed(1)} mm (tick ${g.mostAt} of the script); a card's middle in his head on ${g.inHead} ticks, the nearest ${g.least.toFixed(3)} of the way from his head's middle to its skin; his head's middle moved ${(g.headMoved * 1000).toFixed(1)} mm at the most from where the carry was aimed`);
    }
    console.log(`MEASURED a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through the middle of Vince's head as the world says it:\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.said, `${said}: the world says Vince's drawn head`).toBe(true);
      expect(g.held, `${said}: the fan is in the hand`).toBe(true);
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 120000);

  // DONNIE, WITH VINCE'S BAR (the lead's B3500 (1), B3538 (2), Dec 8, 2026: "a row for Donnie with Vince's bar of
  // 50 mm, red first"). The same night, the same script, through the middle of Donnie's head as the world says it.
  it("on the night's own tick, with his head as the world says it (world.men.Donnie.headDrawn, nothing said by hand): the fan carried through the middle of Donnie's head at 20 and 40 mm a tick and 0.35 m past goes round it: no step of the middle card over 50 mm or 2.5 times the hand's, and no card's middle in his head on any tick", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanInNight> }[] = [];
    for (const speed of [0.02, 0.04]) {
      const g = fanInNight(speed, 0.35, "Donnie");
      const said = `${(speed * 1000).toFixed(0)} mm a tick, 0.35 m past`;
      got.push({ said, speed, g });
      lines.push(`${said}: his head said ${g.said}; the fan in the hand ${g.held}, ${g.n} cards; ${g.ticks} ticks; the middle card's largest step ${(g.most * 1000).toFixed(1)} mm (tick ${g.mostAt} of the script); a card's middle in his head on ${g.inHead} ticks, the nearest ${g.least.toFixed(3)} of the way from his head's middle to its skin`);
    }
    console.log(`MEASURED a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through the middle of Donnie's head as the world says it:\n  ${lines.join("\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.said, `${said}: the world says Donnie's drawn head`).toBe(true);
      expect(g.held, `${said}: the fan is in the hand`).toBe(true);
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 120000);

  // A PRINT, NO BAR (the lead's B3483 (1), Dec 8, 2026: "print the same at 80 and 160 mm a tick and on Donnie's
  // head, no bar"). What is held here is only that the read was made: the world says the head and the fan is in
  // the hand. The numbers are printed.
  it("a print, no bar: the same carry in a night at 80 and 160 mm a tick through Vince's head, and at 20, 40, 80 and 160 mm a tick through Donnie's, each as the world says it", () => {
    const lines: string[] = [];
    for (const [man, speeds] of [["Vince", [0.08, 0.16]], ["Donnie", [0.02, 0.04, 0.08, 0.16]]] as const) {
      for (const speed of speeds) {
        const g = fanInNight(speed, 0.35, man);
        lines.push(`${man}, ${(speed * 1000).toFixed(0)} mm a tick, 0.35 m past: ${g.ticks} ticks, ${g.n} cards; the middle card's largest step ${(g.most * 1000).toFixed(1)} mm (tick ${g.mostAt} of the script; the row's bar for Vince at this speed would be ${(Math.max(0.05, 2.5 * speed) * 1000).toFixed(0)} mm); a card's middle in his head on ${g.inHead} ticks, the nearest ${g.least.toFixed(3)} of the way from his head's middle to its skin; his head's middle moved ${(g.headMoved * 1000).toFixed(1)} mm at the most from where the carry was aimed`);
        expect(g.said, `${man}, ${speed}: the world says his drawn head`).toBe(true);
        expect(g.held, `${man}, ${speed}: the fan is in the hand`).toBe(true);
      }
    }
    console.log(`MEASURED, no bar: a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through the middle of a man's head as the world says it:\n  ${lines.join("\n  ")}`);
  }, 240000);

  // A HAND THAT JUMPS WHILE THE FAN IS BEHIND (the lead's B3619 (3), B3629, Dec 8, 2026: "in a night, a script's
  // hand that jumps while the fan is behind, the middle card's step in a tick no more than 2.5 times the drawn
  // hand's own step in that tick or 50 mm, whichever is larger"). The bar, 2.5, is the other step rows' own
  // number, set by the lead after the print (tools/table-scratch/jump-print). A night as above, the fan carried
  // by a script of inputs through Vince's seat's axis at 20 mm a tick; `after` ticks past his axis the script's
  // hand is all at once at `jumpTo` and stays. Read from the tick of the jump to 80 ticks on: the middle card's
  // step in each tick against the drawn hand's own step in that tick (world.hands.right.wrist, what is drawn).
  // That the drawn hand itself may jump with the script (332.5 and 837.1 mm in a tick where it was not held
  // back) is the hands' unit's and is not this row's: the card going with it stays within the bar (1.11 times).
  // THE TICK OF THE JUMP BY MEASURE (the lead's B8361, Dec 16, 2026: "keep meaningful 40 mm lag and test recovery,
  // not a weaker limit, when the head now checks the hand earlier"). With the hand itself kept out of a man's head
  // as drawn (the hands' 42efc5befe67, 516dfea7fdd6), 3 and 8 ticks past his axis at 1.346 m the fan is 14 to 27 mm
  // behind and no more: the premise below (40 mm) was not met. There `after` is not a number said by hand
  // ("behind"): a first pass carries the fan the whole way with no jump and reads the first tick on which the
  // middle card is BEHIND_M or more further from the drawn hand than it sits in it (`sit`: where it stood in
  // the hand at rest before the carry); the night is then played again to that tick and the script's hand jumps
  // on the next one. No such tick: the row fails. At 1.000 m the ticks stay 3 and 8.
  const BEHIND_M = 0.04;
  const fanJumpInNight = (axisY: number, after: number | "behind" | null, jumpTo: Vec3): { held: boolean; cards: number; before: number; most: number; mostHand: number; worst: number; worstAt: number; over: number; end: number; jumped: number; sit: number; firstBehind: number | null; mostBehind: number; restStep: number; after: number } => {
    if (after === "behind") {
      const first = fanJumpInNight(axisY, null, jumpTo);
      if (first.firstBehind === null) return { ...first, held: first.held, over: -1 };
      return fanJumpInNight(axisY, first.firstBehind + 1, jumpTo);
    }
    const speed = 0.02;
    const n = startNight({ preset: "hand.before-draw", seed: config.seed, mode: "capture", autoplay: false });
    const world = n.engine.world;
    const o = HAND.gripOffset;
    const t0 = world.tick;
    const LEAD = 80;
    const from: Vec3 = [-0.2, 1.3, 0.25];
    const aim: Vec3 = [SEATS.Vince.at[0], axisY, SEATS.Vince.at[1]];
    const len = far3(from, aim);
    const to: Vec3 = [aim[0] + ((aim[0] - from[0]) * 0.35) / len, aim[1] + ((aim[1] - from[1]) * 0.35) / len, aim[2] + ((aim[2] - from[2]) * 0.35) / len];
    const steps = Math.max(1, Math.ceil(far3(from, to) / speed));
    const axisAt = Math.round((len / far3(from, to)) * steps);
    // (no jump: the script's hand goes the whole way to `to` and stays)
    const jump = after === null ? steps + 1 : axisAt + after;
    const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You");
    const mid0: Vec3 = [0, 1, 2].map((k) => mine.reduce((sum, t) => sum + t.p[k], 0) / Math.max(1, mine.length)) as Vec3;
    const at0: Vec3 = [mid0[0], mid0[1] + 0.01, mid0[2]];
    const rows: ScriptRow[] = [];
    const hand = (tick: number, p: Vec3) => rows.push({ tick: t0 + tick, right: { tracked: true, wrist: { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] }, pinch: 1, holds: FAN_ID } });
    const between = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    hand(0, at0);
    for (let i = 1; i <= 30; i++) hand(10 + i, between(at0, from, i / 30));
    for (let i = 1; i < jump; i++) hand(LEAD + i, between(from, to, i / steps));
    for (let i = jump; i <= jump + 80; i++) hand(LEAD + i, after === null ? to : jumpTo);
    n.setSource(scriptedSource(rows, config));
    const fan = () => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    let wasCard: Vec3 | null = null;
    let wasGrip: Vec3 | null = null;
    let held = false;
    let cards = 0;
    let before = 0; // the middle card from the drawn hand on the tick before the script jumps
    let most = 0; // the middle card's largest step from the jump on
    let mostHand = 0; // the drawn hand's largest step from the jump on
    let worst = 0; // the worst of: the card's step over the larger of 50 mm and the drawn hand's own step in that tick
    let worstAt = 0;
    let over = 0; // ticks on which the card's step is over the bar
    let end = Infinity;
    let sit = Infinity; // the middle card from the drawn hand at rest in it, on the tick before the carry starts
    let firstBehind: number | null = null; // ticks past his axis of the first tick the card is BEHIND_M behind
    let mostBehind = 0;
    let restStep = 0; // the middle card's largest step in the last 20 ticks read
    for (let i = 1; i <= LEAD + jump + 80; i++) {
      n.engine.step(1);
      const c = fan();
      const m = c[Math.floor(c.length / 2)];
      const w = world.hands.right.wrist.p;
      const grip: Vec3 = [w[0] + o[0], w[1] + o[1], w[2] + o[2]];
      if (world.hands.right.holds === FAN_ID) held = true;
      const k = i - LEAD - jump;
      if (m) {
        cards = c.length;
        if (k === -1) before = far3(m.p, grip);
        if (i === LEAD) sit = far3(m.p, grip);
        if (i > LEAD && k < 0) {
          const behind = far3(m.p, grip) - sit;
          mostBehind = Math.max(mostBehind, behind);
          if (firstBehind === null && behind >= BEHIND_M) firstBehind = i - LEAD - axisAt;
        }
        if (wasCard && k > 60) restStep = Math.max(restStep, far3(m.p, wasCard));
        if (wasCard && wasGrip && k >= 0) {
          const st = far3(m.p, wasCard);
          const hs = far3(grip, wasGrip);
          most = Math.max(most, st);
          mostHand = Math.max(mostHand, hs);
          const of = st / Math.max(0.05 / 2.5, hs);
          if (of > worst) { worst = of; worstAt = k; }
          if (st > Math.max(0.05, 2.5 * hs) + 1e-9) over++;
        }
        wasCard = [m.p[0], m.p[1], m.p[2]];
        end = far3(m.p, grip);
      } else wasCard = null;
      wasGrip = grip;
    }
    return { held, cards, before, most, mostHand, worst, worstAt, over, end, jumped: far3(jumpTo, between(from, to, (jump - 1) / steps)), sit, firstBehind, mostBehind, restStep, after: jump - axisAt };
  };
  it("on the night's own tick: the script's hand jumps while the fan is behind, 3 and 8 ticks past Vince's seat's axis at 1.0 m and at 1.346 m, to his far side and back over the felt: from the jump on, no step of the middle card is more than 2.5 times the drawn hand's own step in that tick or 50 mm, whichever is larger", () => {
    const lines: string[] = [];
    const got: { said: string; g: ReturnType<typeof fanJumpInNight>; byMeasure: boolean; where: string }[] = [];
    for (const y of [1.0, 1.346]) {
      for (const after of y === 1.0 ? [3, 8] : (["behind"] as const)) {
        for (const [where, jumpTo] of [["his far side", [SEATS.Vince.at[0] - 0.45, y, SEATS.Vince.at[1] - 0.1]], ["over the felt", [-0.2, 1.3, 0.25]]] as [string, Vec3][]) {
          const g = fanJumpInNight(y, after, jumpTo);
          const said = `through his seat's axis at ${y.toFixed(3)} m, the script's hand ${g.after} ticks past it${after === "behind" ? " (the first tick after the fan is 40 mm behind)" : ""} jumps ${(g.jumped * 1000).toFixed(0)} mm to ${where}`;
          got.push({ said, g, byMeasure: after === "behind", where });
          lines.push(`${said}: the fan in the hand ${g.held}, ${g.cards} cards; the middle card ${(g.before * 1000).toFixed(0)} mm from the drawn hand on the tick before, ${(g.sit * 1000).toFixed(1)} mm at rest in it before the carry and ${(g.end * 1000).toFixed(1)} mm at the end, its largest step in the last 20 ticks ${(g.restStep * 1000).toFixed(2)} mm; from the jump on its largest step ${(g.most * 1000).toFixed(1)} mm, the drawn hand's ${(g.mostHand * 1000).toFixed(1)} mm; at the worst ${g.worst.toFixed(2)} times the drawn hand's own step in that tick or 20 mm (+${g.worstAt}); over the bar on ${g.over} ticks`);
        }
      }
    }
    console.log(`MEASURED a night of the page's own systems (hand.before-draw, seed ${config.seed}), the fan carried by a script of inputs through Vince's seat's axis at 20 mm a tick, the script's hand jumping while the fan is behind:\n  ${lines.join("\n  ")}`);
    for (const { said, g, byMeasure, where } of got) {
      expect(g.held, `${said}: the fan is in the hand`).toBe(true);
      expect(g.cards, `${said}: cards in the fan`).toBe(5);
      // The fan is behind when the script jumps: further from the drawn hand than where it sits in it, by 40 mm or
      // more. Where the tick is picked by measure, "where it sits in it" is read at rest before the carry (`sit`)
      // and not at the end: at his far side the fan ends kept out of him, a little off its place in the hand.
      expect(byMeasure ? g.firstBehind : 0, `${said}: a tick on which the fan is 40 mm behind was found (the furthest behind before the jump ${(g.mostBehind * 1000).toFixed(1)} mm)`).not.toBeNull();
      expect(g.before - (byMeasure ? g.sit : g.end), `${said}: the middle card behind its place in the drawn hand on the tick before`).toBeGreaterThanOrEqual(BEHIND_M);
      if (byMeasure) {
        // RECOVERY, BY STEPS: the fan comes to rest, and it rests at the hand (over the felt: in its place in it;
        // at his far side: kept out of him, within 10 mm of its place).
        expect(g.restStep, `${said}: the middle card's largest step in the last 20 ticks`).toBeLessThanOrEqual(0.0005);
        expect(Math.abs(g.end - g.sit), `${said}: the middle card at the end from where it sits in the hand`).toBeLessThanOrEqual(where === "over the felt" ? 0.002 : 0.01);
      }
      expect(g.over, `${said}: ticks with the middle card's step over 2.5 times the drawn hand's own or 50 mm (at the worst ${g.worst.toFixed(2)} times, +${g.worstAt})`).toBe(0);
    }
  }, 60000);

  // A HAND THAT JITTERS AT HIS SEAT'S AXIS (the lead's B3665 (3), Dec 8, 2026). A side once taken round his post is
  // held while the hand is within HELD_ROUND.sideHeldM of his seat's axis (things.ts, heldRound). With the hand
  // there and not still, the nearest side of his post swings round from tick to tick and the thing goes on and on
  // the way it went. The camera is carried straight to Vince's seat's axis at 1.0 m (in his post, under his
  // shoulders); then for 120 ticks the hand is at a new place each tick within 5 mm of the axis; then it is still
  // 200 ticks. Read from the tick the hand is in him: how far the camera turns round his axis in all (every
  // tick's turn summed, whichever way), its travel, and on how many ticks it is behind.
  const jitterAtAxis = (hop: (k: number, next: () => number) => [number, number]) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = UPRIGHT;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const kind = "camera";
    const t: Thing = makeThing(world.things, kind, [0.2, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: kind } });
    step(5);
    const o = HAND.gripOffset;
    const from: Vec3 = [-0.2, 1.3, 0.25];
    let at: Vec3 = from;
    const hand = (p: Vec3) => {
      at = p;
      world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] };
    };
    hand(from);
    world.hands.right.pinch = 1;
    world.hands.right.holds = t.id;
    step(20);
    const half = kindOf(kind).size[1] / 2;
    const alone = () => keepOut(at, half, radiusOf(t), headsOf(world.men));
    const ang = (p: readonly number[]) => Math.atan2(p[2] - SEAT[1], p[0] - SEAT[0]);
    const off = (p: readonly number[]) => Math.hypot(p[0] - SEAT[0], p[2] - SEAT[1]);
    let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    let turned = 0;
    let travel = 0;
    let behind = 0;
    let entered = false;
    const one = () => {
      step(1);
      if (far3(alone(), at) > 1e-9) entered = true;
      if (entered) {
        travel += far3(t.p, was);
        if (far3(t.p, alone()) > 0.001) behind++;
        if (off(t.p) < 0.5 && off(was) < 0.5) {
          let da = ang(t.p) - ang(was);
          if (da > Math.PI) da -= 2 * Math.PI;
          else if (da <= -Math.PI) da += 2 * Math.PI;
          turned += Math.abs(da);
        }
      }
      was = [t.p[0], t.p[1], t.p[2]];
    };
    const to: Vec3 = [SEAT[0], 1.0, SEAT[1]];
    const n = Math.ceil(far3(from, to) / 0.02);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      hand([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]);
      one();
    }
    // The test's own numbers from a seed, the same every run.
    let sd = 1987;
    const next = () => {
      sd = (sd + 0x6d2b79f5) | 0;
      let x = Math.imul(sd ^ (sd >>> 15), 1 | sd);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    for (let k = 0; k < 120; k++) {
      const [dx, dz] = hop(k, next);
      hand([SEAT[0] + dx, 1.0, SEAT[1] + dz]);
      one();
    }
    for (let k = 0; k < 200; k++) one();
    return { rounds: turned / (2 * Math.PI), travel, behind, held: world.hands.right.holds === t.id, end: far3(t.p, alone()) };
  };
  it("a hand that jitters at his seat's axis: a camera carried straight to Vince's seat's axis at 1.0 m and then, for 120 ticks, the hand at a new place each tick anywhere within 5 mm of the axis: from the tick the hand is in him the camera turns round his axis less than one whole round in all", () => {
    const J = 0.005;
    const way = Math.atan2(SEAT[1] - 0.25, SEAT[0] + 0.2);
    const anywhere = jitterAtAxis((_k, next) => {
      const a = next() * 2 * Math.PI;
      const r = J * Math.sqrt(next());
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    const across = jitterAtAxis((k) => [Math.cos(way + Math.PI / 2) * (k % 2 === 0 ? J : -J), Math.sin(way + Math.PI / 2) * (k % 2 === 0 ? J : -J)]);
    const along = jitterAtAxis((k) => [Math.cos(way) * (k % 2 === 0 ? J : -J), Math.sin(way) * (k % 2 === 0 ? J : -J)]);
    const say = (g: ReturnType<typeof jitterAtAxis>) => `${g.rounds.toFixed(2)} whole rounds, ${(g.travel * 1000).toFixed(0)} mm, behind on ${g.behind} ticks, at the end ${(g.end * 1000).toFixed(1)} mm from its place`;
    console.log(`MEASURED the table alone, a camera in the right hand taken at 20 mm a tick straight to Vince's seat's axis at 1.0 m, his head upright, then the hand at a new place each tick for 120 ticks within 5 mm of the axis, then still 200 ticks; read from the tick the hand is in him. Headset: UNKNOWN.\n  anywhere within 5 mm (the row's bar: less than one whole round): ${say(anywhere)}\n  hopping 5 mm to one side and the other across the hand's way (printed, no bar): ${say(across)}\n  hopping 5 mm on and back along the hand's way (printed, no bar): ${say(along)}`);
    expect(anywhere.held, "the camera is in the hand").toBe(true);
    expect(anywhere.rounds, "anywhere within 5 mm of his axis: whole rounds the camera turns round his axis").toBeLessThan(1);
  }, 60000);

  // LETGO'S WAYS AGAINST HIS HEAD (the lead's B3042 (4), B3065 (4)). A thing one of the five lets go where no
  // fall is let goes to its home on a computed way (letgo.ts, liftedWay): straight, or up, level and down, round
  // a man's post (roundMen). The way is not read against his drawn head. Here the keys are held beside Vince's
  // leaning head, on a ring 0.32 m from its middle at three heights, and let go with no speed; on every tick of
  // the way: is the keys' middle in his head, and does his head's skin come inside the keys' round outline.
  const wayHome = (d: Drawn, from: Vec3) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const t = world.things.list.find((g) => g.kind === "keys") as Thing;
    const home: Vec3 = [t.p[0], t.p[1], t.p[2]];
    const o = HAND.gripOffset;
    world.hands.right.wrist = { p: [from[0] - o[0], from[1] - o[1], from[2] - o[2]], q: [0, 0, 0, 1] };
    world.hands.right.pinch = 1;
    world.hands.right.holds = t.id;
    step(20);
    const held: Vec3 = [t.p[0], t.p[1], t.p[2]];
    world.hands.right.pinch = 0;
    world.hands.right.holds = null;
    const r = radiusOf(t);
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    // His head's skin, 61 by 120 points, once.
    const skin: Vec3[] = [];
    for (let i = 0; i <= 60; i++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / 60;
      for (let j = 0; j < 120; j++) {
        const lon = (2 * Math.PI * j) / 120;
        const q = turned(d.q, [d.halfM[0] * Math.cos(lat) * Math.cos(lon), d.halfM[1] * Math.sin(lat), d.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
        skin.push([d.p[0] + q[0], d.p[1] + q[1], d.p[2] + q[2]]);
      }
    }
    let inHead = 0;
    let meets = 0;
    let onWay = 0;
    let deepest = Infinity;
    for (let i = 0; i < 400; i++) {
      step(1);
      if (t.data.path) onWay++;
      const half = halfOf(t);
      const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
      const at = Math.sqrt((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2);
      deepest = Math.min(deepest, at);
      const mid = at < 1;
      if (mid) inHead++;
      if (mid || skin.some((q) => Math.abs(q[1] - t.p[1]) <= half && (q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2 <= r * r)) meets++;
    }
    const end = far3(t.p, home);
    return { inHead, meets, onWay, deepest, end, held, rule: String(t.data.letGoRule ?? "") };
  };
  it("the keys let go beside his leaning head go home on a way that does not pass through his head: at 12 places round it and 3 heights, no tick with their middle in his head and none with his skin inside their outline", () => {
    const lines: string[] = [];
    let worstIn = 0;
    let worstMeets = 0;
    let ways = 0;
    for (const h of [1.15, 1.3, 1.45]) {
      for (let k = 0; k < 12; k++) {
        const a = (2 * Math.PI * k) / 12;
        const from: Vec3 = [LEANING.p[0] + 0.32 * Math.cos(a), h, LEANING.p[2] + 0.32 * Math.sin(a)];
        const got = wayHome(LEANING, from);
        if (got.onWay > 0) ways++;
        worstIn = Math.max(worstIn, got.inHead);
        worstMeets = Math.max(worstMeets, got.meets);
        if (got.meets > 0 || got.end > 0.005) lines.push(`from (${got.held.map((v) => v.toFixed(3)).join(", ")}) [${k * 30} degrees, ${h} m]: ${got.onWay} ticks on a way, ${got.inHead} with the middle in his head, ${got.meets} with his skin in the outline, the deepest ${got.deepest.toFixed(2)} of the way from his head's middle to its skin; ends ${(got.end * 1000).toFixed(0)} mm from home${got.rule ? `; "${got.rule.slice(0, 60)}"` : ""}`);
      }
    }
    console.log(`MEASURED the keys let go with no speed at 36 places round Vince's leaning head (0.32 m from its middle), ${ways} went on a way; the most ticks with the middle in his head ${worstIn}, with his skin in the outline ${worstMeets}; the places that met him or did not end at home:\n  ${lines.join("\n  ")}`);
    expect(ways, "places from which the keys went on a way").toBeGreaterThan(0);
    expect(worstIn, "ticks with the keys' middle in his head").toBe(0);
    expect(worstMeets, "ticks with his skin inside the keys' outline").toBe(0);
  }, 60000);

  // THE REST STEP'S WAYS AGAINST SAL'S HEAD (the lead's B3724 (2) (a), Dec 8, 2026). A thing one of the five lets
  // go that has come to lie where it may not stay is sent on to its home by the rest step (letgo.ts,
  // stepLetGoRest), on a way lifted over what stands between (liftedWay). Sal leans over the felt: in a night
  // (hand.before-draw, seed 1987, 7,200 ticks; MEASURED in a probe, tools/table-scratch/rest-print) his head's
  // skin is over the table at 0.932 m at its lowest and under 1.17 m on 7,180 of the ticks. His head is said
  // here by hand as that night has it at its lowest (SAL_LOWEST: world.men.Sal.headDrawn on that tick); the
  // other two men's heads are not said. With a bought thing standing a quarter of the way to the thing's home:
  // the keys held 30 mm over the felt at 36 places by Sal's edge, let go, and sent home when they lie
  // (sendRefusedHome); the house card, the ranking card and your glass set on the felt at 27 places by his edge
  // and marked let go as release marks them. Read on every tick it is on a way the rest step began, as wayHome
  // reads it: is its middle in his head, and does his head's skin come inside its round outline.
  const SAL_LOWEST: Drawn = { p: [-0.00325, 1.149377, -0.605377], q: [0.258819, 0.001016, -0.000272, 0.965925], halfM: [0.1643, 0.2429, 0.1821], radiusM: 0.1643 };
  const SAL_SKIN: Vec3[] = [];
  for (let i = 0; i <= 60; i++) {
    const lat = -Math.PI / 2 + (Math.PI * i) / 60;
    for (let j = 0; j < 120; j++) {
      const lon = (2 * Math.PI * j) / 120;
      const q = turned(SAL_LOWEST.q, [SAL_LOWEST.halfM[0] * Math.cos(lat) * Math.cos(lon), SAL_LOWEST.halfM[1] * Math.sin(lat), SAL_LOWEST.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
      SAL_SKIN.push([SAL_LOWEST.p[0] + q[0], SAL_LOWEST.p[1] + q[1], SAL_LOWEST.p[2] + q[2]]);
    }
  }
  type RestKind = "keys" | "house_card" | "ranking_card" | "glass";
  const restWay = (kind: RestKind, at: readonly [number, number], bought: string) => {
    const d = SAL_LOWEST;
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Sal as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const t = world.things.list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You")) as Thing;
    const home: Vec3 = [t.p[0], t.p[1], t.p[2]];
    // The bought thing stands a quarter of the way from the place to the thing's home.
    makeThing(world.things, bought, [at[0] + (home[0] - at[0]) * 0.25, TABLE.feltY + kindOf(bought).size[1] / 2, at[1] + (home[2] - at[1]) * 0.25], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: bought } });
    step(5);
    if (kind === "keys") {
      const o = HAND.gripOffset;
      world.hands.right.wrist = { p: [at[0] - o[0], TABLE.feltY + kindOf(kind).size[1] / 2 + 0.03 - o[1], at[1] - o[2]], q: [0, 0, 0, 1] };
      world.hands.right.pinch = 1;
      world.hands.right.holds = t.id;
      step(20);
      world.hands.right.pinch = 0;
      world.hands.right.holds = null;
    } else {
      t.p = [at[0], TABLE.feltY + halfOf(t), at[1]];
      t.v = [0, 0, 0];
      t.where = "table";
      t.heldBy = null;
      t.asleep = true;
      t.data.letGo = true;
    }
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    let inHead = 0;
    let meets = 0;
    let onWay = 0;
    let top = 0;
    let began = -1;
    let sentAt = kind === "keys" ? -1 : 0;
    for (let i = 0; i < 500; i++) {
      step(1);
      if (sentAt < 0 && i > 20 && t.asleep && !t.data.path && t.where === "table") {
        sentAt = i;
        sendRefusedHome(world.things, "keys");
      }
      if (!(t.data.path && Number(t.data.letGoTries ?? 0) >= 1)) {
        if (sentAt >= 0 && i > sentAt + 40 && t.asleep && !t.data.letGo) break;
        continue;
      }
      onWay++;
      if (began < 0) began = i - sentAt;
      const half = halfOf(t);
      const r = radiusOf(t);
      top = Math.max(top, t.p[1] + half);
      const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
      const mid = Math.sqrt((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2) < 1;
      if (mid) inHead++;
      if (mid || SAL_SKIN.some((q) => Math.abs(q[1] - t.p[1]) <= half && (q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2 <= r * r)) meets++;
    }
    return { inHead, meets, onWay, top, began, end: Math.sqrt((t.p[0] - home[0]) ** 2 + (t.p[2] - home[2]) ** 2) };
  };
  it("a thing let go that lies by Sal's edge of the felt where it may not stay, with a bought whiskey bottle or an extinguisher standing a quarter of the way to its home, goes home by the rest step on a way that does not pass through Sal's head as a night has it at its lowest: the keys from 36 places, the house card, the ranking card and your glass from 27, no tick with its middle in his head and none with his skin inside its outline", () => {
    const lines: string[] = [];
    let worstIn = 0;
    let worstMeets = 0;
    let ways = 0;
    for (const bought of ["whiskey_bottle", "extinguisher"]) {
      for (const kind of ["keys", "house_card", "ranking_card", "glass"] as RestKind[]) {
        const places: [number, number][] = [];
        if (kind === "keys") {
          for (let k = 0; k < 9; k++) for (const z of [-0.3, -0.35, -0.4, -0.44]) places.push([-0.2 + 0.05 * k, z]);
        } else {
          for (let k = 0; k < 9; k++) for (const z of [-0.44, -0.47, -0.5]) places.push([-0.2 + 0.05 * k, z]);
        }
        let went = 0;
        let met = 0;
        let kindIn = 0;
        let kindMeets = 0;
        let top = 0;
        let notHome = 0;
        let lay = 0;
        for (const at of places) {
          const got = restWay(kind, at, bought);
          if (got.onWay === 0) continue;
          went++;
          top = Math.max(top, got.top);
          lay = Math.max(lay, got.began);
          if (got.end > 0.005) notHome++;
          if (got.meets > 0) met++;
          kindIn = Math.max(kindIn, got.inHead);
          kindMeets = Math.max(kindMeets, got.meets);
        }
        ways += went;
        worstIn = Math.max(worstIn, kindIn);
        worstMeets = Math.max(worstMeets, kindMeets);
        lines.push(`${kind === "glass" ? "your glass" : kind}, ${bought} between: ${places.length} places, ${went} went on a way of the rest step, highest top ${top.toFixed(3)} m, the longest it lay before its way began ${lay} ticks, ${notHome} not at home after; ${met} places met his head, the most ticks with the middle in it ${kindIn}, with his skin in the outline ${kindMeets}`);
      }
    }
    console.log(`MEASURED the rest step's ways against Sal's head as a night has it at its lowest (its middle (${SAL_LOWEST.p.map((v) => v.toFixed(3)).join(", ")}), half (${SAL_LOWEST.halfM.map((v) => v.toFixed(3)).join(", ")})):\n  ${lines.join("\n  ")}`);
    expect(ways, "places from which a thing went on a way of the rest step").toBeGreaterThan(0);
    expect(worstIn, "ticks with a thing's middle in his head").toBe(0);
    expect(worstMeets, "ticks with his skin inside a thing's outline").toBe(0);
  }, 60000);

  // A WAY'S LEG UP, AND THE GLASS'S WAY, AGAINST THE THREE MEN'S HEADS (the lead's B3132 (c), B3167 (4), Dec 7,
  // 2026). Each man's head is said leaning as Vince's is above (0.296 m before his seat's axis at 1.283 m, bowed
  // 25 degrees toward the table): the felt reaches under it (its middle 0.56 m from the table's middle; the
  // felt's edge at 0.517 m). All three heads are said in every world here. A thing sent to a named place
  // (index.ts: more.right.sentTo) from under a head's bulge had its level stretch lifted over the head and went
  // straight up to it, through the head; your own glass, let go, went down under the hand on a way that was
  // handed no heads. Read on every tick of the 240 after the let-go, as wayHome reads it and against each of the
  // three heads: is the thing's middle in a head, and does a head's skin come inside its round outline. The
  // places are written by Vince's seat (ahead: toward the table's middle; right: his own right) and turned
  // about the table's middle to each man's. (c3) reads the leg down onto a place under a head.
  const MEN3 = ["Sal", "Vince", "Donnie"] as const;
  /** The turn about the table's middle that carries Vince's seat to this man's. */
  const turnTo = (man: (typeof MEN3)[number]) => Math.atan2(-SEATS[man].facing[1], SEATS[man].facing[0]);
  const flatTurned = (a: number, x: number, z: number): [number, number] => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
  const leaningOf = (man: (typeof MEN3)[number]): Drawn => {
    const a = turnTo(man);
    const at = flatTurned(a, LEANING.p[0], LEANING.p[2]);
    return { p: [at[0], LEANING.p[1], at[1]], q: qMul(qAxis([0, 1, 0], a), LEANING.q), halfM: HALF, radiusM: HALF[0] };
  };
  const HEADS3 = MEN3.map((man) => leaningOf(man));
  const SKINS3 = HEADS3.map((d) => {
    const skin: Vec3[] = [];
    for (let i = 0; i <= 60; i++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / 60;
      for (let j = 0; j < 120; j++) {
        const lon = (2 * Math.PI * j) / 120;
        const q = turned(d.q, [d.halfM[0] * Math.cos(lat) * Math.cos(lon), d.halfM[1] * Math.sin(lat), d.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
        skin.push([d.p[0] + q[0], d.p[1] + q[1], d.p[2] + q[2]]);
      }
    }
    return skin;
  });
  /** `off` from the middle of `man`'s leaning head and `to` on the felt are written by Vince's seat and turned to the man's. */
  const sentWay = (man: (typeof MEN3)[number], kind: "keys" | "glass", off: Vec3, to: readonly [number, number] | null) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    MEN3.forEach((name, k) => ((world.men[name] as unknown as { headDrawn?: Drawn }).headDrawn = HEADS3[k]));
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    step(3);
    const a = turnTo(man);
    const mid = HEADS3[MEN3.indexOf(man)]!.p;
    const by = flatTurned(a, off[0], off[2]);
    const from: Vec3 = [mid[0] + by[0], off[1], mid[2] + by[1]];
    const t = world.things.list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You")) as Thing;
    const o = HAND.gripOffset;
    world.hands.right.wrist = { p: [from[0] - o[0], from[1] - o[1], from[2] - o[2]], q: [0, 0, 0, 1] };
    world.hands.right.pinch = 1;
    world.hands.right.holds = t.id;
    step(20);
    const held: Vec3 = [t.p[0], t.p[1], t.p[2]];
    world.hands.right.pinch = 0;
    world.hands.right.holds = null;
    const more = world.hands.more.right as unknown as { sentTo?: unknown };
    if (to) more.sentTo = { id: t.id, at: flatTurned(a, to[0], to[1]), tick };
    let inHead = 0;
    let meets = 0;
    let onWay = 0;
    let deepest = Infinity;
    for (let i = 0; i < 240; i++) {
      step(1);
      if (i === 0) delete more.sentTo;
      if (t.data.path) onWay++;
      const half = halfOf(t);
      const r = radiusOf(t);
      let mid1 = false;
      let skin1 = false;
      for (let k = 0; k < HEADS3.length; k++) {
        const d = HEADS3[k]!;
        const own = turned([-d.q[0], -d.q[1], -d.q[2], d.q[3]], [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
        const at = Math.sqrt((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2);
        deepest = Math.min(deepest, at);
        if (at < 1) mid1 = true;
        else if (!skin1 && at < 3 && SKINS3[k]!.some((q) => Math.abs(q[1] - t.p[1]) <= half && (q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2 <= r * r)) skin1 = true;
      }
      if (mid1) inHead++;
      if (mid1 || skin1) meets++;
    }
    return { inHead, meets, onWay, deepest, held, end: [t.p[0], t.p[1], t.p[2]] as Vec3, heldBy: far3(held, from) };
  };
  const readWays = (said: string, kind: "keys" | "glass", cases: readonly (readonly [string, Vec3, readonly [number, number] | null])[]) => {
    const lines: string[] = [];
    const got: { name: string; g: ReturnType<typeof sentWay> }[] = [];
    for (const man of MEN3) for (const [what, off, to] of cases) {
      const name = `${man}: ${what}`;
      const g = sentWay(man, kind, off, to);
      lines.push(`${name}: held at (${g.held.map((v) => v.toFixed(3)).join(", ")}), ${(g.heldBy * 1000).toFixed(1)} mm from where the hand was; ${g.onWay} ticks on a way, ${g.inHead} with its middle in a head, ${g.meets} with a head's skin in its outline, the deepest ${g.deepest.toFixed(2)} of the way from a head's middle to its skin; it ends at (${g.end.map((v) => v.toFixed(3)).join(", ")})`);
      got.push({ name, g });
    }
    console.log(`MEASURED ${said}, against the three men's leaning heads (their middles at ${HEADS3.map((d, k) => `${MEN3[k]} (${d.p.map((v) => v.toFixed(3)).join(", ")})`).join(", ")}), on each of the 240 ticks after the let-go:\n  ${lines.join("\n  ")}`);
    for (const { name, g } of got) {
      expect(g.onWay, `${name}: ticks on a way`).toBeGreaterThan(0);
      expect(g.inHead, `${name}: ticks with its middle in a head`).toBe(0);
      expect(g.meets, `${name}: ticks with a head's skin inside its outline`).toBe(0);
    }
  };
  it("(c1) your glass let go behind and over each man's leaning head: no tick with its middle in a head and none with a head's skin inside its outline", () => {
    readWays("your glass's way down", "glass", [
      ["let go 0.25 m behind his head's middle, at 1.30 m", [-0.25, 1.3, 0], null],
      ["let go 0.30 m behind his head's middle and 0.15 m to its right, at 1.30 m", [-0.3, 1.3, 0.15], null],
      ["let go over his head's top, at 1.55 m", [0, 1.55, 0], null],
    ]);
  }, 60000);
  it("(c2) the keys sent from under each man's leaning head's bulge: no tick with their middle in a head and none with a head's skin inside their outline", () => {
    readWays("the sent keys' way", "keys", [
      ["held under his head's bulge (50 mm behind its middle, 100 mm to its right, at 1.10 m), sent to the felt's middle", [-0.05, 1.1, 0.1], [0, 0.1]],
      ["held under his head's bulge (50 mm behind its middle, 100 mm to its left, at 1.10 m), sent to the felt's middle", [-0.05, 1.1, -0.1], [0, 0.1]],
      ["held under his head's bulge (100 mm to its right, at 1.10 m), sent across his front", [0, 1.1, 0.1], [-0.42, -0.1]],
    ]);
  }, 60000);
  it("(c3) the keys sent to a place on the felt under each man's leaning head: no tick with their middle in a head and none with a head's skin inside their outline", () => {
    readWays("the sent keys' leg down onto a place under a head", "keys", [
      ["held 0.30 m ahead of his head's middle, at 1.30 m, sent to the felt 113 mm ahead of his head's middle", [0.3, 1.3, 0], [-0.45, 0]],
      ["held over his head's top, at 1.55 m, sent to the felt 113 mm ahead of his head's middle", [0, 1.55, 0], [-0.45, 0]],
      ["held 0.20 m to his head's right, at 1.10 m, sent to the felt 113 mm ahead of his head's middle", [0, 1.1, 0.2], [-0.45, 0]],
    ]);
  }, 60000);

  // A HELD THING AT A HEAD (the lead's B3267 (3), Dec 7, 2026: "A held thing is put out of a head 0.25 mm past
  // the skin; the row reads the 576 places a case, the held place against the skin, red on the tip before the
  // mend."). MEASURED on 0e990052: of 576 places of the hand about Vince's leaning head, your glass let go at
  // 28 and the keys sent at 9 had a head's skin inside their outline, by 0.2 mm at the most, and only at the
  // place they were held at: a held thing in a head is put at the skin itself, and "in the head" is read with a
  // slack of a tenth of a millimetre. The places: 12 heights from 1.00 m, 50 mm apart; at each, 12 ways round
  // his head's middle at 0.05, 0.1, 0.2 and 0.3 m from it. The thing is held there 20 ticks and read where it
  // is held, as the rows above read a way: does a point of a head's skin (61 by 120 of them a head) stand
  // inside its round outline.
  const heldPlaces = (kind: "keys" | "glass") => {
    let moved = 0;
    let met = 0;
    let deepest = 0;
    const lines: string[] = [];
    const d = HEADS3[MEN3.indexOf("Vince")]!;
    for (let h = 0; h < 12; h++) for (const rad of [0.05, 0.1, 0.2, 0.3]) for (let a = 0; a < 12; a++) {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      MEN3.forEach((name, k) => ((world.men[name] as unknown as { headDrawn?: Drawn }).headDrawn = HEADS3[k]));
      system.init(world, ctx);
      for (let tick = 0; tick < 3; tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
      const from: Vec3 = [d.p[0] + rad * Math.cos((a * Math.PI) / 6), 1.0 + 0.05 * h, d.p[2] + rad * Math.sin((a * Math.PI) / 6)];
      const t = world.things.list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You")) as Thing;
      const o = HAND.gripOffset;
      world.hands.right.wrist = { p: [from[0] - o[0], from[1] - o[1], from[2] - o[2]], q: [0, 0, 0, 1] };
      world.hands.right.pinch = 1;
      world.hands.right.holds = t.id;
      for (let tick = 3; tick < 23; tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
      const half = halfOf(t);
      const r = radiusOf(t);
      if (far3(t.p, from) > 1e-6) moved++;
      let inBy = -Infinity;
      for (let k = 0; k < HEADS3.length; k++) {
        for (const q of SKINS3[k]!) {
          const up = half - Math.abs(q[1] - t.p[1]);
          if (up < 0) continue;
          const flat = r - Math.sqrt((q[0] - t.p[0]) ** 2 + (q[2] - t.p[2]) ** 2);
          if (flat < 0) continue;
          inBy = Math.max(inBy, Math.min(up, flat));
        }
      }
      if (inBy < 0) continue;
      met++;
      deepest = Math.max(deepest, inBy);
      if (lines.length < 6) lines.push(`the hand at (${from.map((v) => v.toFixed(3)).join(", ")}), held at (${t.p.map((v) => v.toFixed(4)).join(", ")}): a head's skin ${(inBy * 1000).toFixed(2)} mm inside its outline`);
    }
    return { moved, met, deepest, lines };
  };
  it("a held thing is put out of a head past its skin: your glass and the keys held at 576 places about Vince's leaning head, at none is a head's skin inside the held thing's outline", () => {
    const glass = heldPlaces("glass");
    const keys = heldPlaces("keys");
    console.log(`MEASURED held 20 ticks at 576 places about Vince's leaning head (the three men's heads said leaning):\n  your glass: moved from the hand at ${glass.moved} places; a head's skin inside its outline at ${glass.met}, the deepest ${(glass.deepest * 1000).toFixed(2)} mm\n    ${glass.lines.join("\n    ")}\n  the keys: moved from the hand at ${keys.moved} places; a head's skin inside their outline at ${keys.met}, the deepest ${(keys.deepest * 1000).toFixed(2)} mm\n    ${keys.lines.join("\n    ")}`);
    expect(glass.moved, "your glass: places where it was put out of the hand's place").toBeGreaterThan(0);
    expect(keys.moved, "the keys: places where they were put out of the hand's place").toBeGreaterThan(0);
    expect(glass.met, "your glass: places with a head's skin inside its outline where it is held").toBe(0);
    expect(keys.met, "the keys: places with a head's skin inside their outline where they are held").toBe(0);
  }, 120000);

  // The mark "NOT MET (B2950)" stood on this row until the men's builder's world.men.{Vince, Donnie}.headDrawn
  // (agent/men-headdrawn-on-sal2, 8ff99f92) was merged; struck by the lead's B3410 (Dec 8, 2026), after the mark
  // was read failing on the merge (the body passing).
  it("the night's own world says each man's drawn head (world.men.<man>.headDrawn, a middle, a turn and three half sizes) after its first 200 ticks", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    for (let i = 0; i < 200; i++) n.engine.step(1);
    const men = n.engine.world.men as unknown as Record<string, { headDrawn?: Drawn } | undefined>;
    const said = ["Sal", "Vince", "Donnie"].map((name) => `${name}: ${men[name]?.headDrawn ? `middle (${men[name]!.headDrawn!.p.map((v) => v.toFixed(3)).join(", ")}), half sizes ${men[name]!.headDrawn!.halfM.join(", ")}` : "none"}`);
    console.log(`MEASURED night.first seed 2 at tick 200, the men's drawn heads as the world says them: ${said.join("; ")}`);
    for (const name of ["Sal", "Vince", "Donnie"]) {
      const d = men[name]?.headDrawn;
      expect(d, `${name}: a drawn head`).toBeTruthy();
      expect(d!.p.every(Number.isFinite) && d!.q.every(Number.isFinite) && d!.halfM.every((v) => v > 0), `${name}: its numbers`).toBe(true);
    }
  });
});
