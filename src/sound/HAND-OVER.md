# HAND-OVER of src/sound (the sound engine's second owner)

Written Dec 2, 2026, Mountain Time. Branch `agent/sound-engine`. Nobody in the build can hear:
nothing here says how anything sounds. Every number is marked MEASURED (I ran it and read it),
STATED (someone else said it, or it follows from a rule and was not run) or UNKNOWN.

## What is pushed

| Commit | What |
|---|---|
| 5f81b17, 0bed4ab | Job 1. `levels.ts`, the one rule of levels (M31), and the live player on it |
| a151e00 | Job 2. The order of a sound's pieces is by `peakDb` and by nothing else |
| 121f509 | Job 3. tests/livesound.levels.test.ts: the mixer's gain (`mixerGainOf`) against the live player's |
| fb61d43 | Job 4. The radio's four pieces pinned by tests; `firstLoad: false`; music never in the first load |
| 0f3a12f | B65: the radio's gap is the room's, `TUNING.radioGapSeconds` is gone. A skipped row is kept by name |
| e4164e3, 4caf576 | Job 5. Measures on the browser's own graph; `npm run sound:takepeak`; the list's timing of a line handed through |
| the commit of this file | Job 6. README.md and this file |

## What is done, by job

1. **The one rule** (`levels.ts`). Voice to `mix.voiceLufs`, held by its own peak (B50). Bed (the
   ten ids of group `beds`, B60) to voice minus `mix.bedsBelowVoiceDb`. Radio to voice minus
   `mix.radioBelowVoiceDb`. Any other sound as loud as its file. A row with a level does not fall
   with distance; a plain sound does (B61).
2. **Ranking** by `peakDb` only (`bookFromManifest`). MEASURED: 71 items with more than one piece,
   0 changed place when `lufs` came onto the list. The night's log did not change (see determinism).
3. **M31 test.** MEASURED on a scratch join never pushed (this branch + origin/agent/tools ede9810 +
   origin/agent/pipeline-sound 6a547fc): 21 rows of beds, loops and music on the list, 21 compared,
   0 skipped, the widest 0.000 dB apart. MEASURED on this branch alone (main's list has no `lufs` on
   the beds yet): 5 compared, 16 skipped for no `lufs` on the list, each named by the test.
4. **The radio.** Order, gap, static, per-piece level, the speaker chain and the room's send are
   pinned by tests/livesound.radio.test.ts. MEASURED: one round of the four pieces is 48,210 ticks.
   MEASURED on the made-up site and on the real list: the first load is 6.30 MB for the button's
   share and 7.00 MB in all; music (17.14 MB opus, 22.52 MB mp3) is not fetched in it. Budget
   `budgets.site.firstLoadMb` 25.
5. **Three measures**, below.
6. **README.md** and this file.

Also done on the lead's word: the list's timing of a voice line is handed through `readManifest`
(`Item.timing`, `lineTimingFrom`, `sound.lineTiming`). MEASURED on the shipped list: 76 lines, 76
with a timing, 423 words, 3 with `passed` false.

## The measures of job 5

All in the build's headless browser, the real player on the browser's own graph, rendered offline
(`testing/offline.ts`), unless said.

| What | Number | Mark |
|---|---|---|
| B64: the same 1000 Hz tone in both channels of a music piece, out of the radio's bus | -39.123 dB of full scale | MEASURED |
| the tone in a one-channel piece | -39.123 dB (both over one: 0.000 dB) | MEASURED |
| the tone in the left channel alone | -45.143 dB (over one: -6.021 dB) | MEASURED |
| so one channel is made as | the mean of the two | MEASURED |
| the radio's band at 1000 Hz, over the row's own gain | +0.89 dB | MEASURED |
| does the mixer's band lift the same tone the same | | UNKNOWN |
| (c) the room in the browser: one test click (1000 Hz, 5 ms, -6 dB) at `TUNING.roomSendDb` -14, tail energy over dry energy | -28.64 dB, the same as a plain sound and as a voice | MEASURED |
| the mixer's own room, same click, same send (`roomOf` of tools/mix.mjs on the scratch join) | -17.87 dB | MEASURED by me on the scratch join |
| the two rooms apart | 10.77 dB | MEASURED |
| (b) true peak of the live mix over `hand.whole`, seed 1987, 6840 ticks, main's list | -3.45 dB, 2.45 dB under `mix.truePeakMaxDb` (-1.0) | MEASURED |
| the same on the list of pipeline-sound (beds with `lufs`) | -3.41 dB, 2.41 dB under; -3.49 dB with the room shut | MEASURED |
| where the peak is | tick 1901 of the take, while `line:Sal` and five beds sounded | MEASURED |
| samples over full scale | 0 | MEASURED |
| rows of the take silent in that render | 41 line ids are not on the list (not shipped); 24 rows from before the take's start were too late to start | MEASURED |
| the peak once every line of the take ships | | UNKNOWN |
| (a) the one row skipped in the live night at 3:45 AM (249 of 249 files loaded, playing 5, 1 skipped) | said by the engine's first owner | STATED |
| which row it was, and why | | UNKNOWN |
| the same looked for in three runs of the live page (seed 1987, tier rough): pressed after all sound was in (960 ticks); pressed at once when the button showed (1564 ticks); pressed at once with every sound file held back 1.5 s (1136 ticks) | 0 skipped in all three | MEASURED |
| the one-shots of the first 1700 ticks of a quiet live night | only `fan.tick`, every 80 ticks from tick 79 | MEASURED |
| the page's own bytes when the button shows | 7.13 to 7.15 MB in 27 to 29 responses (js 1.58, json 0.93, glb 1.02, png 1.96, sound 1.64 to 1.66) | MEASURED |
| the page's own bytes when nothing more is fetched and nothing is pressed | 12.50 MB in 307 responses (sound 7.01) | MEASURED |
| files loaded when the press comes at once | 22 of 295 at tick 32; all 295 by tick 1084 | MEASURED |

