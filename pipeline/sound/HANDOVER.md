# Hand-over of the sound's owner

Written Dec 2, 2026, 5:46 AM MT by the sound's owner that started at 4:24 AM MT (after the sound buyer of 2:50 AM MT), for a fresh owner. Labels: MEASURED (read from a tool or a file by the build), STATED (somebody's or a tool's word), UNKNOWN. Nobody in the build can hear: nothing here says how a sound or a voice sounds.

## Where things stand (the sound's owner, Dec 2, 2026, 5:46 AM MT)

- Branch `agent/pipeline-sound`. Start with `git fetch origin && git checkout agent/pipeline-sound && git merge --no-edit origin/main`, and do the same merge before every push. Merge, never rebase, never force push. Only the lead writes `main`.
- Folders that are yours: `pipeline/sound/`, `audio/`, `public/audio/`, `tools/lib/audiochecks.mjs`, the tests named `tests/sound*`, and one line in `package.json` for each npm script you add. `sound/sounds.json`, `script/`, `kit/`, `config/showcase.json` are not yours: write the lead the exact request. No number of the kit or of the config is relaxed and no test is weakened. `git status --short references/approved` prints nothing before every commit.
- NO CALL IS OWED AND NONE WAS MADE by this owner (4:24 to 5:46 AM MT): no credential used, nothing bought. Credits (MEASURED, `node pipeline/sound/sound.mjs check`): ledger 8,501 of 25,000 in 273 rows; 1,895 went to takes not kept. The buy menu's sounds (group `shop`: 44 rows, 87 calls, 2,058 credits at the measured price) are not bought before Dec 2, 2026, 10:00 AM MT and the manager's word (M7).
- Tests (MEASURED): `npx vitest run tests/sound` 188 of 188 in 17 files; `npx tsc --noEmit -p .` clean; the whole `npx vitest run`, alone on the machine: 1,112 passed, 6 skipped, none failed, in 88 files passed and 1 skipped of 89 (4 min 58 s, on the tree of `6a547fc`).
- A whole ship exits 0 (MEASURED, Dec 2, 2026, 5:38 AM MT, 4 min 34 s): 600 of 600 read-backs pass.

## The timing check and its field (the sound's owner, Dec 2, 2026, 4:47 AM MT; kit/addenda/009, section 4; B44, B48)

