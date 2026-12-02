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

## Files of rules read by the commands

- `whole-events.json`: rows whose pieces are counted as whole events, with the stretches measured not to be one (Decision B82).
- `measured-flags.json`: pieces flagged by a measure for the list to listen to first.
