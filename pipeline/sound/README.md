# pipeline/sound

The buying, cutting, checking and shipping of every sound, voice line and music file of the game. The plan is `kit/12-SOUND.md` with its addenda; this folder follows it. The state of the work and the next steps are in `HANDOVER.md`. Nobody in the build has heard a sound: every record says what was measured.

## Commands (all at no cost but `buy`)

- `node pipeline/sound/sound.mjs plan` and `next`: what the list costs, what is spent (the ledger), what is next to buy.
- `node pipeline/sound/sound.mjs check`: the ledger adds up; credits to takes not kept.
- `node pipeline/sound/sound.mjs ship [--id <row>]`: cuts, levels, encodes and reads back what ships; writes `public/audio/manifest.json` and the records.
- `node pipeline/sound/sound.mjs events --id <row>`: counts the whole events of a row named in `whole-events.json` over its take and its one remake (Decision B82), and writes the count on the ledger rows. No call.
- `node pipeline/sound/second-cut.mjs --id <row> [--take <n>] [--remake]`: measures a take's stretches at shorter silences and the bumps inside each (addendum 007, section 3.3). No call; it changes no file that ships.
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

"A piece that plays through a band is levelled by its loudness after that band" (the manager, Dec 2, 2026, 6:44 AM MT). At ship, every piece that plays through a band gets `lufsAfterBand` in `public/audio/manifest.json`, beside `lufs`: `levelLufs` of the whole shipped file after `narrowBand`, one channel as the mix decodes it, to a hundredth. It is measured once and stored; nothing is measured when the game runs; no sound file is changed. The rows today: the four radio songs and `bed.radio_static` (the radio's band), `tape.donnie` (the tape's band). The numbers before and after: `audio/records/AFTER-BAND.md`, written at every ship. The test: `tests/sound.band.test.ts`.

## Files of rules read by the commands

- `whole-events.json`: rows whose pieces are counted as whole events, with the stretches measured not to be one (Decision B82).
- `measured-flags.json`: pieces flagged by a measure for the list to listen to first.
