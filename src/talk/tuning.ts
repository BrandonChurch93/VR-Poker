// THE ONE PLACE for numbers the talk needs that config/showcase.json does not hold.
// Each is a gap in the config, named in the report to the lead. They are starting numbers,
// in the kit's own words where it has any, and move to the config when the manager says so.
export const TUNING = {
  /** kit/11-TALK.md, section 4, rule 1: "a waiting level 3 or 4 moment that has gone stale is dropped".
   *  The kit gives no time. A moment of level 3 or 4 that has waited this long is stale. */
  staleSeconds: 4,
  /** How long a wordless sound or a cue lasts before it has a sound file. The kit gives no time for
   *  one (section 6 times spoken lines only). */
  wordlessSeconds: 0.8,
  /** "under the line" (section 4, rule 6): how far into the line before it the reaction sound starts,
   *  as a share of that line's length. The kit says only that it plays beneath the line. A sound that would
   *  run past the line's end from there starts earlier, on the tick that lets it end with the line (the lead's
   *  B4741, Dec 9, 2026; src/talk/engine.ts, underAt()). */
  underLineAt: 0.5,
  /** The floor of that (the lead's B4759 (2), Dec 9, 2026): a sound under a line never begins before this share
   *  of the line. So a sound of up to 0.75 of its line still ends with it (tests/talk.underline.test.ts). */
  underLineNotBefore: 0.25,
  /** Script block C1: "Four sips in a minute". The minute, in seconds. The script's own word. */
  sipWindowSeconds: 60,
  /** kit/addenda/014, section 3.3 (the manager's call M69): the first line of D1.m15 "lands its own beat
   *  after that fall". The fall of the siren, in seconds from the top of its file. MEASURED by the manager,
   *  Dec 2, 2026, 2:49 PM MT and again at 2:57 PM MT, on public/audio/opus/sfx/street.siren_pass.ogg as on
   *  main at fd119af6 (178,776 bytes), one channel at 48,000 Hz, slices of 0.05 s: the last slice within
   *  20 dB of the loudest ends at 6.45 s, and the level falls by 22.9 dB inside the next 0.1 s. A starting
   *  number; a new take of the siren moves it (section 5). How long the siren sounds is NOT written here:
   *  it is read from the shipped list through the sound's `soundingSpanOf` (TalkOptions.soundingSpan). */
  sirenFallSeconds: 6.45,
} as const;

/** The sound of the siren outside, as sound/sounds.json names its row. */
export const SIREN_SOUND = "street.siren_pass";
/** The exchange a siren sets off (kit/addenda/014, section 3.1). */
export const SIREN_MOMENT = "D1.m15";

/** Measures of the player's head, hands and things (kit/11-TALK.md, section 4: "the distance, the
 *  angle or the time is set by the build in src/talk/triggers.ts and logged"). The talk has no
 *  picture, so these are for the hands layer that raises the happening; the trigger list prints them.
 *  All are starting numbers and are gaps in the config. */
export const MEASURES = {
  leanTowardCards: "lamp on, facing the neighbour's visible cards within 25 degrees for 0.5 s, within 0.45 m or, with free hands, within 0.72 m after advancing 0.24 m horizontally toward them from the seat (0.81 m after 0.38 m for a fan)",
  glassToward: "the player's glass is held above 0.25 m over the felt and within 0.5 m of the man's glass, for 0.5 s",
  glassMiddle: "the player's glass is held above 0.25 m over the felt and within 0.25 m of the middle of the table, for 0.5 s",
  capStruggle: "the player has held the beer by its cap for 4 s without the cap coming off",
  lighterToward: "the lit lighter is within 0.3 m of the man's face or cigar for 0.5 s",
  lighterFlick: "the lighter is lit in the player's hand",
  leanBack: "the player's head is more than 0.35 m behind its sitting place for 1 s",
  pinkLight: "the pink light behind the beads is within 12 degrees of the middle of the player's view for 2 s",
  touchHead: "the player's hand touches the top of Sal's head",
  touchJacket: "the player's hand touches Vince's jacket",
  chainReach: "the player's hand is within 0.15 m of the lamp's chain",
} as const;
