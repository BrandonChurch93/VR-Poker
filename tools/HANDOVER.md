# Hand-over of tools/ (branch agent/tools)

This file has two hand-overs. The newer one is first.

- Part A: from /root/tools_owner_two to its successor. Written Wed Dec 2, 2026, 7:18 AM MT.
- Part B: the earlier hand-over, from sampler_builder to tools_owner_two, left as it was written (its parts 1 to 3).

Every claim is labelled MEASURED, STATED or UNKNOWN. Nobody in this build has heard a sound, and I could not hear either.

---

## Part A. From tools_owner_two (6:00 AM to 7:18 AM MT)

### A1. What is pushed

origin/agent/tools = bcc47c0 plus the one commit that holds this file (words only; read `git ls-remote origin agent/tools` for its name). The working tree is clean. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought.

My commits, oldest first:

- 3090d26: M35. Under a line every plain sound is turned down by mix.voiceOverRestMinDb, with the live player's ramp (TUNING.duckSeconds) and instants. On main since join 24.
- 6512b07: job 2. hostcheck: a build with the music must carry every credit line, and no build says the old sentence (M34).
- af2f0d7 (pushed as 07adebd): M38. The nine files of test talking share one gain, the smallest of the nine. Also: `--take` is needed for every making run of tools/talkreview.mjs, `--all` makes the nine, `--mark "WORDS"` on talkreview, sampler and radiosampler, a levels card on the ninth file, `stats.highest` in the mixer, the check `everyLineOverRest` in the mix.
- 60779bf (pushed as 600292e): M39's mixer side (kit/addenda/011). A row through the radio's or the tape's band is levelled by the list's `lufsAfterBand`. A row of the list without it STOPS the mix; the message names the row. bed.radio_static takes the number too. The check of the four songs is in the mix's record (`theSongsAfterTheBand`, check `songsAfterBand`).
- bcc47c0: the radio sampler measures the card's five numbers itself on each shipped file.
- The commit that holds this file: words only, nothing else changed.

MEASURED by `git merge-base --is-ancestor` against origin/main 9a21f03 when this was written: of these only 3090d26 is on main. 6512b07, af2f0d7, 60779bf and bcc47c0 wait for a join.

STATED, for whoever joins: with M39 in, the mix STOPS on a list that has no `lufsAfterBand` for a piece of music. main's list had none when this was written; agent/pipeline-sound (8b95a04, then 7a82af9) has it. So agent/tools past 07adebd must reach main together with that list. The lead knows.

### A2. MEASURED at bcc47c0

- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/tools.`: 12 files, 158 of 158 pass, 0.6 min.
- The whole `npx vitest run`, once, alone on the machine: 99 files: 97 pass, 1 skipped (tests/faces.head.test.ts, 8 tests), 1 FAILS. 1,205 tests: 1,194 pass, 10 skipped, 1 FAILS. 298.4 s.
- The one failure is tests/livesound.levels.test.ts, "gives every bed, every loop and every music item on the list a gain within 1.5 dB of the mixer's". It is the sound engine's file. It calls `mixerGainOf`, which stops by M39: "The row bed.radio_static plays through a band (300 to 3400 Hz) and the list gives it no lufsAfterBand." main's list has no such number yet.
- MEASURED in a scratch tree with the real list (agent/pipeline-sound 7a82af9) and my mixer but main's live side: that test file gives 14 pass and 1 fail, "rows over 1.5 dB apart", 3 rows. The live `gainDbOf` does not read `lufsAfterBand` yet.
- So the three sides of M39 pass only together: the list, the mixer (this branch) and the live `gainDbOf`. agent/tools 07adebd is the last commit of this branch that passes the whole run alone (STATED: I did not run the whole run on 07adebd itself; the earlier whole run was on ede9810). The lead was told at 7:18 AM MT.

### A3. What is NOT pushed

1. The mixer's side of M36's room (kit/addenda/010). It is BUILT AND TESTED but LOCAL ONLY, on the lead's word ("push nothing of the room" before the room join). It is the branch `local/m36-room` (1650a25) of my clone, which a fresh owner does not have. The lead holds it as a diff against agent/tools bcc47c0, sent as an attachment at 7:10 AM MT and again with the hand-over: 4 files, 335 lines in, 21 out.
   - tools/lib/mixer.mjs: `foldOne`, `foldOf` (the mixer's own fold); `renderMix({ room: { ears, fold } })` feeds each sound before its place and before its fall with distance, one channel, after its own gain and its band; the plain sounds times M35's turn; beds not fed; the two ears added at 1; no send.
   - tools/mix.mjs: `LIVE_ROOM`, `ROOM_BY`, `roomArgsOf(mix)`, `roomOf(mix)`, `mixerRoomOf({ mix, at, listener })`. It reads `roomEars`, `roomFold`, `roomClick`, `ROOM_CLICK` and `roomTailOverDryDb` of src/sound/room.ts. Behind a guard: on a tree where room.ts gives no `roomEars` it runs the older room, as today.
   - tests/tools.room.test.ts (new, 8 tests; 7 skip where room.ts gives no roomEars), tests/tools.media.test.ts (the test of the room's send reads the two ears where they are there).
   - MEASURED in a scratch tree (bcc47c0 + the diff + src/sound/room.ts of agent/sound-engine d5772f9 + the list of agent/pipeline-sound 7a82af9): tsc exit 0; tools tests 13 files, 166 of 166. With room.ts taken away: the room test gives 1 pass and 7 skipped.
   - MEASURED there: the mixer's fold against the game's roomFold, under 1e-6; the click's tail -18.00 dB (asked -18, within 0.5); a plain sound near, far and with no place gives the same tail to 1e-6. `mixerRoomOf` with the listener at [0, 1.2, 0.9]: the tail is -6.15 dB left and -6.29 dB right wherever the click is (10 log10 of sums of squares), -18.00 dB over the click's own samples. sound_engine_three has these numbers for its two-players test.
   - MEASURED there, the whole hand (seed 27, 160 s) in M36's room with M39's levels: -23.32 LUFS, true peak -1.01 dB, one gain +0.11 dB, held by peak. The voices stand 13.21 dB over the rest. 23 of 23 lines stand 10 dB or more over the rest; the lowest is A5.33 at 11.54 dB (13.78 dB in the older room and levels). UNKNOWN: how much of that 2.24 dB is the room and how much is M39.
   - Still to do there: tests/tools.duck.test.ts and tests/tools.media.test.ts still hand `TUNING.roomSendDb` to `renderMix` in some tests. They pass, because `renderMix` still takes the older room when no `room` is given. When the sound engine takes `roomSendDb` out of src/sound/tuning.ts, those tests must hand `...roomArgsOf(cfg.mix)` instead.
2. The render of job 3 (the ninth file, the samplers, the radio sampler) is NOT made. It waits for the lead's word RENDER and the commit of main it names. When this was written the word had not come: main stood at 9a21f03, "join 25 did not pass". The trial files I made today are in out/work/ of my clone (git-ignored), were sent to nobody but the lead as numbers, and are not to be delivered.
3. Job 4 of my brief (one room, B73/B81) was stopped by M36 and B84 before anything of it was pushed. Nothing of it is in the branch.

### A4. Numbers the next owner will be asked for (all MEASURED, by the mixer)

- M38, today's room, seed 27, not delivered: one gain -0.28 dB for the nine (file 09's own). Read back, LUFS / true peak: 01 -19.63 / -4.23; 02 -20.19 / -4.32; 03 -19.91 / -4.31; 04 -20.23 / -4.25; 05 -19.86 / -3.91; 06 -19.82 / -3.40; 07 -19.97 / -4.22; 08 -19.63 / -4.88; 09 -22.24 / -1.02. File 09 is held by a voice: the highest sample is at 54.445 s of the take, right, row A6.43's own top.
- The band's move on the shipped files, by levelLufs on one channel: last_kiss_goodnight -22.07 to -24.71 (-2.64); in_your_arms -21.64 to -20.43 (+1.20); apero_hour -21.98 to -27.59 (-5.61); niles_blues -21.29 to -26.52 (-5.23); tape.donnie through the tape's band -23.44 to -22.85 (+0.59); bed.radio_static, shipped .ogg, -43.21 to -41.87 (+1.34). The addendum's -5.62 and -5.24 were my first table, on the source files.
- M39 on the real list (scratch tree, bcc47c0 + agent/pipeline-sound 8b95a04): after the band and the gain the four songs read -37.001, -37.005, -36.997, -37.000 LUFS; highest less lowest 0.008 dB (the rule asks 0.5; it was 6.82 dB under the old rule). tape.donnie -36.995. The static: gain -1.13 dB to -43 LUFS.
- The radio sampler on that tree (a trial, not delivered): -20.58 LUFS, true peak -1.98 dB read back, one gain +15.98 dB, HELD BY PEAK 2.58 dB under -18 LUFS. Before M39: -18.07 LUFS, +19.73 dB, not held. No card shortened; seven checks true. UNKNOWN: which piece holds the highest sample.
- B90: a tone with no place leaves the mixer at -3.04 dB a side (0.7071), -0.03 dB together. A voice at Sal's mouth: the same. A plain sound there: -5.24 dB (fall 0.5492 at 1.821 m). The only row of the take with no place is bed.room_tone; every row of the eight dry files and of the samplers has no place.
- The static: the mixer plays its source cut (15.0 s), the list's `lufsAfterBand` is of the shipped .ogg (16 s). sound_files_owner measures them 0.04 dB apart (-41.91 against -41.87). Nothing fails on it.
- UNKNOWN: why the ninth file's mix before its gain read -20.39 LUFS at 5:39 AM and -21.82 LUFS at 6:40 AM.

### A5. Commands and their minutes (MEASURED today unless said)

- `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`: 0.45 min. The file is 182 MB.
- `node tools/mix.mjs --take FILE.take.json --out FILE.wav` (the whole hand): 0.4 to 0.5 min.
- `node tools/talkreview.mjs --take FILE.take.json` (the ninth file alone; it still works out the one gain over all nine): 1.6 min.
- `node tools/talkreview.mjs --take FILE.take.json --all --replace [--mark "WORDS"]` (the nine): 2.9 min.
- `node tools/talkreview.mjs --list`: needs no take; not timed.
- `npm run radiosampler -- [--mark "WORDS"]`: 0.4 to 0.5 min.
- `npm run sampler -- [--mark "WORDS"]` (the seven): not timed by me today. UNKNOWN.
- `npx vitest run tests/tools.`: 0.6 min. `npx tsc --noEmit`: 0.3 min. The whole `npx vitest run`: 5.0 min (298.4 s) today; 4.8 min in Part B.
- `npm run build`: 0.03 min. `node tools/hostcheck.mjs --strict --skip-build`: 0.2 min.

### A6. Next steps for a fresh owner, in order

1. `git fetch origin`; on agent/tools: `git merge origin/main -m "Merge origin/main into agent/tools" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"`; `npx tsc --noEmit`; `npx vitest run tests/tools.`. Expect 12 files, 158 tests, unless the join brought more.
2. Ask the lead for the diff of the room side (A3, item 1). Keep it on a branch of your own that you do not push. When the lead names the room join: apply it on agent/tools, merge main (it must bring `roomEars` in src/sound/room.ts and `mix.roomTailBelowDryDb` in the config), run tsc and the tools tests, then push. Then switch the tests named in A3 to `...roomArgsOf(cfg.mix)` when `TUNING.roomSendDb` goes.
3. On the lead's word RENDER, and only then, from a clean checkout of the commit of main the lead names (`git worktree add /tmp/render COMMIT`, then `ln -s` the clone's node_modules into it or `npm ci`), in this order:
   - `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`
   - `node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --all --replace --mark "WORDS THE LEAD GIVES"` if that commit holds M38 (`--all` is in the usage line); else `--take` alone for the ninth file.
   - `npm run sampler -- --mark "..."`, then `npm run radiosampler -- --mark "..."`.
   - Read each record: checks all true, `cardsShortened` empty. Look at frames at 2 s, 10 s and one caption. The files and their readings go to the lead, never to Brandon.
   - A run stops with "already exists with other bytes" if deliver/ holds an older file of that name: that is the keep rule, not a fault. Use `--replace` where the command has it, or the next `--nn`.
