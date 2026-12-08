// B2090 (3): what the hands' port to the table throws away on a night's ticks.
//
// THE READING THAT ASKED FOR IT (the page's builder, 8:55 PM MT, Dec 6, 2026): of 701.14 MB made over 7,200 ticks of
// night.first seed 2, 89.37 MB were made under src/hands/table-port.ts. This row, on the file as it stood at
// 19f46519: 90.14 and 89.05 MB in two reads (13,127 and 12,968 bytes a tick). On the file as it stands: 2.85 to
// 3.09 MB in six reads (415 to 450 bytes a tick).
//
// HOW IT COUNTS: the page's harness. V8's sampling heap profiler is started with what both collectors take away
// counted in, the night is stepped, and every sample is laid to the innermost frame that stands in a file of src/.
// What is laid to src/hands/table-port.ts is therefore what its own lines made and what the engine's built-ins made
// when called from them. A function of the table's that the engine has folded into one of the port's is counted
// with the port's (the profiler names the function that holds the folded code): MEASURED with folding turned off
// (node --no-turbo-inlining --max-inlined-bytecode-size=0), a build before the last that read 15.3 MB here read
// 3.19 MB, the rest being the table's question of the line, asked then for every thing of his on every tick.
//
// HOW IT COMPARES: the port's answers as they were made before this row (commit 19f46519) are written out below
// from the table's own names, and each answer is held against them, value for value (node's isDeepStrictEqual):
// on every tick of two nights, and with each thing of his set down by hand at 25 places in 5 states, since no card
// of his lies asleep past his line on any of those ticks.
import inspector from "node:inspector";
import { isDeepStrictEqual } from "node:util";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { HandSide, Thing, Vec3, World } from "../src/core/world";
import type {
  PastTheLine,
  PlayerCard,
  Solid,
  TableLayout,
} from "../src/hands/port";
import { realTablePort } from "../src/hands/table-port";
import {
  LINE,
  ROOM,
  SEATS,
  TABLE,
  cardsOf,
  eyesOf,
  faceOf,
  isMoney,
  isPastLineOf,
  moneyOf,
  spotOf,
  stacksWorth,
} from "../src/scenes/table";
import { DONNIE } from "../src/scenes/donnie/character";
import salPlaces from "../src/scenes/sal/built/places.json";
import { sizesOf } from "../src/scenes/sal/puppet/pose";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

// ---- the answers as they were made at 19f46519 ----
const side = (t: Thing): HandSide | null =>
  t.heldBy === "left" || t.heldBy === "right" ? t.heldBy : null;
const mine = (t: Thing) =>
  t.kind === "card" &&
  t.data.seat === "You" &&
  spotOf(t) !== "deck" &&
  spotOf(t) !== "discards";
const playersCards = (world: Readonly<World>) =>
  cardsOf(world.things)
    .filter(mine)
    .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
const flat = (p: Vec3): [number, number] => [p[0], p[2]];
const lies = (t: Thing) =>
  t.where === "table" && t.heldBy === null && !t.data.path;
