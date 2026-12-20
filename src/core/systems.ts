// THE ONE LIST OF SYSTEMS (src/core/CONTRACT.md, section G). The engine steps what this gives it.
// Each line is either a folder's real system or, until that folder is merged, a marked stand-in from
// src/core/standins/ behind the same interface. The lead swaps a stand-in for the real one here.
import { gameSystem, type GameSetup } from "../game/system";
import { gameNumbers, type GameNumbers } from "../game/numbers";
import { handsSystem, movesSystem, tablePort } from "../hands";
import { chainContact } from "../hands/system";
import { system as donnie } from "../scenes/donnie";
import { streetDoor, system as room } from "../scenes/room";
import { system as sal } from "../scenes/sal";
import { soundPlaces } from "../scenes/sal/puppet/rest";
import { showsSystem as tableShows, tableSystem } from "../scenes/table";
import { system as vince } from "../scenes/vince";
import { noteWordCut, setPlaces, sound as pageSound, system as sound } from "../sound";
import { isFaceLineReady } from "../faces/store";
import { wordlessWanted } from "../faces/wordless";
import { soundingSpanOf } from "../sound/book";
import { shopSystem, type ShopSystem } from "../shop";
import { system as ui } from "../ui/system";
import { madeUpPlayerByName } from "./standins/moves";
import { activityReader } from "./activity";
import { linesSetOff, sirenDue, sirensOf, talkJoin, type TalkJoin, type TalkJoinOptions, type TalkPicks } from "../talk";
import { config as showcase, type ShowcaseConfig } from "./config";
import type { System } from "./world";


export interface SystemSet {
  systems: System[];
  talk: TalkJoin;
  game: ReturnType<typeof gameSystem>;
  shop: ShopSystem;
  /** The names of the systems that are stand-ins today. */
  standIns: string[];
}

/** Makes the systems of one night. A new set for each night: a system may keep things of its own between ticks. */
export const makeSystems = (setup: Omit<GameSetup, "hook"> & { playerByHands?: boolean; namedMoveReplay?: boolean; picks?: TalkPicks; config?: ShowcaseConfig; soundingSpan?: TalkJoinOptions["soundingSpan"] } = {}): SystemSet => {
  // Ruling B205: where each man's lines sound from is given to the sound here, before the night starts, the
  // same in every mode (the page, a take, the tests): the built man's pinned mouth where one is pinned, else
  // the stand-in's mouth at rest (src/scenes/sal/puppet/rest.ts). A place is written into the sound's log.
  setPlaces(soundPlaces(setup.config ?? showcase));
  // The game advances its talk hook before the room steps. This lets the
  // room play each siren on the very tick the table falls quiet. These two
  // lookups are keyed by world, not by the last night to be constructed.
  streetDoor({ sirenDue, sirensOf });
  // The talk times a line by its voice file where the sound has one, and in live play waits for a line's
  // file to be loaded; in a capture it never asks whether one is loaded (src/talk).
  // `picks`: the rows of a review piece, given by the preset review.hand alone (src/capture/worldtake.ts) and
  // read by the talk in a capture alone (src/talk/system.ts).
  // `soundingSpan`: given by a test alone, in place of the sound's own.
  const { playerByHands, namedMoveReplay, picks, config: _config, soundingSpan, numbers, ...rest } = setup;
  const shop = shopSystem({
    config: setup.config ?? showcase,
    shopMomentPending: (event, tick): boolean => talk.talk()?.talk.shopMomentPending(event, tick) ?? false,
  });
  // One unified flag (voice file AND face file both in), read by both talk and sound player (B2250 (3)).
  pageSound.setExtraLineReady(isFaceLineReady);
  // The page's sound asks for the first line of a play that is set off before the talk says it (B11161). The
  // reader finds each world's own talk by the world, so one handing-in serves every night; the sound imports no talk.
  pageSound.setLinesSetOff(linesSetOff);
  // And for a wordless sound a man waits to make, before the faces start it (B11507): the faces' own reader.
  pageSound.setSoundsWanted(wordlessWanted);
  const talk = talkJoin({
    lineSeconds: pageSound.lineSeconds,
    lineReady: pageSound.lineReady,
    // A spoken line cut at the end of its word: the talk names it to the sound on the cut's own tick (nothing of it is kept in the world).
    wordCut: noteWordCut,
    picks,
    soundingSpan: soundingSpan ?? soundingSpanOf,
    salBald: () => shop.engine().salBald(),
    donnieMustacheWhole: () => shop.engine().donnieMustacheWhole(),
  });
  // Things initializes before game. Resolve a preset once against this engine's
  // config, not the config at construction. Game consumes the same result; a
  // subsequent init, even with the same config, starts a fresh night.
  let opening: GameNumbers | undefined;
  const startMoney = numbers && ((config: ShowcaseConfig) => {
    opening = numbers(gameNumbers(config));
    return opening;
  });
  const game = gameSystem({
    ...rest, hook: talk.hook,
    numbers: numbers && (base => {
      const chosen = opening;
      opening = undefined;
      return chosen ?? numbers(base); // game initialized on its own, without things
    }),
  });
  const systems: System[] = [
    // The hands: the real system of src/hands, in every night. With both hands still its step is cheap
    // (STATED by its owner at f305f04: 5 to 10 microseconds a tick), so a night with no hand playing has it too.
    handsSystem(tablePort),
    tableSystem({ namedMoveReplay, startMoney }), // src/scenes/table (real: every loose thing of the table)
    // The moves: the real reader of src/hands, in every night (the lead's decision B41, Dec 2, 2026). It reads
    // the moves off what the hands did to the stacks, the cards and the keys, and it is the one reader of the
    // presses "move:<json>" and of the watch's "leave". In a night played by name (no hand playing) the
    // made-up player of src/core/standins/moves.ts stands after it in the slot and adds his moves by name.
    // MEASURED Dec 2, 2026, 3:55 AM MT, after the two mends of the reader's keys (src/hands/moves.ts): seeds
    // 1 to 9 and 1987 each give the night on paper, event for event (996 to 2,013 events a night).
    movesSystem(tablePort),
    ...(playerByHands ? [] : [madeUpPlayerByName()]),
    // Read the physical outcomes of this tick, not the intentions that began a gesture.
    // Like shop.gives, append only after the move reader has cleared last tick's moves.
    activityReader(() => talk.talk()?.talk.activeTeller() ?? null),
    // The shop's events of the tick before, given to the game as the player's `thing` (the lead's ruling B381,
    // point 3): the game says `thing_done`, and the men's scenes and the talk hear it there. Its slot is the
    // game's and it stands before the game: after every system of the slot "moves", which it leaves as it was.
    shop.gives,
    game, //                                src/game (real)
    tableShows, //                          src/scenes/table: men's pushes and accepted physical payments on the game's own tick
    sal, //                                  src/scenes/sal (real)
    vince, //                                src/scenes/vince (real)
    donnie, //                               src/scenes/donnie (real)
    room, //                                src/scenes/room (real)
    chainContact(tablePort), //             hands finish the grip after the room swings the handle
    shop, //                                src/shop (real: buy menu, 18 items, comeback & temper)
    talk.system, //                         src/talk (real)
    sound, //                               src/sound (real: the log; it plays only in a live night, after "Sit down")
    ui, //                                  src/ui (real: the captions, the watch card, the screens)
  ];
  // "moves" in standIns: the moves of that night are the made-up player's by name, not made by hands that play.
  return { systems, talk, game, shop, standIns: playerByHands ? [] : ["moves"] };
};