The peak of (b) was read with the mixer's own `truePeakDb` (tools/lib/mixer.mjs). Every file was
loaded before the render and the master was open from the first sample, so it measures the graph and
the levels, not the loading and not the fade of the press.

## What is not done, and what differs

- **The skipped row is not found.** From 0f3a12f the stats line names the first eight skipped rows
  (id, piece, tick, the state of the file). `src/main.ts` does not wait for `sound.buttonReady()`
  before "Sit down" (the engine owner's, a known open item): a one-shot whose file is still on its
  way on its tick is skipped. That this was the cause at 3:45 AM is a guess, not a finding.
- **The two rooms are 10.77 dB apart** on the test click with one send number. Which room moves is
  not mine to choose. Nothing was changed.
- **The radio's band lifts 1000 Hz by 0.89 dB** (two second-order filters at the browser's default
  Q of 1). Not changed: the mixer's band should be measured the same way first.
- **The tape's 8 dB** (`TUNING.tapeAboveRadioDb`) is in the live player only (`liveLevelOf`). The
  mixer does not know it. The lead's word (5:21 AM): it goes into `levels.ts` in Phase 6, so that
  both read it. Nothing plays the tape yet.
- **Ducking.** The live player lowers the table's sounds `mix.voiceOverRestMinDb` under a voice.
  The mixer does not.
- **Two radio orders.** The room's queue is the game's. `radioAt` here is only for the made-up test
  night and the fetch ahead (B65).
- **Music lengths.** The room times a piece by the config's length (186.2 s); the list says
  186.175 s. The lead put it to the room's side.
- **On this branch alone `npx tsc --noEmit` gives 5 errors and the whole `npx vitest run` 3
  failures**, all in tests/tools.radiosampler.test.ts (the tools' test as it is on main reads
  `TUNING.radioGapSeconds`, which B65 took away). MEASURED: 0 tsc errors and tests/livesound 113 of
  113 on the scratch join with the tools' tip ede9810, which no longer reads it. The whole run on
  that join was not made by me: STATED that it ends with join 23, until the lead's run says so.
- **The offline measure of a take loads every file first.** A measure of a real, late-loading
  night's peak is not made.

## The commands, and how long each took here

| Command | Took | Result when last run |
|---|---|---|
| `npx tsc --noEmit` | 1 s when run again; the first run after a merge is longer and was not timed | 5 errors, all in tests/tools.radiosampler.test.ts (see above); 0 on the scratch join |
| `npx vitest run tests/livesound` | 18 s | 113 of 113 in 9 files |
| `npm run -s determinism -- --preset hand.whole` | 34 s | every check passed; 6840 ticks; sha256 bfd89b5c2e162d8efc16e8abc7aff2b5b4091fd8618c77147ffe91f63dc0056c, the same through every job |
| `npm run take -- --preset hand.whole` | 10 s | the take in out/work/takes/ |
| `npm run -s sound:takepeak` | 10 s | true peak -3.45 dB, under by 2.45 dB |
| `npx vitest run tests/livesound.browser` | 2 s | 2 of 2; prints the B64 and the room numbers |
| `npx vitest run` (the whole, alone) | 4 min 27 s (5:49:10 to 5:53:37 AM MT, nothing else running) | 1125 tests in 90 files: 1116 passed, 3 failed, 6 skipped. The 3 failures are all in tests/tools.radiosampler.test.ts (not mine; it reads `TUNING.radioGapSeconds`, gone by B65; mended on the tools' tip ede9810) |

Before every push: `git fetch`, merge `origin/main` (never rebase, never force), then the first
three rows. `git status --short references/approved` must print nothing before a commit. Every
commit message ends with `Co-authored-by: Perplexity <noreply@perplexity.ai>`, once.

## Next steps for a fresh owner

1. After join 23 is on `origin/main`: merge it, run the first three commands. Expect tsc 0 errors
   and M31 "21 compared, 0 skipped". If M31 skips a row, the list has lost a `lufs`: tell the lead.
2. Run `npm run take -- --preset hand.whole` and `npm run -s sound:takepeak` on the joined tree and
   set the true peak beside -3.41 dB.
3. Find the skipped row: open the live page with `?mode=live&stats=1&seed=1987`, play a hand with
   the hands (throw a chip, deal), and read the stats line. It names the row. If it is a file still
   on its way, the mend is the engine owner's (wait for `sound.buttonReady()`), not this folder's.
4. Ask the lead which room moves (10.77 dB apart), and whether the band's 0.89 dB at 1000 Hz stays.
   Then one number changes in `tuning.ts` or in the mixer, and tests/livesound.browser.test.ts
   prints the new one.
5. Phase 6, the tape: move the 8 dB from `liveLevelOf` (player.ts) into `levels.ts`, so that
   `mixerGainOf` gives it too, and add the tape's row to the M31 test.
6. Never: a call to ElevenLabs or any paid service; a change under `public/audio/`, `audio/`,
   `tools/`, `pipeline/`, `config/`, `kit/`, `src/core/`, `src/main.ts`; a kit or config number
   relaxed; Math.random or a clock in what decides what plays.
