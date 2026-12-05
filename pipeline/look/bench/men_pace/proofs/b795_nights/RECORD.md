# B795 (2): where the page's night of seed 2 and the tests' night part

Written 8:35 AM MT, Dec 5, 2026. Made on commit `36895a99` with `git status --short` printing nothing (the probes ran from the git-ignored `out/work/probe/`; they are copied here with their import paths changed, not run again from here).

- `night_node.ts`: `npx tsx night_node.ts 2 <out.tsv> tests|late|list|list-nowords`
- `night_page.mjs`: `node night_page.mjs 2 <out.tsv>` (one browser)
- `rowfn.txt`: the row both write on every tick on which it changes (each man's action, variant and its first tick; the game's step number, happenings before, waiting since, over; what is pending; the tick's happenings, cut to 300 characters when compared).
- `*.log`: each run's last line. `first_parted.txt`: rows 96 to 100 of the three nights.

## MEASURED (night.first, seed 2, rough)

| Night | Rows | Over at tick |
|---|---|---|
| tests' (`startNight({ preset, seed, mode: "capture", autoplay: true })`) | 2,347 | 67,059 |
| the same with autoplay set after the start, as the page does | 2,347 | 67,059 (the same rows from row 2 on) |
| the page's | 2,381 | 70,768 |
| Node with `readTheList()` (src/sound/testing/listread.ts) before `startNight` | 2,381 | 70,768; 0 rows differ from the page's |
| the same, word times not handed to the captions | 2,381 | 70,768; 0 rows differ from the page's |

- THE FIRST TICK THEY PART: 4,780. The page's night says Sal's line E2.02 on tick 4,780 (the happening is in the row of tick 4,781); the tests' night says it on tick 4,781 (row of tick 4,782). Up to there the rows are the same, 97 of them. The line said before it on both is Donnie's A6.11 on tick 4,593.
- THE CAUSE: the page reads the sound's list before a night (`sound.prepareList()`), so 211 of 657 lines last their voice files' lengths; `startNight` in Node with no list read gives every line its silent length. This is the difference src/sound/testing/listread.ts names ("the list read" against "silent lengths").
- Ruled out: when autoplay is turned on (row 2 above); the word times (row 5); the page's built men and Sal's giver (the page's rows are Node's with the list read, and that Node night has neither).

## WHAT THIS MEANS FOR NUMBERS SENT BEFORE

- Every count sent from a Node probe or a whole-night test of the men so far (the 485 release marks, the 30 folds, the sips) is of SILENT LENGTHS nights. The two 3x stills of B775 (2)(b) are of the page's night.
- UNKNOWN: the lead's 70,593 for "the sound's list read". Here the list read ends on 70,768 with and without the word times.