const cardOf = (t: Thing): PlayerCard => ({
  id: t.id,
  place: Number(t.data.slot),
  faceUp: t.data.faceUp === true,
  faceNormal: faceOf(t),
  heldBy: side(t),
  inFan: spotOf(t) === "fan" || spotOf(t) === "row",
  onFelt: lies(t),
  pastLine: isPastLineOf("You", flat(t.p)),
  atRest: t.asleep && !t.data.path,
});
/** The long way's own memory of each world's heads: the tick of the last call and each man's head as last read (the gate, below). */
const headsSeen = new WeakMap<object, { tick: number; last: Partial<Record<string, Solid>> }>();
const was = {
  layout: (): TableLayout => ({
    feltY: TABLE.feltY,
    tableRadius: TABLE.radius,
    lineRadius: LINE.radius,
    feltRadius: TABLE.feltRadius,
    railRise: TABLE.railRise,
    menEyes: {
      Sal: eyesOf("Sal"),
      Vince: eyesOf("Vince"),
      Donnie: eyesOf("Donnie"),
    },
  }),
  pastTheLine: (world: Readonly<World>): PastTheLine => ({
    money: moneyOf(world.things, "You")
      .filter((t) => lies(t) && t.asleep && isPastLineOf("You", flat(t.p)))
      .map((t) => ({ id: t.id, units: stacksWorth(t) })),
    cards: playersCards(world)
      .map(cardOf)
      .filter((c) => c.onFelt && c.pastLine && c.atRest && c.heldBy === null),
    keys: world.things.list.some(
      (t) =>
        t.kind === "keys" &&
        lies(t) &&
        t.asleep &&
        isPastLineOf("You", flat(t.p)),
    ),
  }),
  playerMoney: (world: Readonly<World>) =>
    moneyOf(world.things, "You")
      .filter((t) => lies(t) && t.asleep)
      .map((t) => ({
        id: t.id,
        units: stacksWorth(t),
        pastLine: isPastLineOf("You", flat(t.p)),
        p: t.p,
      })),
  playerCards: (world: Readonly<World>) => playersCards(world).map(cardOf),
  keysOverLine: (world: Readonly<World>) =>
    world.things.list.some(
      (t) =>
        t.kind === "keys" &&
        t.heldBy === null &&
        t.where !== "away" &&
        t.where !== "man" &&
        isPastLineOf("You", flat(t.p)),
    ),
  playerThingsBusy: (
    world: Readonly<World>,
    what: "money" | "cards" | "keys",
  ) =>
    world.things.list.some((t) => {
      const is =
        what === "money"
          ? isMoney(t) && t.owner === "You"
          : what === "cards"
            ? mine(t)
            : t.kind === "keys";
      if (!is) return false;
      if (
        t.heldBy === "left" ||
        t.heldBy === "right" ||
        t.where === "air" ||
        t.data.path === true
      )
        return true;
      if (t.where === "table" && !t.asleep) {
        const moving =
          Math.hypot(t.v[0], t.v[1], t.v[2]) > 1e-4 ||
          Math.hypot(t.w[0], t.w[1], t.w[2]) > 1e-3;
        return (
          moving ||
          Number(t.data.rest ?? 0) < 1 ||
          isPastLineOf("You", flat(t.p))
        );
      }
      return false;
    }),
  // THE HEAD'S BALL (the lead's B2867, Dec 7, 2026): not as at 19f46519 (a ball r 0.13 at the layout's eyes) but
  // as ruled, written out from the men's own names: at world.men.<man>.headDrawn when his row carries it, else
  // at world.men.<man>.head, the layout's eyes for a man with no row, with the radius of his head (Sal's built head's half width; Vince's and Donnie's the men's own head
  // radius, a stand-in). The body's ball and the walls are as at 19f46519.
  // THE GATE (the lead's B3099, Dec 7, 2026): a man's row is read only on a call on which one of the two wrists, as
  // it stands in the world, is within 0.6 m of his eyes of the layout; on any other call his head's solid is the
  // one of the last call that read it in this world (a world not seen before, or seen at a later tick, begins with
  // the ball of his radius at the layout's eyes). Written out here from the ruling's own words.
  // HIS POST (the lead's B3584 (2), Dec 8, 2026: the held fan is kept out of the table's post): after the walls, one
  // post a man as the table has him under his shoulders, written out from the table's own names: about his seat's
  // place (SEATS.<man>.at) with SEATS.<man>.solidRadius, up to his head's lower end, which is his head's solid's
  // middle less its radius (a ball) or less what its half sizes turned by q reach down (an ellipsoid).
  solids: (world: Readonly<World>): Solid[] => withPosts([
    ...(["Sal", "Vince", "Donnie"] as const).flatMap((name): Solid[] => {
      const e = eyesOf(name);
      let seen = headsSeen.get(world);
      if (!seen || world.tick < seen.tick) headsSeen.set(world, (seen = { tick: world.tick, last: {} }));
      seen.tick = world.tick;
      const body: Solid = { kind: "ball", name: `${name}.body`, c: [e[0], e[1] - 0.35, e[2]], r: 0.22 };
      const within = (["left", "right"] as const).some((side) => {
        const w = world.hands[side].wrist.p;
        return Math.hypot(w[0] - e[0], w[1] - e[1], w[2] - e[2]) <= 0.6;
      });
      if (!within) {
        const last =
          seen.last[name] ??
          ({ kind: "ball", name: `${name}.head`, c: [e[0], e[1], e[2]], r: name === "Sal" ? salPlaces.head.halfSize[0]! : sizesOf(name === "Vince" ? VINCE : DONNIE).head } as Solid);
        return [structuredClone(last), body];
      }
      // (B2942, B2948: world.men.<man>.headDrawn { p, q, halfM } by that name when the man's row carries it, an
      // ellipsoid, radiusM beside them as the least half size; p and radiusM alone, a ball.)
      // (B2972, 2: headDrawn.next { p, q }, where it is written and finite, is the head one tick on and is read in
      // their place.)
      type Made = { p: [number, number, number]; q?: [number, number, number, number]; halfM?: [number, number, number]; radiusM: number; next?: { p: [number, number, number]; q?: [number, number, number, number] } };
      const made = (world.men[name] as unknown as { headDrawn?: Made } | undefined)?.headDrawn;
      const at = made && made.p.every((v) => Number.isFinite(v)) ? made : undefined;
      const egg = at && at.q && at.halfM && at.q.every((v) => Number.isFinite(v)) && at.halfM.every((v) => Number.isFinite(v) && v > 0) ? at : undefined;
      const drawn = egg ?? (at && Number.isFinite(at.radiusM) && at.radiusM > 0 ? at : undefined);
      const next = drawn?.next && drawn.next.p.every((v) => Number.isFinite(v)) ? drawn.next : undefined;
      const h = next?.p ?? drawn?.p ?? world.men[name]?.head ?? e;
      const r = egg ? Math.min(...egg.halfM!) : (drawn?.radiusM ?? (name === "Sal" ? salPlaces.head.halfSize[0]! : sizesOf(name === "Vince" ? VINCE : DONNIE).head));
      const eq = egg ? (next?.q && next.q.every((v) => Number.isFinite(v)) ? next.q : egg.q!) : undefined;
      const ql = eq ? Math.hypot(...eq) : 1;
      const turned: { q?: [number, number, number, number]; half?: [number, number, number] } = egg
        ? { q: ql > 1e-9 ? [eq![0] / ql, eq![1] / ql, eq![2] / ql, eq![3] / ql] : [0, 0, 0, 1], half: [egg.halfM![0], egg.halfM![1], egg.halfM![2]] }
        : {};
      const head: Solid = { kind: "ball", name: `${name}.head`, c: [h[0], h[1], h[2]], r, ...turned };
      seen.last[name] = structuredClone(head);
      return [head, body];
    }),
    {
      kind: "room",
      name: "walls",
      min: [ROOM.x0, 0, ROOM.z0],
      max: [ROOM.x1, ROOM.ceiling, ROOM.z1],
    },
  ]),
};

