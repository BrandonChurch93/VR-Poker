# The lines without a voice: the plan, with no call made

Written Dec 5, 2026, 7:51:59 AM MT by `node pipeline/sound/restplan.mjs --write` (kit/notes/brief-sound-ninth-owner.md, Job 3). Every number here is MEASURED on the files named unless it is labelled otherwise. Nobody has heard a voice.

## What it is counted from

- `script/lines.json` (sha256 1935a3cb925c1457): 657 rows; 645 voice rows (kinds `line` and `sound`) and 12 cues.
- `public/audio/manifest.json` (sha256 b1d1b98eec0ae676): 328 voice rows and 6 cues have their shipped file in both sets.
- The joiner's table of plays, `pipeline/sound/rest/voice-plays-by-line.json` (sha256 5dcc34533889c012; a copy of `kit/notes/voice-plays-by-line.json` of `agent/whole-game`, made Dec 4, 2026, 10:25 PM MT by whole_game_joiner at commit 147f60d21f14da2d3401f2f51183497407524e48): 400 nights on paper for each of three kinds of night, `first` (485.6 spoken rows a night), `later` (481.2) and `doing` (719.2). STATED by the joiner; not run again here. The table's own `script/lines.json` is the same file as this tree's (sha256 equal).
- The lead's list of the shop's ids, `pipeline/sound/rest/shop-ids.json`: 122 ids, 0 of them not in `script/lines.json`, 4 of them with a voice already.
- The price: 0.4399 credits a character, the ledger's own (`audio/LEDGER.csv`: every kept voice call's charge over its characters). A call is planned at its characters times that, rounded up.

## Does the service bill the tags' characters

Yes: the tags' characters are billed like any other. MEASURED on the 247 kept voice calls of the ledger whose take's record holds the texts sent (20038 characters sent, 9857 of them outside square brackets, 8814 credits charged). The charge over the characters sent, tags and all, lies between 0.412 and 0.458 on every call, while the share of a call's characters that lie outside the brackets runs from 10 to 82 in 100; the charge over the characters outside the brackets alone runs from 0.535 to 4.286. On 247 of the 247 calls the charge is the characters sent times 0.44, rounded to the nearest credit. How the service counts is not STATED anywhere this owner read; this is what its charges show.

## Every row without a voice, each counted alone

323 rows: 277 lines, 40 wordless sounds and 6 cues. 9440 characters spoken, 17624 sent with the tone tags (a wordless row is sent as its text in brackets and ` ...`). **7753 credits** at the ledger's price. The ledger stands at 17273 of 25000: 7727 are left.

| man | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal | 144 | 126 | 15 | 3 | 4960 | 8904 | 3917 |
| Vince | 89 | 74 | 14 | 1 | 1280 | 3219 | 1416 |
| Donnie | 90 | 77 | 11 | 2 | 3200 | 5501 | 2420 |

| part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 23 | 23 | 0 | 0 | 543 | 1095 | 482 |
| B | 37 | 36 | 0 | 1 | 1390 | 2267 | 998 |
| C | 41 | 40 | 0 | 1 | 1221 | 2244 | 988 |
| D | 67 | 64 | 1 | 2 | 1742 | 3574 | 1573 |
| E | 15 | 15 | 0 | 0 | 513 | 895 | 394 |
| F | 39 | 0 | 39 | 0 | 0 | 1194 | 526 |
| G | 76 | 74 | 0 | 2 | 3027 | 4775 | 2101 |
| H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

| man and part | rows | lines | sounds | cues | characters spoken | characters sent | credits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sal A | 17 | 17 | 0 | 0 | 428 | 853 | 376 |
| Sal B | 22 | 21 | 0 | 1 | 882 | 1468 | 646 |
| Sal C | 17 | 17 | 0 | 0 | 651 | 1094 | 482 |
| Sal D | 23 | 21 | 1 | 1 | 591 | 1277 | 562 |
| Sal E | 7 | 7 | 0 | 0 | 308 | 503 | 222 |
| Sal F | 14 | 0 | 14 | 0 | 0 | 489 | 216 |
| Sal G | 35 | 34 | 0 | 1 | 1645 | 2517 | 1108 |
| Sal H | 9 | 9 | 0 | 0 | 455 | 703 | 310 |
| Vince A | 3 | 3 | 0 | 0 | 30 | 96 | 43 |
| Vince B | 10 | 10 | 0 | 0 | 303 | 470 | 207 |
| Vince C | 12 | 12 | 0 | 0 | 206 | 458 | 202 |
| Vince D | 23 | 23 | 0 | 0 | 339 | 914 | 403 |
| Vince E | 4 | 4 | 0 | 0 | 63 | 150 | 66 |
| Vince F | 14 | 0 | 14 | 0 | 0 | 394 | 174 |
| Vince G | 16 | 15 | 0 | 1 | 229 | 518 | 228 |
| Vince H | 7 | 7 | 0 | 0 | 110 | 219 | 97 |
| Donnie A | 3 | 3 | 0 | 0 | 85 | 146 | 65 |
| Donnie B | 5 | 5 | 0 | 0 | 205 | 329 | 145 |
| Donnie C | 12 | 11 | 0 | 1 | 364 | 692 | 305 |
| Donnie D | 21 | 20 | 0 | 1 | 812 | 1383 | 609 |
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
| part H | 25 | 25 | 0 | 0 | 1004 | 1580 | 695 |

