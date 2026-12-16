// The page builder's own numbers (Dec 2, 2026): the shape of the lettering, the soft backing and the
// cards made from them, and how the caption placer searches. None of them is set by the kit, so none
// repeats a config value; everything the kit sets is read from config/showcase.json where it is used.
// Lengths with no unit are in capital-letter heights, so a card keeps its shape at every size.
export const ui = {
  lettering: {
    /** Stroke thickness, in glyph units (a capital is 7 high). */
    strokeUnits: 1.04,
    /** Space between letters, in glyph units. */
    trackingUnits: 1.88,
    /** The lettering is drawn a little narrow, so a full caption row stays off the faces. */
    condense: 0.94,
    /** From one baseline to the next. */
    linePitch: 1.75,
    /** Hand-made, not ruled: each letter has this many slightly different drawings, in glyph units of wobble. */
    variants: 3,
    wobbleUnits: 0.025,
    baselineWobbleUnits: 0.012,
    arcStepDegrees: 12,
    /** Texture pixels for one pixel of a reading-test frame, by tier: sharp at film, readable at rough. */
    oversample: { rough: 2, preview: 2, film: 3 },
  },
  backing: {
    /** The one soft backing: opaque warm-dark matte card stock (B401 1a, Faults 1 & 20). Colours are sRGB 0 to 255. */
    soft: { ground: [30, 23, 18], ink: [248, 239, 218], dim: [208, 192, 162], opacity: 1, feather: 0.12, corner: 0.18, mottle: 0.02 },
    /** The same lettering on worn card stock, for a thing that lies on the table (no brighter than house card 0xe8dfc4; <=1% >=250; B401 Fault 13). */
    card: { ground: [182, 170, 146], ink: [10, 7, 5], dim: [24, 16, 11], opacity: 1, feather: 0.04, corner: 0.22, mottle: 0.04 },
    /** The flat warning colour a stand-in part carries (kit/04-LOOK.md, section 9, standins). */
    standIn: [255, 0, 200],
    pad: 0.6,
    mottleCell: 1.6,
  },
  caption: {
    /** The round face picture: its width, and the gap to the words. */
    face: 4.3,
    faceGap: 0.72,
    /** How far from the eyes toward the speaker the caption hangs: a share of the way. */
    depthShare: 0.72,
    /** The nearest and farthest a caption may hang, in metres. */
    nearM: 0.6,
    farM: 2.5,
    /** Free space kept around faces, the player's cards and the edge of view, in degrees. */
    marginDegrees: 1,
    /** More free space kept around the faces when a caption is first hung, so a head that sways does not at once push it away. */
    headRoomDegrees: 3,
    /** The first choice is this far under the speaker's face, in degrees. */
    dropDegrees: 1.5,
    /** The search steps this far at a time, in degrees. */
    stepDegrees: 1,
    /**
     * When the view has no free place: what a place costs for each share of the card that lies outside the
     * view, over a man's face, over the player's cards, over another caption, and for being far from the first choice.
     */
    forced: { outside: 100, face: 40, cards: 10, taken: 4, far: 0.05 },
  },
  /** Room kept around the player's cards, in metres. */
  cardPadM: 0.05,
  watch: {
    /** The watch shows when its face is turned to the eyes within this many degrees. */
    upWithinDegrees: 55,
    /** The help card folds out over this many seconds, on the game clock. */
    foldSeconds: 0.25,
    /** Where the card's lower edge sits from the wrist, in the wrist's own space, in metres: directly at the watch's upper edge, attached by its own paper fold crease. */
    cardOffsetM: [-0.02, 0.031, -0.008],
  },
  help: {
    /** The watch card is read at the wrist: sized so capitals measure >= 12 px at 1280x720 in the reading pose while staying <= 2.5x watch width (B912 1). */
    readingDistanceM: 0.296,
  },
  ranking: {
    /** The ranking card is read in the hand at about 30 cm from the eyes. */
    readingDistanceM: 0.3,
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
    /** A browser whose name holds one of these is a headset's, not a phone's or a tablet's, at any width (B8044 (7)). */
    headsetBrowsers: ["OculusBrowser", "Quest"],
  },
} as const;

export type BackingKind = "soft" | "card";
