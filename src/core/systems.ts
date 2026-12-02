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
import { sound as pageSound, system as sound } from "../sound";
import { system as ui } from "../ui/system";
import { handsStandIn } from "./standins/hands";
import { movesStandIn } from "./standins/moves";
import { talkJoin, type TalkJoin } from "../talk";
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
  // The talk times a line by its voice file where the sound has one, and in live play waits for a line's
  // file to be loaded; in a capture it never asks whether one is loaded (src/talk).
  const talk = talkJoin({ lineSeconds: pageSound.lineSeconds, lineReady: pageSound.lineReady });
  const { playerByHands, ...rest } = setup;
  const game = gameSystem({ ...rest, hook: talk.hook });
  const systems: System[] = [
    // The hands: the real system in a night played by hands. In every other night no hand plays, and the
    // stand-in copies the tick's inputs: MEASURED Dec 2, 2026, the real hands' step costs about 68
    // microseconds a tick with both hands still (the whole list about 200), which took the whole-night
    // tests of tests/men.test.ts past their limit. The real one goes into every night once its step is cheap.
    playerByHands ? handsSystem(tablePort) : handsStandIn(),
    things, //                              src/scenes/table (real: every loose thing of the table)
    // The moves: read off the hands in a night played by hands (real); named outright, or the made-up
    // player's by name, in every other night (the stand-in of src/core/standins/moves.ts). Never both.
    playerByHands ? movesSystem(tablePort) : movesStandIn(),
    game, //                                src/game (real)
    sal, //                                  src/scenes/sal (real)
    vince, //                                src/scenes/vince (real)
    donnie, //                               src/scenes/donnie (real)
    room, //                                src/scenes/room (real)
    talk.system, //                         src/talk (real)
    sound, //                               src/sound (real: the log; it plays only in a live night, after "Sit down")
    ui, //                                  src/ui (real: the captions, the watch card, the screens)
  ];
  return { systems, talk, game, standIns: playerByHands ? [] : ["hands", "moves"] };
};
