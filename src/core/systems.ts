// THE ONE LIST OF SYSTEMS (src/core/CONTRACT.md, section G). The engine steps what this gives it.
// Each line is either a folder's real system or, until that folder is merged, a marked stand-in from
// src/core/standins/ behind the same interface. The lead swaps a stand-in for the real one here.
import sounds from "../../sound/sounds.json";
import { gameSystem, type GameSetup } from "../game/system";
import { system as donnie } from "../scenes/donnie";
import { system as sal } from "../scenes/sal";
import { system as vince } from "../scenes/vince";
import { system as sound } from "../sound";
import { system as ui } from "../ui/system";
import { handsStandIn } from "./standins/hands";
import { movesStandIn } from "./standins/moves";
import { roomStandIn } from "./standins/room";
import { talkJoin, type TalkJoin } from "./standins/talk";
import { thingsStandIn } from "./standins/things";
import type { System } from "./world";

const radioPieces: readonly string[] = (sounds.music.pieces as { id: string }[]).map((p) => p.id).filter((id) => id.startsWith("radio."));

export interface SystemSet {
  systems: System[];
  talk: TalkJoin;
  game: ReturnType<typeof gameSystem>;
  /** The names of the systems that are stand-ins today. */
  standIns: string[];
}

/** Makes the systems of one night. A new set for each night: a system may keep things of its own between ticks. */
export const makeSystems = (setup: Omit<GameSetup, "hook"> = {}): SystemSet => {
  const talk = talkJoin();
  const game = gameSystem({ ...setup, hook: talk.hook });
  const systems: System[] = [
    handsStandIn(), //                      src/hands
    thingsStandIn(), //                     src/scenes/table
    movesStandIn(), //                      src/hands (the move reader)
    game, //                                src/game (real)
    sal, //                                  src/scenes/sal (real)
    vince, //                                src/scenes/vince (real)
    donnie, //                               src/scenes/donnie (real)
    roomStandIn(radioPieces), //            src/scenes/room
    talk.system, //                         src/talk (the real engine; this join is kept in src/core/standins/talk.ts)
    sound, //                               src/sound (real: the log; it plays only in a live night, after "Sit down")
    ui, //                                  src/ui (real: the captions, the watch card, the screens)
  ];
  return { systems, talk, game, standIns: ["hands", "things", "moves", "room"] };
};
