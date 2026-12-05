# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 2:19:22 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 9306dc5b151a288d): 156 voice rows and 4 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 0 of them with a voice already.
- The price: 0.4396 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 126 kept voice calls of the ledger whose take's record holds the texts sent (9710 characters sent, 4470 of them outside square brackets, 4269 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.455 on every call, while the share of a call's characters that lie outside the brackets runs from 14 to 69 in 100; the charge over the characters outside the brackets alone runs from 0.638 to 3.250. On 126 of the 126 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

497 rows: 442 lines, 47 wordless sounds and 8 cues. 14191 characters spoken, 26451 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **11630 credits** at the ledger's price. The ledger stands at 12728 of 25000: 12272 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 215 | 195 | 17 | 3 | 7407 | 13059 | 5742 |
| Vince | 134 | 118 | 14 | 2 | 1928 | 4795 | 2109 |
| Donnie | 148 | 129 | 16 | 3 | 4856 | 8597 | 3780 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 63 | 63 | 0 | 0 | 1786 | 3284 | 1444 |
| B | 63 | 61 | 0 | 2 | 2093 | 3605 | 1585 |
| C | 68 | 66 | 0 | 2 | 1852 | 3428 | 1508 |
| D | 107 | 104 | 1 | 2 | 2659 | 5405 | 2377 |
| E | 48 | 48 | 0 | 0 | 1764 | 2932 | 1290 |
| F | 46 | 0 | 46 | 0 | 0 | 1423 | 626 |
| G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2108 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 36 | 36 | 0 | 0 | 1107 | 1994 | 877 |
| Sal B | 32 | 31 | 0 | 1 | 1243 | 2103 | 925 |
| Sal C | 28 | 28 | 0 | 0 | 907 | 1577 | 694 |
| Sal D | 35 | 33 | 1 | 1 | 953 | 1915 | 842 |
| Sal E | 24 | 24 | 0 | 0 | 1097 | 1685 | 741 |
| Sal F | 16 | 0 | 16 | 0 | 0 | 565 | 249 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1107 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 13 | 13 | 0 | 0 | 196 | 448 | 197 |
| Vince B | 17 | 17 | 0 | 0 | 437 | 762 | 336 |
| Vince C | 19 | 18 | 0 | 1 | 300 | 678 | 299 |
| Vince D | 37 | 37 | 0 | 0 | 515 | 1404 | 618 |
| Vince E | 10 | 10 | 0 | 0 | 135 | 353 | 156 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 17 | 16 | 0 | 1 | 235 | 537 | 237 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 14 | 14 | 0 | 0 | 483 | 842 | 371 |
| Donnie B | 14 | 13 | 0 | 1 | 413 | 740 | 326 |
| Donnie C | 21 | 20 | 0 | 1 | 645 | 1173 | 516 |
| Donnie D | 35 | 34 | 0 | 1 | 1191 | 2086 | 918 |
| Donnie E | 14 | 14 | 0 | 0 | 532 | 894 | 394 |
| Donnie F | 16 | 0 | 16 | 0 | 0 | 464 | 204 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 765 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 658 | 290 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

