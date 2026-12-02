// Every word the page and the cards in the room show lives here (kit/05-ARCHITECTURE.md).
// No em dashes and no exclamation points. The men's lines are the script's and are not here.
export const copy = {
  title: "VR Poker",
  phase0Note: "VR Poker: Phase 0 test page. Plain stand-in shapes and test heads, not the game.",
  loadFailed: "The test page could not load:",
  noWebgl2: "This browser cannot draw the game: WebGL2 is not available.",

  page: {
    /** What a screen reader is told the picture is. */
    pictureName: "The back room of a bar, seen from the fourth seat at a card table. Three clay puppet men, Sal, Vince and Donnie, look at you.",
    sitDown: "Sit down",
    sitDownName: "Sit down at the table and start the night",
    sitting: "Pulling up a chair",
    howToPlay: "How to play",
    credits: "Credits",
    close: "Close",
    standInNote: "Stand-in picture, not a frame of the game yet.",
    /** Phone or tablet: the picture and this one sentence, and nothing that looks playable. */
    phone: "VR Poker is played in a VR headset or at a desktop computer with a mouse and keyboard.",
    /** No WebGL2, or the game did not start: the picture and one sentence. */
    noWebgl: "This browser cannot draw the game, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset.",
    failedStart: "The game did not start here, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset.",
    /** The browser cannot decode the game's sound in either shipped set (kit/addenda/005). */
    noSound: "This browser cannot play the game's sound, and the game is made for a current Chrome or Edge at a desktop and for the browser of a Meta Quest headset.",
    over: "Good night. The chair is still warm if you want another go.",
  },

  howTo: {
    title: "How to play",
    intro: "Five-card draw with Sal, Vince and Donnie. You play with your two hands, and the men say what is happening and what it costs.",
    movesTitle: "The moves",
    moves: [
      ["Ante", "Push one stack past the line."],
      ["Look", "Pick up your five cards. They come up as a fan."],
      ["Check", "Knock on the table."],
      ["Bet, call or raise", "Push stacks past the line."],
      ["Fold", "Toss your cards past the line, or lay them face down there."],
      ["Draw", "Slide the cards you do not want, face down, toward Sal. To keep all five, knock."],
      ["Show", "Lay your cards face up, or turn the fan to the men."],
    ],
    helpTitle: "Help at the table",
    help: "Press the watch on your left wrist for a short reminder and the name of your hand. The worn card on your side of the table lists the hands from best to worst.",
    headsetTitle: "In a headset",
    headset: "Sit down, then use your own hands or the controllers. The table comes to your reach.",
    mouseTitle: "At a desktop: mouse hands",
    mouseIntro: "The mouse aims a hand at what it points to.",
    /**
     * THE MOUSE-HAND KEYS. This list is the hands helper's to fix (src/hands): each row is
     * [key or mouse action, what it does]. The rows below are stand-ins from kit/05-ARCHITECTURE.md,
     * Modes, until the hands helper gives the exact keys. Change the rows here and nowhere else.
     */
    mouseKeys: [
      ["Move the mouse", "Aim the hand"],
      ["Press and hold", "Grab what the hand points to"],
      ["Move while holding", "Carry it over the table"],
      ["Wheel", "Lift and tilt"],
      ["Release", "Put down, or throw if the hand is moving"],
      ["Drag on empty space", "Look around from the seat"],
      ["Tab", "Switch hands"],
      ["Space", "Knock"],
      ["W", "Bring the watch up"],
    ],
    /** END OF THE MOUSE-HAND KEYS. */
  },

  credits: {
    title: "Credits",
    lines: [
      "VR Poker is a poker night in the back room of a bar, made like a stop-motion film with clay puppets.",
      "Made by Brandon Church with Perplexity Computer.",
      "Sal, Vince and Donnie are made-up men. Their voices are made with ElevenLabs and imitate no one.",
      "The music on the radio and on Donnie's tape is supplied by Brandon Church.",
      "Built on three.js and Meta's Immersive Web SDK.",
    ],
  },

  stats: {
    name: "Frame time",
    line: (ms: string, worst: string, fps: string, tier: string) => `${ms} ms a frame, worst ${worst} ms, ${fps} frames a second, tier ${tier}`,
    waiting: "Measuring",
  },

  probe: {
    title: "VR Poker frame-time probe",
    running: "Measuring this machine. Keep this tab in front.",
    done: "Done. Copy the text below into the chat.",
    copy: "Copy the text",
    copied: "Copied",
    notCopied: "Select the text and copy it by hand",
    textName: "The measurement, as text to copy",
    emulator: "the headset emulator, which is not a headset",
    inHeadset: "in a headset session",
    onPage: "on the page, not in a headset session",
    software: "The browser draws in software here, so these numbers are no graphics card's.",
    unknown: "not given by the browser",
    noFrames: "No frames were measured.",
    capNote: "A browser draws no faster than the screen refreshes, so a frame time at the screen's own rate is a floor, not a measure of spare room.",
    rowCommit: "Build",
    rowTier: "Tier",
    rowSize: "Picture",
    rowWhere: "Measured",
    rowRenderer: "Graphics",
    rowBrowser: "Browser",
    rowFrames: "Frames measured",
    rowMean: "Mean frame time",
    rowMedian: "Median",
    rowP95: "95 in 100 frames under",
    rowWorst: "Worst frame",
    perSecond: "frames a second",
    afterSettle: (frames: string) => `after ${frames} left out while it settled`,
  },

  /** The cards in the room, in the room's lettering (kit/02-SUBJECT.md, Help). */
  world: {
    help: {
      title: "How to play",
      lines: [
        "Ante: push a stack past the line",
        "Check: knock on the table",
        "Bet: push stacks past the line",
        "Fold: toss your cards past the line",
        "Draw: slide cards to Sal, face down",
        "Show: lay your cards face up",
      ],
      holdHint: "Press and hold",
      setSeat: "Set my seat again",
      leave: "Leave the table",
    },
    ranking: {
      title: "Poker hands",
      sub: "Best at the top",
      rows: [
        ["Straight flush", "9\u2660 8\u2660 7\u2660 6\u2660 5\u2660"],
        ["Four of a kind", "J\u2663 J\u2666 J\u2665 J\u2660 4\u2666"],
        ["Full house", "K\u2665 K\u2663 K\u2660 7\u2666 7\u2663"],
        ["Flush", "A\u2666 J\u2666 8\u2666 6\u2666 2\u2666"],
        ["Straight", "8\u2663 7\u2665 6\u2660 5\u2666 4\u2663"],
        ["Three of a kind", "Q\u2660 Q\u2665 Q\u2663 9\u2666 3\u2660"],
        ["Two pair", "10\u2665 10\u2663 5\u2660 5\u2666 K\u2663"],
        ["Pair", "A\u2663 A\u2665 J\u2660 8\u2666 3\u2663"],
        ["High card", "K\u2666 J\u2663 9\u2665 6\u2660 2\u2663"],
      ],
      foot: "Ace is high, and low in A 2 3 4 5",
    },
  },
} as const;