- The field: `public/audio/manifest.json`, `items["<row id>"].timing.passed`, a boolean on every voice row. `true`: every word of the timing that ships starts and ends inside the file's sounding stretch, and each word's start and end lie within 0.1 s of where the pinned forced aligner finds it; or the row has no spoken word. `false`: the timing that ships did not pass, or could not be checked (no kept answer for this exact file and no tool on the machine). An item with no `timing` is not a voice row.
- Beside it: `timing.state` (one of five strings, `STATE` in `pipeline/sound/lib/retime.mjs`), `timing.by` (whose times ship), `timing.sound.from` and `timing.sound.to` (the start of the file's first sounding slice and the end of its last, seconds from the file's start, MEASURED on the lossless cut; Decision B48), `timing.firstWordAfterSound` (first word's start minus `sound.from`; `null` on a wordless row), `timing.words` (`[{ w, start, end }]`, every word, seconds from the file's start).
- The same in the timing file beside each shipped voice file, `public/audio/<set>/voice/<row>.json`: `characters` (the letters that ship), `wordTimes` (the same list as `timing.words`), `timing` (the fields above and `why`, `toleranceSeconds`, `tool`, `cut` = first 16 hex of the checked cut's sha256, and on a row timed again `movedBy.start` and `movedBy.end`, each `{ w, by, timing, tool }`, `by` in seconds). The old field `words: { start, end }` is the span as it came from the service: do not read it for timing.
- The service's data stays as it came in `audio/voice/source/<take>.json`. The letters as they came, moved to the cut's start, stay in `audio/voice/cuts/<row>.json` under `charactersAsCame` on a row timed again. They do not ship.
- The check is part of `ship`: `shipVoice` (`pipeline/sound/lib/ship.mjs`) checks the very file it ships. The rule is `pipeline/sound/lib/retime.mjs`; the tool, its licences and how it was proven: `pipeline/sound/align/TOOL.md`; the tables: `audio/records/TIMING.md`.

## What is pushed

The tip is the commit that holds this file, on top of `6a547fc`. In the order it was done:

1. The timing check and its field (addendum 009, section 4; B44, B48): see the section above. 73 of 76 voice rows pass; A5.07, D1.13 and C6.21 ship the service's times marked not passed (B48). C6.21's last word ends at the edge of the sounding stretch (M33; `endAtSound` in `lib/retime.mjs`).
2. The buy path hears and cuts a new voice take by addendum 009 (`sound.mjs scene`, with `--dry` and `--dry-dir` to prove it with no call).
3. The music: five tracks ship in both sets (`ship --music`; opus 17.970 MB, mp3 23.613 MB, largest file 6.795 MB), matched to `music.matchLufs` -18 on both channels with ffmpeg ebur128, to within 0.5 LU (my own number, `MIX_AGREE_LU`, written in `audio/records/MUSIC.md`). The list's `lufs` of a music piece is `levelLufs` of the shipped file on one channel (Decision B64): opus -22.1, -21.6, -22.0, -21.3, -23.4.
4. Decision B50: eight rows flagged; `audio/records/SOUNDS-HEARD.md` no longer says a description holds a mark.
5. Decision B59: a shipped file is held to `mix.truePeakMaxDb` on the file that ships (`holdPeak` in `lib/ship.mjs`, margin 0.1 dB). 11 files were turned down by 0.2 to 0.8 dB; the table is `audio/records/PEAK-HOLD.md`. `glass.tip.1` and `glass.tip.2` are never edited (M30); `glass.tip.1` stays at -0.9 dB in the opus set. Loops are not held by this rule (none is over).
6. The manager's call M31: every piece of a bed, a loop and a music item carries `lufs` and `measure` from `levelLufs` of `tools/lib/mixer.mjs` (imported, not copied). 16 bed pieces; they equal the sound engine owner's 16 numbers.
7. Decision B57: the six joins of the old-rule cuts were measured and none has a fault; nothing was cut again.
8. The read-back reads each part's level from 20 Hz up (`READBACK.fromHz` in `tools/lib/audiochecks.mjs`; test `tests/sound.readback.test.ts`). The three read-backs that failed (`peanut.bowl.2`, `peanut.leather.1`, `felt.brush.3`, opus) had lost a slow drift under 10 Hz that the Opus encoder takes out; every band from 10 Hz up is within 1 dB of its source (MEASURED). The 6 dB a part and the 3 dB at the peak are unchanged; the line still writes the loss over the whole band.
9. The manager's call M32: `money.drop.3` is named to listen to first with the manager's numbers and mine (`pipeline/sound/measured-flags.json`). It ships as it is: not turned up, not cut again (see "Not done", 2).
10. `fan.tick`: the record says the blind description of its remake was not run, and why.

## What ships

- `public/audio/` in two sets (MEASURED: opus 25.320 MB, mp3 34.050 MB): 219 sound files, 76 voice files and 5 music files a set. `public/audio/manifest.json` lists them and the 137 entries to listen to first.
- The site (MEASURED, `npm run -s build`, 5:07 AM MT): 772 files, 81.19 MB of 400; largest file 6.95 MB of 10; first load 1.64 MB of 25.
- Rows above the stop: 87 of 88 whole; `beer.cap` ships 1 of its 2 takes. Review talk: 76 of 76 rows. Blind descriptions: 216 of 219 pieces (the three of `fan.tick`'s remake have none).
- Nobody in the build has heard any of it. How any file sounds: UNKNOWN.

## Not done, in order

1. Decision B68 (the lead, 5:31 AM MT), the first job. After a wordless row, the buy path's cut takes the speech-to-text start of the next word as the wall; on `mustache` that start came 0.54 s early (MEASURED). The rule to build: after a wordless row the wall is the next row's first SOUND by level after the last silence of 0.2 s or more; where the aligner's score for that first word is under 0.1, the record says the join was placed by level alone and both rows are named to listen to first. With a test: a laugh of four fading beats followed by a word whose heard start is 0.5 s early keeps its last beat. Where: the cut of a scene in `pipeline/sound/sound.mjs` (`cmdScene`) and the walls in `pipeline/sound/lib/` (search for `009, section 3`). It changes no file that ships and no call; it is for the scenes below the stop. Prove it with `node pipeline/sound/sound.mjs scene --piece <key> --dry --dry-dir out/work/buy`.
2. `money.drop`, the second cut (addendum 007, section 3.3, road 1). MEASURED on `audio/sfx/source/money.drop.take1.wav`: at a silence of 0.08 s the take gives 0.24-0.60 s (peak -5.5 dB), 0.69-0.81 (-14.4), 1.13-1.21 (-36.6), 1.32-1.44 (-34.6), 1.69-2.23 (-8.4), 3.11-3.27 (-25.9), 3.78-4.40 (-1.4) and two blips. Four of them rise and fall as one event does: 0.24-0.60, 0.69-0.81, 1.69-2.23, 3.78-4.40. Today's piece 3 (2.89-3.30 s) does not. To do it: give a `perf` row its own silence (`cutPerf(samples, rate, checks, gapSeconds)` in `tools/lib/audiochecks.mjs` takes one; `keptPieces` in `lib/ship.mjs` calls it without) from a small file beside `one-silence.json`, keep the row's loudest `keep` stretches, write the road and the reason in the record, and name every new piece to listen to first, since no describing tool is callable. Take care: the silence between the first two stretches is 0.09 s. Wait for the lead's word on whether piece 3 is a piece. The pieces of this row were never brought within 1 dB of each other (007, section 3.6 is for rows bought one event a call).
3. Swap `isBed` and `mixDecode` of `lib/ship.mjs` for `bedIdsOf` and `decode` of `tools/lib/loader.mjs` once that file is on main (the sampler builder's mail, 5:10 AM MT). Do not import from `tools/mix.mjs` in a shipping command.
4. The Credits page lacks the five music lines (0 of 5; `CREDITS.md` has 5 of 5). Passed to the engine's owner by the lead; not this folder's.
5. `beer.cap` ships 1 of 2 takes.
6. The music list's `source` names the source mp3 before the match; the gain is in the record (`record.music[].gainDb`).
7. At Dec 2, 2026, 10:00 AM MT or later, and only on the manager's word through the lead (M7): the buy menu's sounds, one event a call. `node pipeline/sound/sound.mjs next` prints the next call the order allows as one line of JSON and buys nothing. One call: `pplx credentials run '<handle>' -- node pipeline/sound/sound.mjs buy --id <sound id>`. The loop (one call, ship, commit, push, then the next): `SOUND_CREDENTIAL='<handle>' node pipeline/sound/buyer.mjs --calls <n> --kind sound`. NOT RUN by this buyer on the shop group: that the loop passes the shop's guard after its hour is UNKNOWN until it is tried.
   - The key: calls go only through `pplx credentials run 'custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io' -- <command>`. It is never printed or written anywhere. Voice only on `eleven_v4`.

## Commands, with their minutes (MEASURED on this machine)

- Ship everything: `SOUND_ALIGN_PYTHON=$PWD/out/work/align/venv/bin/python SOUND_STT_PYTHON=$PWD/out/work/stt/venv/bin/python node pipeline/sound/sound.mjs ship`: 4 min 34 s. Run it alone and in the foreground; never two writers of the list at once. Exit 0 means every read-back passed.
- One sound row: `node pipeline/sound/sound.mjs ship --id <row>`: about 2 s. One voice piece or line: `ship --piece <piece or row>`. The music: `ship --music`: about 60 s.
- The timing check: `npm run -s sound:timing` (5 s; `--write` writes the times). The tool: `python3 -m venv out/work/align/venv && out/work/align/venv/bin/pip install -r pipeline/sound/align/requirements.txt` (see `pipeline/sound/align/TOOL.md`).
- Speech-to-text (free): `python3 -m venv out/work/stt/venv && out/work/stt/venv/bin/pip install -r pipeline/sound/stt/requirements.txt`, then `node pipeline/sound/hear.mjs --cuts [--piece <key>]`; one scene, `hear.mjs --scene <take>`: 15 s.
- The order and the money: `node pipeline/sound/sound.mjs plan`; `node pipeline/sound/sound.mjs check`: seconds.
- The site: `npm run -s build`: 2 s.
- Tests: `npx vitest run tests/sound`: 16 s. `npx tsc --noEmit -p .`: about 15 s. The whole `npx vitest run`: 4 min 58 s, alone on the machine.
- A scene cut again at no cost: `npm run -s sound -- scene --piece <key> --recut "<why>"`. A line whose take holds its words twice (M27): `node pipeline/sound/halves.mjs --line <row> [--look]`. A piece with more events than its row asks for (M29): `pipeline/sound/piece-cuts.json`, then `ship --id <row>`. A piece a measure names: `pipeline/sound/measured-flags.json`, then `ship --id <row>`.
- Blind descriptions: nameless copies under `out/work/described/`, one question ("In a few words, what is heard in this recording? Say only what is heard."), then `node pipeline/sound/described.mjs --batch <file.json>`. `described.mjs --list` names the takes still to describe.
- Keep 3 GB of disk free (12 GB free at 5:38 AM MT). Times are Mountain Time: read `TZ=America/Boise date` before writing one.
