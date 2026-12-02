// STAND-IN for src/scenes/table (slot "things"). The real system steps every loose thing: weight, rest,
// falls, throws, grips. This one has no physics: it lays out what the game says is on the table (each
// seat's cards and money, the pot, the keys) at fixed places, all asleep, so the table can be drawn and read.
import type { SeatName } from "../../game/events";
import { standIn } from "../parts";
import { noTurn, type System, type Thing, type World } from "../world";
import { feltSpot, tableCentre } from "./layout";

export const thingsStandIn = (): System => {
  let laidOutFor = -1;
  const layOut = (world: World, c: Parameters<System["init"]>[1]["config"]) => {
    const view = world.game.view;
    const list: Thing[] = [];
    const thing = (id: string, kind: string, p: Thing["p"], owner: string | null, data: Thing["data"]): void =>
      void list.push({ id, kind, p, q: noTurn(), v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner, data });
    if (view) {
      for (const seat of view.order as readonly SeatName[]) {
        const s = view.seats[seat];
        thing(`money.${seat}`, "banded stack", feltSpot(c, seat, 0.12, 0.16), seat, { stacks: s.stacks, pastTheLine: seat === "You" ? view.player.stacksPastTheLine : 0 });
        s.cards.forEach((card, i) => {
          const faceUp = seat === "You" || (view.showdown !== null && view.stage !== "none");
          thing(`card.${seat}.${i}`, "card", feltSpot(c, seat, 0.14, -0.14 + i * 0.07), seat, { rank: card.rank, suit: card.suit, place: i, faceUp });
        });
      }
      thing("pot", "banded stack", tableCentre(c), null, { stacks: view.potStacks });
      if (view.player.hasKeys) thing("keys", "car keys", feltSpot(c, "You", 0.1, 0.3), "You", {});
    }
    world.things.list = list;
    world.things.made = { card: list.filter((t) => t.kind === "card").length };
  };
  return {
    name: "things",
    slot: "things",
    init(world, ctx) {
      for (const id of ["table.thing.cards", "table.thing.banded-stack", "table.thing.car-keys"]) standIn(id);
      laidOutFor = -1;
      layOut(world, ctx.config);
    },
    step(world, _inputs, tick, ctx) {
      // The game stepped after this system on the tick before: lay the table out again when it said something happened.
      if (world.game.happenings.length > 0 || laidOutFor !== world.game.stepNumber || tick === 0) {
        laidOutFor = world.game.stepNumber;
        layOut(world, ctx.config);
      }
    },
  };
};
