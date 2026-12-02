// THE TABLE BEHIND THE HANDS' PORT (src/hands/port.ts): everything the hands read about things, answered
// by the table's own functions over world.things. src/hands/fake-table.ts stood here until now. Only the
// TYPES of the hands unit are imported; nothing of its code.
import type { HandSide, Thing, Vec3, World } from "../../core/world";
import type { PastTheLine, PlayerCard, Solid, TableLayout, TablePort, ThingShape } from "../../hands/port";
import { LINE, ROOM, SEATS, TABLE, eyesOf } from "./layout";
import { kindOf } from "./kinds";
import { halfOf, isFlat, radiusOf } from "./things";
import { cardsOf, faceOf, isCard, spotOf } from "./cards";
import { isPastLineOf, moneyOf, stacksWorth } from "./money";
import { FAN_ID, grabbable, pastTheLine } from "./queries";

const MEN = ["Donnie", "Vince", "Sal"] as const;
const CARD = kindOf("card");
/** How far a man's head and body stand out as balls for a hand. Stand-in numbers until the men's units give their own. */
const MAN_BALLS = { headRadiusM: 0.13, bodyBelowEyesM: 0.35 } as const;

const playersCards = (world: Readonly<World>): Thing[] => cardsOf(world.things).filter((t) => t.data.seat === "You").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
/** The cards that are still one fan: the row as dealt, or what is left of it in a hand. */
const fanCards = (world: Readonly<World>): Thing[] => playersCards(world).filter((t) => (spotOf(t) === "row" || spotOf(t) === "fan") && !t.data.path);

const shapeOf = (t: Thing): ThingShape => {
  const kind = kindOf(t.kind);
  // A flat thing's half width; a round or small thing's radius.
  return { id: t.id, kind: t.kind, p: t.p, q: t.q, radius: isFlat(t) ? kind.size[0] / 2 : radiusOf(t), halfHeight: halfOf(t), flat: isFlat(t), where: t.where };
};
/** The row of five (or the fan in a hand) as one thing for a hand: at the middle of its cards, turned as the middle card. */
const fanShape = (world: Readonly<World>): ThingShape | null => {
  const cards = fanCards(world);
  if (cards.length === 0) return null;
  const mid: Vec3 = [0, 0, 0];
  for (const t of cards) for (let i = 0; i < 3; i++) mid[i] += t.p[i] / cards.length;
  const middle = cards[Math.floor(cards.length / 2)];
  const first = cards[0];
  const last = cards[cards.length - 1];
  const radius = Math.hypot(last.p[0] - first.p[0], last.p[1] - first.p[1], last.p[2] - first.p[2]) / 2 + CARD.size[0] / 2;
  return { id: FAN_ID, kind: "fan", p: mid, q: middle.q, radius, halfHeight: CARD.size[1] / 2, flat: true, where: middle.where };
};
const playerCard = (t: Thing): PlayerCard => {
  const face = faceOf(t);
  return {
    id: t.id,
    place: Number(t.data.slot),
    faceUp: face[1] > 0,
    faceNormal: face,
    heldBy: t.heldBy,
    inFan: (spotOf(t) === "row" || spotOf(t) === "fan") && !t.data.path,
    onFelt: t.where === "table",
    pastLine: isPastLineOf("You", [t.p[0], t.p[2]]),
    atRest: t.asleep && !t.data.path,
  };
};
const isPlayersMoney = (t: Thing) => (t.kind === "stack" || t.kind === "roll") && t.owner === "You";

export const tablePort: TablePort = {
  layout: (): TableLayout => ({
    feltY: TABLE.feltY,
    tableRadius: TABLE.radius,
    lineRadius: LINE.radius,
    menEyes: { Donnie: eyesOf("Donnie"), Vince: eyesOf("Vince"), Sal: eyesOf("Sal") },
  }),

  shape: (world, id) => {
    if (id === FAN_ID) return fanShape(world);
    const t = world.things.list.find((x) => x.id === id);
    return t ? shapeOf(t) : null;
  },

  near: (world, point, reach, side: HandSide) => {
    const out: ThingShape[] = [];
    for (const g of grabbable(world.things, point, reach)) {
      if (g.id === FAN_ID) {
        const fan = fanShape(world);
        if (fan) out.push(fan);
        continue;
      }
      const t = world.things.list.find((x) => x.id === g.id)!;
      // A single card of the fan is taken only out of the OTHER hand; what this hand holds is not offered to it again.
      if (t.heldBy === side) continue;
      out.push(shapeOf(t));
    }
    return out;
  },

  all: (world) => {
    const out: ThingShape[] = [];
    const fan = fanShape(world);
    const fanIds = new Set(fan ? fanCards(world).map((t) => t.id) : []);
    if (fan) out.push(fan);
    for (const t of world.things.list) {
      if (t.where === "away" || t.where === "man" || fanIds.has(t.id)) continue;
      if (t.heldBy !== null && !(isCard(t) && spotOf(t) === "fan")) continue;
      out.push(shapeOf(t));
    }
    return out;
  },

  pastTheLine: (world): PastTheLine => {
    const past = pastTheLine(world.things, "You");
    const atRest = (id: string) => world.things.list.find((t) => t.id === id)!.asleep;
    return {
      money: past.money.filter(atRest).map((id) => ({ id, units: stacksWorth(world.things.list.find((t) => t.id === id)!) })),
      cards: past.cards.filter((c) => atRest(c.id)).map((c) => playerCard(world.things.list.find((t) => t.id === c.id)!)),
      keys: past.keys && world.things.list.some((t) => t.kind === "keys" && t.asleep),
    };
  },

  playerMoney: (world) =>
    moneyOf(world.things, "You")
      .filter((t) => t.where === "table" && t.heldBy === null && t.asleep && !t.data.path)
      .map((t) => ({ id: t.id, units: stacksWorth(t), pastLine: isPastLineOf("You", [t.p[0], t.p[2]]), p: t.p })),

  playerCards: (world): PlayerCard[] => playersCards(world).map(playerCard),

  playerThingsBusy: (world, what) =>
    world.things.list.some((t) => {
      const mine = what === "money" ? isPlayersMoney(t) && t.data.spot === "pile" : what === "cards" ? isCard(t) && t.data.seat === "You" : t.kind === "keys";
      return mine && (t.heldBy !== null || t.where === "air" || t.data.path === true || (!t.asleep && t.where !== "man" && t.where !== "away"));
    }),

  solids: (): Solid[] => [
    ...MEN.flatMap((name): Solid[] => {
      const e = eyesOf(name);
      return [
        { kind: "ball", name: `${name}.head`, c: e, r: MAN_BALLS.headRadiusM },
        { kind: "ball", name: `${name}.body`, c: [e[0], e[1] - MAN_BALLS.bodyBelowEyesM, e[2]], r: SEATS[name].solidRadius },
      ];
    }),
    { kind: "room", name: "walls", min: [ROOM.x0, 0, ROOM.z0], max: [ROOM.x1, ROOM.ceiling, ROOM.z1] },
  ],
};
