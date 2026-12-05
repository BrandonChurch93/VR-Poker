# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 12:38:40 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 4857d61c8aefd532): 72 voice rows and 4 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 0 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 40 kept voice calls of the ledger whose take's record holds the texts sent (6160 characters sent, 3017 of them outside square brackets, 2710 credits charged). The charge over the characters sent, tags and all, lies between 0.429 and 0.448 on every call, while the share of a call's characters that lie outside the brackets runs from 19 to 69 in 100; the charge over the characters outside the brackets alone runs from 0.638 to 2.250. On 40 of the 40 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

581 rows: 526 lines, 47 wordless sounds and 8 cues. 15528 characters spoken, 29667 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **13052 credits** at the ledger's price. The ledger stands at 11169 of 25000: 13831 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 262 | 242 | 17 | 3 | 8339 | 15086 | 6637 |
| Vince | 153 | 137 | 14 | 2 | 2087 | 5362 | 2359 |
| Donnie | 166 | 147 | 16 | 3 | 5102 | 9219 | 4056 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 129 | 129 | 0 | 0 | 2777 | 5711 | 2513 |
| B | 77 | 75 | 0 | 2 | 2380 | 4239 | 1865 |
| C | 68 | 66 | 0 | 2 | 1852 | 3428 | 1509 |
| D | 111 | 108 | 1 | 2 | 2718 | 5560 | 2447 |
| E | 48 | 48 | 0 | 0 | 1764 | 2932 | 1290 |
| F | 46 | 0 | 46 | 0 | 0 | 1423 | 627 |
| G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2110 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 696 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 71 | 71 | 0 | 0 | 1807 | 3497 | 1539 |
| Sal B | 42 | 41 | 0 | 1 | 1446 | 2549 | 1122 |
| Sal C | 28 | 28 | 0 | 0 | 907 | 1577 | 694 |
| Sal D | 37 | 35 | 1 | 1 | 982 | 1993 | 877 |
| Sal E | 24 | 24 | 0 | 0 | 1097 | 1685 | 742 |
| Sal F | 16 | 0 | 16 | 0 | 0 | 565 | 249 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1108 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 30 | 30 | 0 | 0 | 333 | 937 | 413 |
| Vince B | 19 | 19 | 0 | 0 | 459 | 840 | 370 |
| Vince C | 19 | 18 | 0 | 1 | 300 | 678 | 299 |
| Vince D | 37 | 37 | 0 | 0 | 515 | 1404 | 618 |
| Vince E | 10 | 10 | 0 | 0 | 135 | 353 | 156 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 17 | 16 | 0 | 1 | 235 | 537 | 237 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 28 | 28 | 0 | 0 | 637 | 1277 | 562 |
| Donnie B | 16 | 15 | 0 | 1 | 475 | 850 | 374 |
| Donnie C | 21 | 20 | 0 | 1 | 645 | 1173 | 517 |
| Donnie D | 37 | 36 | 0 | 1 | 1221 | 2163 | 952 |
| Donnie E | 14 | 14 | 0 | 0 | 532 | 894 | 394 |
| Donnie F | 16 | 0 | 16 | 0 | 0 | 464 | 205 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 766 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 658 | 290 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

