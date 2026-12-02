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
   *  as a share of that line's length. The kit says only that it plays beneath the line. */
  underLineAt: 0.5,
  /** Script block C1: "Four sips in a minute". The minute, in seconds. The script's own word. */
  sipWindowSeconds: 60,
  /** Condition siren_passing: "is passing or has just passed". How long after the siren starts
   *  the condition stays true. The kit gives no time. */
  sirenSeconds: 12,
} as const;

/** Measures of the player's head, hands and things (kit/11-TALK.md, section 4: "the distance, the
 *  angle or the time is set by the build in src/talk/triggers.ts and logged"). The talk has no
 *  picture, so these are for the hands layer that raises the happening; the trigger list prints them.
 *  All are starting numbers and are gaps in the config. */
export const MEASURES = {
  leanTowardCards: "the player's head is within 0.45 m of the neighbour's cards and turned to them within 25 degrees, for 0.5 s",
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
