// The page builder's own numbers (Dec 2, 2026): the shape of the lettering, the soft backing and the
// cards made from them, and how the caption placer searches. None of them is set by the kit, so none
// repeats a config value; everything the kit sets is read from config/showcase.json where it is used.
// Lengths with no unit are in capital-letter heights, so a card keeps its shape at every size.
export const ui = {
  lettering: {
    /** Stroke thickness, in glyph units (a capital is 7 high). */
    strokeUnits: 0.92,
    /** Space between letters, in glyph units. */
    trackingUnits: 1.25,
    /** The lettering is drawn a little narrow, so a full caption row stays off the faces. */
    condense: 0.9,
    /** From one baseline to the next. */
    linePitch: 1.75,
    /** Hand-made, not ruled: each letter has this many slightly different drawings, in glyph units of wobble. */
    variants: 3,
    wobbleUnits: 0.07,
    baselineWobbleUnits: 0.06,
    arcStepDegrees: 12,
    /** Texture pixels for one pixel of a reading-test frame, by tier: sharp at film, readable at rough. */
    oversample: { rough: 2, preview: 2, film: 3 },
  },
  backing: {
    /** The one soft backing: lamp-black, warm, see-through at the edge. Colours are sRGB 0 to 255. */
    soft: { ground: [26, 19, 14], ink: [243, 228, 200], dim: [196, 178, 148], opacity: 0.8, feather: 0.7, corner: 0.9, mottle: 0.07 },
    /** The same lettering on worn card stock, for a thing that lies on the table. */
    card: { ground: [214, 196, 160], ink: [52, 38, 28], dim: [112, 88, 64], opacity: 1, feather: 0.06, corner: 0.35, mottle: 0.1 },
    /** The flat warning colour a stand-in part carries (kit/04-LOOK.md, section 9, standins). */
    standIn: [255, 0, 200],
    pad: 0.85,
    mottleCell: 1.6,
  },
  caption: {
    /** The round face picture: its width, and the gap to the words. */
    face: 3.1,
    faceGap: 0.7,
    /** How far from the eyes toward the speaker the caption hangs: a share of the way. */
    depthShare: 0.72,
    /** The nearest and farthest a caption may hang, in metres. */
    nearM: 0.6,
    farM: 2.5,
    /** Free space kept around faces, the player's cards and the edge of view, in degrees. */
    marginDegrees: 1,
    /** The first choice is this far under the speaker's face, in degrees. */
    dropDegrees: 1.5,
    /** The search steps this far at a time, in degrees. */
    stepDegrees: 1,
  },
  /** Until the men's scenes give their heads' places, a face is taken to be here: a stand-in. */
  standInFace: {
    /** How far behind the rail a man's head is, its height above the felt for Vince, and half its size, in metres. */
    behindRailM: 0.22,
    aboveFeltM: 0.5,
    halfM: 0.17,
  },
  /** Room kept around the player's cards, in metres. */
  cardPadM: 0.05,
  watch: {
    /** The watch shows when its face is turned to the eyes within this many degrees. */
    upWithinDegrees: 55,
    /** The help card folds out over this many seconds, on the game clock. */
    foldSeconds: 0.25,
    /** Where the card's lower edge sits from the wrist, in the wrist's own space, in metres: just clear of the watch on its back. */
    cardOffsetM: [0, 0.03, -0.02],
  },
  help: {
    /** The watch card is read at the wrist: this far from the eyes, in metres. */
    readingDistanceM: 0.38,
    /** A press-and-hold item fills over this many seconds ("for a second", kit/02-SUBJECT.md, Help). */
    holdSeconds: 1,
  },
  ranking: {
    /** The ranking card is read in the hand, a little farther than the wrist. */
    readingDistanceM: 0.42,
  },
  stats: {
    /** The frame-time readout averages this many drawn frames. */
    window: 120,
    /** And writes its text once every this many drawn frames. */
    every: 30,
  },
  probe: {
    /** Drawn frames measured for each tier in ?mode=probe, after this many left out while it settles. */
    frames: 240,
    settle: 30,
  },
  page: {
    /** At or under this width, or on a touch-only device, the page shows the picture and one sentence. */
    phoneMaxWidthPx: 820,
    /** A touch-only browser whose name holds one of these is a headset's, not a phone's or a tablet's. */
    headsetBrowsers: ["OculusBrowser", "Quest"],
  },
} as const;

export type BackingKind = "soft" | "card";
