// A FAKE of the table, for the hands' tests and the emulator harness until src/scenes/table is merged.
// It is not the table: no rolling, no sliding, no bouncing, no piles that topple. It keeps a list of
// stand-in things in world.things, carries a held thing where the hand's grip says, lets a thing that
// was let go fall or lie down, and answers the game's happenings in the plainest way (the row of five
// appears, money past the line goes to the middle or comes back at once). It stands behind the
// TablePort of src/hands/port.ts, which is all the hands read of the table.
// Every number in FAKE_LAYOUT is a stand-in for the table's own layout data.
import type { ShowcaseConfig } from "../core/config";
import type { HandSide, Quat, System, Thing, Vec3, World } from "../core/world";
import { HAND_SIDES } from "../core/world";
import { add, dist, len, qAxis, rot, scale, tidy3, tidyQ } from "./math";
import type { PastTheLine, PlayerCard, Solid, TableLayout, TablePort, ThingShape } from "./port";
import { moreOf } from "./system";
import { handsTuning } from "./tuning";
import { KINDS, plainRadius } from "../scenes/table/kinds";

const SIZES: Record<string, { radius: number; halfHeight: number; flat: boolean }> = {
  stack: { radius: 0.022, halfHeight: 0.012, flat: false },
  roll: { radius: 0.02, halfHeight: 0.03, flat: false },
  card: { radius: 0.032, halfHeight: 0.0004, flat: true },
  fan: { radius: 0.06, halfHeight: 0.002, flat: true },
  keys: { radius: 0.025, halfHeight: 0.008, flat: false },
  glass: { radius: 0.035, halfHeight: 0.045, flat: false },
  dice: { radius: 0.008, halfHeight: 0.008, flat: false },
  ranking_card: { radius: 0.05, halfHeight: 0.0005, flat: true },
};
/**
 * A kind this bench has no size of its own for stands at the table's own size (src/scenes/table/kinds.ts), read as
 * the real port reads it (src/hands/table-port.ts, shapeOf): the radius half the lesser of across and deep, half the
 * height (a flat thing's at most 4 mm), and a flat thing's own rectangle. So a grip measured here on such a kind is
 * measured on the thing's size, not on a 20 mm ball. A kind the table does not have either keeps the 20 mm ball.
 */
const tableSize = (kind: string): { radius: number; halfHeight: number; flat: boolean; flatHalf?: [number, number]; boxHalf?: Vec3 } | null => {
  const k = KINDS[kind];
  if (!k) return null;
  const half = k.size[1] / 2;
  return { radius: plainRadius(k), halfHeight: k.flat ? Math.min(half, 0.004) : half, flat: k.flat, ...(k.flat ? { flatHalf: [k.size[0] / 2, k.size[2] / 2] as [number, number] } : {}), ...(!k.flat && k.shape === "box" && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] as Vec3 } : {}) };
};
const sizeOf = (kind: string) => SIZES[kind] ?? tableSize(kind) ?? { radius: 0.02, halfHeight: 0.02, flat: false };
const FACE_DOWN: Quat = qAxis([0, 0, 1], Math.PI);
const FACE_UP: Quat = [0, 0, 0, 1];

export const fakeLayout = (c: ShowcaseConfig) => ({
  feltY: c.seat.tableHeightM,
  tableRadius: c.seat.tableDiameterM / 2,
  /** The lead's word of the table's starting number (Dec 2, 2026, 12:58 AM MT): an arc of radius 0.16 m around the centre. The table's layout data is the one place for it. */
  lineRadius: 0.16,
  menEyes: { Sal: [0, 1.15, -0.85], Vince: [-0.85, 1.2, 0], Donnie: [0.85, 1.18, 0] } as Record<"Donnie" | "Vince" | "Sal", Vec3>,
  /** Where the player's row of five lies, and where his money stands. */
  rowAt: [0, 0, 0.4] as Vec3,
  moneyAt: [-0.45, 0, 0.22] as Vec3,
  keysAt: [0.28, 0, 0.42] as Vec3,
});

export interface FakeTable {
  port: TablePort;
  system: System;
  /** For tests: puts a thing on the felt. */
  put(world: World, kind: string, x: number, z: number, data?: Thing["data"], owner?: string | null): Thing;
  /** For tests: the player's money as stand-in stacks and rolls, standing on his side. */
  setMoney(world: World, units: number): void;
  /** For tests: deals the player a face-down row of five. */
  dealRow(world: World): void;
}

