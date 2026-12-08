# pipeline/sound

The buying, cutting, checking and shipping of every sound, voice line and music file of the game. The plan is `kit/12-SOUND.md` with its addenda; this folder follows it. The state of the work and the next steps are in `HANDOVER.md`. Nobody in the build has heard a sound: every record says what was measured.

## Commands (all at no cost but `buy`)

- `node pipeline/sound/sound.mjs plan` and `next`: what the list costs, what is spent (the ledger), what is next to buy.
- `node pipeline/sound/sound.mjs check`: the ledger adds up; credits to takes not kept.
- `node pipeline/sound/sound.mjs ship [--id <row>]`: cuts, levels, encodes and reads back what ships; writes `public/audio/manifest.json` and the records.
- `node pipeline/sound/sound.mjs events --id <row>`: counts the whole events of a row named in `whole-events.json` over its take and its one remake (Decision B82), and writes the count on the ledger rows. No call.
- `node pipeline/sound/second-cut.mjs --id <row> [--take <n>] [--remake]`: measures a take's stretches at shorter silences and the bumps inside each (addendum 007, section 3.3). No call; it changes no file that ships.
- `node pipeline/sound/sound.mjs roads --id <row> [--take <n>] [--remake] [--none "<why>" [--described "<words>"]]`: reads the roads at no cost of a `one` take (addendum 008, section 3.2; M44, M47): whole, own number, trimmed, held. Read alone it writes nothing. With `--none` it writes on the take's ledger note that no road passes, so the take's one remake comes due; it refuses where a road still stands by the measure. No call; it moves no money column and no file that ships.
- `node pipeline/sound/sound.mjs gate [--out <file>]`: the Phase 5 gate's table, counted from the lists, the ledger and the records; writes `audio/records/PHASE5-GATE.md` (or the file named by `--out`, which `tests/sound.gate.test.ts` uses so that a test never writes the record). No call.
- `node pipeline/sound/sound.mjs buy ...`: the only command that spends credits. Only on the lead's written word, through the saved credential, plan first.

## Numbers that are the build's, not the kit's

The kit gives no number for these. Each is logged where it lives. Never read one of them as a rule of the kit.