## Bought as the kit's method has it

A row of a `sequence` moment is made in one scene with every row of its moment, the rows that have a voice too, so that the men answer each other in one performance (kit/11-TALK.md, section 7). A moment that answers a row is one scene: the row answered, then the moment's replies in the script's order. Every other row is made alone. That gives 227 units: 39 scenes and 188 lines alone, **7962 credits** for all of them. 4 rows that have a voice are sent again inside 2 of those scenes (98 credits of the sum); their shipped files are not changed.

Held, and bought by no command: 1 units (rest.B2.m03: its only rows without a voice (B2.r01) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)).

Rows without a voice that no night of the table speaks (0 plays in all three kinds of night): 52 of 323, 912 credits counted alone.

## The order, and what the ceiling buys

The order (the lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT): a unit stands by its own plays in a night for each credit of its whole call, the plays of the rows it gives a voice over the call's credits; the most first. Before that mail a unit stood at the place of its most played row, by that row alone. "Plays in a night" is the mean of the table's three kinds of night, each counted alike. That weighting is this owner's choice: the table gives three nights and the brief names one number. The shop's rows are spoken only in the `doing` night.

| | units | rows given a voice | credits planned | share of a night's spoken rows with a voice: first | later | doing |
| --- | --- | --- | --- | --- | --- | --- |
| today | | 334 | | 89.3 in 100 | 88.7 in 100 | 81.9 in 100 |
| the first takes still to come under the ceiling of 7500 (6104 charged so far) | 16 | 55 | 1390, ending at 7494 | 92.2 in 100 | 92.0 in 100 | 85.7 in 100 |
| first takes a night speaks that do not fit under the ceiling | 143 | 183 | 4896 | | | |
| bought once and not kept: one more take of each, if every one passed (outside the ceiling unless the lead rules) | 19 | 34 | 758 | 96.2 in 100 | 95.4 in 100 | 88.9 in 100 |
| both of the two rows above that buy | 35 | 89 | 2148 | 99.0 in 100 | 98.7 in 100 | 92.7 in 100 |
| every unit bought | 227 | 323 | 7962 | 100.0 in 100 | 100.0 in 100 | 100.0 in 100 |

