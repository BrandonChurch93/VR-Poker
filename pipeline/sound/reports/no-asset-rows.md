# The rows with no kept asset: an honest way through phase 5, row by row

Written Dec 15, 2026, 11:50 PM MT by the sound's builder on the lead's B8246. No call was made. How anything sounds is UNKNOWN: nobody in the build can hear. Headset: UNKNOWN.

MEASURED (audio/LEDGER.csv, audio/voice/source, audio/voice/cuts, audio/trials): of the 22 voice rows with no file, 20 never had a take bought; F1.15 has 2 takes that both failed the hum check (the lead's B4285: neither ships); F1.17 has 4 takes, 3 failed stop-start and the 4th is out by the lead's B4697 (3) and B8050. None is used here. STATED by pipeline/sound/reports/rows-with-no-file.md: one take of each of the 22 alone would be 332 credits; nothing here plans it.

MEASURED in a whole night (night.first, seed 9, the list read, 144,800 ticks, on the joined tree d7150fb84): table.fingertap 430 plays at Donnie, cigar.draw 69 at Sal, glass.down_felt 7 at Vince.

| row | man | the script | what is heard today | recommended for phase 5 | credits if ever bought |
|---|---|---|---|---|---|
| F1.44 | Donnie | drumming on the table with two fingers | table.fingertap, each knock (430 a night) | DONE as an action: it is not a voice. The lead may rule the register row to name table.fingertap's files; until then it stays a stand-in | 20 |
| F1.12 | Sal | one slow puff and a long breath out | cigar.draw (the tobacco) | perform it: the puff is heard, the breath is not; no voice row started | 19 |
| F1.13 | Sal | three quick puffs | cigar.draw | perform it with three draws, each heard; no voice | 11 |
| F1.30 | Vince | a sip and a quiet swallow | glass.down_felt as the glass comes back | perform it: the glass is heard, the swallow is "quiet" by the script; no voice | 14 |
| F1.28 | Vince | the toothpick clicking against his teeth | nothing | perform it silent (the toothpick moves); no click, none claimed | 21 |
| F1.17 | Vince | one breath out through the nose | nothing (D2.r04 stands in his pool by B4697) | face only, silent: a breath through the nose is near silent | 17 (both takes used) |
| F1.21 | Vince | a slow breath in through the teeth | nothing | face only, silent | 18 |
| F1.46 | Donnie | a yawn he tries to hide | nothing | face and hand only, silent: a hidden yawn | 13 |
| F1.41 | Donnie | a groan with his head on the table | nothing | the head goes down, silent; no groan claimed | 18 |
| F1.07 | Sal | a loud "bah" | nothing | LEAVE OUT: loud by the script, a silent mouth would be false | 8 |
| F1.09 | Sal | "ohh", watching someone else lose | nothing | LEAVE OUT | 18 |
| F1.10 | Sal | clearing his throat before a big statement | nothing | LEAVE OUT | 22 |
| F1.11 | Sal | a short smoker's cough | nothing | LEAVE OUT | 13 |
| F1.14 | Sal | a happy "ahh" after a drink | nothing | LEAVE OUT (the drink itself is performed and its glass heard) | 15 |
| F1.15 | Sal | humming a few notes, badly, while he shuffles | nothing (the shuffle is heard) | LEAVE OUT | 23 (both takes used) |
| F1.36 | Donnie | a long "ohhh", watching a big pot go | nothing | LEAVE OUT | 19 |
| F1.37 | Donnie | "ooh", wincing | nothing | the wince, silent; the "ooh" LEFT OUT | 9 |
| F1.38 | Donnie | a low whistle, impressed | nothing | LEAVE OUT | 14 |
| F1.39 | Donnie | whistling a tune, off key | nothing | LEAVE OUT | 14 |
| F1.40 | Donnie | humming along with the radio | nothing | LEAVE OUT (the radio plays on) | 15 |
| F1.42 | Donnie | a gasp | nothing | LEAVE OUT | 6 |
| F1.43 | Donnie | "pff" | nothing | LEAVE OUT | 5 |
| tape.load | the deck | a cassette goes in | nothing: the deck has play, stop and eject, no insert (B8126); and NO file ships (the register row names none) | stays open on both counts. MEASURED in audio/LEDGER.csv rows 324 and 337: 2 takes bought (33 credits each), both failed "one sound, no hole", no third buy on the lead's word of Dec 2; neither is used. The only other bought cassette material is tape.buttons (4 pieces, shipped, played on play, stop and eject) and tape.hiss: a button's clunk is not a cassette going in, so lending it would be an UNPROVEN SUBSTITUTION and is not done | 33 a take |
| lighter.miss | the lighter | the wheel is struck and nothing catches | nothing: a proper flick always lights (B8126) | its own bought file is real and ships (2 pieces in both sets, ledger rows 165 and 166, checks passed): no other ignition sound is needed. It waits only on the event: heard the day a failed strike is possible | 0 |

LEAVE OUT means: no row in src/faces/wordless.ts (STATED by the faces' builder, Dec 15, 2026, 11:36 PM MST: none is planned), no plate, no stand-in sound, no other man's or other line's audio in its place. The seven voice rows with a real file and no proven start (F1.06, F1.19, F1.20, F1.24, F1.26, F1.27, F1.45) are not on this list: they wait on the faces' windows and are probed again by `node src/sound/testing/wordlessnights.mjs <seed>`.

MEASURED on this tree by `node pipeline/sound/sound.mjs plan` (no call, writes nothing): 4,162 of the 25,407 credits spent went to takes not kept, in 117 ledger rows, 67 ids. Of the rows above only F1.15 (2 rows), F1.17 (4 rows) and tape.load (2 rows) are among them; every one failed its check or was ruled out by the lead, and none is used.