export const fakeTable = (c: ShowcaseConfig): FakeTable => {
  const L = fakeLayout(c);
  const unitsOfRoll = c.game.rollValue / c.game.stackValue;
  const past = (p: Vec3) => Math.hypot(p[0], p[2]) <= L.tableRadius && (Math.hypot(p[0], p[2]) < L.lineRadius || p[2] < 0);
  const onTable = (p: Vec3) => Math.hypot(p[0], p[2]) <= L.tableRadius;
  const find = (world: Readonly<World>, id: string) => world.things.list.find((t) => t.id === id);
  const shapeOf = (t: Thing): ThingShape => ({ id: t.id, kind: t.kind, p: t.p, q: t.q, ...sizeOf(t.kind), where: t.where, owner: t.owner });
  const fanOf = (world: Readonly<World>) => find(world, "fan.You");
  const members = (world: Readonly<World>) => world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.data.fan === true);
  const make = (world: World, kind: string, p: Vec3, data: Thing["data"], owner: string | null, id?: string): Thing => {
    const n = (world.things.made[kind] = (world.things.made[kind] ?? 0) + 1);
    const thing: Thing = { id: id ?? `${kind}.${owner ?? "table"}.${n}`, kind, p: tidy3([p[0], L.feltY + sizeOf(kind).halfHeight, p[2]]), q: FACE_UP, v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner, data };
    world.things.list.push(thing);
    return thing;
  };
  const remove = (world: World, keep: (t: Thing) => boolean) => void (world.things.list = world.things.list.filter(keep));
  const unitsOf = (t: Thing) => (t.kind === "roll" ? unitsOfRoll : 1);
  const isMoney = (t: Thing) => (t.kind === "stack" || t.kind === "roll") && t.owner === "You";
  const homeSpot = (i: number): Vec3 => [L.moneyAt[0] + (i % 6) * 0.05, 0, L.moneyAt[2] + Math.floor(i / 6) * 0.05];

  const setMoney = (world: World, units: number, pastUnits = 0) => {
    // money past the line that stays there: the first of what lies there, up to pastUnits
    let keepPast = 0;
    const lying = world.things.list.filter((t) => isMoney(t) && t.where === "table" && past(t.p));
    const stay = new Set<string>();
    for (const t of lying) if (keepPast + unitsOf(t) <= pastUnits) (keepPast += unitsOf(t)), stay.add(t.id);
    remove(world, (t) => !isMoney(t) || stay.has(t.id) || t.heldBy !== null);
    let need = units - keepPast - world.things.list.filter((t) => isMoney(t) && t.heldBy !== null).reduce((s, t) => s + unitsOf(t), 0);
    let i = 0;
    if (need >= unitsOfRoll + 1 && c.game.startRolls > 0) {
      make(world, "roll", homeSpot(i++), { units: unitsOfRoll }, "You");
      need -= unitsOfRoll;
    }
    for (; need > 0; need--) make(world, "stack", homeSpot(i++), { units: 1 }, "You");
  };
  const placeFanOnRow = (world: World) => {
    const fan = fanOf(world);
    if (!fan || fan.heldBy) return;
    fan.p = tidy3([L.rowAt[0], L.feltY + sizeOf("fan").halfHeight, L.rowAt[2]]);
    fan.q = FACE_DOWN;
    fan.where = "table";
    fan.v = [0, 0, 0];
    fan.asleep = true;
  };
  const dealRow = (world: World) => {
    remove(world, (t) => !(t.owner === "You" && (t.kind === "card" || t.kind === "fan")));
    make(world, "fan", L.rowAt, { cards: "01234" }, "You", "fan.You").q = FACE_DOWN;
    for (let place = 0; place < 5; place++) make(world, "card", L.rowAt, { place, faceUp: false, fan: true }, "You");
    poseMembers(world);
  };
  const poseMembers = (world: World) => {
    const fan = fanOf(world);
    if (!fan) return;
    const cards = members(world).sort((a, b) => (a.data.place as number) - (b.data.place as number));
    if (cards.length === 0 && !fan.heldBy) {
      remove(world, (t) => t.id !== "fan.You");
      return;
    }
    fan.data.cards = cards.map((t) => t.data.place).join("");
    cards.forEach((card, i) => {
      card.p = tidy3(add(fan.p, rot(fan.q, [(i - (cards.length - 1) / 2) * 0.022, 0.0006 * i, -0.05])));
      card.q = fan.q;
      card.heldBy = fan.heldBy;
      card.where = fan.where;
      card.asleep = fan.asleep;
      card.v = fan.v;
      card.data.faceUp = rot(fan.q, [0, 1, 0])[1] > 0;
    });
  };

  /** The game's happenings of the tick before, answered in the plainest way. */
  const react = (world: World) => {
    const view = world.game.view;
    let money = false;
    for (const h of world.game.happenings) {
      if (h.kind === "deal_done" && h.seatsDealt.includes("You")) dealRow(world);
      if (h.kind === "hand_ended" || (h.kind === "move" && h.seat === "You" && h.move === "fold")) remove(world, (t) => !(t.owner === "You" && (t.kind === "card" || t.kind === "fan")));
      if (h.kind === "cards_swapped" && h.seat === "You" && h.count > 0) {
        // the cards he slid over go to Sal; as many new ones come into the same places of his hand
        const gone = world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.data.fan !== true && t.where === "table" && past(t.p));
        const places = gone.map((t) => t.data.place as number);
        remove(world, (t) => !gone.includes(t));
        if (!fanOf(world)) make(world, "fan", L.rowAt, { cards: "" }, "You", "fan.You").q = FACE_DOWN;
        for (const place of places) make(world, "card", L.rowAt, { place, faceUp: false, fan: true }, "You");
      }
      if (h.kind === "move_refused" && h.reason !== "too_few") {
        // nothing counted: his things go back
        for (const t of world.things.list) {
          if (t.kind === "card" && t.owner === "You" && t.data.fan !== true && t.heldBy === null) t.data.fan = true;
        }
        if (!fanOf(world) && members(world).length) make(world, "fan", L.rowAt, { cards: "" }, "You", "fan.You");
        placeFanOnRow(world);
        money = true;
      }
      if (h.kind === "keys_staked") remove(world, (t) => t.kind !== "keys");
      if (["ante_paid", "move", "stacks_returned", "pot_pushed", "hand_ended", "roll_broken", "money_spent", "player_all_in"].includes(h.kind)) money = true;
    }
    if (money && view) setMoney(world, view.seats.You.stacks, view.player.stacksPastTheLine);
  };

  const port: TablePort = {
    layout: (): TableLayout => ({ feltY: L.feltY, tableRadius: L.tableRadius, lineRadius: L.lineRadius, menEyes: L.menEyes }),
    shape: (world, id) => {
      const t = find(world, id);
      return t ? shapeOf(t) : null;
    },
    near: (world, point, reach, side) => {
      const fan = fanOf(world);
      const other: HandSide = side === "left" ? "right" : "left";
      return world.things.list
        .filter((t) => {
          if (t.where === "away" || t.owner === "pot") return false;
          if (t.kind === "card" && t.data.fan === true) return fan?.heldBy === other; // a single card is pinched out of a fan the other hand holds
          return t.heldBy === null || t.heldBy === side;
        })
        .map(shapeOf)
        .map((s) => ({ s, d: dist(point, s.p) - s.radius }))
        .filter((x) => x.d <= reach)
        .sort((a, b) => a.d - b.d || (a.s.id < b.s.id ? -1 : 1))
        .map((x) => x.s);
    },
    all: (world) => world.things.list.filter((t) => t.where !== "away" && t.owner !== "pot" && !(t.kind === "card" && t.data.fan === true && fanOf(world)?.heldBy == null)).map(shapeOf),
    pastTheLine: (world): PastTheLine => ({
      money: world.things.list.filter((t) => isMoney(t) && t.where === "table" && t.heldBy === null && t.asleep && past(t.p)).map((t) => ({ id: t.id, units: unitsOf(t) })),
      cards: port.playerCards(world).filter((card) => card.onFelt && card.pastLine && card.atRest && card.heldBy === null),
      keys: world.things.list.some((t) => t.kind === "keys" && t.where === "table" && t.heldBy === null && t.asleep && past(t.p)),
    }),
    playerMoney: (world) => world.things.list.filter((t) => isMoney(t) && t.where === "table" && t.heldBy === null && t.asleep).map((t) => ({ id: t.id, units: unitsOf(t), pastLine: past(t.p), p: t.p })),
    playerCards: (world): PlayerCard[] =>
      world.things.list
        .filter((t) => t.kind === "card" && t.owner === "You")
        .map((t) => ({ id: t.id, place: t.data.place as number, faceUp: t.data.faceUp === true, faceNormal: rot(t.q, [0, 1, 0]), heldBy: t.heldBy, inFan: t.data.fan === true, onFelt: t.where === "table", pastLine: past(t.p), atRest: t.asleep })),
    playerThingsBusy: (world, what) =>
      world.things.list.some((t) => t.owner === "You" && (what === "money" ? isMoney(t) : what === "cards" ? t.kind === "card" || t.kind === "fan" : t.kind === "keys") && (t.heldBy !== null || t.where === "air")),
    // this table's own rule for a thing let go (the system's step below), played ahead: laid where it is, or thrown and landed
    playersLying: (world, id) =>
      world.things.list.some((t) => t.id === id && t.where === "table" && t.heldBy === null && (t.kind === "keys" || isMoney(t) || (t.kind === "card" && t.owner === "You" && t.data.fan !== true))),
    restOf: (world, id, from, v) => {
      const t = world.things.list.find((x) => x.id === id);
      if (!t) return null;
      const size = sizeOf(t.kind);
      const lie = (p: Vec3): Vec3 => tidy3([p[0], L.feltY + size.halfHeight, p[2]]);
      if (onTable(from) && len(v) < handsTuning.putDownMetresPerSecond && from[1] - (L.feltY + size.halfHeight) < 0.03) return lie(from);
      const dt = 1 / c.clock.tickHz / c.clock.physicsSubsteps;
      let p: Vec3 = [from[0], from[1], from[2]];
      let u: Vec3 = [v[0], v[1], v[2]];
      for (let i = 0; i < 600; i++) {
        for (let n = 0; n < c.clock.physicsSubsteps; n++) {
          u = [u[0], u[1] - 9.81 * dt, u[2]];
          p = add(p, scale(u, dt));
          if (onTable(p) && p[1] <= L.feltY + size.halfHeight && p[1] > L.feltY - 0.04) return lie(p);
          if (p[1] <= size.halfHeight) return [p[0], size.halfHeight, p[2]];
        }
        p = tidy3(p);
        u = tidy3(u);
      }
      return p;
    },
    solids: (): Solid[] => [
      ...(["Sal", "Vince", "Donnie"] as const).flatMap((name): Solid[] => {
        const e = L.menEyes[name];
        return [
          { kind: "ball", name: `${name}.head`, c: e, r: 0.13 },
          { kind: "ball", name: `${name}.body`, c: [e[0], e[1] - 0.35, e[2]], r: 0.22 },
        ];
      }),
      { kind: "room", name: "walls", min: [-2.4, 0, -2.6], max: [2.4, 2.6, 2.2] },
    ],
  };

  const system: System = {
    name: "things",
    slot: "things",
    init(world) {
      world.things.list = [];
      world.things.made = {};
    },
    step(world, _inputs, _tick, ctx) {
      react(world);
      const more = moreOf(world);
      const dt = 1 / ctx.clock.tickHz / ctx.clock.physicsSubsteps;
      for (const t of world.things.list) {
        if (t.kind === "card" && t.data.fan === true) {
          const holder = HAND_SIDES.find((s) => world.hands[s].holds === t.id);
          if (!holder) continue; // posed with the fan below
          t.data.fan = false; // pinched out of the fan
        }
        const holder = HAND_SIDES.find((s) => world.hands[s].holds === t.id);
        const size = sizeOf(t.kind);
        if (holder && more[holder].thing) {
          t.p = more[holder].thing!.p;
          t.q = more[holder].thing!.q;
          t.v = [0, 0, 0];
          t.heldBy = holder;
          t.where = "hand";
          t.asleep = false;
          if (t.kind === "card") t.data.faceUp = rot(t.q, [0, 1, 0])[1] > 0;
          continue;
        }
        if (t.heldBy !== null) {
          // let go this tick: laid down, or thrown with the real hand's speed
          const v = more[t.heldBy].v;
          t.heldBy = null;
          const above = t.p[1] - (L.feltY + size.halfHeight);
          if (onTable(t.p) && len(v) < handsTuning.putDownMetresPerSecond && above < 0.03) land(t);
          else {
            t.where = "air";
            t.v = v;
          }
          continue;
        }
        if (t.where === "air") {
          for (let s = 0; s < ctx.clock.physicsSubsteps; s++) {
            t.v = [t.v[0], t.v[1] - 9.81 * dt, t.v[2]];
            t.p = add(t.p, scale(t.v, dt));
            if (onTable(t.p) && t.p[1] <= L.feltY + size.halfHeight && t.p[1] > L.feltY - 0.04) {
              land(t);
              break;
            }
            if (t.p[1] <= size.halfHeight) {
              t.p = [t.p[0], size.halfHeight, t.p[2]];
              t.v = [0, 0, 0];
              t.where = "floor";
              t.asleep = true;
              break;
            }
          }
          t.p = tidy3(t.p);
          t.v = tidy3(t.v);
        }
      }
      poseMembers(world);
    },
  };
  function land(t: Thing) {
    const size = sizeOf(t.kind);
    t.p = tidy3([t.p[0], L.feltY + size.halfHeight, t.p[2]]);
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    t.where = "table";
    t.asleep = true;
    if (size.flat) {
      const up = rot(t.q, [0, 1, 0])[1] > 0;
      t.q = tidyQ(up ? FACE_UP : FACE_DOWN);
      if (t.kind === "card") t.data.faceUp = up;
    }
  }

  return {
    port,
    system,
    put: (world, kind, x, z, data = {}, owner = null) => make(world, kind, [x, 0, z], data, owner),
    setMoney: (world, units) => setMoney(world, units, 0),
    dealRow,
  };
};
