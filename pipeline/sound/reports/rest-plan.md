# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 8:24:28 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 d2929f86ccdb0a8f): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 ddae58e5d93e1b89): 360 voice rows and 6 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is NOT this tree's file (sha256 differs).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 4 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 258 kept voice calls of the ledger whose take's record holds the texts sent (22138 characters sent, 10937 of them outside square brackets, 9738 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.458 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.535 to 4.286. On 258 of the 258 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

291 rows: 245 lines, 40 wordless sounds and 6 cues. 8408 characters spoken, 15661 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **6889 credits** at the ledger's price. The ledger stands at 18197 of 25000: 6803 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 129 | 111 | 15 | 3 | 4482 | 7989 | 3515 |
| Vince | 80 | 65 | 14 | 1 | 1136 | 2803 | 1233 |
| Donnie | 82 | 69 | 11 | 2 | 2790 | 4869 | 2142 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 18 | 18 | 0 | 0 | 455 | 887 | 391 |
| B | 36 | 35 | 0 | 1 | 1377 | 2229 | 981 |
| C | 41 | 40 | 0 | 1 | 1221 | 2244 | 988 |
| D | 42 | 39 | 1 | 2 | 889 | 1967 | 866 |
| E | 14 | 14 | 0 | 0 | 435 | 785 | 346 |
| F | 39 | 0 | 39 | 0 | 0 | 1194 | 526 |
| G | 76 | 74 | 0 | 2 | 3027 | 4775 | 2101 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 696 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 13 | 13 | 0 | 0 | 346 | 674 | 297 |
| Sal B | 21 | 20 | 0 | 1 | 869 | 1430 | 630 |
| Sal C | 17 | 17 | 0 | 0 | 651 | 1094 | 482 |
| Sal D | 14 | 12 | 1 | 1 | 286 | 689 | 304 |
| Sal E | 6 | 6 | 0 | 0 | 230 | 393 | 173 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1108 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 2 | 2 | 0 | 0 | 24 | 67 | 30 |
| Vince B | 10 | 10 | 0 | 0 | 303 | 470 | 207 |
| Vince C | 12 | 12 | 0 | 0 | 206 | 458 | 202 |
| Vince D | 15 | 15 | 0 | 0 | 201 | 527 | 232 |
| Vince E | 4 | 4 | 0 | 0 | 63 | 150 | 66 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 16 | 15 | 0 | 1 | 229 | 518 | 228 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 3 | 3 | 0 | 0 | 85 | 146 | 65 |
| Donnie B | 5 | 5 | 0 | 0 | 205 | 329 | 145 |
| Donnie C | 12 | 11 | 0 | 1 | 364 | 692 | 305 |
| Donnie D | 13 | 12 | 0 | 1 | 402 | 751 | 331 |
| Donnie E | 4 | 4 | 0 | 0 | 142 | 242 | 107 |
| Donnie F | 11 | 0 | 11 | 0 | 0 | 311 | 137 |
| Donnie G | 25 | 25 | 0 | 0 | 1153 | 1740 | 766 |
| Donnie H | 9 | 9 | 0 | 0 | 439 | 658 | 290 |

The credits of a table's rows do not add up to the line above it to the credit: each is rounded up alone.

## The shop's rows on the lead's list

118 rows without a voice: 116 lines and 2 cues. The 116 lines: 4485 characters spoken, 7124 with tags, **3134 credits**. With the 2 cues: 7202 characters sent, **3168 credits**.

