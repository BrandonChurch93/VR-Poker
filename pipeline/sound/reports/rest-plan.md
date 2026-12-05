# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 3:42:47 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 7ab513042ebd1145): 184 voice rows and 4 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 0 of them with a voice already.
- The price: 0.4397 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 146 kept voice calls of the ledger whose take's record holds the texts sent (11672 characters sent, 5422 of them outside square brackets, 5132 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.455 on every call, while the share of a call's characters that lie outside the brackets runs from 14 to 74 in 100; the charge over the characters outside the brackets alone runs from 0.596 to 3.250. On 146 of the 146 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

469 rows: 414 lines, 47 wordless sounds and 8 cues. 13481 characters spoken, 25490 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **11208 credits** at the ledger's price. The ledger stands at 13591 of 25000: 11409 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 203 | 183 | 17 | 3 | 7037 | 12562 | 5524 |
| Vince | 126 | 110 | 14 | 2 | 1818 | 4548 | 2000 |
| Donnie | 140 | 121 | 16 | 3 | 4626 | 8380 | 3685 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 52 | 52 | 0 | 0 | 1456 | 2665 | 1172 |
| B | 59 | 57 | 0 | 2 | 1982 | 3384 | 1488 |
| C | 68 | 66 | 0 | 2 | 1852 | 3428 | 1508 |
| D | 98 | 95 | 1 | 2 | 2476 | 5049 | 2220 |
| E | 44 | 44 | 0 | 0 | 1678 | 2759 | 1214 |
| F | 46 | 0 | 46 | 0 | 0 | 1831 | 806 |
| G | 77 | 75 | 0 | 2 | 3033 | 4794 | 2108 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 31 | 31 | 0 | 0 | 941 | 1702 | 749 |
| Sal B | 29 | 28 | 0 | 1 | 1151 | 1923 | 846 |
| Sal C | 28 | 28 | 0 | 0 | 907 | 1577 | 694 |
| Sal D | 32 | 30 | 1 | 1 | 885 | 1798 | 791 |
| Sal E | 23 | 23 | 0 | 0 | 1053 | 1616 | 711 |
| Sal F | 16 | 0 | 16 | 0 | 0 | 726 | 320 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1107 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 11 | 11 | 0 | 0 | 151 | 356 | 157 |
| Vince B | 16 | 16 | 0 | 0 | 418 | 721 | 318 |
| Vince C | 19 | 18 | 0 | 1 | 300 | 678 | 299 |
| Vince D | 34 | 34 | 0 | 0 | 487 | 1321 | 581 |
| Vince E | 8 | 8 | 0 | 0 | 117 | 296 | 131 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 420 | 185 |
| Vince G | 17 | 16 | 0 | 1 | 235 | 537 | 237 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 10 | 10 | 0 | 0 | 364 | 607 | 267 |
| Donnie B | 14 | 13 | 0 | 1 | 413 | 740 | 326 |
| Donnie C | 21 | 20 | 0 | 1 | 645 | 1173 | 516 |
| Donnie D | 32 | 31 | 0 | 1 | 1104 | 1930 | 849 |
| Donnie E | 13 | 13 | 0 | 0 | 508 | 847 | 373 |
| Donnie F | 16 | 0 | 16 | 0 | 0 | 685 | 302 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 766 |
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

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 318 units: 59 scenes and 259 lines alone, **11389 credits** for all of them. 1 rows that have a voice are sent again inside 1 of those scenes (19 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 0 units.

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 59 of 469, 1192 credits counted alone.

## The order, and what the ceiling buys

The order: a unit stands at the place of its most played row without a voice, by that row's plays in a night for each credit of that row alone; the most first. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 188 | | 78.1 in 100 | 82.2 in 100 | 68.7 in 100 |
| after the first 1500 credits | 45 | 70 | 1500 | 87.5 in 100 | 91.9 in 100 | 78.1 in 100 |
| after the ceiling of 7500 | 194 | 320 | 7497 | 99.9 in 100 | 99.9 in 100 | 96.6 in 100 |
| every unit bought | 318 | 469 | 11389 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Inside the ceiling: 41 scenes and 153 lines alone; 31 units hold a row of the lead's shop list (35 of its 122 rows). Already charged to this job: 2422 credits. A unit that no night of the table speaks (46 units, 867 credits) is not bought inside a ceiling.

## The rows with no word that go first

The lead's mails B582 (1) and B591 (Dec 5, 2026): the rows with no word that a man's body laughs to are bought first, alone, on `eleven_v4`, Donnie's five, then Sal's five and Vince's one, each named listen-first, none called by a kind of sound in a report until Brandon has heard it. The joiner's table gives every one of them 0 plays (it counts spoken rows), so none of them moves a share below. The words each is sent as stand in `pipeline/sound/rest/first.json`; the script is not touched. A take that reads as separate bursts with pauses (a silence of 0.3 s or more between two bursts, as Vince's old cut has) misses a check and is not kept without its one second take.

| # | row | man | has its file | characters sent | credits planned | sent as |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.31 | Donnie | no | 54 | 24 | `[a quick giggle, light, it slips out of him] Hehehehe!` |
| 2 | F1.32 | Donnie | no | 56 | 25 | `[a big open laugh, loud, head thrown back] Hahahahahaha!` |
| 3 | F1.33 | Donnie | no | 87 | 39 | `[laughing so hard he cannot get a word out, breathless, cannot stop] Ahahahahahahahaha!` |
| 4 | F1.34 | Donnie | no | 72 | 32 | `[a nervous laugh, thin and too quick, he is hiding something] Ahehehehe.` |
| 5 | F1.35 | Donnie | no | 105 | 47 | `[laughing, he snorts through his nose in the middle of it and keeps laughing] Hahahaha [snorts] hahahaha!` |
| 6 | F1.01 | Sal | no | 56 | 25 | `[a short laugh through the nose, mouth shut, amused] Hm!` |
| 7 | F1.02 | Sal | no | 59 | 26 | `[a real laugh, warm and gravelly, from the chest] Hahahaha!` |
| 8 | F1.03 | Sal | no | 95 | 42 | `[a big wheezing laugh that turns into a smoker's cough] Hahahahahaha [wheezing] hahaha [coughs]` |
| 9 | F1.04 | Sal | no | 74 | 33 | `[laughing while he tries to talk, he gets no word out] Hahaha ah hahahaha!` |
| 10 | F1.05 | Sal | no | 69 | 31 | `[a low chuckle to himself, quiet, pleased, mouth nearly shut] Hehehe.` |
| 11 | F1.17 | Vince | no | 63 | 28 | `[one short breath out through the nose, amused, mouth shut] ...` |

All 11: 790 characters, **352 credits planned** (each call rounded up alone), inside the job's ceiling of 7500.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit at its place |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.31 | line | F1.31 | 54 | 24 | 0.000 | 0.0000 |
| 2 | F1.32 | line | F1.32 | 56 | 25 | 0.000 | 0.0000 |
| 3 | F1.33 | line | F1.33 | 87 | 39 | 0.000 | 0.0000 |
| 4 | F1.34 | line | F1.34 | 72 | 32 | 0.000 | 0.0000 |
| 5 | F1.35 | line | F1.35 | 105 | 47 | 0.000 | 0.0000 |
| 6 | F1.01 | line | F1.01 | 56 | 25 | 0.000 | 0.0000 |
| 7 | F1.02 | line | F1.02 | 59 | 26 | 0.000 | 0.0000 |
| 8 | F1.03 | line | F1.03 | 95 | 42 | 0.000 | 0.0000 |
| 9 | F1.04 | line | F1.04 | 74 | 33 | 0.000 | 0.0000 |
| 10 | F1.05 | line | F1.05 | 69 | 31 | 0.000 | 0.0000 |
| 11 | F1.17 | line | F1.17 | 63 | 28 | 0.000 | 0.0000 |
| 12 | A9.07 | line | A9.07 | 30 | 14 | 5.211 | 0.3722 |
| 13 | B1.04 | line | B1.04 | 38 | 17 | 4.967 | 0.2922 |
| 14 | A3.01 | line | A3.01 | 48 | 22 | 6.412 | 0.2914 |
| 15 | A8.03 | line | A8.03 | 46 | 21 | 5.381 | 0.2562 |
| 16 | A2.03 | line | A2.03 | 42 | 19 | 3.856 | 0.2029 |
| 17 | A6.18 | line | A6.18 | 17 | 8 | 0.603 | 0.0754 |
| 18 | A5.24 | line | A5.24 | 43 | 19 | 1.409 | 0.0742 |
| 19 | A10.30 | line | A10.30 | 25 | 11 | 0.371 | 0.0337 |
| 20 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 21 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 22 | rest.D2.m05 | scene of 12 | D2.97 D2.98 D2.99 D2.100 D2.101 D2.102 D2.103 D2.104 D2.105 D2.106 D2.107 D2.108 | 489 | 216 | 5.803 | 0.0271 |
| 23 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0270 |
| 24 | A5.32 | line | A5.32 | 62 | 28 | 0.743 | 0.0265 |
| 25 | rest.D1.m12 | scene of 4 | D1.124 D1.125 D1.126 D1.127 | 156 | 69 | 1.915 | 0.0265 |
| 26 | rest.D1.m13 | scene of 2 | D1.149 D1.150 | 81 | 36 | 1.117 | 0.0261 |
| 27 | A9.29 | line | A9.29 | 29 | 13 | 0.337 | 0.0260 |
| 28 | C11.06 | line | C11.06 | 28 | 13 | 0.331 | 0.0254 |
| 29 | C2.10 | line | C2.10 | 26 | 12 | 0.303 | 0.0253 |
| 30 | A11.07 | line | A11.07 | 46 | 21 | 0.529 | 0.0252 |
| 31 | B7.01 | line | B7.01 | 40 | 18 | 0.447 | 0.0249 |
| 32 | A10.13 | line | A10.13 | 73 | 33 | 0.811 | 0.0246 |
| 33 | A9.30 | line | A9.30 | 39 | 18 | 0.437 | 0.0243 |
| 34 | A9.01 | line | A9.01 | 60 | 27 | 0.652 | 0.0242 |
| 35 | A9.32 | line | A9.32 | 36 | 16 | 0.385 | 0.0241 |
| 36 | A9.05 | line | A9.05 | 64 | 29 | 0.698 | 0.0241 |
| 37 | B6.06 | line | B6.06 | 54 | 24 | 0.573 | 0.0239 |
| 38 | C11.01 | line | C11.01 | 30 | 14 | 0.333 | 0.0238 |
| 39 | rest.D1.m11 | scene of 3 | D1.105 D1.106 D1.107 | 127 | 56 | 1.243 | 0.0236 |
| 40 | A10.27 | line | A10.27 | 19 | 9 | 0.212 | 0.0235 |

