// The manager's call M42 (Dec 2, 2026, 7:53 AM MT): "For a row the page plays with no place and two channels
// (today `bed.room_tone`) the list's loudness is the two-channel one (BS.1770 over both channels)."
//
// Which rows the page plays with no place is not written here and not guessed. It is read from the field the
// page itself reads: the row of the sound log (src/core/CONTRACT.md, section E) that the game's own sound system
// writes, with its `source` and its `at`. The page gives a row a place only where `at` is set
// (src/sound/player.ts: `if (row.at)`); a row with source "room" has none (src/sound/places.ts: "room" is
// everywhere). So the game's sound system (src/sound/system.ts) is stepped here for a few ticks on an empty
// world, with the fan, the neon and the radio on, and the log is read. Nothing of src/ is copied or changed.
import { fromSrc } from "../../../tools/lib/src.mjs";

/** The ticks the sound system is stepped for. The beds start at the first tick (src/sound/system.ts). */
export const NO_PLACE_TICKS = 3;
/** The seed of the made-up world. Which bed has a place does not hang on it; it picks the radio's piece. */
export const NO_PLACE_SEED = 1;

/** The game's own config, as the page reads it (src/core/config.ts). */
const { config: GAME_CONFIG } = await fromSrc("core", "config.ts");
/** The kit's level for a bed: `mix.voiceLufs` less `mix.bedsBelowVoiceDb` (kit/12-SOUND.md, section 8). Read, not written here. */
export const BED_LUFS = GAME_CONFIG.mix.voiceLufs - GAME_CONFIG.mix.bedsBelowVoiceDb;
/**
 * What the page plays such a row at, as somebody else measured it on this list. STATED, not measured here:
 * the tools' owner's two numbers, passed on by the lead (Dec 2, 2026, 8:20 AM MT). `now` is with the list's
 * two-channel number, `before` with the one-channel number the list had.
 */
export const PAGE_PLAYS_STATED = { "bed.room_tone": { now: -43.04, before: -39.84, by: "the tools' owner", passedOn: "the lead, Dec 2, 2026, 8:20 AM MT" } };

/**
 * The rows of the sound log after the first ticks, one for each id: { id, kind, source, at }.
 * `at` is the place in the room's metres, or null where the page plays the row with no place.
 */
export const firstRows = async (ticks = NO_PLACE_TICKS, seed = NO_PLACE_SEED) => {
  const { createSoundSystem } = await fromSrc("sound", "system.ts");
  const { emptyWorld, stillInputs } = await fromSrc("core", "world.ts");
  const { config, clockNumbers } = await fromSrc("core", "config.ts");
  const { createRandom } = await fromSrc("core", "random.ts");
  const { radioAt } = await fromSrc("sound", "radio.ts");
  const ctx = { config, random: createRandom(seed), clock: clockNumbers(config) };
  const world = emptyWorld(config, seed, "capture");
  world.room.fan.on = true;
  world.room.neon.on = true;
  const system = createSoundSystem();
  system.init(world, ctx);
  for (let tick = 1; tick <= ticks; tick += 1) {
    world.tick = tick;
    world.room.radio = radioAt(seed, tick, ctx.clock, config);
    system.step(world, stillInputs(tick, config), tick, ctx);
  }
  const rows = new Map();
  for (const e of world.sound.events) if (e.id && !rows.has(e.id)) rows.set(e.id, { id: e.id, kind: e.kind, source: e.source ?? null, at: e.at ?? null });
  return [...rows.values()];
};

/** The rows the game's sound system wrote in its first ticks, read once when this file is loaded. */
export const FIRST_ROWS = await firstRows();
/** The ids the page plays with no place: a row of the log with no `at`. Each has its source beside it. */
export const NO_PLACE = new Map(FIRST_ROWS.filter((r) => !r.at).map((r) => [r.id, r.source]));
/** True where the page plays this row with no place. A row the log does not show is not taken to have none. */
export const hasNoPlace = (row) => NO_PLACE.has(row?.id);
