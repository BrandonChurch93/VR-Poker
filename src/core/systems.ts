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
    // The hands: the real system of src/hands, in every night. With both hands still its step is cheap
    // (STATED by its owner at f305f04: 5 to 10 microseconds a tick), so a night with no hand playing has it too.
    handsSystem(tablePort),
    things, //                              src/scenes/table (real: every loose thing of the table)
    // The moves: read off the hands in a night played by hands (the real reader of src/hands); named outright,
    // or the made-up player's by name, in every other night (the stand-in of src/core/standins/moves.ts).
    // Never both: one reader of the presses "move:<json>" in a list.
    // TRIED Dec 2, 2026, 3:30 AM MT, at the hands' cf0c486: the real reader in the by-name night too (it read
    // the named presses, the stand-in gave only the made-up player's moves). The second "show" of seed 2 is
    // gone (tests/engine.test.ts, "plays a hand from moves a script names by tick" passed), but MEASURED in
    // seed 3: after the made-up player staked the keys by name at tick 93060, the real reader read the keys
    // the table had put past the line and told "stake_keys" again at tick 93175, which the game refused
    // (move_refused, not_now), so the night was no longer the night on paper. So it stays out of a by-name night.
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
  return { systems, talk, game, standIns: playerByHands ? [] : ["moves"] };
};