122 rows without a voice: 120 lines and 2 cues. The 120 lines: 4556 characters spoken, 7252 with tags, **3189 credits**. With the 2 cues: 7330 characters sent, **3223 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 3 | 3 | 0 | 0 | 85 | 130 | 58 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 5 | 5 | 0 | 0 | 126 | 205 | 91 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 289 | 128 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 110 | 49 |
| part G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2108 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 335 units: 64 scenes and 271 lines alone, **11801 credits** for all of them. 0 rows that have a voice are sent again inside 0 of those scenes (0 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 0 units.

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 59 of 497, 1013 credits counted alone.

## The order, and what the ceiling buys

The order: a unit stands at the place of its most played row without a voice, by that row's plays in a night for each credit of that row alone; the most first. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 160 | | 73.8 in 100 | 77.8 in 100 | 65.3 in 100 |
| after the first 1500 credits | 48 | 77 | 1495 | 86.5 in 100 | 90.8 in 100 | 77.2 in 100 |
| after the ceiling of 7500 | 191 | 326 | 7492 | 99.9 in 100 | 99.7 in 100 | 96.2 in 100 |
| every unit bought | 335 | 497 | 11801 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Inside the ceiling: 45 scenes and 146 lines alone; 27 units hold a row of the lead's shop list (31 of its 122 rows). Already charged to this job: 1559 credits. A unit that no night of the table speaks (57 units, 1040 credits) is not bought inside a ceiling.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit at its place |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A9.07 | line | A9.07 | 30 | 14 | 5.211 | 0.3722 |
| 2 | B1.04 | line | B1.04 | 38 | 17 | 4.967 | 0.2922 |
| 3 | A3.01 | line | A3.01 | 48 | 22 | 6.412 | 0.2914 |
| 4 | A8.03 | line | A8.03 | 46 | 21 | 5.381 | 0.2562 |
| 5 | A2.03 | line | A2.03 | 42 | 19 | 3.856 | 0.2029 |
| 6 | A6.12 | line | A6.12 | 29 | 13 | 2.384 | 0.1834 |
| 7 | A5.24 | line | A5.24 | 43 | 19 | 1.409 | 0.0742 |
| 8 | E4.08 | line | E4.08 | 27 | 12 | 0.719 | 0.0599 |
| 9 | D3.07 | line | D3.07 | 31 | 14 | 0.713 | 0.0510 |
| 10 | rest.D1.m07 | scene of 6 | D1.42 D1.43 D1.44 D1.45 D1.46 D1.47 | 199 | 88 | 2.751 | 0.0341 |
| 11 | A10.30 | line | A10.30 | 25 | 11 | 0.371 | 0.0337 |
| 12 | A9.24 | line | A9.24 | 71 | 32 | 1.073 | 0.0335 |
| 13 | A6.82 | line | A6.82 | 55 | 25 | 0.813 | 0.0325 |
| 14 | rest.A10.m03 | scene of 2 | A10.22 A10.22a | 95 | 42 | 1.867 | 0.0322 |
| 15 | rest.A13.m03 | scene of 2 | A13.08a A13.08b | 109 | 48 | 1.723 | 0.0319 |
| 16 | B6.04 | line | B6.04 | 40 | 18 | 0.571 | 0.0317 |
| 17 | A7.13 | line | A7.13 | 51 | 23 | 0.723 | 0.0314 |
| 18 | A12.04 | line | A12.04 | 30 | 14 | 0.433 | 0.0310 |
| 19 | A11.11 | line | A11.11 | 45 | 20 | 0.618 | 0.0309 |
| 20 | A1.06 | line | A1.06 | 74 | 33 | 0.997 | 0.0302 |
| 21 | rest.E4.m01 | scene of 3 | E4.04 E4.05 E4.06 | 146 | 65 | 2.706 | 0.0298 |
| 22 | B1.06 | line | B1.06 | 67 | 30 | 0.890 | 0.0297 |
| 23 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 24 | A6.33 | line | A6.33 | 77 | 34 | 0.998 | 0.0293 |
| 25 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 26 | B1.15 | line | B1.15 | 73 | 33 | 0.950 | 0.0288 |
| 27 | rest.D3.m06 | scene of 2 | D3.27 D3.30 | 126 | 56 | 0.801 | 0.0278 |
| 28 | rest.D2.m05 | scene of 12 | D2.97 D2.98 D2.99 D2.100 D2.101 D2.102 D2.103 D2.104 D2.105 D2.106 D2.107 D2.108 | 489 | 215 | 5.803 | 0.0271 |
| 29 | rest.B3.m02 | scene of 2 | B3.05 B3.07 | 123 | 55 | 2.000 | 0.0270 |
| 30 | A5.32 | line | A5.32 | 62 | 28 | 0.743 | 0.0265 |
| 31 | rest.D1.m12 | scene of 4 | D1.124 D1.125 D1.126 D1.127 | 156 | 69 | 1.915 | 0.0265 |
| 32 | rest.D1.m13 | scene of 2 | D1.149 D1.150 | 81 | 36 | 1.117 | 0.0261 |
| 33 | A9.29 | line | A9.29 | 29 | 13 | 0.337 | 0.0260 |
| 34 | C11.06 | line | C11.06 | 28 | 13 | 0.331 | 0.0254 |
| 35 | C2.10 | line | C2.10 | 26 | 12 | 0.303 | 0.0253 |
| 36 | A11.07 | line | A11.07 | 46 | 21 | 0.529 | 0.0252 |
| 37 | B7.01 | line | B7.01 | 40 | 18 | 0.447 | 0.0249 |
| 38 | A10.13 | line | A10.13 | 73 | 33 | 0.811 | 0.0246 |
| 39 | A9.30 | line | A9.30 | 39 | 18 | 0.437 | 0.0243 |
| 40 | A9.01 | line | A9.01 | 60 | 27 | 0.652 | 0.0242 |

