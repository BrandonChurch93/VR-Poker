# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 10:01:13 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 07351567e181f7ca): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 65e12c43dd6bd2af): 384 voice rows and 6 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is NOT this tree's file (sha256 differs).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 5 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 267 kept voice calls of the ledger whose take's record holds the texts sent (23203 characters sent, 11404 of them outside square brackets, 10206 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.458 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.535 to 4.286. On 267 of the 267 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

267 rows: 222 lines, 39 wordless sounds and 6 cues. 8016 characters spoken, 14235 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **6262 credits** at the ledger's price. The ledger stands at 18665 of 25000: 6335 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 121 | 104 | 14 | 3 | 4321 | 7379 | 3246 |
| Vince | 71 | 56 | 14 | 1 | 1039 | 2388 | 1051 |
| Donnie | 75 | 62 | 11 | 2 | 2656 | 4468 | 1966 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 15 | 15 | 0 | 0 | 434 | 787 | 347 |
| B | 36 | 35 | 0 | 1 | 1377 | 2178 | 959 |
| C | 33 | 32 | 0 | 1 | 1039 | 1792 | 789 |
| D | 30 | 28 | 0 | 2 | 711 | 1393 | 613 |
| E | 14 | 14 | 0 | 0 | 435 | 785 | 346 |
| F | 39 | 0 | 39 | 0 | 0 | 1095 | 482 |
| G | 75 | 73 | 0 | 2 | 3016 | 4647 | 2045 |
| H | 25 | 25 | 0 | 0 | 1004 | 1558 | 686 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 11 | 11 | 0 | 0 | 333 | 599 | 264 |
| Sal B | 21 | 20 | 0 | 1 | 869 | 1379 | 607 |
| Sal C | 13 | 13 | 0 | 0 | 524 | 823 | 363 |
| Sal D | 12 | 11 | 0 | 1 | 265 | 562 | 248 |
| Sal E | 6 | 6 | 0 | 0 | 230 | 393 | 173 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2441 | 1074 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 693 | 305 |
| Vince A | 2 | 2 | 0 | 0 | 24 | 67 | 30 |
| Vince B | 10 | 10 | 0 | 0 | 303 | 470 | 207 |
| Vince C | 10 | 10 | 0 | 0 | 172 | 370 | 163 |
| Vince D | 9 | 9 | 0 | 0 | 149 | 328 | 145 |
| Vince E | 4 | 4 | 0 | 0 | 63 | 150 | 66 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 295 | 130 |
| Vince G | 15 | 14 | 0 | 1 | 218 | 489 | 216 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 2 | 2 | 0 | 0 | 77 | 121 | 54 |
| Donnie B | 5 | 5 | 0 | 0 | 205 | 329 | 145 |
| Donnie C | 10 | 9 | 0 | 1 | 343 | 599 | 264 |
| Donnie D | 9 | 8 | 0 | 1 | 297 | 503 | 222 |
| Donnie E | 4 | 4 | 0 | 0 | 142 | 242 | 107 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1717 | 756 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 646 | 285 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

