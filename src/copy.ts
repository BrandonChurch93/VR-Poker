// Every word the page and the cards in the room show lives here (kit/05-ARCHITECTURE.md).
// No em dashes and no exclamation points. The men's lines are the script's and are not here.
import { config } from "./core/config";
import mouseKeys from "./hands/mouse-keys.json";

const betSize = (n: number) => `${n} ${n === 1 ? "stack" : "stacks"} ($${n * config.game.stackValue})`;

/** The credit line of each piece of music, by music.creditPattern: the radio's pieces in order, then the tape. */
export const musicCredits = (): string[] => [...config.music.radio, config.music.tape].map((piece) => config.music.creditPattern.replace("<Title>", piece.title));

export const copy = {
  title: "VR Poker",
  phase0Note: "VR Poker: Phase 0 test page. Plain stand-in shapes and test heads, not the game.",
  loadFailed: "The test page could not load:",
  loadingPerformance: "Loading performance",
  noWebgl2: "This browser cannot draw the game: WebGL2 is not available.",

  page: {
    /** What a screen reader is told the picture is. */
    pictureName: "The back room of a bar, seen from the fourth seat at a card table. Three clay puppet men, Sal, Vince and Donnie, look at you.",
    sitDown: "Sit down",
    sitDownName: "Sit down at the table and start the night",
    opening: "Loading the room",
    interrupted: "The game could not finish loading.",
    retry: "Try again",
    sitting: "Pulling up a chair",
    howToPlay: "How to play",
    credits: "Credits",
    close: "Close",
    standInNote: "Stand-in picture, not a frame of the game yet.",
    /** Phone or tablet: the picture and this one sentence, and nothing that looks playable. */
    phone: "VR Poker is played in a VR headset or at a desktop computer with a mouse and keyboard; on desktop, try widening the game pane.",
    /** No WebGL2, or the game did not start: the picture and one sentence. */
    noWebgl: "This browser cannot draw the game, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset.",
    failedStart: "The game did not start here, so try a current Chrome or Edge at a desktop, or the browser of a Meta Quest headset.",
    /** The browser cannot decode the game's sound in either shipped set (kit/addenda/005). */
    noSound: "This browser cannot play the game's sound, and the game is made for a current Chrome or Edge at a desktop and for the browser of a Meta Quest headset.",
    over: "Good night. The chair is still warm if you want another go.",
    /**
     * Inside another site's frame that is not allowed the headset's feature (src/ui/page/ownpage.ts; the lead's
     * asks of Dec 16, 2026). On a host that serves the game only inside this page: this sentence, and no link.
     */
    headsetNotHere: "Immersive mode is not available inside this page. The game plays here with a mouse and keyboard.",
    headsetTrackingDenied: "This page does not allow headset tracking. Sit down starts mouse and keyboard play.",
    headsetUnavailable: "VR is unavailable here right now. Sit down starts mouse and keyboard play.",
    /** On any other host: the link to the game's own address, and the words after a press on it. */
    ownPage: "Open as its own page",
    ownPageAddressName: "The game's address",
    ownPageHeadset: "In a headset: this page sits inside another site, and a headset cannot enter from here. Press Open as its own page, then Sit down there.",
    ownPageOpened: "The game opened in a new tab. With the headset on, press Sit down there. If that tab shows no game, copy this address into the browser's address bar.",
    ownPageFailed: "The browser opened nothing. Press and hold Open as its own page and choose to open it in a new tab, or copy this address into the browser's address bar.",
  },

  howTo: {
    title: "How to play",
    intro: "Five-card draw with Sal, Vince and Donnie. You play with your two hands, and the men say what is happening and what it costs.",
    pokerTitle: "At a desktop: poker keys",
    pokerIntro: `The first welcome takes about a minute of game time. It may take longer on slower devices. Once seated, press backquote (\`, left of 1 on a US keyboard) to show whose turn it is, your cards, the pot and your marks below the table. Wait for “You: ante”, then tap A once to pay ${betSize(config.game.anteStacks)}. Press backquote again to hide the panel.`,
    pokerKeys: [
      ["A", "Pay the ante or call. Put down held cash on your side and let any partial payment settle first. Missing cash? Look away from it and your pile. If it returns, retry A only on your turn."],
      ["Space", "Check with a free hand when you owe nothing."],
      ["B", "Bet or raise. At the raise limit you call instead."],
      ["X", "Fold during betting, even if you are holding your cards."],
      ["1 to 5, then D", "At the draw, press a number to mark a card, counting from the left. More than three marked? Press the extra numbers again to unmark them. D replaces marked cards, or keeps all five if none are marked."],
      ["S", "Show at showdown. If everyone folds to you, you can show before Sal collects the cards."],
      ["Y", "When Sal offers a last hand, press Y to stake your keys from your hand or the table. If they're away, press Y again when they return, while the offer is still open."],
    ] as const,
    movesTitle: "The moves",
    moves: [
      ["Ante", "Push one stack past the line."],
      ["Look", "Pick up your five cards. They come up as a fan."],
      ["Check", "Knock on the table."],
      ["Bet, call or raise", `To open, push ${betSize(config.game.betStacksBeforeDraw)} past the line before the draw or ${betSize(config.game.betStacksAfterDraw)} after the draw. You can push one stack at a time. To call, match what you owe. Short? Add more. To raise, add one more bet before the call settles.`],
      ["Fold", "On your betting turn, even one card left past the line folds your whole hand, face up or down. To toss cards instead, keep the mouse button down, aim at an opponent and press Shift+T. Cards dropped on the floor return free."],
      ["Draw", "Slide the cards you do not want, face down, toward Sal. To keep all five, knock."],
      ["Show", "On your turn, lay your cards face up or turn the fan to the men. Too early? Turn them back toward you and show again."],
      ["Last hand", `When Sal offers, drag your car keys past the line and release to play. They must rest there for ${config.game.commitSeconds} seconds before the offer ends. Prefer to pass? Wait ${config.game.keysHoldSeconds} seconds to keep them and end the night.`],
      ["Shop", "With one free hand, quickly click the house card on the felt, then a category, an item and Buy. Keep the pointer still until each tap lands."],
    ],
    helpTitle: "Help at the table",
    help: "On desktop, with both hands empty, press W to raise your watch. Keep your right hand free. Press H or click the watch face to open Help. Press H or click again to close it. Wait for your finger to pull away before lowering the watch with W. If you left Help open, skip the tap next time. In a headset, touch the watch on your left wrist. Help shows the moves and the name of your hand. The worn card lists the hands from best to worst. If it or the house card falls out of reach, clear its usual spot and look away from both the card and that spot.",
    headsetTitle: "In a headset",
    headset: "Sit down, then use your hands or controllers. On a controller, pull the trigger to pinch or squeeze the grip to make a fist. Use either button to hold the house card in your left or right hand. Keep your other hand open. Tap a category, then an item tile, then Buy with your index finger. Lift your finger between taps. For the lighter, camera or hairspray, hold the grip with the trigger up. Once the item settles in your hand, keep holding the grip and pull the trigger to use it. With tracked hands, hold it with your last three fingers, then pinch your thumb and index finger. If the browser refuses the session, play on the page with a mouse.",
    /** One of these two is added under it, only where the page sits inside a frame that is not allowed the headset's feature. */
    headsetNotHere: "This page is shown inside another site, which does not let a headset in: immersive mode is not available inside this page.",
    headsetFramed: "This page is shown inside another site, which does not let a headset in. Press Open as its own page under Sit down, and sit down in the tab that opens. If nothing opens, press and hold that link and choose to open it in a new tab, or copy the address shown under it. If the game does not come up there either, this address serves the game only inside the other site, and a headset cannot enter from it.",
    mouseTitle: "At a desktop: mouse hands",
    mouseIntro: "The mouse aims a hand at what it points to.",
    /**
     * THE MOUSE-HAND KEYS. Each row is [key or mouse action, what it does]. The rows are the hands
     * helper's own (src/hands/mouse-keys.json): the same file the mouse hands read their keys from,
     * so the page never names a key the hands do not answer to. The words of these rows are written
     * in that file and come onto the page through this list and nowhere else.
     */
    mouseKeys: [...mouseKeys.mouse.map((row) => [row.input, row.says] as const), ...mouseKeys.keys.map((row) => [row.label, row.says] as const)],
    /** END OF THE MOUSE-HAND KEYS. */
  },

  credits: {
    title: "Credits",
    lines: [
      "VR Poker is a poker night in the back room of a bar, made like a stop-motion film with clay puppets.",
      "Made by Brandon Church with Perplexity Computer.",
      "Sal, Vince and Donnie are made-up men. Their voices are made with ElevenLabs and imitate no one.",
      /**
       * THE MUSIC'S CREDITS (kit/12-SOUND.md: "The credit lines, by music.creditPattern, are shown on a
       * Credits page in the game's help and written in CREDITS.md at the repo root. A build without them
       * is not shipped."). One line a piece: the four of the radio and Donnie's tape, in the config's
       * order, each made from the config's own pattern and title, so the page cannot drift from it.
       */
      ...musicCredits(),
      "Built on three.js and Meta's Immersive Web SDK.",
    ],
  },

  /** The note under the picture while the game is played on the page on plain stand-in shapes (Phase 2). */
  seated: {
    gameNote: "VR Poker: Phase 2. The whole game on plain stand-in shapes.",
    /** The note under the picture when the scene's own list of stand-ins is not empty (B2246 (2)). */
    stillBeingBuilt: "VR Poker, still being built.",
    /**
     * The note when something built is drawn beside stand-ins (the manager's call M53, Dec 2, 2026; B208). The
     * sentence and the names are the manager's own, word for word. `units` holds the kit's units in plain words,
     * in the order they are named; src/capture/pagewords.ts picks the built ones and joins them.
     * `plural` holds the units whose name is plural by itself: such a name takes "are" also where it stands
     * alone (the manager's word of Dec 2, 2026, 2:36 PM MT: "Your hands are built but not finished; ...").
     */
    units: [
      ["sal", "Sal"],
      ["vince", "Vince"],
      ["donnie", "Donnie"],
      ["room", "the room"],
      ["table", "the table"],
      ["hands", "your hands"],
      ["shop", "the buy menu"],
    ] as readonly (readonly [string, string])[],
    plural: ["hands"] as readonly string[],
    and: "and",
    builtNote: (names: string, more: boolean) => `VR Poker, still being built. ${names} ${more ? "are" : "is"} built but not finished; everything else is a plain stand-in shape.`,
    keys: "Mouse: aim, hold to take, release to put down. On your turn: A ante or call, Space check, B bet or raise, X fold. At the draw, 1 to 5 mark cards, D draws or keeps all five. S shows at showdown or after everyone folds. Y stakes the keys when offered.",
    noSession: "The headset session did not start; the game plays on the page.",
    autopilot: "A made-up player is playing.",
    stub: (mode: string) => `mode=${mode} is not built yet (it comes in a later phase). Showing the game instead.`,
    over: "The night is over.",
    /** The parts of the one line that says where the game stands (src/capture/pagewords.ts joins them). */
    hand: (number: number, stage: string) => `Hand ${number}, ${stage}`,
    pot: (money: string) => `pot ${money}`,
    you: (money: string) => `you ${money}`,
    /** The letters of the jack, the queen, the king and the ace. */
    faceCards: "JQKA",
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
        `Ante: ${config.game.anteStacks} stack ($${config.game.anteStacks * config.game.stackValue})`,
        "Check: knock table",
        `Bet: ${config.game.betStacksBeforeDraw} stack (${config.game.betStacksAfterDraw} after)`,
        "Fold: lay past line",
        `Draw: up to ${config.game.maxSwap} to Sal`,
        "Show: lay cards up",
      ],
      holdHint: "Hold for a second",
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
      foot: "Ace is high. In A 2 3 4 5, it is low.",
    },
    blockedPayment: { held: "Bring cash back to your side", moving: "Let the cash settle" },
    /** Short refusal lines shown for 3 s at the hand-name plate's place after two refused moves in one turn (B397 d). */
    refusal: {
      out_of_turn: "Not your turn yet",
      too_few: "Add another stack to match",
      knock_facing_a_bet: "There is a bet to answer",
      too_many_cards: "Three cards at most",
      not_now: "That move waits for later",
      not_out_of_money: "You still have money left",
      bad_cards: "Pick from your own hand",
    },
  },
} as const;
