# F1.24 and F1.26: what is proved, for the register (the lead's B8516)

Written by the sound's builder, Dec 16, 2026, 4:43 AM MT, on `agent/sound-on-c` (lead/gameplay 60f96dce plus the sound's patch 31f6747bb).
MEASURED means run here and seen; STATED means a file says so. How either sounds, and a headset: UNKNOWN.
No register line is changed by this paper: the two rows of `parts/PARTS.json` are the lead's to place.

## The files (MEASURED now: sha256sum, ffprobe, ffmpeg volumedetect)

| Row | File | Bytes | Seconds | Peak | sha256 |
| --- | --- | --- | --- | --- | --- |
| sound.voice.F1.24 | `public/audio/mp3/voice/F1.24.mp3` | 6,740 | 0.770 | -3.3 dB | 44dc14282923e0e870d531e2d65de0f469156dad3be9a565156f54846d9e0b4b |
| sound.voice.F1.24 | `public/audio/opus/voice/F1.24.ogg` | 6,252 | 0.777 | -2.6 dB | f6682078319ea482c0f98ef1231fe4dbe5cb93b809ef0b2ba41769282df0ddce |
| sound.voice.F1.26 | `public/audio/mp3/voice/F1.26.mp3` | 5,204 | 0.590 | -2.1 dB | 3e34b4452cee808cdde0d4719af310cdb2d8ad4362b06e42b27c7918cec57e0a |
| sound.voice.F1.26 | `public/audio/opus/voice/F1.26.ogg` | 4,929 | 0.597 | -1.2 dB | 29d0128c4f4a4acb69696abd55c95596ff2675fa06ead1d7cfe1de831052200f |

- None is the register's standInHash (e3b0c442..., the empty file). Each row's `files` in the register names these two paths.
- The list the page loads names both: `public/audio/manifest.json`, items `F1.24` (file `voice/F1.24`, 0.77 s) and `F1.26` (file `voice/F1.26`, 0.59 s).
- The takes are the rows' own, bought for these rows and kept by the kit's checks (STATED by the records):
  `audio/records/talk.F1.24.md`, take 1, kept as `audio/voice/cuts/F1.24.wav` (sha256 dc89e2e0f0cdbb5e..., MEASURED now);
  `audio/records/talk.F1.26.md`, the third take, kept as `audio/voice/cuts/F1.26.wav` (sha256 5d8a26c38b8ccf8d..., MEASURED now).
- The script's words: F1.24, Vince, "a low \"huh\", surprised"; F1.26, Vince, "a dry scoff" (`script/lines.json`).

## The routes (the page reaches each by code that runs)

- `src/faces/wordless.ts` line 170: F1.24 on `player_all_in, the first of the night` (line 205 names it for Vince).
- `src/faces/wordless.ts` line 172: F1.26 on `player_showed_after_win with less than a pair` (line 207 names it for Vince).
- Both are also said through the cues G5.r02 (F1.24) and C8.r01 (F1.26) of the incidents.

## The test output (MEASURED: `npx vitest run` on this branch, exit 0, 20 files, 188 of 188; these lines word for word)

`tests/faces.cuenights.test.ts` (6 of 6):

    G5.r02 (F1.24): the incident on tick 2430; G5.13 3508..3785; the cue 3797..3843 (1367 ticks, 22.8 s, after the incident); its play row on 3798; on his face 3799..3843; jaw to 0.078
    C8.r01 (F1.26): the incident on tick 3601; C8.05 3793..3876; the cue 4023..4054 (422 ticks, 7.0 s, after the incident); its play row on 4024; on his face 4025..4055; jaw to 0.031

(the first line printed for seeds 2 and 5, the second for seeds 3 and 5, the same each time)

`tests/sound.wordlesscut.test.ts` (5 of 5):

    MEASURED F1.24 in the live player: play row tick 100, the voice was started on tick 100, one voice, never stopped; the shipped file is 0.77 s (46 ticks) in opus and mp3
    MEASURED F1.26 in the live player: play row tick 100, the voice was started on tick 100, one voice, never stopped; the shipped file is 0.59 s (35 ticks) in opus and mp3

