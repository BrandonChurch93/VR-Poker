# The 23 rows of the sound with no take

Written Dec 16, 2026 on the lead's B9360 and B9379. MEASURED means run here by ticks; STATED means a file or a person says so. Nobody in the build can hear; a headset is UNKNOWN. No call was made for this page and none is asked.

To run it again: `npx vitest run tests/sound.unbuilt.test.ts` (6 rows; it prints which rows a night acts). The faces' own rows: `npx vitest run tests/faces.unvoiced.test.ts tests/faces.witness.test.ts tests/faces.body-act.test.ts`.

## What is true of all 23

- The register (`parts/PARTS.json`) has 23 rows of the unit `sound` in the state `stand-in`: `sound.tape.load` and 22 `sound.voice.F1.NN`. None has a file in `public/audio/manifest.json`. MEASURED.
- No take of another row, no word and no other man's voice is played for any of them. Nothing was cut, pitched or renamed to fill one. MEASURED: a played night has no row of the 23 in the sound's log.
- The 22 are the script's wordless rows (F1, `kind: sound`). Each has its own face file made with no recording (`public/faces/F1.NN.json`, `silent: true`, 1.2 s). The game plays that file above the mouth, with no voice, line or caption of its own (`src/faces/acts.ts`, `witness.ts`, `body-act.ts`). Separate sounds of the physical actions are counted below.

## F1.42 correction · Dec 21, 2026 (B15827)

The two Dec 16 notes below excluding the shop's ball are historical, not a rule for physical throws. A scripted shop event (`use.ball.hit.donnie`) alone does not establish a table collision. When the player throws a bought ball and the table reports a hit on Donnie, the men's step sets `startledAt` on that tick. His face acts F1.42 whether the ball bounces off him or he catches it.