| where | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| block B8 | 1 | 1 | 0 | 0 | 50 | 63 | 28 |
| block B9 | 3 | 3 | 0 | 0 | 128 | 193 | 85 |
| block C10 | 4 | 4 | 0 | 0 | 96 | 163 | 72 |
| block C14 | 1 | 1 | 0 | 0 | 15 | 29 | 13 |
| block C6 | 6 | 6 | 0 | 0 | 122 | 289 | 128 |
| block C9 | 2 | 2 | 0 | 0 | 43 | 110 | 49 |
| part G | 76 | 74 | 0 | 2 | 3027 | 4775 | 2101 |
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 696 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 219 units: 38 scenes and 181 lines alone, **7452 credits** for all of them. 16 rows that have a voice are sent again inside 3 of those scenes (456 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 1 units (rest.B2.m03: its only rows without a voice (B2.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)).

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 291, 912 credits counted alone.

## The order, and what the ceiling buys

The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 366 | | 95.4 in 100 | 95.0 in 100 | 88.2 in 100 |
| the first takes still to come under the ceiling of 7500 (7028 charged so far) | 10 | 19 | 463, ending at 7491 | 95.7 in 100 | 95.4 in 100 | 89.8 in 100 |
| first takes a night speaks that do not fit under the ceiling | 147 | 192 | 5084 | | | |
| bought once and not kept, its one second take ruled and still to come (inside the ceiling; the lead's mails B766, B777, B778): if every one passed | 5 | 20 | 355 | 98.0 in 100 | 97.4 in 100 | 90.3 in 100 |
| the first takes the ceiling buys once those second takes are bought first, as the buyer buys them (7028 charged + 355): rest.C15.m01, B7.17, B8.10, G5.12 | 4 | 6 | 115, ending at 7498 | 98.1 in 100 | 97.5 in 100 | 90.8 in 100 |
| bought and not kept, no further take in this pass (both takes taken, or ruled out by the lead, or passed and held for its words, or measured again at no call): F1.05, A6.60, A6.53, A10.34, rest.B3.m02, C4.05, rest.B2.m03, rest.D2.m02 | 8 | 9 | 632 if bought again, which nothing here plans | | | |
| every unit bought | 219 | 291 | 7452 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: 3 scenes and 7 lines alone; 0 units hold a row of the lead's shop list (0 of its 118 rows). Already charged to this job: 7028 credits. Bought once and not kept: F1.05 19; A9.07 14; A10.30 11; A6.60 14; A6.53 16; rest.D2.m05 206; A10.34 11; rest.B3.m02 55; rest.C10.m04 81; E2.05 43; C4.05 23; rest.B2.m03 95; rest.D2.m02 399. A unit that no night of the table speaks (49 units, 918 credits) is not bought inside a ceiling.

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

All 8: 482 characters, **217 credits planned** (each call rounded up alone), inside the job's ceiling of 7500.

## The first 40 units of the order

| # | unit | made as | rows kept | characters | credits | plays a night (mean) | plays for each credit of the unit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | F1.05 | line | F1.05 | 41 | 19 | 0.000 | 0.0000 |
| 2 | A9.07 | line | A9.07 | 30 | 14 | 5.211 | 0.3722 |
| 3 | A10.30 | line | A10.30 | 25 | 11 | 0.371 | 0.0337 |
| 4 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 5 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 6 | rest.D2.m05 | scene of 12 | D2.97 D2.98 D2.99 D2.100 D2.101 D2.102 D2.103 D2.104 D2.105 D2.106 D2.107 D2.108 | 467 | 206 | 5.803 | 0.0282 |
| 7 | A10.34 | line | A10.34 | 24 | 11 | 0.230 | 0.0209 |
| 8 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0182 |
| 9 | rest.C10.m04 | scene of 5 | C10.10 C10.11 C10.12 C10.13 C10.r01 | 184 | 81 | 1.404 | 0.0173 |
| 10 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 11 | rest.C15.m01 | scene of 3 | C15.03 C15.04 C15.05 | 134 | 59 | 0.818 | 0.0139 |
| 12 | C4.05 | line | C4.05 | 52 | 23 | 0.275 | 0.0120 |
| 13 | rest.C2.m02 | scene of 3 | C2.03 C2.04 C2.05 | 171 | 76 | 0.831 | 0.0109 |
| 14 | rest.D1.m14 | scene of 6 | D1.154 D1.155 D1.156 D1.157 D1.158 D1.159 | 331 | 146 | 1.573 | 0.0108 |
| 15 | B7.17 | line | B7.17 | 34 | 15 | 0.152 | 0.0101 |
| 16 | B8.10 | line | B8.10 | 67 | 30 | 0.302 | 0.0101 |
| 17 | B9.01 | line | B9.01 | 64 | 29 | 0.287 | 0.0099 |
| 18 | A9.36 | line | A9.36 | 67 | 30 | 0.294 | 0.0098 |
| 19 | C1.01 | line | C1.01 | 67 | 30 | 0.289 | 0.0096 |
| 20 | C11.04 | line | C11.04 | 73 | 33 | 0.313 | 0.0095 |
| 21 | B11.02 | line | B11.02 | 67 | 30 | 0.275 | 0.0092 |
| 22 | C5.02 | line | C5.02 | 32 | 15 | 0.134 | 0.0089 |
| 23 | rest.D1.m03 | scene of 3 | D1.08 D1.09 D1.10 | 143 | 63 | 0.561 | 0.0089 |
| 24 | rest.D1.m02 | scene of 4 | D1.05 D1.06 D1.07 D1.r02 | 190 | 84 | 0.743 | 0.0088 |
| 25 | rest.E5.m03 | scene of 2 | E5.08 E5.09 | 119 | 53 | 0.466 | 0.0088 |
| 26 | A9.25 | line | A9.25 | 63 | 28 | 0.246 | 0.0088 |
| 27 | rest.D1.m06 | scene of 4 | D1.19 D1.20 D1.21 D1.22 | 188 | 83 | 0.724 | 0.0087 |
| 28 | C4.03 | line | C4.03 | 72 | 32 | 0.275 | 0.0086 |
| 29 | A10.37 | line | A10.37 | 55 | 25 | 0.214 | 0.0086 |
| 30 | C1.07 | line | C1.07 | 72 | 32 | 0.273 | 0.0085 |
| 31 | C8.07 | line | C8.07 | 46 | 21 | 0.177 | 0.0085 |
| 32 | G5.12 | line | G5.12 | 25 | 11 | 0.093 | 0.0084 |
| 33 | rest.D1.m05 | scene of 4 | D1.15 D1.16 D1.17 D1.18 | 203 | 90 | 0.752 | 0.0084 |
| 34 | H1.05 | line | H1.05 | 23 | 11 | 0.091 | 0.0083 |
| 35 | C11.10 | line | C11.10 | 89 | 40 | 0.330 | 0.0083 |
| 36 | G3.10 | line | G3.10 | 28 | 13 | 0.106 | 0.0081 |
| 37 | B5.09 | line | B5.09 | 108 | 48 | 0.387 | 0.0081 |
| 38 | C2.09 | line | C2.09 | 84 | 37 | 0.295 | 0.0080 |
| 39 | C14.07 | line | C14.07 | 29 | 13 | 0.103 | 0.0079 |
| 40 | G5.06 | line | G5.06 | 28 | 13 | 0.102 | 0.0078 |