A share is the plays of rows with a voice over all plays of a night, by the table, over its voice rows (kinds `line` and `sound`), as the joiner's own sums count it; cues are left out. It is a plan: a take that misses a check ships nothing and lowers it. Still to come inside the ceiling: 7 scenes and 9 lines alone; 1 units hold a row of the lead's shop list (1 of its 118 rows). Already charged to this job: 6104 credits. Bought once and not kept: F1.05 19; A9.07 14; B1.04 17; A3.01 22; A8.03 21; A2.03 19; A5.24 19; A10.30 11; A6.60 14; A6.53 16; rest.D2.m05 216; A9.29 13; A10.34 11; rest.B3.m02 55; rest.C10.m04 81; E2.05 43; E2.03 49; C4.05 23; rest.B2.m03 95. A unit that no night of the table speaks (49 units, 918 credits) is not bought inside a ceiling.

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
| 3 | B1.04 | line | B1.04 | 38 | 17 | 4.967 | 0.2922 |
| 4 | A3.01 | line | A3.01 | 48 | 22 | 6.412 | 0.2914 |
| 5 | A8.03 | line | A8.03 | 46 | 21 | 5.381 | 0.2562 |
| 6 | A2.03 | line | A2.03 | 42 | 19 | 3.856 | 0.2029 |
| 7 | A5.24 | line | A5.24 | 43 | 19 | 1.409 | 0.0742 |
| 8 | A10.30 | line | A10.30 | 25 | 11 | 0.371 | 0.0337 |
| 9 | A6.60 | line | A6.60 | 31 | 14 | 0.415 | 0.0296 |
| 10 | A6.53 | line | A6.53 | 36 | 16 | 0.469 | 0.0293 |
| 11 | rest.D2.m05 | scene of 12 | D2.97 D2.98 D2.99 D2.100 D2.101 D2.102 D2.103 D2.104 D2.105 D2.106 D2.107 D2.108 | 489 | 216 | 5.803 | 0.0269 |
| 12 | A9.29 | line | A9.29 | 29 | 13 | 0.337 | 0.0260 |
| 13 | A10.34 | line | A10.34 | 24 | 11 | 0.230 | 0.0209 |
| 14 | rest.D2.m03 | scene of 13 | D2.57 D2.58 D2.59 D2.60 D2.61 D2.62 D2.63 D2.64 D2.65 D2.66 D2.67 D2.68 D2.69 | 772 | 340 | 6.188 | 0.0182 |
| 15 | rest.B3.m02 | scene of 2 | B3.05 | 123 | 55 | 1.000 | 0.0182 |
| 16 | rest.C10.m04 | scene of 5 | C10.10 C10.11 C10.12 C10.13 C10.r01 | 184 | 81 | 1.404 | 0.0173 |
| 17 | rest.D2.m02 | scene of 14 | D2.29 D2.30 D2.31 D2.32 D2.33 D2.r02 D2.34 D2.35 D2.36 D2.37 D2.38 D2.39 D2.40 D2.41 | 905 | 399 | 6.744 | 0.0169 |
| 18 | E2.05 | line | E2.05 | 97 | 43 | 0.667 | 0.0155 |
| 19 | rest.C15.m01 | scene of 3 | C15.03 C15.04 C15.05 | 134 | 59 | 0.818 | 0.0139 |
| 20 | E2.03 | line | E2.03 | 110 | 49 | 0.667 | 0.0136 |
| 21 | C4.05 | line | C4.05 | 52 | 23 | 0.275 | 0.0120 |
| 22 | rest.C2.m02 | scene of 3 | C2.03 C2.04 C2.05 | 171 | 76 | 0.831 | 0.0109 |
| 23 | rest.D1.m14 | scene of 6 | D1.154 D1.155 D1.156 D1.157 D1.158 D1.159 | 331 | 146 | 1.573 | 0.0108 |
| 24 | B7.17 | line | B7.17 | 34 | 15 | 0.152 | 0.0101 |
| 25 | B8.10 | line | B8.10 | 67 | 30 | 0.302 | 0.0101 |
| 26 | B9.01 | line | B9.01 | 64 | 29 | 0.287 | 0.0099 |
| 27 | A9.36 | line | A9.36 | 67 | 30 | 0.294 | 0.0098 |
| 28 | C1.01 | line | C1.01 | 67 | 30 | 0.289 | 0.0096 |
| 29 | C11.04 | line | C11.04 | 73 | 33 | 0.313 | 0.0095 |
| 30 | B11.02 | line | B11.02 | 67 | 30 | 0.275 | 0.0092 |
| 31 | C5.02 | line | C5.02 | 32 | 15 | 0.134 | 0.0089 |
| 32 | rest.D1.m03 | scene of 3 | D1.08 D1.09 D1.10 | 143 | 63 | 0.561 | 0.0089 |
| 33 | rest.D1.m02 | scene of 4 | D1.05 D1.06 D1.07 D1.r02 | 190 | 84 | 0.743 | 0.0088 |
| 34 | rest.E5.m03 | scene of 2 | E5.08 E5.09 | 119 | 53 | 0.466 | 0.0088 |
| 35 | A9.25 | line | A9.25 | 63 | 28 | 0.246 | 0.0088 |
| 36 | rest.D1.m06 | scene of 4 | D1.19 D1.20 D1.21 D1.22 | 188 | 83 | 0.724 | 0.0087 |
| 37 | C4.03 | line | C4.03 | 72 | 32 | 0.275 | 0.0086 |
| 38 | A10.37 | line | A10.37 | 55 | 25 | 0.214 | 0.0086 |
| 39 | C1.07 | line | C1.07 | 72 | 32 | 0.273 | 0.0085 |
| 40 | C8.07 | line | C8.07 | 46 | 21 | 0.177 | 0.0085 |