- `WHOLE_EVENT_UNDER_LOUDEST_DB` = 15 (`lib/events.mjs`): a stretch of a remake counts as a whole event only if it does not touch the file's ends and its peak lies no more than 15 dB under that file's loudest stretch. The build's, not the kit's (the lead's ruling B88, point 1, Dec 2, 2026, 6:36 AM MT). Why 15: MEASURED on `money.drop.take1.wav`, the three whole events peak 0, 4.1 and 7.0 dB under the take's peak and the stretch ruled not a piece 24.5 dB under.
- The 6 dB dip of `bumps` (`lib/secondcut.mjs`): a way to look at a stretch, not a pass mark. Nothing passes or fails on it.
- Where the aligner gives no score for the first word after a wordless row, the join counts as placed by level alone and both rows are named to listen to first (`lib/joins.mjs`; Decision B68; the lead's word of 6:36 AM MT).

## What is imported from `tools/`, and by whose word

Nothing of `tools/` is copied here, so the list and the offline mix cannot part. This folder imports:

- `levelLufs`, `RATE` (`tools/lib/mixer.mjs`) and `bedIdsOf`, `decode` (`tools/lib/loader.mjs`): the list's `lufs` of a bed and of a music piece (the manager's call M31, Decisions B60 and B64).
- `narrowBand` (`tools/lib/mixer.mjs`), the mixer's own band function: importing that one function into `pipeline/sound` is allowed by the lead's word (Dec 2, 2026, 6:47 AM MT), for the manager's call M39.
- `speakerBand` (`tools/mix.mjs`): which row takes which band, with the game's own numbers (`TUNING.radioBandHz`, `TUNING.tapeBandHz` of `src/sound/tuning.ts`). Allowed by the lead's word (Dec 2, 2026, 6:59 AM MT): "one rule in one place is the point of M39." An older note of this folder said not to import from `tools/mix.mjs` in a shipping command (the sampler builder's mail, Dec 2, 2026, 5:10 AM MT; its reason is UNKNOWN here). The lead's later word stands over it. MEASURED: the import adds 0.3 s to a command's start, and `ship`, `ship --music` and `ship --id` exit 0 with it. If it is ever to go, it is one line (`bandOf` in `lib/ship.mjs`).

## The loudness after the band (M39)

"A piece that plays through a band is levelled by its loudness after that band" (the manager, Dec 2, 2026, 6:44 AM MT). At ship, every piece that plays through a band gets `lufsAfterBand` in `public/audio/manifest.json`, beside `lufs`: the mixer's own `lufsAfterBand` of `tools/lib/mixer.mjs` (`levelLufs` after `narrowBand`), called by `levelAfterBand` of `lib/ship.mjs` on the whole shipped file, one channel as the mix decodes it, to a hundredth. It is measured once and stored; nothing is measured when the game runs; no sound file is changed. The rows today: the four radio songs and `bed.radio_static` (the radio's band), `tape.donnie` (the tape's band). The numbers before and after: `audio/records/AFTER-BAND.md`, written at every ship. The test: `tests/sound.band.test.ts`.

## A row with no place (M42)

"For a row the page plays with no place and two channels (today `bed.room_tone`) the list's loudness is the two-channel one (BS.1770 over both channels). A placed row keeps the fold's number" (the manager, Dec 2, 2026, 7:53 AM MT). At ship, a bed that the page plays with no place and whose shipped file has two channels gets its `lufs` from `levelLufs` of `tools/lib/mixer.mjs` given both channels (`bothChannelsLevel` in `lib/ship.mjs`), to a tenth as every `lufs`. Every other row keeps the one-channel number. Which rows have no place is read from the game's own sound log: `lib/noplace.mjs` steps `src/sound/system.ts` for 3 ticks on an empty world (through `fromSrc` of `tools/lib/src.mjs`) and takes the rows with no `at`, the field `src/sound/player.ts` reads. Nothing of `src/` is copied or changed; a row the log does not show keeps its number. The record: `audio/records/NO-PLACE.md` (the log's rows; both numbers for each set). The piece says so in the list (the lead's ruling B115, 8:03 AM MT, on the tools' owner's request): `items[id].pieces[n].lufsChannels` is `2` and `foldLufs` is the one-channel number (the mean of the two channels, the number `lufs` had before), for a reader that plays or measures the row folded to the middle. A piece without `lufsChannels` carries the fold's number in `lufs` and has no `foldLufs`; a placed row carries what it did. The live player reads `lufs` and nothing else. The list's record has the same two fields on each set's file, with `lufsBothChannels` (to a hundredth) and `lufsOver` (words). The test: `tests/sound.noplace.test.ts`. MEASURED at ship, Dec 2, 2026, 8:00 AM MT, first set: `bed.room_tone` -40.4 before, -37.2 now (-37.23 over both channels). No sound file was changed and no call was made.

Such a row is also listed for its level ("his ear settles the levels at Review stop 2 as before, and it is listed for him", M42; the lead's word, Dec 2, 2026, 8:20 AM MT). It has one line of its own on the list of things to listen to first, at the head of the beds, under the order "a bed listed for its level". The line says in plain words what the list had (the one-channel number), what it has now (over both channels) and what the page then plays. The page's level is worked out from the list's own numbers and the kit's level for a bed, read from the game's config (`BED_LUFS` in `lib/noplace.mjs`); the two numbers somebody else measured on the page are in `PAGE_PLAYS_STATED` there and are labelled STATED in the line. The words are made by `levelListedWords` in `lib/ship.mjs` and kept on the row's entry of the record as `levelListed`. Whatever else named the row (a blind description, say) stays in the same line, behind the level. `sound/sounds.json` is not touched and no level is moved by it.

## The buy menu's rows on paper

`node pipeline/sound/shop-risk.mjs [--out <file>]` writes `audio/records/SHOP-RISK.md`: the 44 rows of the buy menu, the worse risk first, each beside the bought rows of its kind (how many calls, how many failed which check at first, which rows had a remake or a no-cost road) and the credits a remake would add. It makes no call and changes nothing in the list. The counts and the costs are MEASURED from the ledger, the records and the buyer's own plan. The columns "Risk" and "Why" are a reading of the row's words by the sound owner (`READING` in the script), by rules written in the record: not a measure. Run it again after any call, so the history holds the new rows; `tests/sound.shoprisk.test.ts` fails while the record is stale.

## Files of rules read by the commands

- `whole-events.json`: rows whose pieces are counted as whole events, with the stretches measured not to be one (Decision B82).
- `measured-flags.json`: pieces flagged by a measure for the list to listen to first.

## Two notes for whoever reads the records

- A music piece's `source` in `public/audio/manifest.json` (`record.music[]`) names the mp3 as it came, before the match to `music.matchLufs`. The gain that was laid on it is `record.music[].gainDb`; the numbers of the file that ships are under `record.music[].files`.
- The forced aligner's one-line install fails on a fresh machine; the steps that worked are in the comments of `pipeline/sound/align/requirements.txt`. Without the aligner and the speech-to-text tool on the machine, do not run the whole `ship`: it would mark the 76 voice rows' timing as not checked. `ship --id <row>` and `ship --music` do not need them.

## A find, not a row: a sound 0.3 m off one ear (the lead's B3702 (2))

Written Dec 8, 2026, 7:41 AM MT by the ninth owner. MEASURED with `node src/sound/testing/takepeak.mjs` on the shipped files; prints in `pipeline/sound/scratch/look/mend/b3654/prints-left03.txt`. The ship's line is `mix.truePeakMaxDb`, -1 dB, read on a file. The bar at the ear is the page's own limit of M41, -0.1 dB, not the ship's.

- `rocket.launch.1` and `rocket.skitter.1` started on the same tick at one place, the head 0.3 m away, the place straight off the LEFT ear: -0.98 dB true peak through the guard (1 hold, deepest 0.63 dB), -0.14 dB with no guard. Straight off the right ear: -3.09 dB, 0 holds. At 0.901 m, 0.5 m and 0.3 m on the line from the seat's eye to the rocket's place in the gag: -3.57 dB, 0 holds.
- `rocket.launch.1` alone off the left ear at 0.3 m: -0.94 dB with the guard, -0.09 dB without.
- Files shipped long before, alone at that same place: `camera.shot` -0.96 dB with the guard, +0.26 dB without; `glass.tip` -1.00 dB with, +1.06 dB without; `rocket.skitter` -2.16 dB; `beer.crate` -7.16 dB.
- All 26 runs of the tool ended with exit 0. With the guard on, no run read over -0.94 dB, under the page's limit of -0.1 dB. With no guard, two of the files shipped long before read over 0 dB (above).
- Nothing was changed for it: no level, place or guard setting moves without the lead's word (K1, B2991). How any of it is heard: UNKNOWN. Where a player's head is in the live game: UNKNOWN.