117 rows without a voice: 115 lines and 2 cues. The 115 lines: 4474 characters spoken, 6944 with tags, **3055 credits**. With the 2 cues: 7022 characters sent, **3089 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 1 | 1 | 0 | 0 | 50 | 63 | 28 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 4 | 4 | 0 | 0 | 96 | 163 | 72 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 267 | 118 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 102 | 45 |
| part G | 75 | 73 | 0 | 2 | 3016 | 4647 | 2045 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1558 | 686 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 213 units: 34 scenes and 179 lines alone, **6754 credits** for all of them. 13 rows that have a voice are sent again inside 2 of those scenes (377 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 0 units.

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 267, 846 credits counted alone.

## The order, and what the ceiling buys

The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 390 | | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| the first takes still to come under the ceiling of 11800 (7496 charged so far) | 137 | 185 | 4295, ending at 11791 | 99.3 in 100 | 99.5 in 100 | 98.5 in 100 |
| first takes a night speaks that do not fit under the ceiling | 29 | 33 | 1097 | | | |
| bought once and not kept, its one second take ruled and still to come (inside the ceiling; the lead's mails B766, B777, B778): if every one passed | 0 | 0 | 0 | 97.9 in 100 | 97.5 in 100 | 90.6 in 100 |
| the first takes the ceiling buys once those second takes are bought first, as the buyer buys them (7496 charged + 0): F1.18, F1.19, F1.20, F1.22, F1.23, F1.24, F1.25, F1.26, F1.27, F1.29, B2.r01, D2.r02, C10.r01, rest.C15.m01, B9.01, rest.D1.m14, rest.D1.m03, B8.10, A9.36, rest.D1.m02, C1.01, C11.04, rest.D1.m05, B11.02, C4.03, rest.E5.m03, A9.25, rest.D1.m06, B5.09, A10.37, C1.07, C8.07, H1.05, C11.10, G3.10, C2.09, C14.07, G5.06, G3.05, A7.21, B7.03, rest.B12.m04, A10.35, C9.04, G4.09, rest.G4.m01, D5.05, B7.11, H1.02, C2.01, C9.01, G5.17, A10.23, B12.19, H1.11, C6.07, G4.20, H1.08, B12.22, B8.03, B8.11, H1.14, G3.15, B2.15, A8.12, E5.04, B9.05, B9.04, rest.G3.m02, E8.01, C10.01, rest.C10.m02, B9.07, B4.07, G4.15, rest.E5.m01, A3.13, rest.E8.m03, rest.G3.m17, A8.13, A6.16, rest.G4.m10, B5.02, C5.05, B7.16, G3.09, H1.09, G4.22, G3.11, B9.06, rest.G5.m11, C5.04, rest.E3.m01, D5.05a, rest.G4.m08, G1.02, G4.04, rest.G3.m18, C6.11, G4.08, rest.G4.m04, H1.15, G5.05, B5.01, rest.C6.m02, rest.G3.m16, G5.08, H1.01, rest.B12.m03, rest.G2.m06, C3.06, G4.24, H1.03, rest.G4.m07, G3.07, G3.12, H1.16, G3.01, rest.G2.m04, H1.13, B9.11, rest.G5.m02, H1.07, G2.06, G5.07, G3.16, H1.12, B7.07, G3.06, C9.03, H1.06, H1.04, G3.08, G4.03, G2.02, G2.03, A3.19 | 137 | 185 | 4295, ending at 11791 | 99.3 in 100 | 99.5 in 100 | 98.5 in 100 |
| bought and not kept, no further take in this pass (both takes taken, or ruled out by the lead, or passed and held for its words, or measured again at no call): F1.05, A6.60, A6.53, rest.B3.m02, E2.05, C4.05, B7.17, rest.D2.m02 | 8 | 8 | 577 if bought again, which nothing here plans | | | |
| every unit bought | 213 | 267 | 6754 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: 27 scenes and 110 lines alone; 67 units hold a row of the lead's shop list (88 of its 117 rows). Already charged to this job: 7496 credits. Bought once and not kept: F1.05 19; A6.60 14; A6.53 16; rest.B3.m02 55; E2.05 43; C4.05 23; B7.17 15; rest.D2.m02 392. A unit that no night of the table speaks (39 units, 785 credits) is not bought inside a ceiling.

## The rows with no word that go first

The lead's mails B582 (1) and B591 (Dec 5, 2026): the rows with no word that a man's body laughs to are bought first, alone, on `eleven_v4`, Donnie's five, then Sal's five and Vince's one, each named listen-first, none called by a kind of sound in a report until Brandon has heard it. The joiner's table gives every one of them 0 plays (it counts spoken rows), so none of them moves a share below. The words each is sent as stand in `pipeline/sound/rest/first.json`; the script is not touched. A take that reads as separate bursts with pauses (a silence of 0.3 s or more between two bursts, as Vince's old cut has) misses a check and is not kept without its one second take.

| # | row | man | has its file | characters sent | credits planned | sent as |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.31 | Donnie | yes | 19 | 9 | `[giggles] Hehehehe!` |
| 2 | F1.32 | Donnie | yes | 56 | 25 | `[a big open laugh, loud, head thrown back] Hahahahahaha!` |
| 3 | F1.33 | Donnie | yes | 82 | 37 | `[laughing hard, breathless, cannot stop, cannot get a word out] Ahahahahahahahaha!` |
| 4 | F1.34 | Donnie | yes | 48 | 22 | `[a nervous laugh, thin and too quick] Ahehehehe.` |
| 5 | F1.35 | Donnie | yes | 83 | 37 | `[laughing, with a snort through the nose in the middle] Hahahaha [snorts] hahahaha!` |
| 6 | F1.03 | Sal | yes | 90 | 40 | `[a big wheezing laugh, ending in a smoker's cough] Hahahahahaha [wheezing] hahaha [coughs]` |
| 7 | F1.04 | Sal | yes | 63 | 28 | `[laughing while trying to talk, breathless] Hahaha ah hahahaha!` |
| 8 | F1.05 | Sal | no | 41 | 19 | `[chuckles low, in one breath] Hehehehehe.` |
| 9 | F1.18 | Vince | no | 10 | 5 | `[flat] Hm.` |
| 10 | F1.19 | Vince | no | 16 | 8 | `[interested] Hm?` |
| 11 | F1.20 | Vince | no | 14 | 7 | `[agreeing] Mm.` |
| 12 | F1.22 | Vince | no | 12 | 6 | `[sighs] Hah.` |
| 13 | F1.23 | Vince | no | 12 | 6 | `[quiet] Tsk.` |
| 14 | F1.24 | Vince | no | 16 | 8 | `[surprised] Huh.` |
| 15 | F1.25 | Vince | no | 21 | 10 | `[clears throat] Ahem.` |
| 16 | F1.26 | Vince | no | 13 | 6 | `[scoffs] Hah!` |
| 17 | F1.27 | Vince | no | 14 | 7 | `[exhales] Hah.` |
| 18 | F1.29 | Vince | no | 13 | 6 | `[grunts] Ugh.` |
| 19 | B2.r01 | Sal | no | 18 | 8 | `[chuckles] Hmhmhm.` |
| 20 | D2.r02 | Sal | no | 20 | 9 | `[snickers] Hmhmhmhm.` |
| 21 | C10.r01 | Donnie | no | 20 | 9 | `[laughs] Hahahahaha!` |

All 21: 681 characters, **312 credits planned** (each call rounded up alone), inside the job's ceiling of 11800.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit of the unit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.05 | line | F1.05 | 41 | 19 | 0.000 | 0.0000 |
| 2 | F1.18 | line | F1.18 | 10 | 5 | 0.000 | 0.0000 |
| 3 | F1.19 | line | F1.19 | 16 | 8 | 0.000 | 0.0000 |
| 4 | F1.20 | line | F1.20 | 14 | 7 | 0.000 | 0.0000 |
| 5 | F1.22 | line | F1.22 | 12 | 6 | 0.000 | 0.0000 |
| 6 | F1.23 | line | F1.23 | 12 | 6 | 0.000 | 0.0000 |
| 7 | F1.24 | line | F1.24 | 16 | 8 | 0.000 | 0.0000 |
| 8 | F1.25 | line | F1.25 | 21 | 10 | 0.000 | 0.0000 |
| 9 | F1.26 | line | F1.26 | 13 | 6 | 0.000 | 0.0000 |
| 10 | F1.27 | line | F1.27 | 14 | 7 | 0.000 | 0.0000 |
| 11 | F1.29 | line | F1.29 | 13 | 6 | 0.000 | 0.0000 |
| 12 | B2.r01 | line | B2.r01 | 18 | 8 | 0.791 | 0.0989 |
| 13 | D2.r02 | line | D2.r02 | 20 | 9 | 0.489 | 0.0544 |
| 14 | C10.r01 | line | C10.r01 | 20 | 9 | 0.281 | 0.0312 |
| 15 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 16 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 17 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0182 |
| 18 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 19 | rest.C15.m01 | scene of 3 | C15.03 C15.04 C15.05 | 126 | 56 | 0.818 | 0.0146 |
| 20 | B9.01 | line | B9.01 | 47 | 21 | 0.287 | 0.0137 |
| 21 | C4.05 | line | C4.05 | 52 | 23 | 0.275 | 0.0120 |
| 22 | rest.D1.m14 | scene of 6 | D1.154 D1.155 D1.156 D1.157 D1.158 D1.159 | 323 | 143 | 1.573 | 0.0110 |
| 23 | rest.D1.m03 | scene of 3 | D1.08 D1.09 D1.10 | 123 | 55 | 0.561 | 0.0102 |
| 24 | B7.17 | line | B7.17 | 34 | 15 | 0.152 | 0.0101 |
| 25 | B8.10 | line | B8.10 | 67 | 30 | 0.302 | 0.0101 |
| 26 | A9.36 | line | A9.36 | 67 | 30 | 0.294 | 0.0098 |
| 27 | rest.D1.m02 | scene of 4 | D1.05 D1.06 D1.07 D1.r02 | 172 | 76 | 0.743 | 0.0098 |
| 28 | C1.01 | line | C1.01 | 67 | 30 | 0.289 | 0.0096 |
| 29 | C11.04 | line | C11.04 | 73 | 33 | 0.313 | 0.0095 |
| 30 | rest.D1.m05 | scene of 4 | D1.15 D1.16 D1.17 D1.18 | 185 | 82 | 0.752 | 0.0092 |
| 31 | B11.02 | line | B11.02 | 67 | 30 | 0.275 | 0.0092 |
| 32 | C4.03 | line | C4.03 | 68 | 30 | 0.275 | 0.0092 |
| 33 | rest.E5.m03 | scene of 2 | E5.08 E5.09 | 119 | 53 | 0.466 | 0.0088 |
| 34 | A9.25 | line | A9.25 | 63 | 28 | 0.246 | 0.0088 |
| 35 | rest.D1.m06 | scene of 4 | D1.19 D1.20 D1.21 D1.22 | 188 | 83 | 0.724 | 0.0087 |
| 36 | B5.09 | line | B5.09 | 101 | 45 | 0.387 | 0.0086 |
| 37 | A10.37 | line | A10.37 | 55 | 25 | 0.214 | 0.0086 |
| 38 | C1.07 | line | C1.07 | 72 | 32 | 0.273 | 0.0085 |
| 39 | C8.07 | line | C8.07 | 46 | 21 | 0.177 | 0.0085 |
| 40 | H1.05 | line | H1.05 | 23 | 11 | 0.091 | 0.0083 |

