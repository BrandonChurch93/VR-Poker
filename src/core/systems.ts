// THE ONE LIST OF SYSTEMS (src/core/CONTRACT.md, section G). The engine steps what this gives it.
// Each line is either a folder's real system or, until that folder is merged, a marked stand-in from
// src/core/standins/ behind the same interface. The lead swaps a stand-in for the real one here.
import { gameSystem, type GameSetup } from "../game/system";
import { handsSystem, movesSystem, tablePort } from "../hands";
import { system as donnie } from "../scenes/donnie";
import { system as room } from "../scenes/room";
import { system as sal } from "../scenes/sal";
import { system as things } from "../scenes/table";
import { system as vince } from "../scenes/vince";
import { system as sound } from "../sound";
import { system as ui } from "../ui/system";
import { movesStandIn } from "./standins/moves";
import { talkJoin, type TalkJoin } from "./standins/talk";
import type { System } from "./world";


export interface SystemSet {
  systems: System[];
  talk: TalkJoin;
  game: ReturnType<typeof gameSystem>;
  /** The names of the systems that are stand-ins today. */
  standIns: string[];
}

/** Makes the systems of one night. A new set for each night: a system may keep things of its own between ticks. */
export const makeSystems = (setup: Omit<GameSetup, "hook"> & { playerByHands?: boolean } = {}): SystemSet => {
  const talk = talkJoin();
  const { playerByHands, ...rest } = setup;
  const game = gameSystem({ ...rest, hook: talk.hook });
  const systems: System[] = [
    handsSystem(tablePort), //             src/hands (real: the clay hands, the grips, the knock, the watch)
    things, //                              src/scenes/table (real: every loose thing of the table)
    // The moves: read off the hands in a night played by hands (real); named outright, or the made-up
    // player's by name, in every other night (the stand-in of src/core/standins/moves.ts). Never both.
    playerByHands ? movesSystem(tablePort) : movesStandIn(),
    game, //                                src/game (real)
    sal, //                                  src/scenes/sal (real)
    vince, //                                src/scenes/vince (real)
    donnie, //                               src/scenes/donnie (real)
    room, //                                src/scenes/room (real)
    talk.system, //                         src/talk (the real engine; this join is kept in src/core/standins/talk.ts)
    sound, //                               src/sound (real: the log; it plays only in a live night, after "Sit down")
    ui, //                                  src/ui (real: the captions, the watch card, the screens)
  ];
  return { systems, talk, game, standIns: playerByHands ? [] : ["moves"] };
};