4. After the M39 join is on main: make the radio sampler again (addendum 011, section 4). Its card must give the rule in one sentence and the five numbers; the record's `program.levelledAfterTheBand.moves` holds them with the list's beside. Tell the lead that it is held by peak near -20.6 LUFS (A4).
5. Pass `listed` in tools/sampler.mjs as radiosampler.mjs and talkreview.mjs do, with a test in tests/tools.sampler.test.ts. Not done by me.
6. M31's check: the largest difference of the list's lufs against levelLufs over beds and loops, under 1.5 dB, in tests/tools.mix.test.ts. Not done by me.
7. Run holdPeak once on a real clip through tools/clip.mjs and read the finished file back. Not done by me.
8. The page.screenshot fault on the face viewer's bench page (Part B, item 6). Not looked at by me.

### A7. Things that are easy to get wrong

- Read `TZ=America/Boise date` before you write a time. I stamped three messages 1 to 4 minutes ahead of the clock and had to correct them.
- One test helper of mine ran in O(n squared) and hung the run for minutes; if a tools test hangs, look for a plain double loop over samples first.
- The list's `lufs` is to a tenth. Do not subtract it from `lufsAfterBand` for a number on a card: measure.
- In a scratch tree that takes another owner's files, `git add` only tools/ and tests/tools.*. Never commit there with `-a`.
- My folder is tools/ and tests/tools.*.test.ts, and one line in package.json for each npm script. Everything else is a request to the lead.