The [B9414 physical throw test](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/tests/shop.ballplayed.test.ts#L68-L125) checks one answer: a bounce gets `hit.body` and no extra line; a catch gets `catch.palm` and one G3.m07 line, not a second hit sound. **F1.42 still has no voice recording.** The gasp is a face-only reaction, not either impact sound or the catch line. This correction is a static review, not a new measurement.

## What the other records show · Dec 21, 2026 (B15945)

This is a reading of existing records, not a new run. In the Dec 16 table below, “a built world only” means only in that sample. The separate B9155 histories in [parts/PARTS.json](../../parts/PARTS.json#L864-L871) record all three quiet-table reactions in played `night.first` worlds where the player waited: F1.39 and F1.40 on seed 2, F1.46 on seed 1987. With each face file present versus that file alone withheld, the face differed above the mouth on 67 of 72, 116 of 144 and 70 of 72 ticks respectively. These are face comparisons, not audio or headset observations. See [the waiting-player schedules](../../kit/notes/third_reader/backed22.ts#L44-L57) and [the packed-face checks](../../tests/faces.backed22.test.ts).

Vince's F1.28 is one [idle accent after settling](../faces/body-act.ts#L27-L39), not a click while he holds the toothpick still. The [existing check](../../tests/faces.body-act.test.ts#L121-L131) excludes the stopped-toothpick tell and a tell that ended inside that window. No click recording is supplied.

## The rows · original Dec 16 sample

| Row | The script | Spent | What the game does, at no cost | Seen in a played night |
| --- | --- | --- | --- | --- |
| tape.load | the cassette door opened, a cassette dropped in, the door pressed shut | 2 calls, 66 | the shop writes the row on a play that finds the door open; the door is drawn shutting; `tape.buttons` is heard on the same tick; the door and the cassette are silent | only when the player ejects and plays again (`tests/shop.tapedoor.test.ts`) |
| F1.07 Sal | a loud "bah" | 0 | face, when his bet is raised | autopilot, seed 1987, tick 15,130 |
| F1.09 Sal | "ohh", watching someone else lose | 0 | face, at another seat's shown loss | seed 1987, tick 18,358 |
| F1.10 Sal | clearing his throat | 0 | face, as he is about to name the pot | seed 1987, tick 7,900 |
| F1.11 Sal | a short smoker's cough | 0 | face, end of a puff, about one in three | seed 1987, tick 4,396 |
| F1.12 Sal | one slow puff and a long breath out | 0 | face; the tobacco is heard (`cigar.draw`), the breath is not | seed 1987, tick 2,380 |
| F1.13 Sal | three quick puffs (his tell) | 0 | face on the three drawn puffs; `cigar.draw` on each | seed 1987, tick 43,740 |
| F1.14 Sal | a happy "ahh" after a drink | 0 | face, as his glass comes down | seed 1987, tick 3,629 |
| F1.15 Sal | humming while he shuffles | 2 calls, 16 | face over the shuffle; the cards are heard (`cards.riffle`, `cards.overhand`), the hum is not | seed 1987, tick 3,645 |
| F1.17 Vince | one breath out through the nose | 4 calls, 42 | face, on his pleased lean back | seed 1987, tick 18,360 |
| F1.21 Vince | a slow breath in through the teeth | 0 | face, at another man's bad beat | seed 2, tick 44,753 |
| F1.28 Vince | the toothpick clicking | 0 | face, once after he settles; no click is heard (the list has no such row) | seed 1987, tick 36 |
| F1.30 Vince | a sip and a quiet swallow | 0 | face, as his glass lowers; nothing of the sip or the swallow is heard | seed 1987, tick 8,265 |
| F1.36 Donnie | a long "ohhh" at a big pot | 0 | face, as a big pot is pushed | seed 2, tick 36,523 |
| F1.37 Donnie | "ooh", wincing | 0 | face, at a bad beat he is not in | seed 4, tick 46,200 |
| F1.38 Donnie | a low whistle, impressed | 0 | face, at a strong winning hand | seed 1987, tick 22,892 |
| F1.39 Donnie | whistling a tune, off key | 0 | face, in a quiet stretch with the radio off | in no night run here; a built world only (`tests/faces.witness.test.ts`) |
| F1.40 Donnie | humming along with the radio | 0 | face, in a quiet stretch with the radio on | only when the player stalls: seed 2 by hands, the ante left unpaid (`tests/faces.witness.test.ts`) |
| F1.41 Donnie | a groan with his head on the table | 0 | face, when he shows and loses | seed 1987, tick 7,990 |
| F1.42 Donnie | a gasp | 0 | face, when a thrown thing of the table hits him | only by the player's throw (`tests/faces.unvoiced.test.ts`); NOT when the shop's ball hits him |
| F1.43 Donnie | "pff" | 0 | face, when his bet is raised or the player folds a free check | seed 1987, tick 17,032 |
| F1.44 Donnie | drumming on the table with two fingers | 0 | face, and `table.fingertap` on each of the six knocks: the whole row is heard | seed 1987, tick 3,760 |
| F1.46 Donnie | a yawn he tries to hide | 0 | face, in a quiet stretch from hand 13 | in no night run here; a built world only |

"Seen" is the first tick the act begins on the stack 566ef696bb + the sound's patches 0001 to 0005 (MEASURED, six autopilot nights of 54,000 ticks, seeds 1987 and 2 to 6, and one whole night of seed 1987: 23 hands, 113,506 ticks). Ticks move with every join; the test prints them again.

## What is not covered, said plainly

- **All 22 lack a voice take.** Of those 22, one physical action is fully sounded (F1.44: six `table.fingertap` knocks), two are partly sounded (F1.12 and F1.13: `cigar.draw` for the tobacco, not the breath), and the other 19 have no recording of the named performance. A glass set down, cards shuffled or a ball striking a man is not a recording of a swallow, a hum or a gasp. See [the knocks](system.ts#L588-L593) and [the cigar draws](system.ts#L669-L674).
- F1.39, F1.40 and F1.46 need a quiet table. A whole autopilot night offered one such moment in 113,506 ticks, and Donnie was fixing his hair. They are a stalling player's to see.
- F1.42 in the Dec 16 sample only: the shop event `use.ball.hit.donnie` had no corresponding hit the men read (`startledAt` stayed null). For a physical throw, see the B15827 correction above.
- tape.load has no honest source at no cost. The two takes kept (`audio/sfx/source/tape.load.take1.wav`, `.take1.remake.wav`) failed "one sound, no hole" (holes of 1.19 s and 1.75 s), the tool that described the first named a turn signal, a fast forward and a zipper, and the rule forbids cutting inside a take. No other take in the list is a door, a latch or a cassette: `tape.buttons` is the keys and already sounds on that tick, `lighter.close` is brass, `drop.plastic_floor` is a fall. Using any of them would be another thing under this row's name.

## The ledger

MEASURED: `audio/LEDGER.csv` has 842 entries, 841 with a positive charge. The running totals reconcile to 25,407 credits, 407 over the explicit 25,000. The first row over that amount was `rest.D1.m15` at 11:25:10 AM MT on Dec 7, 2026; it brought the total to 25,001. The final entry is Dec 8, 2026, 10:12:41 PM MT.

The 26,400 ceiling in the historical plans was the lead's interpretation of permission to finish the audio, not a numeric increase from Brandon. It is not a remaining allowance. Paid sound and voice generation are disabled. Local playback, measurement and checks of existing takes need no new calls.
