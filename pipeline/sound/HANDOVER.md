# Hand-over of the sound buyer

Written Dec 2, 2026, 4:22 AM MT by the sound buyer that started at 2:50 AM MT, for a fresh owner. Labels: MEASURED (read from a tool or a file by the build), STATED (somebody's or a tool's word), UNKNOWN. Nobody in the build can hear: nothing here says how a sound or a voice sounds.

## Where things stand

- Branch `agent/pipeline-sound`. Start with `git fetch origin && git checkout agent/pipeline-sound && git merge --no-edit origin/main`, and do the same merge before every push. Merge, never rebase, never force push.
- Folders that are yours: `pipeline/sound/`, `audio/`, `public/audio/`, `tools/lib/audiochecks.mjs`, their tests (`tests/sound*.test.ts`), and the one key `elevenlabs.checks.sameWords` in `config/showcase.json` (Decision B39). `sound/sounds.json` is never edited. No number of the kit or of `elevenlabs.checks` is relaxed. `git status --short references/approved` prints nothing before every commit.
- Credits (MEASURED, `node pipeline/sound/sound.mjs check` and `plan`): ledger 8,501 of 25,000 in 273 calls; 1,895 went to takes not kept, in 28 ledger rows; projection 10,559; nothing held. The cap is a ceiling, not a target.
- NO CALL IS OWED. Every buy the manager and the lead answered for is made: the two `glass.tip` remakes (M28, B38) and A5.33's one remake (B39). No third buy of anything without the manager's answer. The buy menu's sounds (group shop, 87 calls, 2,058 credits at the measured price) are not bought before Dec 2, 2026, 10:00 AM MT; the guard is in `pipeline/sound/lib/plan.mjs` (`SHOP_NOT_BEFORE`) and is left alone.
- The key: calls go only through `pplx credentials run 'custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io' -- <command>`. It is never printed or written anywhere. Voice only on `eleven_v4`.
- Tests (MEASURED): the whole run 923 of 923 in 66 files (started on the tree of `2bfff23`); `tests/sound*` 127 of 127 in 12 files on `d2e875e`; `npx tsc --noEmit -p .` clean.

## What ships

- `public/audio/` in two sets (opus 7.3 MB, mp3 10.4 MB): 219 sound files and 76 voice files a set; `public/audio/manifest.json` lists them and the 106 entries to listen to first.
- Known and unchanged: a full `ship` ends with exit 5 because 3 of 588 read-backs do not pass (the quiet tails of `peanut.bowl.2` and `peanut.leather.1`, named to listen to first; Decision of the lead, 2:39 AM MT).
- Voice: every row of the review set ships. The five scenes `debt`, `pride`, `weather`, `peanut`, `head` ship from second cuts made at no cost by the scene's measured silences and the words heard (`kit/addenda/009`, section 3). A5.33 ships from its remake. A5.07 ships from the second stretch of its remake (M27). A5.16 ships from its first take (B30).
- Sounds: `glass.tip` ships its first takes (neither remake passed; all four files kept). `table.knock` pieces 2, 3, 4 ship cut to two knocks (M29). `beer.cap` take 1 ships (M26).

## The list to listen to first, in the order it ships

1. `beer.cap.1`: a first take that ships in place of a remake bought on a description alone (M26).
2. `glass.tip.1`, `glass.tip.2`: no remake passed, the row is back with the manager (M28); `liquid.thrown.1` (M28).
3. 20 pieces passed by a no-cost road or flagged by a measure, among them `table.knock.2`, `.3`, `.4` (M29) and the two read-back rows.
4. 3 where two of three blind descriptions name a `must_not`: `cards.pickup.2`, `cards.pickup.3`, `money.jacket.1`.
5. 6 voice rows heard with another word by the speech-to-text check, not failed: A1.02, A5.07 (cut at its silence), D1.82, D2.02, D2.04, D2.10.
6. 71 where the blind descriptions only miss the thing in `sounds_like`.
7. At the tail, A6.66 and A7.09: "ah" heard where the row asks for a wordless sound (B39).

## Not done, in order

