# Hand-over of tools/ (branch agent/tools)

This file has seven hand-overs. The newest is first.

- Part 7: from /root/tools_owner_seven to its successor, on the branch `agent/tools-m36`. Written Wed Dec 2, 2026, 4:16 PM MT.
- Part 6: from /root/tools_owner_six to its successor, on the branch `agent/tools-m36`. Written Wed Dec 2, 2026, 2:20 PM MT.
- Part 5: from /root/tools_owner_five to its successor, on the branch `agent/tools-m36`. Written Wed Dec 2, 2026, 12:36 PM MT.
- Part 4: from /root/tools_owner_four to its successor, on the branch `agent/tools-m36`. Written Wed Dec 2, 2026, 10:22 AM MT.
- Part 3: from /root/tools_owner_three to its successor, on the branch `agent/tools-m36`. Written Wed Dec 2, 2026, 8:47 AM MT.
- Part A: from /root/tools_owner_two to its successor. Written Wed Dec 2, 2026, 7:18 AM MT, brought up to the lead's mail of 7:20 at 7:24 AM MT.
- Part B: the earlier hand-over, from sampler_builder to tools_owner_two, left as it was written (its parts 1 to 3).

Every claim is labelled MEASURED, STATED or UNKNOWN. Nobody in this build has heard a sound, and I could not hear either.

---

## Part 7. From tools_owner_seven (from 3:14 PM MT, Dec 2, 2026; written Wed Dec 2, 2026, 4:16 PM MT)

READ 7.3 FIRST (the render), then 7.6 (what is open), then 7.4.

The branch is `agent/tools-m36`. `agent/tools` stays where it is. Nobody in this build has heard a sound, and I could not hear either: every number below is read off samples, off a file or off a record. I say what was measured, not how anything sounds or looks.

### 7.1 What is pushed

origin/agent/tools-m36 holds everything below (read `git ls-remote origin agent/tools-m36` for the tip's name). Nothing of mine is on main unless a join took it. Nothing was forced or rebased. Every merge was made with the two `-m` lines. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought. I wrote in `tools/` and `tests/tools.*` only; no line of `package.json` changed. The two merges of agent/pipeline-sound (d0802c1a and 7e5394f1, both on the lead's word) brought the buyer's files into this branch; I changed none of them.

My commits, oldest first:

- e33c48d9: Sound Sampler 11 plays the seven cut pieces by name (the first job of 6.7; kit/addenda/013, section 3.6).
  - tools/lib/samplers.mjs: `REMADE_PIECES` names the seven (cigar.ash.1 to 3, watch.button.1 to 3, peanut.ashtray.1). The `cigar.ash` row has `blindWords: true`.
  - tools/sampler.mjs: `remadePlanOf` finds each of the seven by its name in the list (public/audio/manifest.json). It no longer looks for takes named `.note`. From `record.sfx[]` of each piece it reads `cardLine`, the buyer's one line on how the piece was cut. For the ash it also reads `wordCut.described.words`, a tool's words on the cut. A piece without `cardLine`, or an ash piece without the words, stops the tool before anything is made, and the tool names the piece. The tool writes no line of its own.
  - The card of a piece: the sound's name, what it is meant to sound like, the record's line, and at its foot the file it was made from. The ash's cards have one more small block headed "A tool's words on this cut, not a hearing: " (the lead's ruling A of 3:19 PM MT). The words are read at render time and never copied.
  - The opening card (the lead's ruling B): "7 sounds of the game, each played once: the cut pieces of M61 to M63, by name (kit/addenda/013, section 3.6)." and "Each card: the sound's name, what it is meant to sound like, the line of its record, and at its foot the file it was made from. Nobody in the build has heard any of these."
  - New checks: `everyPieceOneOfTheSeven`, `everyCardLineWhole`, `everyCardLineTheRecords`, `everyToolsWordsTheRecords`. THE OLD CHECK NAME `everyPieceBoughtOnANote` IS NOW `everyTakeBoughtOnANote` (the lead's ruling C): it holds that the take each piece was cut from is one bought on a note (its name ends `.note.wav` or `.note.remake.wav`). A reader of an older record finds the old name there.
  - The record's `order[]` rows carry `cardLine`, `cardLineAsDrawn` and, for the ash, `toolsWords` (`words`, `head`, `asDrawn`, `from`). The cards list has the line in its notes. `--remade --list` prints the seven and their lines and makes nothing.
  - tools/lib/cards.py and tools/lib/cardvideo.mjs: a block marked `"tell": true` comes back as drawn (`told`), so a check can hold the drawn words against the record's.
  - tests/tools.sampler.test.ts: 8 tests on made-up records.
- 95056a09: the manager's sentence for the levels card of a file made again (his call M73, 3:19 PM MT; the lead's mail of 3:25 PM MT). `oneGainWords` of tools/talkreview.mjs prints one of his two sentences, every number from the record:
  - Where the peak limit took something off the hand at the gain given: "Every file made again shares one gain, G dB. That is U dB under Test Talk 01 to 09 (N dB), because at N dB the peak limit took T dB off Test Talk NN."
  - Where it took nothing off: "Every file made again shares the gain of Test Talk 01 to 09, N dB."
  - Before either stands "Made again, after Test Talk NN." (it was there before; the lead let it stand). The old closing sentence ("So a voice is ... lower ...") is gone.
- 2799beb9: the third case (the lead's ruling of 3:34 PM MT). Where the hand in the room's own gain is the smaller of the two, the hand is never tried at the gain given and neither of the manager's sentences is true. The tool then makes nothing, exits 1 and names the case with its numbers (`noSentenceFault`). It prints no sentence of before M73 and none of its own. This stop comes before the stop of the floor (-2.28 dB).
- d4a13c31: the merge of main 7c7f3f10.
- aee2fa60: the blind tool's words on all seven cards of Sound Sampler 11, and the manager's call M76 (the lead's mail of 3:43 PM MT).
  - tools/lib/samplers.mjs: all three rows of `REMADE_PIECES` have `blindWords: true`. This was MY decision (M76 names the seven); the lead agreed at 3:55 PM MT.
  - tools/sampler.mjs: an answer of the blind tool that describes a sound prints as before, under "A tool's words on this cut, not a hearing: ". An answer that describes no sound is not printed. That card says, in the manager's words (`NO_DESCRIPTION_WORDS`): "The listening tool gave no description of this piece." The tool never guesses this from the words. It reads the buyer's mark `record.sfx[].wordCut.described.describesNoSound` (`NO_DESCRIPTION_FIELD`, true or false) when the field is in the list. Where the field is not there, it holds the ids in one list beside the cards' code: `NO_DESCRIPTION = ["watch.button.2"]`. `describesNoSound(id, entry, held)` is the one place that decides.
  - The record's `order[].toolsWords` keeps the answer word for word (`words`), `noDescription: true` and `by` where the answer is not printed, `asDrawn` for what the card shows.
  - tests/tools.sampler.test.ts: one more test, which names M76.
- d0802c1a: the merge of agent/pipeline-sound at ec314578 (the buyer's ship: the seven cuts, the tape's loop of 6.300 s), on the lead's word of 3:43 PM MT, for the render. THE RENDER OF THE THREE FILMS RAN AT d0802c1a (7.3).
- c6707763: Test Talk 11 and 12, Vince's laugh made again, two cuts for Brandon's ear, neither shipped (the manager's call M75).
  - `node tools/talkreview.mjs --again --one-gain DB --take FILE --piece peanut --laugh short` makes Test Talk 11; `--laugh whole` makes Test Talk 12. Each is the piece "peanut" whole, as Test Talk 07 played it, with the sound of row C6.21 taken from a cut of the laugh's new take OUTSIDE public/audio: `audio/trials/laugh/short` or `audio/trials/laugh/whole` (the buyer's folders, its commit db0ff437; `LAUGH` of tools/talkreview.mjs names them once).
  - The tool reads the cut's `record.json` (`laughSwapOf`): `row`, `seconds`, `marks[]`, `marksPass`, and of `files.opus` the `file`, `seconds`, `lufs`, `peakDb`, `sha256Whole`. It makes nothing from a record that is not whole, from a file under public/audio, or from a file whose sha256 is not the record's. The mix sets the row from the cut's `lufs` and `peakDb`, as it sets a shipped row from the list's.
  - The laugh has a card of its own after the opening card, 8 s in silence (`LAUGH.cardSeconds`, my number, agreed by the lead at 4:00 PM MT). Its words (`LAUGH_TITLE`, `LAUGH_SAYS`, `laughLines`) are the manager's frame of M75, point 7; the length, the count of marks and each missed mark's clause are read from the cut's record at render time (the clause is the buyer's `detail` up to its first ";"). The lead read both cards against M75 and agreed word for word.
  - Row C6.21's own card keeps the game's caption ("Heh."): the cut changes the sound, not the script.
  - The film's record has a block `laugh` (cut, row, file, sha256, seconds, decoded seconds, the record's file and sha256, the take and its span, the marks, the card's lines, the row that ships and is not played) and the row has `notShipped`. New check: `laughFromItsCut`.
  - `--again --piece peanut` WITHOUT `--laugh` now stops with "Test Talk 11: NOT MADE ..." (the peanut with the row that ships is no longer a film of its own; no name is used twice). `--laugh` without `--again --piece peanut` is a usage error.
  - tests/tools.talkreview.test.ts: 6 more tests, on made-up records.
- 7e5394f1: the merge of db0ff437 of agent/pipeline-sound (the laugh's two trial cuts: 17 files added, none changed, none shipped), so that the two films can be made on a clean tree of this branch. THE RENDER OF THE TWO LAUGH FILMS RAN AT 7e5394f1 (7.3).
- The commit that holds these words (read `git log -3` for its name).

NOT MERGED BY ME: agent/pipeline-sound at 959ff129 (the buyer's push of 3:57 PM MT). It changes the list's seven `described` blocks (it adds `describesNoSound`, `asks`, `answers`, `describesASound`, `cardLine`) and time stamps, and no sound file. Sound Sampler 11 as delivered was made at ec314578 and was NOT made again on 959ff129 (the lead's word of 4:00 PM MT): the cards would read the same.

### 7.2 MEASURED: the tests

- On d0802c1a (the commit of the three films): `npx tsc --noEmit` exit 0. `npx vitest run tests/tools.`: 19 files, 247 passed, 0 failed, 52.3 s.
- On 7e5394f1 (the commit of the two laugh films): `npx tsc --noEmit` exit 0. `npx vitest run tests/tools.`: 19 files, 253 passed, 0 failed, 51.8 s.
- The whole `npx vitest run` on 7e5394f1, alone on the machine, in the foreground, 4:03:18 to 4:15:44 PM MT, exit 1: 161 files: 157 passed, 1 failed, 3 skipped. 1,787 tests: 1,748 passed, 1 failed, 38 skipped. 745.10 s.
  - The one failure is not mine and I did not mend it: tests/pipeline-faces.test.ts, "row_moods.json is what the script's how and to give today, and names only moods of the table". The test expects `"C6.21": [["amused",0.9,0]]`; the file has `[["amused",0.6,0]]`.
  - tests/sound.notebuy.test.ts passes here, with "the laugh's string is the script's" (the buyer's branch is in this one up to db0ff437).
  - The three files skipped skip themselves: tests/faces.body.sal.test.ts (8 tests), tests/look.winding.test.ts (4), tests/faces.head.test.ts (8). Not mine.
- The commit that holds these words changes tools/HANDOVER.md alone; tsc and the tools' tests were run again on it before the push (the count is in the hand-over mail).

### 7.3 The render (MEASURED; read from each film's record, bytes and sha256 counted again on the mp4)

Three films, in a clean worktree at d0802c1a (npm ci exit 0, `git status --short` empty before and after), commands 1, 2, 3 and 5 of 6.7 with the mark word for word, 3:48:18 to 3:50:43 PM MT, all exit 0. Mailed to the lead at 3:52 and 3:53 PM MT with records, cards lists, numbers.txt and ten stills.

- The take `review.hand`, seed 27: sha256 1b1cbd67706e330f1aab5c9b93510a1d32e2c13601c043cace5b40b9ef158d9d, 188,567,440 bytes, 365 sound rows (363 play, 2 stop). `tape.hiss` has 0 rows in it: the tape's new loop does not change Test Talk 10. 28 s to make.
- "VR Poker - Sound Sampler 10 - The Radio - 1280x720.mp4": 96.5 s, 2,895 frames, 4,452,616 bytes, sha256 2afa956ac41a9d19ec3293a2b516b3dd2209235c03a36ef93afd9d773e3ad323. -20.45 LUFS, true peak -1.44 dB. One gain +15.62 dB; heldByPeak true; the peak hold took off 0 dB. 14 checks, all true. 29 s.
- "VR Poker - Test Talk 10 - One Hand At The Table In The Room - 1280x720.mp4": 190 s, 5,700 frames, 6,601,021 bytes, sha256 d321d01ddce916ecb31561e0a89c1b546ebbf30be174d6ae7fa9fdbc3ffdc6a9. -21.03 LUFS, true peak -1.21 dB. One gain -1.9135 dB: the gain given is -1.78 dB, the hand's own -1.6541 dB (-1.1979 by the mix), and at -1.78 dB the peak hold took 0.1335 dB off the hand. The floor is -2.28 dB. 205 sounds played, 0 skipped. 9 checks, all true. 81 s. The levels card's sentence, from the record: "Made again, after Test Talk 09. Every file made again shares one gain, -1.91 dB. That is 0.13 dB under Test Talk 01 to 09 (-1.78 dB), because at -1.78 dB the peak limit took 0.13 dB off Test Talk 10."
- "VR Poker - Sound Sampler 11 - Remade Pieces - 1280x720.mp4": 25 s, 750 frames, 8 cards, 7 sounds, 1,057,715 bytes, sha256 e9c95fd76551b687ba3073ef33a637d949f206250a7f327c0a2bcede0257e8dd. -25.06 LUFS, true peak -1.03 dB. One gain +7.96 dB; heldByPeak true; the peak hold took off 0 dB. 13 checks, all true: frames, video, audio, program, truePeak, cardsWhole, everyNamedPiece, everyFootNamesItsTake, everyTakeBoughtOnANote, everyPieceOneOfTheSeven, everyCardLineWhole, everyCardLineTheRecords, everyToolsWordsTheRecords. 7 s. The card of watch.button.2 shows the manager's sentence; its record keeps the answer "Silence.".

Two films of the laugh, in a second clean worktree at 7e5394f1 (npm ci exit 0, `git status --short` empty before and after), apart from the three above, 4:00:10 to 4:02:37 PM MT, all exit 0. Mailed to the lead at 4:03 PM MT with records, cards lists, numbers.laugh.txt and four stills. The lead read both laugh cards against M75, point 7, and agreed them word for word before the render (4:00 PM MT).

- The take made again there: the same sha256 as above. 26 s.
- "VR Poker - Test Talk 11 - The Peanut In Sal's Glass - 1280x720.mp4" (`--laugh short`): 31.5333 s, 946 frames, 13 cards, 1,051,914 bytes, sha256 7c18441f41430454e77471f852cd35a898cb460a750dc00b23dd06919adc1056. -21.28 LUFS, true peak -6.52 dB. Made at -1.9135 dB; alone it would have +1.3261 dB; heldByPeak false; the peak hold took off 0 dB. Row C6.21: audio/trials/laugh/short/opus/voice/C6.21.ogg, sha256 7ec49fe709b8e3f9ee4306378e87438d455bee0d69d8e76ce95c39f08c4cf6fe, 0.925 s; row gain -0.4 dB, not held. 8 checks, all true: frames, video, audio, program, everyLineCaptioned, truePeak, cardsWhole, laughFromItsCut. 60 s.
- "VR Poker - Test Talk 12 - The Peanut In Sal's Glass - 1280x720.mp4" (`--laugh whole`): 35.4667 s, 1,064 frames, 14 cards, 1,253,327 bytes, sha256 41e90f6a615a43dfe94e06b4b7d7e566fbd93e17f44a806f2fd3ea07459aa361. -21.45 LUFS, true peak -5.93 dB. Made at -1.9135 dB; alone it would have +1.4952 dB; heldByPeak false; the peak hold took off 0 dB. Row C6.21: audio/trials/laugh/whole/opus/voice/C6.21.ogg, sha256 00db55f7eebf1a6e3b8423846d744eedd593643c3a44cf12d23505a7c6ac3af4, 4.86 s; row gain +0.2 dB, held by its peak 1.0 dB under the voice level. The same 8 checks, all true. 61 s.
- The one gain of both is Test Talk 10's, -1.9135 dB: it is worked out from the hand in the room and the gain given alone, so a dry film cannot move it. The third case did not come.
- The cut's record says SHORT passes the manager's three marks and WHOLE misses two (the widest silence 0.77 s; the length 4.860 s). STATED by the buyer's record; my tool prints it and does not measure it.
- Both films read the list of what ships with sha256 f8bde38e635a6104..., the list Test Talk 10 was made from.

The differences to the films before, as mailed (numbers.txt, parts A, C and D):

- Test Talk 10 against 09, the two takes: play rows 309 to 363, stop rows 1 to 2; no id new, none gone; `cards.deal` 2 to 56 rows. Row gains: bed.room_tone and bed.radio_static 1 to 0.501187 (-6.00 dB); bed.fan_motor and bed.street 1 to 0.707946 (-3.00 dB); bed.neon 0.6 to 0.424768 (-3.00 dB); fan.tick, each of 223 rows, -3.00 dB. The static: before, one row never stopped, under 30 to 190 s of the film; now 56.87 to 60.35 s of the film.
- Sampler 10 against 08: the static sounds at 26 to 29 s, 49 to 52 s and 72 to 75 s (row gain 0.501187); before, one looping row from tick 0, never stopped, under all 96.5 s.
- Sampler 11's seven: 0.33, 0.38, 0.28, 0.085, 0.068, 0.051 and 0.27 s; list peaks -22, -19, -24.2, -19.9, -20.1, -19.7 and -4.3 dB; the list has no loudness for any (each is under 0.4 s).

How any of the films sounds or looks to a person is UNKNOWN.

### 7.4 For the next owner

1. If the buyer's tip 959ff129 (or a later one) is joined to main, the list carries `describesNoSound` for each of the seven. The tool then reads the field and the held list `NO_DESCRIPTION` in tools/sampler.mjs is no longer used for those entries. When the lead says so, take the held list and its fallback out, with the test that names M76 changed to hold the field alone. Do not take it out before the field is on main.
2. Sound Sampler 11 was made at ec314578. If the lead asks for it again on a later tip: `node tools/sampler.mjs --remade --mark "..."` (7 s), with `--replace` if a file of that name is in deliver/. Run `--remade --list` first: it prints the seven and their lines and makes nothing.
3. Test Talk 11 and 12 are films for Brandon's ear. If he picks a cut and the buyer ships it, the swap is not needed for that row any more: the lead then says whether `--laugh` and `LAUGH` stay. Until then `--again --piece peanut` needs `--laugh`.
4. The third case of the one gain (2799beb9) makes nothing and exits 1. If it ever comes, the lead takes it to the manager for a sentence; the tool writes none.
5. The kit and the addenda win over this file.

### 7.5 What cost time, so that it does not cost you

- The whole `npx vitest run` takes about 12.5 minutes and must run in the foreground, alone. Do not start it beside a render. I started one at 3:38 PM MT and killed it by its pids at 3:44 PM MT when the render's tip was named; it gave no count.
- A leading `sleep` is blocked on this machine: wait with `until ...; do sleep 1; done`. A job in the background needs `(set -m; cmd >log 2>&1 &)`.
- A trial tree: `git worktree add --detach /tmp/NAME COMMIT`, link node_modules, copy the ONE file being tried, run with `--out out/work/...`. Never copy all of tools/ into it and never push from it.
- A render tree: `git worktree add --detach /tmp/NAME COMMIT`, `npm ci` (about 40 s), `git status --short` must print nothing, deliver/ must be empty or hold no film of the same name.
- An opening card holds three blocks and the levels whole, not four: the first trial of the laugh's films failed `cardsWhole` and made no film. A card of its own was the mend.
- `npx tsc --noEmit` does not see a name imported twice in a test; vitest does.

### 7.6 What is open

- Nobody has heard any of the five films. Whether the static's place, the beds' level, the seven cut pieces or either cut of the laugh is what Brandon wants is UNKNOWN until he has heard them.
- The tool's words on the seven cards are a tool's answers, not a hearing. The six printed are: "Bullet ricochet followed by an explosion.", "A ping pong ball bouncing", "Someone shushing.", "A person speaking." (twice) and "An engine is idling."; the seventh, "Silence.", is not printed (M76). They are shown as the record has them, by the lead's ruling A and M76. What they say about the pieces is UNKNOWN.
- In Test Talk 11 and 12 the laugh's row plays about 7 and 6 dB higher against the other lines than the C6.21 that ships does in Test Talk 07 (STATED by the buyer at 3:46 PM MT; the lead told the manager, item 143). The films' records hold each row's gain.
- The 8 s of the laugh's card is my number (`LAUGH.cardSeconds`); the lead agreed it. It makes each of the two films 8 s longer than the peanut's rows alone.
- This branch holds agent/pipeline-sound up to db0ff437. A join of agent/tools-m36 to main therefore brings the buyer's ship (ec314578) and its 17 trial files of the laugh (audio/trials/laugh/, pipeline/sound/trialcuts.mjs) with it. That is the lead's to weigh.
- agent/pipeline-sound at 959ff129 is not in this branch (see 7.1). Until it is on main, `describesNoSound` is read from my held list for watch.button.2.
- Test Talk 11 as the peanut with the row that ships (the film of 6.7) no longer exists as a command: the laugh missed (the lead's mail of 3:34 PM MT) and M75 took its number for the SHORT cut.
- A film made at -1.78 dB itself was not tried for Test Talk 11 or 12: both were made at -1.9135 dB (0 dB taken off) and each has 0 dB taken off at its own, higher gain.

---

## Part 6. From tools_owner_six (from 1:24 PM MT, Dec 2, 2026; written 2:20 PM MT, brought up after the render, about 3:00 PM MT)

READ 6.8 FIRST (the render and its false check), then 6.7 (the films to come), then 6.4.

The branch is `agent/tools-m36`. `agent/tools` stays where it is. Nobody in this build has heard a sound, and I could not hear either: every number below is read off samples, off a file or off a record. I say what was measured, not how anything sounds or looks.

### 6.1 What is pushed

origin/agent/tools-m36 holds everything below (read `git ls-remote origin agent/tools-m36` for the tip's name). Nothing of mine is on main unless a join took it. Nothing was forced or rebased. Every merge was made with the two `-m` lines. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought. I wrote in `tools/` and `tests/tools.*` only; no line of `package.json` changed. The two merges of agent/pipeline-sound (d0802c1a and 7e5394f1, both on the lead's word) brought the buyer's files into this branch; I changed none of them.

My commits, oldest first:

- 140a140e: two things.
  - The radio's sampler follows the game (M57). tools/radiosampler.mjs no longer writes its own rows. It runs the game's own sound system (`createSoundSystem({ gameSounds: false })` of src/sound, over `emptyWorld`) and takes the rows that system writes. So the static sounds in the gaps between two pieces only, with the game's own fades and the game's own gain. The opening card and the stretch after the last piece are silent, and the cards say so. New checks: `staticInAGap`, `staticUnderNoPiece`, `noStaticBeforeTheFirstPiece`, `noStaticAfterTheLastPiece`, `silentBeforeTheFirstPiece`, `theRadiosPlace`. `--out DIR` makes a trial under out/work/ and nothing goes to deliver/.
  - Two new numbers in tools/lib/samplers.mjs, added at the end (01 to 09 are as they were): `RADIO_M57` ("the radio, with M57") is 10, `REMADE` ("remade pieces") is 11. The file made by tools/radiosampler.mjs is now "VR Poker - Sound Sampler 10 - The Radio - 1280x720". `node tools/sampler.mjs --remade` makes "VR Poker - Sound Sampler 11 - Remade Pieces - 1280x720" (M56, M59).
- 422741a2: the merge of main 5786a043.
- 23f62d6c: three things, after the lead's rulings of 1:50 PM MT.
  - A file of test talking made again (M59). `node tools/talkreview.mjs --again --one-gain DB --take FILE` makes the hand in the room again as Test Talk 10 (it follows 09). The same with `--piece peanut` makes the peanut again as Test Talk 11 (it follows 07). The numbers are in `AGAIN` of tools/talkreview.mjs. Both are made at one gain: the SMALLER of the gain given (`--one-gain`, the nine's -1.78 dB) and the own gain of the hand in the room on the tree the tool runs on (the mix's gain less what the peak hold takes off). `mix.truePeakMaxDb` is not relaxed. If the hand's own gain is more than 0.5 dB under the gain given (under -2.28 dB for -1.78), the tool makes nothing and prints both numbers. The first run writes `one-gain.10.json` beside the film; the peanut's run reads the same take and works the hand's gain out again, so the order of the two runs does not matter. The record's `program.oneGain` names the gain given, the hand's own gain, this file's own gain, the shared gain, the difference to files 01 to 09 in dB and the floor. `--out DIR` makes a trial.
  - Remade Pieces is read from the tree. The pieces played are those of sound/sounds.json whose `take_file` in the list's record ends `.note.wav` or `.note.remake.wav` (sound_buyer_five's mail of 1:40 PM MT: no other field marks a take bought again on a note). Fewer than the seven of M56 is a film of fewer, not a failed check; the name stays. The opening card names the M56 pieces not played. The check `everyPieceBoughtOnANote` holds every piece played to such a take. With no such take in the list the tool exits 1 with "nothing to play" and makes nothing.
  - The radio sampler's record says, in `static.theMusicsStopFade`, that a piece's stop fade is the game's own 0.05 s here, where Sampler 08 had 0.1 s (the lead's ruling 3).
- fdf01633: the merge of main 99e57c88.
- The commit that holds these words (Part 6 as it stood at 2:20 PM MT: 9c66aa04).
- 198a0dee: the merge of main 990e839f. 8aabb4d3: the merge of main fd119af6 (join 31). THE RENDER RAN AT 8aabb4d3 (6.8).
- The commit that holds the mend of 6.8 and these words (read `git log -3` for its name), and the merge of main after it.
- e0142b86 (before the two merges above): the cards' list for the other two tools (after the lead's word of 2:23 PM MT, which asks for cards lists with the render). tools/radiosampler.mjs and tools/talkreview.mjs write `NAME.mp4.cards.txt` beside the record, as the groups' sampler does: one line a card in the order played, with the second it comes up, how long it is up, what it is and its foot. `cardsListText` and `writeCardsList` of tools/lib/cardvideo.mjs make it from the cards as drawn and the frames each is shown for. MEASURED on the trial tree of 2:18 PM MT: the three mp4 are the same byte for byte with it (the same sha256 as before); the lists have 9, 47 and 13 cards and end at 96.50, 190.00 and 25.13 s.

tools/lib/audiochecks.mjs: sound_buyer_five's 179 lines (ad30f58e) stand in this folder by the lead's word of 1:50 PM MT. MEASURED by search: no name of that part clashes with a name of the tools; the file parses and the tools' tests pass with it. The tools' owner owns the file from here.

tools/mix.mjs was free to me for the keys `mix.trimDb` and `mix.radioStaticFadeSeconds`. It needed no change: the trims ride on the rows' gains, which src/sound/log.ts writes, and the mixer reads the rows.

### 6.2 MEASURED

Tests on fdf01633. `npx tsc --noEmit`: exit 0. `npx vitest run tests/tools.`: 19 files, 238 pass, 0 failed, 51 s. The whole `npx vitest run`, alone on the machine: on fdf01633, in the foreground, 2:04:31 to 2:13:55 PM MT, exit 0: 143 files: 140 pass, 3 skipped, 0 failed. 1,574 tests: 1,552 pass, 22 skipped, 0 failed. 563.8 s. (One worker of a run I had started in the background, and that was stopped, ran beside its first 25 s. Nothing else ran beside it.) The commits after fdf01633 are this text and merges of main.

The trial of the render's commands, three times, each on a trial tree that was never pushed, with `--out out/work/trial/a`: on the tips of 1:30 PM MT; on fdf01633 with `origin/agent/sound-limiter` 0244d2cb and `origin/agent/pipeline-sound` 05731579 (finished 2:02 PM MT); on fdf01633 with main bf4e5d24, sound-limiter 0174f674 and pipeline-sound f2bd22b1 (finished 2:18 PM MT). The numbers below are the same on all three. The three mp4 of the last two trials are the same byte for byte (sha256 2afa956ac41a9d19..., ed4e6c226de79665..., 3cf21f5fcc359df4...; 4,452,616, 6,627,443 and 916,517 bytes).

- The take `review.hand`, seed 27, 9,600 ticks: sha256 70dd324a2ef16547743b91c78722c14e275f73b5e90248d180117c6849908a32, 188,397,498 characters, 365 sound rows. (The take of Test Talk 09, made again at 3b25ed4c: sha256 70b31622..., 310 rows.)
- "VR Poker - Sound Sampler 10 - The Radio - 1280x720.mp4": 96.5 s, 2,895 frames, 4.45 MB. -20.45 LUFS, true peak -1.44 dB. One gain, +15.62 dB over the game's level; `heldByPeak` true. 14 checks, all true. The static sounds at 26.0 to 29.0 s, 49.0 to 52.0 s and 72.0 to 75.0 s, with fades of 0.3 s, at the row gain 0.501187 (-6.00 dB); -48.81 LUFS in the full part of a gap. Nothing sounds from 0 to 6 s (the opening card) nor from 95 to 96.5 s.
- "VR Poker - Test Talk 10 - One Hand At The Table In The Room - 1280x720.mp4": 190 s, 5,700 frames, 6.63 MB. -20.99 LUFS, true peak -1.22 dB. 205 sounds played, 0 skipped. 9 checks, all true. Its own gain: -1.4172 dB by the mix, 0.4847 dB taken off by the peak hold in three tries (read back out of the coder -0.79, -0.926, -1.219 dB), so -1.9019 dB. That is smaller than -1.78, so the shared gain is -1.9019 dB: 0.12 dB under files 01 to 09, inside the bound of 0.5 dB. At exactly -1.78 dB the file read back -0.989 dB, 0.011 dB over the limit. The highest sample is at 54.4452 s of the take (84.45 s of the film), voice A6.43.
- "VR Poker - Test Talk 11 - The Peanut In Sal's Glass - 1280x720.mp4": 25.1333 s, 754 frames, 0.92 MB. -21.58 LUFS, true peak -5.84 dB. Made at -1.9019 dB; alone it would have +1.65 dB. `heldByPeak` false. 7 checks, all true. (File 07, STATED in Part 4: -21.47 LUFS, -5.73 dB, 25.13 s. At -1.78 dB a trial of 11 read -21.46 LUFS and -5.73 dB.)
- "Sound Sampler 11 - Remade Pieces": exit 1, nothing made, because no `.note` take is in the list (sound_buyer_five, 1:40 PM MT: every new take of the seven missed a mark). On a made-up list with two pieces marked `.note` (a trial only; the tree was put back, `git status --short public` printed nothing): 10 s, 2 sounds, -22.69 LUFS, true peak -1.06 dB, gain +8.43 dB, 9 checks all true.

One finding on the AAC coder, mended in the tool. The same sound multiplied a second time (handed true peak -1.495 dB both times) came back from the coder at -0.97 dB where the first pass had read -1.219 dB. The peak hold then took 0.13 dB more and the check `program` failed. Cause: the last bits of the samples differed between the two multiplies (Part 5.2 has the same coder behaviour on file 09). Mend: `heldAt` of tools/talkreview.mjs. A file made at its own gain is written from the very sound its own peak hold settled on; it is not made a second time.

The take of Test Talk 10 against the take of Test Talk 09 (both `review.hand` seed 27; old at 3b25ed4c, new on the trial tree; a scratch script read the two sound logs):

- Play rows 309 to 363, stop rows 1 to 2. No id is new and none is gone. One id changed its count: `cards.deal`, 2 rows to 56.
- The beds' row gains: bed.room_tone 1 to 0.501187 (-6.00 dB); bed.fan_motor 1 to 0.707946 (-3.00 dB); bed.neon 0.6 to 0.424768 (-3.00 dB); bed.street 1 to 0.707946 (-3.00 dB); bed.radio_static 1 to 0.501187 (-6.00 dB); fan.tick, each of 223 rows, -3.00 dB.
- In the mix, before the film's one gain: the list's loudness of every bed is the same on both trees and `mix.bedsBelowVoiceDb` is 24 on both, so the mixer brings each bed to -43 LUFS as before, and the row's gain rides on that. So each bed stands lower by its trim: bed.room_tone -43 to -49 LUFS, bed.fan_motor -43 to -46, bed.neon -47.44 to -50.44, bed.street -43 to -46, bed.radio_static -43 to -49. The film's one gain is 0.12 dB lower on top (-1.78 STATED for 09, -1.9019 for 10).
- `cards.deal` 2 to 56 is the sound engine's change (tests/livesound.dealhand.test.ts: one sound a card dealt and drawn). It is not a tool's.
- The static. Old: one play row before the take's first tick, never stopped, so under all 190 s of Test Talk 09. New: play at tick 1612, stop at tick 1803 with a fade of 18 ticks (0.3 s): 26.87 to 30.35 s of the take, which is 56.87 to 60.35 s of the film. It is the one gap between the two radio pieces of the hand (radio.last_kiss_goodnight stops at tick 1612, radio.niles_blues plays at tick 1821; the same ticks in both takes).

The static in Sampler 08 (read off the old tool's rows at 3b25ed4c, not off the delivered file): one play row at tick 0, looping, never stopped, so under all 96.5 s: under the opening card, under each piece, in the gaps and after the last piece.

The peanut's rows, Test Talk 11 against Test Talk 07 (3b25ed4c against the trial tree of 2:18 PM MT; a scratch script read script/lines.json, the list and the shipped files): 6 rows on both (C6.19 to C6.24). 0 of 6 changed its shipped file (sha256 the same), its seconds, its loudness or its peak in the list. One row's words in script/lines.json changed: C6.21, in `how` ("one short laugh, it escapes him" to "laughing, caught off guard, quick"), `tag`, `sound_lead` ("chuckles" to "laughs") and `v4`. Its shipped file is the one of before (sha256 215623700d93...). So on these tips Test Talk 11 differs from 07 by its gain (-1.9019 against -1.78 STATED), its number and its cards' words, and by no sound row.

### 6.3 What is not done

- THE RENDER was made once, at 8aabb4d3, and one check was false: 6.8 has it whole. Sound Sampler 10 of that render is whole and in `deliver/` of /tmp/render32 on my machine; the lead holds its record. Test Talk 10 and 11 of that render are not for delivery. No second render was made (the lead's ruling of 2:50 PM MT).
- The mend of 6.8 is pushed and tried on a trial tree. It has not been through a render in a clean worktree.
- Sound Sampler 11 from the seven shipped pieces, read by name with a card line from each record: not started. It is the first job (6.7).
- The three differences read again on the render's tree: not sent. 6.2 has the trial's measures; the scripts are scratch (6.7 says what they read). They must be read on the tree of the next render in any case.
- The one gain of the nine delivered files is STATED as -1.78 dB in this file, to two decimals. I did not measure the nine. UNKNOWN beyond two decimals.

### 6.4 Next steps for a fresh owner, in order

1. `git checkout agent/tools-m36`, `npm ci`, read this Part, then 5.6, 4.6, 3.6 and A7 (still true).
2. The render, only on the lead's word with a commit he names (6.7: at the new buyer's tip, after the first job of 6.7). A clean worktree (`git worktree add --detach /tmp/NAME COMMIT`, `npm ci` there, `git status --short` prints nothing). Then these five commands and nothing else, with the mark word for word (MARK is the sentence of Part 5; add `--replace` only if a file of the same name is in deliver/):
   1. `npm run -s take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`
   2. `node tools/radiosampler.mjs --mark "$MARK"`
   3. `node tools/talkreview.mjs --again --one-gain -1.78 --take out/work/takes/review.hand.s27.take.json --mark "$MARK"`
   4. `node tools/talkreview.mjs --again --one-gain -1.78 --take out/work/takes/review.hand.s27.take.json --piece peanut --mark "$MARK"`
   5. `node tools/sampler.mjs --remade --mark "$MARK"`
3. If command 3 prints that the gain is under -2.28 dB, nothing is made: send both numbers to the lead and stop (the lead's ruling 1).
4. Command 5 makes nothing until the first job of 6.7 is done (today it looks for `.note` takes and none ships).
5. Mail the lead, never Brandon: the mp4s, each `.record.json`, each cards list, one still of each kind of card (the tools' own pictures: `work/radio/`, `work/in-room/`, `work/peanut/`, `work/remade_pieces/` under the films' folder, `000.png` the opening card). For each film: name, bytes, sha256, seconds, LUFS, true peak, the one gain, `heldByPeak` and what the peak hold took off, every check, the minutes. If a check is false, send the record and mend nothing in the render.
6. With it, the differences to the film each follows, MEASURED on the render's tree: Test Talk 10 against 09 (6.2 has the trial's; make the take again and read the two logs), Test Talk 11 against 07 (the peanut's rows: file, seconds and loudness of each on the old tree and the new), Sampler 10 against 08 (where the static sounds).
7. Before any hand-over: the whole `npx vitest run`, alone on the machine, in the foreground, and state the count.

### 6.5 Commands and their minutes (MEASURED today)

| Command | Minutes |
| --- | --- |
| `npm ci` in a new worktree | 0.1 (6 s) |
| `npm run -s take -- --preset review.hand --out ...` | 0.5 (26 to 28 s) |
| `node tools/radiosampler.mjs --mark ... --out ...` | 0.5 to 0.75 (29 s; 45 s in the render) |
| `node tools/talkreview.mjs --again --one-gain -1.78 --take ... --mark ... --out ...` | 1.2 to 1.7 (71 to 101 s; 83 s in the render) |
| the same with `--piece peanut` | 0.8 to 1.0 (47 to 59 s; it now tries the hand at the gain given too) |
| `node tools/sampler.mjs --remade --mark ... --out ...` | under 0.1 when nothing is made; 0.1 to 0.2 for a film of two pieces |
| `npx tsc --noEmit` | under 0.1 (1 s) |
| `npx vitest run tests/tools.` | 0.9 (51 s) |
| the whole `npx vitest run`, alone | 9.4 (563.8 s) |
| `git worktree add --detach` of the repo, with `node_modules` linked | 0.2 |

### 6.6 Things that are easy to get wrong

- Run the whole `npx vitest run` in the foreground. Started in the background here, it was stopped with its shell after 20 s (exit 143), and one worker lived on for 25 s more.
- Never copy all of `tools/` into a trial tree: it wrote over the buyer's part of tools/lib/audiochecks.mjs once (put back the same minute, never pushed). Copy the files you changed, by name.
- `--one-gain -1.78` is GIVEN, not measured: it is given on the command line of commands 3 and 4, nowhere else. The tool takes the smaller of it and the hand's own gain, less what the peak hold takes off the hand at the gain given (6.8); do not read the record's `theNinesGainGivenDb` as a measure of the nine.
- The peanut's run needs the same `--take` as the hand's run. It works the hand's own gain out from that take; without it the tool stops.
- A card's words must fit the card: the check `cardsWhole` failed twice on longer words for the made-again line, and the words were shortened, not the check.
- The trial trees on my machine (/tmp/trial01, /tmp/trial02, /tmp/old09) and /tmp/cmp (two scratch scripts that compare takes and a piece's rows) are outside git; none is needed by a fresh owner.

### 6.7 The films to come, and what each needs from the tool (the lead's words of 2:40 and 2:50 PM MT; kit/addenda/013, sections 3.5 and 3.6, M59 and M61 to M65)

Nothing below is built unless it says so. The minutes with "about" are my guess, not a measure.

The lead's ruling of 2:50 PM MT: all the films are made once more, by the next tools' owner, at the new buyer's tip (sound_buyer_six, started 2:50 PM MT on `agent/pipeline-sound`; its message to the lead names the tip, each of the seven cuts and one line a card). The manager wants one status when the films are ready and the laugh's result is known either way. If the laugh misses, Test Talk 11 is not made and the status says so in one line.

What a render at the buyer's tip needs that today's did not:

- The seven pieces ship as cuts in place of the old seven, so the beds and the hand's sounds may differ: the take is made again on that tree (command 1), never copied from another tree.
- Sound Sampler 11 must read the seven pieces by name (the first job below). Today's tool finds nothing.
- Test Talk 10 and 11 need the mend of 6.8 (pushed). Read `program.oneGain.takenOffAtTheGainGivenDb` in both records: it must be the same number in both.
- Test Talk 11 is made only if C6.21's new take passed its marks and ships.
- Two tests fail on main fd119af6 from the manager's change of C6.21's direction in script/lines.json, neither the tools': tests/pipeline-faces.test.ts ("row_moods.json is what the script's how and to give today") and tests/sound.notebuy.test.ts ("the laugh's string is the script's"). Their owners are mending them. Name them with a whole run until they pass; do not mend them.

"Sound Sampler 11 - Remade Pieces", from the seven cut pieces (cigar.ash 1 to 3, watch.button 1 to 3, peanut.ashtray.1), each once:

- THE FIRST JOB (the lead's ruling 4 of 2:50 PM MT), not started: make the sampler's set read those seven pieces by name, and a card line from each piece's record. The buyer writes into each record from which take and how the piece was cut. If the field is not there the tool stops and says so; it never writes a line of its own. A test on made-up records, then a trial with `--out` on the pieces of the tree. The points below were written before that ruling: where they say the tool finds the pieces by `take_file`, the ruling stands instead (by name: the seven ids are in `REMADE_PIECES` of tools/sampler.mjs; read `remadePlanOf`). Ask the lead for the field's name in the buyer's record before writing a word of the card.
- The command: `node tools/sampler.mjs --remade --mark "$MARK"`, in a clean worktree at a commit the lead names. MEASURED on a made-up list of two pieces: under 0.2 minutes. Seven pieces: about 0.3 minutes.
- What the tool does already. It plays every piece of sound/sounds.json whose `record.sfx[].take_file` in public/audio/manifest.json ends `.note.wav` or `.note.remake.wav`, in the order of sound/sounds.json, each once. The takes addendum 013 cuts from are named so (cigar.ash.piece1.note.wav, cigar.ash.piece2.note.remake.wav, cigar.ash.piece3.note.wav, watch.button.piece1.note.wav, watch.button.piece1.note.remake.wav, peanut.ashtray.piece1.note.remake.wav). So if the sound files' owner writes into `take_file` the take each piece is cut from, the seven come up with no change to the tool. Each card's foot names that take ("bought take: NAME"). Fewer than seven is a film of fewer, and the opening card names the ones not played.
- What the tool does not do yet, and addendum 013, section 3.6, asks for: "Each card says the piece is cut from a longer take, and the ash's cards name the filter."
  - Where: `pieceOf` of tools/sampler.mjs takes a piece's fields from the list (add the cut and the filter there); `cardsOf` writes a piece's card (add one block with the words; keep the foot as it is, it holds two rows at most); the record's `order` rows and `cardsListOf` (add the same words to the notes).
  - What it reads. `record.sfx[]` has `cut: { start, end }` on every piece today (seconds of the file in `take_file`; MEASURED on today's list: watch.button.1 reads `{ start: 0, end: 0.25 }`). No field names a filter today. The exact request for the sound files' owner, through the lead: file public/audio/manifest.json (written by pipeline/sound), `record.sfx[]` of cigar.ash.1 to 3: one field that says the filter in plain words (for example `filter: "high-pass, 300 Hz, second order, over the whole take before the cut"`); why: the card must name the filter, and the tool reads it and does not copy it.
  - Words for the card, as a start: "Cut from a longer take: seconds A to B of NAME." and "Filtered before the cut: WORDS."
  - Checks to add beside `everyPieceBoughtOnANote`: every piece played says its cut on its card; every piece whose record has a filter names it on its card.
  - The opening card and the tool's messages say "bought again on a note". After addendum 013 the take is bought on his note and the piece is a cut of it. Read those words again against 013 (tools/sampler.mjs, `cardsOf`, the `named` branch; `remadePlanOf`'s message).
  - Tests: tests/tools.sampler.test.ts has made-up lists for the named sampler; add the cut and the filter there. Then a trial with `--out out/work/NAME` and read `cardsShortened` in the record: the check `cardsWhole` fails on words too long for a card.
  - About 30 minutes with tests and a trial.

Test Talk 11 with C6.21's new take (only if the laugh passes its marks; if it misses, Test Talk 11 is not made: addendum 013, section 3.6):

- The commands: 1, 3 and 4 of 6.4 (the take, the hand in the room, the peanut), in a clean worktree at a commit the lead names. Command 4 needs the hand's take and works the shared gain out from it. About 2.5 minutes for the three (MEASURED today: 0.5, 1.2 and 0.9).
- The tool needs no change that I know of. It reads the piece's rows from script/review_set.json, each row's file from the list, and the caption from the row's `spoken` ("Heh." stays). It does not read the words' times.
- What will move, so read it and say it: the film's length and its cards' seconds (the new cut may be up to 4 s; today's is 2.54 s); the row's own level (today the card of row 3 says "held by its peak: 7.1 dB under the voice level"); the film's loudness and true peak. If the hand in the room is made again on the same tree, the shared gain is worked out again; if only the peanut is made again, the shared gain is still the hand's on that tree, so make both from one tree and one take.
- MEASURED on fd119af6: tests/tools.talkreview.test.ts passes with the new direction of C6.21 in script/lines.json.
- The difference to say with it: `node /tmp/cmp/dry.mjs OLDTREE NEWTREE peanut` on my machine printed, for each of the six rows, the shipped file's sha256, seconds, loudness and peak on both trees and whether its row of script/lines.json changed. The script is not pushed (a measure, not a tool); it is 30 lines: read script/review_set.json for the piece's ids, then public/audio/manifest.json and the file of each id on both trees.

### 6.8 The render of 2:44 PM MT at 8aabb4d3, the false check, and the mend (after the lead's words of 2:43 and 2:50 PM MT)

THE RENDER. A clean worktree at 8aabb4d3 (the pushed tip of `agent/tools-m36`: main fd119af6, join 31, under the tools). `npm ci` 6 s; `git status --short` printed nothing before and after. The five commands of 6.4 with the mark, 2:44:12 to 2:47:34 PM MT. All MEASURED.

- The take `review.hand`, seed 27: exit 0, 27 s. sha256 1b1cbd67706e330f1aab5c9b93510a1d32e2c13601c043cace5b40b9ef158d9d, 188,567,428 characters, 365 sound rows.
- "VR Poker - Sound Sampler 10 - The Radio - 1280x720.mp4": exit 0, 45 s. 4,452,616 bytes, sha256 2afa956ac41a9d19ec3293a2b516b3dd2209235c03a36ef93afd9d773e3ad323 (the trials' bytes). 96.5 s, -20.45 LUFS, true peak -1.44 dB, one gain +15.62 dB, `heldByPeak` true (the peak hold took 0 dB off in one try). 14 checks, all true. It was copied to `deliver/` of that worktree.
- "VR Poker - Test Talk 10 - One Hand At The Table In The Room - 1280x720.mp4": EXIT 1. THE CHECK `program` WAS FALSE; the other 8 were true. Not copied to `deliver/`. 6,617,718 bytes, sha256 74121c00efa17509636f34357aae1be1617e64040832e0e5c4375d3c9fcffd25, 190 s, -21.03 LUFS, true peak -1.21 dB, 205 sounds played, 0 skipped. The hand's own gain on that tree: -1.1979 dB by the mix, 0.4562 dB taken off by its peak hold, so -1.6541 dB (read back -1.35 dB). That is larger than -1.78, so the one gain was the gain given, -1.78 dB. At -1.78 dB the sound went to the AAC coder with a true peak of -1.592 dB and came back at -0.966 dB, over the limit of -1. The peak hold took 0.1335 dB more off. So the file stood at -1.9135 dB while its cards and record said -1.78.
- "VR Poker - Test Talk 11 - The Peanut In Sal's Glass - 1280x720.mp4": exit 0, 47 s. Made at -1.78 dB: 914,092 bytes, sha256 2a11fdb81917fdc4aafafa8bebf7161386ef171c74a4781bb815bd46cf6915fc, 25.1333 s, -21.46 LUFS, true peak -5.73 dB, `heldByPeak` false, 7 checks all true. It does not share a gain with a whole Test Talk 10, and it carries the laugh of C6.21 that Brandon's note is against. By the lead's word of 2:50 PM MT it is not the film of M65: I moved it and its record out of `deliver/` to `out/work/trial-not-for-delivery/` of that worktree, with "TRIAL not M65 - " before its name. Nobody hands it on.
- "Sound Sampler 11 - Remade Pieces": exit 1, nothing made: no `.note` take is in the list.

Nothing in the render was mended. The lead has the three records and the hand's one-gain file. The lead ruled at 2:50 PM MT: no second render on this tree; all the films are made once more by the next owner at the new buyer's tip.

THE CAUSE was in the tool. Where the gain given was the smaller, the tool fixed the one gain before it had tried the hand through the coder at that gain. A lower gain can read back a higher peak after the AAC coder (5.2 and 6.2 have the same behaviour). The trials never met the case: there the hand's own gain was the smaller.

THE MEND (the lead's ruling 1 of 2:50 PM MT), in tools/talkreview.mjs. Where the gain given is smaller than the hand's own, the hand is tried at the gain given through the coder first (`givenHold` in `makeInRoom`; the row gets `atTheGainGiven: { gainDb, trimDb, tries }`). What the peak hold takes off there comes off the one gain (`givenGainOf`: `takenOffAtTheGainGivenDb`), and both files are made at that. The hand's file is written from the very sound that try settled on (`heldAt`), so it is not tried a second time. The bound of 0.5 dB is on the gain the files are made with (`tooFarUnder`: under -2.28 dB nothing is made). The check `program` and the limit are as they were. The record (`program.oneGain`) and `one-gain.NN.json` name the gain given, the hand's own, what was taken off at the gain given with its tries, and the difference to files 01 to 09. The card says: "The files made again share one gain, -1.91 dB: the nine's (-1.78 dB, given to this tool) less 0.13 dB the peak limit took off the hand in the room." Longer words did not fit the peanut's opening card (`cardsWhole` false on the first trial); the words were shortened, not the check.

THE TRIAL OF THE MEND, MEASURED (a trial tree at 8aabb4d3 with the mended tools/talkreview.mjs copied in, the render's own take 1b1cbd67..., `--out out/work/trial04`, 2:51 to 2:56 PM MT; never pushed, never in `deliver/`):

- Test Talk 10: exit 0, 101 s (80 s on the first go). 6,622,064 bytes, sha256 05852841106cf99d3c2b17af849edb01251ac76d0b55e96fcba95b6f21d4725d, 190 s, -21.03 LUFS, true peak -1.21 dB, made at -1.9135 dB, 205 sounds played, 0 skipped, 9 checks all true (`program` true). The try at the gain given: handed -1.592 dB, read back -0.966 dB; then 0.1335 dB off, handed -1.726 dB, read back -1.212 dB.
- Test Talk 11: exit 0, 59 s. 915,281 bytes, sha256 1a7e56ee6d9913e7950ad99c70200aab435052e27f7b15783774fa6f536b116c, 25.1333 s, -21.60 LUFS, true peak -5.87 dB, made at -1.9135 dB (alone it would have +1.6474 dB), `heldByPeak` false, 7 checks all true.
- Both records: the gain given -1.78, the hand's own -1.6541, taken off at the gain given 0.1335, the one gain -1.9135, 0.1335 dB under files 01 to 09, the floor -2.28.
- So with this mend a voice is 0.13 dB lower in Test Talk 10 and 11 than in files 01 to 09 on that tree. On another tree the numbers are worked out again.

The whole `npx vitest run` on 994a3d85 (the mend on main fd119af6), alone on the machine, in the foreground, 2:57:36 to 3:10:08 PM MT, exit 1: 156 files: 151 pass, 2 failed, 3 skipped. 1,698 tests: 1,658 pass, 2 failed, 38 skipped. 751.6 s (12.5 minutes). The two that failed are the two the lead named on main fd119af6, neither the tools': tests/sound.notebuy.test.ts (1 of 22) and tests/pipeline-faces.test.ts (1 of 13), both from the manager's change of C6.21's direction in script/lines.json. No test of the tools failed.

The three differences read again on the render's tree (8aabb4d3), with the scratch scripts: the same as the trial's in 6.2 (rows 309 to 363 and 1 to 2, `cards.deal` 2 to 56, the beds' row gains, the static at 26.87 to 30.35 s of the take; the peanut's 6 rows with 0 changed and C6.21's script row changed). The lead has them. The beds' levels in the mix were not read again on that tree.

Tests with the mend: `npx tsc --noEmit` exit 0; `npx vitest run tests/tools.`: 19 files, 243 pass, 0 failed, 64.6 s (the trial ran beside it). One new test in tests/tools.talkreview.test.ts (24 tests there) holds the case of the render with its numbers.

---

## Part 5. From tools_owner_five (10:52 AM to about 12:37 PM MT, Dec 2, 2026)

The branch is `agent/tools-m36`. `agent/tools` stays where it is. Nobody in this build has heard a sound, and I could not hear either: every number below is read off samples or off a file. I looked at two pictures of cards; I say what stood on them, not how they look.

### 5.1 What is pushed

origin/agent/tools-m36 holds everything below (read `git ls-remote origin agent/tools-m36` for the tip's name). Nothing of mine is on main unless a join took it. Nothing was forced or rebased. Every merge was made with the two `-m` lines. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought.

My commits, oldest first (merges of main stand between them):

- 3f8dc7ae: the merge of `origin/agent/pipeline-sound` bc6ecf53 (the shop's list, 42 of 44 rows; the sound files' test of the band).
- d8516ce8: the mixer's band (B173). `speakerBand` of tools/mix.mjs asks `isTape`, the game's rule word for word: a row with an id `tape.*` or a source that starts `thing:` gets the tape's band; a line gets no band. tests/tools.mix.test.ts holds `speakerBand` to the game's own `bandOf`, read and not copied, for every row of sound/sounds.json and every item of the list.
- bc0fa1b6: three things.
  - The samplers' numbers written once (B166). tools/lib/samplers.mjs: beds 01, cards 02, drinks 03, fire 04, small 05, room 06, hands 07, the radio 08, the shop 09. Both sampler tools read the number there. A group with kept sounds and no number throws; write its number in `SAMPLER_NUMBERS` (`nextFreeNumber` gives it).
  - The shop's held rows (M48). A row of a group with no piece in the list of what ships gets one silent card at the end (8 s), with what audio/LEDGER.csv says it cost and the check it failed. The record has `held` and the check `heldNamed`. The first card says how many rows are not played. A card's foot ends with `bought take: X` where the list's record names one. `--out DIR` makes a trial under out/work/ and nothing goes to deliver/.
  - The cards whole on the other two (B145). tools/talkreview.mjs and tools/radiosampler.mjs draw through `drawCardsWhole` and have the check `cardsWhole`. tools/lib/cards.py calls a card shortened also when its foot needs more than two rows, when its title, top line, badge, speaker or caption is wider than the card, or when a block runs under the foot; `cut` names the place.
- 5eb6ceae: the sampler writes `NAME.mp4.cards.txt` beside the record: one line a card in the order played, with its seconds (the lead's word of 11:18 AM MT). `cardsListOf(record)` makes it from a record.
- ca3955d8: the clip tool hands a kept take to the page as a file, not as an argument (tools/clip.mjs). `node tools/clip.mjs --take FILE` with the whole hand's take (182 MB of text) closed its browser after 37 s, three times of three, at two stretches: "page.evaluate: Target page, context or browser has been closed". `--preset review.hand`, where the page makes the take itself, drew. A clip that carries on walked the same road. Now the take is written into the clip's work folder (`handed/clip-take.json`), served beside the site, read by the page with `fetch` and taken away again. The page says how many characters it read; the tool stops if that is not the take's length. No test of the suite opens a browser for a clip, so no test holds this. The run that stands for it: `node tools/clip.mjs --take out/work/takes/review.hand.s27.take.json --from 1633 --seconds 0.5 --attached --name take-road` drew 15 frames, exit 0, 88.9 s; the record's take sha256 is the file's (70b31622bd02c65e81951b1186c130da04ab55e82421cb17ffab155686284186). Two more runs on the same road drew 30 frames each, exit 0 (below).
- 16182f46: Part 5 as it stood at 11:52 AM MT, and job 6's edits as one helper script (deleted again in b54681e3).
- b54681e3: job 6, the mixer's older room road goes out (after join 30, main 02c76266). tools/lib/mixer.mjs: `renderMix` has no `roomSendDb`, nor the branch that fed `reverbOf` at that send, nor `sendDb` in its record; a mix that asks for the room and hands no `room` throws. tools/mix.mjs: `roomArgsOf` and `roomOf` throw where src/sound/room.ts gives no `roomEars` (main gives them). tools/radiosampler.mjs: the record's `roomSendDb` goes. Three test lines that named `roomSendDb` changed (5.2).
- The commit that holds these words.

The lead ruled on all of it at 10:56 and 11:18 AM MT: the mark stands word for word; the bought take in the foot stands and shows only on files made from now on; the held rows' card stands as built; the stricter measure of cards.py stands.

### 5.2 MEASURED

Tests. `npx tsc --noEmit`: 0 errors. `npx vitest run tests/tools.`: 19 files, 223 pass, 0 failed, 52 to 70 s (on b54681e3, job 6's commit, with main 02c76266, join 30, in it). The whole `npx vitest run`, alone on the machine: on b54681e3 (job 6's commit, with main 02c76266, join 30, in it; the commit after it is this text only), alone on the machine, 12:25:31 to 12:35:06 PM MT, exit 0: 143 files: 140 pass, 3 skipped, 0 failed. 1,559 tests: 1,537 pass, 22 skipped, 0 failed. 574.2 s. The three skipped files are the three of Part 4.2 (tests/look.winding.test.ts, tests/faces.head.test.ts, tests/faces.body.sal.test.ts). An earlier whole run on ca3955d8 (before join 30), 11:41:15 to 11:48:25 AM MT, exit 0: 132 files: 129 pass, 3 skipped; 1,499 tests: 1,477 pass, 22 skipped, 0 failed; 429.0 s.

The band (job 1). No row of a delivered file has a source that starts `thing:` (the take of Test Talk 09, review.hand seed 27, sha256 70b31622...: 0 of 310 rows; the radio sampler's rows are written with the source `radio`). So no delivered number moves. tests/sound.band.test.ts passes as it is.

The shop's sampler, as a trial with the mark (job 3; `node tools/sampler.mjs --group shop --mark "..." --out out/work/trial-shop`, 77 s):

- "VR Poker - Sound Sampler 09 - Shop - 1280x720.mp4": 328.1 s, 9,843 frames, 9,887,844 bytes, sha256 0ec9e5b241b49e8f...
- 86 cards: 1 opening, 84 pieces of 42 rows, 1 for the held rows. 0 cards ran on to a next card. `cardsShortened` is empty.
- -18.10 LUFS, true peak -1.55 dB. One gain, +1.22 dB. `heldByPeak` false: the peak hold took 0 dB off, in one try (handed -2.62 dB, read back out of the coder -1.549 dB; the limit is -1 dB, the margin 0.1 dB).
- Checks frames, video, audio, program, truePeak, cardsWhole, heldNamed: all true.
- The held rows: `tape.load` (66 credits, 2 calls; ledger lines 324, 337) and `rocket.launch` (132 credits, 4 calls; ledger lines 343, 344, 352, 353). Their card is up from 320.1 s to 328.1 s.
- Listen-first notes come from `manifest.listenFirst` of the list. 3 pieces have one (coins.single.3, crackers.single.1, crackers.single.2); 81 have none.

The cards on the other two, as a dry run (job 5). In a trial tree at join 28 (3b25ed4c) with my branch's tools: the nine Test Talks and the radio sampler made with `--no-deliver`. 10 files, 223 cards, 0 shortened, 0 run on. Nothing was delivered and none of the 17 delivered videos was made again.

File 09's 0.24 dB (Part 4.3 item 5). The cause is the AAC coder, not the tools. The first pass (own.wav) and the finished sound (sound.wav) of Test Talk 09 have the same handed true peak, -1.3695 dB. 10,187 of 9,120,000 left samples differ, by 0.00002 dB in the mean (rounding: two multiplies against one, and a gain made from numbers rounded to 4 places). The coder gives the same peak twice for the same samples (-1.1065 dB twice; -1.3421 dB twice). But the finished sound moved by -0.01, -0.001, -0.0001, +0.0001, +0.001 and +0.01 dB reads back -1.366, -1.126, -1.201, -1.236, -0.980 and -0.896 dB: a scatter 0.47 dB wide for changes in the last bit. So a read-back peak is true only of the very samples that were coded. The tools do that: the last try of `holdPeak` and the finished file come from the same wav. Nothing was changed. One thing to know: `holdPeak`'s margin of 0.1 dB is smaller than this scatter, so never read a peak off one coding and trust it for another.

`holdPeak` on a real clip (Part 4.3 item 7). Three clips through `node tools/clip.mjs`, all of the take review.hand seed 27 (sha256 70b31622...), 1280x720, h264 with aac, the frame count equal to length times rate on each:

- `--preset review.hand --from 2490 --seconds 4 --attached --name step8-five`: 120 frames, 359 s. One try, trim 0 dB; handed true peak -19.91 dB, read back out of the coder -19.94 dB. A quiet stretch: I chose it wrongly (the hand's highest sample is at 54.45 s of the take, frame 1633).
- `--take out/work/takes/review.hand.s27.take.json --from 1620 --seconds 1 --attached --name step8-lowered`: 30 frames, 123 s. One try, trim 0 dB; handed -1.047 dB, read back -1.17 dB. The same two numbers as the fourth owner's 4 s clip from 1620.
- The same with `--from 1604`: 30 frames, 122 s. TWO tries. The first: trim 0, handed -1.047 dB, read back -0.232 dB, over the limit of -1 dB. The second: trim 0.8682 dB (the overshoot 0.768 and the margin 0.1), handed -1.915 dB, read back -1.554 dB. The record's `sound.finished.trimDb` is 0.8682. ffmpeg's own meter on the finished mp4: true peak -1.6 dBFS. So the road where `holdPeak` lowers the gain has now been walked once in a real clip, and the finished file holds the limit. The file is out/work/clips/step8-lowered.mp4 (690,308 bytes, sha256 413b3659...); a trial, sent to nobody.

How the stretch was found, with no drawing: out/work/peaksearch2.mjs (not in git) mixes a stretch as the clip tool does (`mixTake` with `fromTick` and `ticks`) and hands it to `holdPeak`. About 27 s a stretch. Of the two it finished, 1 s from frame 1604 was lowered and 1 s from frame 1608 was not (read back -1.383 dB). A first search that cut the stretches plainly out of the whole mix gave wrong answers: `mixTake` fades a stretch in and out (960 of 48,000 samples of a 1 s stretch differ from the plain cut, at its two ends), and a plain cut's hard edge makes the coder read higher. Search with `mixTake`, never with a plain cut.

What this shows beside item 5: the coder can read back 0.8 dB over what it was handed (-1.047 to -0.232 dB), on a clip that ends 0.02 s after the hand's highest sample. `holdPeak` caught it and held the limit in two tries.

Job 6 (the mixer's older room road out, after join 30): DONE, b54681e3, on a tree with main 02c76266 (join 30) merged in.

- tsc 0. Tools tests: 19 files, 223 pass, before the edits (62 s) and after (70 s).
- The test lines that named `roomSendDb`: in tests/tools.media.test.ts `toThrow("roomSendDb")` is now `toThrow("The room needs its two ears")`, and the `else` branch that read `SOUND_TUNING.roomSendDb` is gone with `expect(LIVE_ROOM).toBe(true)` in its place; in tests/tools.room.test.ts `expect(args).not.toHaveProperty("roomSendDb")` is now `expect(Object.keys(args)).toEqual(["room"])`, which is stricter. No expected number changed. Every other test passes as it was.
- `reverbOf`, the mixer's own `roomTailOverDryDb(seconds, sendDb)` and `CLICK` STAY in tools/lib/mixer.mjs: one test of tests/tools.media.test.ts that does not name `roomSendDb` uses them, and the brief says every other test passes unchanged. The import of `CLICK` in that test file is left unused (tsc 0). Taking these three out needs that test changed, so it needs the lead's word.
- The proof that no number of a delivered file moves: `node tools/sampler.mjs --group fire --out out/work/NAME` before and after the edits on the same tree (37 s and 35 s, beside a test run). Both times: 93.5333 s; 4,526,416 bytes; -25.09 LUFS; true peak -1.1409 dB; one gain +3.75 dB; `heldByPeak` true; trim 0; every check true. sha256 of the mp4's decoded sound (32-bit floats, 48 kHz, two channels; `ffmpeg -v error -i FILE.mp4 -map 0:a:0 -ac 2 -ar 48000 -f f32le -c:a pcm_f32le - | sha256sum`): 8fba4507af98c47647460fdcd0fd52e3c9c987b8a2a6b51e1ec87141e278b3ab both times. The mp4 file itself has the same sha256 both times too (fb9a14328ea0...). The same numbers as on d7c7c375 before join 30. The sampler mixes with `reverb: false`, so it never walked the room road; the tests of tests/tools.room.test.ts and tests/tools.media.test.ts are what hold the room.

The render (job 4): MADE on the lead's word of 12:21 PM MT, on main 02c76266 (join 30), and mailed to the lead at 12:27 PM MT with the mp4, its record, the cards list, the record of the copy in deliver/ and five stills (one of each kind of card). Not sent to Brandon.

- A clean worktree: `git worktree add --detach /tmp/render30 02c76266`, `npm ci` (11 s), `git status --short` printed nothing before and after. The record's commit is "02c76266" with no "+changes".
- One command: `node tools/sampler.mjs --group shop --mark "The sound of this video is the mixer's: one gain, held by the peak limit. The page's guard is not in it"`, exit 0, 89 s (a test run was going beside it).
- "VR Poker - Sound Sampler 09 - Shop - 1280x720.mp4": 9,887,844 bytes; sha256 0ec9e5b241b49e8fe15b89efc1f7fec8d0e2aa0a7d8cd697d92660ce3352a1bb; 328.1 s, 9,843 frames, 1280x720, h264 with aac.
- -18.10 LUFS; true peak -1.55 dB (exact -1.5493). One gain +1.22 dB. `heldByPeak` false; the peak hold took 0 dB off in one try (handed -2.62 dB, read back -1.549 dB).
- Checks frames, video, audio, program, truePeak, cardsWhole, heldNamed: all true. `cardsShortened` and `cardsRunOn` are empty. 86 cards: 1 opening, 84 pieces of 42 rows, 1 for the held rows (`tape.load` 66 credits for 2 calls, `rocket.launch` 132 credits for 4 calls), up from 320.1 s to 328.1 s. 29 cards name a bought take at the foot.
- Bytes and sha256 are the same as the trial's with the mark at 11:20 AM MT.
- The files stay in /tmp/render30/deliver/ and /tmp/render30/out/work/samplers/ on my machine until the lead says it has them; the lead holds the copies that count.

### 5.3 What is not done

1. Nothing of the brief's jobs 1 to 6 is open. Whether the lead has copied the render and read its sha256 on its side: UNKNOWN when these words were written; ask before removing /tmp/render30.
2. `reverbOf`, the mixer's own `roomTailOverDryDb` and `CLICK` are still in tools/lib/mixer.mjs with nothing but one test using them (5.2). Taking them out changes that test: the lead's word first.
3. Part 4.3 items 3, 6 and 8 stand as they were (the bench page with Sal's real head; a handed-on lost frame in three.js and on a real Quest 3; the felt's +0.97 dB and a one-channel row with no place in a take). Items 1, 2, 4, 5 and 7 of Part 4.3 are closed: 1 by join 30, 2 by b54681e3, 4 by bc0fa1b6, 5 explained (5.2), 7 done (5.2).
4. The clip mend (ca3955d8) has no test: no test of the suite opens a browser for a clip. It stands on the runs named in 5.1.
5. tools/determinism.mjs, tools/seq.mjs and tools/budget.mjs also hand a take's text to the page as an argument. NOT MEASURED whether a whole hand's take closes their browser too. The engine's owner ran determinism on hand.whole today (6,840 ticks) and it passed (STATED by engine_owner_five).
6. The take of review.hand seed 27 on my machine is the one of main before join 30 (sha256 70b31622...). The engine's owner says the take of its newer code is dc066ff5... (STATED, 11:26 AM MT). Make the take again before any new Test Talk: `npm run -s take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json` (27 s, STATED).

### 5.4 Next steps for a fresh owner, in order

1. `git checkout agent/tools-m36`, `npm ci`, read this Part, then 4.6, 3.6 and A7 (still true).
2. Ask the lead whether it holds the render (the sha256 above read on its side). Then `git worktree remove --force /tmp/render30` if you are on my machine.
3. A new render only on the lead's word with a commit: a clean worktree (`git worktree add --detach /tmp/NAME COMMIT`, `npm ci` there, `git status --short` prints nothing), then the one command with the mark word for word, and nothing else. The files are in that tree's out/work/samplers/ (the mp4, its `.record.json`, its `.cards.txt`) and a copy of the mp4 with its own record in deliver/. Mail the lead, never Brandon: the mp4, the records, the cards list, a still of each kind of card (the tool's own pictures are in out/work/samplers/work/GROUP/: 000.png is the opening card, 001.png to NNN.png the pieces in order, held.png the held rows' card). Give name, bytes, sha256, seconds, LUFS, true peak, the one gain, `heldByPeak` and the dB the peak hold took off in plain words, the state, every check, the minutes. If a check is false, send the record and mend nothing in the render.
4. If the two held rows of the shop get a kept file: they are played like every other piece and the silent card goes by itself (the tool finds held rows from the list; nothing to change). The shop's sampler is then made again only on the lead's word.
5. If the lead says so: take `reverbOf`, `roomTailOverDryDb` and `CLICK` out of tools/lib/mixer.mjs with the one test that uses them (tests/tools.media.test.ts, the test of the room's tail on a click).
6. Before any hand-over: the whole `npx vitest run`, alone on the machine, and state the count.
7. Scratch things on my machine, all outside git or git-ignored, none needed by a fresh owner: /tmp/render30 (the render's worktree), out/work/trial-shop, out/work/trial-fire-before, trial-fire-before2 and trial-fire-after, out/work/clips/step8-five, take-road and step8-lowered, out/work/peaksearch.mjs and peaksearch2.mjs. The worktrees /tmp/t28 and /tmp/j6 are removed.

### 5.5 Commands and their minutes (MEASURED today)

- `npx tsc --noEmit`: about 0.3 minutes.
- `npx vitest run tests/tools.`: 0.9 to 1.1 minutes (19 files).
- The whole `npx vitest run`, alone: 9.6 minutes after join 30 (574.2 s); 7.2 minutes before it (429.0 s).
- `node tools/sampler.mjs --group shop --mark "..."`: 1.3 minutes (86 cards, 328 s of video).
- `node tools/sampler.mjs --group fire --out out/work/NAME`: 0.4 minutes.
- A trial tree (`git worktree add --detach`, `npm ci`, one take, nine Test Talks, the radio sampler, all `--no-deliver`): 4.6 minutes. `npm ci` alone: about 0.1 minutes.
- `node tools/clip.mjs ... --seconds 4 --attached` (120 frames): 6.0 minutes (37 to 40 s for each chunk of 15 frames, and about 0.7 minutes to build the site and load the take). `--seconds 1`: 2.0 minutes. `--seconds 0.5`: 1.5 minutes.

### 5.6 Things that are easy to get wrong

- A sampler's number is not its place any more. It is written in tools/lib/samplers.mjs. A new group with kept sounds throws until its number is written there.
- `--out DIR` must be under out/work/. A run without it copies into `deliver/` of the tree it runs in. Make trials with `--out`, the render in its own clean worktree.
- `NAME.mp4.cards.txt` is made from the record, so it can be made again for an older file with `cardsListOf(record)` without drawing anything.
- The foot's `bought take` shows only on files made from now on. No delivered file was made again for it.
- `node tools/clip.mjs --take FILE` with the whole hand's take closed the browser before ca3955d8 (5.1). After it the take goes to the page as a file. If a clip stops with "The page read N characters of the take", the file served is not the take: look in the clip's work folder for `handed/`.
- A search for a stretch that makes `holdPeak` lower the gain must mix each stretch with `mixTake` (it fades the two ends). A plain cut out of the whole mix reads higher out of the coder and gives wrong answers (5.2).
- Close only a browser you started, by its handle or its process number. The tools close their own.
- The sandbox clock and the lead's clock can differ by a minute. Read `TZ=America/Boise date` before writing a time.

---

## Part 4. From tools_owner_four (9:01 AM to about 10:35 AM MT, Dec 2, 2026)

The branch is `agent/tools-m36`. `agent/tools` stays where it is. Nobody in this build has heard a sound, and I could not hear either: every number below is read off samples or off a file. I looked at pictures of cards and of one bench page; I say what stood on them, not how they look.

### 4.1 What is pushed

origin/agent/tools-m36 holds everything below (read `git ls-remote origin agent/tools-m36` for the tip's name). Nothing of mine is on main unless a join took it. Nothing was forced or rebased. Every merge of main was made with the two `-m` lines. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought.

My commits, oldest first (merges of main stand between them):

- ed350cbf: the cards' mend (the lead's B145). A long note is never cut on a sampler's card: it runs on to a next card. `drawCardsWhole` in tools/lib/cardvideo.mjs, tools/lib/cards.py, tools/sampler.mjs, tests/tools.sampler.test.ts. The sound of a card plays once; a second card of the same sound is silent (the lead's call 1 of B156). The record's `cardsShortened` is empty and `checks.cardsWhole` is true.
- 1f4e2c30: the emulator's pump holds instead of throwing when a test says a lost WebGL context is expected (M45). `pump.expectLoss(on = true)` or `installEmulator({ expectContextLoss: true })`. Off by default; the default throw (`LOST_CONTEXT`) and its test stand word for word.
- 67d0b980: the pump's third way. `pump.handOnLost(on = true)` or `installEmulator({ handOnLostContext: true })`. The frames go on to the page while the context is lost; the session's frame clear (iwer's `device.frameClearEnabled`) is off for that time and set back after. Off by default. Where both are on, the hand-on goes before the hold.
- `pump.held()` gives both counts apart: `{ expected, frames, seconds, losses, restores, holding, sinceFrame, faults, lastFault, handOn, handedOnLost, handedOnSeconds, handingOn, handedOnFaults, lastHandedOnFault }`. tools/emulator/README.md point 16; tests/tools.emulator.test.ts (7 tests).
- 6e008b6a: A6 step 5, the tools' side. No test reads `TUNING.roomSendDb` of src/sound/tuning.ts any more. Four calls in tests/tools.media.test.ts and one in tests/tools.duck.test.ts hand `...roomArgsOf(mix)`. No expected number was changed.
- The commit that holds these words.

One error of mine, told to the lead at once: the first push of ed350cbf (9:43 AM MT) went up without main's newest commit in it. The merge d98faa80 mended it in the next minute.

### 4.2 MEASURED

THE RENDER (RENDER 1), on a clean worktree of main 3b25ed4c (join 28), `/tmp/render28`, 9:12 to 9:22 AM MT. 17 mp4 and 17 records in `/tmp/render28/deliver/`. Every command exit 0; every record's checks all true. The mark on all 17: "The sound of this video is the mixer's: one gain, held by the peak limit. The page's guard is not in it".

| File | Seconds | LUFS | True peak dB | One gain dB | Held by the peak |
|---|---|---|---|---|---|
| Test Talk 01 | 86.57 | -21.12 | -5.72 | -1.78 | no |
| Test Talk 02 | 18.80 | -21.68 | -5.81 | -1.78 | no |
| Test Talk 03 | 22.17 | -21.40 | -5.75 | -1.78 | no |
| Test Talk 04 | 19.97 | -21.73 | -5.76 | -1.78 | no |
| Test Talk 05 | 56.00 | -21.36 | -5.80 | -1.78 | no |
| Test Talk 06 | 49.63 | -21.32 | -4.95 | -1.78 | no |
| Test Talk 07 | 25.13 | -21.47 | -5.73 | -1.78 | no |
| Test Talk 08 | 18.90 | -21.12 | -6.47 | -1.78 | no |
| Test Talk 09 | 190.00 | -22.59 | -1.34 | -1.78 | yes |
| Sampler 01 Beds | 174.40 | -19.79 | -1.18 | +23.27 | yes |
| Sampler 02 Cards | 246.80 | -30.28 | -1.12 | +3.20 | yes |
| Sampler 03 Drinks | 188.10 | -23.32 | -1.45 | +2.70 | yes |
| Sampler 04 Fire | 93.53 | -25.09 | -1.14 | +3.75 | yes |
| Sampler 05 Small | 164.50 | -27.10 | -1.01 | +3.98 | yes |
| Sampler 06 Room | 166.00 | -25.23 | -1.01 | +3.83 | yes |
| Sampler 07 Hands | 71.50 | -28.99 | -1.06 | +3.66 | yes |
| Sampler 08 The Radio | 96.50 | -20.14 | -1.15 | +15.65 | yes |

The nine of test talking share one gain, -1.78 dB, the smallest of them (file 09's). In RENDER 1 three samplers had shortened cards (Beds 1, Cards 1, Drinks 2). That is what ed350cbf mends. The table with bytes and sha256 is `/tmp/render.table.json` on my machine; the lead has every file and record.

RENDER 2, on a clean worktree of d98faa80, `/tmp/render2`, 9:50:05 to 9:52:46 AM MT. Beds, Cards and Drinks only, the same mark. All exit 0, all checks true, `cardsShortened` empty. 0 dirty lines before and after.

| File | Bytes | Seconds | LUFS | True peak dB | One gain dB | sha256 |
|---|---|---|---|---|---|---|
| Sampler 01 Beds | 9,904,085 | 174.40 | -19.79 | -1.18 | +23.27 | 6f7ecbb174f7607fff84aa416111a2ddfa3cd38b332e95bc1709a66d272689df |
| Sampler 02 Cards | 13,935,789 | 251.30 | -30.38 | -1.23 | +3.10 | af28858aa3da0cd5273913af3b44b95dee1eccf466e3076dc86a98cbee0e7172 |
| Sampler 03 Drinks | 10,532,243 | 195.57 | -23.26 | -1.47 | +2.69 | 68553f179d18ad7c9fdcb520236ba759919a455f795dc8bc47b12053d817ad45 |

Sounds that took two cards: bed.room_tone (15.63 s each), money.drop.4, glass.tip.1 and glass.tip.2 (4.5 s each). The lead wrote "COPIED" for RENDER 2 at 10:14 AM MT, with its own read: -19.8, -30.4, -23.3 LUFS and true peak -1.2, -1.2, -1.5 dB (STATED by the lead; it agrees with the table).

The 14 files of RENDER 1 that stand (Test Talk 01 to 09, Samplers 04 to 08), checked at 10:15 to 10:20 AM MT for the lead:

- Each mp4 in `/tmp/render28/deliver/` has the bytes and the sha256 its record says. `cardsShortened` is empty in all 14 records.
- The mended code's `drawCardsWhole` with `dry: true`, over copies of the cards' lists RENDER 1 drew (`out/work/samplers/work/<group>/cards.json` of that worktree): Fire 22 cards, Small 38, Room 37, Hands 17, The Radio 9: 0 shortened in each, 0 ran on. The same run over Beds, Cards and Drinks finds the 1, 1 and 2 shortened cards the records name, so it can fail. The scratch script was `/tmp/cw/check.mjs` (not pushed; 3.3 s).
- NOT MEASURED: the 14 made again with the mended code, so whether it gives the very same bytes is UNKNOWN.
- The page's guard is in none of the 17. Read at 3b25ed4c: tools/lib/mixer.mjs lines 759 to 775 (the one gain, held under `mix.truePeakMaxDb`) and tools/lib/cardvideo.mjs lines 50 to 59 (`holdPeak`). The words guard, limiter and compressor stand nowhere in tools/lib/mixer.mjs or tools/mix.mjs there.
- Test Talk 09 is made from one take of the game, made at 3b25ed4c (preset review.hand, seed 27, 9,600 ticks, sha256 70b31622...). Test Talk 01 is dry and names no take. The picture of both is cards; no frame of the game is in them (I looked at one frame of 09).

The whole `npx vitest run`, alone:

- On main 3b25ed4c (join 28), before 9:39 AM MT: 126 files: 124 pass, 2 skipped. 1,404 tests: 1,390 pass, 14 skipped, 0 failed. 407.9 s. tests/livesound.levels.test.ts: 24 pass.
- On 4b2acb7b (this branch's tip before the commit of these words, which is text only; it holds main 73b5d400, join 29), 10:12:36 to 10:19:53 AM MT, exit 0: 129 files: 126 pass, 3 skipped, 0 failed. 1,447 tests: 1,425 pass, 22 skipped, 0 failed. 435.9 s. tests/livesound.levels.test.ts: 24 of 24 pass. tests/tools.emulator.test.ts: 7 of 7 pass. Beside it ran only file reads and two one-frame pulls with ffmpeg. The whole suite was not run again after the commit of these words.

tsc: exit 0 at every push. `npx vitest run tests/tools.`: 18 files, 201 pass, at the last push.

A6 step 5, on main 73b5d400 (join 29): `roomSendDb: -14,` still stands at src/sound/tuning.ts line 96, its comment on lines 90 to 95. Nothing under src/ reads it and no tests/livesound* file reads it. After 6e008b6a no test reads it. On a scratch tree with lines 90 to 96 taken out: tsc exit 0; `npx vitest run tests/tools.` 18 files, 201 pass. NOT MEASURED: the whole suite on that scratch tree.

The pump, by tests/tools.emulator.test.ts in a real browser:

- iwer catches a fault thrown in a session's frame callback and writes it with `console.error`. It never reaches `step()`. So the pump counts `console.error` during handed-on lost frames (`handedOnFaults`).
- A context comes back only if the page calls `preventDefault()` on `webglcontextlost`, and only if one task lies between `loseContext()` and `restoreContext()`.
- While the pump holds, no frame reaches the page. A game that waits 5 s for the context must count that time with a timer of its own, not with frames.
- The hand-on does not cover a loss before the session's first frame.

The bench page (A6 step 9's open end): `src/faces/viewer.html?man=Sal&line=A1.01&stepped=1&renderer=page`, no `?still=1`, vite dev server, window 1520 x 1000, 4 cores, no graphics card. One run each, so the spread is UNKNOWN.

| Run | `frameLimit` | Opened ms | Frames in 0.5 s | `page.screenshot` ms | `canvas.toDataURL` ms |
|---|---|---|---|---|---|
| A, the repo's test head (`&head=/models/test/test-head`, "head: film, 69 shapes by name") | true | 1,262 | 2 | 666, 585, 842, 732, 926 | 436 |
| A | off | 1,254 | 72 | two tries, both over the 15,000 limit | no answer in 15,000 |
| B, no head (the page: "no head file for Sal") | true | 977 | 15 | 115, 97, 118, 104, 108 | 104 |
| B | off | not noted | 825 | 356 and 7,004 | 4,971 |

### 4.3 What is not done

1. The line `roomSendDb` is still in src/sound/tuning.ts. It is not mine to take out. The exact request went to the lead at 10:12 AM MT: file src/sound/tuning.ts, delete lines 90 to 96 (six comment lines and `roomSendDb: -14,`), by the sound engine's owner, in a join that holds agent/tools-m36 at 6e008b6a or later.
2. The mixer's older room road is still in tools/lib/mixer.mjs (about lines 523 to 543 and 687) and tools/mix.mjs (lines 334, 349 to 350). It is walked only on a tree with no `roomEars`; main has `roomEars`. I left it so the mixer's files stay as they were for RENDER 1 and RENDER 2.
3. The bench page with Sal's real head: UNKNOWN. My clone has no `sal-head.film.glb` and nothing under `out/work/look/ict_facekit/`. Run A used the repo's test head; I did not count its points. One resource gave a 404 in run A; I did not find which. No line was playing while I timed (row A1.01 read "none ... silent true").
4. The cards of talkreview.mjs and radiosampler.mjs still go through `drawCards`. Only the samplers use `drawCardsWhole`, and only they have the check `cardsWhole`. No card of theirs was shortened in RENDER 1 (MEASURED: `cardsShortened` empty on those ten files), but nothing fails if one is.
5. File 09: holdPeak's second try read -1.106 dB and the finished file reads -1.342 dB. Why the 0.24 dB: UNKNOWN.
6. What three.js or the game does on a handed-on lost frame: NOT MEASURED. A real Quest 3 on a lost context: UNKNOWN.
7. A6 step 8 (holdPeak once on a real clip through tools/clip.mjs): not done; no time for it.
8. Items 5 and 6 of 3.3 stand as they were (the felt's +0.97 dB; a one-channel row with no place in a take).

### 4.4 Next steps for a fresh owner, in order

1. `git checkout agent/tools-m36`, `npm ci`, read this Part, then Part 3.6 and A7 (still true).
2. Both renders are copied by the lead (its words of 10:14 and 10:23 AM MT: the 14 standing mp4 of RENDER 1 and their 14 records, the three mp4 of RENDER 2 and their records, each sha256 read on its side). Both deliver folders on my machine were cleared after that. The lead holds the files; ask the lead before any new render.
3. A new render only on the lead's word with a commit: a clean worktree (`git worktree add --detach /tmp/NAME COMMIT`, `npm ci` there), then the commands of 4.5 with the mark. Read each record: checks all true, `cardsShortened` empty. If any check is false, send the record and mend nothing in the render.
4. When the join has taken `roomSendDb` out of src/sound/tuning.ts: merge main, tsc, `npx vitest run tests/tools.` (expect 18 files, 201 pass). Then take the older room road out of tools/lib/mixer.mjs and tools/mix.mjs, with the tests still passing, in a join after Review stop 2's files are settled.
5. If the engine's owner asks more of the pump: the two ways and `held()` are in tools/emulator/xr-emulator.ts; the default throw and its test stay word for word.
6. The bench page with Sal's head, when the head file is in the tree: the scratch script was `out/work/bench-frameLimit/bench.mjs` (git-ignored, not pushed). It opens the page with `launch({ frameLimit })` of tools/lib/browser.mjs, counts frames for 0.5 s, times five `page.screenshot` with a 15 s bound, then `canvas.toDataURL`, and closes the browser by its handle.

### 4.5 Commands and their minutes (MEASURED today)

- `npm ci` on a fresh worktree: 0.1 (6 s, warm cache).
- `npx tsc --noEmit`: under 0.1. `npx vitest run tests/tools.`: 0.9 (18 files, 201 tests). The whole `npx vitest run`, alone: 6.8 to 7.
- `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`: about 1.
- `node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --all --replace --mark "WORDS"`: 3.2 for the nine.
- `npm run sampler -- --mark "WORDS"`: 4.8 for the seven. One group: `node tools/sampler.mjs --group beds --mark "WORDS"`: Beds 0.6, Cards 1.2, Drinks 0.9.
- `npm run radiosampler -- --mark "WORDS"`: 0.5.
- RENDER 1 whole, with `npm ci`: about 10. RENDER 2 whole: 2.7.
- The cards' mend: 13 to the first push. The pump's hold: about 10. The third way: 6. A6 step 5: 5. The bench page: 3.

### 4.6 Things that are easy to get wrong

- main moves every few minutes. Before every push: `git fetch origin`, then `git merge-base --is-ancestor origin/main HEAD`. If it says no: merge with the two `-m` lines, run tsc and the tools tests again, then push. Put the push inside an `if`, so nothing goes up without main in it. I pushed once without it.
- Read `TZ=America/Boise date` right before you write a time. One mail of mine was headed a minute off without a read and I corrected it.
- Run the whole vitest truly alone. My first run had 2 timeouts from my own side load; alone it had none.
- `--replace` is on talkreview, sampler and radiosampler. Without it the keep rule refuses a file of the same name with other bytes in deliver/. That is the rule, not a fault.
- B130: close only a browser you started, by its handle or its process number. Stop a dev server by its own process group number.
- Never render for Review in the clone. Trial files stay under `out/work/` and never go to `deliver/` or into a mail.
- A second card of a long sound is silent by the lead's call. Do not make it play again.
- The pump: a test that wants the context back must call `preventDefault()` on `webglcontextlost` and leave one task before `restoreContext()`.

### 4.7 Four things in one place (the lead's word of 10:23 AM MT)

1. Nothing holds the cards whole in tools/talkreview.mjs and tools/radiosampler.mjs. They draw through `drawCards`, which shortens a note that does not fit, marks the card, and fails nothing; the record lists such cards in `cardsShortened`. Only tools/sampler.mjs draws through `drawCardsWhole` and has the check `cardsWhole`. MEASURED in RENDER 1: `cardsShortened` empty in the nine Test Talk records and the radio's. The lead looked at one frame of each Test Talk file and four of each sampler and wrote that every card it saw is whole (STATED by the lead). The step, if asked: move both to `drawCardsWhole` and give each the check, with a test.
2. The `roomSendDb` request, for the sound engine's next owner: in src/sound/tuning.ts delete lines 90 to 96 (six comment lines and `roomSendDb: -14,`, as they stand on main 73b5d400). The join that does it must hold agent/tools-m36 at 6e008b6a or later (f43c481f and after hold it); before that commit five calls in the tools' tests read the number and would break. After it: step 4 of 4.4 (the mixer's older room road).
3. For a bench page's screenshots: open the page with `launch({ frameLimit: true })` of tools/lib/browser.mjs. MEASURED on the face viewer's bench page with the repo's test head: with it, five `page.screenshot` in 585 to 926 ms; without it, two tries both over the 15 s limit (4.2). With Sal's real head: UNKNOWN.
4. The eighth sampler, group `shop`, is owed after the shop's sounds are bought, in a status of its own. The command that makes it: `node tools/sampler.mjs --group shop --mark "WORDS"` (add `--replace` only to put a newer file over an older one of the same name). MEASURED today: it answers "--group is one of beds, cards, drinks, fire, small, room, hands (shop has no kept sound), not shop", because no shop sound is on the list of what ships (public/audio/manifest.json). READ in the code, not run: a sampler's number is its group's place among the groups with kept sounds (tools/sampler.mjs line 97), so shop becomes "Sound Sampler 08 - Shop"; and the radio sampler's number is that count plus 1 (tools/radiosampler.mjs line 190), so a radio sampler made after the shop is on the list is named 09. The file that stands today is "Sound Sampler 08 - The Radio". Two files would then carry 08. Tell the lead before making either; which number each keeps is the lead's call.

---

## Part 3. From tools_owner_three (7:34 AM to 9:18 AM MT, Dec 2, 2026)

The branch is `agent/tools-m36`. `agent/tools` stays where it is. Nobody in this build has heard a sound, and I could not hear either: every number below is read off samples or off a file.

### 3.1 What is pushed

origin/agent/tools-m36 holds everything below (read `git ls-remote origin agent/tools-m36` for the tip's name). `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought.

My commits, oldest first:

- fcf17c6: M40 (a) and (b), with the lead's B101. A row a TAKE plays with no place and two channels goes out with both channels, each at 1 (`noPlace: "page"` in `mixTake`). Dry files and samplers keep the middle, 0.7071 a side (`noPlace: "middle"`). One gain on every placed row (`OWN.placedDb` 1.55 dB) and a trim at three places (`OWN.placeTrims`: the radio's shelf -1.07, the fan -4.53, the neon -2.78 dB). `tools/places.mjs` (`npm run places`) prints the mixer's column of the nine places. tests/tools.places.test.ts.
- 793f10a: B107. The tape plays `TUNING.tapeAboveRadioDb` (8 dB) over the radio's level in a take's mix only (`mixTake`'s `tape` option, `isTape`, `aboveDb`, `tapeAboveRadioDbOf`). The radio sampler hands `tape: false` and is unchanged.
- b6137e2: A6 step 6. The samplers set a row's level by the list's loudness, as the take's mix does (`listed` in tools/sampler.mjs). A guard: where the list's number stands more than `OWN.listApartMaxDb` (1.5 dB) from the mixer's own measure, the mixer's is used and the record says so (`listNotUsed`).
- 69b7cbe: the merge of agent/pipeline-sound 69dfb0e (M42: the list's `lufs` of bed.room_tone over both channels, -37.2, with the mark `lufsChannels: 2` and `foldLufs: -40.4`; the lead's B115). The lead's word of 8:11 AM MT: the branch carries this merge.
- 6f7236b: M42 on the tools' side. `listedAsPlayed(piece, { placed, noPlace })` in tools/lib/mixer.mjs: a row played with both channels at 1 takes the list's `lufs`; the same piece played in the middle or at a place takes `foldLufs`. tools/mix.mjs and tools/sampler.mjs hand the mark on. tests/tools.bed.test.ts (M42; its first lines say it needs 69dfb0e) and tests/tools.mix.test.ts (A6 step 7, M31's check).
- d948656: the emulator's frame pump says plainly when the session's WebGL context is lost, and stops (tools/emulator/xr-emulator.ts; README trap 16; tests/tools.emulator.test.ts). The lead's word of 8:22 AM MT.
- The commit that holds this file: `launch({ frameLimit: true })` in tools/lib/browser.mjs (A6 step 9; tests/tools.browser.test.ts), and these words.

None of these is on main when this is written. They wait for the sound join, which takes agent/tools-m36, agent/pipeline-sound and agent/sound-m39 together.

### 3.2 MEASURED

The whole `npx vitest run`, alone on the machine, 8:39:47 to 8:46:15 AM MT, on this branch's code as pushed (808c53d with the browser's option and its test; main's join 27 not yet merged in): 122 files: 120 pass, 1 skipped, 1 FAILED. 1,361 tests: 1,350 pass, 10 skipped, 1 FAILED. 387.0 s.

The same once more on 3734577 (the same code with main's join 27, c9eda71, merged in), alone, 8:47:59 to 8:54:49 AM MT: 125 files: 122 pass, 2 skipped, 1 FAILED. 1,375 tests: 1,360 pass, 14 skipped, 1 FAILED. 408.9 s. The same one test.

The one failure is not a tools test and is not mended by me: tests/livesound.levels.test.ts (the sound engine's), "gives every bed, every loop and every music item on the list a gain within 1.5 dB of the mixer's". Three radio songs stand apart: radio.last_kiss_goodnight 2.61 dB, radio.apero_hour 5.59 dB, radio.niles_blues 5.22 dB. Cause, MEASURED by the join: this branch has the mixer's side of M39 (a song levelled after its band) and not the page's, which is on agent/sound-m39. On the second scratch join, with agent/sound-m39 in, the same test passed and the whole run had no failure (next paragraph). So this branch is whole only together with agent/sound-m39 and agent/pipeline-sound: the one sound join. Nothing was relaxed and no test was weakened.

tsc: exit 0 at every push.

The second scratch join (local only, never pushed; b113236 = this branch at 6f7236b + agent/pipeline-sound 69dfb0e + agent/sound-m39 0751a6e + main c31e17d), 8:09 to 8:16 AM MT: 120 files (119 pass, 1 skipped), 1,367 tests: 1,357 pass, 10 skipped, 0 fail, 390.6 s. No conflict.

The whole hand on that join (`review.hand`, seed 27, 9,600 ticks, take sha256 70b31622...):

- 310 events, 179 played, 0 skipped.
- Before the one gain: -20.70 LUFS, true peak +0.42 dB. One gain -1.43 dB, held by the peak.
- After: -22.13 LUFS, true peak -1.01 dB.
- The voices stand 14.54 dB over the rest. 23 of 23 lines stand 10 dB or more over everything else; the lowest is A5.33 at 12.82 dB.
- The highest sample: 54.445 s, right, -1.12 dB, by a voice.
- Against the first join (before M42): loudness 0.53 dB higher, voices over the rest 0.48 dB more. MEASURED cause: M42's number and nothing else (the same take with the bed's old number gave the first join's numbers to the hundredth). Why a quieter bed gives a higher loudness number is UNKNOWN as measured; my reading is the gate of BS.1770.

M42, the bed alone (tests/tools.bed.test.ts, on the list of 69dfb0e): the page (the live player in a browser) -43.04 LUFS; the take's mix, its program gain taken out, -43.16; the Beds sampler's way (the middle, by `foldLufs`) -42.96. The kit asks -43 within 0.5 dB. On the list before 69dfb0e the page read -39.84 (3.16 dB over), and the test fails there, as it should.

M31's check (tests/tools.mix.test.ts): 16 pieces of beds and loops, 15 numbers compared, the widest 0.04 dB (bed.room_tone's `foldLufs` -40.4 against the fold's -40.36). Two pieces have no loudness in the list (pour.stream, lighter.flame; not beds).

M40 (b), the nine places, the page less the mixer with the trims in (dB): Sal 0.00, Donnie -0.18, Vince -0.18, the shelf 0.00, the tape +0.01, the fan 0.00, the neon 0.00, the street -0.07, the felt +0.97. The felt (row 9) is not mended: the lead's word. The room's tail under an unplaced click: -18.00 dB.

A6 step 6 on main's list: 14 pieces of the Beds sampler move 0.09 dB or less; the one gain 23.42 to 23.41 dB.

A6 step 8: `node tools/clip.mjs --preset review.hand --from 1620 --seconds 4 --attached --name step8` (54 s to 58 s, the stretch with the hand's highest sample). 120 frames, 1280x720, h264 with aac, 328.8 s to draw. `holdPeak`: one try, trim 0 dB; handed true peak -1.047 dB; read back out of the AAC coder -1.17 dB; read-back loudness -19.21 LUFS. ffmpeg's own meter on the finished mp4: -19.2 LUFS, true peak -1.2 dBFS. The road where `holdPeak` must lower the gain was not taken by this clip; the unit tests hold it.

The emulator's pump (tests/tools.emulator.test.ts): a context lost with `WEBGL_lose_context` gives iwer's `Cannot read properties of null (reading '0')` when nothing looks first; with the pump looking, `pump.step()` throws "The WebGL context is lost: frame N of the session, S s after it began (...)". tests/engine.headset.test.ts with the change: 5 tests pass, 75.8 s alone. Why a context was lost once in a whole run on the lead's machine is UNKNOWN.

A6 step 9, the screenshot fault, on a small page of my own (not the face viewer's bench page): with the capture flags a page drawing two small quads a frame in its own requestAnimationFrame loop ran 2,176 frames in 0.5 s; `page.screenshot` timed out at 15 s and `canvas.toDataURL` gave no answer in 15 s. With the loop stopped just before, the screenshot still timed out. Without `--disable-frame-rate-limit`: 32 frames in 0.5 s, the screenshot back in 77 ms. So the loop asks for frames faster than the software GPU draws them and the screenshot waits behind them.

### 3.3 What is not done

1. THE RENDER for Review stop 2 (my job 4, A6 step 4). It waits for the lead's word "RENDER" with a commit of main, after the sound join is on main. The word did not come in my time. Nothing was rendered for Review; nothing went to deliver/.
2. A third scratch join. The lead runs the sound join's whole suite on its own machine after join 27; none is needed unless the lead asks.
3. A6 step 5: `TUNING.roomSendDb` was still in src/sound/tuning.ts on the second join (line 85). When the sound engine takes it out, the tests of tests/tools.duck.test.ts and tests/tools.media.test.ts that hand it to `renderMix` must hand `...roomArgsOf(cfg.mix)` instead.
4. The face viewer's bench page was not opened with `frameLimit: true`. STATED in src/faces/HANDOVER.md: without the two flags its screenshot comes back.
5. Row 9 of the places table (the felt, +0.97 dB) and the near-ear peak: left as they are, on the lead's word (M41: change nothing).
6. A one-channel row with no place in a take: none exists today. The lead's word (B101): tell the lead, change nothing for it.

### 3.4 Next steps for a fresh owner, in order

1. `git checkout agent/tools-m36`, `npm ci`, read this Part, then A4 to A7 of Part A below (still true unless this Part says otherwise).
2. On the word "RENDER" with a commit of main: A6 step 4 below, word for word. Read each record: checks all true, `cardsShortened` empty. Report for each file: program LUFS, true peak, the gain that held the peak, state. The files go to the lead, never to Brandon. The radio sampler's card gives M39's rule in one sentence and the five numbers (-2.64, +1.20, -5.61, -5.23, tape.donnie +0.59) and its level held by the peak (-20.58 LUFS on trial; no limiter).
3. No file of Review stop 2 holds a tape row today (MEASURED: the take has radio.last_kiss_goodnight and radio.niles_blues only; the radio sampler four radio songs; the seven samplers none). B107 changes none of those files.
4. After the sound join is on main: merge main, run tsc and `npx vitest run tests/tools.`, then the whole run once: tests/livesound.levels.test.ts must pass there (it fails on this branch alone, see 3.2). Push.
5. Step 5 of A6 when the sound engine's owner says `TUNING.roomSendDb` is gone.

### 3.5 Commands and their minutes (MEASURED today)

- tsc: 0.3. `npx vitest run tests/tools.`: 0.8 (18 files; tests/tools.bed.test.ts, tests/tools.emulator.test.ts and tests/tools.browser.test.ts each start a browser, the first about 9 s alone). The whole run: 6.5.
- The take: 0.45. The mix of the whole hand: 0.5. A 4 s clip at preview: 5.5 (about 33 s a chunk of 15 frames).
- `npm run places`: under 0.1.

### 3.6 Things that are easy to get wrong

- NEVER close browsers by name (`pkill`, `killall`). I did it once, at about 8:35 AM MT, to end a hung scratch browser of my own. The lead asked every helper about browsers closed on its machine at 8:32 to 8:33; whether mine reached them is UNKNOWN. Close only the browser you started, by its own handle or its own process id.
- A scratch page that draws hard in a requestAnimationFrame loop, in the capture browser, holds the software GPU and answers nothing. Give every wait a bound, and use `launch({ frameLimit: true })` for such a page.
- tests/tools.bed.test.ts passes only with the list of agent/pipeline-sound 69dfb0e in the tree. The list's maker imports `fromSrc` (tools/lib/src.mjs) and `ffmpeg` (tools/lib/cli.mjs): do not rename either without telling its owner.
- The mark `lufsChannels: 2` is on a piece only. Read it through `listedAsPlayed`; do not subtract 3 dB by hand.
- The mixer's level keys are `kind|id|take`. A placed row in `renderMix` needs `referenceDistanceM`. `parse()` of tools/lib/cli.mjs returns the options themselves.
- The radio sampler goes through `mixTake` (`noPlace: "page"`); all its rows are placed, so M40 (a) does not touch it.
- The mixer's `speakerBand` gives a music row whose source is a thing (not an id `tape.*`) the radio's band, where the page gives the tape's. Left as it is; no such row is in a Review file today.
- A loop in a sampler plays its stretch once; the list's `lufs` is of the whole file. That is why the guard of 1.5 dB exists.
- The sampler's unit test asks 0.1 dB inside its bound because `fileLufs` is rounded to a hundredth.
- Read `TZ=America/Boise date` before you write a time. One message of mine was stamped without a read and I corrected it.
- A take made on this branch and on the scratch join had the same sha256 (70b31622...): the take does not depend on the sound engine's newer commits. Do not make it twice to compare.

---

## Part A. From tools_owner_two (6:00 AM to 7:45 AM MT)

### A1. What is pushed

origin/agent/tools = bcc47c0 plus the commits that hold this file (words only, and merges of main; read `git ls-remote origin agent/tools` for the name). The working tree is clean. `git status --short references/approved` printed nothing before every commit. No call to ElevenLabs or to any paid service, no credential used, nothing bought.

My commits, oldest first:

- 3090d26: M35. Under a line every plain sound is turned down by mix.voiceOverRestMinDb, with the live player's ramp (TUNING.duckSeconds) and instants. On main since join 24.
- 6512b07: job 2. hostcheck: a build with the music must carry every credit line, and no build says the old sentence (M34).
- af2f0d7 (pushed as 07adebd): M38. The nine files of test talking share one gain, the smallest of the nine. Also: `--take` is needed for every making run of tools/talkreview.mjs, `--all` makes the nine, `--mark "WORDS"` on talkreview, sampler and radiosampler, a levels card on the ninth file, `stats.highest` in the mixer, the check `everyLineOverRest` in the mix.
- 60779bf (pushed as 600292e): M39's mixer side (kit/addenda/011). A row through the radio's or the tape's band is levelled by the list's `lufsAfterBand`. A row of the list without it STOPS the mix; the message names the row. bed.radio_static takes the number too. The check of the four songs is in the mix's record (`theSongsAfterTheBand`, check `songsAfterBand`).
- bcc47c0: the radio sampler measures the card's five numbers itself on each shipped file.
- a1f173a, a6487c0, 2183104 and one after it: this file, words only, nothing else changed.

MEASURED by `git merge-base --is-ancestor` against origin/main 9a21f03 when this was written: of these only 3090d26 is on main. 6512b07, af2f0d7, 60779bf and bcc47c0 wait for a join.

STATED, for whoever joins: with M39 in, the mix STOPS on a list that has no `lufsAfterBand` for a piece of music. main's list had none when this was written; agent/pipeline-sound (8b95a04, then 7a82af9) has it. So agent/tools past 07adebd must reach main together with that list. The lead knows.

### A2. MEASURED at bcc47c0

- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/tools.`: 12 files, 158 of 158 pass, 0.6 min.
- The whole `npx vitest run`, once, alone on the machine: 99 files: 97 pass, 1 skipped (tests/faces.head.test.ts, 8 tests), 1 FAILS. 1,205 tests: 1,194 pass, 10 skipped, 1 FAILS. 298.4 s.
- The one failure is tests/livesound.levels.test.ts, "gives every bed, every loop and every music item on the list a gain within 1.5 dB of the mixer's". It is the sound engine's file. It calls `mixerGainOf`, which stops by M39: "The row bed.radio_static plays through a band (300 to 3400 Hz) and the list gives it no lufsAfterBand." main's list has no such number yet.
- MEASURED in a scratch tree with the real list (agent/pipeline-sound 7a82af9) and my mixer but main's live side: that test file gives 14 pass and 1 fail, "rows over 1.5 dB apart", 3 rows. The live `gainDbOf` does not read `lufsAfterBand` yet.
- So the three sides of M39 pass only together: the list, the mixer (this branch) and the live `gainDbOf`. agent/tools 07adebd is the last commit of this branch that passes the whole run alone (STATED: I did not run the whole run on 07adebd itself; the earlier whole run was on ede9810). The lead was told at 7:18 AM MT.

### A3. What is not on agent/tools, and what is not done

1. The mixer's side of M36's room (kit/addenda/010) is NOT on agent/tools. It is BUILT AND TESTED and pushed as a branch of its own, on the lead's word of 7:20 AM MT: origin/agent/tools-m36 = 58ccb4c, and after it only merges of agent/tools that bring this file (read `git ls-remote origin agent/tools-m36`). That branch is agent/tools 6b26326, then origin/agent/sound-engine 4c6b17b merged in, then my room side merged in. It reaches main only in the lead's one sound join (the list, M39's and M36's sides, M40 (a), the live side). MEASURED on 58ccb4c: tsc exit 0; `npx vitest run tests/tools. tests/livesound.roomfeed.test.ts`: 14 files, 172 of 172, none skipped; the two tests of the sound engine that waited for `mixerRoomOf` ran and passed (live and mixer: tail -18.00 dB over the click, left -6.15, right -6.29, at every place; under a voice 0.00, -10.00, 0.00 dB in both players, ramp 0.080 s).
   - tools/lib/mixer.mjs: `foldOne`, `foldOf` (the mixer's own fold); `renderMix({ room: { ears, fold } })` feeds each sound before its place and before its fall with distance, one channel, after its own gain and its band; the plain sounds times M35's turn; beds not fed; the two ears added at 1; no send.
   - tools/mix.mjs: `LIVE_ROOM`, `ROOM_BY`, `roomArgsOf(mix)`, `roomOf(mix)`, `mixerRoomOf({ mix, at, listener })`. It reads `roomEars`, `roomFold`, `roomClick`, `ROOM_CLICK` and `roomTailOverDryDb` of src/sound/room.ts. Behind a guard: on a tree where room.ts gives no `roomEars` it runs the older room, as today.
   - tests/tools.room.test.ts (new, 8 tests; 7 skip where room.ts gives no roomEars), tests/tools.media.test.ts (the test of the room's send reads the two ears where they are there).
   - MEASURED in a scratch tree (bcc47c0 + the diff + src/sound/room.ts of agent/sound-engine d5772f9 + the list of agent/pipeline-sound 7a82af9): tsc exit 0; tools tests 13 files, 166 of 166. With room.ts taken away: the room test gives 1 pass and 7 skipped.
   - MEASURED there: the mixer's fold against the game's roomFold, under 1e-6; the click's tail -18.00 dB (asked -18, within 0.5); a plain sound near, far and with no place gives the same tail to 1e-6. `mixerRoomOf` with the listener at [0, 1.2, 0.9]: the tail is -6.15 dB left and -6.29 dB right wherever the click is (10 log10 of sums of squares), -18.00 dB over the click's own samples. sound_engine_three has these numbers for its two-players test.
   - MEASURED there, the whole hand (seed 27, 160 s) in M36's room with M39's levels: -23.32 LUFS, true peak -1.01 dB, one gain +0.11 dB, held by peak. The voices stand 13.21 dB over the rest. 23 of 23 lines stand 10 dB or more over the rest; the lowest is A5.33 at 11.54 dB (13.78 dB in the older room and levels). UNKNOWN: how much of that 2.24 dB is the room and how much is M39.
   - Still to do there: tests/tools.duck.test.ts and tests/tools.media.test.ts still hand `TUNING.roomSendDb` to `renderMix` in some tests. They pass, because `renderMix` still takes the older room when no `room` is given. When the sound engine takes `roomSendDb` out of src/sound/tuning.ts, those tests must hand `...roomArgsOf(cfg.mix)` instead.
2. The render of job 3 (the ninth file, the samplers, the radio sampler) is NOT made, and it is no longer mine to make. The manager's call M40 (c), 7:16 AM MT, as the lead sent it: "The files that go to him at Review stop 2 are made after M36's room, M39 and this are all in the mixer; none made before goes to him". A render of main before the sound join goes to nobody. It is step 4 of A6. The trial files I made today are in out/work/ of my clone (git-ignored), were sent to nobody but the lead as numbers, and are not to be delivered.
3. Job 4 of my brief (one room, B73/B81) was stopped by M36 and B84 before anything of it was pushed. Nothing of it is in the branch.

### A4. Numbers the next owner will be asked for (all MEASURED, by the mixer)

- M38, today's room, seed 27, not delivered: one gain -0.28 dB for the nine (file 09's own). Read back, LUFS / true peak: 01 -19.63 / -4.23; 02 -20.19 / -4.32; 03 -19.91 / -4.31; 04 -20.23 / -4.25; 05 -19.86 / -3.91; 06 -19.82 / -3.40; 07 -19.97 / -4.22; 08 -19.63 / -4.88; 09 -22.24 / -1.02. File 09 is held by a voice: the highest sample is at 54.445 s of the take, right, row A6.43's own top.
- The band's move on the shipped files, by levelLufs on one channel: last_kiss_goodnight -22.07 to -24.71 (-2.64); in_your_arms -21.64 to -20.43 (+1.20); apero_hour -21.98 to -27.59 (-5.61); niles_blues -21.29 to -26.52 (-5.23); tape.donnie through the tape's band -23.44 to -22.85 (+0.59); bed.radio_static, shipped .ogg, -43.21 to -41.87 (+1.34). The addendum's -5.62 and -5.24 were my first table, on the source files.
- M39 on the real list (scratch tree, bcc47c0 + agent/pipeline-sound 8b95a04): after the band and the gain the four songs read -37.001, -37.005, -36.997, -37.000 LUFS; highest less lowest 0.008 dB (the rule asks 0.5; it was 6.82 dB under the old rule). tape.donnie -36.995. The static: gain -1.13 dB to -43 LUFS.
- The radio sampler on that tree (a trial, not delivered): -20.58 LUFS, true peak -1.98 dB read back, one gain +15.98 dB, HELD BY PEAK 2.58 dB under -18 LUFS. Before M39: -18.07 LUFS, +19.73 dB, not held. No card shortened; seven checks true. UNKNOWN: which piece holds the highest sample.
- The radio sampler's highest sample (the trial's mix made again from its record, before the coder): in radio.niles_blues, at 87.777 s of the sampler and 51.160 s of the piece, -0.890 of full scale (-1.01 dB), left channel. One smooth half-wave, 13 samples under zero; 3 samples within 1 dB of the top; no sample stands alone. Within 50 ms either side 7 samples are within 3 dB of it. The next highest half-second window is -2.47 dB (71.433 s). In the shipped file read as one channel that spot is -9.14 dB before the band and -5.83 dB after it, where it is the banded file's highest sample: the band lifts it by 3.31 dB. Whether it is the music's own peak or a fault is not mine to say; the lead has these numbers for the manager.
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

Read A8 and A9 first: A8 is the page's column of M40 (b), which came at 7:30 AM MT, after these steps were written; A9 is what M40 (a) does to the whole hand. For M40 (b) the mixer's column is still to measure, row by row, with the same tone and the same head as A8.

The manager's call M40 on B90, word for word as the lead sent it at 7:20 AM MT. Steps 2 and 3 below are this call.

> "your reading stands, the mixer follows the page." "(a) No place: the mixer keeps the file's channels, each at 1, as the page does. If two channels cost more than a few lines there, the fold at 1 a side is allowed: on bed.room_tone it reads 0.15 dB under the page (MEASURED by me, rough), and the record says so." "(b) To the sides it is not only written down. For each fixed place that is heard in a review file (the three mouths, the radio's shelf, the tape's place, the fan, the neon, the street, and the middle of the felt for the table's own sounds) measure on the page with a sound that plays there (a line of that man, the bed itself, a song through its band, a plain sound): both ears together, the page less the mixer, after your straight-ahead figure is in the mixer. Within 1.0 dB: written down, nothing mended. Beyond 1.0 dB: that place gets one trim in the mixer, so that both ears together read the page's within 0.5 dB; the split between the ears stays equal power; the page is not touched. The table of numbers comes to me either way." "Bound: if (b) costs the tools' owner more than an hour, tell me with the numbers measured so far before going on."

The lead's words on it: (a) and the straight-ahead figure go on agent/tools-m36, each with its test. (b) is the next owner's: "the page's column comes from sound_engine_three", "the mixer's column and the trims are the mixer's owner's".

1. `git fetch origin`; on agent/tools: `git merge origin/main -m "Merge origin/main into agent/tools" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"`; `npx tsc --noEmit`; `npx vitest run tests/tools.`. Expect 12 files, 158 tests, unless a join brought more. Then `git checkout agent/tools-m36` (from origin) and the same there with `tests/livesound.roomfeed.test.ts` added: expect 14 files, 172 tests.
2. M40 (a), on agent/tools-m36, with its test. NOT DONE; tried once at 7:24 AM MT (one run of the tests, about two minutes) and taken back, nothing of it pushed. What I found, MEASURED on agent/tools-m36:
   - The mixer reads every file as one channel, so "keeps the file's channels" is more than a few lines there. The fold at 1 a side, which the call allows, is one line: in `placeOf` of tools/lib/mixer.mjs, a sound with no place returns `{ left: 1, right: 1 }` in place of 0.7071 a side. The record must say so (the call: "the record says so"); I had it as `stats.noPlace` with the manager's 0.15 dB named as his, not measured here. The lead has that try as a diff (sent with the hand-over).
   - With that one line, `npx vitest run tests/tools. tests/livesound.roomfeed.test.ts` gives 169 pass and 3 FAIL. Each of the three holds a number that follows from 0.7071 a side. They are not to be loosened: each must be read and set to what M40 (a) asks, with the reason in the test.
     - tests/tools.media.test.ts, "never gives a voice a gain that puts its own peak over mix.truePeakMaxDb (Decision B50) ...", line 149: read +2.01 dB where the test asks -0.95 or less. READ since: the test takes the 0.7071 out by hand (`back = ... * Math.SQRT2`, with the comment "No place: each ear gets 0.707 of it"). With (a) each ear gets 1 of it, so `back` loses its `Math.SQRT2` and the comment changes. B50 itself holds: the voice's own peak then stands at the limit in each ear.
     - tests/tools.sampler.test.ts, "one gain for the whole video ...", line 178: read 5.99 where the test asks 2.99. READ since: the line asks that a sound's peak in the video is its file's peak plus the one gain less 3.01, with the comment "No place: the mix gives each channel the sound at equal power, 3.01 dB under the file". With (a) the 3.01 goes and the comment changes.
     - tests/tools.media.test.ts, "mixes by the numbers of mix ...", line 124: a voice with no place, alone, read -16.34 LUFS over the two channels where the test asks mix.voiceLufs (-19) to the nearest 1. READ since: two channels at 1 a side read 3.01 dB over the file's own loudness, because the measure adds the two channels' energy. This one is NOT a number to move by hand. In the game a voice always has a place (a mouth), so the test should place its voice; and what a placed voice straight ahead reads depends on the straight-ahead figure below. Do (a) and the straight-ahead figure together, then set this test.
   - Who it touches: every row of the eight dry files of test talking and of the seven samplers has no place, and in a take of the game only bed.room_tone has none (B90). So after (a) the room tone stands 3.01 dB higher against everything placed, and the dry files and the samplers move by 3.01 dB before their one gain. Check the cards' sentences that state a level.
   - The straight-ahead figure (a placed sound straight ahead reads the page's level) is NOT in the mixer. STATED from memory of the Web Audio rule, not measured: the page's equal-power panner gives a one-channel sound straight ahead 0.7071 a side, and passes a two-channel sound straight ahead at 1 a side; which of the two the page's graph feeds its panner is the sound engine's to say. It needs the page's number from sound_engine_three (its B90 measure). I did not have it when this was written. Today the mixer gives a sound straight ahead 0.7071 a side (-3.04 dB a side for a tone; B90).
3. M40 (b), after step 2. The mixer's column: for each fixed place of the call, both ears together for a sound that plays there, by the mixer (`placeOf` and `renderMix` of tools/lib/mixer.mjs; B90's script did this for a tone). The page's column comes from sound_engine_three. Within 1.0 dB: write it down. Beyond: one trim for that place in the mixer, both ears together within 0.5 dB of the page, the split equal power. The table goes to the lead either way. The bound is the manager's: more than an hour, tell the lead with the numbers so far before going on.
4. The render, AFTER the sound join is on main and on the lead's word, from a clean checkout of the commit of main the lead names (`git worktree add /tmp/render COMMIT`, then `ln -s` the clone's node_modules into it, or `npm ci`). About 6 minutes for the four commands, of which the seven samplers' share is UNKNOWN (I did not time them today): the take 0.45, the nine 2.9, the radio sampler 0.5. In this order:
   - `npm run take -- --preset review.hand --out out/work/takes/review.hand.s27.take.json`
   - `node tools/talkreview.mjs --take out/work/takes/review.hand.s27.take.json --all --replace` (add `--mark "WORDS"` only if the lead gives words).
   - `npm run sampler`, then `npm run radiosampler`.
   - Read each record: checks all true, `cardsShortened` empty. Look at frames at 2 s, 10 s and one caption. The radio sampler's card must give M39's rule in one sentence and the five numbers; the record's `program.levelledAfterTheBand.moves` holds them with the list's beside. The files and their readings go to the lead, never to Brandon.
   - A run stops with "already exists with other bytes" if deliver/ holds an older file of that name: that is the keep rule, not a fault. Use `--replace` where the command has it, or the next `--nn`.
   - The radio sampler will be held by its peak near -20.6 LUFS (A4). The manager's word of 7:16 AM MT, as the lead sent it: it "stays as it is, with its level on its card (as B75 for the ninth file): no limiter, no other gain."
5. When the sound engine takes `TUNING.roomSendDb` out of src/sound/tuning.ts: the tests of tests/tools.duck.test.ts and tests/tools.media.test.ts that hand it to `renderMix` must hand `...roomArgsOf(cfg.mix)` instead.
6. Pass `listed` in tools/sampler.mjs as radiosampler.mjs and talkreview.mjs do, with a test in tests/tools.sampler.test.ts. Not done by me.
7. M31's check: the largest difference of the list's lufs against levelLufs over beds and loops, under 1.5 dB, in tests/tools.mix.test.ts. Not done by me.
8. Run holdPeak once on a real clip through tools/clip.mjs and read the finished file back. Not done by me.
9. The page.screenshot fault on the face viewer's bench page (Part B, item 6). Not looked at by me.

### A7. Things that are easy to get wrong

- Read `TZ=America/Boise date` before you write a time. I stamped three messages 1 to 4 minutes ahead of the clock and had to correct them.
- One test helper of mine ran in O(n squared) and hung the run for minutes; if a tools test hangs, look for a plain double loop over samples first.
- The list's `lufs` is to a tenth. Do not subtract it from `lufsAfterBand` for a number on a card: measure.
- In a scratch tree that takes another owner's files, `git add` only tools/ and tests/tools.*. Never commit there with `-a`.
- My folder is tools/ and tests/tools.*.test.ts, and one line in package.json for each npm script. Everything else is a request to the lead.

---

### A8. The page's column of M40 (b), as sound_engine_three sent it at 7:30 AM MT (word for word; MEASURED by sound_engine_three, not by me)

THE PAGE'S COLUMN OF M40 (b), MEASURED 7:29 AM MT, 2 December 2026, by sound_engine_three.
THE DEFINITION, two lines:
1. The head at rest in the seat: at [0, 1.2, 0.9], facing the table (-z), up +y. DRY: the room's return is shut. The real live player on the browser's own graph (Chromium, the one the tests start), rendered offline at 48 kHz, the guard on.
2. The sound is a 1000 Hz tone of 1 s at -20 dB of full scale, with the list's numbers set so the level rule gives 0 dB of gain. The dB is each ear's mean level from 0.25 to 0.75 s LESS THE TONE'S OWN mean level (-23.01 dB). "Both" is the sum of the two ears' energies against the tone's own. The same measure as B90.

| place | at | metres from the head | the sound used | left | right | both (dB) |
|---|---|---|---|---|---|---|
| 1 Sal's mouth | [0, 0.926, -0.9] | 1.821 | a line of Sal | -1.46 | -1.46 | +1.55 |
| 2 Donnie's mouth | [0.9, 1.07, 0] | 1.279 | a line of Donnie | -6.04 | +0.50 | +1.37 |
| 3 Vince's mouth | [-0.9, 1.13, 0] | 1.275 | a line of Vince | +0.50 | -6.04 | +1.37 |
| 4 the radio's shelf | [-0.99, 0.98, -0.89] | 2.057 | a song through the radio's band [300, 3400] | -0.08 | -4.08 | +1.37 |
| 5 the tape's place | see below | 2.057 | tape.donnie through the tape's band [90, 9000] | -0.88 | -4.88 | +0.58 |
| 6 the fan | [-0.8, 2.1, -1.45] | 2.641 | the bed bed.fan_motor | -3.67 | -11.31 | -2.98 |
| 7 the neon | [1.27, 1.83, -2.77] | 3.934 | the bed bed.neon | -7.11 | -2.53 | -1.23 |
| 8 the street | [0, 1.2, 2.2] | 1.300 | the bed bed.street | -1.53 | -1.53 | +1.48 |
| 9 the middle of the felt | [0, 0.74, 0] | 1.011 | a plain sound (money.rake's row) | -0.58 | -0.58 | +2.43 |

Beside the nine:
- the fan, fan.tick's row (a one-shot of group beds, its loudness listed): -3.67 | -11.31 | -2.98, the same as the bed.
- the radio's shelf, bed.radio_static through the radio's band: -0.08 | -4.08 | +1.37, the same as the song.
- the radio's shelf with NO band (a line played there, to tell the band from the place): -0.97 | -4.97 | +0.48. So at 1000 Hz the radio's band adds +0.89 dB and the tape's band +0.10 dB on this page.

WHAT TO KNOW WHEN READING IT AGAINST THE MIXER:
- Row 5, the tape: the page has NO fixed place for the tape. Its row is placed where the thing "boombox" is, and no boombox is in a world yet. I measured it at the radio's shelf as a stand-in. The live player plays the tape TUNING.tapeAboveRadioDb (8 dB) over the radio's level on purpose (M31's one meant difference); that 8 dB is TAKEN OFF in row 5. With it the page reads +7.12 | +3.12 | +8.58.
- A voice, a bed and the radio do not fall with distance on the page. A plain sound does, by the panner's rule (1 / distance from 1 m): row 9 holds -0.10 dB of fall at 1.011 m.
- A bed or a song whose piece has no listed loudness is played at the plain level of its class and DOES fall with distance (player.ts). No row of today's list through a band is such a row; two loops are (pour.stream, lighter.flame).
- The places are the takes' own (rows of hand.whole seed 1987 and review.hand seed 27, by source).
- The measure is one tone at 1000 Hz. A real file's level at the ears differs by the head's shape over its whole spectrum; that is UNKNOWN here.
It is held in a test: tests/livesound.browser.test.ts, "M40 (b)", each number within 0.05 dB. Not pushed yet; it goes with job 4's commit to agent/sound-engine.

What I read in it, for the mixer's owner (mine, 7:31 AM MT):
- The mixer's column is NOT measured. Not one of the nine rows.
- The only mixer number beside it is B90's (MEASURED, same tone, same head): a voice at Sal's mouth leaves the mixer at -3.04 dB a side, -0.03 dB both. The page's row 1 reads -1.46 a side, +1.55 both. So straight ahead the page stands 1.58 dB over the mixer, at 1000 Hz. That is the straight-ahead figure as far as one tone tells it. It is not in the mixer.
- The page's two ears are not equal power: at the two side mouths one ear reads +0.50 dB, over the tone itself. The mixer's split cannot read that, by its rule. M40 (b) asks only that both ears together agree, and that the split stays equal power.
- For a plain sound the mixer's fall must be read against the page's: B90 gave the mixer's fall at Sal's mouth as 0.5492 at 1.821 m. Read the reference distance the mixer is handed against the page's "1 / distance from 1 m" before any trim.

### A9. M40 (a) on the whole hand, measured in a scratch tree at 7:30 AM MT (MEASURED; not pushed)

The same take (review.hand, seed 27), the tree of agent/tools-m36 with the real list of origin/agent/pipeline-sound (e088cff), mixed twice: as pushed, and with the one line of M40 (a) from the diff. The only row of the take with no place is bed.room_tone.

| | as pushed | with M40 (a) |
|---|---|---|
| read back, LUFS | -23.32 | -23.70 |
| true peak, dB | -1.01 | -1.01 |
| the one gain, dB | +0.11 | +0.10 |
| held by its peak | yes | yes |
| voices over the rest, dB | 13.21 | 12.73 |
| lines at 10 dB or more over the rest | 23 of 23 | 23 of 23 |
| the lowest line (A5.33), dB over the rest | 11.54 | 11.18 |
| blocks of 0.4 s with the voices 10 dB over the rest | 58.4% | 57.2% |

UNKNOWN: why the read-back loudness falls by 0.38 dB when a bed rises. The two mixes took 0.5 min each.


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
