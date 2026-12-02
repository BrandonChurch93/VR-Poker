// STAND-IN for src/scenes/sal, vince and donnie (slot "men"). The real systems pick an action and a
// variant by seed, time it, aim the head and eyes, and play the face. This one only names what the man is
// doing from the game's happenings and the talk, with no length: he is never busy, so the game's own pace runs.
import type { ManName } from "../../game/events";
import { standIn } from "../parts";
import type { System } from "../world";

const UNIT: Record<ManName, string> = { Sal: "sal", Vince: "vince", Donnie: "donnie" };

export const manStandIn = (man: ManName): System => ({
  name: UNIT[man],
  slot: "men",
  init(world) {
    for (const part of ["body", "head"]) standIn(`${UNIT[man]}.${part}`);
    standIn(`${UNIT[man]}.action.idle-at-the-table`);
    const m = world.men[man];
    m.action = "idle";
    m.busyUntil = null;
  },
  step(world, _inputs, tick) {
    const m = world.men[man];
    const act = (action: string, lookAt: string | null = m.lookAt) => {
      m.action = action;
      m.actionSince = tick;
      m.variant = 0;
      m.lookAt = lookAt;
    };
    for (const e of world.game.happenings) {
      if (e.kind === "turn_started") act(e.seat === man ? "look at his cards" : m.action, e.seat === man ? "cards" : e.seat);
      else if (e.kind === "move" && e.seat === man) act(e.move === "fold" ? "fold" : e.move === "check" ? "check" : e.move === "call" ? "call" : e.move === "raise" ? "raise" : "push a bet", "table");
      else if (e.kind === "cards_swapped" && e.seat === man) act("ask for cards", "Sal");
      else if (e.kind === "hand_shown" && e.seat === man) act("show his cards", "table");
      else if (e.kind === "pot_pushed") act(man === "Sal" ? "push the pot" : m.action, "table");
      else if (e.kind === "shuffle_started" && man === "Sal") act("shuffle", "cards");
      else if (e.kind === "deal_started" && man === "Sal") act("deal", "cards");
      else if (e.kind === "hand_ended") act("idle", null);
    }
    const seat = world.game.view?.seats[man];
    m.tells = seat ? [...seat.tellsShowing] : [];
    // The talk steps after the men: the line he is saying is the one the talk had him on the tick before.
    const line = world.talk.speaking.find((l) => l.speaker === man && l.cutTick === null);
    m.lineId = line ? line.lineId : null;
    m.lineSince = line ? line.startTick : m.lineSince;
  },
});