`tests/faces.wordless.test.ts` (47 of 47), whole nights by the list read:

    F1.24, night.first seed 5, the list read: the first all in on 31695; the last line before the quiet Donnie A9.11 to 32282; his show step from 32215, shown on 32516; Vince's huh 32332 to 32378 (637 ticks, 10.6 s, after the all in); on his face 48 ticks; the pot ended 32787; 9 lines from the all in on, the same with and without
    F1.26, night.first seed 34, the list read. PATH ONE: pots won with less than a pair, everyone folded, on 30764, 49972, 79037; the first kept face down; shown on 50393, 79458; after the first shown Sal B13.01, Donnie B13.02, Sal A1.01, Sal D2.81, Vince D2.82; after the second shown Vince's scoff 79509 to 79544 (51 ticks after the show), on his face 35 ticks; the next hand 79613; 459 lines, the same with and without. PATH TWO: won on 30764, 49992, 78829; shown on 30795, 50413, 79250; at the second Vince D2.80 is live (50361 to 50477); after the third Vince's scoff 79301 to 79336, on his face 35 ticks; the next hand 79405


## The two real paths alone, on the patch's own commit (the lead's B8519; written Dec 16, 2026, 5:01 AM MT)

`npx vitest run tests/faces.wordless.test.ts -t 'real path \(seed (5|34)\)'` on a detached 31f6747bb, nothing else running. The log, word for word but for the test names' stdout headers:

    HEAD 31f6747bbc294aad7cc111bbb6fbfba06763ceca
    parent 60f96dceacf813930e6e672b2b309ab5ade38924
    git status --short lines: 0
    started Dec 16, 2026, 4:57 AM MT
    F1.24, night.first seed 5, the list read: the first all in on 31695; the last line before the quiet Donnie A9.11 to 32282; his show step from 32215, shown on 32516; Vince's huh 32332 to 32378 (637 ticks, 10.6 s, after the all in); on his face 48 ticks; the pot ended 32787; 9 lines from the all in on, the same with and without
    F1.26, night.first seed 34, the list read. PATH ONE: pots won with less than a pair, everyone folded, on 30764, 49972, 79037; the first kept face down; shown on 50393, 79458; after the first shown Sal B13.01, Donnie B13.02, Sal A1.01, Sal D2.81, Vince D2.82; after the second shown Vince's scoff 79509 to 79544 (51 ticks after the show), on his face 35 ticks; the next hand 79613; 459 lines, the same with and without. PATH TWO: won on 30764, 49992, 78829; shown on 30795, 50413, 79250; at the second Vince D2.80 is live (50361 to 50477); after the third Vince's scoff 79301 to 79336, on his face 35 ticks; the next hand 79405
     ✓  unit  tests/faces.wordless.test.ts (47 tests | 45 skipped) 117481ms
         ✓ F1.24 on a real path (seed 5): the player's first all in, the men answer, the showdown waits on his cards, and Vince's huh is heard whole in that quiet; the same talk with and without  25211ms
         ✓ F1.26 heard on a real path (seed 34): the second shown bluff of the night, the men's answer said at the first, and Vince's scoff is heard whole; all three shown, a story covers the second and the scoff comes after the third; the same talk with and without  92267ms
     Test Files  1 passed (1)
          Tests  2 passed | 45 skipped (47)
       Start at  11:57:03
       Duration  120.62s (transform 2.33s, setup 0ms, import 2.97s, tests 117.48s, environment 0ms)
    vitest exit 0
    ended 4:59 AM MT; git status --short lines: 0

- The sound and its speaker, asserted by both tests and passed: the one row under the key `wordless:Vince` is `[tick, "play", id, "Vince.mouth"]`, written on the tick before the sound's first tick (his step at T writes the row of T - 1), and no stop row. F1.24: play row on 32,331, heard 32,332 to 32,378 (46 ticks, 0.77 s). F1.26: path one play row on 79,508, heard 79,509 to 79,544; path two on 79,300, heard 79,301 to 79,336 (35 ticks, 0.59 s).
- His face, asserted and passed: it wears the row from the sound's first tick for its length and lets go on his next puppet step: F1.24 48 ticks (the bar: 42 to 49), F1.26 35 ticks both paths (the bar: 31 to 38).
- The same talk with the sounds and without: asserted and passed in both (for F1.24 the lines, happenings and actions, tick for tick; for F1.26 as its test's name says).

## What this does not show

- A browser playing either file: not run for this paper. The live player of the page is run in Node by `tests/sound.wordlesscut.test.ts`.
- The 23 other stand-in rows of the sound have no approved take and stay as they are: `sound.tape.load`, `sound.voice.F1.15`, `F1.17` (takes bought, none passed or allowed) and 20 voices never bought.