1. M23, the second half (`kit/addenda/009`, section 4): time again, at no cost, the rows whose shipped timing data does not fit their file. MEASURED by `node pipeline/sound/timing.mjs` (it only measures; record `audio/records/TIMING.md`, data `audio/records/timing.json`): 29 of 76 shipped voice files carry a letter timed before the file's start or after its end (weather 9, pride 10, peanut 5, debt 3, head 2; worst D2.81, letters -0.88 to 0.40 s in a file of 1.24 s). Cause: the scenes are cut by the sound now and the service's letter times were only moved to the cut's start. By the 0.1 s tolerance against the speech-to-text word times, 34 more rows are outside it, but that tool often starts a file's first word at 0.000 s where the sound starts later, so its word times are too coarse to be the reference as they are: pick and pin a forced aligner first (the addendum leaves the tool to the Builder), then write the new `characters` into `audio/voice/cuts/<row>.json` (the service's data stays as it came in `audio/voice/source/<take>.json`), say so in the row's record, and ship each piece again: `node pipeline/sound/sound.mjs ship --piece <piece>` (`--id` ships sounds only). A row no tool can time within the tolerance is named for the manager with its numbers.
2. The speech-to-text check inside the buy path: `cmdScene` in `pipeline/sound/sound.mjs` still cuts a new take by the old placement and its record prints "Wrong words by a speech-to-text check: not run" (line 983); a sound's record prints "Blind description by a tool: not run" (line 469). After any new voice take: `node pipeline/sound/sound.mjs scene --piece <key> [--line <row>] --recut "<why>"` then `node pipeline/sound/hear.mjs --cuts --piece <key>`.
3. `audio/records/SOUNDS-HEARD.md`: its summary still says "the mark held (Decision B34)"; since addendum 009 a description fails no take. The words want changing in `pipeline/sound/described.mjs`.
4. At Dec 2, 2026, 10:00 AM MT or later, and only on the lead's word: the buy menu's sounds, one event a call. `node pipeline/sound/sound.mjs next` prints the next call the order allows as one line of JSON and buys nothing. One call: `pplx credentials run '<handle>' -- node pipeline/sound/sound.mjs buy --id <sound id>`. The loop (one call, ship, commit, push, then the next): `SOUND_CREDENTIAL='<handle>' node pipeline/sound/buyer.mjs --calls <n> --kind sound`. NOT RUN by this buyer on the shop group: that the loop passes the shop's guard after its hour is UNKNOWN until it is tried.

## Commands

- The order and the money: `node pipeline/sound/sound.mjs plan`; `node pipeline/sound/sound.mjs check`.
- Ship everything, detached: `(set -m; setsid nohup sh -c 'node pipeline/sound/sound.mjs ship; echo "EXIT $?"' > out/work/ship.log 2>&1 < /dev/null &)`; one sound row: `node pipeline/sound/sound.mjs ship --id <row>`; one voice piece or line: `node pipeline/sound/sound.mjs ship --piece <piece or row>`.
- Speech-to-text (free; needs the tool once): `python3 -m venv out/work/stt/venv && out/work/stt/venv/bin/pip install -r pipeline/sound/stt/requirements.txt`, then `node pipeline/sound/hear.mjs --cuts [--piece <key>]` (writes `audio/records/words-heard.json` and `WORDS-HEARD.md`). Keep 3 GB of disk free (14 GB free at 4:20 AM MT).
- A scene cut again at no cost: `npm run -s sound -- scene --piece <key> --recut "<why>"`.
- A line whose take holds its words twice (M27): `node pipeline/sound/halves.mjs --line <row> [--look]`.
- A piece with more events than its row asks for (M29): add it to `pipeline/sound/piece-cuts.json`, then `node pipeline/sound/sound.mjs ship --id <row>`.
- A remake the manager answered for (M28): `pipeline/sound/manager-answers.json`, `pipeline/sound/remake-words.json`, `node pipeline/sound/sound.mjs judge --id <row> [--print]`.
- Blind descriptions: nameless copies under `out/work/described/`, one question ("In a few words, what is heard in this recording? Say only what is heard."), then `node pipeline/sound/described.mjs --batch <file.json>`.
- The timing check (measures only): `node pipeline/sound/timing.mjs`.
- Tests: `npx vitest run tests/sound`; `npx tsc --noEmit -p .`; the whole run `npx vitest run` (about 4 minutes).