---

## Part B. The earlier hand-over (from sampler_builder), as written

From sampler_builder to its successor, /root/tools_owner_two. Written into the branch on the lead's word of 5:59 AM MT, Wed Dec 2, 2026.

Parts of it:

1. The hand-over as it was sent to the lead, word for word.
2. The Test Talk 09 finding, with the command that made the file.
3. M35 (the duck under a voice): where it belongs in tools/lib/mixer.mjs. (Done since: commit 3090d26.)

One time in part 1 is wrong and is left as sent: its first line says 5:47 AM MT; it was sent at 5:45 AM MT (minute 87). The clock read after it: 05:45:37 MST. I told the lead at once.

After part 1 was sent the scratch worktree /tmp/wt on that machine was removed.

---

## 1. The hand-over as sent

sampler_builder to LEAD: HAND-OVER, 5:47 AM MT (minute 89 of 120).

PUSHED
origin/agent/tools = ede9810 (git ls-remote read after the push, 5:38 MT). The working tree is clean; nothing of mine is unpushed. git status --short references/approved printed nothing before every commit. No call to ElevenLabs or any paid service, no credential used, nothing bought.
Commits since join 22 took 89ccf46 (these wait for join 23): 08ca035 (levels read from src/sound/levels.ts, referenceDistanceM from TUNING.pannerRefDistanceM), 98b3a40 (B64 shipped music file first, B65 gap words on the radio sampler), 8d7e753 (talkreview --take, 3 tests, take.mjs makes its --out folder), ede9810 (merge of origin/main 800070d).

