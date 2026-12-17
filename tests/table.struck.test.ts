// A HELD THING STRUCK ON THE RAIL, AND THE LOOSE COIN (the lead's B2817 (6), Dec 7, 2026: "A struck row when
// a held thing meets the rail (thing, speed, place) and the loose coin as a thing."; the word is core's,
// B2860 (3)).
//
// The table's own step in Node. The hand is set as a test sets it (a wrist, what is held): no hands unit is
// stepped, but in the last row, where the hands' unit of this branch is stepped before the table and takes
// the roll itself. The shop's slice is written by hand as the shop's engine writes it (tests/table.made.test.ts).
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { qAxis } from "../src/scenes/table/kinds";
import { readStruck } from "../src/scenes/table/queries";
import { HAND, KNOCK, SEATS, STRUCK, TABLE, gripPointOf, kindOf, lowPointOf, makeThing, system } from "../src/scenes/table";

const clock = clockNumbers();
const hz = clock.tickHz;
const railTop = TABLE.feltY + TABLE.railRise;
/** The middle of the leather on the player's side. */
const RAIL_Z = (TABLE.feltRadius + TABLE.radius) / 2;
const far2 = (ax: number, az: number, bx: number, bz: number) => Math.sqrt((ax - bx) ** 2 + (az - bz) ** 2);
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ tick, h });
      world.shop.gone = [];
      world.shop.made = [];
    }
  };
  /** A bought thing lying at rest on the felt, as a serve leaves it. */
  const lay = (id: string, kind: string, x: number, z: number): Thing =>
    makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id, owner: "You", data: { bought: id, item: kind } });
  return { world, rows, step, lay, tick: () => tick };
};
type Night = ReturnType<typeof night>;
const NO_TURN: Quat = [0, 0, 0, 1];
/** The right hand's grip point at `at`, the hand not turned. */
const handAt = (n: Night, at: Vec3): void => {
  const o = HAND.gripOffset;
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: NO_TURN };
};
/** The right hand takes `t` where the hand is, and it is held from the next step on. */
const take = (n: Night, t: Thing, at: Vec3): void => {
  handAt(n, at);
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = t.id;
  n.step(2);
};
const struck = (n: Night) => n.rows.filter((r) => (r.h.what as string) === "struck");
const knocks = (n: Night) => n.rows.filter((r) => r.h.what === "knock");
/** The held thing's middle goes from `from` to `to` in a straight line at `speed` m/s, then waits `wait` ticks. */
const move = (n: Night, from: Vec3, to: Vec3, speed: number, wait = 0): void => {
  const far = Math.sqrt((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2 + (to[2] - from[2]) ** 2);
  const ticks = Math.max(1, Math.round((far / speed) * hz));
  for (let i = 1; i <= ticks; i++) {
    handAt(n, [from[0] + ((to[0] - from[0]) * i) / ticks, from[1] + ((to[1] - from[1]) * i) / ticks, from[2] + ((to[2] - from[2]) * i) / ticks]);
    n.step(1);
  }
  n.step(wait);
};
/** A roll of quarters in the right hand, level, its middle `over` metres over the rail's top on the player's side. */
const rollOverRail = (over: number) => {
  const n = night();
  n.step(3);
  const roll = n.lay("bought.1", "quarters", 0.2, 0.1);
  n.step(10);
  const half = kindOf("quarters").size[1] / 2;
  const up: Vec3 = [0.1, railTop + half + over, RAIL_Z];
  take(n, roll, up);
  n.step(20);
  return { n, roll, half, up, down: [0.1, railTop + half, RAIL_Z] as Vec3 };
};

describe("a held thing struck on the rail (B2817, 6)", () => {
  it("the third boombox makes no rail hit as the player lifts it and sits back (night.later, seed 1987)", () => {
    // Actual held poses and grip requests. Keep the tiny pitch: rounding it to zero hides the bug.
    const samples: [number, Vec3, Quat, Vec3, Quat, number?][] = [
      [2512, [0.3194116, 0.901, 0.5023359], [1.0000000413476326e-7, 0.39017471613280014, 0, 0.9207408380704524], [0.3085889, 0.834, 0.5044067], [0, 0.3907427, 0, 0.9204998]],
      [2576, [0.099984, 0.901, 0.5554378], [-1.000000099666465e-7, 0.5457522543931925, 0, 0.8379465835151656], [0.0965153, 0.8968776, 0.5557296], [0, 0.5497016, 0, 0.835361], 2552],
      [2596, [0.057251, 0.901, 0.5568963], [1.0000000841614756e-7, 0.5917055497988081, 0, 0.8061541678471187], [0.0569914, 0.8968776, 0.5569007], [0, 0.5919722, 0, 0.8059584], 2576],
    ];
    for (const [tick, p, q, next, turn, previous] of samples) {
      const n = night();
      const box = n.lay("bought.3", "boombox", p[0], p[2]);
      box.p = p;
      box.q = q;
      box.heldBy = "right";
      box.data.atRail = false;
      if (previous !== undefined) box.data.struckAt = previous;
      const hit = readStruck(n.world.things, box.id, { p: next, q: turn }, tick, hz, 10, false);
      expect.soft(hit, "tick " + tick).toBeNull();
      expect(box.data.atRail).toBe(true);
      expect.soft(box.data.struckAt).toBe(previous);
    }
  });

  // B9748. The boombox's bottom switches from an edge to the middle and back on a tiny change
  // of tilt. The point that meets the leather has not travelled the distance BETWEEN those points.
  it("levelling the boombox beside the rail does not count the change of supporting edge as a blow", () => {
    const y = railTop + kindOf("boombox").size[1] / 2 - 0.004;
    const half = kindOf("boombox").size[2] / 2;
    for (const sign of [-1, 1]) {
      const tilt = qAxis([1, 0, 0], sign * 1e-6);
      for (const [before, after, z] of [[tilt, NO_TURN, RAIL_Z], [NO_TURN, tilt, RAIL_Z - sign * half]] as const) {
        const n = night();
        const box = n.lay("bought.3", "boombox", 0, z);
        box.p = [0, y, z];
        box.q = before;
        box.heldBy = "right";
        const hit = readStruck(n.world.things, box.id, { p: [...box.p], q: after }, 2577, hz, 10, false);
        expect(box.data.atRail).toBe(true);
        expect(hit).toBeNull();
        expect(box.data.struckAt).toBeUndefined();
        expect(n.world.things.happened.some(h => h.what === "struck")).toBe(false);
      }
    }
  });

  it("a real side hit as the box levels measures the speed of the point meeting the leather", () => {
    const y = railTop + kindOf("boombox").size[1] / 2 - 0.004;
    for (const sign of [-1, 1]) {
      const edge = sign === 1 ? TABLE.feltRadius : TABLE.radius;
      const n = night();
      const box = n.lay("bought.3", "boombox", 0, edge);
      box.p = [0, y, edge - sign * 0.01];
      box.q = qAxis([1, 0, 0], -sign * 1e-6);
      box.heldBy = "right";
      const grip = { p: [0, y, edge + sign * 0.01] as Vec3, q: NO_TURN };
      const hit = readStruck(n.world.things, box.id, grip, 2577, hz, 10, false);
      expect(hit?.speed).toBeCloseTo(hz * 0.02, 4);
      expect(hit?.on).toBe("rail");
      expect(readStruck(n.world.things, box.id, grip, 2578, hz, 10, false)).toBeNull();
      expect(n.world.things.happened.filter(h => h.what === "struck")).toHaveLength(1);
    }
  });

  it("a roll of quarters brought down on the rail at 0.6, 1, 2 and 4 m/s: one struck row each, naming the roll, on the rail, its speed the hand's own, its place the roll's lowest point on the rail's top; nothing else writes one", () => {
    const lines: string[] = [];
    for (const speed of [0.6, 1, 2, 4]) {
      const { n, roll, up, down } = rollOverRail(0.2);
      expect(struck(n).length, "struck rows before it comes down").toBe(0);
      move(n, up, down, speed, 30);
      const rows = struck(n);
      expect(rows.length, `struck rows at ${speed} m/s`).toBe(1);
      const h = rows[0]!.h;
      const low = lowPointOf(kindOf("quarters"), roll.p, roll.q);
      const off = far2(h.at[0], h.at[2], low[0], low[2]);
      lines.push(`${speed} m/s: 1 row, id ${h.id}, on ${h.on}, speed ${h.speed.toFixed(3)}, at (${h.at.map((v) => v.toFixed(3)).join(", ")}), ${(off * 1000).toFixed(1)} mm from the roll's lowest point as it lies after, ${((h.at[1] - railTop) * 1000).toFixed(1)} mm off the rail's top`);
      expect(h.id).toBe("bought.1");
      expect(h.on).toBe("rail");
      expect(Math.abs(h.speed - speed), "the row's speed against the hand's").toBeLessThan(0.05 * speed);
      expect(h.at[1]).toBe(railTop);
      expect(off, "the row's place from the roll's lowest point, metres").toBeLessThan(0.005);
      const d = Math.sqrt(h.at[0] ** 2 + h.at[2] ** 2);
      expect(d > TABLE.feltRadius && d <= TABLE.radius, "the place is on the leather").toBe(true);
      expect(knocks(n).length, "knock rows from the hand that holds it").toBe(0);
    }
    console.log(`MEASURED a held roll of quarters brought down 0.2 m onto the rail (rail top ${railTop.toFixed(3)} m, least speed ${STRUCK.minSpeed} m/s, near ${STRUCK.nearM} m):\n  ${lines.join("\n  ")}`);
  });

  it("no row: laid on the rail at 0.3 m/s; brought down on the felt at 2 m/s; carried level 0.2 m over the rail at 2 m/s; carried level across the rail 10 mm over its top at 2 m/s; an empty hand brought down on the rail (a knock, no struck row)", () => {
    const counts: string[] = [];
    {
      const { n, up, down } = rollOverRail(0.2);
      move(n, up, down, 0.3, 30);
      counts.push(`laid at 0.3 m/s: ${struck(n).length}`);
      expect(struck(n).length, "laid at 0.3 m/s").toBe(0);
    }
    {
      const { n, half } = rollOverRail(0.2);
      const from: Vec3 = [0.1, TABLE.feltY + half + 0.2, 0.3];
      move(n, [0.1, railTop + half + 0.2, RAIL_Z], from, 1, 5);
      move(n, from, [0.1, TABLE.feltY + half, 0.3], 2, 30);
      counts.push(`on the felt at 2 m/s: ${struck(n).length}`);
      expect(struck(n).length, "brought down on the felt").toBe(0);
    }
    {
      const { n, up } = rollOverRail(0.2);
      move(n, up, [-0.2, up[1], RAIL_Z - 0.01], 2, 30);
      counts.push(`level 0.2 m over the rail: ${struck(n).length}`);
      expect(struck(n).length, "carried level over the rail").toBe(0);
    }
    {
      const { n, half } = rollOverRail(0.2);
      const y = railTop + half + 0.01;
      const from: Vec3 = [0.1, y + 0.19, 0.3];
      move(n, [0.1, railTop + half + 0.2, RAIL_Z], from, 1, 5);
      // down over the felt to 10 mm over the rail's top (22 mm over the felt), slowly, then out across the rail
      move(n, from, [0.1, y, 0.3], 0.3, 5);
      move(n, [0.1, y, 0.3], [0.1, y, 0.75], 2, 30);
      counts.push(`level across the rail 10 mm over its top: ${struck(n).length}`);
      expect(struck(n).length, "carried level across the rail, 10 mm over it").toBe(0);
    }
    {
      const n = night();
      n.step(13);
      const up: Vec3 = [0.1, railTop + 0.2, RAIL_Z];
      handAt(n, up);
      n.step(20);
      move(n, up, [0.1, railTop + 0.005, RAIL_Z], 2, 30);
      counts.push(`an empty hand at 2 m/s: ${struck(n).length} struck, ${knocks(n).length} knock`);
      expect(struck(n).length, "an empty hand").toBe(0);
      expect(knocks(n).length, "the empty hand's knock").toBe(1);
    }
    console.log(`MEASURED struck rows where none is due: ${counts.join("; ")}.`);
  });

  it("one strike is one row: held down on the rail 120 ticks after it struck, 1 row; lifted 0.2 m and brought down three times, 3 rows, each on its own tick; the tick the roll is taken off the rail writes none", () => {
    const { n, up, down } = rollOverRail(0.2);
    move(n, up, down, 2, 120);
    expect(struck(n).length, "rows after it is held down 120 ticks").toBe(1);
    for (let i = 0; i < 2; i++) {
      move(n, down, up, 1, 20);
      move(n, up, down, 2, 20);
    }
    const ticks = struck(n).map((r) => r.tick);
    console.log(`MEASURED three strikes of one roll: ${struck(n).length} rows, on ticks ${ticks.join(", ")}; speeds ${struck(n).map((r) => r.h.speed.toFixed(2)).join(", ")} m/s.`);
    expect(struck(n).length).toBe(3);
    expect(new Set(ticks).size).toBe(3);
    // let go on the rail, then taken again there, low: the taking is no strike
    n.world.hands.right.holds = null;
    n.world.hands.right.pinch = 0;
    n.step(60);
    const before = struck(n).length;
    const roll = n.world.things.list.find((t) => t.id === "bought.1")!;
    take(n, roll, [roll.p[0], roll.p[1], roll.p[2]]);
    n.step(20);
    expect(struck(n).length - before, "rows from taking it off the rail").toBe(0);
  });

  it("into the rail's inner face: a roll held 4 mm over the felt and carried out toward the player at 1 m/s meets the leather: one row, its speed the outward speed, its place on the leather", () => {
    const { n, half } = rollOverRail(0.2);
    const y = TABLE.feltY + half + 0.004;
    const from: Vec3 = [0.1, y + 0.2, 0.3];
    move(n, [0.1, railTop + half + 0.2, RAIL_Z], from, 1, 5);
    move(n, from, [0.1, y, 0.3], 0.3, 5);
    expect(struck(n).length, "rows while it is over the felt").toBe(0);
    move(n, [0.1, y, 0.3], [0.1, y, 0.56], 1, 30);
    const rows = struck(n);
    console.log(`MEASURED a roll carried out over the felt at 1 m/s, 4 mm over it, into the rail's inner face: ${rows.length} rows${rows[0] ? `, speed ${rows[0].h.speed.toFixed(3)} m/s, at (${rows[0].h.at.map((v) => v.toFixed(3)).join(", ")}), on ${rows[0].h.on}` : ""}.`);
    expect(rows.length).toBe(1);
    expect(rows[0]!.h.on).toBe("rail");
    expect(Math.abs(rows[0]!.h.speed - 1), "the outward speed").toBeLessThan(0.1);
  });

  it("other held things: a bought beer, a lighter, a glass and a boombox brought down on the rail at 1.5 m/s each write one row naming themselves; a card in the hand writes none", () => {
    const lines: string[] = [];
    for (const kind of ["beer_bottle", "lighter", "glass", "boombox"]) {
      const n = night();
      n.step(3);
      const t = n.lay("bought.1", kind, 0.2, 0.1);
      n.step(10);
      const half = kindOf(kind).size[1] / 2;
      const up: Vec3 = [0.1, railTop + half + 0.25, RAIL_Z];
      take(n, t, up);
      n.step(20);
      move(n, up, [0.1, railTop + half, RAIL_Z], 1.5, 30);
      const rows = struck(n);
      lines.push(`${kind}: ${rows.length} row${rows[0] ? `, speed ${rows[0].h.speed.toFixed(2)}, at (${rows[0].h.at.map((v) => v.toFixed(3)).join(", ")})` : ""}`);
      expect(rows.length, kind).toBe(1);
      expect(rows[0]!.h.id).toBe("bought.1");
      expect(Math.abs(rows[0]!.h.speed - 1.5)).toBeLessThan(0.1);
    }
    {
      const n = night();
      n.step(13);
      const card = makeThing(n.world.things, "card", [0.2, TABLE.feltY + 0.001, 0.1], { id: "card.test", owner: "You", data: { index: 0, seat: "You" } });
      n.step(10);
      const up: Vec3 = [0.1, railTop + 0.25, RAIL_Z];
      take(n, card, up);
      n.step(20);
      move(n, up, [0.1, railTop + 0.01, RAIL_Z], 1.5, 30);
      lines.push(`a card: ${struck(n).length} rows`);
      expect(struck(n).length, "a card").toBe(0);
    }
    console.log(`MEASURED other held things brought down on the rail at 1.5 m/s:\n  ${lines.join("\n  ")}`);
  });

  it("the loose coin is a thing: a roll struck on the rail and cracked (the shop's made row, written as the shop writes it) leaves nine quarters; one is taken by the hand, held 30 ticks, struck on the rail itself (a row naming the coin), thrown at Vince at 5 m/s and writes a hit row on Vince and a landed row", () => {
    const { n, up, down } = rollOverRail(0.2);
    move(n, up, down, 2, 2);
    expect(struck(n).length).toBe(1);
    n.world.shop.made = [{ id: "made.1", kind: "quarter", count: 9, from: "bought.1" }];
    n.world.shop.gone = ["bought.1"];
    n.world.hands.right.holds = null;
    n.world.hands.right.pinch = 0;
    n.step(1);
    const coins = n.world.things.list.filter((t) => t.data?.made === "made.1");
    expect(coins.length, "quarters made").toBe(9);
    expect(coins.every((t) => t.kind === "quarter" && t.owner === "You" && t.where !== "away")).toBe(true);
    handAt(n, [0.1, railTop + 0.3, RAIL_Z]);
    n.step(180);
    const coin = coins[0]!;
    const lay: Vec3 = [coin.p[0], coin.p[1], coin.p[2]];
    const where = coins.map((t) => t.where).join(",");
    take(n, coin, [lay[0], lay[1] + 0.2, lay[2]]);
    n.step(30);
    expect(coin.heldBy, "the coin is in the hand").toBe("right");
    const heldAt: Vec3 = [0.1, railTop + 0.2, RAIL_Z];
    move(n, [lay[0], lay[1] + 0.2, lay[2]], heldAt, 1, 5);
    const before = struck(n).length;
    move(n, heldAt, [0.1, railTop + kindOf("quarter").size[1] / 2, RAIL_Z], 1.5, 10);
    const coinRows = struck(n).slice(before);
    expect(coinRows.length, "struck rows of the coin").toBe(1);
    expect(coinRows[0]!.h.id).toBe(coin.id);
    // up to 0.35 m over the felt at (0.3, 0.3), then thrown at Vince's seat at 5 m/s, level
    const from: Vec3 = [0.3, TABLE.feltY + 0.35, 0.3];
    move(n, [0.1, railTop + kindOf("quarter").size[1] / 2, RAIL_Z], from, 1, 10);
    const to = SEATS.Vince.at;
    const way = Math.sqrt((to[0] - from[0]) ** 2 + (to[1] - from[2]) ** 2);
    const u: Vec3 = [(to[0] - from[0]) / way, 0, (to[1] - from[2]) / way];
    const at0 = n.rows.length;
    for (let i = 1; i <= 6; i++) {
      handAt(n, [from[0] + (u[0] * 5 * i) / hz, from[1], from[2] + (u[2] * 5 * i) / hz]);
      n.step(1);
    }
    // the hand opens while it still moves: what it lets go leaves with the mean of its last ticks (HAND.throwTicks)
    handAt(n, [from[0] + (u[0] * 5 * 7) / hz, from[1], from[2] + (u[2] * 5 * 7) / hz]);
    n.world.hands.right.holds = null;
    n.world.hands.right.pinch = 0;
    n.step(1);
    const v0 = Math.sqrt(coin.v[0] ** 2 + coin.v[1] ** 2 + coin.v[2] ** 2);
    n.step(240);
    const after = n.rows.slice(at0).filter((r) => r.h.id === coin.id);
    const hit = after.find((r) => r.h.what === "hit" && r.h.on === "Vince");
    const landed = after.filter((r) => r.h.what === "landed");
    console.log(
      `MEASURED the loose coin: 9 quarters made (where after 180 ticks: ${where}); ${coin.id} taken, struck on the rail at ${coinRows[0]!.h.speed.toFixed(2)} m/s; let go at ${v0.toFixed(2)} m/s toward Vince: ` +
        `rows ${after.map((r) => `${r.h.what} on ${r.h.on} ${r.h.speed.toFixed(2)} (tick +${r.tick - n.rows[at0]!.tick})`).join("; ")}; at rest ${coin.where} at (${coin.p.map((v) => v.toFixed(2)).join(", ")}).`,
    );
    expect(Math.abs(v0 - 5), "the speed it left the hand with").toBeLessThan(0.3);
    expect(hit, "a hit row on Vince").toBeTruthy();
    expect(landed.length, "landed rows").toBeGreaterThanOrEqual(1);
  });
  it("with the hands' unit stepped before the table: the right hand closes on a roll of quarters lying on the felt (a pinch, a fist), has it from the closing tick, carries it over the rail and brings it down at 0.6, 1, 2 and 4 m/s: one struck row each, naming the roll, on the rail, its speed the hand's to within 0.05 m/s; the roll is still in the hand", () => {
    const lines: string[] = [];
    const half = kindOf("quarters").size[1] / 2;
    const lay: Vec3 = [0.1, TABLE.feltY + half, 0.3];
    const over: Vec3 = [0.1, railTop + half + 0.25, RAIL_Z];
    const down: Vec3 = [0.1, railTop + half - 0.02, RAIL_Z];
    for (const mode of ["pinch", "fist"] as const) {
      for (const speed of [0.6, 1, 2, 4]) {
        const world: World = emptyWorld(config, config.seed);
        const ctx: Ctx = { config, random: createRandom(config.seed), clock };
        const hands = handsSystem(tablePort);
        hands.init?.(world, ctx);
        system.init?.(world, ctx);
        let wrist: Vec3 = [0.3, 1.1, 0.75];
        let roll: Thing | null = null;
        let heldFrom = -1;
        let leastOver = Infinity;
        const rows: { tick: number; on: string; speed: number; at: Vec3 }[] = [];
        for (let tick = 0; tick < 400; tick++) {
          world.tick = tick;
          if (tick === 3) roll = makeThing(world.things, "quarters", lay, { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "quarters" } });
          const inputs = stillInputs(tick, config);
          // The wrist the headset would hand in: to the roll, closed at tick 100, up over the rail, then down at `speed`.
          const gp = gripPointOf({ p: wrist, q: NO_TURN });
          let want: Vec3 = gp;
          let pace = 0.6;
          if (tick >= 10 && tick < 100) want = [lay[0], lay[1] + 0.01, lay[2]];
          else if (tick >= 130 && tick < 260) want = over;
          else if (tick >= 260) {
            want = down;
            pace = speed;
          }
          const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
          const k = Math.min(1, pace / hz / Math.max(Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 1e-9));
          wrist = [wrist[0] + d[0] * k, wrist[1] + d[1] * k, wrist[2] + d[2] * k];
          const closed = tick >= 100;
          inputs.hands.right = { tracked: true, wrist: { p: wrist, q: NO_TURN }, pinch: closed && mode === "pinch" ? 1 : 0, curl: closed && mode === "fist" ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
          hands.step(world, inputs, tick, ctx);
          system.step(world, inputs, tick, ctx);
          if (heldFrom < 0 && world.hands.right.holds === "bought.1") heldFrom = tick;
          if (roll && tick >= 260) leastOver = Math.min(leastOver, lowPointOf(kindOf("quarters"), roll.p, roll.q)[1] - railTop);
          for (const h of world.things.happened) if ((h.what as string) === "struck") rows.push({ tick, on: h.on, speed: h.speed, at: h.at });
        }
        lines.push(`${mode}, ${speed} m/s: held from tick ${heldFrom}; ${rows.map((r) => `struck on ${r.on} ${r.speed.toFixed(2)} m/s at tick ${r.tick}`).join("; ") || "no row"}; its low point came to ${(leastOver * 1000).toFixed(1)} mm over the rail's top; in the hand at the end: ${String(world.hands.right.holds)}`);
        expect(heldFrom, `${mode}, ${speed}: the tick the hand had the roll`).toBe(100);
        expect(rows.length, `${mode}, ${speed}: struck rows`).toBe(1);
        expect(rows[0].on).toBe("rail");
        expect(Math.abs(rows[0].speed - speed), `${mode}, ${speed}: the row's speed against the hand's`).toBeLessThan(0.05);
        expect(rows[0].tick).toBeGreaterThanOrEqual(260);
        expect(world.hands.right.holds, `${mode}, ${speed}: still in the hand`).toBe("bought.1");
      }
    }
    console.log(`MEASURED with the hands' unit stepped, a roll of quarters taken off the felt and brought down on the rail:\n  ${lines.join("\n  ")}`);
  });
  // A bought beer (the list's "a bought beer taken by the hands' unit and struck": no row of the table's held
  // it). The roll's row above with one difference in the way: the open hand comes DOWN on the standing bottle
  // from 0.25 m over it and closes there. Led level to its middle the open hand pushes the bottle before it
  // closes (MEASURED, tools/table-scratch/bowl-seat/print-beer.txt); that way is not this row's.
  it("with the hands' unit stepped before the table: the right hand comes down over a bought beer standing on the felt, closes on it (a pinch, a fist), has it from the closing tick, carries it over the rail and brings it down at 0.6, 1, 2 and 4 m/s: one struck row each, naming the beer, on the rail, its speed the hand's to within 0.05 m/s; the beer is still in the hand and stands", () => {
    const lines: string[] = [];
    const kind = "beer_bottle";
    const half = kindOf(kind).size[1] / 2;
    const lay: Vec3 = [0.1, TABLE.feltY + half, 0.3];
    const aim: Vec3 = [lay[0], lay[1] + 0.01, lay[2]];
    const above: Vec3 = [aim[0], aim[1] + 0.25, aim[2]];
    const over: Vec3 = [0.1, railTop + half + 0.25, RAIL_Z];
    const down: Vec3 = [0.1, railTop + half - 0.02, RAIL_Z];
    for (const mode of ["pinch", "fist"] as const) {
      for (const speed of [0.6, 1, 2, 4]) {
        const world: World = emptyWorld(config, config.seed);
        const ctx: Ctx = { config, random: createRandom(config.seed), clock };
        const hands = handsSystem(tablePort);
        hands.init?.(world, ctx);
        system.init?.(world, ctx);
        let wrist: Vec3 = [0.3, 1.1, 0.75];
        let beer: Thing | null = null;
        let heldFrom = -1;
        let leastOver = Infinity;
        let leastUp = 1;
        let movedBefore = 0;
        const rows: { tick: number; id: string; on: string; speed: number }[] = [];
        for (let tick = 0; tick < 520; tick++) {
          world.tick = tick;
          if (tick === 3) beer = makeThing(world.things, kind, lay, { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "beer" } });
          const inputs = stillInputs(tick, config);
          // The wrist the headset would hand in: over the beer, down on it, closed at tick 200, up over the rail, then down at `speed`.
          const gp = gripPointOf({ p: wrist, q: NO_TURN });
          let want: Vec3 = gp;
          let pace = 0.6;
          if (tick >= 10 && tick < 110) want = above;
          else if (tick >= 110 && tick < 200) want = aim;
          else if (tick >= 230 && tick < 380) want = over;
          else if (tick >= 380) {
            want = down;
            pace = speed;
          }
          const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
          const k = Math.min(1, pace / hz / Math.max(Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 1e-9));
          wrist = [wrist[0] + d[0] * k, wrist[1] + d[1] * k, wrist[2] + d[2] * k];
          const closed = tick >= 200;
          inputs.hands.right = { tracked: true, wrist: { p: wrist, q: NO_TURN }, pinch: closed && mode === "pinch" ? 1 : 0, curl: closed && mode === "fist" ? [0.9, 0.9, 0.9, 0.9, 0.9] : [0, 0, 0, 0, 0], joints: null };
          hands.step(world, inputs, tick, ctx);
          system.step(world, inputs, tick, ctx);
          if (heldFrom < 0 && world.hands.right.holds === "bought.1") heldFrom = tick;
          if (beer && tick < 200) movedBefore = Math.max(movedBefore, far2(beer.p[0], beer.p[2], lay[0], lay[2]));
          if (beer && tick >= 380) {
            leastOver = Math.min(leastOver, lowPointOf(kindOf(kind), beer.p, beer.q)[1] - railTop);
            leastUp = Math.min(leastUp, 1 - 2 * (beer.q[0] ** 2 + beer.q[2] ** 2));
          }
          for (const h of world.things.happened) if ((h.what as string) === "struck") rows.push({ tick, id: h.id, on: h.on, speed: h.speed });
        }
        lines.push(`${mode}, ${speed} m/s: moved ${(movedBefore * 1000).toFixed(1)} mm before the hand closed; held from tick ${heldFrom}; ${rows.map((r) => `struck ${r.id} on ${r.on} ${r.speed.toFixed(2)} m/s at tick ${r.tick}`).join("; ") || "no row"}; its low point came to ${(leastOver * 1000).toFixed(1)} mm over the rail's top; least upright ${leastUp.toFixed(3)}; in the hand at the end: ${String(world.hands.right.holds)}`);
        expect(heldFrom, `${mode}, ${speed}: the tick the hand had the beer`).toBe(200);
        expect(rows.length, `${mode}, ${speed}: struck rows`).toBe(1);
        expect(rows[0].id, `${mode}, ${speed}: the thing the row names`).toBe("bought.1");
        expect(rows[0].on).toBe("rail");
        expect(Math.abs(rows[0].speed - speed), `${mode}, ${speed}: the row's speed against the hand's`).toBeLessThan(0.05);
        expect(rows[0].tick).toBeGreaterThanOrEqual(380);
        expect(world.hands.right.holds, `${mode}, ${speed}: still in the hand`).toBe("bought.1");
        expect(leastUp, `${mode}, ${speed}: it stands in the hand`).toBeGreaterThan(0.99);
      }
    }
    console.log(`MEASURED with the hands' unit stepped, a bought beer taken off the felt from over it and brought down on the rail:\n  ${lines.join("\n  ")}`);
  });
});
void KNOCK;
