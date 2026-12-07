// WHERE A THING LET GO WOULD COME TO REST, ASKED AHEAD (src/scenes/table/ahead.ts, restOfLetGo).
// The bar: the answer is the place the real table brings the thing to, let go at that place with that speed,
// whether the table lets it fly or takes it by a way; and asking writes nothing.
// The row that began it (the joiner's reading of tests/hands.mouse-reach.test.ts, Dec 6, 2026): the keys let
// go inside the ashtray's outline. Played ahead with `release` and `stepFreeThings` alone the answer was the
// let-go place; the table carries them home.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { GO_WAY_KEYS, HAND, REST_AHEAD, TABLE, dealHands, deckCards, halfOf, kindOf, layAt, release, restOfLetGo, stepFreeThings, system } from "../src/scenes/table";

const clock = clockNumbers(config);
const SEAT_NAMES: SeatName[] = ["Vince", "Sal", "Donnie", "You"];
const cardOfThing = (t: Thing): Card => ({ rank: t.data.rank, suit: t.data.suit }) as Card;
const handsOf = (cards: Card[]): Partial<Record<SeatName, Card[]>> => Object.fromEntries(SEAT_NAMES.map((seat, i) => [seat, cards.slice(i * 5, i * 5 + 5)]));
/** A night with the five cards dealt and lying in every row (as tests/table.letgo.test.ts). */
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  const end = dealHands(world.things, handsOf(deckCards(world.things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
  step(end + 2);
  return { world, step, tick: () => tick };
};
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, q: Quat) => {
  const turned = turn(q, HAND.gripOffset);
  world.hands[side].wrist = { p: [grip[0] - turned[0], grip[1] - turned[1], grip[2] - turned[2]], q };
  world.hands[side].holds = holds;
};
const onAWay = (t: Thing): boolean => t.data.path === true || GO_WAY_KEYS.some((key) => key in t.data);
const mm = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;

const THINGS = ["keys", "roll.You.0", "house_card", "stack.You.0"];
/** Where the grip is when he lets go, [x, z]. */
const PLACES: { at: [number, number]; what: string }[] = [
  { at: [0.27, 0.215], what: "beside the bottle" },
  // The ashtray's place: (-0.152, 0.182) by the lead's B2219 and B2240; it was (-0.163, 0.184) by B1897 (3) and
  // (-0.150, 0.188) before that.
  { at: [-0.152, 0.182], what: "over the ashtray" },
  { at: [0, 0.02], what: "over the pot" },
  { at: [-0.12, -0.22], what: "over the far half of the felt" },
  { at: [0.1, 0.36], what: "over the felt by his row and the house card" },
];
const SPEEDS: { name: string; v: Vec3; over: number }[] = [
  { name: "still, 0.16 m over the felt", v: [0, 0, 0], over: 0.16 },
  { name: "1.1 m/s forward and down, 0.16 m over the felt", v: [0.3, -0.2, -1.0], over: 0.16 },
  { name: "2 m/s flat and forward, 0.03 m over the felt (a stroke)", v: [0.6, 0, -1.9], over: 0.03 },
];

describe("restOfLetGo: where a thing let go would come to rest, played ahead on a copy (src/scenes/table/ahead.ts)", () => {
  it(`${THINGS.length * PLACES.length * SPEEDS.length} let-goes of the keys, the roll, the house card and a stack: the answer is where the real table brings the thing to rest, to 0.01 mm, flown or taken by a way, and asking writes nothing`, () => {
    const n = night();
    const things = n.world.things;
    let flown = 0;
    let byWay = 0;
    let worstMm = 0;
    const lines: string[] = [];
    for (const id of THINGS) {
      const t = things.list.find((g) => g.id === id)!;
      expect(t, id).toBeTruthy();
      for (const place of PLACES) {
        for (const speed of SPEEDS) {
          const what = `${id} let go ${place.what} [${place.at[0]}, ${place.at[1]}], ${speed.name}`;
          const per: Vec3 = [speed.v[0] / clock.tickHz, speed.v[1] / clock.tickHz, speed.v[2] / clock.tickHz];
          const at = (k: number): Vec3 => [place.at[0] - per[0] * (4 - k), TABLE.feltY + speed.over - per[1] * (4 - k), place.at[1] - per[2] * (4 - k)];
          const level: Quat = [0, 0, 0, 1];
          setHand(n.world, "right", at(0), id, level);
          n.step(8);
          expect(t.heldBy, `${what}: it is in his hand`).toBe("right");
          for (let k = 1; k <= 4; k++) {
            setHand(n.world, "right", at(k), id, level);
            n.step();
          }
          // Asked on the tick before the hand opens, of the thing where it is in the hand.
          const from: Vec3 = [t.p[0], t.p[1], t.p[2]];
          const before = JSON.stringify(things);
          const said = restOfLetGo(things, id, from, speed.v, n.tick());
          expect(JSON.stringify(things), `${what}: asking wrote nothing`).toBe(before);
          expect(said, `${what}: an answer`).not.toBeNull();
          expect(said!.atRest, `${what}: the answer is a rest inside ${REST_AHEAD.mostTicks} ticks`).toBe(true);
          // Let go, the hand still moving on that tick; then the hand stays where it is.
          setHand(n.world, "right", at(5), null, level);
          let waySeen = false;
          let quiet = 0;
          let ticks = 0;
          for (; ticks < 900 && quiet < 12; ticks++) {
            n.step();
            if (onAWay(t)) waySeen = true;
            const marked = t.data.letGo === true && t.where === "table";
            quiet = !onAWay(t) && !marked && t.asleep ? quiet + 1 : 0;
          }
          expect(quiet, `${what}: the real thing came to rest`).toBe(12);
          const off = mm(said!.at, t.p);
          worstMm = Math.max(worstMm, off);
          expect(off, `${what}: the answer (${said!.at.map((x) => x.toFixed(4)).join(", ")}) from where it lies (${t.p.map((x) => x.toFixed(4)).join(", ")}), mm`).toBeLessThanOrEqual(0.01);
          expect(said!.where, `${what}: on the table or off it`).toBe(t.where);
          expect(said!.flew, `${what}: flown (true) or taken by a way (false)`).toBe(!waySeen);
          if (said!.flew) flown++;
          else byWay++;
          lines.push(`${what}: ${said!.flew ? "flew" : "by a way"}, ${said!.ticks} ticks, rest (${said!.at[0].toFixed(3)}, ${said!.at[2].toFixed(3)}) ${said!.where}, ${mm(from, said!.at).toFixed(0)} mm from the let-go, answer off ${off.toFixed(4)} mm`);
        }
      }
    }
    console.log(lines.join("\n"));
    console.log(`MEASURED: ${flown + byWay} let-goes: ${flown} flew, ${byWay} were taken by a way; the answer's worst distance from the real rest ${worstMm.toFixed(4)} mm (bar 0.01)`);
    // Both kinds are in the rows, or the bar reads nothing.
    expect(flown, "let-goes that flew").toBeGreaterThanOrEqual(10);
    expect(byWay, "let-goes the table took by a way").toBeGreaterThanOrEqual(10);
  }, 120_000);

  it("the row that began it: the keys let go 28 mm inside the ashtray's outline, their underside level with its top, at a stroke's speed toward (0, 0.06): the answer is their home, 414 mm away, and not flown; played with stepFreeThings alone the answer was the let-go place", () => {
    const n = night();
    const things = n.world.things;
    const keys = things.list.find((g) => g.id === "keys")!;
    const ashtray = things.list.find((g) => g.kind === "ashtray")!;
    // The row is of one let-go as it was MEASURED, at (-0.0671, 0.774, 0.1675) with the ashtray at
    // (-0.150, 0.188), the house card at (0.010, 0.29) and the ranking card at (0, 0.170). The three lie
    // elsewhere now (the lead's B1897, B1899, B1931, B2219 and B2240: (-0.152, 0.182), (0.005, 0.286), (0, 0.161)), and
    // whether these keys fly turns on a millimetre of the ashtray's place (MEASURED with the let-go place kept
    // the same way from the ashtray: sent home with it at (-0.162, 0.184), flown with it at (-0.163, 0.184)).
    // So the three are laid here where they lay when the row was measured.
    layAt(things, ashtray, -0.15, 0.188, ashtray.q);
    const house = things.list.find((g) => g.id === "house_card")!;
    layAt(things, house, 0.01, 0.29, house.q);
    const ranking = things.list.find((g) => g.id === "ranking_card")!;
    layAt(things, ranking, 0, 0.17, ranking.q);
    const from: Vec3 = [-0.0671, 0.774, 0.1675];
    const far = Math.hypot(0 - from[0], 0.06 - from[2]);
    const v: Vec3 = [((0 - from[0]) / far) * 4.5, 0, ((0.06 - from[2]) / far) * 4.5];
    // In his hand, at that place.
    setHand(n.world, "left", from, "keys", [0, 0, 0, 1]);
    n.step(8);
    expect(keys.heldBy).toBe("left");
    const inside = kindOf("ashtray").size[0] / 2 + kindOf("keys").size[0] / 2 - Math.hypot(from[0] - ashtray.p[0], from[2] - ashtray.p[2]);
    expect(inside * 1000, "how far the keys' circle is inside the ashtray's, mm").toBeGreaterThan(25);
    // Their underside is level with the ashtray's top there (the hand carries them 30 mm over the felt, the ashtray is 30 mm tall): let go, they fall inside its outline.
    const overTop = from[1] - kindOf("keys").size[1] / 2 - (ashtray.p[1] + halfOf(ashtray));
    expect(Math.abs(overTop) * 1000, "the keys' underside from the ashtray's top, mm").toBeLessThanOrEqual(0.5);
    const said = restOfLetGo(things, "keys", from, v, n.tick())!;
    expect(said.flew, "not flown").toBe(false);
    expect(said.atRest).toBe(true);
    expect(mm([said.at[0], 0, said.at[2]], [Number(keys.data.homeX), 0, Number(keys.data.homeZ)]), "from their home, mm").toBeLessThanOrEqual(0.01);
    // The old way of asking, on a copy: release, then the free things alone.
    const copy = structuredClone(things);
    const k = copy.list.find((g) => g.id === "keys")!;
    k.p = [from[0], from[1], from[2]];
    release(copy, "keys", v);
    for (let i = 0; i < 600; i++) stepFreeThings(copy, clock, n.tick() + i);
    const old = Math.hypot(k.p[0] - from[0], k.p[2] - from[2]) * 1000;
    expect(old, "the old answer's distance from the let-go place, mm").toBeLessThanOrEqual(1);
    console.log(`MEASURED: the keys' circle ${(inside * 1000).toFixed(1)} mm inside the ashtray's, their underside ${(overTop * 1000).toFixed(2)} mm over its top; restOfLetGo: (${said.at[0].toFixed(3)}, ${said.at[2].toFixed(3)}), ${(Math.hypot(said.at[0] - 0, said.at[2] - 0.06) * 1000).toFixed(1)} mm from (0, 0.06), ${said.ticks} ticks, flew ${said.flew}; with stepFreeThings alone the copy's keys lie ${old.toFixed(1)} mm from the let-go place`);
  });

  it("no such thing, or a thing in no hand: null", () => {
    const n = night();
    expect(restOfLetGo(n.world.things, "no.such.thing", [0, 0.8, 0], [0, 0, 0])).toBeNull();
    expect(restOfLetGo(n.world.things, "keys", [0, 0.8, 0], [0, 0, 0])).toBeNull();
  });
});