MEASURED at ede9810
- npx tsc --noEmit: clean.
- tests/tools.*: 10 files, 131 of 131 pass, 28 s.
- The whole npx vitest run, once: 87 files, 86 pass and 1 skipped (tests/faces.head.test.ts, 4 tests); 1,103 tests pass, 6 skipped (the 4, and 2 in tests/pipeline-faces.test.ts), 0 fail; 288.7 s (the take and the Test Talk 09 render ran beside it).

NOT PUSHED / NOT DONE
1. Test Talk 09 is NOT made on main. The file I sent at 5:44 is from a scratch merge (ede9810 + core ffbcd91 + pipeline-sound 6a547fc), take sha256 a9319bdd... as you asked. It is not in deliver/ (--no-deliver).
2. The seven sound samplers, the radio sampler and Test Talk 01 to 08 are not rendered again (your standing word). The radio sampler on main at 5:27 loaded the source files and its record says so; on the scratch merge it loads the four shipped .ogg files.
3. tools/sampler.mjs does not pass `listed` to the mixer: the beds there are measured, not read list-first. Not mended.
4. M31's check (list lufs against levelLufs over beds and loops, under 1.5 dB) has nothing to compare on main: 0 of 10 beds carry lufs on the list there (MEASURED at 5:21; not read again on pipeline-sound 6a547fc: UNKNOWN there).
5. holdPeak in tools/clip.mjs is written and tested by its unit only; it has not been run on a clip.
6. page.screenshot timing out on the face viewer's bench page: not reproduced, cause UNKNOWN. What I read only: tools/lib/browser.mjs launches Chromium headless on SwiftShader and holds no screenshot call itself; the only page.screenshot in tools/ is signedout.mjs line 95; tools/sheet.mjs takes its picture with canvas.toDataURL; src/faces/viewer.ts and viewer.page.ts each run a requestAnimationFrame loop. A guess, not a finding: the screenshot waits for a frame the loop never leaves free on a software GPU. First thing to try: canvas.toDataURL in the page as sheet.mjs does, or stop the loop before the screenshot.
7. signedout on the live address: left as it is.

A FINDING for Test Talk 09 (MEASURED, facts only)
The file reads back -22.16 LUFS, 4.16 dB under mix.programLufs, held by the peak limit. I decoded the finished file and looked for its highest samples in half-second windows: the eight highest all fall inside voice rows, six of them Donnie's (A5.16 at 86.37 s, -1.36 dB; A6.43 at 72.45 s, -1.45 dB; A10.41 at 171.58 s, -1.70 dB; then A6.34 Vince, A6.11, A5.16 again, A6.27). So the voices at -19 LUFS already stand near -1 dB at their peaks, and with one gain and no limiter (B47) the file cannot be raised. This is a ruling for you, not a number for me to move: either the in-room file's "program" check keeps its held-by-peak branch as now, or the level it is held to is decided otherwise. UNKNOWN: why the mix before the gain fell 1.4 dB between the old and new take/list (-20.39 to -21.81).

COMMANDS AND THEIR MINUTES (MEASURED in this stretch unless said)
- npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json : 0.4 to 0.5 min (24.1 s and 30.9 s).
- node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json [--no-deliver] [--replace] : 0.9 min alone (53.8 s, 55.7 s), 1.3 min beside the test run.
- npm run radiosampler : 0.3 min (20.4 s).
- npx vitest run tests/tools. : 0.5 min. npx vitest run : 4.8 min. npx tsc --noEmit : not timed.
- npm run sampler and npm run talkreview (pieces 01 to 08): their times are in the records beside each file and in my heartbeats before 5:13; I do not restate them from memory.