function withPosts(solids: Solid[]): Solid[] {
  return [
    ...solids,
    ...(["Sal", "Vince", "Donnie"] as const).map((name, i): Solid => {
      const head = solids[2 * i]!;
      if (head.kind !== "ball") throw new Error(`${name}: his head's solid is not a ball`);
      let down = head.r;
      if (head.q && head.half) {
        const [x, y, z, w] = head.q;
        down = Math.hypot(2 * (x * y + z * w) * head.half[0], (1 - 2 * (x * x + z * z)) * head.half[1], 2 * (y * z - x * w) * head.half[2]);
      }
      return { kind: "post", name: `${name}.post`, x: SEATS[name].at[0], z: SEATS[name].at[1], r: SEATS[name].solidRadius, top: head.c[1] - down };
    }),
  ];
}

const post = (
  session: inspector.Session,
  method: string,
  params: Record<string, unknown> = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> =>
  new Promise((resolve, reject) =>
    session.post(method, params, (err, res) =>
      err ? reject(err) : resolve(res),
    ),
  );

const FILE = "/src/hands/table-port.ts";
// The night the page's builder read, and its length.
const NIGHT = { preset: "night.first", seed: 2, ticks: 7200 } as const;
// The most the port's file may make on a tick of that night, in bytes, the mean over the night.
const MOST_BYTES_A_TICK = 1024;

// A thing of his set down at a place in a state, by hand, on a copy of a night's world: the places and states a
// night's own ticks do not reach (no card of his lay asleep past his line on any tick of the two nights below).
const PLACES: [number, number][] = [];
for (let x = -0.4; x <= 0.401; x += 0.2)
  for (let z = -0.4; z <= 0.401; z += 0.2) PLACES.push([x, z]);
const STATES: ((t: Thing) => void)[] = [
  (t) => Object.assign(t, { where: "table", heldBy: null, asleep: true }),
  (t) => Object.assign(t, { where: "table", heldBy: null, asleep: false }),
  (t) => Object.assign(t, { where: "hand", heldBy: "left", asleep: false }),
  (t) => Object.assign(t, { where: "air", heldBy: null, asleep: false }),
  (t) => {
    Object.assign(t, { where: "table", heldBy: null, asleep: true });
    t.data.path = true;
  },
];

describe("the hands' port to the table throws little away", () => {
  it("answers as it did before, value for value (the reference holds the three posts under the men since the keepOut trial, written from the table's own names: the lead's B3647 (1)): on every tick of two nights, and with each thing of his set down by hand at 25 places in 5 states", async () => {
    await readTheList();
    console.log("list read");
    const seen = {
      ticks: 0,
      moneyPast: 0,
      cardsHeld: 0,
      busy: 0,
      setDown: 0,
      setCardsPast: 0,
      setMoneyPast: 0,
      setKeysPast: 0,
    };
    const wrong: string[] = [];
    const port = realTablePort();
    const hold = (world: World, where: string) => {
      const busy = (what: "money" | "cards" | "keys") =>
        port.playerThingsBusy(world, what);
      const pairs: [string, unknown, unknown][] = [
        ["pastTheLine", port.pastTheLine(world), was.pastTheLine(world)],
        ["playerCards", port.playerCards(world), was.playerCards(world)],
        ["playerMoney", port.playerMoney(world), was.playerMoney(world)],
        ["keysOverLine", port.keysOverLine?.(world), was.keysOverLine(world)],
        ["busy money", busy("money"), was.playerThingsBusy(world, "money")],
        ["busy cards", busy("cards"), was.playerThingsBusy(world, "cards")],
        ["busy keys", busy("keys"), was.playerThingsBusy(world, "keys")],
        ["layout", port.layout(world), was.layout()],
        ["solids", port.solids(world), was.solids(world)],
      ];
      for (const [name, a, b] of pairs)
        if (!isDeepStrictEqual(a, b) && wrong.length < 5)
          wrong.push(`${where}: ${name}`);
    };
    for (const night of [
      { preset: "night.first", seed: 2, ticks: 3600, setDown: false },
      { preset: "hand.whole", seed: 1987, ticks: 3600, setDown: true },
    ]) {
      const { engine } = startNight({
        preset: night.preset,
        seed: night.seed,
        captions: true,
        autoplay: true,
        mode: "capture",
      });
      const world = engine.world;
      for (let i = 0; i < night.ticks && !world.game.over; i++) {
        engine.step(1);
        seen.ticks++;
        if (port.pastTheLine(world).money.length > 0) seen.moneyPast++;
        if (port.playerCards(world).some((c) => c.heldBy !== null))
          seen.cardsHeld++;
        if (port.playerThingsBusy(world, "money")) seen.busy++;
        hold(world, `${night.preset} seed ${night.seed} tick ${i}`);
        // once in the night, on the first tick he has his five cards:
        if (
          !night.setDown ||
          seen.setDown > 0 ||
          playersCards(world).length < 5
        )
          continue;
        // each thing of his, one at a time, at every place in every state, and then put back as it was
        const his = world.things.list.filter(
          (t) =>
            mine(t) || (isMoney(t) && t.owner === "You") || t.kind === "keys",
        );
        for (const t of his) {
          const kept = {
            p: t.p,
            where: t.where,
            heldBy: t.heldBy,
            asleep: t.asleep,
            data: t.data,
          };
          for (const [x, z] of PLACES)
            for (let s = 0; s < STATES.length; s++) {
              t.p = [x, kept.p[1], z];
              t.data = { ...kept.data, path: false };
              STATES[s](t);
              seen.setDown++;
              const past = port.pastTheLine(world);
              if (past.cards.some((c) => c.id === t.id)) seen.setCardsPast++;
              if (past.money.some((m) => m.id === t.id)) seen.setMoneyPast++;
              if (past.keys && t.kind === "keys") seen.setKeysPast++;
              hold(
                world,
                `${night.preset} seed ${night.seed}, ${t.id} at ${x.toFixed(2)}, ${z.toFixed(2)} in state ${s}`,
              );
            }
          Object.assign(t, kept);
        }
      }
    }
    console.log(
      `same answers: ${JSON.stringify(seen)}; not the same: ${wrong.length}`,
    );
    expect(wrong).toEqual([]);
    // the nights and the settings-down do put his things past his line and into his hands: the answers held
    // against each other were not all empty
    expect(seen.moneyPast).toBeGreaterThan(0);
    expect(seen.cardsHeld).toBeGreaterThan(0);
    expect(seen.setCardsPast).toBeGreaterThan(0);
    expect(seen.setMoneyPast).toBeGreaterThan(0);
    expect(seen.setKeysPast).toBeGreaterThan(0);
  });

  it(`makes at most ${MOST_BYTES_A_TICK} bytes a tick over ${NIGHT.ticks} ticks of ${NIGHT.preset} seed ${NIGHT.seed}`, async () => {
    await readTheList();
    console.log("list read");
    const session = new inspector.Session();
    session.connect();
    await post(session, "HeapProfiler.enable");
    await post(session, "HeapProfiler.startSampling", {
      samplingInterval: 4096,
      includeObjectsCollectedByMajorGC: true,
      includeObjectsCollectedByMinorGC: true,
    });
    const { engine } = startNight({
      preset: NIGHT.preset,
      seed: NIGHT.seed,
      captions: true,
      autoplay: true,
      mode: "capture",
    });
    let ticks = 0;
    for (let i = 0; i < NIGHT.ticks && !engine.world.game.over; i++) {
      engine.step(1);
      ticks++;
    }
    const { profile } = await post(session, "HeapProfiler.stopSampling");
    await post(session, "HeapProfiler.disable");
    session.disconnect();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nodes = new Map<number, any>();
    const parent = new Map<number, number>();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const index = (n: any, p = -1) => {
      nodes.set(n.id, n);
      if (p >= 0) parent.set(n.id, p);
      for (const c of n.children || []) index(c, n.id);
    };
    index(profile.head);
    let all = 0;
    let ports = 0;
    const byLine = new Map<string, number>();
    for (const s of profile.samples || []) {
      const bytes = s.size || 0;
      if (bytes <= 0) continue;
      all += bytes;
      let at: number | undefined = s.nodeId;
      while (at !== undefined) {
        const frame = nodes.get(at)?.callFrame;
        const url: string = frame?.url || "";
        if (url.includes("/src/")) {
          if (url.includes(FILE)) {
            ports += bytes;
            const k = `${frame.functionName || "(anon)"}:${frame.lineNumber + 1}`;
            byLine.set(k, (byLine.get(k) || 0) + bytes);
          }
          break;
        }
        at = parent.get(at);
      }
    }
    const mb = (b: number) => (b / 1048576).toFixed(2);
    console.log(
      `garbage: ${ticks} ticks, ${mb(all)} MB in all, ${mb(ports)} MB under the port's file, ${(ports / ticks).toFixed(0)} bytes a tick; ` +
        [...byLine.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([k, v]) => `${k} ${mb(v)}`)
          .join(", "),
    );
    expect(ticks).toBe(NIGHT.ticks);
    expect(ports / ticks).toBeLessThanOrEqual(MOST_BYTES_A_TICK);
  });
});
