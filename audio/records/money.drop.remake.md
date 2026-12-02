# money.drop: the one remake of take 1 (Decision B82)

Written Dec 2, 2026, 6:29 AM MT by the sound owner. Nobody in the build has heard this file. Every line is MEASURED (run here and read), STATED (a tool or a page says so) or UNKNOWN.

## The call

- STATED by the lead (B82, Dec 2, 2026, 6:12 AM MT): one call for `money.drop`, the row's own prompt and numbers, at most the row's 200 credits.
- MEASURED: one call, Dec 2, 2026, 6:22:53 AM MT, through the buying command and its order guard. Planned 56 credits, charged 55 (the API's character-cost header). The ledger went from 8,501 credits in 273 calls to 8,556 in 274. No second call was made.
- MEASURED: `audio/sfx/source/money.drop.take1.remake.wav`, 5.000 s, 48000 Hz, 2 channels, peak -3.4 dB, true peak -3.1 dB, -27.8 LUFS.
- MEASURED, the buying command's checks on the file alone: length passed, no clipping passed, not silent passed, separate pieces not passed (3 stretches at silences of 0.3 s or longer; the row keeps 4).

## The stretches (MEASURED: `node pipeline/sound/second-cut.mjs --id money.drop --remake`; numbers in `money.drop.remake.second-cut.json`)

At silences of 0.3, 0.25 and 0.2 s the file holds the same three stretches. None begins or ends with the file.

| Stretch | From, to (s) | Peak under the file's loudest stretch | Shape inside it |
| --- | --- | --- | --- |
| 1 | 0.09 to 1.28 | 0 dB | loudest hit at 0.13 s; 14 later bumps over 1.07 s, the first 0.18 s after and 11.8 dB under, one 0.51 s after and 14.0 dB under, the others 17 to 37 dB under |
| 2 | 1.61 to 2.56 | 1.5 dB | a part 20.4 dB under from 1.61 to 2.21 s, then the loudest hit at 2.42 s; no later bump |
| 3 | 3.39 to 4.48 | 5.5 dB | a part 14.5 dB under from 3.39 to 3.68 s, then the loudest hit at 4.31 s; one later bump 0.11 s after, 24.1 dB under |

## Later bumps, counted the same way in both files

MEASURED with the same script. A bump is a slice of 0.01 s that is the loudest between two dips at least 6 dB under it. Later bumps are those after the stretch's loudest hit; in brackets, dB under that hit. The 6 dB is a way to look, not a pass mark, and the kit gives no number for which bumps count.

| Stretch | Later bumps | Of them no more than 15 dB under the hit | No more than 12 dB under |
| --- | --- | --- | --- |
| Take 1, 0.24 to 0.81 s (ships as `money.drop.1`) | 3 (31.2, 8.9, 18.3) | 1 | 1 |
| Take 1, 1.13 to 2.23 s (ships as `money.drop.2`) | 3 (0.0 at 0.02 s after the hit, 10.2, 14.8) | 3 | 2 |
| Take 1, 3.78 to 4.56 s (ships as `money.drop.3`) | 7 (24.8, 10.7, 15.5, 34.1, 34.2, 27.0, 30.1) | 1 | 1 |
| Remake, stretch 1 | 14 (11.8, 17.4, 28.6, 27.6, 22.7, 25.2, 14.0, 23.5, 37.1, 33.3, 34.0, 32.4, 29.7, 29.8) | 2 | 1 |
| Remake, stretch 2 | 0 | 0 | 0 |
| Remake, stretch 3 | 1 (24.1) | 0 | 0 |

Corrected Dec 2, 2026, 6:39 AM MT. An earlier wording of this record, and the sound owner's message of 6:30 AM MT to the lead, said each whole event of take 1 holds one later bump. That was the count of the largest later bump only. The counts above are the measure. The lead's ruling B88, point 2 (6:36 AM MT: ship stretch 2, as the stretch nearest to the kept pieces by the count of later bumps) rests on the earlier wording. By the counts above stretch 2 is not the nearest by any of the three ways to count: with every bump counted stretch 3 is, with a floor of 15 or 12 dB stretch 1 is. The lead was told at 6:39 AM MT.

STATED by the lead, 6:41 AM MT: ruling B88, point 2, is withdrawn. No rule is written and no number is invented for it. Stretch 1 stays as `money.drop.4` by Decision B19 (the loudest), first on the list to listen to. Nothing changes in what ships.

## What ships, and why

- Take 1's three whole events stay as `money.drop.1`, `.2`, `.3`. The row's checks are pass or fail; no stretch of the remake beats one of them by a check, so none is swapped.
- The row lacked one. By Decision B19 the loudest whole stretch is kept: stretch 1 of the remake ships as `money.drop.4`. A stretch counts as whole only if it does not begin or end with the file and its peak lies no more than 15 dB under that file's loudest stretch (`WHOLE_EVENT_UNDER_LOUDEST_DB`: the build's number, not the kit's; the lead's ruling B88, point 1). All three stretches count by these measures.
- Stretches 2 and 3 are not shipped and stay in the source file. This take is kept (a file cut from it ships), so its 55 credits are not counted as credits to takes not kept.
- `money.drop.4` is on the list of things to listen to first.

## Described blind by a tool

STATED by a tool (`evaluate_audio`), Dec 2, 2026, 6:24 to 6:26 AM MT, on copies under `out/work/described/` whose names say nothing; three asks a stretch, nine asks in all. A model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."

- Stretch 1 (ships as `money.drop.4`): "A zipper being zipped."; "Typing on a computer keyboard."; "A zipper zipping."
- Stretch 2 (not shipped): "Stapling paper."; "Paper rustling and a stapler clicking."; "Paper tearing."
- Stretch 3 (not shipped): "Food being chopped."; "A knife chopping on a cutting board."; "Scissors cutting paper."

The row asks for: a banded stack of bills landing on other bills: a dull papery pat. It must not be: coins, chips clattering. No answer names coins or chips. Paper is named in 0 of 3 answers for stretch 1, 3 of 3 for stretch 2 and 1 of 3 for stretch 3. By `kit/addenda/009`, section 6, and the lead's answer of 6:12 AM MT, a description is evidence only; the choice of stretch 1 rests on Decision B19 (the loudest whole stretch), not on these texts.

## Open, for the lead and for Brandon

- UNKNOWN whether stretch 1 is heard as the same kind of event as take 1's three. MEASURED, it holds 14 later bumps where they hold 3, 3 and 7.
- Changing which stretch of the remake ships would cost nothing (the rule is `planWholeEvents` in `pipeline/sound/lib/events.mjs`, the loudest first, and one run of `sound.mjs ship --id money.drop`). It is not changed: no measure names another stretch, and a description may not decide (009, section 6).
- A third call for `money.drop` goes to the manager first (STATED by the lead, 6:36 AM MT); none is asked.