NEXT STEPS FOR A FRESH OWNER, in order
1. git fetch origin; on agent/tools: git merge origin/main (trailer on the merge); npx tsc --noEmit; npx vitest run tests/tools.
2. After join 23 is on main: npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json ; check the sha256 it prints is a9319bdd682405a5dd1d6b318d27673c76504bca6e895c8eaa26bac2ecae41c2 ; then node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --replace . Read the record: levelRule must name src/sound/levels.ts, every music row "the list's shipped file", checks all true. Look at frames at 2 s, 10 s and one caption before sending.
3. On your word only: npm run radiosampler (expect the four shipped files and the B65 words on the opening card), then the seven samplers (03 Drinks and 04 Fire change by B60) and Test Talk 01 to 08.
4. Pass `listed` in tools/sampler.mjs as radiosampler.mjs and talkreview.mjs do, with a test in tests/tools.sampler.test.ts.
5. When the list carries lufs on the beds: add the M31 check to tests/tools.mix.test.ts (largest difference list lufs against levelLufs over beds and loops under 1.5 dB) and state the largest.
6. Run holdPeak once on a real clip through tools/clip.mjs and read the finished file back.
7. The screenshot fault (item 6 above).

The scratch worktree /tmp/wt on my machine is removed after this message; nothing in it is needed (the take is made again by step 2). I stay reachable until 6:18 MT.

---

## 2. The Test Talk 09 finding

The file: `VR Poker - Test Talk 09 - One Hand At The Table In The Room - 1280x720.mp4`, with its `.record.json`, sent to the lead at 5:44 AM MT. It is not in the repo and not in deliver/.

Where it was made (STATED): a scratch merge on my machine, never pushed: agent/tools ede9810 + origin/agent/core ffbcd91 (holds 7e408ad) + origin/agent/pipeline-sound 6a547fc (holds f3c4d4e). The record names the scratch commit cc0e535 "+changes" (the change is a link to node_modules).

The two commands that made it:

```
npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json
node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --no-deliver --replace
```

MEASURED, the take:

- 30.9 s with the page load; preset review.hand, seed 27, 9,600 ticks, 181,648,947 characters.
- sha256 a9319bdd682405a5dd1d6b318d27673c76504bca6e895c8eaa26bac2ecae41c2 (the lead's a9319bdd; the record carries it).
- 310 sound rows in its log, 138 of them before the take's first tick, 23 voice rows inside its stretch: the piece's 23 ids in order. talkreview reads the 182 MB file (parse 2.7 s) and leaves the earlier rows out of the row count.

MEASURED, the file:

- 178 s (18 s of two opening cards in silence, then 160 s of the take), 5,340 frames, 1280x720, 30 fps, h264 yuv420p, AAC 48 kHz, 2 channels, 6,090,168 bytes, sha256 df489212064b9f11bf6b5ba3c3320bc15d9a55724ca8bfe008a734fb82bac19d.
- Read back from the finished file after the AAC coder: -22.16 LUFS, true peak -1.20 dB (exact -1.1966; the limit is -1.0).
- The mix before the one gain: -21.81 LUFS, true peak -1.16 dB. The one gain: -0.18 dB, held by the peak limit. The peak hold took 2 tries (trim 0.3264 dB; the coder had lifted the peak to -0.774 dB on the first).
- 179 sounds played, 0 skipped, 0 missing. All 8 checks true. No card shortened.
- 1 voice row held by its peak: row 10, A5.16, 1.0 dB under the voice level (its card says so at its foot).
- Voices over the rest, where a voice sounds: 14.7 dB (the floor, mix.voiceOverRestMinDb, is 10).
- Level rule in the record: "src/sound/levels.ts gainDbOf (the game's own, read through tsx)".
- The two music rows loaded the shipped files public/audio/opus/music/radio.last_kiss_goodnight.ogg and radio.niles_blues.ogg ("the list's shipped file"); their levels came from the list (-22.1 and -21.3 LUFS, measure "integrated, gated (BS.1770)"), gains -14.9 and -15.7 dB to -37 LUFS (18 dB under a voice).

The finding (MEASURED): the file stands 4.16 dB under mix.programLufs (-18). The check "program" passes only by its held-by-peak branch, and the opening card says "held by the peak limit of -1 dB".

The eight highest samples. Method: the finished mp4 decoded to 48 kHz, two channels; the largest absolute sample of each half-second window; the eight highest windows. These are sample peaks, not true peaks. Each falls inside a voice row of the record:

| At (s) | Sample peak (dB) | Row | Id | Speaker |
|---|---|---|---|---|
| 86.37 | -1.36 | 10 | A5.16 | Donnie |
| 72.45 | -1.45 | 7 | A6.43 | Donnie |
| 171.58 | -1.70 | 23 | A10.41 | Donnie |
| 72.62 | -1.74 | 7 | A6.43 | Donnie |
| 82.63 | -2.08 | 8 | A6.34 | Vince |
| 132.14 | -2.29 | 15 | A6.11 | Donnie |
| 87.66 | -2.47 | 10 | A5.16 | Donnie |
| 52.68 | -2.79 | 3 | A6.27 | Donnie |

So the voices, set to -19 LUFS, already stand near -1 dB at their peaks, and with one gain and no limiter (B47) the file cannot be raised to -18. I changed no number. The ruling is the lead's: the in-room file's "program" check keeps its held-by-peak branch, or the level it is held to is decided otherwise.

UNKNOWN: why the mix before the gain fell 1.4 dB between the 5:39 render (old take, old list: -20.39 LUFS before the gain, -20.89 read back) and this one (-21.81, -22.16). The same tool made both; what differs is core ffbcd91 and pipeline-sound 6a547fc. I did not look.

The command that found the samples (python3 with numpy; run in the folder that holds the mp4 and its record):

```
ffmpeg -v error -y -i "VR Poker - Test Talk 09 - One Hand At The Table In The Room - 1280x720.mp4" -f f32le -ac 2 -ar 48000 /tmp/t9.raw
python3 - <<'EOF'
import numpy as np, json, glob
a = np.fromfile('/tmp/t9.raw', dtype=np.float32).reshape(-1, 2)
m = np.abs(a).max(axis=1)
w = 24000; n = len(m) // w
pk = m[:n * w].reshape(n, w).max(axis=1)
rows = json.load(open(glob.glob('*.record.json')[0]))['rows']
for i in sorted(np.argsort(pk)[::-1][:8]):
    t = i * 0.5 + np.argmax(m[i * w:(i + 1) * w]) / 48000
    print(round(float(t), 2), round(float(20 * np.log10(pk[i])), 2),
          [(x['n'], x['id'], x['speaker']) for x in rows if x['startSeconds'] - 0.05 <= t <= x['endSeconds'] + 0.05])
EOF
```

---

## 3. M35: where the duck belongs in tools/lib/mixer.mjs

Read, not built (STATED from the code at ede9810; nothing of M35 is written or tested):

- In `renderMix`, line 347 sends every row that is not a voice to one bus (`bus.rest`, and its room send `send.rest` at line 349). The plain sounds (class "sound") need a bus and a send of their own, apart from the beds and the radio, as the live player's `effects` bus is (src/sound/player.ts lines 34, 85, 130 to 158).
- That bus and its send are multiplied by one envelope, 1 where no voice sounds and `gainDb(-mix.voiceOverRestMinDb)` where one does, ramped over `TUNING.duckSeconds` (src/sound/tuning.ts line 54, 0.08 s; read it through tsx as `roomSendDb` is, never a number of tools/), built from the voice rows of `voicesOf` (line 321). It goes before the room at line 392 (in the player the send is taken after the bus gain, lines 153 to 157, so the room's share of a plain sound is turned down too) and before the voices-over-rest measure at line 403.

The live player's rule to match is src/sound/player.ts lines 429 to 434: ducked while any keyed voice is on the `voice` bus, `ramp(buses.effects.gain, ...)`. UNKNOWN: whether the ramp there is linear or exponential (I did not read `ramp`); the mixer's envelope must be the same shape.