122 rows without a voice: 120 lines and 2 cues. The 120 lines: 4556 characters spoken, 7252 with tags, **3191 credits**. With the 2 cues: 7330 characters sent, **3225 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 3 | 3 | 0 | 0 | 85 | 130 | 58 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 5 | 5 | 0 | 0 | 126 | 205 | 91 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 289 | 128 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 110 | 49 |
| part G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2110 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 696 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 412 units: 68 scenes and 344 lines alone, **13257 credits** for all of them. 0 rows that have a voice are sent again inside 0 of those scenes (0 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 0 units.

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 59 of 581, 1013 credits counted alone.

## The order, and what the ceiling buys

The order: a unit stands at the place of its most played row without a voice, by that row's plays in a night for each credit of that row alone; the most first. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 76 | | 19.9 in 100 | 21.4 in 100 | 18.9 in 100 |
| after the first 1500 credits | 85 | 90 | 1498 | 78.5 in 100 | 82.8 in 100 | 70.0 in 100 |
| after the ceiling of 7500 | 221 | 345 | 7491 | 99.0 in 100 | 98.5 in 100 | 93.4 in 100 |
| every unit bought | 412 | 581 | 13257 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Inside the ceiling: 40 scenes and 181 lines alone; 7 units hold a row of the lead's shop list (7 of its 122 rows). Already charged to this job: 0 credits. A unit that no night of the table speaks (57 units, 1040 credits) is not bought inside a ceiling.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit at its place |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A6.23 | line | A6.23 | 20 | 9 | 18.034 | 2.0038 |
| 2 | A6.29 | line | A6.29 | 25 | 11 | 16.909 | 1.5372 |
| 3 | A6.39 | line | A6.39 | 19 | 9 | 13.041 | 1.4490 |
| 4 | A6.08 | line | A6.08 | 21 | 10 | 12.596 | 1.2596 |
| 5 | A3.10 | line | A3.10 | 32 | 15 | 14.063 | 0.9375 |
| 6 | A5.15 | line | A5.15 | 21 | 10 | 7.390 | 0.7390 |
| 7 | A5.09 | line | A5.09 | 23 | 11 | 7.916 | 0.7196 |
| 8 | A5.05 | line | A5.05 | 43 | 19 | 12.855 | 0.6766 |
| 9 | B1.07 | line | B1.07 | 39 | 18 | 9.755 | 0.5419 |
| 10 | A6.64 | line | A6.64 | 19 | 9 | 4.801 | 0.5334 |
| 11 | A1.01 | line | A1.01 | 33 | 15 | 7.770 | 0.5180 |
| 12 | A7.05 | line | A7.05 | 37 | 17 | 8.027 | 0.4722 |
| 13 | B1.09 | line | B1.09 | 46 | 21 | 9.712 | 0.4625 |
| 14 | A9.11 | line | A9.11 | 30 | 14 | 6.050 | 0.4321 |
| 15 | A5.22 | line | A5.22 | 44 | 20 | 8.300 | 0.4150 |
| 16 | A5.28 | line | A5.28 | 47 | 21 | 8.609 | 0.4100 |
| 17 | A6.45 | line | A6.45 | 26 | 12 | 4.562 | 0.3801 |
| 18 | A3.02 | line | A3.02 | 37 | 17 | 6.438 | 0.3787 |
| 19 | A9.07 | line | A9.07 | 30 | 14 | 5.211 | 0.3722 |
| 20 | A9.09 | line | A9.09 | 28 | 13 | 4.666 | 0.3589 |
| 21 | B1.01 | line | B1.01 | 40 | 18 | 6.379 | 0.3544 |
| 22 | A5.13 | line | A5.13 | 19 | 9 | 3.162 | 0.3513 |
| 23 | A5.14 | line | A5.14 | 19 | 9 | 3.018 | 0.3353 |
| 24 | A6.70 | line | A6.70 | 23 | 11 | 3.481 | 0.3164 |
| 25 | B1.04 | line | B1.04 | 38 | 17 | 4.967 | 0.2922 |
| 26 | A3.01 | line | A3.01 | 48 | 22 | 6.412 | 0.2914 |
| 27 | B1.13 | line | B1.13 | 39 | 18 | 5.152 | 0.2862 |
| 28 | A8.03 | line | A8.03 | 46 | 21 | 5.381 | 0.2562 |
| 29 | A6.73 | line | A6.73 | 31 | 14 | 3.486 | 0.2490 |
| 30 | A7.06 | line | A7.06 | 38 | 17 | 3.564 | 0.2097 |
| 31 | A2.03 | line | A2.03 | 42 | 19 | 3.856 | 0.2029 |
| 32 | A6.54 | line | A6.54 | 36 | 16 | 3.008 | 0.1880 |
| 33 | A6.12 | line | A6.12 | 29 | 13 | 2.384 | 0.1834 |
| 34 | A4.03 | line | A4.03 | 38 | 17 | 2.983 | 0.1754 |
| 35 | A1.10 | line | A1.10 | 55 | 25 | 3.980 | 0.1592 |
| 36 | A5.08 | line | A5.08 | 21 | 10 | 1.518 | 0.1518 |
| 37 | rest.A13.m02 | scene of 4 | A13.01 A13.04 A13.06 A13.08 | 182 | 81 | 6.412 | 0.1457 |
| 38 | A7.12 | line | A7.12 | 19 | 9 | 1.263 | 0.1404 |
| 39 | A6.01 | line | A6.01 | 31 | 14 | 1.958 | 0.1398 |
| 40 | A9.17 | line | A9.17 | 30 | 14 | 1.886 | 0.1347 |

